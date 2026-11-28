# Evidence Board embed

Reusable Open Agentic Web widget that renders an evidence / approval board from a public JSON pack.

```html
<div id="eg-board"></div>
<script type="module">
  import { mountEvidenceBoard } from "./embed/evidence-board.js";
  await mountEvidenceBoard("#eg-board", {
    evidenceUrl: "./evidence/judge-smoke.json",
  });
</script>
```

The host page must be able to `fetch` the evidence JSON (CORS allowed). On this site, `_headers` / Netlify expose `/evidence/*` with `Access-Control-Allow-Origin: *`.
