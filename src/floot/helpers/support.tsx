/** Where workers and employers reach UrGigs. Change it here when support@urgigs.com is set up. */
export const SUPPORT_EMAIL = "urgigshelp@gmail.com";

export function supportMailto(subject?: string) {
  return `mailto:${SUPPORT_EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
}