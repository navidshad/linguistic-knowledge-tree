# Course Work Paper 2 — New / Changed Sections

> **How to use this file.** Work 2 keeps the Introduction (§1.1–§1.7) and the whole
> Literature Review (§2) from Work 1. Only the parts below are new or changed:
>
> 1. **Replace §1.8** with the rewritten "Research Scope and Limitations" below.
> 2. **Replace the whole §3** (the old theoretical "Conceptual Framework") with the
>    new **§3 Practical Part** below.
> 3. **Add the Conclusions** section after §3.
> 4. **Add the extra references** to the reference list (they continue the numbering
>    from the 29 references already in Work 1, so they start at 30).
>
> Tone is kept the same as Work 1 (simple, direct). Figures are marked like
> `[Figure N: …]` — the real images are in the project under `docs/` (for example the
> pipeline picture is `docs/phase6/journey.png`).

---

## 1.8 Research Scope and Limitations

*(This replaces the old §1.8. The old version said the work was "theoretical", with
"no real data", and limited to "Intermediate English". All three are now out of date,
so the section is rewritten.)*

In Work 1 this study was only a design on paper. In Work 2 the design is **built and
tested**. We implemented the full system — the static syntax map, the activation
engine, a web API, and an interactive visualiser — and we ran real experiments on open
second-language data and on a small set of real exam recordings. So this paper is no
longer theoretical; it is an implementation paper with measured results.

**What is now inside the scope.**

- **A working system, not a blueprint.** The map has 113 grammar nodes from A1 to C2,
  organised as a directed acyclic graph (DAG) of prerequisite relations. A pure-Python
  engine turns a learner's history into a knowledge state, and a Vue.js viewer draws it.
- **The full CEFR range A1–C2.** Work 1 limited itself to "Intermediate English". The
  built map covers all six CEFR levels. (The data we test on is mostly beginner, so the
  top levels are shown structurally but are lighter in evidence — see the limitations
  below.)
- **Real data.** We test on the Duolingo Second Language Acquisition Modeling (SLAM)
  2018 dataset (English learners, around 2,600 of them), and we add an external case
  study of 11 real IELTS speaking mock tests scored by human examiners.
- **All five research questions are answered with experiments**, plus baseline
  comparisons (a DKT sequence model and simple statistical baselines).

**What is still out of scope.**

- **Recommendation / "what to learn next".** As in Work 1, the system *represents,
  computes, and visualises* the knowledge state and the gaps. The policy that decides
  the next exercise is left to a separate system. We only prepare the data it would
  need (a gap score per node).
- **Training the deep parts on large data.** The graph propagation weights are kept
  fixed (and we also test a trained version, which does not change the result). Training
  a big model end-to-end on millions of logs is future work.

**Honest limitations of the experiments.**

1. **The SLAM window is short (~30 days) and beginner-heavy.** This is good for A1–B1
   but thin for B2–C2, and it is too short to really see forgetting.
2. **The IELTS study is a case study, not a statistical test.** It has only 11 tests,
   so it shows a strong trend but cannot give a confidence interval like the SLAM AUROC.
3. **The map is a v0 seed (113 nodes).** A fuller English Grammar Profile would raise
   coverage above the current 72.5% and give the graph more to work with.
4. **The semantic text→node mapper is weak on its own** (this is one of our results, not
   a hidden problem — see RQ2). The strong evidence source is still the rule-based mapper.

These limits are stated openly because, as the next sections show, two of our main
findings are *negative results*, and honest negative results are still results.

---

# 3. Practical Part — Building and Testing the Linguistic Knowledge Graph

This section describes what was actually built and what the experiments found. It
follows the order the guidelines ask for: first the research method and plan, then the
system and the data, then the technical details (architectures, parameters, tools,
hardware), and finally the experiments, results, and discussion.

## 3.1 Research Method and Plan

The method of Work 2 is **experimental and comparative**. Instead of arguing on paper
that the design *should* work (Work 1), we build it, run it as a predictor on real data,
and compare it against baselines. Each of the five research questions (§1.5) becomes one
or more experiments, and each experiment produces a number we can report.

The plan has five steps:

1. **Build the static map** (the A1–C2 grammar DAG) and check it is valid (no cycles).
2. **Build the engine** that turns a learner's events into a knowledge state
   (evidence → propagation → forgetting → mastery → status).
3. **Turn the engine into a predictor** so it can be scored on a knowledge-tracing task:
   given a learner's past, predict if the next answer will be correct.
4. **Run the experiments** on Duolingo SLAM, with baselines and ablations (turning each
   part of the engine on and off), one experiment per research question.
5. **Add an external check** with real IELTS speaking tests, to see if the system's
   reading of a learner agrees with a human examiner's band score.

**How we keep the results reliable and repeatable.**

- The data split is **temporal per learner**: we fit on the learner's early days and
  predict their later days. So we never let the model see the future — this is genuine
  next-step prediction, not memorising.
- The engine reads mastery **causally** (point-in-time): when it predicts a token on
  day *t*, it ignores every event after day *t*. This is what lets the same engine also
  replay how knowledge grew over time.
- Every run is **seeded** (seed 0) and the sample of learners is fixed, so anyone can
  reproduce the exact numbers. The committed result files (`docs/phase5/results.json`,
  `docs/phase6/`, `docs/phase7/results.json`, `docs/ielts-case-study/results.json`) hold
  the exact outputs.
