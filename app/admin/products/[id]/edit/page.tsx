import { requireAdmin } from "@/lib/admin-actions";
import EditorPageLoader from "@/components/EditorPageLoader";

export const dynamic = "force-dynamic";

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  return <EditorPageLoader kind="products" id={id} />;
}
