# Defense Cheat Sheet — Research Work 2
*Modeling and Visualization of a Learner's Linguistic Knowledge Graph · VILNIUS TECH · MSc AI · 15 June 2026*

---

## 0. If you remember only one thing

> **"Direct evidence predicts; the graph illustrates."**
> In plain words: a learner's own answers are what tell us if they will get the next
> answer right. The graph does not do that. The graph's job is to *draw the picture* —
> to show what is known, what was skipped, and what is ready next.

The system is **built**, **easy to read** (you can always see *why* it said something),
and **cheap** (runs on a normal laptop, no special hardware).

**30-second pitch:** Most language apps give you a score, or flag one mistake. A score
is just one number. It can't show *structure* — for example, that you skipped the past
simple but somehow have the present perfect, or which rule you are ready for next.
Grammar is a web of "you need this before that." This thesis turns that web into a
**graph** (113 grammar points, beginner to advanced) and makes it **visible**, lit up
for each learner. Work 1 was the idea on paper; Work 2 actually built it and tested it
on real data.

---

## 0b. Two jobs: mapping vs prediction (and why we predict)

The system does **two different jobs**. Don't mix them up.

- **Job A — Mapping (the product you demo):** user types text → find the grammar nodes → **light them up** on the map. *This is not prediction.*
- **Job B — Prediction (the test on SLAM):** guess whether the learner's **next word** will be **right or wrong**, before it happens. ("Prediction" = right/wrong, **not** "predict which node.")

**How they connect** — finding the node is step 1 *inside* prediction:
`next word → find its node → look up the learner's mastery of that node → turn it into a % chance of "correct" = the prediction`

**Why do we predict at all?** Because **"knowing" is invisible** — there is no column in the data that says "this learner truly knows X." So we test the picture on something we *can* see: the next answer. If the engine can call the next word right/wrong **without seeing it**, the mastery behind it must be real. Prediction is how we *prove the picture is true* — and it gives one number (AUROC) to compare against other models.

**Example:** Learner knows *present simple* (mastery 0.9) but never did *present perfect* (mastery 0.3). Next word = **"gone"** → maps to *present perfect* → mastery is low → engine predicts a **mistake**. Check the real data: they *did* get it wrong → the engine was right. Do this for ~75,000 words → **AUROC = 0.641.**

> One line: *"The same mastery that **lights up** the map (showing) is what **calls the next word** right or wrong (predicting). We predict only to prove the picture is real."*

---

## 1. Short forms — what each one means (read this first)

**The framework / data words**
- **CEFR** = *Common European Framework of Reference for Languages.* The standard 6-level scale for language ability: **A1, A2** (beginner) → **B1, B2** (middle) → **C1, C2** (advanced). Your map covers all six.
- **EGP** = *English Grammar Profile.* A research list of what learners can do at each CEFR level. Your 113 grammar points come from CEFR + EGP.
- **SLAM** = *Second Language Acquisition Modeling.* The name of the 2018 Duolingo dataset (and the contest it came from). "Acquisition" just means "learning."
- **en_es** = the SLAM track for **en**glish learners whose first language is **es** (Spanish). English words, Spanish speakers.
- **L1 / L2** = **first language** (your mother tongue) / **second language** (the one you are learning).
- **IELTS** = *International English Language Testing System.* A real, human-graded English exam. You used 11 of its speaking tests as an outside check.

**The "graph" words**
- **DAG** = *Directed Acyclic Graph.* A graph with one-way arrows and **no loops**. "Directed" = arrows have a direction (this comes before that). "Acyclic" = you can't go in a circle. Your map is a DAG of "prerequisite" links (X must come before Y).
- **Node** = one grammar point (one dot on the map). You have 113.
- **Edge** = one arrow between two nodes = "you need this before that."
- **GNN** = *Graph Neural Network.* A neural network that works on a graph instead of a list. It lets nodes share information with their neighbours.
- **GKT** = *Graph-based Knowledge Tracing.* Knowledge tracing done with a graph (the newest family in the literature).
- **GCN / GAT** = *Graph Convolutional Network* / *Graph Attention Network.* Two common GNN types from the literature review (GAT lets a node weigh some neighbours more than others).

**The "tracking a learner" words**
- **KT** = *Knowledge Tracing.* The task of guessing if a learner's **next** answer will be right, based on their past answers.
- **DKT** = *Deep Knowledge Tracing.* KT done with a neural network that reads the **order** of answers over time. This is your main comparison model ("the sequence model").
- **BKT** = *Bayesian Knowledge Tracing.* The older method (1994); each skill is a hidden "known / not known" switch. Mentioned in the literature review only.
- **RNN / LSTM** = *Recurrent Neural Network* / *Long Short-Term Memory.* The kind of neural network DKT is built from. They are good at reading sequences in order. LSTM is an RNN with a better memory.