- The scoring code is **ported from the official SLAM `eval.py`** and pinned to its
  self-test (accuracy .700, log-loss .613, AUROC .740, F1 .667), so our AUROC means the
  same thing as the numbers on the original Duolingo leaderboard.

## 3.2 What Was Built — System Overview

The system has four layers. A learner's text or exercise comes in on one side, and a
coloured knowledge map comes out on the other side. [Figure 7: the journey of one
learner turn through the system — `docs/phase6/journey.png`.]

1. **The static map** (`map/english-syntax-map.v0.json`). 113 grammar concepts (nodes)
   from A1 to C2, connected by prerequisite edges. The same map is used for **every**
   learner — learner data only *activates* nodes, it does not change the map. This is the
   key design idea: the map is the shared "what English looks like", and each learner is
   an overlay on top of it.

2. **The engine** (`klg_ai`, pure Python, no web code). This is the core. The pipeline,
   which is a pure function of its inputs, is:

   ```
   events ─▶ evidence (source-weighted, recency-decayed)
          ─▶ GNN propagation (spread mastery to neighbours)
          ─▶ forgetting (old evidence decays)
          ─▶ threshold ─▶ status per node (known / interior_gap / frontier / further)
   ```

   Every node also gets a **continuous mastery score in [0, 1]**, not only a yes/no
   status. This is what makes inferred gaps "glow" in the viewer.

3. **The web API** (`klg_server`, FastAPI). Endpoints serve the map (`GET /api/map`), a
   learner's status and mastery (`GET /api/learner/{id}/status`), a mastery timeline
   (`/timeline`), the validation results (`GET /api/metrics`), and a stateless what-if
   (`POST /api/status`) and a live tutor chat (`POST /api/chat`).

4. **The viewer** (Vue 3 + Cytoscape.js). It draws the map, colours nodes by status and
   sets their opacity by mastery (so confidence is visible), has a timeline scrubber that
   replays learning and forgetting, a chat tab where the map lights up as you type, and a
   Validation tab that shows the experiment results.

The four node statuses are a pure function of `(graph, activated set)`:

- **known** — activated (enough evidence).
- **interior_gap** — a node that is *not* activated but sits *between* two known nodes (it
  has a known ancestor and a known descendant). This is the "nodes in between" feature —
  the learner probably skipped it.
- **frontier** — not activated, but all its direct prerequisites are known (ready to learn).
- **further** — everything else.

## 3.3 Data and Its Sources

We use two kinds of data: a large open dataset for the statistical experiments, and a
small self-collected set of real exam recordings for the external check.

**(a) Duolingo SLAM 2018 — `en_es` track.** This is the main dataset. It is the data
from the 2018 Duolingo Shared Task on Second Language Acquisition Modeling. We use the
`en_es` track, which is **English** learners whose first language is Spanish. We chose
this track because the tokens are English words and they carry the grammar annotation
(part of speech, morphology, dependency) that our mapper needs. The data is public but
licence-gated on Harvard Dataverse, so it is **not** committed to the repository (the
`data/` folder is git-ignored); the reproduction commands and the file ids are in
`docs/phase5-validation.md`.

| split | learners | exercises | token instances | mistake rate |
|---|---:|---:|---:|---:|
| en_es train | 2,593 | 824,012 | 2,622,957 | — |
| en_es dev | — | — | 387,374 | 0.143 |

One important detail we confirmed from the raw bytes: in SLAM **label 1 means the
learner made a mistake**, so in our engine an event is *correct* when the label is 0.
For the experiments we use a fixed, seeded sample of **500 learners** (75,512 held-out
tokens), which is enough for stable AUROC and keeps runs fast.

**(b) IELTS speaking mock tests (external case study).** To check the system against a
real human judgement, we collected **11 IELTS speaking mock tests** from public YouTube
videos. Each one has a full transcript of the candidate speaking and a band score from
3.5 to 9.0 given by a human examiner. So each test is real productive English plus a
human-scored level — an outside "ground truth" that the system never saw during design.
The raw transcripts are small and self-collected, so they *are* committed
(`data/ielts/raw/`). The candidates' names were not anonymised because the videos are
already public.

**Reliability of the sources.** SLAM is a peer-reviewed, widely used shared-task dataset,
so it is reliable and comparable to other papers. The IELTS videos are weaker as a source
(YouTube, small number, the band is for the whole test not for grammar only), so we treat
them only as a **case study** that shows a trend, never as a statistical claim.

**The map source.** The 113 nodes and their levels come from the CEFR and the English
Grammar Profile (the corpus-based description of what learners can do at each CEFR
level). The map is a curated v0 seed; it is meant to grow toward the full profile later.

## 3.4 Technical Details — Models, Parameters, Tools, Hardware

This part lists the technical choices and *why* we made them, as the guidelines ask.

### 3.4.1 The engine's models and parameters

- **Evidence (direct scores).** Each event is weighted by its source — graded review >
  productive dialog > simple exposure — because a graded answer is stronger proof of
  knowledge than just seeing a word. Evidence is decayed by recency. A node's direct
  score is the source-weighted, time-decayed average of its events. *Why:* it matches the
  common-sense order of how much each kind of evidence tells us.
