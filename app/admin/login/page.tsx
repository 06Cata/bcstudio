export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string }>;
}) {
  const sp = (await searchParams) || {};
  return (
    <div>
      <h1 className="display">ADMIN LOGIN</h1>
      {sp.error ? (
        <p style={{ color: "#C8371F", fontWeight: 800 }}>帳號或密碼錯誤。</p>
      ) : null}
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
