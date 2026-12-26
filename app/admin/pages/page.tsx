import { requireAdmin } from "@/lib/admin-actions";
import AdminList from "@/components/AdminList";

export const dynamic = "force-dynamic";

export default async function AdminPagesPage() {
  await requireAdmin();
  return <AdminList kind="pages" />;
}