- **Propagation (the GNN).** A message-passing graph network (built on PyTorch Geometric)
  spreads mastery along the prerequisite edges: a known node lifts its neighbours a
  little. Weights are fixed at `prop_alpha_back = 0.5` (a known dependent gives some
  evidence its prerequisite is known) and `prop_alpha_fwd = 0.15` (a known prerequisite
  makes the next node *ready*, but readiness is weaker than mastery). *Why these values:*
  backward inference (you almost surely know the prerequisite of something you mastered)
  is stronger than forward inference (knowing the prerequisite does not mean you learned
  the next thing yet), so back > fwd. The lift is **clamped below the known threshold**
  (`inferred_ceiling`) so that pure inference can make a gap *glow* but can never fake a
  "known" — interior gaps do not fill themselves in.
- **Forgetting.** Old evidence decays with an exponential curve (about a 30-day
  half-life). *Why exponential:* it is the standard shape from the forgetting-curve
  literature and keeps the model simple and interpretable.
- **Threshold and mastery.** The continuous mastery in [0, 1] is turned into the discrete
  `known` status by a fixed threshold; the inferred ceiling sits just under it.
- **Calibration.** To turn mastery into a probability of a correct answer (for the
  prediction task), we fit one global **Platt scaling** (a 1-D logistic) on the training
  set. *Why:* AUROC is rank-based so calibration does not change it, but it makes the
  log-loss and accuracy meaningful and comparable.

### 3.4.2 The semantic mapper (for free text)

- **Embedder:** `sentence-transformers/all-MiniLM-L6-v2` (384 dimensions), pinned to the
  CPU so the vectors are bit-stable and the results reproduce exactly. *Why MiniLM:* it is
  small, fast, and a standard sentence encoder; we do not need a huge model for a
  similarity lookup.
- **Node vectors:** each node is embedded from the text `"<label>. <description>
  (category: <cat>)"`. A token (or a turn) is embedded and matched to nodes by cosine
  similarity, taking the top-k (k = 3) above a threshold (0.25 for the offline study,
  0.22 in the live chat because a whole sentence lands at a more "mixed" point).
- **K-BERT variant (the RQ2 toggle):** the only thing that changes is *which node matrix
  we match against*. The K-BERT matrix blends each node's own vector with the vector of
  its 1-hop prerequisite neighbours (`0.25·neighbours + 0.75·own`, re-normalised). This is
  the frozen-encoder version of K-BERT's idea of injecting graph knowledge into the
  representation.

### 3.4.3 Personalisation (KGT) and the comparison baseline

- **KGT (Knowledge Graph Tuning):** a closed-form, no-gradient rule. For each prerequisite
  edge it computes a `(back, fwd)` multiplier from the learner's own feedback: agreement
  reinforces an edge, contradiction weakens exactly the message it falsifies, and a factor
  near 0 removes the edge. The multipliers are applied *before* normalisation so the
  propagation stays a proper weighted average. *Why closed-form:* it is cheap and every
  change comes with a human-readable reason.
- **Per-learner retrain (the baseline we compare KGT against):** the *same* per-edge space,
  but fitted by gradient descent — full-batch **Adam**, 30 epochs, learning rate 0.05, with
  L2 anchoring at the global weights (≈222 parameters per learner). *Why the same space:*
  so the comparison is fair and isolates the *fitting strategy* (closed-form vs gradient),
  not the model.

### 3.4.4 Baselines

- **DKT (Deep Knowledge Tracing):** an in-repo LSTM over the same node-tagged sequence
  (order only, no graph), trained for 10 epochs. This is the "sequence model" side of RQ1.
- **Per-skill mean** (item difficulty), **per-user mean** (learner ability), **global
  mean** (chance). These cheap statistical baselines show how much signal is in difficulty
  and ability alone.

### 3.4.5 Tools and hardware

- **Languages / libraries:** Python for the engine, **PyTorch** + **PyTorch Geometric**
  for the GNN propagation and the DKT/retrain models, **sentence-transformers** for the
  embeddings, **FastAPI** for the API, and **Vue 3 + Vite + TypeScript + Pinia +
  Cytoscape.js** for the viewer. *Why:* PyTorch/PyG are the standard for graph neural
  networks; FastAPI gives a typed, documented API quickly; Cytoscape.js is made for
  drawing graphs in the browser.
- **Hardware:** all experiments run on a laptop (Apple M1 Pro, PyTorch using 8 threads).
  No GPU or cluster is needed — this is on purpose, because a cheap, laptop-sized system is
  part of the contribution (especially for the cost result in RQ5).

## 3.5 Experiments and Results

We now go through the experiments one research question at a time. The main task is the
same for RQ1, RQ3, RQ4, and RQ5: predict whether a learner's next token will be correct,
and measure it with **AUROC** (area under the ROC curve; 0.5 is chance, 1.0 is perfect).
AUROC is the right metric here because the data is unbalanced (only 14% of tokens are
mistakes), so plain accuracy is not useful — a model that always says "correct" already
scores 86% accuracy but learns nothing. We also report the **cold-node** AUROC: tokens on
nodes the learner *never practised*, which is the hardest slice and the real test for the
graph.

### 3.5.1 RQ1 — Graph vs. Sequence

