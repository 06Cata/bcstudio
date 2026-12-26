import { isGoogleConfigured } from "@/lib/google-oauth";

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  "no-access": "此帳號沒有後台權限：你的 Gmail 不在後台使用者名單裡，請聯絡網站擁有者將你加入。",
  "google-not-configured": "尚未設定 Google 登入：請先在 Cloudflare 設定 GOOGLE_CLIENT_ID／GOOGLE_CLIENT_SECRET。",
  "google-failed": "Google 登入失敗，請再試一次。",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string }>;
}) {
  const sp = (await searchParams) || {};
  const googleReady = await isGoogleConfigured();
  return (
    <div>
      <h1 className="display">ADMIN LOGIN</h1>
      {sp.error && ERRORS[sp.error] ? (
        <p style={{ color: "#C8371F", fontWeight: 800 }}>{ERRORS[sp.error]}</p>
      ) : sp.error ? (
        <p style={{ color: "#C8371F", fontWeight: 800 }}>帳號或密碼錯誤。</p>
      ) : null}
      {googleReady ? (
        <>
          <p>
            <a className="btn" href="/api/auth/google">
              使用 Gmail 登入
            </a>
          </p>
          <p className="small">
            以 Google 帳號登入；只有後台使用者名單裡的 Gmail 可以進入。
          </p>
          <p className="small">— 或使用帳號密碼登入 —</p>
        </>
      ) : (
        <p className="small">
          尚未設定 Google 登入（缺少 GOOGLE_CLIENT_ID／GOOGLE_CLIENT_SECRET），目前僅能使用帳號密碼登入。
        </p>
      )}
      <form method="post" action="/api/admin/login">
        <label>
          帳號
          <input name="username" autoComplete="username" />
        </label>
        <label>
          密碼
          <input name="password" type="password" autoComplete="current-password" />
        </label>
        <button type="submit">登入</button>
      </form>
      <p className="small">
        預設帳號 admin／密碼 change-me-please，請務必在使用前改掉（環境變數 ADMIN_USER／ADMIN_PASSWORD／SESSION_SECRET）。
      </p>
    </div>
  );
}
