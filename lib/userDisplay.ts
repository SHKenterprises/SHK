export function getUserDisplayFromEmail(email?: string | null): {
  initial: string;
  firstName: string;
} {
  const raw = (email || "").trim();
  const local = raw.split("@")[0] || "";
  const firstToken = local.split(/[._-]+/)[0]?.replace(/\d+$/, "") || local;
  const firstName = firstToken
    ? firstToken.charAt(0).toUpperCase() + firstToken.slice(1)
    : "User";
  const initial = (firstName.charAt(0) || raw.charAt(0) || "U").toUpperCase();
  return { initial, firstName };
}
