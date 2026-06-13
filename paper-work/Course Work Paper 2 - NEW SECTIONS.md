# Course Work Paper 2: New / Changed Sections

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
> `[Figure N: …]`. The real images are in the project under `docs/` (for example the
> pipeline picture is `docs/phase6/journey.png`).

---

## Annotation (English)

*(New for Work 2. Goes near the front of the thesis, before the Introduction. The
Lithuanian version is generated in mano.vilniustech.lt. Fill the [N] counts after you
assemble the full document.)*

This thesis models and shows a learner's knowledge of English grammar as a graph. The
problem it works on is that most language-learning systems only look at scores or single
mistakes. They cannot show how a learner's grammar skills connect to each other, grow, and
fade over time.

The theoretical part reviews knowledge graphs and knowledge tracing, the move from sequence
models to graph neural networks, semantic representation with BERT and K-BERT, dynamic
modeling with forgetting, and lightweight personalization.

The practical part builds the system and tests it. The system is a static CEFR syntax map
(113 nodes, A1 to C2) with an activation engine that turns a learner's evidence into a
per-node knowledge state, a web API, and an interactive viewer. It is evaluated as a
knowledge-tracing predictor on the open Duolingo SLAM 2018 dataset against a DKT baseline,
with ablations for graph propagation and forgetting, a comparison of BERT and K-BERT
mapping, and a comparison of Knowledge Graph Tuning against full per-learner retraining. It
is also checked against 11 real IELTS speaking tests scored by human examiners. The main
results: the structural graph predicts next-step correctness at AUROC 0.641, close to DKT
(0.656) and far above chance; semantic embeddings recover the rule-based mapping only
weakly, and K-BERT does not beat BERT; graph propagation and forgetting do not raise
prediction, but they fill in a plausible, explainable knowledge state; Knowledge Graph
Tuning matches full retraining on accuracy (AUROC 0.6406) at about 90 times lower cost; and
the system's reading of a learner correlates with the human IELTS band at r = 0.90.

The thesis consists of [N] sections, [N] pages, [N] figures, [N] tables, and [N]
appendices.

Keywords: knowledge graph, knowledge tracing, English grammar, graph neural network, CEFR,
personalization, educational AI.

---

# 1. Introduction: updated and added items (Work 2)

## 1.3 Research Aim, Object and Objectives (updated)

*(Replace the aim and the objectives in Work 1's §1.3 with these. Work 1 framed them as a
design-and-compare study; Work 2 actually built and evaluated the system, so the wording
now says so. The object stays the same. Each objective maps to one conclusion in §4.)*

**Research aim.** To design, build, and evaluate a system that builds and updates a personal
linguistic knowledge graph for English learners, so the system can represent changing
knowledge and detect learning gaps over time.

**Research objectives.**

1. To build a static, CEFR-based English syntax map (A1 to C2) as a prerequisite directed
   acyclic graph, and to verify that it is a valid graph.
2. To implement an activation engine that turns a learner's evidence into a per-node
   knowledge state and a continuous mastery score (evidence, graph propagation, forgetting,
   and status).
3. To compare semantic representation options, standard BERT against knowledge-injected
   K-BERT, for mapping learner text to graph nodes, and to measure how well they recover a
   rule-based mapping.
4. To evaluate the graph as a knowledge-tracing predictor on real open data against a
   sequence-model baseline (DKT), and to test the contribution of graph propagation and
   forgetting by ablation.
5. To implement and evaluate a lightweight personalization method (Knowledge Graph Tuning)
   against full per-learner retraining, on both accuracy and computational cost.
6. To validate the system against human judgment, using real IELTS speaking tests with
   examiner band scores.

## 1.4a Research Methods (new subsection)

*(The guidelines ask the Introduction to state the research methods. Add this after the
objectives.)*

This work uses three groups of methods, matching the structure of the thesis.

- **Theoretical (analytical) methods.** A review and comparative analysis of the scientific
  literature on knowledge graphs, knowledge tracing, graph neural networks, and semantic
  representation.
- **Modeling and experimentation methods.** Building the map and the engine; implementing
  the GNN propagation, the forgetting curve, the semantic mapper, and Knowledge Graph
  Tuning; training the DKT baseline and the propagation weights; and planning the
  experiments and the ablations.
- **Statistical and evaluation methods.** A temporal knowledge-tracing evaluation on the
  Duolingo SLAM dataset; ML metrics (AUROC, F1, accuracy, log-loss) ported from the
  official SLAM scorer; Platt calibration; Pearson correlation for the IELTS case study; and
  visualization of the results (ROC curves, cost bars, scatter plots, and the interactive
  map).

## 1.4b Hypotheses (optional)

*(Hypotheses are not required, but the guidelines say they can sharpen the aim, and a
rejected hypothesis is still a valid result. These match the conclusions in §4.)*

This thesis tests three hypotheses.

- **H1.** A static prerequisite graph of grammar can predict a learner's next-step
  correctness about as well as a sequence model. (Supported: AUROC 0.641 against DKT's
  0.656.)
- **H2.** Injecting prerequisite-graph knowledge into embeddings (K-BERT) improves the
  mapping of learner text to grammar nodes, compared with plain BERT. (Rejected: K-BERT is
  about the same as BERT, and both are far below the rule mapper.)
- **H3.** A lightweight graph-tuning method can personalize the model as accurately as full
  per-learner retraining, at much lower cost. (Supported: equal AUROC, about 90 times
  cheaper.)

---

