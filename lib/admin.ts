import { cookies } from "next/headers";

export async function isAdmin() {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const jar = await cookies();
  return jar.get("shesmash_admin")?.value === expected;
}
