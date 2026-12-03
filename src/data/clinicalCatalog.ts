import type {
  CasePreset,
  LanguageCode,
  LanguagePhrase,
  ReferralActionItem,
  RiskTier,
  SymptomItem,
  TriageFormState,
} from '../types/maternal';

import appIconImg from '../assets/images/app-icon.jpg';
import bpMonitorImg from '../assets/images/bp-monitor.jpg';
import clinicLoungeImg from '../assets/images/clinic-lounge.jpg';
import labDiagnosticsImg from '../assets/images/lab-diagnostics.jpg';
import midwifeCareImg from '../assets/images/midwife-care.jpg';
import pregnancyAnatomyImg from '../assets/images/pregnancy-anatomy.jpg';

export const BRAND_ASSETS = {
  profileIcon: appIconImg,
  coverBanner: clinicLoungeImg,
  bpMonitor: bpMonitorImg,
  labDiagnostics: labDiagnosticsImg,
  pregnancyAnatomy: pregnancyAnatomyImg,
  midwifeCare: midwifeCareImg,
};

export const GEOPOLITICAL_ZONES = [
  'North-West · Rural PHC',
  'North-East · Rural PHC',
  'North-Central · Peri-Urban PHC',
  'South-West · Peri-Urban PHC',
  'South-East · Rural PHC',
  'South-South · Riverine PHC',
];

export const REFERRAL_PATHWAYS = [
  'Immediate EmONC General Hospital Transfer (Preeclampsia / Obstetric Protocol)',
  'Urgent Medical Officer / Obstetric Specialist Consult (< 2 Hours)',
  'PHC Anemia & Close Antenatal Monitoring Protocol (Repeat in 1–2 Weeks)',
  'Routine Antenatal Follow-Up (Scheduled Next ANC Visit)',
];

export const REFERRAL_TIMEFRAMES = [
  'Immediate (0–30 min)',
  'Urgent (Same Day / < 2 hrs)',
  'Close Follow-Up (1–2 weeks)',
  'Routine ANC (4 weeks)',
];

export const SYMPTOM_ITEMS: SymptomItem[] = [
  { id: 'headache', label: 'Severe Persistent Headache', meta: 'Frontal/occipital unresponsive to rest', weight: 0.24 },
  { id: 'vision', label: 'Blurred Vision / Flashing Lights', meta: 'Preeclampsia CNS warning sign', weight: 0.28 },
  { id: 'epigastric', label: 'Epigastric / Right Upper Pain', meta: 'Hepatic capsule stretch / HELLP sign', weight: 0.28 },
  { id: 'edema', label: 'Facial, Hand, or Pedal Edema', meta: 'Sudden non-dependent swelling', weight: 0.16 },
  { id: 'reduced_fetal', label: 'Reduced Fetal Movements', meta: 'Decreased kicks over 12 hours', weight: 0.26 },
  { id: 'bleeding', label: 'Vaginal Bleeding', meta: 'Antepartum hemorrhage warning', weight: 0.34 },
  { id: 'pallor_fatigue', label: 'Severe Fatigue / Pallor', meta: 'Dizziness, palpitations, anemia sign', weight: 0.16 },
  { id: 'convulsion', label: 'Seizure / Convulsion History', meta: 'Immediate eclampsia emergency', weight: 0.42 },
];

export const REFERRAL_ACTIONS: ReferralActionItem[] = [
  { id: 'mgso4', label: 'MgSO4 Protocol Readiness', meta: 'Check reflexes, urine output & loading dose per FMOH' },
  { id: 'antihypertensive', label: 'Antihypertensive Initiation', meta: 'Nifedipine / Methyldopa per BP threshold' },
  { id: 'ets_transfer', label: 'Emergency Transport (ETS) Transfer', meta: 'Arrange immediate referral to EmONC hospital' },
  { id: 'referral_slip', label: 'Issue FMOH Referral Slip', meta: 'Attach 3-visit BP & Hb trend summary' },
  { id: 'anemia_regimen', label: 'Iron / Folic Acid & Deworming', meta: 'Counsel on adherence or IV iron referral' },
  { id: 'repeat_bp_urine', label: 'Repeat BP & Urine Protein (4 hrs)', meta: 'Re-evaluate blood pressure after rest' },
  { id: 'fetal_doppler', label: 'Fetal Heart & Kick Count Check', meta: 'Reassess FHR & instruct fetal movement chart' },
  { id: 'danger_counseling', label: 'Danger-Sign Counseling (Local Lang)', meta: 'Brief mother & companion on return triggers' },
];

