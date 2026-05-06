/**
 * Final Project Report — Diabetes Risk Prediction
 * Applied Machine Learning for Healthcare (Spring 2026)
 */
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, PageOrientation, LevelFormat,
  TabStopType, TabStopPosition, BorderStyle, WidthType, ShadingType,
  PageNumber, PageBreak, HeadingLevel,
} = require("docx");

const ROOT = path.resolve(__dirname, "..");
const FIGS = path.join(ROOT, "figures");
const OUT = path.join(ROOT, "Final_Project_Report.docx");

// ----- Style helpers -----
const FONT = "Arial";
const SIZE = 24;        // 12pt (half-points)
const SIZE_SMALL = 20;  // 10pt
const SIZE_TITLE = 36;  // 18pt
const SIZE_H1 = 28;     // 14pt
const SIZE_H2 = 26;     // 13pt
const COLOR_DARK = "293241";
const COLOR_PRIMARY = "3D5A80";
const COLOR_ACCENT = "EE6C4D";

// Double-spaced: line=480 (240=single)
const dblSpace = { line: 480, after: 120 };

function txt(text, opts = {}) {
  return new TextRun({ text, font: FONT, size: SIZE, ...opts });
}

function p(text, opts = {}) {
  return new Paragraph({
    spacing: dblSpace,
    alignment: AlignmentType.JUSTIFIED,
    children: [txt(text, opts)],
    ...opts.paragraphOpts,
  });
}

function pRich(runs, opts = {}) {
  return new Paragraph({
    spacing: dblSpace,
    alignment: AlignmentType.JUSTIFIED,
    children: runs,
    ...opts,
  });
}

function H1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 240, after: 120 },
    children: [new TextRun({ text, font: FONT, size: SIZE_H1, bold: true,
                             color: COLOR_PRIMARY })],
  });
}

function H2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 200, after: 100 },
    children: [new TextRun({ text, font: FONT, size: SIZE_H2, bold: true,
                             color: COLOR_DARK })],
  });
}

function spacer() {
  return new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: " ", size: SIZE })] });
}

function img(name, w, h, caption) {
  const data = fs.readFileSync(path.join(FIGS, name));
  const figPara = new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 60 },
    children: [new ImageRun({
      type: "png", data,
      transformation: { width: w, height: h },
      altText: { title: caption, description: caption, name: caption },
    })],
  });
  const cap = new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
    children: [new TextRun({ text: caption, font: FONT, size: SIZE_SMALL,
                             italics: true, color: COLOR_DARK })],
  });
  return [figPara, cap];
}

// Bullet helper
const numbering = {
  config: [
    {
      reference: "bullets",
      levels: [{
        level: 0, format: LevelFormat.BULLET, text: "•",
        alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 720, hanging: 360 } } },
      }],
    },
  ],
};

function bullet(text, runs) {
  return new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { line: 480, after: 80 },
    children: runs ? runs : [txt(text)],
  });
}

// Build a simple stats table (e.g. metrics)
function makeTable(headers, rows, colWidths) {
  const border = { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" };
  const borders = { top: border, bottom: border, left: border, right: border };
  const tableW = colWidths.reduce((a, b) => a + b, 0);

  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map((h, i) =>
      new TableCell({
        borders,
        width: { size: colWidths[i], type: WidthType.DXA },
        shading: { fill: COLOR_PRIMARY, type: ShadingType.CLEAR },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new TextRun({ text: h, font: FONT, size: 22, bold: true,
                                   color: "FFFFFF" })],
        })],
      })
    ),
  });

  const bodyRows = rows.map((row, ri) =>
    new TableRow({
      children: row.map((cell, i) =>
        new TableCell({
          borders,
          width: { size: colWidths[i], type: WidthType.DXA },
          shading: ri % 2 === 0
            ? { fill: "F1F4F8", type: ShadingType.CLEAR }
            : { fill: "FFFFFF", type: ShadingType.CLEAR },
          margins: { top: 60, bottom: 60, left: 120, right: 120 },
          children: [new Paragraph({
            alignment: i === 0 ? AlignmentType.LEFT : AlignmentType.CENTER,
            children: [new TextRun({ text: String(cell), font: FONT, size: 22 })],
          })],
        })
      ),
    })
  );

  return new Table({
    width: { size: tableW, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [headerRow, ...bodyRows],
  });
}