## 1.8 Research Scope and Limitations

*(This replaces the old §1.8. The old version said the work was "theoretical", with
"no real data", and limited to "Intermediate English". All three are now out of date,
so the section is rewritten.)*

In Work 1 this study was only a design on paper. In Work 2 the design is built and
tested. We implemented the full system: the static syntax map, the activation engine, a
web API, and an interactive viewer. We also ran real experiments on open second-language
data and on a small set of real exam recordings. So this paper is no longer theoretical.
It is an implementation paper with measured results.

What is now inside the scope:

- A working system, not a blueprint. The map has 113 grammar nodes from A1 to C2. They
  are organized as a directed acyclic graph (DAG) of prerequisite relations. A
  pure-Python engine turns a learner's history into a knowledge state, and a Vue.js
  viewer draws it.
- The full CEFR range A1 to C2. Work 1 limited itself to "Intermediate English". The
  built map covers all six CEFR levels. The data we test on is mostly beginner, so the
  top levels are shown by structure but they are lighter in evidence (see the
  limitations below).
- Real data. We test on the Duolingo Second Language Acquisition Modeling (SLAM) 2018
  dataset, which has English learners, around 2,600 of them. We also add an external
  case study of 11 real IELTS speaking mock tests scored by human examiners.
- All five research questions are answered with experiments, plus baseline comparisons
  (a DKT sequence model and some simple statistical baselines).

What is still out of scope:

- Recommendation, or "what to learn next". As in Work 1, the system represents,
  computes, and visualizes the knowledge state and the gaps. The policy that decides the
  next exercise is left to a separate system. We only prepare the data it would need,
  which is a gap score per node.
- Training the deep parts on large data. The graph propagation weights are kept fixed.
  We also test a trained version, and it does not change the result. Training a big model
  end to end on millions of logs is future work.

Honest limitations of the experiments:

1. The SLAM window is short (about 30 days) and mostly beginner. This is good for A1 to
   B1 but thin for B2 to C2, and it is too short to really see forgetting.
2. The IELTS study is a case study, not a statistical test. It has only 11 tests. It
   shows a strong trend, but it cannot give a confidence interval like the SLAM AUROC.
3. The map is a v0 seed of 113 nodes. A fuller English Grammar Profile would raise
   coverage above the current 72.5% and give the graph more to work with.
4. The semantic text-to-node mapper is weak on its own. This is one of our results, not
   a hidden problem (see RQ2). The strongest evidence source is still the rule-based
   mapper.

We state these limits openly. As the next sections show, two of our main findings are
negative results, and honest negative results are still results.

---

# 2. Literature Review: updated subsections (Work 2)

Work 1's Literature Review (§2) stays as it is. But several of its subsections named
important papers without citing them, which left those references "orphaned" (listed but
not used in the text). The versions below fix that. They add the citations in APA
author–year style and a few short linking sentences for the foundational papers, while
keeping the original wording. Replace the matching Work 1 subsections with these.

### 2.2.1 Deep Sequential Learning (DKT)

Before deep learning, the standard method was Bayesian Knowledge Tracing (Corbett &
Anderson, 1994). It models each skill as a hidden "known or not known" state and updates it
after every answer. With the rise of deep learning, researchers created Deep Knowledge
Tracing (DKT) (Piech et al., 2015). This method uses Recurrent Neural Networks (RNNs) or
Long Short-Term Memory (LSTM) models (Hochreiter & Schmidhuber, 1997). Instead of looking
at concepts one by one, DKT looks at the student's whole history as a timeline. It is very
good at finding patterns over time, such as how a student improves after practice. Later
models kept the sequence idea but added memory and attention, such as DKVMN (Zhang et al.,
2017), SAKT (Pandey & Karypis, 2019), and AKT (Ghosh et al., 2020). However, all of these
share one weakness. They treat questions and concepts as simple ID numbers, without
understanding how they are related. For example, DKT does not know that "car" and "bus" are
similar words; it just sees them as "Item 1" and "Item 2". Large open datasets such as EdNet
(Choi et al., 2020) made it possible to train and compare these models at scale.

### 2.2.2 Graph-Based Learning (GKT)

The most recent stage is Graph-based Knowledge Tracing (GKT) (Nakagawa et al., 2019). This
approach solves the problems of the previous models by using Graph Neural Networks (GNNs).
In this model, knowledge concepts are nodes in a graph, and the system learns how they
influence each other. Recent studies, such as the SCDI model (2025), use "heterogeneous
graphs." This means the graph includes different types of nodes—students, exercises, and
concepts—all connected in one network. Other models, like DyGKT (2024), introduce "dynamic
graphs" that change continuously as the student learns.

### 2.4.1 Understanding Context with BERT

Traditional methods used simple ID numbers to represent words. This was bad for language
learning because the computer did not know that "speak" and "talk" have similar meanings. To
fix this, researchers now use Pre-trained Language Models (PLMs) like BERT (Devlin et al.,
2019), which is built on the Transformer architecture (Vaswani et al., 2017). BERT is a
powerful model that reads text to understand context. However, BERT guesses patterns based
on statistics, but it does not technically "know" facts (e.g., it might not know Paris is in
France unless told).

### 2.4.2 Injecting Knowledge into AI