**The "language model" words**
- **BERT** = *Bidirectional Encoder Representations from Transformers.* A well-known AI model that turns text into number-vectors that capture meaning. "Bidirectional" = it reads the words on both sides for context.
- **K-BERT** = *Knowledge-enabled BERT.* BERT with extra facts from a knowledge graph mixed in. In your work, it just means: blend each node's vector with its neighbour nodes' vectors. The RQ2 question is whether this extra mixing helps.
- **PLM** = *Pre-trained Language Model.* The general name for models like BERT (trained on lots of text first, then reused).
- **MiniLM** = the small, fast text-to-vector model you actually use (a "mini" language model). Full name of the file: `all-MiniLM-L6-v2`, 384 numbers per vector.

**The "score / measurement" words**
- **AUROC** = *Area Under the ROC Curve.* A score for how well a model ranks right vs wrong answers. **0.5 = random guessing, 1.0 = perfect.** (Also written AUC.) You use it because the data is unbalanced.
- **ROC** = *Receiver Operating Characteristic.* The curve AUROC measures the area under. (Old radar term; just treat it as "the curve.")
- **F1** = a score that combines **precision** (of the things I flagged, how many were right) and **recall** (of the right things, how many I caught). 1.0 is perfect.
- **Log-loss** = a penalty score for being confidently wrong. Lower is better.
- **Platt scaling** = a small final step that turns the model's raw number into a real probability (0–100%). It does not change AUROC.

**Your own method words**
- **KGT** = *Knowledge Graph Tuning.* Your cheap personalization method. For each learner it nudges the graph's arrows using that learner's own answers — with a simple formula, no training. Every nudge comes with a reason in words.
- **RQ** = *Research Question.* You have 5 (RQ1–RQ5).
- **H1 / H2 / H3** = *Hypothesis 1/2/3.* Your three guesses; the experiments confirm or reject each one.

**The "tools" words**
- **API** = *Application Programming Interface.* The web layer other programs call to ask "what does this learner know?" Built with **FastAPI**.
- **PyG** = *PyTorch Geometric.* The library used for the GNN. **PyTorch** is the main AI/deep-learning library.
- **TS** = *TypeScript* (the language of the viewer). **Vue / Cytoscape.js** = the tools that draw the map in the browser.
- **SRS** = *Spaced Repetition System* (e.g. Leitner boxes) — review-timing used by the target app Subturtle.
- **v0** = "version 0" = the first, seed version of the map (small, will grow later).
- **ms** = milliseconds (1 ms = one-thousandth of a second). Used for the cost numbers.

---

## 2. Numbers to remember

| Number | What it means |
|---|---|
| **113 nodes** | grammar points in the map, A1→C2, a valid DAG (no loops) |
| **0.641 ≈ 0.656** | your engine's AUROC ≈ DKT's AUROC → the graph is about as good as the sequence model |
| **0.605 / 0.500** | weaker baselines: item difficulty / pure chance (you easily beat these) |
| **r = 0.90** | how closely your reading matches the human IELTS examiner (r = correlation, 1.0 = perfect match) |
| **0.52 → 0.90** | the IELTS match jumped this much — **just by fixing the text-mapping**, the engine never changed |
| **×90 cheaper** | KGT vs full retraining, **same** accuracy 0.6406 (4.0 vs 363.4 ms per learner) |
| **F1 ≈ 0.13** | how badly BERT/K-BERT copied the rule mapper (RQ2, a negative result) vs the rule's 1.0 |
| **76%** | of "cold" nodes (never practiced) still get a guessed mastery from the graph |
| **2.6M / 2,593** | SLAM en_es token answers / learners; **14% are mistakes** |
| **500 learners** | the fixed sample you tested on (75,512 held-out answers), seed 0 |
| **48 / 3 / 31 / 31** | demo learner: known / interior-gap / frontier / further |

---

## 3. The skeleton: objective → question → guess → result

| # | Objective (what you set out to do) | RQ | Hypothesis | Result |
|---|---|---|---|---|
| 1 | Build the **map** (A1–C2, a valid DAG) | — | — | 113-node valid DAG ✓ |
| 2 | Build the **engine** (turn answers into status + mastery) | — | — | works, pure Python ✓ |
| 3 | **BERT vs K-BERT** text mapping | RQ2 | **H2** | ✗ rejected — K-BERT ≈ BERT, both weak |
| 4 | **Graph vs sequence model** (DKT) | RQ1 (+3,4) | **H1** | ✓ supported — 0.641 vs 0.656 |
| 5 | **KGT vs full retraining** | RQ5 | **H3** | ✓ supported — same score, ×90 cheaper |
| 6 | **Check against humans** (IELTS) | — | — | r = 0.90 ✓ |