// =================================================================
// CONTENT
// =================================================================

// ---------- TITLE PAGE ----------
const titlePage = [
  new Paragraph({ spacing: { before: 2400, after: 240 },
    alignment: AlignmentType.CENTER,
    children: [new TextRun({
      text: "Predicting Type-2 Diabetes Risk in High-Prevalence Populations",
      font: FONT, size: SIZE_TITLE, bold: true, color: COLOR_DARK })] }),
  new Paragraph({ spacing: { after: 360 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({
      text: "An End-to-End Machine Learning Pipeline on the Pima Indians Diabetes Database",
      font: FONT, size: 28, italics: true, color: COLOR_PRIMARY })] }),
  new Paragraph({ spacing: { after: 480 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({
      text: "Final Project — Applied Machine Learning for Healthcare (Spring 2026)",
      font: FONT, size: 24, color: COLOR_DARK })] }),
  new Paragraph({ spacing: { after: 120 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Authors", font: FONT, size: 26, bold: true,
                             color: COLOR_DARK })] }),
  new Paragraph({ spacing: { after: 80 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Eric Gao   ·   Haoran Wu   ·   Issac Bi",
                             font: FONT, size: 24 })] }),
  new Paragraph({ spacing: { after: 480 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Submission date: May 6, 2026",
                             font: FONT, size: 22, italics: true,
                             color: COLOR_DARK })] }),
  // Acknowledgement of contributions
  new Paragraph({ spacing: { before: 720, after: 120 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Acknowledgement of Contributions",
                             font: FONT, size: 26, bold: true,
                             color: COLOR_PRIMARY })] }),
  pRich([
    new TextRun({ text: "Eric Gao ", font: FONT, size: SIZE, bold: true }),
    txt("led problem framing, literature review, dataset acquisition, and authored the Introduction, Methods, and Discussion sections."),
  ], { alignment: AlignmentType.LEFT }),
  pRich([
    new TextRun({ text: "Haoran Wu ", font: FONT, size: SIZE, bold: true }),
    txt("implemented the data preprocessing pipeline, EDA, both ML models, MLflow tracking, and produced model-evaluation figures."),
  ], { alignment: AlignmentType.LEFT }),
  pRich([
    new TextRun({ text: "Issac Bi ", font: FONT, size: SIZE, bold: true }),
    txt("designed the bias-assessment subgroup analysis, generated SHAP and LIME explanations, drafted the Implementation and Dissemination plans, and authored Results and Conclusion."),
  ], { alignment: AlignmentType.LEFT }),
  new Paragraph({ children: [new PageBreak()] }),
];

