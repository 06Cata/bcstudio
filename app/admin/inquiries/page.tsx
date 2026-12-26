import { requireAdmin, markInquiryHandled, deleteInquiry } from "@/lib/admin-actions";
import { listInquiries } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminInquiriesPage() {
  await requireAdmin();
  const items = await listInquiries();
  return (
    <div>
      <h1 className="display">詢問單 INQUIRIES</h1>
      <table>
        <thead>
          <tr>
            <th>姓名／公司</th>
            <th>Email / 電話 / LINE</th>
            <th>服務</th>
            <th>預算／時程</th>
            <th>需求</th>
            <th>狀態</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan={7}>尚無詢問單。</td>
            </tr>
          ) : null}
          {items.map((it) => (
            <tr key={it.id}>
              <td>
                {it.name}
                {it.company ? (
                  <>
                    <br />
                    <span className="small">{it.company}</span>
                  </>
                ) : null}
              </td>
              <td className="small">
                {it.email}
                <br />
                {it.phone} {it.line}
              </td>
              <td className="small">{it.services || ""}</td>
              <td className="small">
                {it.budget || ""}
                <br />
                {it.timeline || ""}
              </td>
              <td className="small">
                {(it.message || "").slice(0, 120)}
                {it.attachment_name ? (
                  <>
                    <br />
                    附件：{it.attachment_name}
                  </>
                ) : null}
              </td>
              <td>
                {it.status}
                <br />
                <span className="small">{it.created_at || ""}</span>
              </td>
              <td style={{ whiteSpace: "nowrap" }}>
                <form
                  action={async () => {
                    "use server";
                    await markInquiryHandled(Number(it.id));
                  }}
                  style={{ display: "inline" }}
                >
                  <button type="submit" style={{ padding: "4px 10px" }}>
                    已處理
                  </button>
                </form>{" "}
                <form
                  action={async () => {
                    "use server";
                    await deleteInquiry(Number(it.id));
                  }}
                  style={{ display: "inline" }}
                >
                  <button type="submit" style={{ padding: "4px 10px" }}>
                    刪除
                  </button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
