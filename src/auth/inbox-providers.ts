// Ordered by popularity; names are brand names and stay untranslated.
// domains: mail domains that map to this inbox, used to pick the primary "Open inbox" link.
export const inboxProviders = [
  {
    name: "Gmail",
    url: "https://mail.google.com/mail/u/0/#inbox",
    domains: ["gmail.com", "googlemail.com"],
  },
  {
    name: "Outlook",
    url: "https://outlook.live.com/mail/0/inbox",
    domains: ["outlook.com", "hotmail.com", "live.com", "msn.com"],
  },
  {
    name: "Yahoo Mail",
    url: "https://mail.yahoo.com/",
    domains: ["yahoo.com"],
  },
  {
    name: "iCloud Mail",
    url: "https://www.icloud.com/mail",
    domains: ["icloud.com", "me.com", "mac.com"],
  },
  {
    name: "Proton Mail",
    url: "https://mail.proton.me/u/0/inbox",
    domains: ["proton.me", "protonmail.com", "pm.me"],
  },
] as const;

export function detectInboxProvider(email: string) {
  const domain = email.split("@").at(-1)?.toLowerCase() ?? "";
  return inboxProviders.find((provider) => {
    const domains: readonly string[] = provider.domains;
    return domains.includes(domain);
  });
}
