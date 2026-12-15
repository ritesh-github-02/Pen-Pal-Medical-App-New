/**
 * PEN-PAL V2 Dynamic Token Engine
 * Replaces [name] and [Name] placeholders with parent-selected medication name.
 */

export const MEDICINE_OPTIONS = [
  { value: "Penicillin", labelEn: "Penicillin", labelEs: "Penicilina" },
  { value: "Amoxicillin", labelEn: "Amoxicillin", labelEs: "Amoxicilina" },
  { value: "Pink medicine", labelEn: '"Pink medicine"', labelEs: '"Medicina rosa"' },
  { value: "Amoxicillin Clavulanate", labelEn: "Amoxicillin Clavulanate", labelEs: "Amoxicilina clavulanato" },
  { value: "Augmentin", labelEn: "Augmentin", labelEs: "Augmentin" },
] as const;

export function localizeMedicineName(
  medicationName?: string,
  isSpanish?: boolean
): string {
  const trimmed = medicationName?.trim() || "";
  if (!trimmed) return "";
  if (!isSpanish) return trimmed;

  const lower = trimmed.toLowerCase().replace(/["']/g, "");
  const match = MEDICINE_OPTIONS.find(
    (opt) =>
      opt.value.toLowerCase() === lower ||
      opt.labelEn.toLowerCase().replace(/["']/g, "") === lower ||
      opt.labelEs.toLowerCase().replace(/["']/g, "") === lower
  );
  return match ? match.labelEs.replace(/["']/g, "") : trimmed;
}

export function resolveMedicineToken(
  text: string | undefined | null,
  medicationName?: string,
  isSpanish?: boolean
): string {
  if (!text) return "";
  const fallback = isSpanish ? "la penicilina" : "penicillin";
  const localized = localizeMedicineName(medicationName, isSpanish);
  const chosen = localized || fallback;

  // Replace [ name ], [name], [NAME], [Name]
  return text
    .replace(/\[\s*name\s*\]/gi, chosen)
    .replace(/\[name\]/gi, chosen)
    .replace(/\[Name\]/g, chosen);
}
