// ============================================================
// OFFLINE ANTENATAL RISK CALCULATION ENGINE
// No internet required — all logic runs locally on device
// ============================================================

export function calculateRisk(formData) {
  const results = [];

  // ---- 1. PREECLAMPSIA ----
  results.push(assessPreeclampsia(formData));

  // ---- 2. GESTATIONAL DIABETES ----
  results.push(assessGestationalDiabetes(formData));

  // ---- 3. ANAEMIA ----
  results.push(assessAnaemia(formData));

  // ---- 4. PLACENTA PRAEVIA / ANTEPARTUM HAEMORRHAGE ----
  results.push(assessAntepartumHaemorrhage(formData));

  // ---- 5. PRETERM LABOUR ----
  results.push(assessPretermLabour(formData));

  // ---- Overall Risk ----
  const overallRisk = computeOverall(results);

  return { conditions: results, overallRisk };
}

// ----------------------------------------------------------------
function assessPreeclampsia(d) {
  const factors = [];
  let score = 0;

  const systolic = parseFloat(d.systolicBP) || 0;
  const diastolic = parseFloat(d.diastolicBP) || 0;
  const age = parseFloat(d.age) || 0;

  if (systolic >= 140 || diastolic >= 90) { score += 3; factors.push('Hypertension (BP ≥ 140/90)'); }
  if (d.proteinInUrine && d.proteinInUrine !== 'None' && d.proteinInUrine !== 'कोई नहीं' && d.proteinInUrine !== 'काहीच नाही' && d.proteinInUrine !== 'இல்லை') {
    score += 2;
    factors.push('Protein in urine detected');
  }
  if (d.edema) { score += 1; factors.push('Edema present'); }
  if (d.persistentHeadache) { score += 2; factors.push('Persistent headache'); }
  if (d.blurredVision) { score += 2; factors.push('Blurred vision'); }
  if (age < 18 || age > 35) { score += 1; factors.push('Age risk factor'); }
  if (parseInt(d.gravida) === 1) { score += 1; factors.push('Primigravida'); }
  if (d.hypertensionHistory) { score += 2; factors.push('Previous hypertension history'); }
  if (d.multiplePregnancy) { score += 1; factors.push('Multiple pregnancy'); }

  const risk = score >= 5 ? 'High Risk' : score >= 2 ? 'Moderate Risk' : 'Low Risk';

  const recommendations = getPreeclampsiaRecs(risk, d);

  return {
    condition: 'Preeclampsia',
    icon: risk === 'High Risk' ? '⚠️' : risk === 'Moderate Risk' ? '⚠️' : '✅',
    risk,
    score,
    factors,
    recommendations,
  };
}

function getPreeclampsiaRecs(risk, d) {
  if (risk === 'High Risk') {
    return [
      'URGENT: Refer to higher facility immediately',
      'Monitor BP every 4 hours',
      'Administer MgSO4 as per protocol if available',
      'Bed rest in left lateral position',
      'Restrict salt intake',
      'Urine protein monitoring daily',
    ];
  } else if (risk === 'Moderate Risk') {
    return [
      'Monitor BP every 2 weeks',
      'Urine protein test at every visit',
      'Low-dose aspirin 75mg/day (if < 16 weeks)',
      'Calcium supplementation 1.5g/day',
      'Educate patient on warning signs',
    ];
  }
  return [
    'Routine antenatal monitoring',
    'Blood pressure check at every visit',
    'Healthy diet and moderate activity',
  ];
}

// ----------------------------------------------------------------
function assessGestationalDiabetes(d) {
  const factors = [];
  let score = 0;

  const bloodSugar = parseFloat(d.bloodSugar) || 0;
  const age = parseFloat(d.age) || 0;
  const bmi = parseFloat(d.bmi) || 0;

  if (bloodSugar >= 126) { score += 4; factors.push('Fasting blood sugar ≥ 126 mg/dL'); }
  else if (bloodSugar >= 92) { score += 2; factors.push('Elevated fasting blood sugar'); }
  if (d.diabetesHistory) { score += 3; factors.push('Family/personal history of diabetes'); }
  if (age > 30) { score += 1; factors.push('Age > 30 years'); }
  if (d.multiplePregnancy) { score += 1; factors.push('Multiple pregnancy'); }
  if (parseInt(d.gravida) > 3) { score += 1; factors.push('Grand multipara'); }

  const risk = score >= 5 ? 'High Risk' : score >= 2 ? 'Moderate Risk' : 'Low Risk';

  const recommendations = getGDMRecs(risk);

  return {
    condition: 'Gestational Diabetes',
    icon: risk === 'High Risk' ? '⚠️' : risk === 'Moderate Risk' ? '⚠️' : '✅',
    risk,
    score,
    factors,
    recommendations,
  };
}

function getGDMRecs(risk) {
  if (risk === 'High Risk') {
    return [
      'Refer to diabetologist immediately',
      'OGTT (75g) if not done',
      'Dietary counselling — restrict simple carbohydrates',
      'Monitor fasting and postprandial glucose daily',
      'Consider insulin therapy if diet-controlled fails',
      'Growth scan every 4 weeks',
    ];
  } else if (risk === 'Moderate Risk') {
    return [
      'OGTT at 24–28 weeks',
      'Dietary modification advised',
      'Blood sugar monitoring fortnightly',
      'Continue balanced diet advice',
    ];
  }
  return [
    'Routine glucose screening at 24–28 weeks',
    'Continue balanced diet advice',
    'Maintain healthy weight gain',
  ];
}

