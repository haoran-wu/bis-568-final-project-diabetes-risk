"""
End-to-end Type-2 Diabetes risk prediction pipeline on the real Pima
Indians Diabetes Database (Smith et al., 1988; National Institute of
Diabetes and Digestive and Kidney Diseases). Dataset distributed with the
R MASS package and accessed locally via the `pydataset` PyPI package.

Pipeline stages:
  1. Load + clean (zero-as-missing imputation)
  2. EDA figures
  3. Stratified split (train / val / test 60/20/20)
  4. Two models: Logistic Regression + XGBoost, with MLflow tracking
  5. Evaluation: ROC, PR, calibration, confusion matrix
  6. Bias assessment by age and BMI strata
  7. Interpretability: SHAP (global + local) and LIME (local)
"""
import os
import warnings
from pathlib import Path

os.environ.setdefault("MPLCONFIGDIR", str(Path(__file__).resolve().parents[1] / ".cache" / "matplotlib"))

import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (roc_auc_score, average_precision_score,
                             brier_score_loss, roc_curve, precision_recall_curve,
                             confusion_matrix, accuracy_score, f1_score,
                             precision_score, recall_score)
from sklearn.calibration import calibration_curve
try:
    import xgboost as xgb
    import shap
    from lime.lime_tabular import LimeTabularExplainer
    import mlflow
    import mlflow.sklearn
    import mlflow.xgboost
except ModuleNotFoundError as exc:
    missing_pkg = exc.name or "required package"
    raise SystemExit(
        "Missing required dependency: "
        f"{missing_pkg}. Install project requirements first, e.g. "
        "`pip install -r requirements.txt`."
    ) from exc

warnings.filterwarnings("ignore")
sns.set_style("whitegrid")
plt.rcParams["figure.dpi"] = 110

ROOT = Path(__file__).resolve().parents[1]
FIG = ROOT / "figures"
FIG.mkdir(exist_ok=True, parents=True)
RES = ROOT / "results"
RES.mkdir(exist_ok=True, parents=True)

# Brand colors
C_NEG, C_POS = "#3D5A80", "#EE6C4D"
PALETTE = ["#293241", "#3D5A80", "#98C1D9", "#E0FBFC", "#EE6C4D"]

# -------------------- Load --------------------
df = pd.read_csv(ROOT / "data" / "pima_full.csv")
df["type"] = (df["type"].astype(str).str.strip().str.lower() == "yes").astype(int)
df = df.rename(columns={"type": "Diabetes"})

# Pima coding: zero values in glu/bp/skin/bmi are physiologically implausible,
# typically indicate missing -> treat as NaN, then impute with median.
zero_as_missing = ["glu", "bp", "skin", "bmi"]
for c in zero_as_missing:
    df.loc[df[c] == 0, c] = np.nan

print("=" * 70)
print(f"Pima Indians Diabetes Database (real, open-source)")
print(f"Source: R MASS package (combined Pima.tr + Pima.te) via pydataset")
print(f"Rows: {len(df)}    Diabetic: {df.Diabetes.sum()} ({df.Diabetes.mean():.1%})")
print(f"Missing values per col:\n{df.isna().sum().to_dict()}")
print("=" * 70)

FEATURE_NAMES = ["npreg", "glu", "bp", "skin", "bmi", "ped", "age"]
PRETTY = {
    "npreg": "Pregnancies", "glu": "Glucose (2h-OGTT)", "bp": "Diastolic BP",
    "skin": "Skin-fold (mm)", "bmi": "BMI", "ped": "Pedigree", "age": "Age (yrs)",
}

# -------------------- EDA Figures --------------------
# Figure 1: Correlation heatmap + class distribution
fig, axes = plt.subplots(1, 2, figsize=(13, 5))
ax = axes[0]
counts = df["Diabetes"].value_counts().sort_index()
bars = ax.bar(["Non-diabetic", "Diabetic"], counts.values,
              color=[C_NEG, C_POS], edgecolor="black", linewidth=0.6)
for b, v in zip(bars, counts.values):
    ax.text(b.get_x() + b.get_width() / 2, v + 5, f"{v}\n({v/len(df):.1%})",
            ha="center", fontsize=11, fontweight="bold")
