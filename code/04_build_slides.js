/**
 * Final Project Presentation — Diabetes Risk Prediction
 * 10 slides, 16:9 widescreen.
 *
 * Color palette: Ocean Gradient + Coral accent
 *   PRIMARY  #293241  (deep navy)        — dominant
 *   SUPPORT  #3D5A80  (slate blue)
 *   SOFT     #98C1D9  (mist)
 *   LIGHT    #E0FBFC  (ice)
 *   ACCENT   #EE6C4D  (coral)
 */
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const FIG = path.join(ROOT, "figures");
const OUT = path.join(ROOT, "Final_Project_Presentation.pptx");

const PRIMARY = "293241";
const SUPPORT = "3D5A80";
const SOFT    = "98C1D9";
const LIGHT   = "E0FBFC";
const ACCENT  = "EE6C4D";
const WHITE   = "FFFFFF";
const MUTED   = "525E75";

const FONT_HEAD = "Calibri";
const FONT_BODY = "Calibri";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";  // 13.3" x 7.5"
pres.title = "Predicting Type-2 Diabetes Risk";
pres.author = "AML4HC Final Project Team";

const W = 13.3, H = 7.5;

function bandedSlide(opts = {}) {
  const s = pres.addSlide();
  s.background = { color: WHITE };
  // top accent band
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: W, h: 0.45, fill: { color: PRIMARY }, line: { color: PRIMARY }
  });
  // small coral square in band corner
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 0.45, h: 0.45, fill: { color: ACCENT }, line: { color: ACCENT }
  });
  // bottom slim footer band
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: H - 0.32, w: W, h: 0.32, fill: { color: LIGHT }, line: { color: LIGHT }
  });
  if (opts.pageNum !== undefined) {
    s.addText(`AML4HC · Diabetes Risk Prediction · Spring 2026   |   ${opts.pageNum}/10`, {
      x: 0.4, y: H - 0.30, w: W - 0.8, h: 0.28,
      align: "right", fontSize: 9, color: MUTED, fontFace: FONT_BODY,
      margin: 0,
    });
  }
  return s;
}

function slideTitle(s, text) {
  // tiny accent block to the left of the title (visual motif)
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.5, y: 0.62, w: 0.07, h: 0.65, fill: { color: ACCENT }, line: { color: ACCENT }
  });
  s.addText(text, {
    x: 0.72, y: 0.6, w: W - 1.2, h: 0.7,
    fontSize: 28, bold: true, color: PRIMARY, fontFace: FONT_HEAD, margin: 0,
  });
}

// ============================================================
// SLIDE 1 – TITLE
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: PRIMARY };
  // accent strip on right
  s.addShape(pres.shapes.RECTANGLE, {
    x: W - 0.55, y: 0, w: 0.55, h: H,
    fill: { color: ACCENT }, line: { color: ACCENT }
  });
  // soft band
  s.addShape(pres.shapes.RECTANGLE, {
    x: W - 1.15, y: 0, w: 0.15, h: H,
    fill: { color: SUPPORT }, line: { color: SUPPORT }
  });

  // Eyebrow text
  s.addText("APPLIED MACHINE LEARNING FOR HEALTHCARE  ·  SPRING 2026", {
    x: 0.8, y: 1.0, w: 11.0, h: 0.4,
    fontSize: 14, color: SOFT, fontFace: FONT_BODY, charSpacing: 6, margin: 0,
  });
  s.addText("Predicting Type-2 Diabetes Risk", {
    x: 0.8, y: 1.6, w: 11.0, h: 1.4,
    fontSize: 56, bold: true, color: WHITE, fontFace: FONT_HEAD, margin: 0,
  });
  s.addText("An end-to-end ML pipeline on the Pima Indians Diabetes Database", {
    x: 0.8, y: 3.1, w: 11.0, h: 0.8,
    fontSize: 22, italic: true, color: LIGHT, fontFace: FONT_BODY, margin: 0,
  });

  // Authors block
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.8, y: 5.0, w: 4.5, h: 0.04, fill: { color: ACCENT }, line: { color: ACCENT }
  });
  s.addText("Final Group Project", {
    x: 0.8, y: 5.1, w: 8, h: 0.4, fontSize: 14, color: SOFT, fontFace: FONT_BODY,
    bold: true, charSpacing: 4, margin: 0,
  });
  s.addText("Eric Gao   ·   Haoran Wu   ·   Issac Bi", {
    x: 0.8, y: 5.5, w: 11, h: 0.5, fontSize: 18, color: WHITE, fontFace: FONT_BODY, margin: 0,
  });
  s.addText("May 6, 2026", {
    x: 0.8, y: 6.0, w: 8, h: 0.4, fontSize: 14, italic: true, color: SOFT,
    fontFace: FONT_BODY, margin: 0,
  });
}