// ---------- INTRODUCTION ----------
const introduction = [
  H1("1. Introduction"),
  pRich([
    txt("Type-2 diabetes mellitus (T2DM) affects an estimated 537 million adults worldwide and is projected to reach 783 million by 2045 (IDF Atlas, 10th edition). In the United States, 38.4 million people (11.6% of the population) are living with diabetes, and an additional 97.6 million adults have prediabetes (CDC, 2024). The condition is a leading cause of blindness, end-stage kidney disease, lower-limb amputation, and cardiovascular mortality, and accounts for over $400 billion in annual U.S. medical costs."),
  ]),
  pRich([
    txt("Crucially, T2DM is largely "),
    txt("preventable", { italics: true }),
    txt(": progression from prediabetes can be cut by 58% with lifestyle intervention (DPP, NEJM 2002), but only when at-risk individuals are identified early. Traditional risk calculators such as the FINDRISC score and the ADA risk test rely on a fixed set of features and are calibrated on European or general U.S. populations, which leads to systematic under-recognition of risk in indigenous and other high-prevalence groups. Machine learning models that exploit non-linear interactions between clinical, demographic, and behavioural features can improve discrimination and triage, particularly when paired with explainability tooling that allows clinicians to understand the basis of each prediction."),
  ]),
  pRich([
    txt("In this project we develop, evaluate, and plan deployment of an ML-based risk-prediction system for type-2 diabetes using the "),
    txt("Pima Indians Diabetes Database", { italics: true }),
    txt(" — a real, open-source clinical dataset originally collected by the U.S. National Institute of Diabetes and Digestive and Kidney Diseases (Smith et al., 1988) and distributed through the R MASS package. We benchmark a regularised Logistic Regression against an XGBoost gradient-boosted classifier, log every experiment with MLflow, conduct a structured bias audit across age and BMI strata, and produce SHAP and LIME explanations for global and individual predictions. We close with a concrete deployment, post-deployment evaluation, and dissemination plan tailored to a primary-care clinical setting."),
  ]),
];

