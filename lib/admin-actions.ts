// Admin server actions — all require the Google session cookie (see lib/auth.ts).
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAuthed, isOwner, getAdminSession } from "@/lib/auth";
import {
  LANGS,
  listAll,
  save,
  remove,
  getById,
  getSiteSettings,
  setSetting,
  getAllSettings,
  updateInquiry,
  removeInquiry,
  listAdminUsers,
  addAdminUser,
  removeAdminUser,
  countOwners,
  type AdminRole,
  type Kind,
} from "@/lib/db";
import { themeSets, presets, defaultNav } from "@/lib/data/content";

// ── Front-cache invalidation (ISR, on-demand) ──
// Front pages are cached indefinitely (`revalidate = false`) in the D1
// incremental cache and only refreshed here, so an admin edit shows up on
// the next visitor request. Every call revalidates in all four languages.
// Admin pages themselves are never cached (force-dynamic + login cookie),
// so the admin always sees fresh data without any call here.
// Inquiries and admin users never appear on the front — no calls needed.
function revalidateItemPaths(kind: Kind, slugs: string[]) {
  for (const lang of LANGS) {
    revalidatePath(`/${lang}`);
    revalidatePath(`/${lang}/${kind}`);
    for (const slug of slugs) revalidatePath(`/${lang}/${kind}/${slug}`);
  }
  revalidatePath("/sitemap.xml");
}

// Settings / menu change the layout itself (site name, nav, colours,
// analytics, sections) — purge the whole language subtree via the layout.
function revalidateAllFront() {
  for (const lang of LANGS) revalidatePath(`/${lang}`, "layout");
  revalidatePath("/sitemap.xml");
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAuthed())) redirect("/admin/login");
}

// Owner-only gate (a Google login whose allowlist role is owner).
// Non-owners are sent back to the users page with a flag — the
// page renders a clear "owner only" message instead of the list.
export async function requireOwner(): Promise<void> {
  await requireAdmin();
  if (!(await isOwner())) redirect("/admin/users?denied=1");
}

// ── Admin users (allowlist) ──
export async function addAdminUserAction(formData: FormData): Promise<void> {
  await requireOwner();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const name = String(formData.get("name") || "").trim();
  const role = String(formData.get("role") || "editor") as AdminRole;
  try {
    await addAdminUser(email, name, role);
  } catch {
    redirect("/admin/users?error=add");
  }
  redirect("/admin/users");
}

export async function removeAdminUserAction(id: number): Promise<void> {
  await requireOwner();
  const users = await listAdminUsers();
  const target = users.find((u) => u.id === Number(id));
  if (!target) redirect("/admin/users");
  // Never remove the last owner — otherwise nobody could manage users.
  if (target.role === "owner" && (await countOwners()) <= 1) {
    redirect("/admin/users?error=last-owner");
  }
  // A Google login may not remove its own row — have another owner do it.
  const session = await getAdminSession();
  if (session?.method === "google" && session.email === target.email) {
    redirect("/admin/users?error=self");
  }
  await removeAdminUser(Number(id));
  redirect("/admin/users");
}

const FIELDS = [
  "title", "excerpt", "content", "meta_title", "meta_description",
  "keywords_short", "keywords_long", "og_title", "og_description",
  "og_image", "canonical_url", "cover_image", "cover_alt",
  "price_label", "contact_label",
];

function slugify(s: string): string {
  return (
    s.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-").replace(/^-|-$/g, "") || "untitled"
  );
}

