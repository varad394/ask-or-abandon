import type { FieldId } from "./fields";

/** Returns an error message, or null when the value is valid. Same rules in every arm. */
export function validateField(id: FieldId, raw: string): string | null {
  const v = raw.trim();
  if (!v) return "This field is required.";
  switch (id) {
    case "work_email":
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? null : "Enter a valid email address.";
    case "legal_name":
      if (v.length < 2 || v.length > 100) return "Use 2 to 100 characters.";
      return /[A-Za-z]/.test(v) ? null : "The name must contain a letter.";
    case "business_structure":
    case "payout_schedule":
      return null;
    case "registration_number":
      return /^[A-Z]{2}-\d{6}$/.test(v.toUpperCase())
        ? null
        : "Use the format AB-123456 (two letters, a dash, six digits).";
    case "statement_descriptor":
      if (v.length < 5 || v.length > 22) return "Use 5 to 22 characters.";
      if (!/^[A-Za-z0-9 ]+$/.test(v)) return "Use only letters, digits and spaces.";
      return /[A-Za-z]/.test(v) ? null : "Include at least one letter.";
    case "monthly_volume": {
      const n = Number(v.replace(/,/g, ""));
      if (!Number.isFinite(n)) return "Enter a number.";
      return n >= 1 && n <= 10_000_000 ? null : "Enter an amount from 1 to 10,000,000.";
    }
  }
}

/** Normalisation applied on blur, identically in every arm. */
export function normalizeField(id: FieldId, raw: string): string {
  if (id === "registration_number") return raw.trim().toUpperCase();
  return raw;
}