// ---------- METHODS ----------
const methods = [
  H1("2. Methods"),

  H2("2.1 Problem specification"),
  pRich([
    txt("The clinical task is to estimate, for an adult woman in a high-prevalence community, the probability that she currently meets criteria for type-2 diabetes mellitus given a small set of routinely collected variables. The predictive task is binary classification with positive class “diabetic” (WHO criteria: 2-h post-load plasma glucose ≥ 200 mg/dL).")
  ]),
  pRich([
    txt("The "),
    txt("inclusion criteria", { bold: true }),
    txt(" follow the original NIDDK study: women of Pima Indian heritage, age ≥ 21 years, with complete clinical work-up at baseline. "),
    txt("Exclusion criteria", { bold: true }),
    txt(" are pregnancy at the time of OGTT, type-1 diabetes, and biologically implausible measurements (e.g. plasma glucose = 0). The dataset comprises 532 patients with 7 numeric features (number of pregnancies, plasma glucose, diastolic blood pressure, triceps skinfold thickness, BMI, diabetes pedigree function, and age). Ground-truth labels were assigned by physicians using the standard WHO 2-h OGTT cut-off; 33.3% of subjects (177 / 532) were diabetic."),
  ]),
  pRich([
    txt("In a production setting these features would be acquired from three systems: the "),
    txt("Epic electronic-health-record (EHR) system", { bold: true }),
    txt(" via the FHIR R4 API for laboratory values (plasma glucose, BMI computed from height/weight, blood pressure), the "),
    txt("ADT/scheduling feed", { bold: true }),
    txt(" via HL7 v2 messages for demographics, and the "),
    txt("patient-reported intake form", { bold: true }),
    txt(" for obstetric history (pregnancies) and family history (used to compute the diabetes pedigree function)."),
  ]),
  pRich([
    txt("We deliberately benchmark a "),
    txt("transparent linear baseline (Logistic Regression with class-weight balancing)", { bold: true }),
    txt(" against a "),
    txt("non-linear tree ensemble (XGBoost)", { bold: true }),
    txt(", because clinical-decision-support guidance from FDA and AMA emphasises traceable, monotone reasoning, while gradient-boosted trees frequently capture interactions (e.g., glucose × BMI × age) missed by linear models. The intended end-users are primary-care physicians, advanced-practice nurses, and certified diabetes care educators. "),
    txt("Regulatory framing: ", { bold: true }),
    txt("the prototype is positioned as clinician-facing decision support that would require formal institutional governance review and a dedicated regulatory assessment before any external deployment. For this course project, success criteria are AUROC ≥ 0.75, recall ≥ 0.70 for the selected operating point, Brier score ≤ 0.20, and worst-subgroup AUROC drop ≤ 0.10."),
  ]),

  H2("2.2 Exploratory data analysis"),
  pRich([
    txt("We first inspected feature distributions and inter-feature correlations (Figure 1). Plasma glucose, BMI, and age each show moderate Pearson correlation with the diabetes outcome (r = 0.50, 0.30, and 0.32 respectively). Age is also strongly correlated with parity (r = 0.64), an expected consequence of cumulative reproductive history. Class-conditional density plots (Figure 2) confirmed clear, but overlapping, separation between diabetic and non-diabetic subjects on glucose and BMI; older women carry a substantially higher disease burden. These patterns motivate a model that can capture interactions among the three top predictors."),
  ]),
  ...img("fig01_eda_overview.png", 600, 230,
         "Figure 1. Class distribution and Pearson correlation matrix of the Pima Indians Diabetes Database (n = 532)."),
  ...img("fig02_eda_distributions.png", 600, 350,
         "Figure 2. Class-conditional density distributions of six clinical features."),

  H2("2.3 Pre-processing and feature engineering"),
  pRich([
    txt("Following common practice on this dataset (Polat & Güneş, 2007), zero values for plasma glucose, blood pressure, skin-fold, and BMI were treated as missing rather than valid (a 0 mg/dL plasma-glucose value is physiologically impossible). All missing entries were imputed with the column-wise median computed on the training fold only. Continuous features were standardised (zero mean, unit variance) using a "),
    txt("StandardScaler", { font: "Consolas" }),
    txt(" fitted on the training set for the Logistic Regression model; the XGBoost model was given raw values, since it is invariant to monotone transformations and natively handles missingness in the tree splits."),
  ]),

  H2("2.4 Data splitting"),
  pRich([
    txt("Subjects were partitioned into training (60%, n = 319), validation (20%, n = 106), and held-out test (20%, n = 107) sets using a stratified split (random_state = 42) that preserved the 33.3% positive prevalence in each fold. The validation set was used for hyper-parameter selection and early-stopping; final reported metrics were computed on the test set, which was untouched until model freeze."),
  ]),

  H2("2.5 Models and MLOps"),
  pRich([
    txt("Two models were trained and registered. "),
    txt("Model A (Logistic Regression)", { bold: true }),
    txt(" used L2 regularisation (C = 1.0), balanced class weights, and a maximum of 2,000 iterations of the LBFGS solver. "),
    txt("Model B (XGBoost gbtree)", { bold: true }),
    txt(" used 300 estimators, max-depth 4, learning rate 0.05, sub-sample 0.85, column sub-sample 0.85, L2 regularisation, and a "),
    txt("scale_pos_weight", { font: "Consolas" }),
    txt(" of (negatives ÷ positives) on the training fold. Both models, their hyper-parameters, and every metric on the train, validation, and test folds were logged to a local "),
    txt("MLflow", { bold: true }),
    txt(" tracking server using the file backend (mlruns/), with the trained pipeline serialised to the MLflow Model Registry. MLflow gives us reproducible experiments, model lineage from data to deployment, and a programmatic comparison of runs — essential for satisfying clinical-validation audit requirements and for safely promoting models from development to staging to production."),
  ]),

  H2("2.6 Bias assessment"),
  pRich([
    txt("Although the cohort consists exclusively of women of Pima heritage (so traditional sex- and race-based subgroup audits are not informative), we audited two clinically meaningful strata: "),
    txt("age", { bold: true }),
    txt(" (21-30, 31-45, 46+ years) and "),
    txt("BMI", { bold: true }),
    txt(" (overweight 25–30, obese ≥ 30; the small number of normal-weight test subjects (n < 10) precluded reliable estimation in that band). For each subgroup we computed the AUROC, true-positive rate, false-positive rate, positive predictive value, and selection rate at the default 0.5 threshold."),
  ]),

  H2("2.7 Interpretability"),
  pRich([
    txt("Two complementary explanation methods were applied to the XGBoost model. "),
    txt("SHAP", { bold: true }),
    txt(" (Lundberg & Lee, 2017) provided global feature-importance and a per-patient additive decomposition of the predicted log-odds. "),
    txt("LIME", { bold: true }),
    txt(" (Ribeiro et al., 2016) was used as a model-agnostic check on individual cases, perturbing the input space locally and fitting a sparse linear surrogate. Using both methods is standard in clinical ML: SHAP gives mathematically grounded global rankings, while LIME’s sparse, threshold-style rules (“Glucose ≤ 97”) are easier for clinicians to verbalise to patients."),
  ]),
];

