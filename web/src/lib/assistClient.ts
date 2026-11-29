"use client";
import type { FieldId } from "./fields";

export interface AssistContext {
  businessStructure?: string;
  /** Current value of the active field; only sent for fields with aiValueAllowed. */
  value?: string;
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface AssistRequest {
  mode: "explain" | "chat";
  fieldId: FieldId | null;
  context: AssistContext;
  messages?: ChatTurn[];
}

/** POST /api/assist and stream the plain-text answer into onChunk. */
export async function streamAssist(
  req: AssistRequest,
  onChunk: (text: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  const res = await fetch("/api/assist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
    signal,
  });
  if (!res.body) {
    onChunk(await res.text());
    return;
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    onChunk(decoder.decode(value, { stream: true }));
  }
}
