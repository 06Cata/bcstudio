"use client";

import { deleteSlug } from "@/lib/admin-actions";
import type { Kind } from "@/lib/db";

// Delete-all-languages button with a confirm() guard.
export default function DeleteForm({ kind, slug }: { kind: Kind; slug: string }) {
  return (
    <form
      action={async () => {
        await deleteSlug(kind, slug);
      }}
      style={{ display: "inline" }}
      onSubmit={(e) => {
        if (!confirm("確定刪除這個項目的全部語系？")) e.preventDefault();
      }}
    >
      <button type="submit" style={{ padding: "4px 10px" }}>
        刪除
      </button>
    </form>
  );
}
