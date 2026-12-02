import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  GEOPOLITICAL_ZONES,
  LANGUAGE_PACK,
  PHC_PRESETS,
  REFERRAL_ACTIONS,
  REFERRAL_PATHWAYS,
  REFERRAL_TIMEFRAMES,
  RISK_META,
  SYMPTOM_ITEMS,
  BRAND_ASSETS,
} from '../data/clinicalCatalog';
import type {
  ClinicRecord,
  LanguageCode,
  MetricScope,
  RiskEvaluationResult,
  RiskTier,
  TriageFormState,
  UrineProteinValue,
} from '../types/maternal';
import {
  calculateGestationalAgeFromLmp,
  formatTimestamp,
  isSameLocalDay,
  toLocalDateInputString,
} from '../utils/riskEngine';
import { BpTrajectoryChart } from './BpTrajectoryChart';
import { RiskBadge } from './RiskBadge';

interface TriageTrackerViewProps {
  form: TriageFormState;
  evaluation: RiskEvaluationResult;
  isSampleLoaded: boolean;
  activePresetKey: string | null;
  feedbackMessage: string | null;
  feedbackShowJump: boolean;
  records: ClinicRecord[];
  metricScope: MetricScope;
  onMetricScopeChange: (scope: MetricScope) => void;
  onUpdateField: <K extends keyof TriageFormState>(key: K, value: TriageFormState[K]) => void;
  onLmpChange: (value: string) => void;
  onGestationalAgeManualChange: (value: string) => void;
  onToggleSymptom: (id: string) => void;
  onToggleReferralAction: (id: string) => void;
  onApplyLanguagePhrase: (text: string, mapsTo: string[]) => void;
  onVoiceTranscriptChange: (text: string) => void;
  onLoadExampleClick: () => void;
  onApplyPreset: (key: string) => void;
  onResetForm: () => void;
  onSubmitVerification: () => string | null;
}