// ============================================================
// SLIDE 2 – Problem Specification
// ============================================================
{
  const s = bandedSlide({ pageNum: 2 });
  slideTitle(s, "Problem  ·  Why diabetes prediction matters");

  // Left – Big stat callouts
  const stats = [
    { num: "537M", label: "adults with diabetes\n(IDF 2021)" },
    { num: "33%", label: "Pima women in\nour cohort are diabetic" },
    { num: "58%", label: "DPP risk reduction\nwith early lifestyle Rx" },
  ];
  stats.forEach((stat, i) => {
    const x = 0.6, y = 1.7 + i * 1.65;
    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 4.4, h: 1.45,
      fill: { color: LIGHT }, line: { color: LIGHT },
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 0.10, h: 1.45,
      fill: { color: ACCENT }, line: { color: ACCENT },
    });
    s.addText(stat.num, {
      x: x + 0.20, y: y + 0.05, w: 1.7, h: 1.35,
      fontSize: 40, bold: true, color: PRIMARY, fontFace: FONT_HEAD, valign: "middle", margin: 0,
    });
    s.addText(stat.label, {
      x: x + 1.95, y: y + 0.10, w: 2.3, h: 1.25,
      fontSize: 13, color: PRIMARY, fontFace: FONT_BODY, valign: "middle", margin: 0,
    });
  });

  // Right – task description card
  s.addShape(pres.shapes.RECTANGLE, {
    x: 5.4, y: 1.7, w: 7.3, h: 4.6,
    fill: { color: PRIMARY }, line: { color: PRIMARY }
  });
  s.addText("Clinical task", {
    x: 5.65, y: 1.85, w: 7, h: 0.45,
    fontSize: 14, color: SOFT, fontFace: FONT_HEAD, charSpacing: 4, bold: true, margin: 0,
  });
  s.addText("Estimate P(Type-2 diabetes) from 7 routine clinical features collected at a primary-care visit, so PCPs can refer at-risk patients to the Diabetes Prevention Program.", {
    x: 5.65, y: 2.30, w: 7, h: 1.40,
    fontSize: 17, color: WHITE, fontFace: FONT_BODY, margin: 0,
  });

  s.addText([
    { text: "Cohort  ·  ", options: { bold: true, color: ACCENT, fontSize: 13 } },
    { text: "532 women, ≥21 yr (Pima Indian heritage)\n", options: { color: WHITE, fontSize: 13 } },
    { text: "Features  ·  ", options: { bold: true, color: ACCENT, fontSize: 13 } },
    { text: "pregnancies, plasma glucose (2-h OGTT), BP, skinfold, BMI, pedigree, age\n", options: { color: WHITE, fontSize: 13 } },
    { text: "Source systems  ·  ", options: { bold: true, color: ACCENT, fontSize: 13 } },
    { text: "Epic EHR (FHIR R4) · ADT/HL7 v2 · Patient intake form\n", options: { color: WHITE, fontSize: 13 } },
    { text: "Models  ·  ", options: { bold: true, color: ACCENT, fontSize: 13 } },
    { text: "Logistic Regression (transparent baseline) + XGBoost (non-linear)\n", options: { color: WHITE, fontSize: 13 } },
    { text: "Regulatory  ·  ", options: { bold: true, color: ACCENT, fontSize: 13 } },
    { text: "Clinician-facing CDS prototype; formal governance + regulatory review required before deployment\n", options: { color: WHITE, fontSize: 13 } },
    { text: "Success metrics  ·  ", options: { bold: true, color: ACCENT, fontSize: 13 } },
    { text: "AUROC ≥ 0.75 · recall ≥ 0.70 · Brier ≤ 0.20 · subgroup AUROC drop ≤ 0.10\n", options: { color: WHITE, fontSize: 13 } },
    { text: "End-users  ·  ", options: { bold: true, color: ACCENT, fontSize: 13 } },
    { text: "PCPs · advanced-practice nurses · diabetes care educators", options: { color: WHITE, fontSize: 13 } },
  ], {
    x: 5.65, y: 3.85, w: 7.0, h: 2.4,
    fontFace: FONT_BODY, valign: "top", margin: 0,
    paraSpaceAfter: 4,
  });
}

