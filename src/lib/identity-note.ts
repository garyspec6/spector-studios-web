export function identityCodeRequiredSubject(): string {
  return "Donor and Partner listing on Spector Studios";
}

export function identityCodeRequiredMessage(name?: string | null): string {
  const greeting = name?.trim() ? `Hello ${name.trim()},` : "Hello,";
  return [
    greeting,
    "",
    "Donor and Partner listings on Spector Studios now require a signup code from Spector Studios. If you should be listed as a Donor or Partner, reply to this email and we will send you the code.",
    "",
    "Thank you",
    "Spector Studios",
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
