import { NLP_KEYWORDS, RISK_META, SYMPTOM_ITEMS } from '../data/clinicalCatalog';
import type { ClinicalDriver, RiskEvaluationResult, RiskTier, TriageFormState } from '../types/maternal';

export function numVal(raw: string): number | null {
  if (!raw || !raw.trim()) return null;
  const v = parseFloat(raw);
  return Number.isFinite(v) ? v : null;
}

export function toLocalDateInputString(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function weeksAgoDateString(weeks: number): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - Math.round(weeks * 7));
  return toLocalDateInputString(d);
}

export function formatTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function isSameLocalDay(isoOrTimestamp: string, referenceDate = new Date()): boolean {
  if (!isoOrTimestamp) return false;
  const d = new Date(isoOrTimestamp);
  if (Number.isNaN(d.getTime())) {
    const todayPrefix = toLocalDateInputString(referenceDate);
    return isoOrTimestamp.startsWith(todayPrefix);
  }
  return (
    d.getFullYear() === referenceDate.getFullYear() &&
    d.getMonth() === referenceDate.getMonth() &&
    d.getDate() === referenceDate.getDate()
  );
}

export function calculateGestationalAgeFromLmp(lmpValue: string): {
  valid: boolean;
  weeks?: number;
  remDays?: number;
  edd: string;
  flagText: string;
  flagLevel: '' | 'alert';
} {
  if (!lmpValue) {
    return { valid: true, edd: '', flagText: 'Optional if LMP unknown', flagLevel: '' };
  }

  const parts = lmpValue.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return { valid: false, edd: '', flagText: 'Invalid date', flagLevel: 'alert' };
  }

  const lmp = new Date(parts[0], parts[1] - 1, parts[2]);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffDays = Math.round((today.getTime() - lmp.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) {
    return { valid: false, edd: '', flagText: 'LMP cannot be in the future', flagLevel: 'alert' };
  }

  const weeks = Math.floor(diffDays / 7);
  const remDays = diffDays % 7;

  if (weeks > 44) {
    return { valid: false, edd: '', flagText: 'LMP > 44 wks ago — verify date', flagLevel: 'alert' };
  }

  const eddDate = new Date(lmp.getTime());
  eddDate.setDate(eddDate.getDate() + 280);
  const eddStr = toLocalDateInputString(eddDate);

  return {
    valid: true,
    weeks,
    remDays,
    edd: eddStr,
    flagText: `${weeks}w ${remDays}d · EDD ${eddStr}`,
    flagLevel: '',
  };
}

export function parseTranscriptIntoSymptoms(text: string, existingIds: string[]): string[] {
  const lower = (text || '').toLowerCase();
  if (!lower.trim()) return existingIds;
  const matchedIds = new Set(existingIds);
  NLP_KEYWORDS.forEach((rule) => {
    if (rule.keys.some((k) => lower.includes(k))) {
      matchedIds.add(rule.id);
    }
  });
  return Array.from(matchedIds);
}

export function validateMaternalAge(ageRaw: string): {
  text: string;
  level: '' | 'warn' | 'alert';
  isOutlier: boolean;
  message: string;
} {
  const age = numVal(ageRaw);
  if (age === null) {
    return {
      text: 'Typical antenatal range: 12–55 yrs',
      level: '',
      isOutlier: false,
      message: '',
    };
  }
  if (age < 12 || age > 55) {
    return {
      text: `Validation warning: Outlier age (${age} yrs) — check for input errors (statistically outside 12–55 yrs).`,
      level: 'warn',
      isOutlier: true,
      message: `Maternal Age (${age} yrs) is a statistical outlier in antenatal care (<12 or >55) — please check for input errors.`,
    };
  }
  return {
    text: 'Within expected range (12–55 yrs)',
    level: '',
    isOutlier: false,
    message: '',
  };
}