ax.set_ylabel("Number of patients")
ax.set_title("(a) Class distribution (n = 532)", fontweight="bold")
ax.set_ylim(0, max(counts) + 60)

ax = axes[1]
corr = df.corr(numeric_only=True)
sns.heatmap(corr, annot=True, fmt=".2f", cmap="RdBu_r", center=0,
            square=True, ax=ax, cbar_kws={"shrink": 0.8},
            xticklabels=[PRETTY.get(c, c) for c in corr.columns],
            yticklabels=[PRETTY.get(c, c) for c in corr.columns])
ax.set_title("(b) Pearson correlation matrix", fontweight="bold")
plt.tight_layout()
plt.savefig(FIG / "fig01_eda_overview.png", dpi=160, bbox_inches="tight")
plt.close()

# Figure 2: Distribution of key clinical features by class
fig, axes = plt.subplots(2, 3, figsize=(13, 7.5))
key_feats = ["glu", "bmi", "age", "bp", "ped", "npreg"]
for ax, feat in zip(axes.flatten(), key_feats):
    for cls, color, lbl in [(0, C_NEG, "Non-diabetic"), (1, C_POS, "Diabetic")]:
        data_v = df.loc[df["Diabetes"] == cls, feat].dropna()
        ax.hist(data_v, bins=22, alpha=0.65, color=color, label=lbl,
                edgecolor="white", linewidth=0.5, density=True)
    ax.set_xlabel(PRETTY[feat]); ax.set_ylabel("Density")
    ax.set_title(PRETTY[feat], fontweight="bold")
    ax.legend(fontsize=9, frameon=False)
plt.suptitle("Distribution of clinical features by diabetes status",
             fontsize=13, fontweight="bold", y=1.01)
plt.tight_layout()
plt.savefig(FIG / "fig02_eda_distributions.png", dpi=160, bbox_inches="tight")
plt.close()
print("[EDA] Saved fig01, fig02")

# -------------------- Train/Val/Test split --------------------
X = df[FEATURE_NAMES].copy()
y = df["Diabetes"].astype(int).copy()

# 60 / 20 / 20 stratified split
X_tr, X_tmp, y_tr, y_tmp = train_test_split(X, y, test_size=0.40,
                                            stratify=y, random_state=42)
X_va, X_te, y_va, y_te = train_test_split(X_tmp, y_tmp, test_size=0.50,
                                          stratify=y_tmp, random_state=42)
print(f"Split sizes  -> train: {len(X_tr)}, val: {len(X_va)}, test: {len(X_te)}")

# -------------------- Models with MLflow tracking --------------------
mlflow.set_tracking_uri("file:" + str(ROOT / "mlruns"))
mlflow.set_experiment("pima_diabetes_risk")

def evaluate(model, X, y, name, threshold=0.5):
    proba = model.predict_proba(X)[:, 1]
    pred = (proba >= threshold).astype(int)
    return dict(
        split=name,
        auroc=roc_auc_score(y, proba),
        auprc=average_precision_score(y, proba),
        brier=brier_score_loss(y, proba),
        accuracy=accuracy_score(y, pred),
        f1=f1_score(y, pred),
        precision=precision_score(y, pred, zero_division=0),
        recall=recall_score(y, pred),
    )

results = []
trained = {}