**The 5 research questions, one line each:**
- **RQ1 — Graph vs sequence:** the graph guesses the next answer about as well as DKT (0.641 vs 0.656).
- **RQ2 — BERT vs K-BERT:** plain text-models map text to nodes only weakly (~0.13); adding the graph (K-BERT) does **not** help.
- **RQ3 — Spreading mastery (propagation):** does **not** improve guessing (0.641 either way), but it fills in 76% of unseen nodes → it *draws the picture*, it doesn't *predict*.
- **RQ4 — Forgetting:** no effect on the short 30-day data (0.641 vs 0.640) — it needs longer histories to matter.
- **RQ5 — Personalization:** KGT matches full retraining on accuracy, is ×90 cheaper, and explains every change.

---

## 4. The key ideas in simple words

- **One map for everyone.** The 113-node map is the same for every learner. A learner's data does **not** change the map — it only **lights up** (activates) the nodes they know.
- **The 4 colors a node can have** (these follow only from the graph + which nodes are lit):
  - **known** (green) — lit up; enough proof the learner knows it.
  - **interior gap** (red) — not lit, but it sits **between two known nodes** (something below it is known *and* something above it is known). Meaning: the learner **skipped** it. *This is your special feature — the "nodes in between."*
  - **frontier** (amber) — not lit, but everything it needs is known → **ready to learn next**.
  - **further** (grey) — everything else, too far ahead.
- **Status vs mastery.** Status = the **color** (yes/no kind of answer). Mastery = a number from 0 to 1 = **how sure we are**, shown as **how bright** the node is. So a guessed gap can *glow* faintly without being called "known."
- **Why the graph can't fake "known."** The graph can lift a node a little (make it glow), but there is a **ceiling** below the "known" line. So guessing alone can never turn a gap into "known." Gaps don't fill themselves in.
- **Backward is stronger than forward** (the propagation rule: back = 0.5, forward = 0.15). If you mastered an advanced point, you almost surely know the easier one under it (strong backward proof). But knowing the easy one does **not** mean you learned the hard one yet (weak forward proof).
- **Causal / no peeking.** When the engine predicts day *t*, it ignores everything after day *t*. So it never "sees the future." This is also what lets the timeline scrubber replay how knowledge grew.

---

## 5. The system (Slide 5)

**Four layers — text goes in one side, a colored map comes out the other:**
1. **The map** — 113 nodes, A1–C2, a DAG. Same for everyone; data only lights up nodes.
2. **The engine** (`klg_ai`, pure Python, no web code) — the same input always gives the same output.
3. **The API** (FastAPI) — serves the map, each learner's status + mastery, the timeline, the results, and the chat.
4. **The viewer** (Vue + Cytoscape.js) — color = status, brightness = mastery, plus a timeline slider and a live chat.

**The pipeline (say it as a chain):**
`answers → evidence (stronger sources count more, recent counts more) → spread to neighbours → forgetting (old fades) → cut-off line → a color per node`
- Evidence strength order: **graded review > talking/dialog > just seeing a word.** A graded answer is stronger proof than only seeing the word once.

**Three views of the same data:** **matrix** (levels left→right), **concentric** (A1 in the middle, C2 on the outside ring), **force** (related nodes pull together so you can see the structure and the gaps).

---

## 6. Questions they may ask + simple answers

### "Do you understand it?" questions
- **What is an interior gap?** A node that is not lit, but has a known node below it *and* a known node above it. It means the learner skipped a step. A single score can never show this.
- **Status vs mastery?** Status is the color (known / gap / frontier / further). Mastery is a 0-to-1 number shown as brightness. Same node, two readings.
- **Why a DAG and not any graph?** The arrows mean "learn this before that." That can't go in a circle, so loops are not allowed. A small script checks there are none.
- **Why AUROC and not accuracy?** Only 14% of answers are mistakes. So a lazy model that always says "correct" already gets 86% accuracy but knows nothing. AUROC is not fooled by this.
- **How is your engine a "predictor"?** I turn the mastery number into a "chance of getting it right," then test it like knowledge tracing: from the past, guess the next answer.

