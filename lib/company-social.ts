const labels = { instagram: "Instagram", x: "X", snapchat: "Snapchat", tiktok: "TikTok", linkedin: "LinkedIn" } as const;
type SocialNetwork = keyof typeof labels;

export function companySocialUrl(network: SocialNetwork, value: unknown) {
  if (typeof value !== "string" || !value) return "";
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return "";
    if (network === "snapchat" && (!/^(?:www\.)?snapchat\.com$/.test(url.hostname) || !/^\/add\/[\w.-]+\/?$/.test(url.pathname))) return "";
    if (network === "tiktok" && (!/^(?:www\.)?tiktok\.com$/.test(url.hostname) || !/^\/@[\w.]+\/?$/.test(url.pathname))) return "";
    return url.href;
  } catch {
    return "";
  }
}

export function companySocialLinks(profile: Partial<Record<SocialNetwork, string>>) {
  return (Object.keys(labels) as SocialNetwork[]).flatMap(network => {
    const url = companySocialUrl(network, profile[network]);
    return url ? [[labels[network], url] as const] : [];
  });
}