export const LANGUAGE_PACK: Record<LanguageCode, { label: string; phrases: LanguagePhrase[] }> = {
  en: {
    label: 'English',
    phrases: [
      { text: 'Severe headache, blurred vision, and swollen feet', mapsTo: ['headache', 'vision', 'edema'] },
      { text: 'Strong dizziness, weakness, and pale palms', mapsTo: ['pallor_fatigue'] },
      { text: 'Baby is not kicking much since yesterday', mapsTo: ['reduced_fetal'] },
      { text: 'No complaints, baby moving well', mapsTo: [] },
    ],
  },
  ha: {
    label: 'Hausa',
    phrases: [
      { text: 'Ciwon kai mai tsanani, duhun gani da kumburin ƙafa', mapsTo: ['headache', 'vision', 'edema'] },
      { text: 'Jiri da kasala sosai', mapsTo: ['pallor_fatigue'] },
      { text: 'Jariri ba ya motsi sosai tun jiya', mapsTo: ['reduced_fetal'] },
      { text: 'Zubar jini da ciwon ciki na sama', mapsTo: ['bleeding', 'epigastric'] },
    ],
  },
  yo: {
    label: 'Yoruba',
    phrases: [
      { text: 'Orí fífọ́ líle, ojú ríran bàìbàì àti wíwú ẹsẹ̀', mapsTo: ['headache', 'vision', 'edema'] },
      { text: 'Òòyì àti àárẹ̀ púpọ̀', mapsTo: ['pallor_fatigue'] },
      { text: 'Ọmọ inú kò yí dáadáa láti àná', mapsTo: ['reduced_fetal'] },
      { text: 'Ẹ̀jẹ̀ rírí àti ìrora inú òkè', mapsTo: ['bleeding', 'epigastric'] },
    ],
  },
  ig: {
    label: 'Igbo',
    phrases: [
      { text: 'Isi ọwụwa siri ike, anya ọchịchịrị na ụkwụ zịrị azị', mapsTo: ['headache', 'vision', 'edema'] },
      { text: 'Anya na-atụ m gbaragbara, ike adịghị m', mapsTo: ['pallor_fatigue'] },
      { text: 'Nwa anaghị emegharị ahụ nke ọma', mapsTo: ['reduced_fetal'] },
      { text: 'Ọbara na-apụta na mgbu elu afọ', mapsTo: ['bleeding', 'epigastric'] },
    ],
  },
};

export const NLP_KEYWORDS: Array<{ keys: string[]; id: string }> = [
  { keys: ['headache', 'ciwon kai', 'orí fífọ́', 'ori fifo', 'isi ọwụwa', 'isi owuwa'], id: 'headache' },
  { keys: ['blur', 'vision', 'duhun gani', 'ojú ríran', 'oju riran', 'anya ọchịchịrị', 'anya ochichiri'], id: 'vision' },
  { keys: ['swollen', 'swelling', 'edema', 'kumburin', 'wíwú', 'wiwu', 'zịrị azị', 'ziri azi'], id: 'edema' },
  { keys: ['epigastric', 'upper', 'ciwon ciki', 'ìrora inú', 'irora inu', 'elu afọ', 'elu afo'], id: 'epigastric' },
  { keys: ['fetal', 'kick', 'jariri', 'ọmọ inú', 'omo inu', 'nwa anaghị', 'nwa anaghi'], id: 'reduced_fetal' },
  { keys: ['bleed', 'jini', 'ẹ̀jẹ̀', 'eje', 'ọbara', 'obara'], id: 'bleeding' },
  { keys: ['dizz', 'weak', 'fatigue', 'pale', 'jiri', 'kasala', 'òòyì', 'ooyi', 'àárẹ̀', 'aare', 'ike adịghị', 'ike adighi'], id: 'pallor_fatigue' },
  { keys: ['seizure', 'convulsion', 'fit', 'farfaɗiya', 'warapa'], id: 'convulsion' },
];

export const RISK_META: Record<
  RiskTier,
  {
    label: string;
    headline: string;
    rank: number;
    defaultPathway: string;
    defaultWindow: string;
  }
