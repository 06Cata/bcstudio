import { requireAdmin, addAdminUserAction, removeAdminUserAction } from "@/lib/admin-actions";
import { isOwner, getAdminSession } from "@/lib/auth";
import { listAdminUsers, countOwners, ADMIN_ROLES, type AdminRole } from "@/lib/db";

export const dynamic = "force-dynamic";

const ROLE_LABEL: Record<AdminRole, string> = {
  owner: "擁有者",
  admin: "管理員",
  editor: "編輯",
};

const ERRORS: Record<string, string> = {
  denied: "只有擁有者可以管理使用者名單。",
  add: "新增失敗：請檢查 Gmail 格式，或該 Gmail 已經在名單裡了。",
  "last-owner": "不能刪除最後一位擁有者：請先將其他人設為擁有者。",
  self: "不能刪除自己的帳號：請用帳號密碼登入，或請另一位擁有者刪除。",
};

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ denied?: string; error?: string }>;
}) {
  await requireAdmin();
  const sp = (await searchParams) || {};
  const owner = await isOwner();
  const session = await getAdminSession();
  const users = owner ? await listAdminUsers() : [];
  const owners = owner ? await countOwners() : 0;

  return (
    <div>
      <h1 className="display">使用者 USERS</h1>
      <p className="small">
        後台登入權限名單：只有這張表裡的 Gmail 可以用 Google 登入後台。交給新業主時，擁有者在這裡加入對方的 Gmail、再移除舊的帳號即可；帳號密碼登入不受這張表限制（擁有者等級）。
      </p>
      {sp.denied || sp.error ? (
        <p style={{ color: "#C8371F", fontWeight: 800 }}>{ERRORS[sp.error || "denied"] || ERRORS.denied}</p>
      ) : null}
      {!owner ? (
        <p style={{ fontWeight: 800 }}>只有擁有者可以管理使用者名單。你的角色是「{session?.role ? ROLE_LABEL[session.role] : "—"}」。</p>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th>Gmail</th>
                <th>姓名</th>
                <th>角色</th>
                <th>加入時間</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isSelf = session?.method === "google" && session.email === u.email;
                const isLastOwner = u.role === "owner" && owners <= 1;
                return (
                  <tr key={u.id}>
                    <td>{u.email}</td>
                    <td>{u.name || "—"}</td>
                    <td>{ROLE_LABEL[u.role]}</td>
                    <td className="small">{u.created_at || ""}</td>
                    <td>
                      {isSelf || isLastOwner ? (
                        <span className="small">{isSelf ? "自己" : "最後一位擁有者"}</span>
                      ) : (
                        <form action={removeAdminUserAction.bind(null, Number(u.id))}>
                          <button type="submit">刪除</button>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <h2 style={{ marginTop: 32 }}>新增使用者</h2>
          <form action={addAdminUserAction}>
            <label>
              Gmail
              <input name="email" type="email" required placeholder="name@gmail.com" />
            </label>
            <label>
              姓名
              <input name="name" placeholder="例如 王小明" />
            </label>
            <label>
              角色{" "}
              <select name="role" defaultValue="editor">
                {ADMIN_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABEL[r]}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit">加入名單</button>
          </form>
          <p className="small">
            角色說明：擁有者可以管理這張名單；管理員與編輯目前都可以管理文章／產品／頁面內容，差別在於只有擁有者能進這頁。加入後，對方即可用該 Gmail 登入後台。
          </p>
        </>
      )}
    </div>
  );
}