RQ1 asks which construction approach best models the interdependence of English grammar.
In practice this becomes: can the structural graph engine predict next-step correctness
as well as a neural sequence model (DKT)? We compare the engine against DKT and the three
statistical baselines on the 500-learner sample.

| Model | AUROC | AUROC (cold) | Log-loss |
|---|---:|---:|---:|
| DKT (sequence, LSTM) | **0.656** | 0.620 | 0.387 |
| Per-user mean (ability) | 0.649 | 0.657 | 0.388 |
| **Engine (graph + forgetting)** | **0.641** | 0.500 | 0.400 |
| Engine − propagation | 0.641 | 0.500 | 0.401 |
| Engine − forgetting | 0.640 | 0.500 | 0.400 |
| Per-skill mean (difficulty) | 0.605 | 0.676 | 0.399 |
| Global mean (chance) | 0.500 | 0.500 | 0.407 |

**Figure 8** (`docs/work2-figures/fig8_roc_rq1.png`). ROC curves for the engine, DKT, and
the baselines on Duolingo SLAM. The engine (blue) tracks DKT (red) closely and sits well
above item difficulty (orange) and chance (the diagonal).

**What this shows.** The structural engine reaches **0.641**, which is close to the neural
DKT model (**0.656**) and clearly above item difficulty (0.605) and chance (0.500). This
is the key RQ1 result: a coarse, *untrained* prerequisite graph carries most of the signal
that a same-skill LSTM gets from the order of answers. That is encouraging for a
representation whose real job is to *visualise* knowledge, not to win a prediction
leaderboard. We are honest that learner *ability* (the per-user mean, 0.649) is also a
strong baseline — but unlike a single ability number, the engine produces an interpretable,
node-by-node map of what the learner knows.

### 3.5.2 RQ2 — Standard vs. Knowledge-Injected Embeddings (BERT vs. K-BERT)

RQ2 asks whether semantic models can map learner text to the right graph nodes, and
whether injecting graph knowledge (K-BERT) beats plain embeddings (BERT). We measure this
*intrinsically*: the rule-based morphosyntactic mapper is treated as the silver standard
(it reads the official grammar tags, so it is correct by construction), and we ask how
close an unsupervised embedding mapper gets using only the token's text in context.

| Mapper | micro-F1 | macro-F1 | coverage |
|---|---:|---:|---:|
| **rule** (oracle / silver standard) | **1.000** | 1.000 | 0.724 |
| BERT | 0.134 | 0.144 | 0.668 |
| K-BERT | 0.127 | 0.141 | 0.677 |

**What this shows — a negative result, on purpose.** Two things. First, **K-BERT ≈ BERT**:
adding the 1-hop prerequisite neighbours into each node's vector gives no consistent gain
(0.134 vs 0.127; a threshold sweep even flips the order). The prerequisite structure is a
*learning-order* signal, which is mostly unrelated to the surface meaning a frozen
sentence-encoder captures, so injecting it does not help the match. Second, **both
embedding mappers are far below the rule mapper** (F1 ≈ 0.13 vs 1.0). A frozen MiniLM is
driven by topic and vocabulary, so it finds lexically clear concepts (articles,
frequency adverbs, *can* for ability) but confuses construction-level ones (it sends most
*present simple* tokens to pronoun or structural nodes). The honest conclusion: for mapping
evidence to nodes, the auditable **rule mapper is the stronger source**; embeddings are a
*complement* for genuinely unlabelled free text, not a replacement.

Interestingly, when we feed the noisy K-BERT tags into the full engine (the *extrinsic*
test), the engine still predicts at **AUROC 0.670** on a small dev sample — as good as the
rule-based engine. So the per-token noise (F1 ≈ 0.13) largely **averages out** at the
prediction level: the tags still carry enough per-node difficulty signal. This mirrors the
RQ3 theme below — the value of the structure is representational, not a prediction lift.

**The chat demo.** To show the pipeline end-to-end we built a chat tab (`POST /api/chat`).
A learner types English, each turn is mapped to nodes by the validated mapper, the nodes
light up on the map in real time, and a tutor (Gemini, or a deterministic mock with no
key) replies. The evidence is **graded**: the mapper only *proposes* concepts, and a grading
step checks each one — was it actually used? was it correct? Wrong usage becomes negative
evidence, so a broken sentence shows as "used incorrectly ✗" instead of lighting the
concept up as known. (Gemini is used here only as a *tool* inside the system, never as a
source of facts we cite — per the VGTU rule.)

### 3.5.3 RQ3 — Graph Propagation: Representational, Not Predictive

RQ3 asks which propagation mechanism best spreads mastery across related concepts to find
hidden gaps. We test it by turning propagation off and on (the ablation rows in the RQ1
table).

The result is a clean **null on prediction**: AUROC is 0.641 with propagation and 0.641
without it; on the cold slice it stays at 0.500 either way. This is expected and
explainable — the dev tokens almost always land on nodes the learner already practised,
where the direct evidence dominates and propagation (which only lifts evidence-*poor*
nodes) cannot move the prediction.

But propagation's real value is **representational**, and there it clearly helps: on the
cold nodes it supplies an inferred mastery for **76%** of cases (for example, an unseen
*present perfect* lifted to about 0.29 from its known prerequisites), where turning
propagation off leaves a flat zero. This is exactly the interior-gap "glow" the viewer
shows. Propagation helps you *see* a plausible knowledge state; it does not help predict a
first attempt (which is driven by difficulty and ability).

