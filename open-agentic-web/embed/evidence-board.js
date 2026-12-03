/**
 * Drop-in Evidence Gate board for other Open Agentic Web pages.
 *
 * Usage:
 *   <div id="eg-board"></div>
 *   <script type="module">
 *     import { mountEvidenceBoard } from "https://YOUR_ORIGIN/embed/evidence-board.js";
 *     mountEvidenceBoard("#eg-board", { evidenceUrl: "https://YOUR_ORIGIN/evidence/judge-smoke.json" });
 *   </script>
 */
export async function mountEvidenceBoard(selector, options = {}) {
  const host = document.querySelector(selector);
  if (!host) {
    throw new Error(`mountEvidenceBoard: missing host ${selector}`);
  }
  const evidenceUrl = options.evidenceUrl
    || new URL("../evidence/judge-smoke.json", import.meta.url).href;
  const res = await fetch(evidenceUrl, { credentials: "omit" });
  if (!res.ok) {
    throw new Error(`Failed to load evidence pack: ${res.status}`);
  }
  const pack = await res.json();
  const stages = pack.stages || {};
  const order = options.stages || ["report", "code", "test", "review", "approve"];

  // Built with DOM APIs only: pack fields are data and are never parsed as HTML.
  const text = (tag, value, className) => {
    const el = document.createElement(tag);
    el.textContent = value;
    if (className) el.className = className;
    return el;
  };
  const token = (value) => (/^[a-z_-]{1,32}$/.test(String(value)) ? String(value) : "unknown");

  host.replaceChildren();
  host.classList.add("eg-board");
  host.appendChild(text(
    "p",
    `run ${pack.run_id || "—"} · ${pack.status || "—"} · ${pack.source || ""}`,
    "eg-meta",
  ));

  const grid = document.createElement("div");
  grid.className = "eg-grid";
  for (const name of order) {
    const stage = stages[name] || { status: "unknown" };
    const card = document.createElement("article");
    card.className = `eg-stage eg-${token(stage.status || "unknown")}`;
    card.append(
      text("h3", name),
      text("p", stage.status || "unknown", "eg-status"),
      text("p", stage.artifact_hash || stage.required_hash || "—", "eg-hash"),
    );
    grid.appendChild(card);
  }
  host.appendChild(grid);

  if (!document.getElementById("eg-board-style")) {
    const style = document.createElement("style");
    style.id = "eg-board-style";
    style.textContent = `
      .eg-board{font-family:ui-sans-serif,system-ui,sans-serif;color:#e7f2ec}
      .eg-meta{font:12px ui-monospace,monospace;opacity:.75;margin:0 0 .75rem}
      .eg-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:.6rem}
      .eg-stage{border:1px solid #24332c;border-radius:12px;padding:.7rem;background:#121a17}
      .eg-stage h3{margin:0;font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;opacity:.7}
      .eg-status{margin:.35rem 0;font-weight:600}
      .eg-hash{margin:0;font:11px ui-monospace,monospace;word-break:break-all;opacity:.7}
      .eg-passed .eg-status{color:#34d399}
      .eg-pending .eg-status{color:#f59e0b}
      .eg-approved .eg-status{color:#2dd4bf}
      .eg-rejected .eg-status{color:#fb7185}
    `;
    document.head.appendChild(style);
  }
  return pack;
}
