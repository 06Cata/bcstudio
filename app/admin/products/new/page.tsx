import { requireAdmin } from "@/lib/admin-actions";
import EditorPageLoader from "@/components/EditorPageLoader";

export const dynamic = "force-dynamic";

export default async function NewProductsPage() {
  await requireAdmin();
  return <EditorPageLoader kind="products" />;
}