**We also removed the obvious objection.** A reviewer could say the weights were never
fitted, so maybe a *trained* graph would predict better. So we trained the propagation
weights on the SLAM data (a global fit, and also a 2-scalar fit, by Adam). The result does
not move:

| Model | AUROC | AUROC (cold) |
|---|---:|---:|
| Engine − propagation | 0.641 | 0.500 |
| Engine, fixed weights | 0.641 | 0.500 |
| **Engine + trained propagation (per-edge)** | **0.641** | **0.505** |
| Engine + trained propagation (2-scalar) | 0.641 | 0.500 |

So *even fitted to the data*, the prerequisite graph carries no predictive signal for
next-step correctness on SLAM. This upgrades the Phase-5 hedge into a firm finding: the
graph **illustrates** knowledge, the direct evidence **predicts** it.

### 3.5.4 RQ4 — Forgetting

RQ4 asks how to put forgetting and skill decay into the update rule. We test it by turning
the forgetting curve off and on (again the ablation rows): AUROC is 0.641 with forgetting
and 0.640 without — a **negligible** difference. The reason is simple and we state it
plainly: SLAM only covers about 30 days, which is too short a window for a 30-day-half-life
decay to separate fresh evidence from stale evidence. The mechanism is validated
*structurally* (the timeline scrubber in the viewer really does replay growth and
forgetting), and it is expected to matter on a longer history (for example months of
spaced-repetition reviews), not on a 30-day beginner window.

### 3.5.5 RQ5 — Personalisation: KGT vs. Full Retraining

RQ5 is the practical question: to personalise per learner, is it better to retrain the
model per user, or to use a lightweight method like Knowledge Graph Tuning (KGT)? We give
both methods the **same** thing to learn (a `(back, fwd)` multiplier per prerequisite
edge) so the comparison is fair, and we measure accuracy **and** cost.

| | Engine (global) | **Engine + KGT** | Engine + per-learner retrain |
|---|---:|---:|---:|
| AUROC | 0.6406 | **0.6406** | 0.6406 |
| ms / learner (fit + predict) | 3.1 | **4.0** | 363.4 |
| fitting | — | **one closed-form pass** | 30 Adam epochs, 222 params/learner |
| interpretable? | — | **every change has a reason** | "gradient-fitted" |

**Figure 9** (`docs/work2-figures/fig9_kgt_cost_rq5.png`). KGT vs. full retraining: equal
AUROC (0.6406), but cost on a log scale shows the ×90 gap (4.0 vs. 363.4 ms per learner).

**What this shows — the answer to RQ5 is KGT, and the margin is the cost.** Both methods
reach the *same* predictive fit (0.6406, same as the global engine — personalisation, like
propagation, is representational rather than a ranking lift here). But KGT personalises at
**+0.9 ms per learner** over the global engine, which is about **×90 cheaper** than the
gradient retrain (4.0 ms vs 363.4 ms), and every edge change comes with a human-readable
reason. KGT is not a no-op: it fires on **500 / 500 learners** (about 12 edge changes each)
and the AUROC null holds across a sweep of its knobs.

**A worked example (the built-in "struggling" learner).** This learner answers a B1/B2
topic, *Defining Relative Clauses*, correctly 4/4 times, but fails its prerequisite,
*Relative Pronouns*, 0/4 times. Without KGT, the graph wrongly lifts *Relative Pronouns* to
the inference ceiling (mastery 0.45) just from its neighbours — even though the learner
fails it every time. With KGT, that unearned inference is cut to 0.15, and the system can
explain *why*:

> *"Knows 'Defining Relative Clauses' (4/4 correct) but struggles with its prerequisite
> 'Relative Pronouns' (0/4 correct) — backward inference ×0.16."*

We also found a nice detail: the gradient retrain *cannot even reach* this case, because
the offending node sits exactly at the inference ceiling where the clamp's gradient is
zero, so no learning signal flows to it. The closed-form rule fixes it directly. So KGT is
not only cheaper — on this kind of contradiction it is also *more able*.

### 3.5.6 External Validation — The IELTS Case Study

The SLAM experiments are statistical but indirect (next-token correctness). To check the
system against a direct human judgement of overall level, we ran the 11 IELTS speaking
tests through it and compared the system's reading of each candidate to the examiner's band
score. The system's reading is a "centre of mass" over CEFR levels (how high up the map the
known nodes sit). We measure agreement with **Pearson correlation** between the band and
the system's CEFR index, and we test three settings of the text→node mapper.

| Mapper setting | Pearson(band, system CEFR) | Top level reached |
|---|---:|---|
| Semantic mapper, ungraded | 0.52 | B2 |
| Semantic + Gemini grading | 0.68 | B2 |
| **Gemini tagging (proposes from the full catalog)** | **0.90** | C1 |

**Figure 10** (`docs/work2-figures/fig10_ielts_scatter.png`). Examiner band vs. system CEFR
index for the 11 IELTS tests, three mapping arms. The Gemini-tagging arm (green) fits the
human bands best (r = 0.90); the weak embedding mapper (orange) is almost flat (r = 0.52).

