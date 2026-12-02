import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BRAND_ASSETS,
  createInitialFormState,
  EXAMPLE_CASE,
  LANGUAGE_PACK,
  PHC_PRESETS,
  REFERRAL_ACTIONS,
  RISK_META,
  SYMPTOM_ITEMS,
} from './data/clinicalCatalog';
import type {
  AppViewTab,
  CasePreset,
  ClinicRecord,
  MetricScope,
  ReferralStatus,
  TriageFormState,
} from './types/maternal';
import {
  calculateGestationalAgeFromLmp,
  evaluateMaternalRisk,
  formatTimestamp,
  numVal,
  parseTranscriptIntoSymptoms,
  weeksAgoDateString,
} from './utils/riskEngine';
import {
  exportQueueCsv,
  exportQueueJson,
  loadNursePrefs,
  loadQueue,
  saveNursePrefs,
  saveQueue,
} from './utils/storageAndExport';
import { ClinicQueueView } from './components/ClinicQueueView';
import { DemoVideoModal } from './components/DemoVideoModal';
import { FairnessAuditView } from './components/FairnessAuditView';
import { Header } from './components/Header';
import { HelpGuideView } from './components/HelpGuideView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ReferralSlipModal } from './components/ReferralSlipModal';
import { SampleConfirmModal } from './components/SampleConfirmModal';
import { TriageTrackerView } from './components/TriageTrackerView';