// ============================================================
// SLIDE 3 – EDA / Data overview
// ============================================================
{
  const s = bandedSlide({ pageNum: 3 });
  slideTitle(s, "Data  ·  Pima Indians Diabetes Database (n = 532)");

  // Left – key insights as cards
  const cards = [
    { hd: "Real, open-source", body: "NIDDK cohort (Smith et al., 1988) via the R MASS package — 7 numeric features + binary diabetes label." },
    { hd: "Imbalanced (~33% +)", body: "Mitigated with class-weight balancing (LR) and scale_pos_weight (XGB). 60/20/20 stratified split." },
    { hd: "Glucose dominates", body: "Glucose (r = 0.50), BMI (0.30), Age (0.32) lead correlations; class densities overlap." },
    { hd: "Clinical missingness", body: "Zeros in glu/bp/skin/bmi treated as missing → median-imputed on training fold only." },
  ];
  cards.forEach((c, i) => {
    const x = 0.55 + (i % 2) * 3.0;
    const y = 1.70 + Math.floor(i / 2) * 2.05;
    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 2.85, h: 1.85,
      fill: { color: WHITE }, line: { color: SOFT, width: 1 },
      shadow: { type: "outer", color: "BBBBBB", blur: 4, offset: 1, angle: 90, opacity: 0.20 },
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 2.85, h: 0.10,
      fill: { color: ACCENT }, line: { color: ACCENT },
    });
    s.addText(c.hd, {
      x: x + 0.18, y: y + 0.18, w: 2.65, h: 0.45,
      fontSize: 14, bold: true, color: PRIMARY, fontFace: FONT_HEAD, margin: 0,
    });
    s.addText(c.body, {
      x: x + 0.18, y: y + 0.60, w: 2.65, h: 1.15,
      fontSize: 11, color: PRIMARY, fontFace: FONT_BODY, margin: 0,
    });
  });

  // Right – fig01 EDA overview
  s.addImage({
    path: path.join(FIG, "fig01_eda_overview.png"),
    x: 6.7, y: 1.65, w: 6.2, h: 2.4,
  });
  s.addText("Class balance + correlation matrix", {
    x: 6.7, y: 4.05, w: 6.2, h: 0.3,
    fontSize: 10, italic: true, color: MUTED, fontFace: FONT_BODY, align: "center", margin: 0,
  });

  s.addImage({
    path: path.join(FIG, "fig02_eda_distributions.png"),
    x: 6.7, y: 4.4, w: 6.2, h: 2.5,
  });
  s.addText("Class-conditional feature densities", {
    x: 6.7, y: 6.9, w: 6.2, h: 0.3,
    fontSize: 10, italic: true, color: MUTED, fontFace: FONT_BODY, align: "center", margin: 0,
  });
}

