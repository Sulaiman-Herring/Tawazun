const EMAIL = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const PHONE = /(?:\+?\d[\s().-]*)?(?:\d[\s().-]*){7,14}\d/g;
const CARD = /\b(?:\d[ -]*?){13,19}\b/g;
const SSN = /\b\d{3}-\d{2}-\d{4}\b/g;

export function redactSensitiveData(text: string): string {
  return text
    .replace(EMAIL, "[EMAIL REDACTED]")
    .replace(PHONE, "[PHONE REDACTED]")
    .replace(CARD, "[NUMBER REDACTED]")
    .replace(SSN, "[IDENTIFIER REDACTED]")
    .slice(0, 4000);
}
