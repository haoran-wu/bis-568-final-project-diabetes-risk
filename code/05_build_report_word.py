from pathlib import Path
import csv

from docx import Document
from docx.enum.section import WD_SECTION_START
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt


ROOT = Path(__file__).resolve().parents[1]
FIG = ROOT / "figures"
RES = ROOT / "results"
OUT = ROOT / "Final_Project_Report.docx"

FONT = "Arial"


def set_cell_border(cell, **kwargs):
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    tcBorders = tcPr.first_child_found_in("w:tcBorders")
    if tcBorders is None:
        tcBorders = OxmlElement("w:tcBorders")
        tcPr.append(tcBorders)
    for edge in ("left", "top", "right", "bottom", "insideH", "insideV"):
        edge_data = kwargs.get(edge)
        if edge_data:
            tag = "w:" + edge
            element = tcBorders.find(qn(tag))
            if element is None:
                element = OxmlElement(tag)
                tcBorders.append(element)
            for key in ["val", "sz", "space", "color"]:
                if key in edge_data:
                    element.set(qn("w:" + key), str(edge_data[key]))


def style_run(run, size=12, bold=False, italic=False):
    run.font.name = FONT
    run.font.size = Pt(size)
    run.bold = bold
    run.italic = italic


def body_paragraph(doc, text, bold_prefix=None, size=12, spacing=2.0):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.line_spacing = spacing
    p.paragraph_format.space_after = Pt(6)
    if bold_prefix and text.startswith(bold_prefix):
        run = p.add_run(bold_prefix)
        style_run(run, size=size, bold=True)
        run = p.add_run(text[len(bold_prefix):])
        style_run(run, size=size)
    else:
        run = p.add_run(text)
        style_run(run, size=size)
    return p


def heading(doc, text, level=1):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(3)
    p.paragraph_format.space_after = Pt(2)
    run = p.add_run(text)
    style_run(run, size=14 if level == 1 else 12, bold=True)
    return p


def caption_paragraph(cell, text):
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.line_spacing = 1.0
    p.paragraph_format.space_after = Pt(2)
    run = p.add_run(text)
    style_run(run, size=9, italic=True)


def add_figure_pair(doc, left_name, left_caption, right_name, right_caption, width=2.75):
    table = doc.add_table(rows=2, cols=2)
    table.autofit = False
    for row in table.rows:
        for cell in row.cells:
            set_cell_border(
                cell,
                top={"val": "nil"},
                bottom={"val": "nil"},
                left={"val": "nil"},
                right={"val": "nil"},
            )
            cell.width = Inches(3.2)

    for idx, (name, cap) in enumerate([(left_name, left_caption), (right_name, right_caption)]):
        cell = table.cell(0, idx)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.line_spacing = 1.0
        run = p.add_run()
        run.add_picture(str(FIG / name), width=Inches(width))
        caption_paragraph(table.cell(1, idx), cap)


def add_single_figure(doc, name, caption, width=4.4):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.line_spacing = 1.0
    run = p.add_run()
    run.add_picture(str(FIG / name), width=Inches(width))
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.line_spacing = 1.0
    p.paragraph_format.space_after = Pt(2)
    run = p.add_run(caption)
    style_run(run, size=9, italic=True)


