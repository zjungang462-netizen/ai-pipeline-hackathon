# DevPost submission kit — Evidence Gate

## URLs

- GitHub repo: https://github.com/zjungang462-netizen/ai-pipeline-hackathon
- Live site (GitHub Pages): https://zjungang462-netizen.github.io/ai-pipeline-hackathon/
- Manifest: https://zjungang462-netizen.github.io/ai-pipeline-hackathon/agent-manifest.json
- Evidence pack: https://zjungang462-netizen.github.io/ai-pipeline-hackathon/evidence/judge-smoke.json
- Prefer Netlify/Cloudflare mirror for inbound CORS (see `netlify.toml` / `_headers`)

## Elevator pitch (EN)

Evidence Gate turns AI Pipeline’s offline, hash-locked delivery loop into an Open Agentic Web site: stage evidence is public JSON, irreversible approvals require browser confirmation, visitors bring their own LLM key, and the network can call Deadline Desk and RungLab after consent. A reusable `#eg-board` embed lets other agentic sites show the same evidence board.

## 一句话（中文）

把 AI Pipeline 的「真实测试门禁 + 哈希审批」做成可互连的浏览器 Agent 网站：公开证据 JSON、BYOK、跨站 peer、可嵌入证据看板。

## Demo script (≤2 minutes, speak yourself)

1. Open the live URL. Show the pipeline board (judge-smoke hashes). Toggle 中文/EN.
2. Expand AI model settings → already connected via Otari (or Connect once).
3. Ask: “List the evidence hashes.” Show SHA-256 from the real offline judge demo.
4. Ask: “Approve the gate with the required hash.” Confirm the browser dialog. Board → approved.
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

## What YOU still must do

1. Record the YouTube video with your own voice (contest forbids AI-narrated demo).  
2. Submit on DevPost with the URLs above.  
3. (Recommended) `npx netlify deploy --dir=open-agentic-web --prod` after `netlify login` for full inbound CORS.