// Save all four language rows for one slug (skip a language only when its
// title AND content are both empty). Upserts by (slug, lang); existing row
// ids are passed through so renaming the slug updates in place.
export async function saveItem(kind: Kind, formData: FormData): Promise<void> {
  await requireAdmin();
  const slugRaw = String(formData.get("slug") || "").trim();
  const zhTitle = String(formData.get("zh__title") || "");
  const slug = slugRaw || slugify(zhTitle);
  const parentSlug = String(formData.get("parent_slug") || "");
  const sortOrder = Number(formData.get("sort_order") || 0);
  // Remember pre-save slugs so a rename also invalidates the old URLs.
  const oldSlugs = new Set<string>();
  for (const lang of LANGS) {
    const id = formData.get(`${lang}__id`);
    if (id) {
      const prev = await getById(kind, Number(id));
      if (prev?.slug) oldSlugs.add(prev.slug);
    }
  }
  for (const lang of LANGS) {
    const title = String(formData.get(`${lang}__title`) || "");
    const content = String(formData.get(`${lang}__content`) || "");
    if (!title.trim() && !content.trim()) continue;
    const row: Record<string, any> = {
      slug,
      lang,
      title,
      content,
      excerpt: String(formData.get(`${lang}__excerpt`) || ""),
      status: String(formData.get(`${lang}__status`) || "draft"),
      parent_slug: parentSlug,
      sort_order: sortOrder,
      noindex: formData.get(`${lang}__noindex`) ? 1 : 0,
    };
    for (const f of FIELDS) row[f] = String(formData.get(`${lang}__${f}`) ?? row[f] ?? "");
    const id = formData.get(`${lang}__id`);
    if (id) row.id = Number(id);
    await save(kind, row);
  }
  revalidateItemPaths(kind, [slug, ...oldSlugs]);
  redirect(`/admin/${kind}`);
}

// Delete every language row of one slug.
export async function deleteSlug(kind: Kind, slug: string): Promise<void> {
  await requireAdmin();
  const rows = await listAll(kind);
  for (const r of rows.filter((x) => x.slug === slug && x.id)) {
    await remove(kind, Number(r.id));
  }
  revalidateItemPaths(kind, [slug]);
  redirect(`/admin/${kind}`);
}

// Delete a single row by id (used from the editor).
export async function deleteItem(kind: Kind, id: number): Promise<void> {
  await requireAdmin();
  const row = await getById(kind, id);
  await remove(kind, id);
  if (row?.slug) revalidateItemPaths(kind, [row.slug]);
  redirect(`/admin/${kind}`);
}

// ── Settings ──
// "work" removed: services + works are one merged homepage section now,
// governed by the "services" toggle.
const SECTION_KEYS = ["services", "advantages", "processSection", "articles", "contactForm"];

export async function saveSettings(formData: FormData): Promise<void> {
  await requireAdmin();
  const { site } = await getSiteSettings();
  const next: any = { ...site };
  for (const k of ["name", "shortName", "contactEmail", "contactLine", "contactPhone", "taglineZh", "taglineEn", "taglineEs", "taglineVi", "themePreset"]) {
    const v = formData.get(k);
    if (typeof v === "string") next[k] = v;
  }
  next.social = {
    instagram: String(formData.get("instagram") || ""),
    threads: String(formData.get("threads") || ""),
    youtube: String(formData.get("youtube") || ""),
  };
  // If the theme preset changed, apply that theme's colours; otherwise keep
  // the manually edited colour fields (pre-filled in the form).
  const theme = themeSets.find((x: any) => x.id === formData.get("themePreset"));
  if (theme && formData.get("themePreset") !== site.themePreset) {
    next.colours = { ...(theme as any).colours };
  } else {
    next.colours = {
      cream: String(formData.get("cream") || site.colours?.cream || ""),
      ink: String(formData.get("ink") || site.colours?.ink || ""),
      paper: String(formData.get("paper") || site.colours?.paper || ""),
      accent: String(formData.get("accent") || site.colours?.accent || ""),
      muted: String(formData.get("muted") || site.colours?.muted || ""),
    };
  }
  next.sections = {};
  for (const k of SECTION_KEYS) next.sections[k] = !!formData.get(`section_${k}`);
  next.analytics = {
    ga4Id: String(formData.get("ga4Id") || ""),
    gtmId: String(formData.get("gtmId") || ""),
    googleAdsId: String(formData.get("googleAdsId") || ""),
    googleAdsConversionLabel: String(formData.get("googleAdsConversionLabel") || ""),
    searchConsoleVerification: String(formData.get("searchConsoleVerification") || ""),
    loadInPreview: false,
  };
  await setSetting("site", next);
  revalidateAllFront();
  redirect("/admin/settings");
}

export async function applyPreset(presetId: string): Promise<void> {
  await requireAdmin();
  const p: any = presets.find((x: any) => x.id === presetId);
  if (!p) redirect("/admin/settings");
  const { site } = await getSiteSettings();
  const theme: any = themeSets.find((x: any) => x.id === p.theme);
  const next = {
    ...site,
    themePreset: p.theme,
    colours: theme ? { ...theme.colours } : site.colours,
    featuredGroup: p.featuredGroup || "",
  };
  await setSetting("site", next);
  revalidateAllFront();
  redirect("/admin/settings");
}

