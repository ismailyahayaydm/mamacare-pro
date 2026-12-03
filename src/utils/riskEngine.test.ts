import { describe, expect, it } from 'vitest';
import { EXAMPLE_CASE, PHC_PRESETS, createInitialFormState } from '../data/clinicalCatalog';
import type { ClinicRecord, TriageFormState } from '../types/maternal';
import {
  calculateGestationalAgeFromLmp,
  evaluateMaternalRisk,
  isSameLocalDay,
  parseTranscriptIntoSymptoms,
  validateMaternalAge,
  weeksAgoDateString,
} from '../utils/riskEngine';
import { buildQueueCsv } from '../utils/storageAndExport';

function formFromPreset(preset: typeof EXAMPLE_CASE): TriageFormState {
  const base = createInitialFormState('Nurse Zainab Bello', 'CHEW-NG-402');
  return {
    ...base,
    patientName: preset.patientName,
    mrn: preset.mrn,
    ageYears: preset.ageYears,
    gestationalAge: preset.gestationalAge,
    gravidaParity: preset.gravidaParity,
    phcCenter: preset.phcCenter,
    regionZone: preset.regionZone || base.regionZone,
    chiefComplaint: preset.chiefComplaint,
    v1Sbp: preset.v1Sbp,
    v1Dbp: preset.v1Dbp,
    v1Weight: preset.v1Weight,
    v2Sbp: preset.v2Sbp,
    v2Dbp: preset.v2Dbp,
    v2Weight: preset.v2Weight,
    bpSystolic: preset.bpSystolic,
    bpDiastolic: preset.bpDiastolic,
    weightKg: preset.weightKg,
    hbLevel: preset.hbLevel,
    urineProtein: preset.urineProtein,
    fundalHeight: preset.fundalHeight,
    fetalHeartRate: preset.fetalHeartRate,
    maternalPulse: preset.maternalPulse,
    lang: preset.lang,
    voiceTranscript: preset.voiceTranscript,
    symptoms: [...preset.symptoms],
  };
}

describe('MamaCare Pro Risk Engine & Validation', () => {
  it('flags maternal ages below 12 or above 55 as outliers', () => {
    expect(validateMaternalAge('11').isOutlier).toBe(true);
    expect(validateMaternalAge('56').isOutlier).toBe(true);
    expect(validateMaternalAge('24').isOutlier).toBe(false);
  });

  it('auto-calculates gestational age and EDD from LMP', () => {
    const lmp31 = weeksAgoDateString(31);
    const result = calculateGestationalAgeFromLmp(lmp31);
    expect(result.valid).toBe(true);
    expect(result.weeks).toBe(31);
    expect(result.edd).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('evaluates example preeclampsia case as High Risk without firing normal FHR', () => {
    const result = evaluateMaternalRisk(formFromPreset(EXAMPLE_CASE));
    expect(result.calculatedTier).toBe('high');
    expect(result.bpDeltaText).toContain('+34');
    expect(result.bpDeltaText).toContain('+24');
    expect(result.drivers.some((d) => /BP Surge/i.test(d.label))).toBe(true);
    expect(result.drivers.some((d) => /Proteinuria/i.test(d.label))).toBe(true);
    expect(result.drivers.some((d) => /Fetal Heart Rate/i.test(d.label))).toBe(false);
  });

  it('triggers Conservative Safety Mode during urinalysis strip stockout', () => {
    const result = evaluateMaternalRisk(formFromPreset(PHC_PRESETS.poor_data_stockout));
    expect(result.calculatedTier).toBe('moderate');
    expect(result.dataQuality.status).toBe('warn');
    expect(result.drivers.some((d) => /Conservative Fallback/i.test(d.label))).toBe(true);
  });

  it('parses Hausa, Yoruba, and Igbo symptom phrases into clinical symptom IDs', () => {
    expect(parseTranscriptIntoSymptoms('Ciwon kai da duhun gani', [])).toEqual(
      expect.arrayContaining(['headache', 'vision']),
    );
    expect(parseTranscriptIntoSymptoms('Ọmọ inú kò yí dáadáa', [])).toContain('reduced_fetal');
    expect(parseTranscriptIntoSymptoms('Ọbara na-apụta', [])).toContain('bleeding');
  });

  it('distinguishes today visits from prior days for Daily vs Total scope', () => {
    const today = new Date('2026-12-03T10:15:00');
    const yesterday = new Date('2026-12-02T16:40:00');
    expect(isSameLocalDay(today.toISOString(), today)).toBe(true);
    expect(isSameLocalDay(yesterday.toISOString(), today)).toBe(false);
  });

  it('tags SAMPLE rows clearly in CSV export output', () => {
    const sampleRow: ClinicRecord = {
      id: 'MC-TEST-1',
      patientName: 'Aisha B. (example)',
      mrn: 'ANC-EX-0142',
      ageYears: 22,
      lmpDate: '',
      edd: '',
      gestationalAge: 31,
      gravidaParity: 'G2 P1',
      phcCenter: 'Example PHC, Ingawa LGA',
      regionZone: 'North-West · Rural PHC',
      chiefComplaint: 'headache for two days',
      vitals: {
        bpSystolic: '146',
        bpDiastolic: '96',
        v1Bp: '112/72',
        v2Bp: '124/82',
        bpDeltaText: '+34 / +24 mmHg vs baseline',
        weightKg: '62.0',
        hbLevel: '9.8',
        urineProtein: '+2',
        fundalHeight: '30',
        fetalHeartRate: '148',
        maternalPulse: '92',
      },
      dataQualityStatus: 'ok',
      dataCompletenessPct: 100,
      intakeLanguage: 'Hausa',
      voiceTranscript: '',
      symptoms: ['Severe Persistent Headache'],
      calculatedRisk: 'high',
      finalRisk: 'high',
      overridden: false,
      overrideReason: '',
      drivers: [],
      referralPathway: 'Immediate EmONC General Hospital Transfer',
      receivingFacility: 'Example General Hospital',
      referralTimeframe: 'Immediate (0–30 min)',
      referralActions: [],
      referralNotes: '',
      referralStatus: 'Pending Referral',
      verifiedBy: 'Nurse Zainab Bello',
      verifiedStaffId: 'CHEW-NG-402',
      verifiedAt: '2026-12-03 10:00:00',
      verifiedAtIso: '2026-12-03T10:00:00.000Z',
      isSample: true,
      sampleTag: 'SAMPLE',
    };
    const csv = buildQueueCsv([sampleRow]);
    expect(csv).toContain('"SAMPLE"');
    expect(csv).toContain('"Aisha B. (example)"');
  });
});
