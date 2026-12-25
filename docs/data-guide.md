# Data guide — where data lives, how to process it, what's committed

This repo separates **raw inputs** from **processed outputs**, and commits only a
small, deliberate subset. This page explains the rule, then documents every data
source end to end so a visitor (or examiner) can reproduce any result.

## The committed-vs-ignored rule

`/data/` is git-ignored by default (see `.gitignore`), with **carve-outs**. The
policy:

- **Raw inputs** are committed **only if** they are small, self-collected, and
  license-permissive (→ the IELTS transcripts). Large or license-gated raw data
  (→ Duolingo SLAM) is **never committed** — you fetch it yourself.
- **Processed outputs** (anything a script can regenerate) are **ignored**. For
  every result the thesis/API depends on, a **pinned snapshot** is committed under
  `docs/…` so the numbers are traceable even if a model or dependency changes.
- **Per-user / per-session state** (learner profiles, chat traces) is ignored —
  it's runtime state, not research data.

So the pattern is always: **raw (maybe committed) → script → processed (ignored) →
pinned snapshot (committed under `docs/`)**.

## Data sources

### Duolingo SLAM — knowledge-tracing validation (RQ1, RQ3, RQ4, RQ5)
- **Raw:** `data/slam/` — **ignored** (large + license-gated).
- **Obtain:** download the 2018 SLAM tarballs from Harvard Dataverse, DOI
  `10.7910/DVN/8SWHNO` (guestbook-gated), and unpack into `data/slam/` (you should
  have `en_es.slam.20190204.train`, `.dev`, `.dev.key`, etc.).
- **Parser/adapter:** `klg_ai.data.sources` (`load_track`) + `klg_ai.data.dataset`
  (temporal split + cold-node mask). Registry: `DATA_SOURCES` in
  [sources.py](../backend/ai/klg_ai/data/sources.py).
- **Process / run:**
  ```bash
  python -m klg_ai.eval.run --data data/slam --course en_es --split dev \
      --max-learners 400 --out data/eval/results.json
  ```
  (`--max-learners 0` = all; large.) Optional ablation flags: `--mapper {rule,bert,kbert}`
  (RQ2, see `mapping_run`), `--kgt` (RQ5).
- **Output:** `data/eval/results.json` (ignored, regenerable).
- **Pinned snapshot:** `docs/phase5/results.json` (+ `docs/phase7/results.json`,
  `docs/trained-prop/results.json`) — what `GET /api/metrics` serves. Full write-up:
  [phase5-validation.md](phase5-validation.md).

### IELTS mock tests — real-learner external validation (case study)
- **Raw:** `data/ielts/raw/test_NN.md` — **committed** (small + self-collected from
  public videos). One file per test; tolerant format:
  ```
  Score: 6.5
  source: YouTube, Ross IELTS Academy
  Candidate: …
  Examiner: …
  Examiner Feedback: …
  ```
  (Headers may vary — `score:`/`Score:`, `Band 9` — the parser
  normalises them.)
- **Privacy:** anonymized. People are placeholders (`[Candidate_01]`, `[Examiner]`),
  and direct video links are removed because they identify the candidate. New
  transcripts must follow the same rule before they are committed.
- **Parser:** `parse_test()` in [ielts.py](../backend/ai/klg_ai/eval/ielts.py).
- **Process / run** (three arms; see [ielts-case-study](../docs/ielts-case-study/)):
  ```bash
  python -m klg_ai.eval.ielts          # ungraded semantic mapper (pure, no server)
  python -m klg_ai.eval.ielts_graded   # baseline: semantic + Gemini grading
  python -m klg_ai.eval.ielts_tagged   # Gemini tagging arm
  ```
  The `_graded` / `_tagged` runners drive the **live** chat pipeline, so they need
  the backend running (`uvicorn klg_server.main:app --port 8000 --env-file .env`)
  with a Gemini key.
- **Output:** `data/ielts/processed/*.json` (ignored, regenerable).
- **Pinned snapshot:** `docs/ielts-case-study/results.json` (committed) — holds all
  three arms (`ungraded`, `graded`, `tagged`).

### Learner profiles — per-user app state (not research data)
- `data/profiles/*.json` — **ignored**. File-backed persistent learners created via
  the UI / API (`klg_ai.data.profiles`). Runtime state; safe to delete.

### Chat traces — per-session pipeline debug (not research data)
- `data/chat-traces/*.json` — **ignored**. Written when `KLG_TRACE=1`
  (`KLG_TRACE_DIR`); one file per chat session. Debug artifacts.

## Adding a new data type

1. Put raw under `data/<name>/raw/` (or a single file). Decide: small + yours +
   license-OK → commit it (add a `!/data/<name>/` carve-out in `.gitignore`,
   re-ignore `…/processed/`); otherwise leave it ignored and document how to obtain it.
2. Write a parser + a processing CLI under `backend/ai/klg_ai/eval/` (pure `klg_ai`
   if it needs no Gemini/web; drive the live API over HTTP if it does — see
   `ielts_graded.py`).
3. Write processed output to `data/<name>/processed/` (ignored), and **commit a
   pinned aggregate** under `docs/<name>/…` for any number the paper cites.
4. Add a row to the table above.
