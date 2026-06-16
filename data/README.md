# `data/` — inputs and processed outputs

Most of this directory is **git-ignored**. What is and isn't committed, where each
dataset comes from, and the exact command that turns raw → processed is documented
in **[`docs/data-guide.md`](../docs/data-guide.md)**.

Quick orientation:

| subdir | what | committed? |
|--------|------|-----------|
| `slam/` | Duolingo SLAM (download from Harvard Dataverse) | no — fetch it yourself |
| `ielts/raw/` | real IELTS mock-test transcripts | **yes** |
| `ielts/processed/` | per-test engine output (regenerable) | no |
| `eval/` | SLAM eval output (regenerable) | no |
| `profiles/`, `chat-traces/` | per-user / per-session runtime state | no |

Pinned, paper-citable snapshots of every result live under `docs/…`
(e.g. `docs/phase5/results.json`, `docs/ielts-case-study/results.json`).
