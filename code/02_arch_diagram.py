"""Production architecture / workflow diagram for the report."""
from pathlib import Path

import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
import matplotlib.patches as mpatches

ROOT = Path(__file__).resolve().parents[1]
FIG = ROOT / "figures"
FIG.mkdir(exist_ok=True, parents=True)

fig, ax = plt.subplots(figsize=(13, 6.5))
ax.set_xlim(0, 13); ax.set_ylim(0, 7); ax.axis("off")

PRIMARY = "#3D5A80"; ACCENT = "#EE6C4D"; LIGHT = "#E0FBFC"; SOFT = "#98C1D9"
DARK = "#293241"

def box(x, y, w, h, label, sublabel=None, fc=LIGHT, ec=PRIMARY,
        text_color=DARK, fs=10, sub_fs=8.2):
    ax.add_patch(FancyBboxPatch((x, y), w, h,
        boxstyle="round,pad=0.04,rounding_size=0.15",
        facecolor=fc, edgecolor=ec, linewidth=1.6))
    ax.text(x + w / 2, y + h / 2 + (0.18 if sublabel else 0), label,
            ha="center", va="center", fontsize=fs, fontweight="bold",
            color=text_color)
    if sublabel:
        ax.text(x + w / 2, y + h / 2 - 0.20, sublabel, ha="center",
                va="center", fontsize=sub_fs, color=text_color, style="italic")

def arrow(x1, y1, x2, y2, label=None, color=PRIMARY):
    ax.add_patch(FancyArrowPatch((x1, y1), (x2, y2),
        arrowstyle="-|>", color=color, mutation_scale=18, linewidth=2))
    if label:
        ax.text((x1 + x2) / 2, (y1 + y2) / 2 + 0.15, label,
                ha="center", fontsize=8.5, color=DARK,
                bbox=dict(facecolor="white", edgecolor="none", alpha=0.9, pad=1))

# Layer 1 – data sources
ax.text(0.4, 6.6, "Data Sources", fontsize=12, fontweight="bold", color=DARK)
box(0.3, 5.2, 2.4, 1.0, "Epic EHR", "labs · vitals · problem list", fc=LIGHT)
box(0.3, 3.95, 2.4, 1.0, "ADT feed (HL7)", "encounter / demographics", fc=LIGHT)
box(0.3, 2.7, 2.4, 1.0, "Patient portal", "self-reported lifestyle", fc=LIGHT)

# Layer 2 – ETL / feature store
ax.text(3.6, 6.6, "Ingestion", fontsize=12, fontweight="bold", color=DARK)
box(3.2, 4.4, 2.5, 1.6, "ETL\n(Airflow + dbt)",
    "FHIR R4 → feature store\nbatch nightly +\nstream (Kafka) for OGTT",
    fc=SOFT)

# Layer 3 – feature store
ax.text(6.6, 6.6, "Feature Store", fontsize=12, fontweight="bold", color=DARK)
box(6.2, 4.4, 2.4, 1.6, "Feast",
    "online (Redis) for inference\noffline (Parquet) for training\nschema validation",
    fc=LIGHT)

# Layer 4 – model service
ax.text(9.4, 6.6, "Model Service", fontsize=12, fontweight="bold", color=DARK)
box(9.1, 5.0, 3.4, 1.0, "REST API (FastAPI)",
    "input: 7 features → P(DM)", fc="#FFD8C2", ec=ACCENT)
box(9.1, 3.7, 3.4, 1.1, "Model registry",
    "MLflow → versioned XGBoost\n+ shadow Logistic Regression",
    fc=LIGHT)

# Inference triggers
box(3.2, 2.5, 2.5, 1.4, "Trigger logic",
    "PCP visit, annual exam,\nnew abnormal HbA1c", fc=SOFT)

# EHR consumer (clinician-facing)
box(6.2, 2.5, 2.4, 1.4, "EHR Best-Practice\nAlert (Epic CDS Hooks)",
    "risk stratum + top SHAP\nreasons", fc="#FFD8C2", ec=ACCENT)

# Monitoring
box(9.1, 2.0, 3.4, 1.4, "Monitoring & MLOps",
    "Evidently for drift\nGrafana dashboards\nweekly bias audit",
    fc="#FFE4D6", ec=ACCENT)

# Audit / governance
box(0.3, 1.0, 12.2, 0.85,
    "Governance & audit log  ·  HIPAA-compliant logging  ·  Model card  ·  IRB-approved validation cohort",
    fc=DARK, ec=DARK, text_color="white", fs=10.5)

# Arrows: data → ETL
arrow(2.7, 5.7, 3.2, 5.4)
arrow(2.7, 4.45, 3.2, 5.0)
arrow(2.7, 3.2, 3.2, 4.7)

# ETL → Feature store
arrow(5.7, 5.2, 6.2, 5.2, "FHIR / Parquet")

# Feature store → Model API
arrow(8.6, 5.45, 9.1, 5.45)
# Trigger → Model API
arrow(5.7, 3.2, 9.1, 5.0, "request")
# Model registry → API
arrow(10.8, 4.8, 10.8, 5.0)
# Model API → BPA
arrow(9.4, 5.0, 8.6, 3.4, "P(DM) + SHAP")
# BPA → Trigger (loop)
arrow(6.2, 2.9, 5.7, 2.9, color=ACCENT)
# Monitoring observes API
arrow(10.8, 3.4, 10.8, 2.6, color=ACCENT, label="logs")
# Monitoring observes Feature Store
arrow(8.6, 5.0, 9.1, 3.0, color=ACCENT, label="drift")

ax.set_title("Production architecture – Diabetes Risk Prediction Service",
             fontsize=14, fontweight="bold", color=DARK, pad=12)

plt.tight_layout()
plt.savefig(FIG / "fig10_architecture.png", dpi=170, bbox_inches="tight")
plt.close()
print("Saved fig10_architecture.png")