> = {
  high: {
    label: 'High Risk',
    headline: 'High Risk · Urgent Specialist / EmONC Referral',
    rank: 3,
    defaultPathway: 'Immediate EmONC General Hospital Transfer (Preeclampsia / Obstetric Protocol)',
    defaultWindow: 'Immediate (0–30 min)',
  },
  moderate: {
    label: 'Moderate',
    headline: 'Moderate Risk · Close PHC Monitoring & Consult',
    rank: 2,
    defaultPathway: 'Urgent Medical Officer / Obstetric Specialist Consult (< 2 Hours)',
    defaultWindow: 'Urgent (Same Day / < 2 hrs)',
  },
  low: {
    label: 'Low Risk',
    headline: 'Low Risk · Routine Antenatal Care',
    rank: 1,
    defaultPathway: 'Routine Antenatal Follow-Up (Scheduled Next ANC Visit)',
    defaultWindow: 'Routine ANC (4 weeks)',
  },
};

export const PHC_PRESETS: Record<string, CasePreset> = {
  preeclampsia_spike: {
    patientName: 'Amina Danjuma',
    mrn: 'PHC-KN-2041',
    ageYears: '29',
    gestationalAge: '32',
    gravidaParity: 'G2P1',
    phcCenter: 'Tudun Wada PHC, Kano',
    regionZone: 'North-West · Rural PHC',
    chiefComplaint: 'Progressive BP rise across 3 ANC visits with frontal headache and +2 proteinuria',
    v1Sbp: '108',
    v1Dbp: '68',
    v1Weight: '63.0',
    v2Sbp: '118',
    v2Dbp: '76',
    v2Weight: '64.8',
    bpSystolic: '138',
    bpDiastolic: '90',
    weightKg: '67.4',
    hbLevel: '10.8',
    urineProtein: '+2',
    fundalHeight: '31',
    fetalHeartRate: '144',
    maternalPulse: '96',
    lang: 'ha',
    voiceTranscript: 'Ciwon kai mai tsanani, duhun gani da kumburin ƙafa tun jiya',
    symptoms: ['headache', 'vision', 'edema'],
    referralActions: ['mgso4', 'antihypertensive', 'ets_transfer', 'referral_slip', 'danger_counseling'],
    receivingFacility: 'Murtala Muhammad Specialist Hospital · OB-GYN',
    referralNotes: 'Longitudinal DBP jumped +22 mmHg from 1st-trimester baseline with +2 proteinuria. ETS transfer initiated.',
  },
  severe_anemia: {
    patientName: 'Ngozi Eze',
    mrn: 'PHC-EN-1184',
    ageYears: '24',
    gestationalAge: '28',
    gravidaParity: 'G3P2',
    phcCenter: 'Nsukka Peri-Urban PHC, Enugu',
    regionZone: 'South-East · Rural PHC',
    chiefComplaint: 'Marked conjunctival pallor, exertional dyspnea, and dizziness',
    v1Sbp: '106',
    v1Dbp: '66',
    v1Weight: '58.0',
    v2Sbp: '104',
    v2Dbp: '64',
    v2Weight: '59.1',
    bpSystolic: '100',
    bpDiastolic: '62',
    weightKg: '59.8',
    hbLevel: '6.6',
    urineProtein: 'Negative',
    fundalHeight: '26.5',
    fetalHeartRate: '152',
    maternalPulse: '112',
    lang: 'ig',
    voiceTranscript: 'Anya na-atụ m gbaragbara, ike adịghị m',
    symptoms: ['pallor_fatigue'],
    referralActions: ['ets_transfer', 'referral_slip', 'anemia_regimen', 'fetal_doppler'],
    receivingFacility: 'Enugu State Univ Teaching Hospital · Antenatal Emergency',
    referralNotes: 'Hb 6.6 g/dL (severe gestational anemia) with maternal tachycardia (112 bpm). Referred for blood grouping/cross-match & IV iron.',
  },
  poor_data_stockout: {
    patientName: 'Hauwa Musa',
    mrn: 'PHC-BA-0815',
    ageYears: '19',
    gestationalAge: '34',
    gravidaParity: 'G1P0',
    phcCenter: 'Alkaleri Rural PHC, Bauchi',
    regionZone: 'North-East · Rural PHC',
    chiefComplaint: 'First ANC visit (no prior paper card); clinic out of urine dipsticks and Hb cuvettes',
    v1Sbp: '',
    v1Dbp: '',
    v1Weight: '',
    v2Sbp: '',
    v2Dbp: '',
    v2Weight: '',
    bpSystolic: '132',
    bpDiastolic: '86',
    weightKg: '',
    hbLevel: '',
    urineProtein: 'Stockout',
    fundalHeight: '',
    fetalHeartRate: '146',
    maternalPulse: '94',
    lang: 'ha',
    voiceTranscript: 'Ciwon kai kadan da kumburin ƙafa',
    symptoms: ['headache', 'edema'],
    referralActions: ['repeat_bp_urine', 'referral_slip', 'danger_counseling'],
    receivingFacility: 'General Hospital Alkaleri · Antenatal Desk',
    referralNotes: 'Urine dipstick & Hb unavailable at PHC (stockout). Conservative Moderate escalation triggered due to borderline BP + headache/edema.',
  },
  routine_anc: {
    patientName: 'Folake Adeyemi',
    mrn: 'PHC-OY-3092',
    ageYears: '26',
    gestationalAge: '24',
    gravidaParity: 'G1P0',
    phcCenter: 'Agbowo PHC, Ibadan',
    regionZone: 'South-West · Peri-Urban PHC',
    chiefComplaint: 'Scheduled 24-week antenatal checkup; fetal movements active',
    v1Sbp: '110',
    v1Dbp: '70',
    v1Weight: '60.5',
    v2Sbp: '112',
    v2Dbp: '72',
    v2Weight: '61.8',
    bpSystolic: '112',
    bpDiastolic: '72',
    weightKg: '63.0',
    hbLevel: '12.1',
    urineProtein: 'Negative',
    fundalHeight: '24',
    fetalHeartRate: '140',
    maternalPulse: '78',
    lang: 'yo',
    voiceTranscript: 'Ara mi le dáadáa, ọmọ inú n yí',
    symptoms: [],
    referralActions: ['anemia_regimen', 'fetal_doppler', 'danger_counseling'],
    receivingFacility: 'Agbowo PHC · Routine ANC Clinic',
    referralNotes: 'Normotensive, Hb 12.1 g/dL, fundal height matches 24-week gestation. Continue daily IFA.',
  },
};

