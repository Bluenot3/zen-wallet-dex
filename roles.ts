export function getRolesForAddress(address?: string) {
  if (!address) return [] as string[];
  const a = address.toLowerCase();
  const admins = (process.env.ADMIN_ADDRESSES || "")
    .split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
  if (admins.includes(a)) return ["admin", "member"];
  return ["member"];
}