// ============================================================
// SLIDE 4 – Model development & MLOps
// ============================================================
{
  const s = bandedSlide({ pageNum: 4 });
  slideTitle(s, "Model development  ·  Two architectures, fully tracked");

  // Two model cards side-by-side
  const left = { hd: "Logistic Regression",
                 sub: "Transparent linear baseline",
                 details: [
                   "L2 (C = 1.0), balanced class weights",
                   "StandardScaler + median imputer",
                   "LBFGS solver, 2,000 iter cap",
                   "Coefficients ↔ clinical odds ratios",
                 ],
                 color: SUPPORT };
  const right = { hd: "XGBoost (gbtree)",
                  sub: "Non-linear ensemble",
                  details: [
                    "300 trees, depth 4, lr 0.05",
                    "Subsample 0.85 / colsample 0.85",
                    "scale_pos_weight = neg/pos",
                    "Captures glucose × BMI × age",
                  ],
                  color: ACCENT };
  [left, right].forEach((m, i) => {
    const x = 0.55 + i * 4.6;
    s.addShape(pres.shapes.RECTANGLE, {
      x, y: 1.65, w: 4.4, h: 4.6,
      fill: { color: WHITE }, line: { color: SOFT, width: 1 },
      shadow: { type: "outer", color: "BBBBBB", blur: 4, offset: 1, angle: 90, opacity: 0.20 },
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x, y: 1.65, w: 4.4, h: 0.7,
      fill: { color: m.color }, line: { color: m.color },
    });
    s.addText(m.hd, {
      x: x + 0.2, y: 1.75, w: 4.0, h: 0.5,
      fontSize: 18, bold: true, color: WHITE, fontFace: FONT_HEAD, margin: 0,
    });
    s.addText(m.sub, {
      x: x + 0.2, y: 2.42, w: 4.0, h: 0.35,
      fontSize: 12, italic: true, color: MUTED, fontFace: FONT_BODY, margin: 0,
    });
    const items = m.details.map((d, ix) => ({
      text: d, options: { bullet: true, color: PRIMARY, fontSize: 13,
                          breakLine: ix < m.details.length - 1, paraSpaceAfter: 6 },
    }));
    s.addText(items, {
      x: x + 0.2, y: 2.85, w: 4.0, h: 3.2,
      fontFace: FONT_BODY, valign: "top", margin: 0,
    });
  });

  // Right – MLflow callout
  s.addShape(pres.shapes.RECTANGLE, {
    x: 9.85, y: 1.65, w: 3.0, h: 4.6,
    fill: { color: PRIMARY }, line: { color: PRIMARY }
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 9.85, y: 1.65, w: 3.0, h: 0.10,
    fill: { color: ACCENT }, line: { color: ACCENT }
  });
  s.addText("MLflow", {
    x: 10.05, y: 1.85, w: 2.6, h: 0.5,
    fontSize: 18, bold: true, color: WHITE, fontFace: FONT_HEAD, margin: 0,
  });
  s.addText("Experiment tracking + model registry", {
    x: 10.05, y: 2.30, w: 2.6, h: 0.5,
    fontSize: 11, italic: true, color: SOFT, fontFace: FONT_BODY, margin: 0,
  });
  s.addText([
    { text: "Logged for every run:", options: { bold: true, color: ACCENT, fontSize: 12, breakLine: true, paraSpaceAfter: 4 } },
    { text: "Hyper-parameters", options: { bullet: true, color: WHITE, fontSize: 12, breakLine: true, paraSpaceAfter: 2 } },
    { text: "Train / val / test metrics", options: { bullet: true, color: WHITE, fontSize: 12, breakLine: true, paraSpaceAfter: 2 } },
    { text: "Pickled pipeline + features", options: { bullet: true, color: WHITE, fontSize: 12, breakLine: true, paraSpaceAfter: 2 } },
    { text: "Git SHA + dataset hash", options: { bullet: true, color: WHITE, fontSize: 12, breakLine: true, paraSpaceAfter: 8 } },
    { text: "Why MLOps matters:", options: { bold: true, color: ACCENT, fontSize: 12, breakLine: true, paraSpaceAfter: 4 } },
    { text: "reproducibility, audit trail, safe staged promotion to prod.", options: { color: WHITE, fontSize: 11 } },
  ], {
    x: 10.05, y: 2.95, w: 2.6, h: 3.2,
    fontFace: FONT_BODY, valign: "top", margin: 0,
  });

  // Footer caption
  s.addText("60 / 20 / 20 stratified split (random_state = 42, prevalence preserved)", {
    x: 0.55, y: 6.5, w: W - 1.1, h: 0.4,
    fontSize: 12, italic: true, color: MUTED, fontFace: FONT_BODY,
    align: "center", margin: 0,
  });
}