To solve this, researchers are combining BERT with Knowledge Graphs. This is often called
"Knowledge Injection." For example, K-BERT (Liu et al., 2019) uses a knowledge graph to add
extra facts to the sentence before the AI reads it. A recent model called ShallowBKGC (2025)
uses BERT to read the text description of a concept and then uses that understanding to fix
missing links in the Knowledge Graph. For comparing whole sentences rather than single
words, lighter sentence encoders are common, such as Sentence-BERT (Reimers & Gurevych,
2019) and the small distilled model MiniLM (Wang et al., 2020); we use this last one in the
practical part. This hybrid approach—using the logic of graphs and the language skills of
BERT—is essential for building a good English tutor.

### 2.5.1 The Message Passing Mechanism

In a GNN, information does not stay in one place. The main idea is "message passing" (Gilmer
et al., 2017): each node sends a short message to its neighbors, and every node updates
itself from the messages it receives. A simple and widely used version is the Graph
Convolutional Network (Kipf & Welling, 2017). In our case, if a student answers a question
about "Past Tense" correctly, the GNN passes a "message" to connected nodes such as "Present
Perfect," so that knowing the first topic raises the estimated chance of knowing the related
ones.

### 2.5.2 Advanced GNN Architectures

The main GNN families are reviewed by Wu et al. (2021). Two that are used a lot are the
Graph Attention Network (Veličković et al., 2018), which lets a node weight its neighbors
instead of treating them all equally, and GraphSAGE (Hamilton et al., 2017), which can
handle new nodes it did not see during training. In education, specialized GNNs have
appeared. A major one is the DGEKT (Dual Graph Ensemble) model (2024). It uses two graphs: a
Concept Hypergraph (grouping exercises by topic) and a Directed Transition Graph (tracking
the order of learning). Another is DPDG-GKT (2025). This paper points out that standard GNNs
can be unstable when updating student knowledge, and adds a "gating mechanism" that works
like a valve to control the information flow, so that one lucky guess does not trick the
system.

### 2.6.1 Beyond Simple Forgetting Curves

Older systems used a simple formula called the "Ebbinghaus Forgetting Curve" (Ebbinghaus,
1885/2013), which says memory drops fast at first and then more slowly. The same idea is
used the other way around in spaced repetition, where review times are chosen to fight
forgetting (Tabibian et al., 2019). While useful, a single curve is too simple for complex
language learning. Newer research treats the learning process as a Continuous-Time Dynamic
Graph (CTDG). Other studies use "Temporal Inductive Path Neural Networks" to predict how
relationships change over time.

---

# 3. Practical Part: Building and Testing the Linguistic Knowledge Graph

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

To keep the results reliable and repeatable, we did four things.

- The data split is temporal per learner. We fit on the learner's early days and predict
  their later days. So we never let the model see the future. This is genuine next-step
  prediction, not memorizing.
- The engine reads mastery causally, that is, point-in-time. When it predicts a token on
  day *t*, it ignores every event after day *t*. This is what lets the same engine also
  replay how knowledge grew over time.
- Every run is seeded (seed 0) and the sample of learners is fixed, so anyone can
  reproduce the exact numbers. The committed result files (`docs/phase5/results.json`,
  `docs/phase6/`, `docs/phase7/results.json`, `docs/ielts-case-study/results.json`) hold
  the exact outputs.
- The scoring code is ported from the official SLAM `eval.py` and pinned to its self-test
  (accuracy .700, log-loss .613, AUROC .740, F1 .667). So our AUROC means the same thing
  as the numbers on the original Duolingo leaderboard.

## 3.2 What Was Built: System Overview

The system has four layers. A learner's text or exercise comes in on one side, and a
colored knowledge map comes out on the other side.

**Figure 7** (`docs/phase6/journey.png`). The journey of one learner turn through the
system.

1. **The static map** (`map/english-syntax-map.v0.json`). It has 113 grammar concepts
   (nodes) from A1 to C2, connected by prerequisite edges. The same map is used for every
   learner. Learner data only activates nodes; it does not change the map. This is the key
   design idea. The map is the shared picture of "what English looks like", and each
   learner is an overlay on top of it.

2. **The engine** (`klg_ai`, pure Python, no web code). This is the core. The pipeline is
   a pure function of its inputs:

   ```
   events ─▶ evidence (source-weighted, recency-decayed)
          ─▶ GNN propagation (spread mastery to neighbors)
          ─▶ forgetting (old evidence decays)
          ─▶ threshold ─▶ status per node (known / interior_gap / frontier / further)
   ```

   Every node also gets a continuous mastery score in [0, 1], not only a yes/no status.
   This is what makes inferred gaps "glow" in the viewer.

3. **The web API** (`klg_server`, FastAPI). The endpoints serve the map (`GET /api/map`),
   a learner's status and mastery (`GET /api/learner/{id}/status`), a mastery timeline
   (`/timeline`), the validation results (`GET /api/metrics`), a stateless what-if
   (`POST /api/status`), and a live tutor chat (`POST /api/chat`).

4. **The viewer** (Vue 3 + Cytoscape.js). It draws the map. It colors nodes by status and
   sets their opacity by mastery, so confidence is visible. It has a timeline scrubber
   that replays learning and forgetting, a chat tab where the map lights up as you type,
   and a Validation tab that shows the experiment results.

The four node statuses are a pure function of the graph and the activated set:

- known: the node is activated, which means it has enough evidence.
- interior_gap: the node is not activated, but it sits between two known nodes (it has a
  known ancestor and a known descendant). This is the "nodes in between" feature. The
  learner probably skipped it.
- frontier: the node is not activated, but all its direct prerequisites are known, so it
  is ready to learn.
- further: everything else.

