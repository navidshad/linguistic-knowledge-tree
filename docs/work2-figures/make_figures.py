#!/usr/bin/env python3
"""Generate Work-2 Practical-Part figures (8, 9, 10) from the committed result JSONs.
Re-run any time the results change:  python3 docs/work2-figures/make_figures.py"""
import json, os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "docs", "work2-figures")
os.makedirs(OUT, exist_ok=True)
plt.rcParams.update({"font.size": 11, "axes.grid": True, "grid.alpha": 0.3,
                     "figure.dpi": 130, "savefig.bbox": "tight"})

res = json.load(open(os.path.join(ROOT, "docs", "phase7", "results.json")))
models = {m["name"]: m for m in res["models"]}

# ---------- Figure 8: ROC curves (RQ1) ----------
fig, ax = plt.subplots(figsize=(6.2, 5.4))
series = [  # name, colour, linewidth, style
    ("engine_full",    "#1f77b4", 2.6, "-"),
    ("dkt",            "#d62728", 1.8, "-"),
    ("per_user_mean",  "#2ca02c", 1.6, "--"),
    ("per_skill_mean", "#ff7f0e", 1.6, "--"),
    ("global_mean",    "#7f7f7f", 1.3, ":"),
]
for name, c, lw, ls in series:
    m = models[name]
    roc = m["roc"]
    fpr = [p["fpr"] for p in roc]; tpr = [p["tpr"] for p in roc]
    au = m["metrics"]["auroc"]
    ax.plot(fpr, tpr, color=c, lw=lw, ls=ls,
            label=f"{m['label']} (AUROC {au:.3f})")
ax.plot([0, 1], [0, 1], color="black", lw=0.8, alpha=0.4)
ax.set_xlabel("False positive rate"); ax.set_ylabel("True positive rate")
ax.set_xlim(0, 1); ax.set_ylim(0, 1)
ax.set_title("Figure 8. Next-step prediction on Duolingo SLAM (RQ1)\n"
             "graph engine vs. sequence model vs. baselines", fontsize=11)
ax.legend(loc="lower right", fontsize=9, framealpha=0.9)
fig.savefig(os.path.join(OUT, "fig8_roc_rq1.png")); plt.close(fig)

# ---------- Figure 9: KGT vs retrain cost (RQ5) ----------
cost_models = ["engine_full", "engine_kgt", "engine_retrain"]
labels = ["Engine\n(global)", "Engine + KGT\n(closed-form)", "Engine + retrain\n(gradient, per learner)"]
ms = [models[n]["cost"]["seconds_per_learner"] * 1000 for n in cost_models]
au = [models[n]["metrics"]["auroc"] for n in cost_models]
colours = ["#7f7f7f", "#2ca02c", "#d62728"]
fig, ax = plt.subplots(figsize=(6.4, 5.0))
bars = ax.bar(labels, ms, color=colours, width=0.6)
ax.set_yscale("log")
ax.set_ylabel("Time per learner (ms, log scale)")
for b, v, a in zip(bars, ms, au):
    ax.text(b.get_x() + b.get_width()/2, v * 1.15, f"{v:.1f} ms",
            ha="center", va="bottom", fontsize=10, fontweight="bold")
    ax.text(b.get_x() + b.get_width()/2, v * 0.5, f"AUROC\n{a:.4f}",
            ha="center", va="top", fontsize=8.5, color="white")
ratio = ms[2] / ms[1]
ax.annotate(f"×{ratio:.0f} cheaper,\nsame AUROC", xy=(1, ms[1]), xytext=(1.55, ms[1]*8),
            fontsize=10, ha="center",
            arrowprops=dict(arrowstyle="->", color="#2ca02c"))
ax.set_title("Figure 9. Personalisation cost — KGT vs. full retraining (RQ5)\n"
             "identical predictive fit, two orders of magnitude apart in cost", fontsize=11)
ax.set_ylim(1, max(ms) * 4)
fig.savefig(os.path.join(OUT, "fig9_kgt_cost_rq5.png")); plt.close(fig)

# ---------- Figure 10: IELTS external validation scatter ----------
iel = json.load(open(os.path.join(ROOT, "docs", "ielts-case-study", "results.json")))
def xy(tests, ykey):
    return ([t["band"] for t in tests], [t[ykey] for t in tests])
arms = [
    ("Semantic mapper (ungraded)", iel["tests"], "system_cefr_index",
     iel["pearson_band_vs_system_cefr"], "#ff7f0e", "o"),
    ("Semantic + Gemini grading", iel["graded"]["tests"], "cefr_com",
     iel["graded"]["metrics"]["pearson_band_vs_cefr_com"], "#1f77b4", "s"),
    ("Gemini tagging", iel["tagged"]["tests"], "cefr_com",
     iel["tagged"]["metrics"]["pearson_band_vs_cefr_com"], "#2ca02c", "^"),
]
fig, ax = plt.subplots(figsize=(6.6, 5.2))
for name, tests, ykey, r, c, mk in arms:
    x, y = xy(tests, ykey)
    ax.scatter(x, y, color=c, marker=mk, s=55, alpha=0.85, edgecolor="white",
               linewidth=0.5, label=f"{name}  (r = {r:.2f})")
    if len(x) > 1:  # least-squares trend line
        b1, b0 = np.polyfit(x, y, 1)
        xs = np.array([min(x), max(x)])
        ax.plot(xs, b0 + b1*xs, color=c, lw=1.4, alpha=0.6)
ax.set_xlabel("Human examiner IELTS band")
ax.set_ylabel("System CEFR index (centre of mass)")
ax.set_title("Figure 10. External validation on 11 real IELTS speaking tests\n"
             "system reading vs. human band, by evidence-mapping arm", fontsize=11)
ax.legend(loc="upper left", fontsize=9, framealpha=0.9)
fig.savefig(os.path.join(OUT, "fig10_ielts_scatter.png")); plt.close(fig)

print("wrote:")
for f in ("fig8_roc_rq1.png", "fig9_kgt_cost_rq5.png", "fig10_ielts_scatter.png"):
    p = os.path.join(OUT, f)
    print(f"  docs/work2-figures/{f}  ({os.path.getsize(p)//1024} KB)")
