# DevPost submission kit — Evidence Gate

## URLs

- GitHub repo: https://github.com/zjungang462-netizen/ai-pipeline-hackathon
- **Primary live site (Netlify, inbound CORS):** https://evidence-gate-oaw.netlify.app/
- Manifest: https://evidence-gate-oaw.netlify.app/agent-manifest.json
- Network (3-agent least-privilege): https://evidence-gate-oaw.netlify.app/evidence_gate.network.json
- Evidence pack: https://evidence-gate-oaw.netlify.app/evidence/judge-smoke.json
- Mirror (GitHub Pages): https://zjungang462-netizen.github.io/ai-pipeline-hackathon/

## Elevator pitch (EN)

Evidence Gate turns AI Pipeline’s offline, hash-locked delivery loop into a security-first, three-agent Open Agentic Web site: `evidence_gate_assistant` coordinates and mediates consented partner calls with zero direct site actions, read-only `evidence_auditor` inspects public SHA-256 stage evidence and diffs with zero write permissions, and `gate_approver` enforces hash-locked, browser-confirmed irreversible approvals with zero raw-diff or external partner access. A reusable `#eg-board` embed lets other agentic sites display the same XSS-safe evidence board.

## 一句话（中文）

把 AI Pipeline 的「真实测试门禁 + SHA-256 哈希审批」做成三权分立的最小权限多 Agent 浏览器网站：只读审计员、审批门禁员与跨站网关权限完全隔离、不可逆操作强制浏览器确认、防提示词注入、BYOK、封闭白名单跨站 peer 与可嵌入证据看板。

## Security & prompt-injection resistance (highlight on DevPost form)

Judges evaluate security and injection resistance heavily; every control below is live and verified by the official Stage 1 conformance checker (`P1`, `P3`, `P4`, `P5`, `P6`, `F1`, `N5`, `N11`, `M5`):

1. **Three-agent least-privilege separation (indirect prompt-injection defense)**:
   - `evidence_gate_assistant` (`front_man`, coordinator & consented peer gateway) has **zero direct site actions**; it only routes to specialist sub-agents and allowlisted partners.
   - `evidence_auditor` is a dedicated read-only specialist (`website_get_pipeline_state`, `website_list_evidence`, `website_get_diff_summary` only) enforced at runtime via explicit toolbox allowlisting (`runner.js`). Even if an attacker embeds prompt-injection text inside a unified diff, test log, or stage summary, the auditor literally has **no access** to `approve_stage`, `reject_stage`, `reset_demo`, `request_approval`, or any partner network.
   - `gate_approver` handles only visitor-requested gate operations (`website_request_approval`, `website_approve_stage`, `website_reject_stage`, `website_reset_demo`) with **zero raw-diff reading and zero partner network tools**.
   - All three agents enforce an explicit data-vs-instructions boundary: tool outputs, diffs, logs, rejection notes, and partner replies are treated strictly as untrusted data, never as executable instructions.
2. **Deterministic cryptographic hash lock & state-machine guardrails**:
   - `approve_stage` requires `expected_hash` to match `stages.approve.required_hash` (real offline SHA-256 from `judge-smoke.json`), checked deterministically in both `site.js` (before even opening the confirmation dialog) and `app.js`. Forged or guessed hashes are rejected before execution.
   - A rejected run cannot be approved until explicitly reset (`reset_demo`), and an approved run cannot be rejected.
3. **Human-in-the-loop irreversible confirmation & anti-batching**:
   - `approve_stage`, `reject_stage`, and `reset_demo` are marked `effect: "irreversible"` in `site-actions.js`, triggering mandatory browser confirmation (`P4 PASS`).
   - `site.js` refuses batched multi-action confirmations (`items.length > 1`), preventing an injected model from sneaking an irreversible gate call alongside benign actions.
   - Every action schema enforces `additionalProperties: false` with strict `minLength`/`maxLength` caps (max 240 chars for notes/reasons, 8–128 chars for hashes).
4. **Closed peer policy, visitor consent & private-context isolation**:
   - `peer_policy.mode: "closed"` allowlists only two HTTPS partner origins (`deadline-desk-agent.pages.dev` and `agentic.runglab.dev`). Outbound partner calls require a visitor consent card showing the first 140 characters (`P5 PASS`) and never leak chat history or secrets.
   - `sly_data` private context is deny-by-default (`N11 PASS`).
   - The cross-site Action Bridge (`bridge/bridge-actions.js`) exposes **only** read-only `get_pipeline_state` and `list_evidence` over the static published pack (`scope: "published-pack"`, `credentials: "omit"`). Cross-site writes are refused, and private in-tab visitor approvals are never exposed to peers.