// ============================================================
// SLIDE 5 – Performance
// ============================================================
{
  const s = bandedSlide({ pageNum: 5 });
  slideTitle(s, "Performance  ·  Comparable on test, but different trade-offs");

  // Headline metrics – two big cards
  const headline = [
    { hd: "Logistic Regression", auc: "0.780", auprc: "0.644", recall: "0.722", brier: "0.193", color: SUPPORT },
    { hd: "XGBoost",             auc: "0.782", auprc: "0.631", recall: "0.583", brier: "0.196", color: ACCENT },
  ];
  headline.forEach((m, i) => {
    const x = 0.55 + i * 3.05;
    s.addShape(pres.shapes.RECTANGLE, {
      x, y: 1.6, w: 2.85, h: 1.7,
      fill: { color: m.color }, line: { color: m.color },
    });
    s.addText(m.hd, {
      x: x + 0.15, y: 1.65, w: 2.6, h: 0.45,
      fontSize: 13, bold: true, color: WHITE, fontFace: FONT_HEAD, margin: 0,
    });
    s.addText("test AUROC", {
      x: x + 0.15, y: 2.05, w: 2.6, h: 0.3,
      fontSize: 10, color: LIGHT, fontFace: FONT_BODY, charSpacing: 3, margin: 0,
    });
    s.addText(m.auc, {
      x: x + 0.15, y: 2.25, w: 2.6, h: 0.85,
      fontSize: 38, bold: true, color: WHITE, fontFace: FONT_HEAD, margin: 0,
    });
    s.addText(`AUPRC ${m.auprc}  ·  Recall ${m.recall}  ·  Brier ${m.brier}`, {
      x: x + 0.15, y: 3.10, w: 2.6, h: 0.20,
      fontSize: 9, color: LIGHT, fontFace: FONT_BODY, margin: 0,
    });
  });

  // ROC / PR / Calibration figure
  s.addImage({
    path: path.join(FIG, "fig03_roc_pr_cal.png"),
    x: 6.7, y: 1.55, w: 6.4, h: 2.05,
  });

  // Confusion matrices
  s.addImage({
    path: path.join(FIG, "fig04_confusion.png"),
    x: 6.7, y: 3.7, w: 6.4, h: 2.7,
  });

  // Insight box
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.55, y: 3.6, w: 5.9, h: 2.85,
    fill: { color: LIGHT }, line: { color: LIGHT },
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.55, y: 3.6, w: 0.10, h: 2.85,
    fill: { color: ACCENT }, line: { color: ACCENT },
  });
  s.addText("Key takeaways", {
    x: 0.85, y: 3.7, w: 5.5, h: 0.4,
    fontSize: 14, bold: true, color: PRIMARY, fontFace: FONT_HEAD, margin: 0,
  });
  s.addText([
    { text: "Equivalent AUROC on the held-out test fold (0.780 vs 0.782).", options: { bullet: true, color: PRIMARY, fontSize: 12, breakLine: true, paraSpaceAfter: 4 } },
    { text: "LR has higher recall (0.72 vs 0.58); XGB has higher precision (0.64 vs 0.59).", options: { bullet: true, color: PRIMARY, fontSize: 12, breakLine: true, paraSpaceAfter: 4 } },
    { text: "XGB over-fits training (AUROC = 1.0) but generalises at parity with LR.", options: { bullet: true, color: PRIMARY, fontSize: 12, breakLine: true, paraSpaceAfter: 4 } },
    { text: "Both well-calibrated up to ~0.6; XGB drifts slightly above 0.7.", options: { bullet: true, color: PRIMARY, fontSize: 12 } },
  ], {
    x: 0.85, y: 4.10, w: 5.5, h: 2.3,
    fontFace: FONT_BODY, valign: "top", margin: 0,
  });

  s.addText("Test set: n = 107  ·  prevalence 33%  ·  threshold = 0.5", {
    x: 0.55, y: 6.6, w: W - 1.1, h: 0.3,
    fontSize: 11, italic: true, color: MUTED, fontFace: FONT_BODY,
    align: "center", margin: 0,
  });
}

// ============================================================
// SLIDE 6 – Bias Assessment
// ============================================================
{
  const s = bandedSlide({ pageNum: 6 });
  slideTitle(s, "Bias assessment  ·  Performance varies across age & BMI strata");

  s.addImage({
    path: path.join(FIG, "fig05_bias_subgroups.png"),
    x: 0.4, y: 1.6, w: 8.0, h: 5.0,
  });

  // Right – findings card
  s.addShape(pres.shapes.RECTANGLE, {
    x: 8.6, y: 1.6, w: 4.3, h: 5.0,
    fill: { color: WHITE }, line: { color: SOFT, width: 1 },
    shadow: { type: "outer", color: "BBBBBB", blur: 4, offset: 1, angle: 90, opacity: 0.18 },
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 8.6, y: 1.6, w: 4.3, h: 0.55,
    fill: { color: ACCENT }, line: { color: ACCENT },
  });
  s.addText("Findings", {
    x: 8.78, y: 1.65, w: 4.0, h: 0.50,
    fontSize: 16, bold: true, color: WHITE, fontFace: FONT_HEAD, margin: 0,
  });

  s.addText([
    { text: "Age 46+:  LogReg AUROC drops to 0.59  →  ", options: { color: PRIMARY, fontSize: 13, bold: true } },
    { text: "FPR climbs to 1.0 (every non-DM woman flagged).", options: { color: PRIMARY, fontSize: 13, breakLine: true, paraSpaceAfter: 8 } },
    { text: "Overweight (BMI 25–30):  XGB TPR = 0.11", options: { color: PRIMARY, fontSize: 13, bold: true, breakLine: true, paraSpaceAfter: 4 } },
    { text: "→ XGB misses ~89% of DM cases in this stratum.", options: { color: PRIMARY, fontSize: 12, breakLine: true, paraSpaceAfter: 8 } },
    { text: "Cohort itself is biased:", options: { color: ACCENT, fontSize: 13, bold: true, breakLine: true, paraSpaceAfter: 4 } },
    { text: "All 532 patients are Pima Indian women ≥ 21 yr; sex / race fairness must be re-audited before broader deployment.", options: { color: PRIMARY, fontSize: 12, breakLine: true, paraSpaceAfter: 8 } },
    { text: "Mitigation:", options: { color: ACCENT, fontSize: 13, bold: true, breakLine: true, paraSpaceAfter: 4 } },
    { text: "stratified thresholds, per-group recalibration, monthly subgroup audit in production.", options: { color: PRIMARY, fontSize: 12 } },
  ], {
    x: 8.80, y: 2.30, w: 4.00, h: 4.30,
    fontFace: FONT_BODY, valign: "top", margin: 0,
  });

  s.addText("Subgroup performance on the test fold (n = 107)", {
    x: 0.55, y: 6.7, w: W - 1.1, h: 0.3,
    fontSize: 11, italic: true, color: MUTED, fontFace: FONT_BODY,
    align: "center", margin: 0,
  });
}

