# DevPost submission kit — Evidence Gate

## URLs

- GitHub repo: https://github.com/zjungang462-netizen/ai-pipeline-hackathon
- **Primary live site (Netlify, inbound CORS):** https://evidence-gate-oaw.netlify.app/
- Manifest: https://evidence-gate-oaw.netlify.app/agent-manifest.json
- Evidence pack: https://evidence-gate-oaw.netlify.app/evidence/judge-smoke.json
- Mirror (GitHub Pages): https://zjungang462-netizen.github.io/ai-pipeline-hackathon/

## Elevator pitch (EN)

Evidence Gate turns AI Pipeline’s offline, hash-locked delivery loop into an Open Agentic Web site: stage evidence is public JSON, irreversible approvals require browser confirmation, visitors bring their own LLM key, and the network can call Deadline Desk and RungLab after consent. A reusable `#eg-board` embed lets other agentic sites show the same evidence board.

## 一句话（中文）

把 AI Pipeline 的「真实测试门禁 + 哈希审批」做成可互连的浏览器 Agent 网站：公开证据 JSON、BYOK、跨站 peer、可嵌入证据看板。

## Demo script (≤2 minutes, speak yourself)

1. Open the live URL. Show the pipeline board (judge-smoke hashes). Toggle 中文/EN.
2. Expand AI model settings → already connected via Otari (or Connect once).
3. Ask: “List the evidence hashes.” Show SHA-256 from the real offline judge demo.
4. Ask: “Approve the gate with the required hash.” Confirm the browser dialog. Board → approved.
   - Say it out loud: this approval is private to this tab. Peers calling `get_pipeline_state` / `list_evidence` still read the published pack (`scope: published-pack`, status `awaiting_approval`).
   - Reject and reset also ask for confirmation first; a rejected run cannot be approved until reset.
5. Ask: “Ask Deadline Desk which AI hackathons close soon.” Accept peer consent. Show partner answer.
6. (Optional) Ask RungLab to validate the manifest. Close with: “Evidence before trust; host never pays for LLM calls.”

## Screenshots to capture

1. Hero + board with real hashes  
2. AI settings / Otari connected  
3. Approve confirmation dialog  
4. Peer consent + Deadline Desk answer  
5. Embed snippet / widget section  

## Built with

HTML/CSS/JS, nsDeploy browser runtime (Apache-2.0), Neuro SAN-style network JSON, Otari BYOK, AI Pipeline agent-orchestrator evidence export.

## Otari usage (DevPost field)

- **Otari account email:** `<fill in before submitting: the email of the Otari account used to connect>`
- **Using Otari:** We use Otari for visitor BYOK. "Connect with Otari" signs the visitor in with OAuth (PKCE) and gets a spend-limited key for this site, so the site itself never pays for model calls. The demo model is `alibaba/qwen3.8-flash`.
- **Problem we hit:** The Otari key is stored only in the browser that authorized it, per site origin. A key approved on one device or on a localhost test address does not carry over to the public site, so we had to re-authorize during testing.
- **How it could improve:** Let a visitor reuse an existing Otari authorization across origins and devices (for example after a single sign-in), and show the key's remaining limit and expiry on the same page.

## What YOU still must do

1. Record the YouTube video with your own voice (contest forbids AI-narrated demo).  
2. Fill in the Otari account email above and confirm the "problem we hit" sentence matches your experience.  
3. Submit on DevPost with the URLs above (primary site is already on Netlify with inbound CORS).