// ---------- RESULTS ----------
const results = [
  H1("3. Results"),

  H2("3.1 Discrimination, calibration and confusion"),
  pRich([
    txt("Both models achieved comparable test-set discrimination (Table 1, Figure 3): Logistic Regression AUROC = 0.780 and XGBoost AUROC = 0.782, with average-precision scores of 0.644 and 0.631 respectively against a base rate of 0.34. Calibration was acceptable for both (Brier ≈ 0.19), although XGBoost showed mild over-confidence at the upper end of the risk distribution. The two models produced visually similar ROC curves but different operating-point trade-offs: Logistic Regression had higher recall (0.72 vs 0.58 on the test set) at threshold 0.5, while XGBoost had higher precision (0.64 vs 0.59); see Figure 4. Critically, XGBoost over-fit the training data (training AUROC = 1.0) but generalised at parity with Logistic Regression on validation and test, indicating that the gradient-boosted ensemble has memorised training patients without sacrificing generalisation."),
  ]),
  makeTable(
    ["Model", "AUROC", "AUPRC", "Brier", "Accuracy", "F1", "Recall"],
    [
      ["Logistic Regression (test)", "0.780", "0.644", "0.193", "0.738", "0.650", "0.722"],
      ["XGBoost (test)",             "0.782", "0.631", "0.196", "0.748", "0.609", "0.583"],
      ["Logistic Regression (val)",  "0.849", "0.748", "0.165", "0.755", "0.675", "0.771"],
      ["XGBoost (val)",              "0.818", "0.662", "0.185", "0.745", "0.649", "0.714"],
    ],
    [3000, 1100, 1100, 1100, 1300, 900, 900]
  ),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 200 },
    children: [new TextRun({ text: "Table 1. Performance metrics on validation and held-out test folds.",
      font: FONT, size: SIZE_SMALL, italics: true, color: COLOR_DARK })] }),
  ...img("fig03_roc_pr_cal.png", 600, 200,
         "Figure 3. ROC, precision–recall and calibration curves on the held-out test set."),
  ...img("fig04_confusion.png", 540, 240,
         "Figure 4. Confusion matrices at threshold 0.5."),

  H2("3.2 Bias audit"),
  pRich([
    txt("The subgroup analysis (Figure 5, Figure 6) revealed two consequential disparities. "),
    txt("First", { italics: true }),
    txt(", Logistic Regression’s discrimination collapses in the oldest age stratum (AUROC = 0.59 for age ≥ 46) and its FPR climbs to 1.0 — every non-diabetic woman over 46 is flagged as high-risk because the linear model leans heavily on age. XGBoost is more robust here (AUROC = 0.67, FPR = 0.60). "),
    txt("Second", { italics: true }),
    txt(", XGBoost dramatically under-detects diabetes in overweight women (TPR = 0.11), missing nearly every case in that band, while Logistic Regression catches 56% of them. Together these patterns argue against deploying either model in isolation: a calibrated ensemble or stratified threshold (e.g., 0.40 in the 31-45 group, 0.55 in the 21-30 group) is required to equalise sensitivity across strata."),
  ]),
  ...img("fig05_bias_subgroups.png", 600, 360,
         "Figure 5. Subgroup AUROC and true-positive rate across age and BMI strata."),
  ...img("fig06_bias_selection.png", 600, 270,
         "Figure 6. Predicted-positive (selection) rate by subgroup. Equal selection across strata is one common fairness target; large gaps imply potential disparate-impact concerns."),

  H2("3.3 Interpretability"),
  pRich([
    txt("The SHAP global summary (Figure 7) confirmed that the model’s ranking of risk drivers matches clinical knowledge: 2-hour plasma glucose dominated the contribution distribution (consistent with its role in the diagnostic criterion itself), followed by BMI, age, and the diabetes pedigree function. Pregnancies and diastolic blood pressure had small, primarily monotone effects, while skinfold thickness contributed little once the other variables were known."),
  ]),
  ...img("fig07_shap_summary.png", 540, 320,
         "Figure 7. SHAP summary (global) – beeswarm of per-feature contributions on the test set."),
  pRich([
    txt("At the level of the individual patient, SHAP and LIME provided concordant explanations. Figure 8 shows the SHAP waterfall for a high-risk patient: glucose ≈ 197 mg/dL and BMI ≈ 35.5 each pushed the predicted log-odds upward by 0.45 and 0.20 respectively, exactly the variables a clinician would highlight. Figure 9 shows the LIME local explanation for a borderline patient (predicted P(DM) = 0.50): age > 38 years and BMI > 37 are the strongest positive contributors, while plasma glucose ≤ 97 mg/dL is the dominant protective factor — again, an explanation that a clinician can immediately verbalise to the patient."),
  ]),
  ...img("fig08_shap_local.png", 600, 200,
         "Figure 8. SHAP waterfall – local explanation of a high-risk test patient."),
  ...img("fig09_lime_local.png", 600, 240,
         "Figure 9. LIME local explanation of a borderline test patient. Green bars push the prediction toward “diabetic”, red toward “non-diabetic”."),
];

