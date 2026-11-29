// Field registry: used by the form, the AI prompt and the traffic simulator.
// Pure TypeScript (no React) so scripts/simulate.ts can import it.

export type FieldId =
  | "work_email"
  | "legal_name"
  | "business_structure"
  | "registration_number"
  | "statement_descriptor"
  | "monthly_volume"
  | "payout_schedule";

export interface FieldDef {
  id: FieldId;
  label: string;
  type: "email" | "text" | "number" | "select";
  placeholder?: string;
  options?: string[];
  /** Plain-language rule, shown to the AI so its examples pass validation. */
  rule: string;
  /** 0..1, used by the simulator only. */
  difficulty: number;
  /** May the current value of this field be sent to /api/assist? */
  aiValueAllowed: boolean;
  help: { short: string; example: string; mistake: string };
  quickQuestions: [string, string, string];
}

export const FIELDS: FieldDef[] = [
  {
    id: "work_email",
    label: "Work email",
    type: "email",
    placeholder: "you@company.example",
    rule: "A valid email address.",
    difficulty: 0.05,
    aiValueAllowed: false,
    help: {
      short: "We send account and payout notices here. Use an inbox your team checks.",
      example: "finance@bluefin.example",
      mistake: "Using a personal inbox you might lose access to.",
    },
    quickQuestions: [
      "Can I use my personal email?",
      "Who gets emails sent here?",
      "Can I change it later?",
    ],
  },
  {
    id: "legal_name",
    label: "Legal business name",
    type: "text",
    placeholder: "As on your registration documents",
    rule: "2 to 100 characters, must contain a letter.",
    difficulty: 0.25,
    aiValueAllowed: true,
    help: {
      short: "The exact name on your registration documents, not your brand or shop name.",
      example: "Bluefin Studio LLC (brand: “Bluefin”)",
      mistake: "Entering the brand name instead of the registered name.",
    },
    quickQuestions: [
      "Is this my brand name?",
      "I'm a freelancer, what do I put?",
      "Do I include LLC / Ltd?",
    ],
  },
  {
    id: "business_structure",
    label: "Business structure",
    type: "select",
    options: [
      "Sole proprietor",
      "Partnership",
      "LLP",
      "Private limited company",
      "Non-profit",
    ],
    rule: "Pick one option.",
    difficulty: 0.35,
    aiValueAllowed: true,
    help: {
      short: "How your business is legally set up. It decides which documents we ask for later.",
      example: "A freelancer with no company → Sole proprietor",
      mistake: "Picking “Private limited” because it sounds more official.",
    },
    quickQuestions: [
      "I'm a freelancer, which one?",
      "What's the difference between LLP and Partnership?",
      "What if I'm not sure?",
    ],
  },
  {
    id: "registration_number",
    label: "Business registration number",
    type: "text",
    placeholder: "AB-123456",
    rule: "Demo format: two capital letters, a dash, six digits (e.g. AB-123456).",
    difficulty: 0.55,
    aiValueAllowed: false,
    help: {
      short:
        "The ID your business got when it was registered. Sole proprietors: use your trade licence number. Demo format: two letters, a dash, six digits.",
      example: "AB-123456",
      mistake: "Entering a personal ID number, or leaving out the dash.",
    },
    quickQuestions: [
      "Where do I find this number?",
      "I'm a sole proprietor, what do I enter?",
      "Why is my number rejected?",
    ],
  },
  {
    id: "statement_descriptor",
    label: "Statement descriptor",
    type: "text",
    placeholder: "e.g. BLUEFIN STUDIO",
    rule: "5 to 22 characters; letters, digits and spaces only; at least one letter.",
    difficulty: 0.7,
    aiValueAllowed: true,
    help: {
      short:
        "The short name customers see on their card statement. If they don't recognise it, they dispute the charge.",
      example: "BLUEFIN STUDIO",
      mistake: "Too long, symbols like * or &, or a legal name customers don't know.",
    },
    quickQuestions: [
      "What will my customers actually see?",
      "Can I use my brand name?",
      "Why was mine rejected?",
    ],
  },
  {
    id: "monthly_volume",
    label: "Expected monthly card volume (USD)",
    type: "number",
    placeholder: "5000",
    rule: "A number from 1 to 10,000,000.",
    difficulty: 0.4,
    aiValueAllowed: true,
    help: {
      short:
        "Your best guess of total card payments per month for the next 3 months. It sets your starting limits and can be changed later.",
      example: "5000",
      mistake: "Entering yearly revenue, or the number of transactions.",
    },
    quickQuestions: [
      "What if I'm just starting out?",
      "Is this yearly or monthly?",
      "What happens if I guess wrong?",
    ],
  },
  {
    id: "payout_schedule",
    label: "Payout schedule",
    type: "select",
    options: ["Daily (2-day rolling)", "Weekly", "Monthly"],
    rule: "Pick one option.",
    difficulty: 0.3,
    aiValueAllowed: true,
    help: {
      short:
        "How often your balance is sent to your bank. Daily means money sooner; monthly means fewer, larger deposits.",
      example: "A small shop → Daily",
      mistake: "Thinking “daily” means same-day.",
    },
    quickQuestions: [
      "Does daily mean same day?",
      "Which is best for a small shop?",
      "Can I change it later?",
    ],
  },
];

export const FIELD_BY_ID: Record<FieldId, FieldDef> = Object.fromEntries(
  FIELDS.map((f) => [f.id, f]),
) as Record<FieldId, FieldDef>;

export function isFieldId(v: unknown): v is FieldId {
  return typeof v === "string" && v in FIELD_BY_ID;
}