export async function importSettings(formData: FormData): Promise<void> {
  await requireAdmin();
  const file = formData.get("settings_file");
  const text =
    file && typeof file === "object" && "text" in file
      ? await (file as File).text()
      : String(formData.get("settings_json") || "");
  let data: any;
  try {
    data = JSON.parse(text);
  } catch {
    redirect("/admin/settings?import=bad");
  }
  if (data.site) await setSetting("site", data.site);
  if (data.nav) await setSetting("nav", data.nav);
  revalidateAllFront();
  redirect("/admin/settings");
}

// ── Menu ──
export async function saveMenu(formData: FormData): Promise<void> {
  await requireAdmin();
  const { nav } = await getSiteSettings();
  const count = Number(formData.get("count") || 0);
  const flat: any[] = [];
  for (let i = 0; i < count; i++) {
    const id = formData.get(`id_${i}`);
    if (!id) continue;
    flat.push({
      id: String(id),
      targetType: String(formData.get(`targetType_${i}`) || "section"),
      target: String(formData.get(`target_${i}`) || ""),
      sort: Number(formData.get(`sort_${i}`) || 0),
      visible: !!formData.get(`visible_${i}`),
      label: {
        zh: String(formData.get(`label_${i}_zh`) || ""),
        en: String(formData.get(`label_${i}_en`) || ""),
        es: String(formData.get(`label_${i}_es`) || ""),
        vi: String(formData.get(`label_${i}_vi`) || ""),
      },
    });
  }
  // Parentage lives in the previous nav; rebuild it by matching ids.
  const prevChildren: Record<string, string | null> = {};
  const walkPrev = (items: any[], parentId: string | null) => {
    for (const it of items || []) {
      prevChildren[it.id] = parentId;
      if (it.children) walkPrev(it.children, it.id);
    }
  };
  walkPrev(nav, null);
  const byId: Record<string, any> = {};
  for (const it of flat) byId[it.id] = { ...it, children: [] };
  const newZh = String(formData.get("new_label_zh") || "").trim();
  if (newZh) {
    const id = `nav-custom-${Date.now()}`;
    byId[id] = {
      id,
      targetType: String(formData.get("new_targetType") || "section"),
      target: String(formData.get("new_target") || ""),
      sort: 99,
      visible: true,
      label: {
        zh: newZh,
        en: String(formData.get("new_label_en") || newZh),
        es: String(formData.get("new_label_es") || formData.get("new_label_en") || newZh),
        vi: String(formData.get("new_label_vi") || formData.get("new_label_en") || newZh),
      },
      children: [],
    };
    prevChildren[id] = String(formData.get("new_parent") || "") || null;
    flat.push(byId[id]);
  }
  const roots: any[] = [];
  for (const it of flat) {
    const parentId = prevChildren[it.id];
    if (parentId && byId[parentId] && parentId !== it.id) byId[parentId].children.push(byId[it.id]);
    else roots.push(byId[it.id]);
  }
  const sortAll = (items: any[]) => {
    items.sort((a, b) => (a.sort || 0) - (b.sort || 0));
    for (const it of items) sortAll(it.children || []);
  };
  sortAll(roots);
  await setSetting("nav", roots.length ? roots : defaultNav);
  revalidateAllFront();
  redirect("/admin/menu");
}

export async function deleteMenuItem(id: string): Promise<void> {
  await requireAdmin();
  const { nav } = await getSiteSettings();
  const drop = (items: any[]): any[] =>
    (items || [])
      .filter((it) => it.id !== id)
      .map((it) => ({ ...it, children: drop(it.children) }));
  await setSetting("nav", drop(nav));
  revalidateAllFront();
  redirect("/admin/menu");
}

// ── Inquiries ──
export async function markInquiryHandled(id: number): Promise<void> {
  await requireAdmin();
  await updateInquiry(id, "handled");
  redirect("/admin/inquiries");
}

export async function deleteInquiry(id: number): Promise<void> {
  await requireAdmin();
  await removeInquiry(id);
  redirect("/admin/inquiries");
}

export async function exportSettingsData(): Promise<Record<string, any>> {
  await requireAdmin();
  return getAllSettings();
}