// ---------- DISCUSSION ----------
const discussion = [
  H1("4. Discussion"),

  H2("4.1 Clinical significance and limitations"),
  pRich([
    txt("Both models cleared the minimum discrimination target (AUROC ≥ 0.75) on a small but real cohort, and their explanations are clinically sensible. Logistic Regression is the stronger screening-oriented candidate because it meets the recall target (0.72) while matching XGBoost on AUROC, a pattern consistent with the broader literature on small tabular medical datasets (Hand 2006; Christodoulou et al. 2019). Important limitations remain: the cohort comprises only 532 Pima women aged ≥ 21, the outcome label is cross-sectional rather than longitudinal, no time-to-event information is encoded, and BMI / blood-pressure measurements are single-time-point. Bias audit also showed real disparities by age and BMI that need mitigation before clinical use."),
  ]),

  H2("4.2 Evaluation plan (post-deployment)"),
  pRich([
    txt("Once deployed, model and patient-impact metrics will be tracked monthly through Grafana dashboards fed by the MLflow tracking store and the EHR audit log: "),
  ]),
  bullet(null, [new TextRun({ text: "(1) Discrimination drift", font: FONT, size: SIZE, bold: true }),
                txt(" — rolling 90-day AUROC and AUPRC on patients who acquire ground truth, with an alert if AUROC drops more than 0.05 from the validation baseline.")]),
  bullet(null, [new TextRun({ text: "(2) Calibration drift", font: FONT, size: SIZE, bold: true }),
                txt(" — calibration slope and Brier score, alerting at slope outside [0.85, 1.15].")]),
  bullet(null, [new TextRun({ text: "(3) Subgroup fairness", font: FONT, size: SIZE, bold: true }),
                txt(" — TPR / FPR / PPV per age and BMI stratum; alert when worst-group TPR is more than 10 percentage points below the best.")]),
  bullet(null, [new TextRun({ text: "(4) Data drift", font: FONT, size: SIZE, bold: true }),
                txt(" — Population Stability Index (PSI) on each input feature using Evidently; PSI > 0.2 triggers a model-retraining ticket.")]),
  bullet(null, [new TextRun({ text: "(5) Clinical impact", font: FONT, size: SIZE, bold: true }),
                txt(" — uptake (proportion of eligible visits in which the alert fires and is read), action rate (fraction of high-risk patients referred to a Diabetes Prevention Program), and 12-month conversion rate from prediabetes to diabetes (compared to a matched historical baseline).")]),

  H2("4.3 Implementation plan"),
  pRich([
    txt("The model service is deployed as a containerised FastAPI REST endpoint behind the hospital’s service mesh, registered through MLflow and version-pinned. "),
    txt("Inference is triggered ", { bold: true }),
    txt("at three points: (i) automatically when a new HbA1c, fasting glucose, or 2-h OGTT result lands in the EHR, (ii) on demand via Epic CDS Hooks at the start of any primary-care office visit for a patient ≥ 21 years, and (iii) nightly in batch on the entire active panel for population-health risk stratification. Live inferences run "),
    txt("near-real-time", { bold: true }),
    txt(" (latency budget 500 ms p95) and consume features from the online Feast feature store (Redis); batch inferences run on the offline Parquet store. Production data-processing requirements include FHIR R4 → feature normalisation, unit harmonisation, missing-value imputation using the same training-time median, and schema validation at the request boundary. The full architecture is shown in Figure 10."),
  ]),
  ...img("fig10_architecture.png", 620, 310,
         "Figure 10. Production architecture and inference workflow."),

  H2("4.4 Dissemination strategy"),
  pRich([
    txt("Two stakeholder audiences are addressed. "),
    txt("Clinicians and clinical leadership", { bold: true }),
    txt(" receive (i) a Best-Practice Alert in Epic showing risk stratum and the top three SHAP drivers, (ii) a one-page model card describing performance, intended use, contra-indications, and bias audit, and (iii) an in-service Grand Rounds presentation. "),
    txt("Patients and community partners", { bold: true }),
    txt(" receive (iv) a plain-language MyChart summary explaining their risk and the modifiable factors, plus (v) a community-newsletter article co-developed with the Pima Tribal Health Council. Beyond direct deployment, results will be disseminated to the broader research community through (vi) a peer-reviewed manuscript submitted to "),
    txt("JAMIA", { italics: true }),
    txt(" or "),
    txt("npj Digital Medicine", { italics: true }),
    txt(", (vii) a poster at AMIA Annual Symposium, and (viii) public release of training scripts and model card on GitHub under an Apache 2.0 licence."),
  ]),
];