function buildFormFromPreset(
  preset: CasePreset,
  nurseName: string,
  nurseId: string,
  opts?: { unknownLmp?: boolean },
): TriageFormState {
  const base = createInitialFormState(nurseName, nurseId);
  const gaNum = parseInt(preset.gestationalAge, 10);
  const lmpDate =
    !opts?.unknownLmp && Number.isFinite(gaNum) ? weeksAgoDateString(gaNum) : '';

  const draft: TriageFormState = {
    ...base,
    patientName: preset.patientName,
    mrn: preset.mrn,
    ageYears: preset.ageYears,
    lmpDate,
    gestationalAge: preset.gestationalAge,
    gaManualOverride: false,
    gaUnknownLmpNote: Boolean(opts?.unknownLmp),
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
    referralActions: [...preset.referralActions],
    receivingFacility: preset.receivingFacility,
    referralNotes: preset.referralNotes,
    riskOverride: 'auto',
    overrideReason: '',
    nurseAttestation: false,
  };

  const evaluated = evaluateMaternalRisk(draft);
  const tierMeta = RISK_META[evaluated.finalTier];
  return {
    ...draft,
    referralPathway: tierMeta.defaultPathway,
    referralTimeframe: tierMeta.defaultWindow,
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppViewTab>('triage');
  const [metricScope, setMetricScope] = useState<MetricScope>('daily');
  const [records, setRecords] = useState<ClinicRecord[]>(() => loadQueue());

  const initialNurse = useMemo(() => loadNursePrefs(), []);
  const [form, setForm] = useState<TriageFormState>(() =>
    createInitialFormState(initialNurse.name, initialNurse.id),
  );
  const [userHasTyped, setUserHasTyped] = useState(false);
  const [isSampleLoaded, setIsSampleLoaded] = useState(false);
  const [activePresetKey, setActivePresetKey] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [feedbackShowJump, setFeedbackShowJump] = useState(false);

  const [sampleConfirmOpen, setSampleConfirmOpen] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [slipRecord, setSlipRecord] = useState<ClinicRecord | null>(null);

  const evaluation = useMemo(() => evaluateMaternalRisk(form), [form]);

  // Keep localStorage synchronized
  useEffect(() => {
    saveQueue(records);
  }, [records]);

  useEffect(() => {
    saveNursePrefs(form.nurseName, form.nurseId);
  }, [form.nurseName, form.nurseId]);

  const updateField = useCallback(
    <K extends keyof TriageFormState>(key: K, value: TriageFormState[K]) => {
      setForm((prev) => {
        const next = { ...prev, [key]: value };
        if (key === 'riskOverride') {
          const evalNext = evaluateMaternalRisk(next);
          next.referralPathway = RISK_META[evalNext.finalTier].defaultPathway;
          next.referralTimeframe = RISK_META[evalNext.finalTier].defaultWindow;
        }
        return next;
      });
      if (key !== 'nurseName' && key !== 'nurseId') {
        setUserHasTyped(true);
      }
    },
    [],
  );

  const handleLmpChange = useCallback((value: string) => {
    const lmpRes = calculateGestationalAgeFromLmp(value);
    setForm((prev) => ({
      ...prev,
      lmpDate: value,
      gaUnknownLmpNote: false,
      gaManualOverride: false,
      gestationalAge:
        value && lmpRes.valid && lmpRes.weeks !== undefined
          ? String(lmpRes.weeks)
          : prev.gestationalAge,
    }));
    setUserHasTyped(true);
  }, []);

  const handleGestationalAgeManualChange = useCallback((value: string) => {
    setForm((prev) => ({
      ...prev,
      gestationalAge: value,
      gaUnknownLmpNote: false,
      gaManualOverride: Boolean(prev.lmpDate),
    }));
    setUserHasTyped(true);
  }, []);

  const handleToggleSymptom = useCallback((id: string) => {
    setForm((prev) => {
      const exists = prev.symptoms.includes(id);
      const nextSymptoms = exists
        ? prev.symptoms.filter((s) => s !== id)
        : [...prev.symptoms, id];
      const next = { ...prev, symptoms: nextSymptoms };
      const evaluated = evaluateMaternalRisk(next);
      return {
        ...next,
        referralPathway: RISK_META[evaluated.finalTier].defaultPathway,
        referralTimeframe: RISK_META[evaluated.finalTier].defaultWindow,
      };
    });
    setUserHasTyped(true);
  }, []);

  const handleToggleReferralAction = useCallback((id: string) => {
    setForm((prev) => {
      const exists = prev.referralActions.includes(id);
      return {
        ...prev,
        referralActions: exists
          ? prev.referralActions.filter((a) => a !== id)
          : [...prev.referralActions, id],
      };
    });
    setUserHasTyped(true);
  }, []);

  const handleApplyLanguagePhrase = useCallback((text: string, mapsTo: string[]) => {
    setForm((prev) => {
      const merged = new Set(prev.symptoms);
      mapsTo.forEach((id) => merged.add(id));
      const nextTranscript = prev.voiceTranscript
        ? `${prev.voiceTranscript}; ${text}`
        : text;
      const next = {
        ...prev,
        voiceTranscript: nextTranscript,
        symptoms: Array.from(merged),
      };
      const evaluated = evaluateMaternalRisk(next);
      return {
        ...next,
        referralPathway: RISK_META[evaluated.finalTier].defaultPathway,
        referralTimeframe: RISK_META[evaluated.finalTier].defaultWindow,
      };
    });
    setUserHasTyped(true);
  }, []);

  const handleVoiceTranscriptChange = useCallback((text: string) => {
    setForm((prev) => {
      const nextSymptoms = parseTranscriptIntoSymptoms(text, prev.symptoms);
      const next = {
        ...prev,
        voiceTranscript: text,
        symptoms: nextSymptoms,
      };
      const evaluated = evaluateMaternalRisk(next);
      return {
        ...next,
        referralPathway: RISK_META[evaluated.finalTier].defaultPathway,
        referralTimeframe: RISK_META[evaluated.finalTier].defaultWindow,
      };
    });
    setUserHasTyped(true);
  }, []);

  const loadExampleCaseDirect = useCallback(() => {
    setForm((prev) => buildFormFromPreset(EXAMPLE_CASE, prev.nurseName, prev.nurseId));
    setIsSampleLoaded(true);
    setActivePresetKey(null);
    setUserHasTyped(false);
    setFeedbackMessage(
      'Loaded example case: Aisha B. (example) — High Risk, +34/+24 mmHg BP surge. Sample data only.',
    );
    setFeedbackShowJump(true);
  }, []);

  const handleLoadExampleClick = useCallback(() => {
    if (userHasTyped && !isSampleLoaded) {
      setSampleConfirmOpen(true);
      return;
    }
    loadExampleCaseDirect();
  }, [userHasTyped, isSampleLoaded, loadExampleCaseDirect]);

  const handleApplyPreset = useCallback((key: string) => {
    const preset = PHC_PRESETS[key];
    if (!preset) return;
    setForm((prev) =>
      buildFormFromPreset(preset, prev.nurseName, prev.nurseId, {
        unknownLmp: key === 'poor_data_stockout',
      }),
    );
    setIsSampleLoaded(false);
    setActivePresetKey(key);
    setUserHasTyped(false);
    const labelMap: Record<string, string> = {
      preeclampsia_spike: 'Loaded preset: Silent Preeclampsia Spike (Amina Danjuma)',
      severe_anemia: 'Loaded preset: Severe Anemia (Ngozi Eze)',
      poor_data_stockout: 'Loaded preset: Stockout / Poor Data Edge Case (Hauwa Musa)',
      routine_anc: 'Loaded preset: Routine ANC Visit (Folake Adeyemi)',
    };
    setFeedbackMessage(labelMap[key] || 'Loaded clinical case preset.');
    setFeedbackShowJump(true);
  }, []);

  const handleResetForm = useCallback(() => {
    setForm((prev) => createInitialFormState(prev.nurseName, prev.nurseId));
    setIsSampleLoaded(false);
    setActivePresetKey(null);
    setUserHasTyped(false);
    setFeedbackMessage('Form cleared and ready for next antenatal patient.');
    setFeedbackShowJump(false);
  }, []);

  const handleSubmitVerification = useCallback((): string | null => {
    if (!form.patientName.trim()) return 'Enter the Patient Full Name before logging.';
    if (!form.mrn.trim()) return 'Enter the ANC Card / MRN ID before logging.';
    if (numVal(form.ageYears) === null) return 'Enter Maternal Age before logging.';
    if (numVal(form.gestationalAge) === null) return 'Enter Estimated Gestational Age before logging.';
    if (!form.chiefComplaint.trim()) return 'Enter the Chief Presenting Reason / Visit Note.';
    if (numVal(form.bpSystolic) === null || numVal(form.bpDiastolic) === null) {
      return "Enter Today's Systolic and Diastolic Blood Pressure readings.";
    }
    if (evaluation.dataQuality.anomalies.length > 0) {
      return evaluation.dataQuality.anomalies[0];
    }
    if (!form.nurseName.trim() || !form.nurseId.trim()) {
      return 'Enter both Nurse / CHEW Name and Staff ID to record human-in-the-loop sign-off.';
    }
    if (form.riskOverride !== 'auto' && !form.overrideReason.trim()) {
      return 'Provide a clinical justification when overriding the calculated risk tier.';
    }
    if (!form.nurseAttestation) {
      return 'Tick the clinician verification attestation checkbox before saving.';
    }

    const now = new Date();
    const lmpMeta = calculateGestationalAgeFromLmp(form.lmpDate);
    const selectedSymptoms = form.symptoms
      .map((id) => SYMPTOM_ITEMS.find((s) => s.id === id)?.label || id);
    const selectedActions = form.referralActions
      .map((id) => REFERRAL_ACTIONS.find((a) => a.id === id)?.label || id);

    const record: ClinicRecord = {
      id: `MC-${now.getTime().toString(36).toUpperCase()}`,
      patientName: form.patientName.trim(),
      mrn: form.mrn.trim(),
      ageYears: Math.round(numVal(form.ageYears) || 0),
      lmpDate: form.lmpDate,
      edd: lmpMeta.edd,
      gestationalAge: Math.round(numVal(form.gestationalAge) || 0),
      gravidaParity: form.gravidaParity.trim() || 'Unspecified',
      phcCenter: form.phcCenter.trim() || 'Primary Healthcare Center',
      regionZone: form.regionZone,
      chiefComplaint: form.chiefComplaint.trim(),
      vitals: {
        bpSystolic: form.bpSystolic.trim(),
        bpDiastolic: form.bpDiastolic.trim(),
        v1Bp: form.v1Sbp && form.v1Dbp ? `${form.v1Sbp}/${form.v1Dbp}` : 'N/A',
        v2Bp: form.v2Sbp && form.v2Dbp ? `${form.v2Sbp}/${form.v2Dbp}` : 'N/A',
        bpDeltaText: evaluation.bpDeltaText,
        weightKg: form.weightKg.trim() || 'N/A',
        hbLevel: form.hbLevel.trim() || 'Missing',
        urineProtein: form.urineProtein,
        fundalHeight: form.fundalHeight.trim() || 'N/A',
        fetalHeartRate: form.fetalHeartRate.trim() || 'N/A',
        maternalPulse: form.maternalPulse.trim() || 'N/A',
      },
      dataQualityStatus: evaluation.dataQuality.status,
      dataCompletenessPct: evaluation.dataQuality.completenessPct,
      intakeLanguage: LANGUAGE_PACK[form.lang].label,
      voiceTranscript: form.voiceTranscript.trim(),
      symptoms: selectedSymptoms,
      calculatedRisk: evaluation.calculatedTier,
      finalRisk: evaluation.finalTier,
      overridden: form.riskOverride !== 'auto',
      overrideReason: form.overrideReason.trim(),
      drivers: evaluation.drivers,
      referralPathway: form.referralPathway,
      receivingFacility: form.receivingFacility.trim() || 'District General Hospital · OB-GYN',
      referralTimeframe: form.referralTimeframe,
      referralActions: selectedActions,
      referralNotes: form.referralNotes.trim(),
      referralStatus:
        evaluation.finalTier === 'low' ? 'Completed / Reviewed' : 'Pending Referral',
      verifiedBy: form.nurseName.trim(),
      verifiedStaffId: form.nurseId.trim(),
      verifiedAt: formatTimestamp(now),
      verifiedAtIso: now.toISOString(),
      isSample: isSampleLoaded,
      sampleTag: isSampleLoaded ? 'SAMPLE' : 'CLINICAL',
    };

    setRecords((prev) => [record, ...prev]);
    setForm((prev) => ({ ...prev, nurseAttestation: false }));
    setFeedbackMessage(
      `Decision verified & saved to Clinic Queue (${record.id}${record.isSample ? ' · SAMPLE' : ''}).`,
    );
    setFeedbackShowJump(false);
    setActiveTab('queue');
    return null;
  }, [form, evaluation, isSampleLoaded]);

  const handleUpdateRecordStatus = useCallback((id: string, status: ReferralStatus) => {
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, referralStatus: status } : r)),
    );
  }, []);

  const handleDeleteRecord = useCallback((id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const handleClearAllRecords = useCallback(() => {
    setRecords([]);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#062522] via-[#0b3b36] to-[#082d29] text-slate-900">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        queueCount={records.length}
        onOpenDemoVideo={() => setDemoModalOpen(true)}
      />

      <main className="flex-1 mx-auto w-full max-w-[1380px] px-4 sm:px-6 pt-5 pb-20 md:pb-8">
        {activeTab === 'triage' && (
          <TriageTrackerView
            form={form}
            evaluation={evaluation}
            isSampleLoaded={isSampleLoaded}
            activePresetKey={activePresetKey}
            feedbackMessage={feedbackMessage}
            feedbackShowJump={feedbackShowJump}
            records={records}
            metricScope={metricScope}
            onMetricScopeChange={setMetricScope}
            onUpdateField={updateField}
            onLmpChange={handleLmpChange}
            onGestationalAgeManualChange={handleGestationalAgeManualChange}
            onToggleSymptom={handleToggleSymptom}
            onToggleReferralAction={handleToggleReferralAction}
            onApplyLanguagePhrase={handleApplyLanguagePhrase}
            onVoiceTranscriptChange={handleVoiceTranscriptChange}
            onLoadExampleClick={handleLoadExampleClick}
            onApplyPreset={handleApplyPreset}
            onResetForm={handleResetForm}
            onSubmitVerification={handleSubmitVerification}
          />
        )}

        {activeTab === 'queue' && (
          <ClinicQueueView
            records={records}
            metricScope={metricScope}
            onMetricScopeChange={setMetricScope}
            onGoToTriage={() => setActiveTab('triage')}
            onExportCsv={() => exportQueueCsv(records)}
            onExportJson={() => exportQueueJson(records)}
            onUpdateStatus={handleUpdateRecordStatus}
            onDeleteRecord={handleDeleteRecord}
            onClearAllRecords={handleClearAllRecords}
            onOpenSlip={(rec) => setSlipRecord(rec)}
          />
        )}

        {activeTab === 'governance' && (
          <FairnessAuditView
            records={records}
            metricScope={metricScope}
            onMetricScopeChange={setMetricScope}
          />
        )}

        {activeTab === 'help' && (
          <HelpGuideView
            onBackToTriage={() => setActiveTab('triage')}
            onOpenDemoVideo={() => setDemoModalOpen(true)}
          />
        )}
      </main>

      <footer className="no-print border-t border-[#dfb35c]/25 bg-[#062522] text-teal-100/80 py-4 px-4 sm:px-6 mb-14 md:mb-0">
        <div className="mx-auto max-w-[1380px] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <img
              src={BRAND_ASSETS.profileIcon}
              alt="MamaCare Pro emblem"
              className="w-6 h-6 rounded-md border border-[#dfb35c]/50 object-cover"
            />
            <span className="font-semibold text-[#efd08c]">
              MamaCare Pro · Pregnancy &amp; Maternal Health Tracker
            </span>
          </div>
          <div>
            Offline-First React Web Template &amp; PWA · Local Device Storage · FMOH &amp; WHO Aligned
          </div>
        </div>
      </footer>

      <OfflineIndicator />

      <SampleConfirmModal
        open={sampleConfirmOpen}
        onConfirm={() => {
          setSampleConfirmOpen(false);
          loadExampleCaseDirect();
        }}
        onCancel={() => setSampleConfirmOpen(false)}
      />

      <ReferralSlipModal record={slipRecord} onClose={() => setSlipRecord(null)} />

      <DemoVideoModal open={demoModalOpen} onClose={() => setDemoModalOpen(false)} />
    </div>
  );
}