// ============================================================
// SLIDE 7 – Interpretability
// ============================================================
{
  const s = bandedSlide({ pageNum: 7 });
  slideTitle(s, "Interpretability  ·  SHAP (global) + LIME (local)");

  // Top-left: SHAP global
  s.addText("SHAP – global feature importance", {
    x: 0.55, y: 1.6, w: 6.3, h: 0.4,
    fontSize: 14, bold: true, color: PRIMARY, fontFace: FONT_HEAD, margin: 0,
  });
  s.addImage({
    path: path.join(FIG, "fig07_shap_summary.png"),
    x: 0.5, y: 2.0, w: 6.4, h: 3.7,
  });

  // Top-right: LIME local
  s.addText("LIME – local, threshold rules (borderline pt #56)", {
    x: 6.95, y: 1.6, w: 6.3, h: 0.4,
    fontSize: 14, bold: true, color: PRIMARY, fontFace: FONT_HEAD, margin: 0,
  });
  s.addImage({
    path: path.join(FIG, "fig09_lime_local.png"),
    x: 6.9, y: 2.0, w: 6.3, h: 3.0,
  });

  // Insight strip at bottom
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.55, y: 5.85, w: W - 1.1, h: 1.05,
    fill: { color: LIGHT }, line: { color: LIGHT },
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.55, y: 5.85, w: 0.10, h: 1.05,
    fill: { color: ACCENT }, line: { color: ACCENT },
  });
  s.addText([
    { text: "Glucose, BMI, and age dominate predictions ", options: { bold: true, fontSize: 13, color: PRIMARY } },
    { text: "— matching clinical knowledge and the 2-h OGTT diagnostic criterion. SHAP gives mathematically sound global rankings; LIME’s threshold-style rules are easy for clinicians to verbalise to patients (“glucose ≤ 97 → protective”).",
      options: { fontSize: 13, color: PRIMARY } },
  ], {
    x: 0.85, y: 5.95, w: W - 1.4, h: 0.95,
    fontFace: FONT_BODY, valign: "middle", margin: 0,
  });
}

// ============================================================
// SLIDE 8 – Implementation plan
// ============================================================
{
  const s = bandedSlide({ pageNum: 8 });
  slideTitle(s, "Implementation  ·  Production architecture");

  s.addImage({
    path: path.join(FIG, "fig10_architecture.png"),
    x: 0.4, y: 1.55, w: 8.4, h: 5.0,
  });

  // Right – numbered key facts
  s.addShape(pres.shapes.RECTANGLE, {
    x: 9.0, y: 1.55, w: 3.95, h: 5.0,
    fill: { color: PRIMARY }, line: { color: PRIMARY },
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 9.0, y: 1.55, w: 0.10, h: 5.0,
    fill: { color: ACCENT }, line: { color: ACCENT },
  });
  s.addText("Deployment specs", {
    x: 9.20, y: 1.65, w: 3.7, h: 0.5,
    fontSize: 14, bold: true, color: WHITE, fontFace: FONT_HEAD, charSpacing: 3, margin: 0,
  });

  const specs = [
    { hd: "WHEN",   body: "On-demand (Epic CDS Hooks at PCP visit) + on new HbA1c / glucose lab + nightly batch panel review." },
    { hd: "DATA",   body: "Near-real-time (≤ 500 ms p95) for live; batch on Parquet for population-health stratification." },
    { hd: "ETL",    body: "FHIR R4 → Feast feature store; unit harmonisation, schema validation, training-time median imputer." },
    { hd: "STACK",  body: "FastAPI · MLflow registry · Redis online store · Airflow + dbt · Evidently for drift · Grafana." },
  ];
  specs.forEach((it, i) => {
    const y = 2.30 + i * 0.95;
    s.addText(it.hd, {
      x: 9.20, y, w: 1.0, h: 0.32,
      fontSize: 11, bold: true, color: ACCENT, fontFace: FONT_HEAD, charSpacing: 4, margin: 0,
    });
    s.addText(it.body, {
      x: 9.20, y: y + 0.30, w: 3.6, h: 0.65,
      fontSize: 10.5, color: WHITE, fontFace: FONT_BODY, margin: 0,
    });
  });
}