# ---- Model 1: Logistic Regression ----
with mlflow.start_run(run_name="logreg_baseline") as run:
    lr = Pipeline(steps=[
        ("imp", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
        ("clf", LogisticRegression(max_iter=2000, C=1.0,
                                   class_weight="balanced", random_state=42)),
    ])
    lr.fit(X_tr, y_tr)
    for split_name, Xs, ys in [("train", X_tr, y_tr), ("val", X_va, y_va), ("test", X_te, y_te)]:
        m = evaluate(lr, Xs, ys, split_name)
        m["model"] = "LogReg"
        results.append(m)
        for k, v in m.items():
            if isinstance(v, (int, float)):
                mlflow.log_metric(f"{split_name}_{k}", v)
    mlflow.log_param("model", "LogisticRegression")
    mlflow.log_param("C", 1.0)
    mlflow.log_param("class_weight", "balanced")
    mlflow.log_param("imputer", "median")
    mlflow.log_param("scaler", "StandardScaler")
    mlflow.sklearn.log_model(lr, name="logreg_model")
    trained["LogReg"] = lr

# ---- Model 2: XGBoost ----
with mlflow.start_run(run_name="xgb_gbtree") as run:
    # XGBoost handles missing natively; still apply median imputer for parity.
    pos = (y_tr == 1).sum(); neg = (y_tr == 0).sum()
    spw = neg / pos
    xgb_clf = Pipeline(steps=[
        ("imp", SimpleImputer(strategy="median")),
        ("clf", xgb.XGBClassifier(
            n_estimators=300, max_depth=4, learning_rate=0.05,
            subsample=0.85, colsample_bytree=0.85, reg_lambda=1.0,
            scale_pos_weight=spw, eval_metric="logloss",
            random_state=42, n_jobs=2)),
    ])
    xgb_clf.fit(X_tr, y_tr)
    for split_name, Xs, ys in [("train", X_tr, y_tr), ("val", X_va, y_va), ("test", X_te, y_te)]:
        m = evaluate(xgb_clf, Xs, ys, split_name)
        m["model"] = "XGBoost"
        results.append(m)
        for k, v in m.items():
            if isinstance(v, (int, float)):
                mlflow.log_metric(f"{split_name}_{k}", v)
    mlflow.log_param("model", "XGBClassifier")
    mlflow.log_param("n_estimators", 300)
    mlflow.log_param("max_depth", 4)
    mlflow.log_param("learning_rate", 0.05)
    mlflow.log_param("scale_pos_weight", spw)
    mlflow.xgboost.log_model(xgb_clf.named_steps["clf"], name="xgb_model")
    trained["XGBoost"] = xgb_clf

results_df = pd.DataFrame(results)
results_df.to_csv(RES / "metrics.csv", index=False)
print("\n=== Performance summary ===")
print(results_df.pivot_table(index="model", columns="split",
        values=["auroc", "auprc", "f1", "accuracy"]).round(3))

# -------------------- Evaluation Figures --------------------
# Figure 3: ROC + PR + Calibration  (3-panel)
fig, axes = plt.subplots(1, 3, figsize=(15, 4.6))
ax = axes[0]
for name, mdl, color in [("LogReg", trained["LogReg"], "#3D5A80"),
                         ("XGBoost", trained["XGBoost"], "#EE6C4D")]:
    p = mdl.predict_proba(X_te)[:, 1]
    fpr, tpr, _ = roc_curve(y_te, p)
    auc = roc_auc_score(y_te, p)
    ax.plot(fpr, tpr, color=color, lw=2.2,
            label=f"{name} (AUROC = {auc:.3f})")
ax.plot([0, 1], [0, 1], ls="--", color="grey", lw=1)
ax.set_xlabel("False positive rate"); ax.set_ylabel("True positive rate")
ax.set_title("(a) ROC – Test set", fontweight="bold")
ax.legend(loc="lower right", frameon=False)

ax = axes[1]
for name, mdl, color in [("LogReg", trained["LogReg"], "#3D5A80"),
                         ("XGBoost", trained["XGBoost"], "#EE6C4D")]:
    p = mdl.predict_proba(X_te)[:, 1]
    pr_p, pr_r, _ = precision_recall_curve(y_te, p)
    ap = average_precision_score(y_te, p)
    ax.plot(pr_r, pr_p, color=color, lw=2.2,
            label=f"{name} (AUPRC = {ap:.3f})")
ax.axhline(y_te.mean(), ls="--", color="grey", lw=1, label=f"Prevalence = {y_te.mean():.2f}")
ax.set_xlabel("Recall"); ax.set_ylabel("Precision")
ax.set_title("(b) Precision–Recall – Test set", fontweight="bold")
ax.legend(loc="lower left", frameon=False)

ax = axes[2]
for name, mdl, color in [("LogReg", trained["LogReg"], "#3D5A80"),
                         ("XGBoost", trained["XGBoost"], "#EE6C4D")]:
    p = mdl.predict_proba(X_te)[:, 1]
    frac_pos, mean_pred = calibration_curve(y_te, p, n_bins=8, strategy="quantile")
    brier = brier_score_loss(y_te, p)
    ax.plot(mean_pred, frac_pos, marker="o", color=color, lw=2,
            label=f"{name} (Brier = {brier:.3f})")
ax.plot([0, 1], [0, 1], ls="--", color="grey", lw=1)
ax.set_xlabel("Mean predicted probability"); ax.set_ylabel("Observed event rate")
ax.set_title("(c) Calibration – Test set", fontweight="bold")
ax.legend(loc="lower right", frameon=False)
plt.tight_layout()
plt.savefig(FIG / "fig03_roc_pr_cal.png", dpi=160, bbox_inches="tight")
plt.close()

# Figure 4: Confusion matrices side by side at threshold 0.5
fig, axes = plt.subplots(1, 2, figsize=(11, 4.6))
for ax, (name, mdl) in zip(axes, trained.items()):
    p = mdl.predict_proba(X_te)[:, 1]
    pred = (p >= 0.5).astype(int)
    cm = confusion_matrix(y_te, pred)
    sns.heatmap(cm, annot=True, fmt="d", cmap="Blues", ax=ax,
                xticklabels=["No DM", "DM"], yticklabels=["No DM", "DM"],
                cbar=False, annot_kws={"size": 13})
    ax.set_xlabel("Predicted"); ax.set_ylabel("Actual")
    ax.set_title(f"{name} (test, n = {len(y_te)})", fontweight="bold")
plt.suptitle("Confusion matrices @ threshold 0.5", fontweight="bold")
plt.tight_layout()
plt.savefig(FIG / "fig04_confusion.png", dpi=160, bbox_inches="tight")
plt.close()

print("[Eval] Saved fig03, fig04")

# -------------------- Bias Assessment --------------------
# Build subgroups using actual data: age group and BMI category
test_df = X_te.copy(); test_df["y"] = y_te.values
test_df["p_xgb"] = trained["XGBoost"].predict_proba(X_te)[:, 1]
test_df["p_lr"]  = trained["LogReg"].predict_proba(X_te)[:, 1]
test_df["age_grp"] = pd.cut(test_df["age"], bins=[20, 30, 45, 100],
                            labels=["21-30", "31-45", "46+"], right=False)
test_df["bmi_grp"] = pd.cut(test_df["bmi"], bins=[0, 25, 30, 100],
                            labels=["Normal (<25)", "Overweight (25-30)",
                                    "Obese (>=30)"])

def subgroup_metrics(d, group_col, model_col, name):
    rows = []
    for grp, sub in d.groupby(group_col, observed=True):
        if sub["y"].nunique() < 2 or len(sub) < 10:
            continue
        pred = (sub[model_col] >= 0.5).astype(int)
        tn = ((pred == 0) & (sub["y"] == 0)).sum()
        fp = ((pred == 1) & (sub["y"] == 0)).sum()
        fn = ((pred == 0) & (sub["y"] == 1)).sum()
        tp = ((pred == 1) & (sub["y"] == 1)).sum()
        rows.append(dict(
            model=name,
            group=str(grp),
            n=len(sub),
            prevalence=sub["y"].mean(),
            auroc=roc_auc_score(sub["y"], sub[model_col]),
            tpr=tp / max(tp + fn, 1),
            fpr=fp / max(fp + tn, 1),
            ppv=tp / max(tp + fp, 1),
            sel_rate=pred.mean(),
        ))
    return rows

subgrp_rows = []
subgrp_rows += subgroup_metrics(test_df, "age_grp", "p_xgb", "XGBoost")
subgrp_rows += subgroup_metrics(test_df, "age_grp", "p_lr",  "LogReg")
subgrp_age = pd.DataFrame(subgrp_rows)
subgrp_age.to_csv(RES / "bias_age.csv", index=False)

subgrp_rows = []
subgrp_rows += subgroup_metrics(test_df, "bmi_grp", "p_xgb", "XGBoost")
subgrp_rows += subgroup_metrics(test_df, "bmi_grp", "p_lr",  "LogReg")
subgrp_bmi = pd.DataFrame(subgrp_rows)
subgrp_bmi.to_csv(RES / "bias_bmi.csv", index=False)

# Figure 5: subgroup metrics by age and BMI
fig, axes = plt.subplots(1, 2, figsize=(13, 4.8))
for ax, df_sub, group_col, title in [
    (axes[0], subgrp_age, "group", "(a) Subgroup performance by Age"),
    (axes[1], subgrp_bmi, "group", "(b) Subgroup performance by BMI"),
]:
    metric_long = df_sub.melt(id_vars=["model", group_col],
                              value_vars=["auroc", "tpr", "fpr"],
                              var_name="metric", value_name="value")
    sns.barplot(data=metric_long, x=group_col, y="value", hue="model",
                ax=ax, palette={"LogReg": "#3D5A80", "XGBoost": "#EE6C4D"},
                edgecolor="black", linewidth=0.5,
                hue_order=["LogReg", "XGBoost"])
    # Overlay metric labels
    ax.set_title(title, fontweight="bold")
    ax.set_ylabel("Metric value")
    ax.set_xlabel(group_col.replace("_", " ").title())
    ax.set_ylim(0, 1.0)
plt.tight_layout()
# Better: pivot AUROC and TPR across groups
plt.close(fig)

# Cleaner Figure 5: 2x2 grid, age and bmi for AUROC and TPR
fig, axes = plt.subplots(2, 2, figsize=(13, 8))
plot_specs = [
    (axes[0, 0], subgrp_age, "AUROC by Age group"),
    (axes[0, 1], subgrp_bmi, "AUROC by BMI category"),
    (axes[1, 0], subgrp_age, "True positive rate by Age group"),
    (axes[1, 1], subgrp_bmi, "TPR by BMI category"),
]
for ax, df_sub, title in plot_specs:
    metric = "auroc" if "AUROC" in title else "tpr"
    pivot = df_sub.pivot(index="group", columns="model", values=metric)
    pivot = pivot.reindex(columns=["LogReg", "XGBoost"])
    pivot.plot(kind="bar", ax=ax,
               color=["#3D5A80", "#EE6C4D"], edgecolor="black", width=0.7)
    ax.set_title(title, fontweight="bold")
    ax.set_ylim(0, 1.0)
    ax.set_xlabel(""); ax.set_ylabel(metric.upper())
    ax.tick_params(axis="x", rotation=0)
    ax.legend(title="", frameon=False)
    for c in ax.containers:
        ax.bar_label(c, fmt="%.2f", padding=2, fontsize=9)
plt.suptitle("Bias assessment: subgroup performance on the test set",
             fontweight="bold", fontsize=13, y=1.01)
plt.tight_layout()
plt.savefig(FIG / "fig05_bias_subgroups.png", dpi=160, bbox_inches="tight")
plt.close()

# Figure 6: Selection rate parity / disparity
fig, ax = plt.subplots(figsize=(10, 4.6))
combined = pd.concat([
    subgrp_age.assign(stratum="Age"),
    subgrp_bmi.assign(stratum="BMI"),
], ignore_index=True)
combined["label"] = combined["stratum"] + ": " + combined["group"]
pivot = combined.pivot(index="label", columns="model", values="sel_rate")[["LogReg", "XGBoost"]]
pivot.plot(kind="barh", ax=ax, color=["#3D5A80", "#EE6C4D"],
           edgecolor="black", width=0.75)
ax.set_title("Predicted-positive (selection) rate by subgroup — XGBoost vs LogReg",
             fontweight="bold")
ax.set_xlabel("Predicted positive rate (threshold = 0.5)")
ax.set_xlim(0, 1.0)
for c in ax.containers:
    ax.bar_label(c, fmt="%.2f", padding=3, fontsize=9)
ax.legend(frameon=False)
plt.tight_layout()
plt.savefig(FIG / "fig06_bias_selection.png", dpi=160, bbox_inches="tight")
plt.close()
print("[Bias] Saved fig05, fig06")

# -------------------- SHAP --------------------
xgb_model = trained["XGBoost"].named_steps["clf"]
imp_test = trained["XGBoost"].named_steps["imp"].transform(X_te)
imp_test_df = pd.DataFrame(imp_test, columns=FEATURE_NAMES)

# Use unified API – more robust to xgboost version drift
# Fall back to a small KernelExplainer if TreeExplainer fails on this xgboost version
proba_te = xgb_model.predict_proba(imp_test_df.values)[:, 1]
try:
    explainer = shap.TreeExplainer(xgb_model)
    shap_values = explainer.shap_values(imp_test_df)
    expected_value = explainer.expected_value
except Exception as e:
    print(f"[SHAP] TreeExplainer failed ({e}); falling back to KernelExplainer")
    bg = shap.sample(imp_test_df, 50, random_state=42)
    explainer = shap.KernelExplainer(lambda a: xgb_model.predict_proba(a)[:, 1], bg)
    shap_values = explainer.shap_values(imp_test_df.values, nsamples=200, silent=True)
    expected_value = explainer.expected_value

# Figure 7: SHAP global summary (beeswarm)
plt.figure(figsize=(8, 5))
shap.summary_plot(shap_values, imp_test_df,
                  feature_names=[PRETTY[c] for c in FEATURE_NAMES],
                  show=False, max_display=7)
plt.title("SHAP summary (global) — XGBoost on test set", fontweight="bold")
plt.tight_layout()
plt.savefig(FIG / "fig07_shap_summary.png", dpi=160, bbox_inches="tight")
plt.close()

# Figure 8: SHAP local explanation for a high-risk patient
high_idx = int(np.argsort(-proba_te)[2])  # 3rd highest risk
plt.figure(figsize=(10, 3.2))
shap.plots._waterfall.waterfall_legacy(
    expected_value, shap_values[high_idx, :], imp_test_df.iloc[high_idx],
    feature_names=[PRETTY[c] for c in FEATURE_NAMES], max_display=7, show=False)
plt.title(f"SHAP local explanation — high-risk test patient #{high_idx} "
          f"(predicted P(DM)={proba_te[high_idx]:.2f})", fontweight="bold")
plt.tight_layout()
plt.savefig(FIG / "fig08_shap_local.png", dpi=160, bbox_inches="tight")
plt.close()
print("[SHAP] Saved fig07, fig08")

# -------------------- LIME --------------------
imp_train = trained["XGBoost"].named_steps["imp"].transform(X_tr)
lime_explainer = LimeTabularExplainer(
    training_data=imp_train,
    feature_names=[PRETTY[c] for c in FEATURE_NAMES],
    class_names=["No DM", "DM"],
    discretize_continuous=True,
    random_state=42,
)

def xgb_predict_proba(arr):
    return xgb_model.predict_proba(arr)

# Pick a borderline patient (~0.5) for LIME local explanation
borderline_idx = int(np.argmin(np.abs(proba_te - 0.5)))
exp = lime_explainer.explain_instance(
    imp_test_df.iloc[borderline_idx].values,
    xgb_predict_proba,
    num_features=7,
)
fig = exp.as_pyplot_figure()
fig.set_size_inches(10, 4.0)
plt.title(f"LIME local explanation — borderline test patient #{borderline_idx} "
          f"(predicted P(DM)={proba_te[borderline_idx]:.2f})", fontweight="bold")
plt.tight_layout()
plt.savefig(FIG / "fig09_lime_local.png", dpi=160, bbox_inches="tight")
plt.close()
print("[LIME] Saved fig09")

# -------------------- Save tabular descriptive stats for report --------------------
desc_full = df.describe(include="all").T.round(2)
desc_full.to_csv(RES / "descriptive_full.csv")
desc_by_class = df.groupby("Diabetes")[FEATURE_NAMES].agg(["mean", "std"]).round(2)
desc_by_class.to_csv(RES / "descriptive_by_class.csv")

results_df.to_csv(RES / "metrics.csv", index=False)

print("\nDone. Pipeline complete.")
print("Final test-set metrics:")
print(results_df[results_df.split == "test"].round(3).to_string(index=False))
