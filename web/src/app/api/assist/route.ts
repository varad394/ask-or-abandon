import Anthropic from "@anthropic-ai/sdk";
import type { AssistContext, ChatTurn } from "@/lib/assistClient";
import { buildSystemPrompt, describeContext, explainRequest, mockAnswer } from "@/lib/assistPrompt";
import { FIELD_BY_ID, isFieldId, type FieldId } from "@/lib/fields";


const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";
const MAX_INPUT = 300;
const MAX_TURNS = 6;
const SYSTEM = buildSystemPrompt();

// Best-effort per-IP rate limit (in-memory, per serverless instance).
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 20;
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > LIMIT;
}

let client: Anthropic | null = null;
function getClient(): Anthropic {
  client ??= new Anthropic(); // reads ANTHROPIC_API_KEY
  return client;
}

const enc = new TextEncoder();
const textHeaders = { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" };

function textStream(text: string, delayMs = 0): Response {
  const words = text.split(/(\s+)/);
  const body = new ReadableStream({
    async start(controller) {
      for (const w of words) {
        controller.enqueue(enc.encode(w));
        if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
      }
      controller.close();
    },
  });
  return new Response(body, { headers: textHeaders });
}

interface ParsedBody {
  mode: "explain" | "chat";
  fieldId: FieldId | null;
  context: AssistContext;
  messages: ChatTurn[];
}

function parse(raw: unknown): ParsedBody | null {
  if (!raw || typeof raw !== "object") return null;
  const b = raw as Record<string, unknown>;
  const mode = b.mode === "explain" || b.mode === "chat" ? b.mode : null;
  if (!mode) return null;
  const fieldId = isFieldId(b.fieldId) ? b.fieldId : null;
  if (mode === "explain" && !fieldId) return null;

  const c = (b.context ?? {}) as Record<string, unknown>;
  const context: AssistContext = {};
  if (typeof c.businessStructure === "string") context.businessStructure = c.businessStructure.slice(0, 60);
  // Only forward a value for fields that allow it (never email / registration number).
  if (typeof c.value === "string" && fieldId && FIELD_BY_ID[fieldId].aiValueAllowed) {
    context.value = c.value.slice(0, 120);
  }

  const messages: ChatTurn[] = Array.isArray(b.messages)
    ? b.messages
        .filter(
          (m): m is ChatTurn =>
            !!m &&
            (m.role === "user" || m.role === "assistant") &&
            typeof m.content === "string" &&
            m.content.length > 0,
        )
        .slice(-MAX_TURNS)
        .map((m) => ({ role: m.role, content: m.content.slice(0, m.role === "user" ? MAX_INPUT : 1500) }))
    : [];
  if (mode === "chat" && (messages.length === 0 || messages[messages.length - 1].role !== "user")) return null;
  return { mode, fieldId, context, messages };
}

export async function POST(req: Request): Promise<Response> {
  let parsed: ParsedBody | null = null;
  try {
    parsed = parse(await req.json());
  } catch {
    parsed = null;
  }
  if (!parsed) return new Response("Bad request", { status: 400, headers: textHeaders });
  const { mode, fieldId, context, messages } = parsed;
  const lastQuestion = messages.at(-1)?.content;

  if (!process.env.ANTHROPIC_API_KEY || process.env.AI_MODE === "mock") {
    return textStream(mockAnswer(fieldId, mode === "chat" ? lastQuestion : undefined), 25);
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return textStream("You've asked a lot of questions in a short time. Try again in a few minutes.");
  }

  // Build the conversation. The first user turn carries the field context.
  let apiMessages: Anthropic.Beta.BetaMessageParam[];
  if (mode === "explain") {
    apiMessages = [{ role: "user", content: explainRequest(fieldId!, context) }];
  } else {
    apiMessages = messages.map((m) => ({ role: m.role, content: m.content }));
    while (apiMessages.length && apiMessages[0].role !== "user") apiMessages.shift();
    const last = apiMessages[apiMessages.length - 1];
    last.content = `[${describeContext(fieldId, context)}]\n${last.content as string}`;
  }

  const stream = getClient().beta.messages.stream({
    model: MODEL,
    max_tokens: 8000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default", // server-side refusal fallback
    output_config: { effort: "low" }, // short help answers
    system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
    messages: apiMessages,
  });

  const body = new ReadableStream({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(enc.encode(event.delta.text));
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          controller.enqueue(enc.encode("I can't help with that one. The field's tips have the rules."));
        }
      } catch (err) {
        console.error("assist error", err);
        const msg =
          err instanceof Anthropic.RateLimitError
            ? "The assistant is busy. Try again in a moment."
            : `The assistant is unavailable right now. ${mockAnswer(fieldId)}`;
        controller.enqueue(enc.encode(msg));
      } finally {
        controller.close();
      }
    },
  });
  return new Response(body, { headers: textHeaders });
}