// ============================================================
// SLIDE 9 – Evaluation + Dissemination
// ============================================================
{
  const s = bandedSlide({ pageNum: 9 });
  slideTitle(s, "Post-deploy evaluation  +  Dissemination");

  // Left card: Evaluation plan (4 metrics)
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.55, y: 1.6, w: 6.0, h: 5.2,
    fill: { color: WHITE }, line: { color: SOFT, width: 1 },
    shadow: { type: "outer", color: "BBBBBB", blur: 4, offset: 1, angle: 90, opacity: 0.18 },
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.55, y: 1.6, w: 6.0, h: 0.55,
    fill: { color: SUPPORT }, line: { color: SUPPORT },
  });
  s.addText("Post-deployment evaluation – 5 monitored metrics", {
    x: 0.75, y: 1.66, w: 5.6, h: 0.45,
    fontSize: 14, bold: true, color: WHITE, fontFace: FONT_HEAD, margin: 0,
  });
  const evals = [
    { hd: "Discrimination drift", body: "rolling 90-day AUROC / AUPRC; alert if drop > 0.05 vs baseline" },
    { hd: "Calibration drift", body: "calibration slope; alert outside [0.85, 1.15]" },
    { hd: "Subgroup fairness", body: "TPR / FPR / PPV per age & BMI; alert if worst-best gap > 10 pp" },
    { hd: "Data drift (PSI)", body: "Evidently PSI per feature; PSI > 0.20 → retrain ticket" },
    { hd: "Clinical impact", body: "uptake · DPP referral rate · 12-mo prediabetes → DM conversion vs historical baseline" },
  ];
  evals.forEach((e, i) => {
    const y = 2.30 + i * 0.92;
    s.addShape(pres.shapes.OVAL, {
      x: 0.75, y: y + 0.05, w: 0.40, h: 0.40,
      fill: { color: ACCENT }, line: { color: ACCENT },
    });
    s.addText(String(i + 1), {
      x: 0.75, y: y + 0.05, w: 0.40, h: 0.40,
      fontSize: 14, bold: true, color: WHITE, fontFace: FONT_HEAD,
      align: "center", valign: "middle", margin: 0,
    });
    s.addText(e.hd, {
      x: 1.30, y, w: 5.0, h: 0.34,
      fontSize: 13, bold: true, color: PRIMARY, fontFace: FONT_HEAD, margin: 0,
    });
    s.addText(e.body, {
      x: 1.30, y: y + 0.32, w: 5.1, h: 0.55,
      fontSize: 11, color: PRIMARY, fontFace: FONT_BODY, margin: 0,
    });
  });

  // Right card: Dissemination
  s.addShape(pres.shapes.RECTANGLE, {
    x: 6.75, y: 1.6, w: 6.15, h: 5.2,
    fill: { color: WHITE }, line: { color: SOFT, width: 1 },
    shadow: { type: "outer", color: "BBBBBB", blur: 4, offset: 1, angle: 90, opacity: 0.18 },
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 6.75, y: 1.6, w: 6.15, h: 0.55,
    fill: { color: ACCENT }, line: { color: ACCENT },
  });
  s.addText("Dissemination – two audiences, multiple channels", {
    x: 6.95, y: 1.66, w: 5.7, h: 0.45,
    fontSize: 14, bold: true, color: WHITE, fontFace: FONT_HEAD, margin: 0,
  });

  // Audience 1 - Clinical
  s.addText("CLINICIANS  ·  Health system", {
    x: 6.95, y: 2.30, w: 5.8, h: 0.30,
    fontSize: 11, bold: true, color: ACCENT, fontFace: FONT_HEAD, charSpacing: 3, margin: 0,
  });
  s.addText([
    { text: "Epic Best-Practice Alert (top-3 SHAP drivers)", options: { bullet: true, color: PRIMARY, fontSize: 12, breakLine: true, paraSpaceAfter: 2 } },
    { text: "1-page model card + intended-use statement", options: { bullet: true, color: PRIMARY, fontSize: 12, breakLine: true, paraSpaceAfter: 2 } },
    { text: "Grand Rounds + departmental in-service training", options: { bullet: true, color: PRIMARY, fontSize: 12 } },
  ], {
    x: 7.15, y: 2.60, w: 5.6, h: 1.4,
    fontFace: FONT_BODY, valign: "top", margin: 0,
  });

  // Audience 2 - Patients/Community
  s.addText("PATIENTS  ·  Community partners", {
    x: 6.95, y: 4.10, w: 5.8, h: 0.30,
    fontSize: 11, bold: true, color: ACCENT, fontFace: FONT_HEAD, charSpacing: 3, margin: 0,
  });
  s.addText([
    { text: "Plain-language MyChart risk summary", options: { bullet: true, color: PRIMARY, fontSize: 12, breakLine: true, paraSpaceAfter: 2 } },
    { text: "Co-developed Pima Tribal Health Council newsletter", options: { bullet: true, color: PRIMARY, fontSize: 12 } },
  ], {
    x: 7.15, y: 4.40, w: 5.6, h: 1.0,
    fontFace: FONT_BODY, valign: "top", margin: 0,
  });

  // Research
  s.addText("RESEARCH  ·  Open science", {
    x: 6.95, y: 5.45, w: 5.8, h: 0.30,
    fontSize: 11, bold: true, color: ACCENT, fontFace: FONT_HEAD, charSpacing: 3, margin: 0,
  });
  s.addText([
    { text: "JAMIA / npj Digital Medicine manuscript", options: { bullet: true, color: PRIMARY, fontSize: 12, breakLine: true, paraSpaceAfter: 2 } },
    { text: "AMIA Annual Symposium poster + Apache-2.0 GitHub release", options: { bullet: true, color: PRIMARY, fontSize: 12 } },
  ], {
    x: 7.15, y: 5.75, w: 5.6, h: 1.0,
    fontFace: FONT_BODY, valign: "top", margin: 0,
  });
}