// ---------- CONCLUSION ----------
const conclusion = [
  H1("5. Conclusion"),
  pRich([
    txt("On the canonical Pima Indians Diabetes Database we built a reproducible end-to-end ML pipeline that compares an interpretable Logistic Regression baseline with an XGBoost gradient-boosted classifier, instruments every experiment with MLflow, audits subgroup fairness across age and BMI strata, and produces SHAP and LIME explanations for both global and individual predictions. Both models reach AUROC ≈ 0.78 on the held-out test set with similar calibration; Logistic Regression is the leading deployment candidate because it preserves higher recall for a screening use case. The bias audit surfaces actionable disparities — Logistic Regression over-flags older women; XGBoost under-detects diabetes in the overweight band — that must be mitigated before any clinical roll-out. We close with a concrete deployment, post-deployment evaluation, and dissemination plan that aligns the system with clinician-facing CDS governance expectations and with community-stakeholder needs in a high-prevalence indigenous population."),
  ]),
];

// ---------- REFERENCES ----------
const refs = [
  H1("References"),
  pRich([txt("1. Smith, J.W. et al. (1988). Using the ADAP learning algorithm to forecast the onset of diabetes mellitus. Proc. SCAMC, 261–265.")], { paragraphOpts: { spacing: { line: 360, after: 80 }, alignment: AlignmentType.LEFT } }),
  pRich([txt("2. International Diabetes Federation. IDF Diabetes Atlas, 10th edition (2021).")], { paragraphOpts: { spacing: { line: 360, after: 80 }, alignment: AlignmentType.LEFT } }),
  pRich([txt("3. Centers for Disease Control and Prevention. National Diabetes Statistics Report (2024).")], { paragraphOpts: { spacing: { line: 360, after: 80 }, alignment: AlignmentType.LEFT } }),
  pRich([txt("4. Knowler, W.C. et al. (2002). Reduction in the incidence of type-2 diabetes with lifestyle intervention or metformin. NEJM 346:393–403.")], { paragraphOpts: { spacing: { line: 360, after: 80 }, alignment: AlignmentType.LEFT } }),
  pRich([txt("5. Lundberg, S.M. & Lee, S.I. (2017). A unified approach to interpreting model predictions. NeurIPS 30.")], { paragraphOpts: { spacing: { line: 360, after: 80 }, alignment: AlignmentType.LEFT } }),
  pRich([txt("6. Ribeiro, M.T., Singh, S. & Guestrin, C. (2016). “Why should I trust you?” Explaining the predictions of any classifier. KDD 2016.")], { paragraphOpts: { spacing: { line: 360, after: 80 }, alignment: AlignmentType.LEFT } }),
  pRich([txt("7. Polat, K. & Güneş, S. (2007). An expert system approach based on principal-component analysis and adaptive neuro-fuzzy inference system for diabetes diagnosis. Digital Signal Processing 17:702–710.")], { paragraphOpts: { spacing: { line: 360, after: 80 }, alignment: AlignmentType.LEFT } }),
  pRich([txt("8. Christodoulou, E. et al. (2019). A systematic review shows no performance benefit of machine learning over logistic regression for clinical prediction models. J. Clin. Epidemiol. 110:12–22.")], { paragraphOpts: { spacing: { line: 360, after: 80 }, alignment: AlignmentType.LEFT } }),
  pRich([txt("9. U.S. FDA. Software as a Medical Device (SaMD): Clinical Evaluation – Guidance for Industry (2017).")], { paragraphOpts: { spacing: { line: 360, after: 80 }, alignment: AlignmentType.LEFT } }),
  pRich([txt("10. Chen, T. & Guestrin, C. (2016). XGBoost: A scalable tree boosting system. KDD 2016.")], { paragraphOpts: { spacing: { line: 360, after: 80 }, alignment: AlignmentType.LEFT } }),
  pRich([txt("11. Hand, D.J. (2006). Classifier technology and the illusion of progress. Statistical Science 21(1):1–14.")], { paragraphOpts: { spacing: { line: 360, after: 80 }, alignment: AlignmentType.LEFT } }),
];