The viewer is not tied to one picture. The same map and the same learner overlay can be
drawn in three layouts, and each answers a different question. The **matrix** layout puts
the CEFR levels on the columns (A1 to C2) and the grammar categories on the rows, so you
read mastery as a left-to-right progression through the curriculum. The **concentric**
layout puts A1 at the center and C2 on the outer ring, so distance from the middle shows
how far past the basics a learner has reached. The **force-directed** layout drops the
grid and lets the prerequisite edges pull related nodes together, which makes the graph
structure, and the "nodes in between", easier to see. One dropdown switches the layout;
the underlying data never changes.

**Figure 8** (`docs/work2-figures/fig_viewer_matrix.png`). The matrix layout: grammar
categories on the rows, CEFR levels A1 to C2 on the columns. Mastery reads left to right as
a progression through the curriculum. Demo learner (known 48, interior gaps 3, frontier 31,
further 31); node color is the status from the legend on the left: green known, red interior
gap, amber frontier, grey further.

**Figure 9** (`docs/work2-figures/fig_viewer_concentric.png`). The concentric layout, same
learner and same color code. A1 sits at the center and C2 on the outer ring, so distance
from the middle shows how far past the basics the learner has reached.

**Figure 10** (`docs/work2-figures/fig_viewer_force.png`). The force-directed layout, same
learner and same color code. The grid is dropped and the prerequisite edges pull related
nodes together, which exposes the graph structure and the "nodes in between".

## 3.3 Data and Its Sources

We use two kinds of data: a large open dataset for the statistical experiments, and a
small self-collected set of real exam recordings for the external check.

**(a) Duolingo SLAM 2018 (`en_es` track).** This is the main dataset. It is the data from
the 2018 Duolingo Shared Task on Second Language Acquisition Modeling (Settles et al.,
2018). We use the `en_es` track, which is English learners whose first language is Spanish. We chose this track
because the tokens are English words, and they carry the grammar annotation (part of
speech, morphology, dependency) that our mapper needs. The data is public but
license-gated on Harvard Dataverse, so it is not committed to the repository (the `data/`
folder is git-ignored). The reproduction commands and the file ids are in
`docs/phase5-validation.md`.

| split | learners | exercises | token instances | mistake rate |
|---|---:|---:|---:|---:|
| en_es train | 2,593 | 824,012 | 2,622,957 | — |
| en_es dev | — | — | 387,374 | 0.143 |

One important detail we confirmed from the raw bytes is the label direction. In SLAM,
label 1 means the learner made a mistake, so in our engine an event is correct when the
label is 0. For the experiments we use a fixed, seeded sample of 500 learners (75,512
held-out tokens). This is enough for a stable AUROC and it keeps the runs fast.

**(b) IELTS speaking mock tests (external case study).** To check the system against a
real human judgment, we collected 11 IELTS speaking mock tests from public YouTube
videos. Each one has a full transcript of the candidate speaking and a band score from
3.5 to 9.0 given by a human examiner. So each test is real productive English plus a
human-scored level. It is an outside "ground truth" that the system never saw during
design. The raw transcripts are small and self-collected, so they are committed
(`data/ielts/raw/`). We did not anonymize the candidates' names because the videos are
already public.

SLAM is a peer-reviewed, widely used shared-task dataset, so it is reliable and
comparable to other papers. The IELTS videos are weaker as a source (YouTube, small
number, and the band is for the whole test, not for grammar only), so we treat them only
as a case study that shows a trend, never as a statistical claim.

