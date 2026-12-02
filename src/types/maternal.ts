export type RiskTier = 'high' | 'moderate' | 'low';

export type LanguageCode = 'en' | 'ha' | 'yo' | 'ig';

export type AppViewTab = 'triage' | 'queue' | 'governance' | 'help';

export type MetricScope = 'daily' | 'total';

export type UrineProteinValue = 'Negative' | 'Trace' | '+1' | '+2' | '+3' | 'Stockout';

export type ReferralStatus = 'Pending Referral' | 'Referred / In Transfer' | 'Completed / Reviewed';

export interface SymptomItem {
  id: string;
  label: string;
  meta: string;
  weight: number;
}

export interface ReferralActionItem {
  id: string;
  label: string;
  meta: string;
}

export interface LanguagePhrase {
  text: string;
  mapsTo: string[];
}

export interface ClinicalDriver {
  label: string;
  weight: number;
  high: boolean;
}

export interface DataQualityReport {
  status: 'ok' | 'warn' | 'error';
  completenessPct: number;
  anomalies: string[];
  warnings: string[];
  missingFields: string[];
}

export interface TriageFormState {
  patientName: string;
  mrn: string;
  ageYears: string;
  lmpDate: string;
  gestationalAge: string;
  gaManualOverride: boolean;
  gaUnknownLmpNote: boolean;
  gravidaParity: string;
  phcCenter: string;
  regionZone: string;
  chiefComplaint: string;
  v1Sbp: string;
  v1Dbp: string;
  v1Weight: string;
  v2Sbp: string;
  v2Dbp: string;
  v2Weight: string;
  bpSystolic: string;
  bpDiastolic: string;
  weightKg: string;
  hbLevel: string;
  urineProtein: UrineProteinValue;
  fundalHeight: string;
  fetalHeartRate: string;
  maternalPulse: string;
  lang: LanguageCode;
  voiceTranscript: string;
  symptoms: string[];
  referralActions: string[];
  referralPathway: string;
  receivingFacility: string;
  referralTimeframe: string;
  referralNotes: string;
  nurseName: string;
  nurseId: string;
  riskOverride: 'auto' | RiskTier;
  overrideReason: string;
  nurseAttestation: boolean;
}

export interface RiskEvaluationResult {
  calculatedTier: RiskTier;
  finalTier: RiskTier;
  drivers: ClinicalDriver[];
  bpDeltaText: string;
  bpDeltaFlag: { text: string; level: '' | 'warn' | 'alert' };
  ageFlag: { text: string; level: '' | 'warn' | 'alert'; isOutlier: boolean; message: string };
  hbFlag: { text: string; level: '' | 'warn' | 'alert' };
  proteinFlag: { text: string; level: '' | 'warn' | 'alert' };
  fundalFlag: { text: string; level: '' | 'warn' | 'alert' };
  fhrFlag: { text: string; level: '' | 'warn' | 'alert' };
  pulseFlag: { text: string; level: '' | 'warn' | 'alert' };
  dataQuality: DataQualityReport;
}

export interface ClinicRecord {
  id: string;
  patientName: string;
  mrn: string;
  ageYears: number;
  lmpDate: string;
  edd: string;
  gestationalAge: number;
  gravidaParity: string;
  phcCenter: string;
  regionZone: string;
  chiefComplaint: string;
  vitals: {
    bpSystolic: string;
    bpDiastolic: string;
    v1Bp: string;
    v2Bp: string;
    bpDeltaText: string;
    weightKg: string;
    hbLevel: string;
    urineProtein: string;
    fundalHeight: string;
    fetalHeartRate: string;
    maternalPulse: string;
  };
  dataQualityStatus: 'ok' | 'warn' | 'error';
  dataCompletenessPct: number;
  intakeLanguage: string;
  voiceTranscript: string;
  symptoms: string[];
  calculatedRisk: RiskTier;
  finalRisk: RiskTier;
  overridden: boolean;
  overrideReason: string;
  drivers: ClinicalDriver[];
  referralPathway: string;
  receivingFacility: string;
  referralTimeframe: string;
  referralActions: string[];
  referralNotes: string;
  referralStatus: ReferralStatus;
  verifiedBy: string;
  verifiedStaffId: string;
  verifiedAt: string;
  verifiedAtIso: string;
  isSample: boolean;
  sampleTag: 'SAMPLE' | 'CLINICAL';
}

export interface CasePreset {
  patientName: string;
  mrn: string;
  ageYears: string;
  gestationalAge: string;
  gravidaParity: string;
  phcCenter: string;
  regionZone?: string;
  chiefComplaint: string;
  v1Sbp: string;
  v1Dbp: string;
  v1Weight: string;
  v2Sbp: string;
  v2Dbp: string;
  v2Weight: string;
  bpSystolic: string;
  bpDiastolic: string;
  weightKg: string;
  hbLevel: string;
  urineProtein: UrineProteinValue;
  fundalHeight: string;
  fetalHeartRate: string;
  maternalPulse: string;
  lang: LanguageCode;
  voiceTranscript: string;
  symptoms: string[];
  referralActions: string[];
  receivingFacility: string;
  referralNotes: string;
}
