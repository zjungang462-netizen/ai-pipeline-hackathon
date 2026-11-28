"""Run the offline judge demo in a kept folder and export SHA-256 evidence for the site."""
from __future__ import annotations

import hashlib
import json
import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "agent-orchestrator"
SITE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

from verify_judge_demo import verify  # noqa: E402


def sha_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> int:
    work = SITE / "evidence" / "_work"
    if work.exists():
        shutil.rmtree(work)
    work.mkdir(parents=True)
    verify(work)

    run = work / ".workbench/kiroween-demo-state/runs/judge-smoke"
    state = json.loads((run / "state.json").read_text(encoding="utf8"))

    req = run / "reports/requirements_report.md"
    if not req.exists():
        req = next((run / "reports").glob("*"), None)

    code_attempt = run / "stages/coding/attempts/2"
    code_files = sorted(p for p in code_attempt.rglob("*") if p.is_file())
    # Prefer a source/diff-like artifact for display.
    code_art = next(
        (p for p in code_files if p.suffix in {".py", ".diff", ".patch", ".txt", ".md"}),
        code_files[0] if code_files else None,
    )
    test_record_1 = run / "stages/testing/attempts/1/test_record.json"
    test_record_2 = run / "stages/testing/attempts/2/test_record.json"
    review = run / "stages/acceptance/attempts/1/review_verdict.json"

    test_1 = json.loads(test_record_1.read_text(encoding="utf8"))
    test_2 = json.loads(test_record_2.read_text(encoding="utf8"))
    verdict = json.loads(review.read_text(encoding="utf8"))

    code_hash = sha_file(code_art) if code_art else hashlib.sha256(b"missing-code").hexdigest()
    test_hash = sha_file(test_record_2)
    review_hash = sha_file(review)
    report_hash = sha_file(req) if req and req.exists() else hashlib.sha256(
        json.dumps(state, sort_keys=True).encode()
    ).hexdigest()
    required = hashlib.sha256((code_hash + test_hash + review_hash).encode()).hexdigest()

    pack = {
        "source": "agent-orchestrator/scripts/verify_judge_demo.py",
        "run_id": "judge-smoke",
        "product": "AI Pipeline / agent-orchestrator",
        "version": "0.5.10-hackathon",
        "exported_at": datetime.now(timezone.utc).isoformat(),
        "status": "awaiting_approval",
        "story": (
            "Offline judge demo: first test failed (exit 1), coding repaired, "
            "second test passed (exit 0), review passed, approval gate reached."
        ),
        "stages": {
            "report": {
                "status": "passed",
                "artifact_hash": report_hash,
                "summary": "Build demo module through evidence-gated stages.",
            },
            "code": {
                "status": "passed",
                "artifact_hash": code_hash,
                "files": [str(code_art.relative_to(run)).replace("\\", "/")] if code_art else [],
                "diff": (code_art.read_text(encoding="utf8", errors="replace")[:4000] if code_art else ""),
                "attempts": 2,
            },
            "test": {
                "status": "passed",
                "artifact_hash": test_hash,
                "exit_code": test_2.get("exit_code", 0),
                "log": (
                    f"attempt1 exit={test_1.get('exit_code')} "
                    f"(assertion failed)\n"
                    f"attempt2 exit={test_2.get('exit_code')}\n"
                    f"{str(test_2.get('output', ''))[:2500]}"
                ),
                "first_exit_code": test_1.get("exit_code"),
            },
            "review": {
                "status": "passed",
                "artifact_hash": review_hash,
                "verdict": {
                    "pass": verdict.get("verdict") == "pass",
                    "issues": verdict.get("issues", []),
                    "summary": "Judge-demo review_verdict.json: pass with empty issues.",
                },
            },
            "approve": {
                "status": "pending",
                "required_hash": required,
                "approved_hash": None,
                "note": None,
            },
        },
    }

    out = SITE / "evidence" / "judge-smoke.json"
    out.write_text(json.dumps(pack, indent=2, ensure_ascii=False) + "\n", encoding="utf8")
    # Drop heavy worktree copy; keep only the public pack.
    shutil.rmtree(work, ignore_errors=True)
    print(f"Wrote {out}")
    print(f"approval_required_hash={required}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