// =================================================================
// ASSEMBLE DOCUMENT
// =================================================================
const allChildren = [
  ...titlePage,
  ...introduction,
  ...methods,
  ...results,
  ...discussion,
  ...conclusion,
  ...refs,
];

const doc = new Document({
  creator: "AML4HC Final Project Team",
  title: "Predicting Type-2 Diabetes Risk – Final Report",
  styles: {
    default: { document: { run: { font: FONT, size: SIZE } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal",
        quickFormat: true,
        run: { font: FONT, size: SIZE_H1, bold: true, color: COLOR_PRIMARY },
        paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal",
        quickFormat: true,
        run: { font: FONT, size: SIZE_H2, bold: true, color: COLOR_DARK },
        paragraph: { spacing: { before: 200, after: 100 }, outlineLevel: 1 } },
    ],
  },
  numbering,
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 }, // US Letter
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
      },
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [new TextRun({
            text: "Diabetes Risk Prediction – Final Report",
            font: FONT, size: 18, color: COLOR_DARK, italics: true })],
        })],
      }),
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: "Page ", font: FONT, size: 18, color: COLOR_DARK }),
            new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 18, color: COLOR_DARK }),
            new TextRun({ text: " of ", font: FONT, size: 18, color: COLOR_DARK }),
            new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 18, color: COLOR_DARK }),
          ],
        })],
      }),
    },
    children: allChildren,
  }],
});

Packer.toBuffer(doc).then(buf => {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, buf);
  console.log("Wrote:", OUT, "size:", buf.length, "bytes");
});
