import { NextResponse } from "next/server";
import { addInquiry } from "@/lib/db";

// Contact form submission. Attachment file bytes are NOT stored on
// Workers (no disk) — only the filename is recorded, same as the Hono
// version. R2 upload is a documented follow-up, not required to run.
export async function POST(req: Request) {
  try {
    const fd = await req.formData();
    const get = (k: string) => String(fd.get(k) ?? "");
    const services = fd.getAll("services").map(String).join("、");
    const file = fd.get("attachment");
    const attachmentName = file && typeof file === "object" && "name" in file ? String((file as File).name) : "";
    await addInquiry({
      name: get("name"),
      company: get("company"),
      email: get("email"),
      phone: get("phone"),
      line: get("line"),
      services,
      budget: get("budget"),
      timeline: get("timeline"),
      message: get("message"),
      attachment_name: attachmentName,
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