// ----------------------------------------------------------------
function assessAnaemia(d) {
  const factors = [];
  let score = 0;

  const hb = parseFloat(d.hemoglobin) || 0;

  if (hb < 7) { score += 4; factors.push('Severe anaemia (Hb < 7 g/dL)'); }
  else if (hb < 10) { score += 2; factors.push('Moderate anaemia (Hb 7–9.9 g/dL)'); }
  else if (hb < 11) { score += 1; factors.push('Mild anaemia (Hb 10–10.9 g/dL)'); }
  if (parseInt(d.gravida) > 3) { score += 1; factors.push('Grand multipara'); }
  if (d.vaginalBleeding) { score += 2; factors.push('Vaginal bleeding reported'); }
  if (parseInt(d.para) > 3) { score += 1; factors.push('High parity'); }

  const risk = score >= 4 ? 'High Risk' : score >= 1 ? 'Moderate Risk' : 'Low Risk';
  const recommendations = getAnaemiaRecs(risk, hb);

  return {
    condition: 'Anaemia',
    icon: risk === 'High Risk' ? '⚠️' : risk === 'Moderate Risk' ? '⚠️' : '✅',
    risk,
    score,
    factors,
    recommendations,
  };
}

function getAnaemiaRecs(risk, hb) {
  if (risk === 'High Risk') {
    return [
      'Refer for blood transfusion evaluation',
      'IV Iron sucrose if indicated',
      'Investigate cause of severe anaemia',
      'Folate and B12 supplementation',
      'Repeat Hb after 4 weeks of treatment',
    ];
  } else if (risk === 'Moderate Risk') {
    return [
      'Oral iron 200mg twice daily',
      'Folic acid 5mg daily',
      'Dietary iron-rich food counselling',
      'Repeat Hb in 4 weeks',
    ];
  }
  return [
    'Routine iron-folic acid supplementation',
    'Dietary counselling on iron-rich foods',
    'Hb check each trimester',
  ];
}

// ----------------------------------------------------------------
function assessAntepartumHaemorrhage(d) {
  const factors = [];
  let score = 0;

  if (d.vaginalBleeding) { score += 4; factors.push('Vaginal bleeding present'); }
  if (d.previousCSection) { score += 2; factors.push('Previous caesarean section'); }
  if (d.multiplePregnancy) { score += 1; factors.push('Multiple pregnancy'); }
  if (parseInt(d.para) > 4) { score += 1; factors.push('Grand multipara (para > 4)'); }
  const ga = parseFloat(d.gestationalAge) || 0;
  if (ga > 28 && d.vaginalBleeding) { score += 2; factors.push('Third trimester bleeding'); }

  const risk = score >= 4 ? 'High Risk' : score >= 2 ? 'Moderate Risk' : 'Low Risk';
  const recommendations = getAPHRecs(risk);

  return {
    condition: 'Antepartum Haemorrhage',
    icon: risk === 'High Risk' ? '⚠️' : risk === 'Moderate Risk' ? '⚠️' : '✅',
    risk,
    score,
    factors,
    recommendations,
  };
}

function getAPHRecs(risk) {
  if (risk === 'High Risk') {
    return [
      'URGENT: Hospital admission immediately',
      'IV access and crossmatch blood',
      'Ultrasound for placental localisation',
      'Do NOT perform vaginal examination',
      'Inform senior obstetrician',
    ];
  } else if (risk === 'Moderate Risk') {
    return [
      'Ultrasound placental localisation',
      'Advise pelvic rest',
      'Report any further bleeding immediately',
      'Increase monitoring frequency',
    ];
  }
  return [
    'Routine monitoring',
    'Advise patient to report any bleeding',
    'Placental localisation at anomaly scan',
  ];
}

// ----------------------------------------------------------------
function assessPretermLabour(d) {
  const factors = [];
  let score = 0;

  const ga = parseFloat(d.gestationalAge) || 0;
  if (ga < 37 && ga > 0) { score += 2; factors.push('Gestational age < 37 weeks'); }
  if (d.multiplePregnancy) { score += 3; factors.push('Multiple pregnancy'); }
  if (d.vaginalBleeding) { score += 1; factors.push('Vaginal bleeding'); }
  if (d.reducedFetalMovement) { score += 1; factors.push('Reduced fetal movement'); }
  if (parseInt(d.para) > 3) { score += 1; factors.push('High parity'); }
  if (d.previousCSection) { score += 1; factors.push('Previous uterine surgery'); }

  const risk = score >= 4 ? 'High Risk' : score >= 2 ? 'Moderate Risk' : 'Low Risk';
  const recommendations = getPretermRecs(risk);

  return {
    condition: 'Preterm Labour Risk',
    icon: risk === 'High Risk' ? '⚠️' : risk === 'Moderate Risk' ? '⚠️' : '✅',
    risk,
    score,
    factors,
    recommendations,
  };
}

function getPretermRecs(risk) {
  if (risk === 'High Risk') {
    return [
      'Refer to higher centre with NICU facilities',
      'Administer antenatal corticosteroids if < 34 weeks',
      'Tocolysis as per protocol',
      'Cervical length assessment',
      'Restrict physical activity',
    ];
  } else if (risk === 'Moderate Risk') {
    return [
      'Increased antenatal visit frequency',
      'Educate on signs of preterm labour',
      'Progesterone supplementation if indicated',
      'Pelvic rest advised',
    ];
  }
  return [
    'Routine monitoring',
    'Regular fetal movement counting from 28 weeks',
    'Educate on warning signs',
  ];
}

// ----------------------------------------------------------------
function computeOverall(results) {
  if (results.some(r => r.risk === 'High Risk')) return 'High Risk';
  if (results.some(r => r.risk === 'Moderate Risk')) return 'Moderate Risk';
  return 'Low Risk';
}
