import { redirect } from "next/navigation";
import { isAuthed } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminRoot() {
  redirect((await isAuthed()) ? "/admin/articles" : "/admin/login");
}
