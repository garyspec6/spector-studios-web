export function identityCodeRequiredSubject(): string {
  return "Donor and Partner listing on SpectorStudios";
}

export function identityCodeRequiredMessage(name?: string | null): string {
  const greeting = name?.trim() ? `Hello ${name.trim()},` : "Hello,";
  return [
    greeting,
    "",
    "Donor and Partner listings on SpectorStudios now require a signup code from SpectorStudios. If you should be listed as a Donor or Partner, reply to this email and we will send you the code.",
    "",
    "Thank you",
    "SpectorStudios",
  ].join("\n");
}

export function identityMailto(
  email: string,
  name?: string | null,
  body?: string
): string {
  const subject = encodeURIComponent(identityCodeRequiredSubject());
  const text = encodeURIComponent(body || identityCodeRequiredMessage(name));
  return `mailto:${email}?subject=${subject}&body=${text}`;
}
