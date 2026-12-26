// Minimal Markdown → HTML (port of the Hono version's mdToHtml).
const esc = (s = "") => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function mdToHtml(md = ""): string {
  const lines = String(md).split("\n");
  let out = "", inList = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith("## ")) { if (inList) { out += "</ul>"; inList = false; } out += `<h2>${esc(line.slice(3))}</h2>`; }
    else if (line.startsWith("### ")) { out += `<h3>${esc(line.slice(4))}</h3>`; }
    else if (line.startsWith("- ")) { if (!inList) { out += "<ul>"; inList = true; } out += `<li>${esc(line.slice(2))}</li>`; }
    else if (!line) { if (inList) { out += "</ul>"; inList = false; } }
    else { if (inList) { out += "</ul>"; inList = false; } out += `<p>${esc(line)}</p>`; }
  }
  if (inList) out += "</ul>";
  return out;
}
export { esc };
