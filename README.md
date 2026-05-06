# Final Project — Predicting Type-2 Diabetes Risk

**Course:** Applied Machine Learning for Healthcare (Spring 2026)
**Authors:** Eric Gao · Haoran Wu · Issac Bi
**Submission date:** May 6, 2026

---

## Deliverables

| File | What it is |
|------|------------|
| `Final_Project_Report.docx` | Final Word report covering the required course rubric components |
| `Final_Project_Presentation.pptx` | 10-slide widescreen presentation deck (incl. title and acknowledgement pages) |

## Folder structure

```
Final Project/
├── Final_Project_Report.docx          ← graded report
├── Final_Project_Presentation.pptx    ← graded presentation
├── README.md                          ← this file
│
├── code/                              ← all source code
│   ├── 01_pipeline.py                 ← end-to-end ML pipeline (Python)
│   ├── 02_arch_diagram.py             ← architecture diagram (matplotlib)
│   ├── 03_build_report.js             ← report builder (docx-js, Node)
│   └── 04_build_slides.js             ← slide builder (pptxgenjs, Node)
│
├── data/
│   └── pima_full.csv                  ← real Pima Indians Diabetes Database
│                                        (Smith et al., 1988; combined Pima.tr + Pima.te)
│
├── figures/                           ← 10 figures used in the report / slides
│   ├── fig01_eda_overview.png
│   ├── fig02_eda_distributions.png
│   ├── fig03_roc_pr_cal.png
│   ├── fig04_confusion.png
│   ├── fig05_bias_subgroups.png
│   ├── fig06_bias_selection.png
│   ├── fig07_shap_summary.png
│   ├── fig08_shap_local.png
│   ├── fig09_lime_local.png
│   └── fig10_architecture.png
│
├── results/                           ← raw numeric outputs of the pipeline
│   ├── metrics.csv                    ← train / val / test metrics for each model
│   ├── bias_age.csv                   ← age-stratified subgroup metrics
│   ├── bias_bmi.csv                   ← BMI-stratified subgroup metrics
│   ├── descriptive_full.csv           ← full descriptive stats
│   └── descriptive_by_class.csv       ← descriptive stats by diabetes status
│
└── mlruns/                            ← MLflow tracking store (local file backend)
                                         contains both runs: logreg_baseline + xgb_gbtree
```

---

## How to reproduce

### Prerequisites

```bash
# Python 3.10+
pip install -r requirements.txt

# Node 18+
npm install docx pptxgenjs
```

### Run the full pipeline

```bash
# 1. Run the ML pipeline (loads data, trains both models, tracks with MLflow,
#    generates all figures and metric CSVs). Re-running is idempotent.
python code/01_pipeline.py

# 2. Generate the production-architecture diagram
python code/02_arch_diagram.py

# 3. Build the Word report (uses figures/ + results/)
node code/03_build_report.js

# 4. Build the PowerPoint deck (uses figures/)
node code/04_build_slides.js

# 5. Inspect MLflow runs locally (optional)
mlflow ui --backend-store-uri file:./mlruns
# → open http://127.0.0.1:5000
```

---

## Headline results (held-out test set, n = 107)

| Model | AUROC | AUPRC | Brier | Accuracy | F1 | Recall |
|-------|------:|------:|------:|---------:|----:|------:|
| Logistic Regression | 0.780 | 0.644 | 0.193 | 0.738 | 0.650 | 0.722 |
| XGBoost (gbtree) | 0.782 | 0.631 | 0.196 | 0.748 | 0.609 | 0.583 |

Both models clear the minimum discrimination target (AUROC ≥ 0.75), and Logistic Regression is the stronger screening-oriented candidate because it preserves materially higher recall.
See report Section 3 and slides 5-6 for full performance and bias-audit findings.

## Notes

- Source code now resolves paths relative to the project root, so it can be run from any machine after dependencies are installed.
- `mlruns/` contains local MLflow artifacts from prior runs; rerunning the pipeline will log new experiments into the same project-local directory.
- `Final Project - Report.pdf` and `Final Project - Presentation.pdf` are reference exports from Canvas pages, not the final submission artifacts. The graded deliverables are `Final_Project_Report.docx` and `Final_Project_Presentation.pptx`.

---

## Dataset citation

Smith, J.W., Everhart, J.E., Dickson, W.C., Knowler, W.C., Johannes, R.S. (1988).
*Using the ADAP learning algorithm to forecast the onset of diabetes mellitus.*
Proc. Symposium on Computer Applications in Medical Care, 261–265.
National Institute of Diabetes and Digestive and Kidney Diseases.

Distributed open-source through the R **MASS** package and accessed locally via
the [`pydataset`](https://pypi.org/project/pydataset/) PyPI package.
