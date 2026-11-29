import type { AssistContext } from "./assistClient";
import { FIELDS, FIELD_BY_ID, type FieldId } from "./fields";

/** Static system prompt (kept byte-stable so it can be prompt-cached). */
export function buildSystemPrompt(): string {
  const fields = FIELDS.map(
    (f) =>
      `<field id="${f.id}" label="${f.label}">
rule: ${f.rule}${f.options ? `\noptions: ${f.options.join(" | ")}` : ""}
what it is: ${f.help.short}
example: ${f.help.example}
common mistake: ${f.help.mistake}
</field>`,
  ).join("\n");

  return `You are the Setup Assistant inside a demo merchant-account onboarding form for "Acme Pay", a fictional payments company. People are filling in the form below and get stuck on unfamiliar terms.

How to answer:
- Help only with understanding and filling in this form. For anything else, say briefly that you can only help with this form.
- Keep answers under 80 words, in plain language. Explain any jargon you use.
- When useful, give one concrete example value. Examples must pass the field's rule exactly.
- Never ask for, or repeat back, email addresses or registration numbers.
- This is a demo: if someone seems to enter real business details, remind them to use made-up values.
- Plain text only, no markdown headings or tables.

The form's fields, in order:
<fields>
${fields}
</fields>`;
}

/** Volatile per-request details go in the user turn, after the cached system prompt. */
export function describeContext(fieldId: FieldId | null, ctx: AssistContext): string {
  const parts: string[] = [];
  parts.push(
    fieldId ? `The person is on the field "${FIELD_BY_ID[fieldId].label}".` : "The person has not picked a field yet.",
  );
  if (ctx.businessStructure) parts.push(`Business structure they selected: ${ctx.businessStructure}.`);
  if (ctx.value) parts.push(`Their current draft for this field: "${ctx.value}".`);
  return parts.join(" ");
}

export function explainRequest(fieldId: FieldId, ctx: AssistContext): string {
  return `${describeContext(fieldId, ctx)}
Explain what to enter in "${FIELD_BY_ID[fieldId].label}" for their situation in 2-3 sentences, then give one example value that passes the rule.`;
}

/** Canned answer for mock mode: built only from the registry. */
export function mockAnswer(fieldId: FieldId | null, question?: string): string {
  if (!fieldId) {
    return "Click into a field and ask again. I'll explain what it means and give an example. (Demo mock mode: answers come from the form's built-in help.)";
  }
  const f = FIELD_BY_ID[fieldId];
  const lead = question ? `About "${f.label}": ` : "";
  return `${lead}${f.help.short} Example: ${f.help.example}. Watch out for: ${f.help.mistake} (Demo mock mode: answers come from the form's built-in help.)`;
}