// ============================================================
// SLIDE 10 – Acknowledgements + Thank you
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: PRIMARY };
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 0.55, h: H, fill: { color: ACCENT }, line: { color: ACCENT }
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.55, y: 0, w: 0.15, h: H, fill: { color: SUPPORT }, line: { color: SUPPORT }
  });

  s.addText("ACKNOWLEDGEMENTS", {
    x: 1.0, y: 0.7, w: 11.5, h: 0.5,
    fontSize: 14, color: SOFT, fontFace: FONT_HEAD, charSpacing: 6, margin: 0,
  });
  s.addText("Group contributions", {
    x: 1.0, y: 1.1, w: 11.5, h: 1.0,
    fontSize: 38, bold: true, color: WHITE, fontFace: FONT_HEAD, margin: 0,
  });

  const contribs = [
    { name: "Eric Gao",
      role: "Problem framing, literature review, dataset acquisition, Introduction / Methods / Discussion." },
    { name: "Haoran Wu",
      role: "Preprocessing pipeline, EDA, both ML models, MLflow tracking, model-evaluation figures." },
    { name: "Issac Bi",
      role: "Bias audit, SHAP & LIME explanations, Implementation & Dissemination plans, Results / Conclusion." },
  ];
  contribs.forEach((c, i) => {
    const y = 2.5 + i * 1.15;
    s.addShape(pres.shapes.RECTANGLE, {
      x: 1.0, y, w: 0.15, h: 0.85, fill: { color: ACCENT }, line: { color: ACCENT },
    });
    s.addText(c.name, {
      x: 1.30, y, w: 11, h: 0.40,
      fontSize: 18, bold: true, color: WHITE, fontFace: FONT_HEAD, margin: 0,
    });
    s.addText(c.role, {
      x: 1.30, y: y + 0.40, w: 11, h: 0.50,
      fontSize: 14, color: SOFT, fontFace: FONT_BODY, margin: 0,
    });
  });

  s.addShape(pres.shapes.RECTANGLE, {
    x: 1.0, y: 6.4, w: 4.0, h: 0.04, fill: { color: ACCENT }, line: { color: ACCENT }
  });
  s.addText("Thank you  ·  Questions welcome", {
    x: 1.0, y: 6.5, w: 11, h: 0.6,
    fontSize: 22, italic: true, color: WHITE, fontFace: FONT_BODY, margin: 0,
  });
  s.addText("Code + MLflow runs + model card  available on request", {
    x: 1.0, y: 7.0, w: 11, h: 0.4,
    fontSize: 12, color: SOFT, fontFace: FONT_BODY, margin: 0,
  });
}

// ============================================================
pres.writeFile({ fileName: OUT }).then(() => {
  console.log("Wrote:", OUT);
});
