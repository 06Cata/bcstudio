import { notFound } from "next/navigation";
import { get, getById, listAll, LANGS, type Kind, type Item } from "@/lib/db";
import EditorForm from "@/components/EditorForm";

// Shared server loader for /admin/{kind}/new and /admin/{kind}/{id}/edit.
// Loads all four language rows for the slug and passes them to the client
// EditorForm. For pages, also passes zh page titles for the parent select.
export default async function EditorPageLoader({ kind, id }: { kind: Kind; id?: string }) {
  let slug = "";
  let rows: Record<string, Item | null> = { zh: null, en: null, es: null, vi: null };
  if (id) {
    const one = await getById(kind, Number(id));
    if (!one) notFound();
    slug = one.slug;
    for (const l of LANGS) rows[l] = await get(kind, slug, l);
  }
  let pageOptions: { slug: string; title: string }[] = [];
  if (kind === "pages") {
    const all = await listAll("pages");
    const seen = new Map<string, string>();
    for (const p of all) if (p.lang === "zh" && !seen.has(p.slug)) seen.set(p.slug, p.title);
    pageOptions = [...seen.entries()].map(([s, title]) => ({ slug: s, title }));
  }
  return <EditorForm kind={kind} slug={slug} rows={rows} pageOptions={pageOptions} />;
}