export function evaluateMaternalRisk(form: TriageFormState): RiskEvaluationResult {
  const ageFlag = validateMaternalAge(form.ageYears);
  const v1Sbp = numVal(form.v1Sbp);
  const v1Dbp = numVal(form.v1Dbp);
  const v2Sbp = numVal(form.v2Sbp);
  const v2Dbp = numVal(form.v2Dbp);
  const sbp = numVal(form.bpSystolic);
  const dbp = numVal(form.bpDiastolic);
  const hb = numVal(form.hbLevel);
  const protein = form.urineProtein;
  const ga = numVal(form.gestationalAge);
  const fh = numVal(form.fundalHeight);
  const fhr = numVal(form.fetalHeartRate);
  const pulse = numVal(form.maternalPulse);
  const symptoms = form.symptoms;

  const drivers: ClinicalDriver[] = [];
  let tier: RiskTier = 'low';
  const upgrade = (target: RiskTier) => {
    if (RISK_META[target].rank > RISK_META[tier].rank) tier = target;
  };

  // Longitudinal BP trend
  const baseSbp = v1Sbp !== null ? v1Sbp : v2Sbp;
  const baseDbp = v1Dbp !== null ? v1Dbp : v2Dbp;
  let bpDeltaText = 'Awaiting BP';
  let bpDeltaFlag: { text: string; level: '' | 'warn' | 'alert' } = { text: '', level: '' };

  if (sbp !== null && dbp !== null && baseSbp !== null && baseDbp !== null) {
    const deltaSbp = Math.round(sbp - baseSbp);
    const deltaDbp = Math.round(dbp - baseDbp);
    const signS = deltaSbp >= 0 ? '+' : '';
    const signD = deltaDbp >= 0 ? '+' : '';
    bpDeltaText = `${signS}${deltaSbp} / ${signD}${deltaDbp} mmHg vs baseline`;

    if (deltaDbp >= 15 || deltaSbp >= 30) {
      bpDeltaFlag = { text: 'Progressive BP spike detected', level: 'alert' };
      upgrade('high');
      drivers.push({
        label: `Longitudinal BP Surge (${signS}${deltaSbp}/${signD}${deltaDbp} mmHg)`,
        weight: 0.34,
        high: true,
      });
    } else if (deltaDbp >= 10 || deltaSbp >= 20) {
      bpDeltaFlag = { text: 'Upward BP trend', level: 'warn' };
      upgrade('moderate');
      drivers.push({
        label: `Gradual BP Rise (${signS}${deltaSbp}/${signD}${deltaDbp} mmHg)`,
        weight: 0.21,
        high: false,
      });
    } else {
      bpDeltaFlag = { text: 'Stable trajectory', level: '' };
    }
  } else if (sbp !== null && dbp !== null) {
    bpDeltaText = `${sbp}/${dbp} mmHg (no prior)`;
  }

  // Single-visit BP threshold
  if (sbp !== null && dbp !== null) {
    if (sbp >= 160 || dbp >= 110) {
      upgrade('high');
      drivers.push({ label: `Severe Hypertension (${sbp}/${dbp} mmHg)`, weight: 0.42, high: true });
    } else if (sbp >= 140 || dbp >= 90) {
      upgrade('high');
      drivers.push({ label: `Gestational Hypertension Threshold (${sbp}/${dbp})`, weight: 0.3, high: true });
    } else if (sbp >= 130 || dbp >= 85) {
      upgrade('moderate');
      drivers.push({ label: `Borderline Elevated BP (${sbp}/${dbp} mmHg)`, weight: 0.16, high: false });
    }
  }

  // Proteinuria
  let proteinFlag: { text: string; level: '' | 'warn' | 'alert' } = { text: 'Negative', level: '' };
  if (protein === '+2' || protein === '+3') {
    proteinFlag = { text: 'Significant proteinuria', level: 'alert' };
    upgrade('high');
    drivers.push({ label: `Urinalysis Proteinuria (${protein})`, weight: 0.32, high: true });
  } else if (protein === '+1' || protein === 'Trace') {
    proteinFlag = { text: 'Monitor proteinuria', level: 'warn' };
    upgrade('moderate');
    drivers.push({ label: `Urinalysis Protein (${protein})`, weight: 0.15, high: false });
  } else if (protein === 'Stockout') {
    proteinFlag = { text: 'Strip stockout — fallback mode', level: 'warn' };
  }

  // Hemoglobin
  let hbFlag: { text: string; level: '' | 'warn' | 'alert' } = { text: 'Not entered', level: 'warn' };
  if (hb !== null) {
    if (hb < 7.0) {
      hbFlag = { text: 'Severe anemia (<7.0)', level: 'alert' };
      upgrade('high');
      drivers.push({ label: `Severe Anemia (Hb ${hb.toFixed(1)} g/dL)`, weight: 0.38, high: true });
    } else if (hb < 10.0) {
      hbFlag = { text: 'Moderate anemia (7.0–9.9)', level: 'warn' };
      upgrade('moderate');
      drivers.push({ label: `Moderate Anemia (Hb ${hb.toFixed(1)} g/dL)`, weight: 0.2, high: false });
    } else if (hb < 11.0) {
      hbFlag = { text: 'Mild anemia (10.0–10.9)', level: 'warn' };
      upgrade('moderate');
      drivers.push({ label: `Mild Gestational Anemia (Hb ${hb.toFixed(1)} g/dL)`, weight: 0.12, high: false });
    } else {
      hbFlag = { text: 'Normal (>=11.0)', level: '' };
    }
  }

  // Fundal Height vs GA
  let fundalFlag: { text: string; level: '' | 'warn' | 'alert' } = { text: '', level: '' };
  if (ga !== null && fh !== null && ga >= 20 && ga <= 38) {
    const diff = fh - ga;
    if (Math.abs(diff) > 3) {
      fundalFlag = { text: `GA discordance (${diff > 0 ? '+' : ''}${diff.toFixed(1)} cm)`, level: 'warn' };
      upgrade('moderate');
      drivers.push({ label: `Fundal Height vs GA Discordance (${fh}cm / ${ga}w)`, weight: 0.16, high: false });
    } else {
      fundalFlag = { text: `Matches GA (${ga}w ± 2)`, level: '' };
    }
  }

  // Fetal Heart Rate (110-160 bpm normal -> driver does NOT fire)
  let fhrFlag: { text: string; level: '' | 'warn' | 'alert' } = { text: '', level: '' };
  if (fhr !== null) {
    if (fhr < 110 || fhr > 160) {
      fhrFlag = { text: fhr < 110 ? 'Fetal bradycardia' : 'Fetal tachycardia', level: 'alert' };
      upgrade('high');
      drivers.push({ label: `Abnormal Fetal Heart Rate (${fhr} bpm)`, weight: 0.34, high: true });
    } else {
      fhrFlag = { text: 'Normal (110–160)', level: '' };
    }
  }

  // Maternal Pulse
  let pulseFlag: { text: string; level: '' | 'warn' | 'alert' } = { text: '', level: '' };
  if (pulse !== null) {
    if (pulse >= 110 || pulse < 50) {
      pulseFlag = { text: 'Maternal tachycardia/brady', level: 'alert' };
      upgrade('moderate');
      drivers.push({ label: `Maternal Pulse Disturbance (${pulse} bpm)`, weight: 0.17, high: false });
    } else {
      pulseFlag = { text: 'Normal', level: '' };
    }
  }

  // Structured symptoms
  symptoms.forEach((symId) => {
    const found = SYMPTOM_ITEMS.find((s) => s.id === symId);
    if (found) {
      const isHighSym = ['vision', 'epigastric', 'bleeding', 'convulsion', 'reduced_fetal'].includes(symId);
      upgrade(isHighSym ? 'high' : 'moderate');
      drivers.push({ label: found.label, weight: found.weight, high: isHighSym });
    }
  });

  // Data Quality & Conservative Safety Fallback
  const anomalies: string[] = [];
  const missingFields: string[] = [];
  let trackedCount = 0;
  const totalCoreFields = 6;

  if (sbp !== null && dbp !== null) {
    trackedCount++;
    if (dbp >= sbp) anomalies.push(`Implausible BP: Diastolic (${dbp}) >= Systolic (${sbp}). Re-measure cuff reading.`);
    if (sbp < 55 || sbp > 260) anomalies.push(`Systolic BP (${sbp} mmHg) outside physiological plausibility (55–260).`);
    if (dbp < 30 || dbp > 160) anomalies.push(`Diastolic BP (${dbp} mmHg) outside physiological plausibility (30–160).`);
  } else {
    missingFields.push('Current BP (SBP/DBP)');
  }

  if (baseSbp !== null && baseDbp !== null) {
    trackedCount++;
  } else {
    missingFields.push('Prior ANC baseline BP (Cold-start single visit)');
  }

  if (hb !== null) {
    trackedCount++;
    if (hb < 2.5 || hb > 20) anomalies.push(`Hemoglobin (${hb} g/dL) outside plausible clinical range (2.5–20.0).`);
  } else {
    missingFields.push('Hemoglobin (Hb) missing');
  }

  if (protein !== 'Stockout') {
    trackedCount++;
  } else {
    missingFields.push('Urinalysis Protein unavailable (PHC strip stockout)');
  }

  if (fh !== null) {
    trackedCount++;
  } else {
    missingFields.push('Fundal Height');
  }

  if (fhr !== null) {
    trackedCount++;
    if (fhr < 50 || fhr > 220) anomalies.push(`Fetal Heart Rate (${fhr} bpm) outside physiological range.`);
  } else {
    missingFields.push('Fetal Heart Rate');
  }

  if ((protein === 'Stockout' || hb === null) && (symptoms.length > 0 || (sbp !== null && sbp >= 130) || (dbp !== null && dbp >= 85))) {
    upgrade('moderate');
    drivers.push({
      label: 'Conservative Fallback (Missing Lab/Strip + Clinical Cue)',
      weight: 0.19,
      high: false,
    });
  }

  if (drivers.length === 0) {
    drivers.push({ label: 'All measured antenatal parameters within FMOH routine baseline', weight: 0.05, high: false });
  }

  drivers.sort((a, b) => b.weight - a.weight);

  const completenessPct = Math.round((trackedCount / totalCoreFields) * 100);
  const warnings = ageFlag.isOutlier ? [ageFlag.message] : [];
  let dqStatus: 'ok' | 'warn' | 'error' = 'ok';
  if (anomalies.length > 0) dqStatus = 'error';
  else if (missingFields.length > 0 || warnings.length > 0) dqStatus = 'warn';

  const finalTier: RiskTier = form.riskOverride === 'auto' ? tier : form.riskOverride;

  return {
    calculatedTier: tier,
    finalTier,
    drivers: drivers.slice(0, 5),
    bpDeltaText,
    bpDeltaFlag,
    ageFlag,
    hbFlag,
    proteinFlag,
    fundalFlag,
    fhrFlag,
    pulseFlag,
    dataQuality: {
      status: dqStatus,
      completenessPct,
      anomalies,
      warnings,
      missingFields,
    },
  };
}