**What this shows.** When the evidence→node mapping has enough recall, the engine tracks
real IELTS proficiency **strongly** (r = 0.90, n = 11). The jump from 0.52 to 0.90 comes
entirely from improving the *mapping*, not the graph engine — which confirms the RQ2
finding from the other side: the frozen-embedding mapper was the bottleneck, not the
representation. As before, Gemini is used only as a *tool* (here, to propose candidate tags
from the node catalog); it is never cited as a source of knowledge. We are careful to call
this a **case study**: n = 11 is small, the band covers the whole test (not grammar only),
and the system tops out at C1 (no C2 was reached). It shows a strong, real-world trend, not
a statistical guarantee.

## 3.6 Comparison with Other Work and Discussion

**Against the SLAM leaderboard.** The top SLAM systems reach about 0.82 AUROC, higher than
our 0.64. But they get there with rich *lexical* features — the exact word, the exact user,
spelling, and so on — which our model deliberately leaves out. Our model is purely
*structural* (grammar nodes and prerequisite edges), so 0.64 from structure alone, close to
a sequence model, is the fair and meaningful comparison for our question, not the absolute
top of the board.

**The one theme across all five questions.** The same pattern appears again and again:
**the direct evidence predicts, and the graph illustrates.** Propagation (RQ3),
personalisation (RQ5), and even the trained weights do not raise the prediction AUROC — but
they do produce a corrected, explainable, visual knowledge state (the interior-gap glow,
the per-edge reasons, the timeline). For a thesis whose aim is to *represent and visualise*
a learner's knowledge — not to recommend the next exercise — this is the right outcome, and
the IELTS case study (r = 0.90) shows the representation does line up with real proficiency.

**Strengths.** The system is interpretable (every status and every edge change has a
reason), cheap (it runs on a laptop, and KGT is ×90 cheaper than retraining), visual, and
honest about its negative results.

**Weaknesses.** The semantic text mapper is weak on its own (RQ2); the map is a 113-node
seed with thin upper-CEFR coverage; the SLAM window is short and beginner-heavy; and the
external check is a small case study. None of these break the main claim, but they mark
where the next work should go.

## 3.7 Limitations and Threats to Validity

- **Construct validity.** Next-token correctness is an indirect proxy for "knowing" a
  grammar concept. We add the IELTS case study exactly to attack this from a more direct
  angle, but that study is small (n = 11).
- **External validity.** SLAM `en_es` is one L1 (Spanish) and a beginner window; results
  may differ for other first languages, longer histories, or upper CEFR levels.
- **Mapping noise.** The embedding mapper is noisy (RQ2). The rule mapper is reliable but
  only covers 72.5% of tokens, because the map is a v0 seed; the uncovered tokens fall back
  to a base rate and add no signal.
- **Reproducibility.** All runs are seeded and the result files are committed, so the exact
  numbers can be reproduced; but the licence-gated SLAM data must be downloaded separately.

---

# 4. Conclusions

The conclusions are written one per research question, and each one is stated with a
number, as the guidelines ask. The aim of the thesis was to *design, build, and test* a
system that represents and visualises a learner's English-grammar knowledge as a graph.
That aim is met: the system is built and it is validated on real data.

1. **A prerequisite graph is competitive with a sequence model (RQ1).** Run as a
   knowledge-tracing predictor on Duolingo SLAM, the structural engine reaches
   **AUROC 0.641**, close to a neural DKT model (0.656) and well above item difficulty
   (0.605) and chance (0.500). So a coarse, untrained grammar graph carries most of the
   signal a same-skill sequence model finds — which is enough for a representation whose
   job is visualisation. The graph approach is therefore a suitable map for English grammar.