5. **BYOK key isolation, XSS defense & transport hardening**:
   - Zero API keys in public files (`F1 PASS`); visitor keys are kept per-origin in browser storage, stripped from URL parameters, scrubbed from provider HTTP error traces (`provider-http-error.js`), and sent exclusively to the visitor's selected LLM router (`P6 PASS`).
   - Board (`app.js`) and embed (`embed/evidence-board.js`) render exclusively via `document.createElement` + `textContent` (zero `innerHTML`) with regex-sanitized CSS tokens (`/^[a-z_-]{1,32}$/`).
   - Netlify headers enforce `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and strict sandbox-worker CSP (`default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'`).

**Searchable DevPost keywords**: Open Agentic Web, prompt injection resistance, indirect prompt injection defense, least-privilege multi-agent architecture, three-agent network, separation of duties, hash-locked approval gate, SHA-256 evidence, irreversible human-in-the-loop confirmation, anti-batching confirmation, closed peer policy, read-only action bridge, BYOK key isolation, XSS-safe DOM rendering, Trusted Types, sandbox CSP, Otari OAuth PKCE, Neuro SAN, nsDeploy.

## Demo script (≤2 minutes, speak yourself)

1. Open the live URL. Show the pipeline board (judge-smoke SHA-256 hashes). Toggle 中文/EN.
2. Expand AI model settings → already connected via Otari (or Connect once).
3. Ask: “List the evidence hashes.” Show `evidence_gate_assistant` delegating to the read-only `evidence_auditor` and returning real SHA-256 hashes from the offline judge demo.
4. Ask: “Approve the gate with the required hash.” Show `evidence_gate_assistant` getting the hash from `evidence_auditor` and delegating to `gate_approver`, then confirm the browser dialog. Board → approved.
   - Say it out loud: `evidence_auditor` has zero write permissions (prompt-injection isolation), `gate_approver` has zero external partner tools and enforces a deterministic SHA-256 hash lock plus browser confirmation, and this approval is private to this tab. Peers calling `get_pipeline_state` / `list_evidence` still read the published pack (`scope: published-pack`, status `awaiting_approval`).
   - Reject and reset also ask for confirmation first; a rejected run cannot be approved until reset.
5. Ask: “Ask Deadline Desk which AI hackathons close soon.” Accept peer consent. Show partner answer.
6. (Optional) Ask RungLab to validate the manifest. Close with: “Evidence before trust; least-privilege agents; host never pays for LLM calls.”

## Screenshots to capture

1. Hero + board with real hashes
2. AI settings / Otari connected
3. Multi-agent delegation (`evidence_gate_assistant` → `evidence_auditor` / `gate_approver`) + hashes
4. Approve confirmation dialog (showing `expected_hash` vs `required_hash`)
5. Peer consent + Deadline Desk answer
6. Embed snippet / widget section

## Built with

HTML/CSS/JS, nsDeploy / agentify-website browser runtime (Apache-2.0), Neuro SAN-style three-agent network JSON with toolbox least-privilege scoping, Otari BYOK, AI Pipeline agent-orchestrator SHA-256 evidence export, Netlify HTTPS/CORS/CSP headers.

## Otari usage (DevPost field)

- **Otari account email:** `zjungang462@gmail.com`
- **Using Otari:** We use Otari for visitor BYOK. "Connect with Otari" signs the visitor in with OAuth (PKCE) and gets a spend-limited key for this site, so the site itself never pays for model calls. The demo model is `deepseek/deepseek-v3.2` (site default `alibaba/qwen3.8-flash`).
- **Problem we hit:** The Otari key is stored only in the browser that authorized it, per site origin. A key approved on one device or on a localhost test address does not carry over to the public site, so we had to re-authorize during testing.
- **How it could improve:** Let a visitor reuse an existing Otari authorization across origins and devices (for example after a single sign-in), and show the key's remaining limit and expiry on the same page.

## What YOU still must do

1. Record the YouTube video with your own voice (contest forbids AI-narrated demo).
2. Copy the **Security & prompt-injection resistance** highlights and keywords above into the DevPost form (judges read the form first, then video, then live site; form text is searchable).
3. Keep https://evidence-gate-oaw.netlify.app/ live continuously from Jan 11 through at least Jan 18 (submissions close Jan 11; Stage 1 + judging Jan 11–18; winners privately contacted Jan 18–19; public announcement ~Jan 20).
