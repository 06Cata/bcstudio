import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { getEnv } from "@/lib/db";

export const dynamic = "force-dynamic";

const NO_AI_ERROR = "Workers AI 未設定：正式站部署到 Cloudflare 後才可使用 AI 翻譯";

// POST /api/admin/translate { title, excerpt, content, from, to }.
// Uses the Workers AI binding (env.AI) when present. When there is no
// binding (local dev / plain `next build` without OpenNext), returns 501
// with an honest message — NEVER a fake or machine-guessed translation.
export async function POST(req: Request) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "未登入" }, { status: 401 });
  }
  let body: any = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "請求不是有效的 JSON。" }, { status: 400 });
  }
  const { title = "", excerpt = "", content = "", from, to } = body;
  if (!from || !to || from === to) {
    return NextResponse.json({ error: "請指定不同的來源與目標語系。" }, { status: 400 });
  }
  const env = await getEnv();
  const ai = env?.AI;
  if (!ai || typeof ai.run !== "function") {
    return NextResponse.json({ error: NO_AI_ERROR }, { status: 501 });
  }
  try {
    const runOne = async (text: string): Promise<string> => {
      if (!text.trim()) return "";
      const out: any = await ai.run("@cf/meta/m2m100-1.2b", {
        text,
        source_lang: from,
        target_lang: to,
      });
      const translated = out?.translated_text ?? out?.result?.translated_text ?? out?.response ?? "";
      return typeof translated === "string" ? translated : String(translated ?? "");
    };
    const [tTitle, tExcerpt, tContent] = await Promise.all([
      runOne(String(title)),
      runOne(String(excerpt)),
      runOne(String(content)),
    ]);
    return NextResponse.json({ title: tTitle, excerpt: tExcerpt, content: tContent });
  } catch (e) {
    return NextResponse.json({ error: `AI 翻譯失敗：${String(e)}` }, { status: 502 });
  }
}