### Hard "defend it" questions — *the important ones*
- **"You got 0.64, the best SLAM systems get 0.82 — yours is worse?"** It is not a fair race. Those systems use lots of word-level clues (the exact word, who the user is, spelling). I use **only grammar structure** on purpose. The real point: structure *alone*, with no word clues, already comes close to a sequence model. That is what answers my question.
- **"Three of your questions gave negative results — did the work fail?"** No. My aim was to **model and show** knowledge, not to win a leaderboard. The negatives all say the same thing: *the answers predict, the graph illustrates.* A rejected guess is still a real result, and it tells me to keep the model simple.
- **"Learner ability alone scores 0.649, higher than your 0.641. One number beats your graph?"** On *prediction*, yes — and I report it honestly. But ability is one number. My engine gives a node-by-node map you can read and act on. Beating ability on prediction was never the goal.
- **"The r = 0.90 is really Gemini doing the work."** No. Gemini only **suggests possible tags from my own node list**. The graph engine does the scoring. By the rules, Gemini is a tool inside the system, never a source of facts. The jump from 0.52 to 0.90 came from better *mapping*, with the engine untouched.
- **"Only 11 IELTS tests — how can you trust r = 0.90?"** I don't call it proof. I call it a **case study that shows a trend**. Its value is that it is an *outside* human score the system never saw.
- **"Why fixed graph weights, not trained?"** I *did* train them too — the score did not move (still 0.641). So I can now say it plainly: on this data the graph adds no prediction lift, trained or not.
- **"Why only 113 nodes?"** It is a first **seed** version, taken from CEFR + EGP, and it is a valid DAG. Growing it is my number-one next step.
- **"Why no 'what to learn next' feature?"** That is **out of scope** on purpose. My system shows the state and outputs a **gap score** per node. The part that picks the next exercise is a separate system — future work.

### "How did you do it?" questions
- **Can others reproduce it?** Yes — fixed random seed, fixed learner sample, result files saved in the repo. The scoring code is the **official SLAM scorer**, so my numbers mean the same as theirs.
- **What hardware?** A normal laptop (Apple M1 Pro), no GPU. On purpose — being cheap is part of the contribution.
- **Why SLAM en_es?** Those tokens are English words and they carry the grammar tags my mapper needs. (Checked from the raw file: label 1 = mistake, so "correct" = label 0.)
- **What is new / your contribution?** A built, easy-to-read, per-learner grammar **map + picture**; evidence that *structure alone* keeps up with a sequence model; a cheap, explainable personalization method (KGT); and honest negative results.

---

## 7. Slide map (12 slides, ~5 min) — *demo as the hook, one results slide per 1–2 RQs*

1. **Title** (~15s) — Work 1 = idea, Work 2 = built + tested.
2. **Problem** (~28s) — a score can't show structure; turn grammar into a graph and show it.
3. **Live demo (the hook)** (~25s) — "here's the thing": real chat, the map fills in; color legend + the red *interior gap* a score can't show. ▶ click to play.
4. **Aim & 6 objectives** (~28s) — build it, then prove it; objectives 3–5 = RQ2 / RQ1,3,4 / RQ5.
5. **The system** (~32s) — 4 layers; the figure is one learner-turn, end to end.
6. **Data** (~28s) — SLAM (big) + IELTS (human); no peeking at the future; official scorer.
7. **RQ1** (~32s) — graph ≈ sequence: **0.641 ≈ 0.656**, **H1 ✓**; honest note: ability alone = 0.649.
8. **RQ3 + RQ4** (~28s) — propagation **null on AUROC** but fills **76%** of cold nodes; forgetting **null on 30 days**. → *evidence predicts, the graph illustrates.*
9. **RQ2 + IELTS** (~32s) — BERT ≈ K-BERT, **F1≈0.13, H2 ✗**; external check **r = 0.90** (0.52→0.90 by mapping alone). Both say: mapping is the lever.
10. **RQ5** (~28s) — personalization for free: **×90 cheaper, same 0.6406, H3 ✓**, every change has a reason.
11. **Further work** (~16s) — grow the map / deploy + log over time / add the recommender.
12. **Conclusion** (~15s) — the picture carries the value; thank you.

> **Two slides are disabled** (kept in `make_presentation.js` behind the `SHOW` flag, flip to `true` to restore):
> *Background (Work 1 → Work 2)* — folded into the Aim slide; and the *static Visualization slide* (3 layouts) — the live demo (slide 3) now carries the visualization.
> ⚠️ **Demo is now an embedded video played live (slide 3)** — test it plays on the room's machine; if unsure, set `demoVideo:false` + `visualization:true` to swap back to the safe static slide (it would land at position 5).

---

## 8. Safe lines if your mind goes blank

- *"The same pattern showed up every time: the answers predict, the graph illustrates."*
- *"One map for everyone; a learner's data only lights up nodes."*
- *"It's a case study showing a trend, not a proof."* (for IELTS)
- *"That's a negative result, and I report it — it tells me to keep the model simple."*
- *"That's out of scope on purpose — I output the gap scores a recommender would use."*
