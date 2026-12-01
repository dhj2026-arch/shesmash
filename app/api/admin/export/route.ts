import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { listRegistrations, toCsv } from "@/lib/registrations";

export async function GET() {
  const jar = await cookies();
  if (jar.get("shesmash_admin")?.value !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }
  const rows = await listRegistrations();
  const csv = toCsv(rows);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=shesmash-inscriptions.csv",
    },
  });
}
