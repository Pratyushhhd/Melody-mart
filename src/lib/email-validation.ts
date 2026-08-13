export const INVALID_EMAIL_MESSAGE =
  "Invalid email. Please enter a valid email address.";

export const ALLOWED_EMAIL_DOMAINS = [
  "gmail.com",
  "outlook.com",
  "test.com",
  "pmusic.com",
] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isAllowedEmailDomain(email: string): boolean {
  const domain = email.trim().toLowerCase().split("@").pop() ?? "";
  return (ALLOWED_EMAIL_DOMAINS as readonly string[]).includes(domain);
}

export function getEmailValidationError(email: string): string | null {
  const trimmed = email.trim();

  if (!trimmed) {
    return INVALID_EMAIL_MESSAGE;
  }

  if (!EMAIL_PATTERN.test(trimmed)) {
    return INVALID_EMAIL_MESSAGE;
  }

  if (!isAllowedEmailDomain(trimmed)) {
    return INVALID_EMAIL_MESSAGE;
  }

  return null;
}