export const EXAMPLE_CASE: CasePreset = {
  patientName: 'Aisha B. (example)',
  mrn: 'ANC-EX-0142',
  ageYears: '22',
  gestationalAge: '31',
  gravidaParity: 'G2 P1',
  phcCenter: 'Example PHC, Ingawa LGA',
  regionZone: 'North-West · Rural PHC',
  chiefComplaint: 'headache for two days, swelling of face and hands',
  v1Sbp: '112',
  v1Dbp: '72',
  v1Weight: '58.0',
  v2Sbp: '124',
  v2Dbp: '82',
  v2Weight: '60.5',
  bpSystolic: '146',
  bpDiastolic: '96',
  weightKg: '62.0',
  hbLevel: '9.8',
  urineProtein: '+2',
  fundalHeight: '30',
  fetalHeartRate: '148',
  maternalPulse: '92',
  lang: 'ha',
  voiceTranscript: 'Ciwon kai kwana biyu, duhun gani, da kumburin fuska da hannu',
  symptoms: ['headache', 'vision', 'edema'],
  referralActions: ['mgso4', 'antihypertensive', 'ets_transfer', 'referral_slip', 'danger_counseling'],
  receivingFacility: 'Example General Hospital · OB-GYN (Ingawa)',
  referralNotes:
    'Sample preeclampsia case: BP +34/+24 mmHg vs Visit 1 with +2 proteinuria, severe persistent headache, blurred vision, and facial/hand edema. Demonstration data only.',
};

export function createInitialFormState(nurseName = '', nurseId = ''): TriageFormState {
  return {
    patientName: '',
    mrn: '',
    ageYears: '',
    lmpDate: '',
    gestationalAge: '',
    gaManualOverride: false,
    gaUnknownLmpNote: false,
    gravidaParity: '',
    phcCenter: '',
    regionZone: GEOPOLITICAL_ZONES[0],
    chiefComplaint: '',
    v1Sbp: '',
    v1Dbp: '',
    v1Weight: '',
    v2Sbp: '',
    v2Dbp: '',
    v2Weight: '',
    bpSystolic: '',
    bpDiastolic: '',
    weightKg: '',
    hbLevel: '',
    urineProtein: 'Negative',
    fundalHeight: '',
    fetalHeartRate: '',
    maternalPulse: '',
    lang: 'en',
    voiceTranscript: '',
    symptoms: [],
    referralActions: [],
    referralPathway: RISK_META.low.defaultPathway,
    receivingFacility: '',
    referralTimeframe: RISK_META.low.defaultWindow,
    referralNotes: '',
    nurseName,
    nurseId,
    riskOverride: 'auto',
    overrideReason: '',
    nurseAttestation: false,
  };
}
