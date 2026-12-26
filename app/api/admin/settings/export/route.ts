import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { getAllSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET /api/admin/settings/export — download all stored settings as JSON.
export async function GET() {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "未登入" }, { status: 401 });
  }
  const all = await getAllSettings();
  return new Response(JSON.stringify(all, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="bc-studio-settings.json"',
    },
  });
}