2. **Knowledge injection gives no advantage for evidence→node mapping (RQ2).** Frozen
   sentence embeddings recover the rule-based mapping only weakly (**micro-F1 ≈ 0.13** vs
   the rule oracle's 1.0), and the knowledge-injected K-BERT variant is statistically
   indistinguishable from plain BERT (0.134 vs 0.127). The conclusion is a clear negative
   result: for mapping grammar evidence, the auditable rule mapper is the stronger source,
   and graph injection into a frozen encoder does not help. Embeddings remain a complement
   for free, unlabelled text.

3. **Graph propagation is representational, not predictive (RQ3).** Turning propagation on
   or off does not change the prediction AUROC (0.641 vs 0.641), and this holds **even when
   the weights are trained** on the data (0.641). But propagation supplies an inferred
   mastery for **76%** of cold (never-practised) nodes, which is exactly the interior-gap
   "glow" the viewer shows. So the graph's value is to *illustrate* a plausible knowledge
   state, while the direct evidence does the predicting.

4. **Forgetting needs a longer history than SLAM provides (RQ4).** Adding the forgetting
   curve changes the AUROC by only 0.001 (0.641 vs 0.640), because SLAM's ~30-day window is
   too short for a 30-day-half-life decay to act. The mechanism is validated structurally
   (the timeline scrubber replays growth and decay) and is expected to matter on longer,
   spaced-repetition histories.

5. **Lightweight tuning beats full retraining for personalisation (RQ5).** KGT and a
   per-learner gradient retrain reach the **same** AUROC (0.6406), but KGT does it about
   **×90 cheaper** (4.0 vs 363.4 ms per learner), in one closed-form pass, and with a
   human-readable reason for every edge change. It even fixes a contradiction case the
   gradient method cannot reach (a node parked at the inference ceiling). So the efficient
   strategy for personalising the graph is the lightweight one.

6. **The representation tracks real proficiency (external validation).** On 11 real IELTS
   speaking tests, the system's CEFR reading correlates with the human examiner band at
   **r = 0.90** once the mapping has enough recall (up from 0.52 with the weak embedding
   mapper). This confirms RQ2 from the other side — the mapping, not the graph engine, was
   the bottleneck — and shows the knowledge map lines up with real-world level, within the
   limits of a small (n = 11) case study.

**Value and further research.** The value of this work for AI engineering in education is a
**built, interpretable, laptop-cheap** way to model and *see* a learner's grammar knowledge,
with honest evidence of where it is strong (structure ≈ sequence for representation;
personalisation almost free) and where it is not (frozen embeddings cannot read grammatical
construction; the graph does not lift first-attempt prediction). The clearest next steps
are: (a) grow the map from the 113-node seed toward the full English Grammar Profile to
raise mapping coverage; (b) test on longer, longitudinal data (for example a
spaced-repetition review log) where forgetting and personalisation should matter more; (c)
train the embedding and propagation parts jointly instead of with fixed weights; and (d)
add the separate recommendation layer on top of the gap scores this system already exports.

---

# References (additions for Work 2)

> These continue the numbering from the 29 references already in Work 1 (so they start at
> 30). **Every entry below was verified against a real index** (Crossref by DOI, plus the
> arXiv API and Semantic Scholar) — the DOI / arXiv id given is the one those services
> returned, not one written from memory. Two drafting errors were fixed during this check:
> ref 33's year (it is 2022, not 2017) and ref 48's page range; ref 54's DOI was dropped
> because the auto-search had matched a *different* Platt chapter. The PDFs of 22 of these
> 28 (the open-access ones) are downloaded in `paper-work/references/`; the rest are books
> or paywalled (LSTM, Corbett, Nakagawa, Platt) and need the VGTU library. **Import them
> through Mendeley via the DOI/arXiv link** for the final APA 7th formatting. The bracket
> tag — [journal] / [conference] / [dataset] / [book] — is only to help you check the
> "≥50 sources, ≥20 journal articles, ≥10 newer than five years" rule; remove it in the
> final paper. With these additions the list passes 50 sources.

30. Settles, B., Brust, C., Gustafson, E., Hagiwara, M., & Madnani, N. (2018). Second
    language acquisition modeling. In *Proceedings of the Thirteenth Workshop on Innovative
    Use of NLP for Building Educational Applications* (pp. 56–65). Association for
    Computational Linguistics. https://doi.org/10.18653/v1/W18-0506 [conference / dataset]
31. Council of Europe. (2001). *Common European Framework of Reference for Languages:
    Learning, teaching, assessment*. Cambridge University Press. [book / standard]
32. Council of Europe. (2020). *Common European Framework of Reference for Languages:
    Learning, teaching, assessment — Companion volume*. Council of Europe Publishing.
    [book / standard]
33. O'Keeffe, A., & Mark, G. (2022). The English Grammar Profile of learner competence:
    Methodology and key findings. *International Journal of Corpus Linguistics*, 457–489.
    https://doi.org/10.1075/ijcl.14086.oke [journal]
34. Corbett, A. T., & Anderson, J. R. (1994). Knowledge tracing: Modeling the acquisition
    of procedural knowledge. *User Modeling and User-Adapted Interaction, 4*(4), 253–278.
    https://doi.org/10.1007/BF01099821 [journal]
35. Piech, C., Bassen, J., Huang, J., Ganguli, S., Sahami, M., Guibas, L., &
    Sohl-Dickstein, J. (2015). Deep knowledge tracing. In *Advances in Neural Information
    Processing Systems (NeurIPS) 28* (pp. 505–513). https://arxiv.org/abs/1506.05908
    [conference]
36. Zhang, J., Shi, X., King, I., & Yeung, D.-Y. (2017). Dynamic key-value memory networks
    for knowledge tracing. In *Proceedings of the 26th International Conference on World
    Wide Web (WWW)* (pp. 765–774). https://doi.org/10.1145/3038912.3052580 [conference]
37. Pandey, S., & Karypis, G. (2019). A self-attentive model for knowledge tracing. In
    *Proceedings of the 12th International Conference on Educational Data Mining (EDM)*
    (pp. 384–389). https://arxiv.org/abs/1907.06837 [conference]
38. Ghosh, A., Heffernan, N., & Lan, A. S. (2020). Context-aware attentive knowledge
    tracing. In *Proceedings of the 26th ACM SIGKDD Conference on Knowledge Discovery and
    Data Mining (KDD)* (pp. 2330–2339). https://doi.org/10.1145/3394486.3403282 [conference]
39. Nakagawa, H., Iwasawa, Y., & Matsuo, Y. (2019). Graph-based knowledge tracing: Modeling
    student proficiency using graph neural networks. In *IEEE/WIC/ACM International
    Conference on Web Intelligence (WI)* (pp. 156–163).
    https://doi.org/10.1145/3350546.3352513 [conference]
40. Choi, Y., Lee, Y., Shin, D., Cho, J., Park, S., Lee, S., Baek, J., Bae, C., Kim, B., &
    Heo, J. (2020). EdNet: A large-scale hierarchical dataset in education. In *Artificial
    Intelligence in Education (AIED)* (Lecture Notes in Computer Science, pp. 69–73).
    Springer. https://doi.org/10.1007/978-3-030-52240-7_13 [conference / dataset]
41. Kipf, T. N., & Welling, M. (2017). Semi-supervised classification with graph
    convolutional networks. In *International Conference on Learning Representations
    (ICLR)*. https://arxiv.org/abs/1609.02907 [conference]
42. Veličković, P., Cucurull, G., Casanova, A., Romero, A., Liò, P., & Bengio, Y. (2018).
    Graph attention networks. In *International Conference on Learning Representations
    (ICLR)*. https://arxiv.org/abs/1710.10903 [conference]
43. Hamilton, W. L., Ying, R., & Leskovec, J. (2017). Inductive representation learning on
    large graphs. In *Advances in Neural Information Processing Systems (NeurIPS) 30*
    (pp. 1024–1034). https://arxiv.org/abs/1706.02216 [conference]
44. Gilmer, J., Schoenholz, S. S., Riley, P. F., Vinyals, O., & Dahl, G. E. (2017). Neural
    message passing for quantum chemistry. In *Proceedings of the 34th International
    Conference on Machine Learning (ICML)* (pp. 1263–1272). https://arxiv.org/abs/1704.01212
    [conference]
45. Wu, Z., Pan, S., Chen, F., Long, G., Zhang, C., & Yu, P. S. (2021). A comprehensive
    survey on graph neural networks. *IEEE Transactions on Neural Networks and Learning
    Systems, 32*(1), 4–24. https://doi.org/10.1109/TNNLS.2020.2978386 [journal]
46. Vaswani, A., Shazeer, N., Parmar, N., Uszkoreit, J., Jones, L., Gomez, A. N., Kaiser,
    Ł., & Polosukhin, I. (2017). Attention is all you need. In *Advances in Neural
    Information Processing Systems (NeurIPS) 30* (pp. 5998–6008).
    https://arxiv.org/abs/1706.03762 [conference]
47. Devlin, J., Chang, M.-W., Lee, K., & Toutanova, K. (2019). BERT: Pre-training of deep
    bidirectional transformers for language understanding. In *Proceedings of NAACL-HLT*
    (pp. 4171–4186). https://doi.org/10.18653/v1/N19-1423 [conference]
48. Reimers, N., & Gurevych, I. (2019). Sentence-BERT: Sentence embeddings using Siamese
    BERT-networks. In *Proceedings of EMNLP-IJCNLP* (pp. 3980–3990).
    https://doi.org/10.18653/v1/D19-1410 [conference]
49. Wang, W., Wei, F., Dong, L., Bao, H., Yang, N., & Zhou, M. (2020). MiniLM: Deep
    self-attention distillation for task-agnostic compression of pre-trained transformers.
    In *Advances in Neural Information Processing Systems (NeurIPS) 33*.
    https://arxiv.org/abs/2002.10957 [conference]
50. Hochreiter, S., & Schmidhuber, J. (1997). Long short-term memory. *Neural Computation,
    9*(8), 1735–1780. https://doi.org/10.1162/neco.1997.9.8.1735 [journal]
51. Kingma, D. P., & Ba, J. (2015). Adam: A method for stochastic optimization. In
    *International Conference on Learning Representations (ICLR)*.
    https://arxiv.org/abs/1412.6980 [conference]
52. Paszke, A., Gross, S., Massa, F., Lerer, A., Bradbury, J., Chanan, G., … Chintala, S.
    (2019). PyTorch: An imperative style, high-performance deep learning library. In
    *Advances in Neural Information Processing Systems (NeurIPS) 32* (pp. 8024–8035).
    https://arxiv.org/abs/1912.01703 [conference]
53. Fey, M., & Lenssen, J. E. (2019). Fast graph representation learning with PyTorch
    Geometric. In *ICLR Workshop on Representation Learning on Graphs and Manifolds*.
    https://arxiv.org/abs/1903.02428 [conference]
54. Platt, J. C. (1999). Probabilistic outputs for support vector machines and comparisons
    to regularized likelihood methods. In A. J. Smola, P. Bartlett, B. Schölkopf, & D.
    Schuurmans (Eds.), *Advances in Large Margin Classifiers* (pp. 61–74). MIT Press.
    [book chapter]
55. Franz, M., Lopes, C. T., Huck, G., Dong, Y., Sümer, O., & Bader, G. D. (2016).
    Cytoscape.js: A graph theory library for visualisation and analysis. *Bioinformatics,
    32*(2), 309–311. https://doi.org/10.1093/bioinformatics/btv557 [journal]
56. Tabibian, B., Upadhyay, U., De, A., Zarezade, A., Schölkopf, B., & Gomez-Rodriguez, M.
    (2019). Enhancing human learning via spaced repetition optimization. *Proceedings of
    the National Academy of Sciences (PNAS), 116*(10), 3988–3993.
    https://doi.org/10.1073/pnas.1815156116 [journal]
57. Ebbinghaus, H. (2013). Memory: A contribution to experimental psychology (H. A. Ruger &
    C. E. Bussenius, Trans.). *Annals of Neurosciences, 20*(4), 155–156.
    https://doi.org/10.5214/ans.0972.7531.200408 (Original work published 1885)
    [journal / reprint]
