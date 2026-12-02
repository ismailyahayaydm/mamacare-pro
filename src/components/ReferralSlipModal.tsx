import React from 'react';
import type { ClinicRecord } from '../types/maternal';
import { RiskBadge } from './RiskBadge';

interface ReferralSlipModalProps {
  record: ClinicRecord | null;
  onClose: () => void;
}

export const ReferralSlipModal: React.FC<ReferralSlipModalProps> = ({ record, onClose }) => {
  if (!record) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#062522]/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="referralModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl border border-[#c8963e] bg-white shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0b3b36] px-6 py-4 border-b border-[#dfb35c]/60 text-white">
          <div>
            <h2 id="referralModalTitle" className="text-base font-bold text-[#efd08c]">
              FMOH Antenatal Triage &amp; Referral Slip
            </h2>
            <div className="text-xs text-teal-100/80 mt-0.5 font-mono-tabular">
              {record.id} · Verified {record.verifiedAt} by {record.verifiedBy} ({record.verifiedStaffId})
            </div>
          </div>
          <div className="no-print flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[38px] rounded-lg bg-gradient-to-r from-[#dfb35c] to-[#c8963e] px-3.5 py-1.5 text-xs font-bold text-[#062522] hover:from-[#efd08c] hover:to-[#dfb35c]"
            >
              Print Referral Slip
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] rounded-lg border border-amber-300/50 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-amber-100 hover:bg-white/15"
            >
              Close
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {record.isSample && (
            <div className="flex items-center justify-between gap-3 rounded-lg border-2 border-amber-600 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-900">
              <span>Sample case. Not a real patient. For demonstration only.</span>
              <span className="rounded border border-amber-600 bg-amber-100 px-2 py-0.5 font-mono-tabular text-xs font-bold text-amber-900">
                SAMPLE
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-slate-500">Antenatal Patient</div>
              <div className="text-lg font-bold text-slate-900">
                {record.patientName}
                {record.isSample && (
                  <span className="ml-2 rounded border border-amber-600 bg-amber-100 px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-amber-900 align-middle">
                    SAMPLE
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-600 font-mono-tabular mt-0.5">
                {record.mrn} · {record.ageYears}y · GA {record.gestationalAge} wks
                {record.lmpDate ? ` (LMP ${record.lmpDate}${record.edd ? `, EDD ${record.edd}` : ''})` : ''} ·{' '}
                {record.gravidaParity} · {record.phcCenter}
              </div>
            </div>
            <RiskBadge tier={record.finalRisk} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div>
              <div className="text-xs font-semibold text-slate-500">Presenting Note</div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">{record.chiefComplaint}</div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500">
                Multilingual Voice / Symptom Note ({record.intakeLanguage})
              </div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">
                {record.voiceTranscript || 'No transcript recorded'}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500">Longitudinal Vitals &amp; Labs</div>
              <div className="text-sm font-semibold text-slate-900 font-mono-tabular mt-0.5">
                Current BP {record.vitals.bpSystolic}/{record.vitals.bpDiastolic} ({record.vitals.bpDeltaText}) · Hb{' '}
                {record.vitals.hbLevel} g/dL · Protein {record.vitals.urineProtein} · FH {record.vitals.fundalHeight} cm
                · FHR {record.vitals.fetalHeartRate} bpm
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500">Referral Window &amp; Status</div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">
                {record.referralTimeframe} · {record.referralStatus}
              </div>
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-500">
              FMOH Referral Pathway &amp; Receiving Facility
            </div>
            <div className="text-sm font-bold text-[#0b3b36] mt-0.5">
              {record.receivingFacility} — {record.referralPathway}
            </div>
          </div>

          {record.referralActions && record.referralActions.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-slate-500">Confirmed Referral Actions</div>
              <ul className="mt-1.5 list-disc pl-5 text-sm text-slate-800 space-y-1">
                {record.referralActions.map((act) => (
                  <li key={act}>{act}</li>
                ))}
              </ul>
            </div>
          )}

          {record.referralNotes && (
            <div>
              <div className="text-xs font-semibold text-slate-500">Clinician Handoff Notes</div>
              <p className="mt-1 text-sm text-slate-700 leading-relaxed">{record.referralNotes}</p>
            </div>
          )}

          <div className="border-t border-slate-200 pt-3 text-xs text-slate-500">
            Human-in-the-loop verification recorded on{' '}
            <strong className="font-mono-tabular text-slate-700">{record.verifiedAt}</strong> by{' '}
            <strong className="text-slate-700">{record.verifiedBy}</strong> ({record.verifiedStaffId}).
          </div>
        </div>
      </div>
    </div>
  );
};
