"use client";
import { useState } from "react";
import { t } from "@/lib/data/i18n";

export default function ContactForm({ lang, services }: { lang: string; services: any[] }) {
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/contact", { method: "POST", body: fd });
    if (res.ok) setSent(true);
    else setErr("送出失敗，請再試一次。");
  }
  if (sent) return <p>{t(lang, "formSent")}</p>;
  return (
    <form onSubmit={onSubmit} encType="multipart/form-data">
      <label>{t(lang, "formName")}<input name="name" required /></label>
      <label>{t(lang, "formEmail")}<input name="email" type="email" required /></label>
      <label>{t(lang, "formPhone")}<input name="phone" /></label>
      <label>{t(lang, "formLine")}<input name="line" /></label>
      <fieldset>
        <legend>{t(lang, "formServices")}</legend>
        {services.map((s: any) => (
          <label className="check" key={s.id}>
            <input type="checkbox" name="services" value={s.title?.[lang] ?? s.title?.en ?? s.id} style={{ width: "auto" }} /> {s.title?.[lang] ?? s.title?.en ?? s.id}
          </label>
        ))}
      </fieldset>
      <label>{t(lang, "formBudget")}<input name="budget" /></label>
      <label>{t(lang, "formTimeline")}<input name="timeline" /></label>
      <label>{t(lang, "formMessage")}<textarea name="message" rows={5} /></label>
      <label>{t(lang, "formAttachment")}<input name="attachment" type="file" /></label>
      {err ? <p style={{ color: "#C8371F", fontWeight: 800 }}>{err}</p> : null}
      <button type="submit">{t(lang, "formSubmit")}</button>
    </form>
  );
}