def add_page5_layout(doc):
    table = doc.add_table(rows=1, cols=2)
    table.autofit = False
    for row in table.rows:
        for cell in row.cells:
            set_cell_border(
                cell,
                top={"val": "nil"},
                bottom={"val": "nil"},
                left={"val": "nil"},
                right={"val": "nil"},
            )
    left, right = table.rows[0].cells
    left.width = Inches(4.8)
    right.width = Inches(1.4)

    p = left.paragraphs[0]
    p.paragraph_format.space_before = Pt(3)
    p.paragraph_format.space_after = Pt(2)
    run = p.add_run("4.2 Implementation Plan")
    style_run(run, size=12, bold=True)

    p = left.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.line_spacing = 2.0
    p.paragraph_format.space_after = Pt(4)
    run = p.add_run(
        "Inference would run during primary-care visits, on arrival of new glucose-related labs, and in nightly batch review. Production use would require real-time retrieval for live care, batch execution for panel review, and standardized extraction, unit harmonization, schema checks, and training-consistent imputation."
    )
    style_run(run, size=12)

    p = left.add_paragraph()
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    run = p.add_run("4.3 Dissemination Strategy")
    style_run(run, size=12, bold=True)

    p = left.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.line_spacing = 2.0
    p.paragraph_format.space_after = Pt(4)
    run = p.add_run(
        "Primary audiences are clinicians/health-system leaders and patients/community partners. Delivery channels include Epic alerts, a model card, grand rounds, MyChart summaries, community newsletters, and a manuscript/poster pair."
    )
    style_run(run, size=12)

    p = left.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(1)
    run = p.add_run("5. Conclusion")
    style_run(run, size=12, bold=True)

    p = left.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.line_spacing = 2.0
    p.paragraph_format.space_after = Pt(2)
    run = p.add_run(
        "This project supports Logistic Regression as the preferred screening model for this dataset."
    )
    style_run(run, size=12)

    p = right.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.line_spacing = 1.0
    run = p.add_run()
    run.add_picture(str(FIG / "fig10_architecture.png"), width=Inches(1.35))

    p = right.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.line_spacing = 1.0
    run = p.add_run("Figure 9. Production workflow.")
    style_run(run, size=7, italic=True)