export const TriageTrackerView: React.FC<TriageTrackerViewProps> = ({
  form,
  evaluation,
  isSampleLoaded,
  activePresetKey,
  feedbackMessage,
  feedbackShowJump,
  records,
  metricScope,
  onMetricScopeChange,
  onUpdateField,
  onLmpChange,
  onGestationalAgeManualChange,
  onToggleSymptom,
  onToggleReferralAction,
  onApplyLanguagePhrase,
  onVoiceTranscriptChange,
  onLoadExampleClick,
  onApplyPreset,
  onResetForm,
  onSubmitVerification,
}) => {
  const formRef = useRef<HTMLFormElement | null>(null);
  const sampleBannerRef = useRef<HTMLDivElement | null>(null);
  const [liveTime, setLiveTime] = useState(() => formatTimestamp(new Date()));
  const [validationError, setValidationError] = useState<string | null>(null);
  const [asrStatus, setAsrStatus] = useState('Offline smart parser active');
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLiveTime(formatTimestamp(new Date()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const lmpMeta = useMemo(() => calculateGestationalAgeFromLmp(form.lmpDate), [form.lmpDate]);
  const maxDate = useMemo(() => toLocalDateInputString(new Date()), []);

  const realRecords = useMemo(() => records.filter((r) => !r.isSample), [records]);
  const sampleCount = useMemo(() => records.filter((r) => Boolean(r.isSample)).length, [records]);
  const scopedRecords = useMemo(
    () =>
      metricScope === 'daily'
        ? realRecords.filter((r) => isSameLocalDay(r.verifiedAtIso || r.verifiedAt))
        : realRecords,
    [metricScope, realRecords],
  );

  const jumpToForm = () => {
    const target = isSampleLoaded && sampleBannerRef.current ? sampleBannerRef.current : formRef.current;
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    if (feedbackMessage && feedbackShowJump && window.innerWidth <= 1080) {
      jumpToForm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feedbackMessage, activePresetKey, isSampleLoaded]);

  const handleVoiceCapture = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      setAsrStatus('Speech API unavailable offline — tap phrases or type symptom note');
      return;
    }
    const recognition = new SpeechRec();
    recognition.lang =
      form.lang === 'ha' ? 'ha-NG' : form.lang === 'yo' ? 'yo-NG' : form.lang === 'ig' ? 'ig-NG' : 'en-NG';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    setAsrStatus(`Listening (${LANGUAGE_PACK[form.lang].label})...`);
    setIsListening(true);

    recognition.onresult = (evt) => {
      const spoken = evt.results[0][0].transcript;
      const combined = form.voiceTranscript ? `${form.voiceTranscript} ${spoken}` : spoken;
      onVoiceTranscriptChange(combined);
    };
    recognition.onerror = () => {
      setAsrStatus('Microphone unavailable — use quick local-language phrases or type');
    };
    recognition.onend = () => {
      setIsListening(false);
      setAsrStatus('Offline smart parser active');
    };
    try {
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = onSubmitVerification();
    setValidationError(err);
  };

  const flagColorClass = (level: '' | 'warn' | 'alert') => {
    if (level === 'alert') return 'text-red-700 font-semibold';
    if (level === 'warn') return 'text-amber-700 font-semibold';
    return 'text-slate-500 font-medium';
  };

  const allDqIssues = [
    ...evaluation.dataQuality.anomalies,
    ...evaluation.dataQuality.warnings,
    ...evaluation.dataQuality.missingFields,
  ];

  const dqBannerStyle =
    evaluation.dataQuality.status === 'error'
      ? 'border-red-300 bg-red-50 text-red-900'
      : evaluation.dataQuality.status === 'warn'
        ? 'border-amber-300 bg-amber-50 text-amber-900'
        : 'border-emerald-300 bg-emerald-50 text-emerald-900';

  const dqTitle =
    evaluation.dataQuality.status === 'error'
      ? 'Data Quality Alert: Implausible Reading'
      : evaluation.dataQuality.status === 'warn'
        ? evaluation.dataQuality.warnings.length > 0 && evaluation.dataQuality.missingFields.length === 0
          ? 'Input Validation Warning · Statistical Outlier'
          : 'Partial Data · Conservative Safety Mode Active'
        : 'Data Quality: Complete & Plausible';

  const dqSummary =
    evaluation.dataQuality.status === 'error'
      ? 'Verify and correct highlighted vitals before logging clinical decision.'
      : evaluation.dataQuality.status === 'warn'
        ? evaluation.dataQuality.warnings.length > 0 && evaluation.dataQuality.missingFields.length === 0
          ? 'Check highlighted maternal age for possible data-entry errors before logging.'
          : 'Missing labs or prior baseline handled via missingness-aware fallback; clinician review advised.'
        : 'All longitudinal and current antenatal parameters validated within physiological bounds.';

  const riskMeta = RISK_META[evaluation.finalTier];
  const presetOrder = [
    { key: 'preeclampsia_spike', label: 'Silent Preeclampsia Spike' },
    { key: 'severe_anemia', label: 'Severe Anemia' },
    { key: 'poor_data_stockout', label: 'Stockout / Poor Data Edge Case' },
    { key: 'routine_anc', label: 'Routine ANC Visit' },
  ];

  return (
    <section aria-label="Pregnancy and Maternal Health Tracker">
      {/* Page Header & Preset Bar */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-white [text-wrap:balance]">
            MamaCare Pro · Pregnancy &amp; Maternal Health Tracker
          </h1>
          <p className="mt-1.5 text-sm text-teal-100/85 max-w-3xl">
            Offline antenatal care &amp; smart tracking for nurses and CHEWs: monitor longitudinal BP, hemoglobin, proteinuria, and multilingual symptoms aligned with FMOH &amp; WHO guidelines.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            id="loadExampleCaseBtn"
            onClick={onLoadExampleClick}
            className="min-h-[40px] rounded-lg bg-gradient-to-r from-[#db6482] to-[#c24162] px-3.5 py-2 text-xs sm:text-sm font-bold text-white shadow-sm hover:from-[#e47994] hover:to-[#d34e6f] transition-colors whitespace-nowrap shrink-0"
          >
            Load example case (sample data)
          </button>
          <span className="text-xs font-semibold text-[#efd08c] ml-1">PHC Sample Cases:</span>
          {presetOrder.map((p) => {
            const pressed = activePresetKey === p.key;
            return (
              <button
                key={p.key}
                type="button"
                aria-pressed={pressed}
                onClick={() => onApplyPreset(p.key)}
                className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  pressed
                    ? 'border-[#efd08c] bg-gradient-to-r from-[#dfb35c] to-[#c8963e] text-[#062522]'
                    : 'border-[#dfb35c]/45 bg-white/5 text-[#efd08c] hover:bg-[#dfb35c]/15'
                }`}
              >
                {p.label}
              </button>
            );
          })}
          <button
            type="button"
            id="resetFormBtn"
            onClick={onResetForm}
            className="min-h-[38px] rounded-lg border border-white/25 bg-white/5 px-3 py-1.5 text-xs font-semibold text-teal-100 hover:bg-white/15 transition-colors whitespace-nowrap shrink-0"
          >
            Clear Form
          </button>
        </div>
      </div>

      {/* Inline Preset Feedback Bar */}
      {feedbackMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#dfb35c] bg-[#0e4842] px-4 py-2.5 text-sm font-semibold text-amber-100"
        >
          <span>{feedbackMessage}</span>
          {feedbackShowJump && (
            <button
              type="button"
              onClick={jumpToForm}
              className="min-h-[36px] rounded-lg bg-[#dfb35c] px-3 py-1 text-xs font-bold text-[#062522] hover:bg-[#efd08c]"
            >
              View Form &darr;
            </button>
          )}
        </div>
      )}

      {/* Sample Case Banner */}
      {isSampleLoaded && (
        <div
          ref={sampleBannerRef}
          role="status"
          aria-live="polite"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border-2 border-amber-500 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-900 scroll-mt-20"
        >
          <span>Sample case. Not a real patient. For demonstration only.</span>
          <span className="rounded border border-amber-600 bg-amber-100 px-2 py-0.5 font-mono-tabular text-xs font-bold text-amber-900">
            SAMPLE
          </span>
        </div>
      )}

      {/* Daily / Total Summary Bar */}
      <div className="mb-5 rounded-xl border border-[#dfb35c]/35 bg-[#0e4842]/90 p-3.5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="text-xs font-semibold text-[#efd08c]">
            Clinic Activity Overview ({metricScope === 'daily' ? 'Today — Daily' : 'All Saved Visits — Total'})
          </div>
          <div className="inline-flex rounded-lg border border-white/15 bg-[#062522] p-0.5" role="group" aria-label="Metric Scope Toggle">
            <button
              type="button"
              onClick={() => onMetricScopeChange('daily')}
              aria-pressed={metricScope === 'daily'}
              className={`min-h-[32px] rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                metricScope === 'daily' ? 'bg-[#dfb35c] text-[#062522]' : 'text-teal-100/80 hover:text-white'
              }`}
            >
              Daily
            </button>
            <button
              type="button"
              onClick={() => onMetricScopeChange('total')}
              aria-pressed={metricScope === 'total'}
              className={`min-h-[32px] rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                metricScope === 'total' ? 'bg-[#dfb35c] text-[#062522]' : 'text-teal-100/80 hover:text-white'
              }`}
            >
              Total
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-lg border border-white/10 bg-[#062522]/75 px-3.5 py-2.5">
            <div className="text-xs text-teal-100/75 font-medium">
              {metricScope === 'daily' ? 'Daily Verified Visits' : 'Total Verified Visits'}
            </div>
            <div className="mt-0.5 text-xl font-bold font-mono-tabular text-[#efd08c]">{scopedRecords.length}</div>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#062522]/75 px-3.5 py-2.5">
            <div className="text-xs text-teal-100/75 font-medium">High Risk Alerts</div>
            <div className="mt-0.5 text-xl font-bold font-mono-tabular text-rose-300">
              {scopedRecords.filter((r) => r.finalRisk === 'high').length}
            </div>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#062522]/75 px-3.5 py-2.5">
            <div className="text-xs text-teal-100/75 font-medium">Moderate Risk</div>
            <div className="mt-0.5 text-xl font-bold font-mono-tabular text-amber-300">
              {scopedRecords.filter((r) => r.finalRisk === 'moderate').length}
            </div>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#062522]/75 px-3.5 py-2.5">
            <div className="text-xs text-teal-100/75 font-medium">Pending Referral</div>
            <div className="mt-0.5 text-xl font-bold font-mono-tabular text-teal-200">
              {scopedRecords.filter((r) => r.referralStatus === 'Pending Referral').length}
            </div>
          </div>
        </div>
        {sampleCount > 0 && (
          <div className="mt-2.5 text-xs text-amber-200">
            <strong>Demo:</strong> {sampleCount} sample {sampleCount === 1 ? 'record' : 'records'} in queue (tagged{' '}
            <strong>SAMPLE</strong>) — excluded from real Daily &amp; Total clinic metrics above.
          </div>
        )}
      </div>

      {/* Clinical Reference & Maternal Visual Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <article className="grid grid-cols-[104px_1fr] gap-3.5 items-center rounded-xl border border-[#dfb35c]/40 bg-[#0e4842] p-3 text-white">
          <div className="w-[104px] h-[82px] rounded-lg overflow-hidden border border-[#dfb35c]/35 bg-[#062522] shrink-0">
            <img
              src={BRAND_ASSETS.bpMonitor}
              alt="Digital and aneroid maternal blood pressure monitor with rose-gold stethoscope"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#efd08c]">Blood Pressure &amp; Auscultation</h2>
            <p className="mt-1 text-xs text-teal-100/80 leading-relaxed">
              Rest mother 5 min seated. Flag BP &ge; 140/90 mmHg or a progressive DBP rise &ge; 15 mmHg across visits.
            </p>
          </div>
        </article>

        <article className="grid grid-cols-[104px_1fr] gap-3.5 items-center rounded-xl border border-[#dfb35c]/40 bg-[#0e4842] p-3 text-white">
          <div className="w-[104px] h-[82px] rounded-lg overflow-hidden border border-[#dfb35c]/35 bg-[#062522] shrink-0">
            <img
              src={BRAND_ASSETS.labDiagnostics}
              alt="Antenatal urinalysis protein dipstick bottle, portable hemoglobin meter, and prenatal supplements"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#efd08c]">Urinalysis &amp; Hemoglobin Screening</h2>
            <p className="mt-1 text-xs text-teal-100/80 leading-relaxed">
              Screen proteinuria (+1 to +3) and Hb (&lt;7.0 g/dL severe). Conservative safety triggers on stockouts.
            </p>
          </div>
        </article>

        <article className="grid grid-cols-[104px_1fr] gap-3.5 items-center rounded-xl border border-[#dfb35c]/40 bg-[#0e4842] p-3 text-white">
          <div className="w-[104px] h-[82px] rounded-lg overflow-hidden border border-[#dfb35c]/35 bg-[#062522] shrink-0">
            <img
              src={BRAND_ASSETS.pregnancyAnatomy}
              alt="Anatomical illustration of third-trimester pregnant uterus, cephalic fetus, and fundal height tape"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#efd08c]">Pregnancy Anatomy &amp; Fundal Height</h2>
            <p className="mt-1 text-xs text-teal-100/80 leading-relaxed">
              Measure symphysis-to-fundus in cm. Between 20–36 wks, expect Fundal Height &approx; Gestational Age (&plusmn;2 cm).
            </p>
          </div>
        </article>
      </div>

      {/* Main 2-Column Clinical Workspace */}
      <form
        ref={formRef}
        id="triageForm"
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.32fr)_minmax(360px,0.98fr)] gap-6 items-start scroll-mt-20"
      >
        {/* Left Column */}
        <div className="rounded-xl border border-[#c8963e] bg-white shadow-sm overflow-hidden">
          {/* 01. Intake */}
          <div className="p-5 sm:p-6">
            <h2 className="text-base font-bold text-slate-900">01. Maternal Antenatal Intake</h2>
            <p className="mt-1 mb-4 text-xs sm:text-sm text-slate-500">
              Record ANC card identifiers, gestational age, and primary health center context.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700" htmlFor="patientName">
                  Patient Full Name
                </label>
                <input
                  id="patientName"
                  type="text"
                  value={form.patientName}
                  onChange={(e) => onUpdateField('patientName', e.target.value)}
                  placeholder="e.g. Amina Danjuma"
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0b3b36] focus:outline-none focus:ring-2 focus:ring-[#dfb35c]"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700" htmlFor="mrn">
                  ANC Card / MRN ID
                </label>
                <input
                  id="mrn"
                  type="text"
                  value={form.mrn}
                  onChange={(e) => onUpdateField('mrn', e.target.value)}
                  placeholder="e.g. PHC-KN-2041"
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono-tabular text-sm text-slate-900 focus:border-[#0b3b36] focus:outline-none focus:ring-2 focus:ring-[#dfb35c]"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="flex items-baseline justify-between text-xs font-semibold text-slate-700" htmlFor="ageYears">
                  <span>Maternal Age</span>
                  <span className="text-[11px] font-normal text-slate-500">years</span>
                </label>
                <input
                  id="ageYears"
                  type="number"
                  min={12}
                  max={55}
                  value={form.ageYears}
                  onChange={(e) => onUpdateField('ageYears', e.target.value)}
                  placeholder="28"
                  aria-describedby="flagAge"
                  aria-invalid={evaluation.ageFlag.isOutlier ? 'true' : undefined}
                  className={`min-h-[40px] rounded-lg border px-3 py-2 tabular-nums text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#dfb35c] ${
                    evaluation.ageFlag.isOutlier
                      ? 'border-amber-600 bg-amber-50'
                      : 'border-slate-300 bg-white'
                  }`}
                  required
                />
                <span id="flagAge" role="status" aria-live="polite" className={`text-[11px] min-h-[16px] ${flagColorClass(evaluation.ageFlag.level)}`}>
                  {evaluation.ageFlag.text}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700" htmlFor="lmpDate">
                  Last Menstrual Period (LMP)
                </label>
                <input
                  id="lmpDate"
                  type="date"
                  max={maxDate}
                  value={form.lmpDate}
                  onChange={(e) => onLmpChange(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono-tabular text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#dfb35c]"
                />
                <span className={`text-[11px] min-h-[16px] ${flagColorClass(lmpMeta.flagLevel)}`}>
                  {form.gaUnknownLmpNote ? 'LMP unknown (poor-data case)' : lmpMeta.flagText}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <label className="flex items-baseline justify-between text-xs font-semibold text-slate-700" htmlFor="gestationalAge">
                  <span>Est. Gestational Age</span>
                  <span className="text-[11px] font-normal text-slate-500">weeks</span>
                </label>
                <input
                  id="gestationalAge"
                  type="number"
                  min={4}
                  max={43}
                  value={form.gestationalAge}
                  onChange={(e) => onGestationalAgeManualChange(e.target.value)}
                  placeholder="32"
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 tabular-nums text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#dfb35c]"
                  required
                />
                <span className={`text-[11px] min-h-[16px] ${form.gaUnknownLmpNote || form.gaManualOverride ? 'text-amber-700 font-semibold' : 'text-slate-500'}`}>
                  {form.gaUnknownLmpNote
                    ? 'Estimated manually (LMP unknown)'
                    : form.lmpDate
                      ? form.gaManualOverride
                        ? 'Manually adjusted over LMP'
                        : 'Auto-calculated from LMP'
                      : 'Auto-calculated from LMP or manual'}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700" htmlFor="gravidaParity">
                  Gravida / Parity
                </label>
                <input
                  id="gravidaParity"
                  type="text"
                  value={form.gravidaParity}
                  onChange={(e) => onUpdateField('gravidaParity', e.target.value)}
                  placeholder="e.g. G2 P1"
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#dfb35c]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700" htmlFor="phcCenter">
                  PHC Facility / LGA
                </label>
                <input
                  id="phcCenter"
                  type="text"
                  value={form.phcCenter}
                  onChange={(e) => onUpdateField('phcCenter', e.target.value)}
                  placeholder="e.g. Tudun Wada PHC, Kano"
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#dfb35c]"
                />
              </div>

              <div className="flex flex-col gap-1 sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700" htmlFor="regionZone">
                  Geopolitical Zone &amp; Tier
                </label>
                <select
                  id="regionZone"
                  value={form.regionZone}
                  onChange={(e) => onUpdateField('regionZone', e.target.value)}
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#dfb35c]"
                >
                  {GEOPOLITICAL_ZONES.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1 col-span-full">
                <label className="text-xs font-semibold text-slate-700" htmlFor="chiefComplaint">
                  Chief Presenting Reason / Visit Note
                </label>
                <input
                  id="chiefComplaint"
                  type="text"
                  value={form.chiefComplaint}
                  onChange={(e) => onUpdateField('chiefComplaint', e.target.value)}
                  placeholder="e.g. Routine 32-week ANC visit; patient reports frontal headache and ankle swelling"
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#dfb35c]"
                  required
                />
              </div>
            </div>
          </div>

          {/* 02. Longitudinal Multi-Visit Vitals */}
          <div className="border-t border-slate-200 p-5 sm:p-6">
            <h2 className="text-base font-bold text-slate-900">02. Longitudinal Multi-Visit Vitals &amp; Labs</h2>
            <p className="mt-1 mb-4 text-xs sm:text-sm text-slate-500">
              Enter prior antenatal visit baselines alongside today&apos;s readings to catch progressive blood pressure spikes early.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 mb-4">
              <div>
                <div className="text-xs font-bold text-[#0b3b36] mb-2">Prior Visit 1 (Baseline)</div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-600" htmlFor="v1Sbp">SBP</label>
                    <input
                      id="v1Sbp"
                      type="number"
                      value={form.v1Sbp}
                      onChange={(e) => onUpdateField('v1Sbp', e.target.value)}
                      placeholder="108"
                      className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-tabular text-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-600" htmlFor="v1Dbp">DBP</label>
                    <input
                      id="v1Dbp"
                      type="number"
                      value={form.v1Dbp}
                      onChange={(e) => onUpdateField('v1Dbp', e.target.value)}
                      placeholder="68"
                      className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-tabular text-sm"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1 mt-2">
                  <label className="text-xs font-semibold text-slate-600" htmlFor="v1Weight">Weight (kg)</label>
                  <input
                    id="v1Weight"
                    type="number"
                    step="0.1"
                    value={form.v1Weight}
                    onChange={(e) => onUpdateField('v1Weight', e.target.value)}
                    placeholder="63.0"
                    className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-tabular text-sm"
                  />
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-[#0b3b36] mb-2">Prior Visit 2 (Last Visit)</div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-600" htmlFor="v2Sbp">SBP</label>
                    <input
                      id="v2Sbp"
                      type="number"
                      value={form.v2Sbp}
                      onChange={(e) => onUpdateField('v2Sbp', e.target.value)}
                      placeholder="118"
                      className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-tabular text-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-600" htmlFor="v2Dbp">DBP</label>
                    <input
                      id="v2Dbp"
                      type="number"
                      value={form.v2Dbp}
                      onChange={(e) => onUpdateField('v2Dbp', e.target.value)}
                      placeholder="76"
                      className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-tabular text-sm"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1 mt-2">
                  <label className="text-xs font-semibold text-slate-600" htmlFor="v2Weight">Weight (kg)</label>
                  <input
                    id="v2Weight"
                    type="number"
                    step="0.1"
                    value={form.v2Weight}
                    onChange={(e) => onUpdateField('v2Weight', e.target.value)}
                    placeholder="64.5"
                    className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-tabular text-sm"
                  />
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-[#9f2d4b] mb-2">Today&apos;s Current Visit</div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-600" htmlFor="bpSystolic">SBP</label>
                    <input
                      id="bpSystolic"
                      type="number"
                      value={form.bpSystolic}
                      onChange={(e) => onUpdateField('bpSystolic', e.target.value)}
                      placeholder="136"
                      className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-tabular text-sm"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-600" htmlFor="bpDiastolic">DBP</label>
                    <input
                      id="bpDiastolic"
                      type="number"
                      value={form.bpDiastolic}
                      onChange={(e) => onUpdateField('bpDiastolic', e.target.value)}
                      placeholder="88"
                      className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-tabular text-sm"
                      required
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1 mt-2">
                  <label className="text-xs font-semibold text-slate-600" htmlFor="weightKg">Weight (kg)</label>
                  <input
                    id="weightKg"
                    type="number"
                    step="0.1"
                    value={form.weightKg}
                    onChange={(e) => onUpdateField('weightKg', e.target.value)}
                    placeholder="67.2"
                    className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-tabular text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <div className="flex flex-col gap-1">
                <label className="flex items-baseline justify-between text-xs font-semibold text-slate-700" htmlFor="hbLevel">
                  <span>Hemoglobin (Hb)</span>
                  <span className="text-[11px] font-normal text-slate-500">g/dL</span>
                </label>
                <input
                  id="hbLevel"
                  type="number"
                  step="0.1"
                  min={2}
                  max={20}
                  value={form.hbLevel}
                  onChange={(e) => onUpdateField('hbLevel', e.target.value)}
                  placeholder="11.2"
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono-tabular text-sm"
                />
                <span className={`text-[11px] min-h-[16px] ${flagColorClass(evaluation.hbFlag.level)}`}>
                  {evaluation.hbFlag.text}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700" htmlFor="urineProtein">
                  Urinalysis Protein
                </label>
                <select
                  id="urineProtein"
                  value={form.urineProtein}
                  onChange={(e) => onUpdateField('urineProtein', e.target.value as UrineProteinValue)}
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="Negative">Negative</option>
                  <option value="Trace">Trace</option>
                  <option value="+1">+1 (Mild proteinuria)</option>
                  <option value="+2">+2 (Significant proteinuria)</option>
                  <option value="+3">+3 (Severe proteinuria)</option>
                  <option value="Stockout">Not Available (Strip Stockout)</option>
                </select>
                <span className={`text-[11px] min-h-[16px] ${flagColorClass(evaluation.proteinFlag.level)}`}>
                  {evaluation.proteinFlag.text}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <label className="flex items-baseline justify-between text-xs font-semibold text-slate-700" htmlFor="fundalHeight">
                  <span>Fundal Height</span>
                  <span className="text-[11px] font-normal text-slate-500">cm</span>
                </label>
                <input
                  id="fundalHeight"
                  type="number"
                  step="0.5"
                  min={8}
                  max={48}
                  value={form.fundalHeight}
                  onChange={(e) => onUpdateField('fundalHeight', e.target.value)}
                  placeholder="31"
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono-tabular text-sm"
                />
                <span className={`text-[11px] min-h-[16px] ${flagColorClass(evaluation.fundalFlag.level)}`}>
                  {evaluation.fundalFlag.text}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <label className="flex items-baseline justify-between text-xs font-semibold text-slate-700" htmlFor="fetalHeartRate">
                  <span>Fetal Heart Rate</span>
                  <span className="text-[11px] font-normal text-slate-500">bpm</span>
                </label>
                <input
                  id="fetalHeartRate"
                  type="number"
                  min={40}
                  max={220}
                  value={form.fetalHeartRate}
                  onChange={(e) => onUpdateField('fetalHeartRate', e.target.value)}
                  placeholder="142"
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono-tabular text-sm"
                />
                <span id="flagFhr" className={`text-[11px] min-h-[16px] ${flagColorClass(evaluation.fhrFlag.level)}`}>
                  {evaluation.fhrFlag.text}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <label className="flex items-baseline justify-between text-xs font-semibold text-slate-700" htmlFor="maternalPulse">
                  <span>Maternal Pulse</span>
                  <span className="text-[11px] font-normal text-slate-500">bpm</span>
                </label>
                <input
                  id="maternalPulse"
                  type="number"
                  min={35}
                  max={200}
                  value={form.maternalPulse}
                  onChange={(e) => onUpdateField('maternalPulse', e.target.value)}
                  placeholder="84"
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono-tabular text-sm"
                />
                <span className={`text-[11px] min-h-[16px] ${flagColorClass(evaluation.pulseFlag.level)}`}>
                  {evaluation.pulseFlag.text}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700" htmlFor="bpTrendSummary">
                  BP Longitudinal Delta
                </label>
                <input
                  id="bpTrendSummary"
                  type="text"
                  readOnly
                  value={evaluation.bpDeltaText}
                  className="min-h-[40px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tabular text-sm text-slate-800"
                />
                <span className={`text-[11px] min-h-[16px] ${flagColorClass(evaluation.bpDeltaFlag.level)}`}>
                  {evaluation.bpDeltaFlag.text}
                </span>
              </div>
            </div>
          </div>

          {/* 03. Multilingual Symptom & Voice Note Intake */}
          <div className="border-t border-slate-200 p-5 sm:p-6">
            <h2 className="text-base font-bold text-slate-900">03. Multilingual Symptom &amp; Voice Note Intake</h2>
            <p className="mt-1 mb-4 text-xs sm:text-sm text-slate-500">
              Capture symptoms in English, Hausa, Yoruba, or Igbo. Smart phrase matching maps local danger phrases directly into structured clinical risk indicators.
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1" role="group" aria-label="Intake Language">
                {(['en', 'ha', 'yo', 'ig'] as LanguageCode[]).map((code) => {
                  const active = form.lang === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      data-lang={code}
                      aria-pressed={active}
                      onClick={() => onUpdateField('lang', code)}
                      className={`min-h-[36px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                        active ? 'bg-[#0b3b36] text-[#efd08c]' : 'text-slate-700 hover:text-slate-900'
                      }`}
                    >
                      {LANGUAGE_PACK[code].label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleVoiceCapture}
                className="min-h-[38px] rounded-lg border border-[#c8963e] bg-[#0b3b36] px-3.5 py-1.5 text-xs font-semibold text-[#efd08c] hover:bg-[#125850] transition-colors"
              >
                {isListening ? 'Listening...' : 'Start Voice Dictation'}
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mb-3">
              {LANGUAGE_PACK[form.lang].phrases.map((phrase, idx) => (
                <button
                  key={`${form.lang}-${idx}`}
                  type="button"
                  onClick={() => onApplyLanguagePhrase(phrase.text, phrase.mapsTo)}
                  className="min-h-[36px] rounded-lg border border-[#dfb35c]/70 bg-[#fbf5e6] px-3 py-1.5 text-left text-xs font-semibold text-slate-800 hover:border-[#c24162] transition-colors"
                >
                  {LANGUAGE_PACK[form.lang].label}: &ldquo;{phrase.text}&rdquo;
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-1 mb-4">
              <label className="flex items-baseline justify-between text-xs font-semibold text-slate-700" htmlFor="voiceTranscript">
                <span>Transcribed Patient Symptom Note</span>
                <span className="text-[11px] font-normal text-slate-500">{asrStatus}</span>
              </label>
              <textarea
                id="voiceTranscript"
                value={form.voiceTranscript}
                onChange={(e) => onVoiceTranscriptChange(e.target.value)}
                placeholder="Speak, paste, or tap a local-language symptom phrase above to auto-extract clinical features..."
                className="min-h-[76px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#dfb35c]"
              />
            </div>

            <div id="symptomCheckGrid" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SYMPTOM_ITEMS.map((item) => {
                const checked = form.symptoms.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-2.5 rounded-lg border p-2.5 cursor-pointer transition-colors min-h-[44px] ${
                      checked
                        ? 'border-rose-300 bg-rose-50'
                        : 'border-slate-200 bg-slate-50 hover:border-[#dfb35c] hover:bg-white'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleSymptom(item.id)}
                      className="mt-0.5 h-4 w-4 accent-[#c24162] shrink-0"
                    />
                    <span>
                      <span className="block text-xs font-bold text-slate-900">{item.label}</span>
                      <span className="block text-[11px] text-slate-500 mt-0.5">{item.meta}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Risk Stratification, Referral & Verification */}
        <div className="rounded-xl border border-[#c8963e] bg-white shadow-sm overflow-hidden lg:sticky lg:top-20">
          {/* 04. Risk Stratification */}
          <div className="p-5 sm:p-6">
            <h2 className="text-base font-bold text-slate-900">04. Smart Risk Stratification &amp; Drivers</h2>
            <p className="mt-1 mb-4 text-xs sm:text-sm text-slate-500">
              Longitudinal smart tracking aligned with Nigerian FMOH &amp; WHO antenatal criteria.
            </p>

            <div className="flex items-center justify-between gap-3 rounded-lg border border-[#dfb35c]/70 bg-[#0b3b36] px-4 py-3 text-white mb-3.5">
              <div>
                <div className="text-[11px] font-medium text-teal-100/80">MamaCare Pro Risk Tier</div>
                <div id="riskTierHeadline" className="text-sm font-bold text-[#efd08c] mt-0.5">
                  {riskMeta.headline}
                  {form.riskOverride !== 'auto' ? ' (Nurse Override)' : ''}
                </div>
              </div>
              <div id="riskBadgePreview">
                <RiskBadge tier={evaluation.finalTier} />
              </div>
            </div>

            <div className={`rounded-lg border p-3 text-xs mb-4 ${dqBannerStyle}`}>
              <div className="flex items-center justify-between gap-2 font-bold mb-1">
                <span>{dqTitle}</span>
                <span className="font-mono-tabular">{evaluation.dataQuality.completenessPct}% Complete</span>
              </div>
              <div>{dqSummary}</div>
              {allDqIssues.length > 0 && (
                <ul className="mt-1.5 list-disc pl-4 space-y-0.5">
                  {allDqIssues.map((txt) => (
                    <li key={txt}>{txt}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="text-xs font-semibold text-slate-500 mb-2">
              Top Clinical Risk Drivers (Smart Feature Attribution)
            </div>
            <div id="shapDriversList" className="space-y-2 mb-4">
              {evaluation.drivers.map((d) => {
                const pct = Math.min(100, Math.round((d.weight / 0.45) * 100));
                return (
                  <div key={d.label} className="grid grid-cols-[minmax(0,1fr)_82px_48px] items-center gap-2.5 text-xs">
                    <span className="text-slate-800 font-medium truncate" title={d.label}>
                      {d.label}
                    </span>
                    <div className="h-2 rounded bg-slate-100 border border-slate-200 overflow-hidden">
                      <div
                        className={`h-full ${
                          d.high
                            ? 'bg-gradient-to-r from-[#db6482] to-[#991b1b]'
                            : 'bg-gradient-to-r from-[#dfb35c] to-[#0b3b36]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="font-mono-tabular text-right font-bold text-slate-900">
                      +{d.weight.toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>

            <BpTrajectoryChart
              v1Sbp={form.v1Sbp}
              v1Dbp={form.v1Dbp}
              v2Sbp={form.v2Sbp}
              v2Dbp={form.v2Dbp}
              bpSystolic={form.bpSystolic}
              bpDiastolic={form.bpDiastolic}
            />
          </div>

          {/* 05. Referral Actions */}
          <div className="border-t border-slate-200 p-5 sm:p-6">
            <h2 className="text-base font-bold text-slate-900">05. Referral Actions &amp; FMOH Protocol</h2>
            <p className="mt-1 mb-4 text-xs sm:text-sm text-slate-500">
              Select referral disposition and immediate nurse/CHEW interventions.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div className="flex flex-col gap-1 col-span-full">
                <label className="text-xs font-semibold text-slate-700" htmlFor="referralPathway">
                  Primary Referral Pathway
                </label>
                <select
                  id="referralPathway"
                  value={form.referralPathway}
                  onChange={(e) => onUpdateField('referralPathway', e.target.value)}
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {REFERRAL_PATHWAYS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700" htmlFor="receivingFacility">
                  Receiving Hospital / Unit
                </label>
                <input
                  id="receivingFacility"
                  type="text"
                  value={form.receivingFacility}
                  onChange={(e) => onUpdateField('receivingFacility', e.target.value)}
                  placeholder="e.g. Specialist Hospital · OB-GYN"
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700" htmlFor="referralTimeframe">
                  Referral Urgency Window
                </label>
                <select
                  id="referralTimeframe"
                  value={form.referralTimeframe}
                  onChange={(e) => onUpdateField('referralTimeframe', e.target.value)}
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {REFERRAL_TIMEFRAMES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
              {REFERRAL_ACTIONS.map((item) => {
                const checked = form.referralActions.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-2.5 rounded-lg border p-2.5 cursor-pointer transition-colors min-h-[44px] ${
                      checked
                        ? 'border-teal-600 bg-teal-50/70'
                        : 'border-slate-200 bg-slate-50 hover:border-[#dfb35c] hover:bg-white'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleReferralAction(item.id)}
                      className="mt-0.5 h-4 w-4 accent-[#0b3b36] shrink-0"
                    />
                    <span>
                      <span className="block text-xs font-bold text-slate-900">{item.label}</span>
                      <span className="block text-[11px] text-slate-500 mt-0.5">{item.meta}</span>
                    </span>
                  </label>
                );
              })}
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-700" htmlFor="referralNotes">
                Clinician Referral &amp; Counseling Notes
              </label>
              <textarea
                id="referralNotes"
                value={form.referralNotes}
                onChange={(e) => onUpdateField('referralNotes', e.target.value)}
                placeholder="Document transport arrangement, initial medication given, or birth companion counseling..."
                className="min-h-[72px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* 06. Human-in-the-Loop Verification */}
          <div className="border-t border-slate-200 p-5 sm:p-6">
            <h2 className="text-base font-bold text-slate-900">06. Human-in-the-Loop Verification</h2>
            <p className="mt-1 mb-4 text-xs sm:text-sm text-slate-500">
              MamaCare Pro is a smart tracking and decision-support tool. Nurse/CHEW verification with timestamp is mandatory before local storage.
            </p>

            <div className="rounded-lg border border-[#dfb35c]/60 bg-[#0b3b36] p-4 text-white space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-[#efd08c]" htmlFor="nurseName">
                    Nurse / CHEW Name
                  </label>
                  <input
                    id="nurseName"
                    type="text"
                    value={form.nurseName}
                    onChange={(e) => onUpdateField('nurseName', e.target.value)}
                    placeholder="e.g. Nurse Zainab Bello"
                    className="min-h-[40px] rounded-lg border border-white/20 bg-white px-3 py-2 text-sm text-slate-900"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-[#efd08c]" htmlFor="nurseId">
                    Staff / CHEW ID
                  </label>
                  <input
                    id="nurseId"
                    type="text"
                    value={form.nurseId}
                    onChange={(e) => onUpdateField('nurseId', e.target.value)}
                    placeholder="e.g. CHEW-NG-402"
                    className="min-h-[40px] rounded-lg border border-white/20 bg-white px-3 py-2 font-mono-tabular text-sm text-slate-900"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-[#efd08c]" htmlFor="riskOverride">
                  Clinical Judgment Confirmation
                </label>
                <select
                  id="riskOverride"
                  value={form.riskOverride}
                  onChange={(e) => onUpdateField('riskOverride', e.target.value as 'auto' | RiskTier)}
                  className="min-h-[40px] rounded-lg border border-white/20 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="auto">Accept Calculated Risk Tier</option>
                  <option value="high">Override &rarr; High Risk (Urgent Referral)</option>
                  <option value="moderate">Override &rarr; Moderate Risk (Close Monitoring)</option>
                  <option value="low">Override &rarr; Low Risk (Routine ANC)</option>
                </select>
              </div>

              {form.riskOverride !== 'auto' && (
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-[#efd08c]" htmlFor="overrideReason">
                    Override Justification (Required)
                  </label>
                  <input
                    id="overrideReason"
                    type="text"
                    value={form.overrideReason}
                    onChange={(e) => onUpdateField('overrideReason', e.target.value)}
                    placeholder="Clinical reason for adjusting calculated risk..."
                    className="min-h-[40px] rounded-lg border border-white/20 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
              )}

              <div className="flex items-center justify-between gap-3 rounded-lg border border-[#dfb35c]/35 bg-[#062522] px-3 py-2.5 text-xs">
                <span className="font-semibold text-[#efd08c]">Confirmation Timestamp</span>
                <span className="font-mono-tabular font-bold text-white">{liveTime}</span>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-teal-50 cursor-pointer" htmlFor="nurseAttestation">
                <input
                  id="nurseAttestation"
                  type="checkbox"
                  checked={form.nurseAttestation}
                  onChange={(e) => onUpdateField('nurseAttestation', e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#dfb35c] shrink-0"
                />
                <span>
                  I confirm I directly examined this pregnant patient, verified vitals and symptoms, and approve the logged risk tier and referral actions.
                </span>
              </label>

              {validationError && (
                <div role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-900">
                  {validationError}
                </div>
              )}

              <button
                type="submit"
                id="verifySaveBtn"
                className="w-full min-h-[46px] rounded-lg bg-gradient-to-r from-[#dfb35c] to-[#c8963e] px-4 py-2.5 text-sm font-bold text-[#062522] hover:from-[#efd08c] hover:to-[#dfb35c] transition-colors"
              >
                Verify &amp; Log Clinical Decision
              </button>
            </div>
          </div>
        </div>
      </form>
    </section>
  );
};