The 113 nodes and their levels come from the CEFR (Council of Europe, 2001, 2020) and the
English Grammar Profile (O'Keeffe & Mark, 2022), which is the corpus-based description of
what learners can do at each CEFR level. The map is a
curated v0 seed, and it is meant to grow toward the full profile later.

## 3.4 Technical Details: Models, Parameters, Tools, Hardware

This part lists the technical choices and *why* we made them, as the guidelines ask.

### 3.4.1 The engine's models and parameters

- **Evidence (direct scores).** Each event is weighted by its source (graded review >
  productive dialog > simple exposure), because a graded answer is stronger proof of
  knowledge than just seeing a word. Evidence is also decayed by recency. A node's direct
  score is the source-weighted, time-decayed average of its events. *Why:* it matches the
  common-sense order of how much each kind of evidence tells us.
- **Propagation (the GNN).** A message-passing graph network (built on PyTorch Geometric)
  spreads mastery along the prerequisite edges, so a known node lifts its neighbors a
  little. The weights are fixed at `prop_alpha_back = 0.5` (a known dependent gives some
  evidence its prerequisite is known) and `prop_alpha_fwd = 0.15` (a known prerequisite
  makes the next node ready, but readiness is weaker than mastery). *Why these values:*
  backward inference is stronger than forward inference. If you mastered something, you
  almost surely know its prerequisite; but knowing the prerequisite does not mean you
  learned the next thing yet. So back > fwd. The lift is clamped below the known threshold
  (`inferred_ceiling`), so pure inference can make a gap glow but it can never fake a
  "known". This way interior gaps do not fill themselves in.
- **Forgetting.** Old evidence decays with an exponential curve (about a 30-day
  half-life). *Why exponential:* it is the standard shape from the forgetting-curve
  literature, and it keeps the model simple and easy to read.
- **Threshold and mastery.** The continuous mastery in [0, 1] is turned into the discrete
  `known` status by a fixed threshold. The inferred ceiling sits just under it.
- **Calibration.** To turn mastery into a probability of a correct answer (for the
  prediction task), we fit one global Platt scaling (a 1-D logistic; Platt, 1999) on the
  training set.
  *Why:* AUROC is rank-based, so calibration does not change it, but it makes the log-loss
  and accuracy meaningful and comparable.

### 3.4.2 The semantic mapper (for free text)

- **Embedder.** We use the MiniLM sentence encoder (Wang et al., 2020), the model
  `sentence-transformers/all-MiniLM-L6-v2` (384 dimensions) from the sentence-transformers
  library (Reimers & Gurevych, 2019), pinned to the CPU so the vectors are bit-stable and
  the results reproduce exactly. *Why MiniLM:*
  it is small, fast, and a standard sentence encoder, and we do not need a huge model for
  a similarity lookup.
- **Node vectors.** Each node is embedded from the text `"<label>. <description>
  (category: <cat>)"`. A token or a turn is embedded and matched to nodes by cosine
  similarity, taking the top-k (k = 3) above a threshold (0.25 for the offline study, 0.22
  in the live chat, because a whole sentence lands at a more "mixed" point).
- **K-BERT variant (the RQ2 toggle).** The only thing that changes is which node matrix we
  match against. The K-BERT matrix blends each node's own vector with the vector of its
  1-hop prerequisite neighbors (`0.25·neighbors + 0.75·own`, re-normalized). This is the
  frozen-encoder version of K-BERT's idea of injecting graph knowledge into the
  representation.

### 3.4.3 Personalization (KGT) and the comparison baseline

- **KGT (Knowledge Graph Tuning).** This is a closed-form rule with no gradients. For each
  prerequisite edge it computes a `(back, fwd)` multiplier from the learner's own feedback:
  agreement reinforces an edge, contradiction weakens exactly the message it falsifies, and
  a factor near 0 removes the edge. The multipliers are applied before normalization, so
  the propagation stays a proper weighted average. *Why closed-form:* it is cheap, and
  every change comes with a human-readable reason.
- **Per-learner retrain (the baseline we compare KGT against).** This uses the same
  per-edge space, but it is fitted by gradient descent: full-batch Adam (Kingma & Ba,
  2015), 30 epochs,
  learning rate 0.05, with L2 anchoring at the global weights (about 222 parameters per
  learner). *Why the same space:* so the comparison is fair and isolates the fitting
  strategy (closed-form vs gradient), not the model.

### 3.4.4 Baselines

- **DKT (Deep Knowledge Tracing) (Piech et al., 2015).** An in-repo LSTM (Hochreiter &
  Schmidhuber, 1997) over the same node-tagged sequence (order only, no graph), trained for
  10 epochs. This is the "sequence model" side of RQ1.
- **Simple statistics.** Per-skill mean (item difficulty), per-user mean (learner
  ability), and global mean (chance). These cheap baselines show how much signal is in
  difficulty and ability alone.

### 3.4.5 Tools and hardware

- **Languages and libraries.** Python for the engine; PyTorch (Paszke et al., 2019) and
  PyTorch Geometric (Fey & Lenssen, 2019) for the GNN propagation and the DKT/retrain
  models; sentence-transformers for the embeddings; FastAPI for the API; and Vue 3 + Vite +
  TypeScript + Pinia + Cytoscape.js (Franz et al., 2016) for the viewer. *Why:* PyTorch and PyG are the standard for graph neural networks;
  FastAPI gives a typed, documented API quickly; and Cytoscape.js is made for drawing
  graphs in the browser.
- **Hardware.** All experiments run on a laptop (Apple M1 Pro, PyTorch using 8 threads).
  No GPU or cluster is needed. This is on purpose, because a cheap, laptop-sized system is
  part of the contribution, especially for the cost result in RQ5.

## 3.5 Experiments and Results

We now go through the experiments one research question at a time. The main task is the
same for RQ1, RQ3, RQ4, and RQ5: predict whether a learner's next token will be correct,
and measure it with AUROC (the area under the ROC curve, where 0.5 is chance and 1.0 is
perfect). AUROC is the right metric here because the data is unbalanced. Only 14% of
tokens are mistakes, so plain accuracy is not useful. A model that always says "correct"
already scores 86% accuracy but learns nothing. We also report the cold-node AUROC. These
are tokens on nodes the learner never practiced, which is the hardest slice and the real
test for the graph.

### 3.5.1 RQ1: Graph vs. Sequence

RQ1 asks which construction approach best models the way English grammar rules depend on
each other. In practice the question becomes: can the structural graph engine predict
next-step correctness as well as a neural sequence model (DKT)? We compare the engine
against DKT and the three statistical baselines on the 500-learner sample.

| Model | AUROC | AUROC (cold) | Log-loss |
|---|---:|---:|---:|
| DKT (sequence, LSTM) | **0.656** | 0.620 | 0.387 |
| Per-user mean (ability) | 0.649 | 0.657 | 0.388 |
| **Engine (graph + forgetting)** | **0.641** | 0.500 | 0.400 |
| Engine − propagation | 0.641 | 0.500 | 0.401 |
| Engine − forgetting | 0.640 | 0.500 | 0.400 |
| Per-skill mean (difficulty) | 0.605 | 0.676 | 0.399 |
| Global mean (chance) | 0.500 | 0.500 | 0.407 |

**Figure 11** (`docs/work2-figures/fig8_roc_rq1.png`). ROC curves for the engine, DKT, and
the baselines on Duolingo SLAM. The engine (blue) tracks DKT (red) closely and sits well
above item difficulty (orange) and chance (the diagonal).

The engine scores 0.641. DKT, the neural sequence model, gets 0.656, so it is a little
ahead but not by much. Item difficulty sits lower at 0.605, and chance is 0.500. For us
the gap that matters is the one between the engine and chance, and it is wide. Think about
what the engine had to work with. A rough prerequisite graph, with weights we never
trained. From that alone it picks up almost as much signal as an LSTM that reads the order
of the answers. We did not expect it to win a leaderboard, and it does not. Its job is to
show the knowledge, not to top a table. One honest note. Learner ability on its own (the
per-user mean, 0.649) is already a strong baseline. But an ability number is just one
value. The engine gives a node-by-node map of what the learner knows, and you can actually
read it.

### 3.5.2 RQ2: Standard vs. Knowledge-Injected Embeddings (BERT vs. K-BERT)

RQ2 asks whether semantic models can map learner text to the right graph nodes, and
whether injecting graph knowledge (K-BERT) beats plain embeddings (BERT). We measure this
intrinsically. The rule-based morphosyntactic mapper is treated as the silver standard
(it reads the official grammar tags, so it is correct by construction), and we ask how
close an unsupervised embedding mapper gets using only the token's text in context.

| Mapper | micro-F1 | macro-F1 | coverage |
|---|---:|---:|---:|
| **rule** (oracle / silver standard) | **1.000** | 1.000 | 0.724 |
| BERT | 0.134 | 0.144 | 0.668 |
| K-BERT | 0.127 | 0.141 | 0.677 |

This is a negative result. We report it anyway, because it is useful to know. Two things
stood out. The first one: K-BERT did not beat BERT. We added each node's 1-hop
prerequisite neighbors into its vector, and the score barely moved (0.134 vs 0.127). A
small change in the threshold even flips which one is ahead. Why so flat? The prerequisite
edges are a learning-order signal. A frozen sentence-encoder cares about surface meaning,
not learning order, so feeding it the neighbors does not really help. The second thing is
bigger. Both embedding mappers are far behind the rule mapper, F1 around 0.13 against 1.0.
A frozen MiniLM goes by topic and vocabulary. So it does fine on words that are lexically
clear, like articles, frequency adverbs, or *can* for ability. But it gets construction
lost. Most *present simple* tokens end up tagged as pronouns or structural nodes. The
takeaway is simple. For turning evidence into nodes, the rule mapper is the stronger
source, and we can audit it. Embeddings still help on free text that has no labels, but as
a complement, not a replacement.

There is a twist, though. We took those noisy K-BERT tags and fed them into the full engine
anyway (this is the extrinsic test). The engine still reached AUROC 0.670 on a small dev
sample, about the same as the rule-based engine. How can wrong tags still work? Because the
noise mostly cancels out once you predict at the level of a whole node and a whole learner.
Any single tag is often wrong, but together they still carry enough difficulty signal per
node. It is the same lesson as RQ3 below. The structure helps you represent the knowledge.
It does not lift the prediction.

We also built a small chat tab (`POST /api/chat`) to show the whole pipeline end to end.
You type English. Each turn is mapped to nodes by the validated mapper, the matching nodes
light up on the map straight away, and a tutor replies (Gemini, or a fixed mock when there
is no key). The evidence is graded, not just trusted. The mapper proposes the concepts, and
a grading step then asks two questions about each one: was it really used, and was it used
correctly? If a concept was used wrongly, it turns into negative evidence, so a broken
sentence shows up as "used incorrectly ✗" instead of lighting the node as known. One note
for the rules: Gemini is only a tool inside the system here. We never cite it as a source
of facts, as the VGTU guidelines require.

### 3.5.3 RQ3: Graph Propagation Is Representational, Not Predictive

RQ3 asks which propagation mechanism best spreads mastery across related concepts to find
hidden gaps. We test it by turning propagation off and on (the ablation rows in the RQ1
table).

On prediction, the result is a clean null. AUROC is 0.641 with propagation and 0.641
without it. On the cold slice it stays at 0.500 either way. This did not surprise us. Most
dev tokens fall on nodes the learner already practiced, and there the direct evidence is in
charge. Propagation only lifts nodes that are short of evidence, so on these tokens it has
nothing to move.

But prediction is not the only thing propagation is for. Its real job is to fill in the
picture, and there it clearly helps. On the cold nodes, the ones the learner never touched,
it gives an inferred mastery in 76% of cases. An unseen *present perfect*, for example,
gets lifted to about 0.29 from the prerequisites the learner does know. Turn propagation
off and the same node sits at a flat zero. That lift is the interior-gap "glow" you see in
the viewer. So propagation lets you see a believable knowledge state. It does not tell you
whether the next answer will be right, because that comes from difficulty and ability.

We still wanted to kill the obvious objection. Someone could say: you never fitted those
weights, so maybe a trained graph would predict better. Fair point. So we trained them on
the SLAM data, once as a global per-edge fit and once as just two scalars, both with Adam.
Nothing moved:

| Model | AUROC | AUROC (cold) |
|---|---:|---:|
| Engine − propagation | 0.641 | 0.500 |
| Engine, fixed weights | 0.641 | 0.500 |
| **Engine + trained propagation (per-edge)** | **0.641** | **0.505** |
| Engine + trained propagation (2-scalar) | 0.641 | 0.500 |

So even after training, the prerequisite graph adds no predictive signal for next-step
correctness on SLAM. Before, the most we could say was that the weights had never been
tuned. Now we can say it plainly. The graph illustrates the knowledge, and the direct
evidence predicts it.

### 3.5.4 RQ4: Forgetting

RQ4 is about forgetting and skill decay. We test it the same way, by switching the
forgetting curve off and on. The numbers barely move: 0.641 with forgetting, 0.640 without.
The reason is almost obvious once you look at the data. SLAM only covers about 30 days. Our
decay has a 30-day half-life, so inside such a short window fresh evidence and stale
evidence look nearly the same, and the curve has no room to act. The mechanism itself is
fine, and you can watch it work in the viewer, where the timeline scrubber replays the
growth and the forgetting. It should start to matter on longer histories, say a few months
of spaced-repetition reviews. On a 30-day beginner window it cannot.

### 3.5.5 RQ5: Personalization, KGT vs. Full Retraining

RQ5 is the practical question. To personalize per learner, is it better to retrain the
model per user, or to use a lightweight method like Knowledge Graph Tuning (KGT)? We give
both methods the same thing to learn (a `(back, fwd)` multiplier per prerequisite edge) so
the comparison is fair, and we measure both accuracy and cost.

| | Engine (global) | **Engine + KGT** | Engine + per-learner retrain |
|---|---:|---:|---:|
| AUROC | 0.6406 | **0.6406** | 0.6406 |
| ms / learner (fit + predict) | 3.1 | **4.0** | 363.4 |
| fitting | — | **one closed-form pass** | 30 Adam epochs, 222 params/learner |
| interpretable? | — | **every change has a reason** | "gradient-fitted" |

**Figure 12** (`docs/work2-figures/fig9_kgt_cost_rq5.png`). KGT vs. full retraining: equal
AUROC (0.6406), but cost on a log scale shows the ×90 gap (4.0 vs. 363.4 ms per learner).

The answer to RQ5 is KGT, and the whole difference is cost. On accuracy the two methods
tie. Both land at 0.6406, the same as the plain global engine, because personalization here
is representational, not a ranking lift (the same story as propagation). Cost is where they
split. KGT adds only about 0.9 ms per learner on top of the global engine. The gradient
retrain needs 363.4 ms. That is roughly 90 times more for the same accuracy. And KGT
explains itself: every edge it changes comes with a reason you can read. It is also not
doing nothing. It fired on all 500 of the 500 learners, about 12 edge changes each, and the
tie in AUROC held no matter how we set its knobs.

Take the built-in "struggling" learner as an example. This learner gets a B1/B2 topic,
*Defining Relative Clauses*, right every time, 4 out of 4. But the prerequisite under it,
*Relative Pronouns*, they fail every time, 0 out of 4. Without KGT the graph does something
silly. It sees the strong neighbor and lifts *Relative Pronouns* up to the inference
ceiling, mastery 0.45, even though the learner has never once got it right. KGT catches the
contradiction and cuts that unearned lift down to 0.15. And it can say why, in words:

> *"Knows 'Defining Relative Clauses' (4/4 correct) but struggles with its prerequisite
> 'Relative Pronouns' (0/4 correct) — backward inference ×0.16."*

There is a nice detail here. The gradient retrain cannot even fix this case. The node is
parked right at the inference ceiling, and at the ceiling the clamp makes the gradient
zero, so no learning signal reaches the bad edge. The closed-form rule has no such blind
spot. It just cuts the edge. So on this kind of contradiction KGT is not only cheaper. It
is the one of the two that actually works.

### 3.5.6 External Validation: The IELTS Case Study

The SLAM experiments are statistical but indirect, because they only look at next-token
correctness. To check the system against a direct human judgment of overall level, we ran
the 11 IELTS speaking tests through it and compared the system's reading of each candidate
to the examiner's band score. The system's reading is a "center of mass" over CEFR levels,
that is, how high up the map the known nodes sit. We measure agreement with the Pearson
correlation between the band and the system's CEFR index, and we test three settings of the
text-to-node mapper.

| Mapper setting | Pearson(band, system CEFR) | Top level reached |
|---|---:|---|
| Semantic mapper, ungraded | 0.52 | B2 |
| Semantic + Gemini grading | 0.68 | B2 |
| **Gemini tagging (proposes from the full catalog)** | **0.90** | C1 |

**Figure 13** (`docs/work2-figures/fig10_ielts_scatter.png`). Examiner band vs. system CEFR
index for the 11 IELTS tests, three mapping arms. The Gemini-tagging arm (green) fits the
human bands best (r = 0.90); the weak embedding mapper (orange) is almost flat (r = 0.52).

Once the mapping has enough recall, the engine follows the real IELTS level closely:
r = 0.90 over the 11 tests. The interesting part is where that jump came from. We went from
r = 0.52 to r = 0.90 without touching the graph engine at all. All we changed was the
mapping. That is the RQ2 result seen from the other side: the weak link was the
frozen-embedding mapper, not the representation underneath it. Gemini, as before, is only a
tool here. It proposes candidate tags from the node list, and we never cite it as a source
of knowledge. And we are careful to call this a case study, not a proof. There are only 11
tests, the band grades the whole speaking test rather than grammar alone, and the system
never reaches C2 (it stops at C1). So this is a strong real-world trend, not a guarantee.

## 3.6 Comparison with Other Work and Discussion

How does our 0.64 compare to the best SLAM systems? They reach about 0.82, so on paper they
are well ahead of us. But this is not a fair race. Those systems lean on a lot of lexical
information: the exact word, who the user is, the spelling, and more. We left all of that
out on purpose. Our model reads only the grammar structure, which is the nodes and the
prerequisite edges between them. So the number to look at is not 0.82. It is that grammar
structure on its own, with no lexical help, already gets close to a sequence model. For the
question we asked, that is the result that matters.

One pattern came back in every experiment. The direct evidence is the part that predicts.
The graph is the part that illustrates. We saw it in RQ3, again in RQ5, and even after we
trained the weights. None of them pushed the prediction AUROC up. What they did instead was
give a cleaner and more explainable picture of the learner: the interior gaps light up, each
edge change carries a reason, and the timeline shows the knowledge growing. We think that is
fine. The goal of this thesis was never to pick the next exercise. It was to model the
knowledge and show it. And the IELTS check (r = 0.90) tells us the picture is not only nice
to look at. It tracks how strong the learners really are.

Like any system, ours is good at some things and weak at others. We want to be honest about
both. The good parts first. You can always see why it said what it said. It runs on a normal
laptop. KGT is around 90 times cheaper than retraining. And where a result was negative, we
wrote the negative result down instead of hiding it. Now the weak parts. The text mapper on
its own is not good, as RQ2 showed. The map is still only a 113-node seed, so the higher
CEFR levels are thin. SLAM is short, and most of it is beginner data. The IELTS part is a
small case study, not a large test. None of this breaks the main story. It just shows where
the next work has to go.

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
  numbers can be reproduced; but the license-gated SLAM data must be downloaded separately.

---

# 4. Conclusions

As the guidelines ask, we give one conclusion per research question, each with a number.
The aim was to design, build, and test a system that models a learner's English grammar as
a graph and shows it. We did that, and we tested it on real data. Here is what each
question gave back.

1. **A prerequisite graph is competitive with a sequence model (RQ1).** As a
   knowledge-tracing predictor on Duolingo SLAM, the engine reached AUROC 0.641. DKT, a
   neural sequence model, got 0.656. Item difficulty got 0.605, and chance is 0.500. So a
   rough, untrained grammar graph already carries most of the signal a same-skill sequence
   model finds. For a representation whose job is to show knowledge, that is more than
   enough. The graph is a good map for English grammar.

2. **Knowledge injection gives no advantage for evidence-to-node mapping (RQ2).** Frozen
   sentence embeddings recovered the rule-based mapping only weakly, micro-F1 around 0.13
   against the rule oracle's 1.0. Adding graph knowledge (K-BERT) did not help: 0.127 versus
   BERT's 0.134, a tie within noise. This is a clean negative result. For turning grammar
   evidence into nodes, the rule mapper wins, and we can audit it. Embeddings still earn
   their place on free text with no labels, but only as a backup.

3. **Graph propagation is representational, not predictive (RQ3).** Switch propagation on
   or off and the prediction AUROC does not budge (0.641 either way). Train the weights and
   it still does not budge. So on prediction, the graph adds nothing. But it does fill in
   the picture: on 76% of the cold nodes, the ones never practiced, it supplies an inferred
   mastery, which is the interior-gap glow in the viewer. The graph illustrates the state.
   The direct evidence predicts it.

4. **Forgetting needs a longer history than SLAM gives us (RQ4).** Turning the forgetting
   curve on changes the AUROC by 0.001 (0.641 vs 0.640). SLAM is only about 30 days, and a
   30-day half-life cannot do much in 30 days. The mechanism works, and you can replay it in
   the viewer, but it needs longer histories, like months of spaced-repetition reviews, to
   show its value.

5. **Lightweight tuning beats full retraining for personalization (RQ5).** KGT and a
   per-learner gradient retrain reach the same AUROC, 0.6406. But KGT gets there about 90
   times cheaper (4.0 ms per learner against 363.4), in a single closed-form pass, and it
   explains every edge it changes. It even handles a contradiction the gradient method
   cannot touch, where a node sits at the inference ceiling. So the cheap, readable method
   is also the better one.

6. **The representation tracks real proficiency (external validation).** On 11 real IELTS
   speaking tests, the system's CEFR reading lined up with the human band at r = 0.90, once
   the mapping had enough recall. With the weak mapper it was only 0.52. That jump came from
   the mapping, not the engine, which is RQ2 again from the other direction. It is a small
   case study (n = 11), but it shows the map agrees with how strong the learners really are.

**Value and further research.** The value of this work for AI engineering in education is a
built, interpretable, laptop-cheap way to model and see a learner's grammar knowledge. We
also give honest evidence of where it is strong (structure is about as good as a sequence
model for representation, and personalization is almost free) and where it is not (frozen
embeddings cannot read grammatical construction, and the graph does not lift first-attempt
prediction). The clearest next steps are: (a) grow the map from the 113-node seed toward the
full English Grammar Profile to raise mapping coverage; (b) deploy the system into a live
learning product, Subturtle, and instrument an append-only Leitner review log, so that
ordinary learner use generates the long, multi-month histories the 30-day SLAM window lacks,
which is the regime in which forgetting (RQ4) and personalization (RQ5) should finally
matter; (c) train the semantic embedding (K-BERT) end to end, since the propagation weights
were already trained and the RQ3 null held, which leaves the embedding as the open question;
and (d) add the separate recommendation layer on top of the gap scores this system already
exports, which the longitudinal data from (b) would feed. Because review history cannot be
backfilled, the Subturtle step depends on a logging window and on consent for handling real
learner data, not on new modeling. The engine already weights exactly the evidence Subturtle
emits: graded recall, dialog, and exposure.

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