def add_metrics_table(doc):
    rows = []
    with open(RES / "metrics.csv", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            if row["split"] in {"val", "test"}:
                rows.append(row)

    table = doc.add_table(rows=1, cols=7)
    table.style = "Table Grid"
    headers = ["Model / Split", "AUROC", "AUPRC", "Brier", "Accuracy", "F1", "Recall"]
    for cell, header in zip(table.rows[0].cells, headers):
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = p.add_run(header)
        style_run(run, size=9, bold=True)

    order = [
        ("LogReg", "val"),
        ("LogReg", "test"),
        ("XGBoost", "val"),
        ("XGBoost", "test"),
    ]
    for model, split in order:
        src = next(r for r in rows if r["model"] == model and r["split"] == split)
        vals = [
            f"{'LR' if model == 'LogReg' else 'XGB'} {split}",
            f"{float(src['auroc']):.3f}",
            f"{float(src['auprc']):.3f}",
            f"{float(src['brier']):.3f}",
            f"{float(src['accuracy']):.3f}",
            f"{float(src['f1']):.3f}",
            f"{float(src['recall']):.3f}",
        ]
        row_cells = table.add_row().cells
        for cell, val in zip(row_cells, vals):
            p = cell.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            run = p.add_run(val)
            style_run(run, size=9)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.line_spacing = 1.0
    run = p.add_run("Table 1. Validation and held-out test performance for both candidate models.")
    style_run(run, size=9, italic=True)


def add_references(doc):
    heading(doc, "References", level=1)
    refs = [
        "1. Smith, J.W. et al. (1988). Using the ADAP learning algorithm to forecast the onset of diabetes mellitus. Proc. SCAMC, 261-265.",
        "2. International Diabetes Federation. IDF Diabetes Atlas, 10th edition (2021).",
        "3. Centers for Disease Control and Prevention. National Diabetes Statistics Report (2024).",
        "4. Knowler, W.C. et al. (2002). Reduction in the incidence of type-2 diabetes with lifestyle intervention or metformin. NEJM 346:393-403.",
        "5. Lundberg, S.M. and Lee, S.I. (2017). A unified approach to interpreting model predictions. NeurIPS 30.",
        "6. Ribeiro, M.T., Singh, S. and Guestrin, C. (2016). Why should I trust you? Explaining the predictions of any classifier. KDD 2016.",
        "7. Polat, K. and Gunes, S. (2007). An expert system approach based on PCA and ANFIS for diabetes diagnosis. Digital Signal Processing 17:702-710.",
        "8. Christodoulou, E. et al. (2019). No performance benefit of machine learning over logistic regression for clinical prediction models. J Clin Epidemiol 110:12-22.",
        "9. U.S. FDA. Software as a Medical Device (SaMD): Clinical Evaluation – Guidance for Industry (2017).",
        "10. Chen, T. and Guestrin, C. (2016). XGBoost: A scalable tree boosting system. KDD 2016.",
        "11. Hand, D.J. (2006). Classifier technology and the illusion of progress. Statistical Science 21(1):1-14.",
    ]
    for ref in refs:
        p = doc.add_paragraph()
        p.paragraph_format.line_spacing = 1.0
        p.paragraph_format.space_after = Pt(1)
        run = p.add_run(ref)
        style_run(run, size=10)


doc = Document()
section = doc.sections[0]
section.top_margin = Inches(1)
section.bottom_margin = Inches(1)
section.left_margin = Inches(1)
section.right_margin = Inches(1)

# Title page
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_before = Pt(120)
run = p.add_run("Predicting Type-2 Diabetes Risk in High-Prevalence Populations")
style_run(run, size=18, bold=True)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = p.add_run("Eric Gao   ·   Haoran Wu   ·   Issac Bi")
style_run(run, size=12)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = p.add_run("Applied Machine Learning for Healthcare (Spring 2026)")
style_run(run, size=12, italic=True)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_before = Pt(18)
run = p.add_run("Acknowledgement of Contributions")
style_run(run, size=13, bold=True)

for line in [
    "Eric Gao: problem framing, literature review, dataset acquisition, and drafting of the Introduction, Methods, and Discussion.",
    "Haoran Wu: preprocessing pipeline, EDA, model training, MLflow logging, and performance visualizations.",
    "Issac Bi: bias audit, SHAP and LIME explanations, implementation and dissemination planning, and drafting of Results and Conclusion.",
]:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.line_spacing = 1.5
    run = p.add_run(line)
    style_run(run, size=11)

doc.add_page_break()

# Page 1
heading(doc, "1. Introduction")
body_paragraph(
    doc,
    "Type-2 diabetes mellitus is a high-burden chronic disease for which early risk identification can enable lifestyle intervention, referral, and monitoring before complications accumulate. The Pima Indians Diabetes Database is clinically relevant for this course because it represents a real healthcare dataset with substantial prevalence, missingness, and non-linear feature interactions."
)
body_paragraph(
    doc,
    "This project evaluates whether a simple, reproducible machine-learning workflow can support screening in a high-prevalence population. We compare Logistic Regression and XGBoost, document experiments with MLflow, assess subgroup bias, and use SHAP and LIME to make predictions interpretable to clinicians."
)
heading(doc, "2. Methods", level=1)
heading(doc, "2.1 Problem Specification", level=2)
body_paragraph(
    doc,
    "The task is binary classification: estimate the probability that an adult woman in the cohort currently meets criteria for type-2 diabetes from seven routinely available variables: pregnancies, plasma glucose, diastolic blood pressure, triceps skinfold thickness, BMI, diabetes pedigree function, and age. The cohort contains 532 women of Pima Indian heritage aged 21 years or older, with 33.3% positive prevalence. In production, these features would come from the EHR, demographic messaging, and patient intake workflows. Intended end-users are primary-care clinicians and diabetes educators. Course-project success criteria were AUROC ≥ 0.75, recall ≥ 0.70 for a screening-oriented operating point, Brier score ≤ 0.20, and worst-subgroup AUROC drop ≤ 0.10."
)
doc.add_page_break()

# Page 2
heading(doc, "2.2 Model Development and Evaluation", level=2)
body_paragraph(
    doc,
    "Exploratory analysis showed that glucose, BMI, and age carried the strongest signal. Zero values in glucose, blood pressure, skinfold thickness, and BMI were treated as implausible missing values and median-imputed on the training fold only. Subjects were split 60/20/20 with stratification to preserve disease prevalence."
)
body_paragraph(
    doc,
    "Two candidate models were trained: a class-weighted Logistic Regression baseline with scaling and an XGBoost gradient-boosted tree model. MLflow logged parameters, metrics, and model artifacts for each run to support reproducibility, comparison across validation and test folds, and basic MLOps traceability."
)
add_figure_pair(
    doc,
    "fig01_eda_overview.png",
    "Figure 1. Class balance and correlation structure.",
    "fig02_eda_distributions.png",
    "Figure 2. Class-conditional feature distributions.",
    width=2.7,
)
body_paragraph(
    doc,
    "These EDA findings justified retaining both a linear baseline and a non-linear model: the signal is clinically sensible, but overlap between classes suggests that calibration and threshold choice matter as much as raw discrimination."
)
doc.add_page_break()

# Page 3
heading(doc, "3. Results")
heading(doc, "3.1 Discrimination, Calibration, and Confusion", level=2)
body_paragraph(
    doc,
    "Both models achieved similar held-out discrimination, but they supported different clinical trade-offs. Logistic Regression preserved higher recall for screening, whereas XGBoost offered slightly higher precision with comparable AUROC."
)
add_metrics_table(doc)
add_figure_pair(
    doc,
    "fig03_roc_pr_cal.png",
    "Figure 3. ROC, precision-recall, and calibration curves.",
    "fig04_confusion.png",
    "Figure 4. Confusion matrices at threshold 0.5.",
    width=2.6,
)
body_paragraph(
    doc,
    "XGBoost fit the training data extremely well but did not outperform Logistic Regression on validation or test, so the simpler model is the stronger deployment candidate for this dataset."
)
doc.add_page_break()

# Page 4
heading(doc, "3.2 Bias Assessment", level=2)
body_paragraph(
    doc,
    "Bias was assessed across age and BMI strata because the cohort includes only women of Pima heritage, making conventional sex and race subgroup analyses uninformative. The main disparities were older patients over-flagged by Logistic Regression and overweight patients under-detected by XGBoost."
)
add_figure_pair(
    doc,
    "fig05_bias_subgroups.png",
    "Figure 5. Subgroup AUROC and true-positive rate.",
    "fig06_bias_selection.png",
    "Figure 6. Predicted-positive rate by subgroup.",
    width=2.6,
)
heading(doc, "3.3 Interpretability and Explainability", level=2)
body_paragraph(
    doc,
    "Two advanced explainability methods were used. SHAP provided a global ranking of feature contributions, confirming that glucose, BMI, and age drove predictions. LIME provided a local explanation for a borderline patient, showing how the final prediction could be explained in threshold-style language suitable for clinician communication."
)
add_figure_pair(
    doc,
    "fig07_shap_summary.png",
    "Figure 7. SHAP global feature contributions.",
    "fig09_lime_local.png",
    "Figure 8. LIME local explanation for a borderline case.",
    width=2.45,
)
doc.add_page_break()

# Page 5
heading(doc, "4. Discussion", level=1)
body_paragraph(
    doc,
    "Logistic Regression matches XGBoost on AUROC while preserving better recall, making it the stronger screening candidate. Main limitations are the small cohort, single-population sampling frame, cross-sectional labels, and subgroup disparities."
)
heading(doc, "4.1 Evaluation Plan", level=2)
body_paragraph(
    doc,
    "Post-implementation monitoring would track rolling AUROC/AUPRC, calibration and Brier score, subgroup TPR/FPR/PPV gaps, and feature drift via PSI, plus operational alert uptake and referral action rate."
)
add_page5_layout(doc)

doc.add_page_break()
add_references(doc)

doc.save(OUT)
print(f"Saved {OUT}")
