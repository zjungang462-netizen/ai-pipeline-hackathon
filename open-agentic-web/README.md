# Evidence Gate (Open Agentic Web)

Browser-static agentic website scaffold for the
[Open Agentic Web Challenge](https://worldwideagenticweb.org/).

It publishes a portable agent network that demos AI Pipeline's evidence-first
ideas: stage board, artifact fingerprints, irreversible hash-locked approval.

## Quick start

```powershell
cd open-agentic-web
node serve_site.mjs . --host 127.0.0.1 --port 8088
```

Open `http://127.0.0.1:8088/`, expand **AI model settings**, add a BYOK provider
key (Otari / OpenRouter / other browser-CORS OpenAI-compatible endpoint), then
ask the assistant to list evidence or approve the gate.

## Layout

| Path | Role |
| --- | --- |
| `agent-manifest.json` | Public site index |
| `evidence_gate.network.json` | Resolved Neuro SAN-style network |
| `runtime/` | Official browser runtime (vendored) |
| `site-actions.js` / `app.js` | Page tools + demo store |
| `bridge/` | Cross-site action bridge |
| `CHECKLIST.md` | Remaining contest work |

## License note

`runtime/` comes from [cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web)
(Apache-2.0). Keep its `LICENSE.txt` when redistributing.
