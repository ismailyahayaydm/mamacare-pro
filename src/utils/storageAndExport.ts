import { RISK_META } from '../data/clinicalCatalog';
import type { ClinicRecord } from '../types/maternal';

const QUEUE_STORAGE_KEY = 'mamacare_pro_queue_v1';
const LEGACY_QUEUE_STORAGE_KEY = 'clinic_triage_queue_v1';
const NURSE_PREF_KEY = 'mamacare_pro_nurse_v1';
const LEGACY_NURSE_PREF_KEY = 'clinic_triage_nurse_v1';

export function loadQueue(): ClinicRecord[] {
  try {
    const raw = localStorage.getItem(QUEUE_STORAGE_KEY) || localStorage.getItem(LEGACY_QUEUE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveQueue(records: ClinicRecord[]): void {
  localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(records));
}

export function loadNursePrefs(): { name: string; id: string } {
  try {
    const raw = localStorage.getItem(NURSE_PREF_KEY) || localStorage.getItem(LEGACY_NURSE_PREF_KEY);
    if (!raw) return { name: '', id: '' };
    const parsed = JSON.parse(raw);
    return {
      name: typeof parsed?.name === 'string' ? parsed.name : '',
      id: typeof parsed?.id === 'string' ? parsed.id : '',
    };
  } catch {
    return { name: '', id: '' };
  }
}

export function saveNursePrefs(name: string, id: string): void {
  try {
    localStorage.setItem(NURSE_PREF_KEY, JSON.stringify({ name, id }));
  } catch {
    // ignore storage quota failures
  }
}

export function downloadFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildQueueCsv(rows: ClinicRecord[]): string {
  const headers = [
    'RecordID',
    'SampleTag',
    'PatientName',
    'ANC_MRN',
    'Age',
    'GestationalAgeWks',
    'PHC',
    'FinalRisk',
    'CurrentBP',
    'BP_Trend',
    'Hb_gdL',
    'UrineProtein',
    'FundalHeightCm',
    'FHR_bpm',
    'IntakeLanguage',
    'Symptoms',
    'ReferralPathway',
    'ReceivingFacility',
    'ReferralActions',
    'ReferralStatus',
    'VerifiedBy',
    'StaffID',
    'VerifiedTimestamp',
  ];
  const csvCell = (val: unknown) => `"${String(val == null ? '' : val).replace(/"/g, '""')}"`;
  const lines = [headers.join(',')];
  rows.forEach((r) => {
    lines.push(
      [
        r.id,
        r.isSample ? 'SAMPLE' : '',
        r.patientName,
        r.mrn,
        r.ageYears,
        r.gestationalAge,
        r.phcCenter,
        RISK_META[r.finalRisk] ? RISK_META[r.finalRisk].label : r.finalRisk,
        `${r.vitals.bpSystolic}/${r.vitals.bpDiastolic}`,
        r.vitals.bpDeltaText,
        r.vitals.hbLevel,
        r.vitals.urineProtein,
        r.vitals.fundalHeight,
        r.vitals.fetalHeartRate,
        r.intakeLanguage,
        (r.symptoms || []).join('; '),
        r.referralPathway,
        r.receivingFacility,
        (r.referralActions || []).join('; '),
        r.referralStatus,
        r.verifiedBy,
        r.verifiedStaffId,
        r.verifiedAt,
      ]
        .map(csvCell)
        .join(','),
    );
  });
  return lines.join('\n');
}

export function exportQueueCsv(rows: ClinicRecord[]): boolean {
  if (rows.length === 0) return false;
  downloadFile('mamacare-pro-clinic-queue.csv', buildQueueCsv(rows), 'text/csv;charset=utf-8');
  return true;
}

export function exportQueueJson(rows: ClinicRecord[]): boolean {
  if (rows.length === 0) return false;
  const taggedRows = rows.map((r) => ({
    ...r,
    isSample: Boolean(r.isSample),
    sampleTag: r.isSample ? 'SAMPLE' : 'CLINICAL',
  }));
  downloadFile('mamacare-pro-clinic-queue.json', JSON.stringify(taggedRows, null, 2), 'application/json');
  return true;
}
