import { requireAdmin } from "@/lib/admin-actions";
import AdminList from "@/components/AdminList";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  await requireAdmin();
  return <AdminList kind="products" />;
}
