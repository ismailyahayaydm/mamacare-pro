import React, { useMemo, useState } from 'react';
import type { ClinicRecord, MetricScope, ReferralStatus, RiskTier } from '../types/maternal';
import { isSameLocalDay } from '../utils/riskEngine';
import { RiskBadge } from './RiskBadge';

interface ClinicQueueViewProps {
  records: ClinicRecord[];
  metricScope: MetricScope;
  onMetricScopeChange: (scope: MetricScope) => void;
  onGoToTriage: () => void;
  onExportCsv: () => void;
  onExportJson: () => void;
  onUpdateStatus: (id: string, status: ReferralStatus) => void;
  onDeleteRecord: (id: string) => void;
  onClearAllRecords: () => void;
  onOpenSlip: (record: ClinicRecord) => void;
}

export const ClinicQueueView: React.FC<ClinicQueueViewProps> = ({
  records,
  metricScope,
  onMetricScopeChange,
  onGoToTriage,
  onExportCsv,
  onExportJson,
  onUpdateStatus,
  onDeleteRecord,
  onClearAllRecords,
  onOpenSlip,
}) => {
  const [riskFilter, setRiskFilter] = useState<'all' | RiskTier>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const realRecords = useMemo(() => records.filter((r) => !r.isSample), [records]);
  const sampleRecords = useMemo(() => records.filter((r) => Boolean(r.isSample)), [records]);

  const scopedRealRecords = useMemo(
    () =>
      metricScope === 'daily'
        ? realRecords.filter((r) => isSameLocalDay(r.verifiedAtIso || r.verifiedAt))
        : realRecords,
    [metricScope, realRecords],
  );

  const scopedSampleCount = useMemo(
    () =>
      metricScope === 'daily'
        ? sampleRecords.filter((r) => isSameLocalDay(r.verifiedAtIso || r.verifiedAt)).length
        : sampleRecords.length,
    [metricScope, sampleRecords],
  );

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (metricScope === 'daily' && !isSameLocalDay(rec.verifiedAtIso || rec.verifiedAt)) return false;
      if (riskFilter !== 'all' && rec.finalRisk !== riskFilter) return false;
      if (!q) return true;
      const hay = [
        rec.patientName,
        rec.mrn,
        rec.phcCenter,
        rec.chiefComplaint,
        rec.voiceTranscript,
        rec.receivingFacility,
        rec.verifiedBy,
        rec.verifiedStaffId,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [records, metricScope, riskFilter, searchQuery]);

  return (
    <section aria-label="Saved Clinic Queue">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-white [text-wrap:balance]">
            Saved Clinic Queue
          </h1>
          <p className="mt-1.5 text-sm text-teal-100/85 max-w-3xl">
            Offline antenatal triage queue stored locally on this device in accordance with Nigeria Data Protection Act (NDPA) privacy principles.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#dfb35c]/45 bg-[#062522] p-0.5" role="group" aria-label="Queue Daily or Total">
            <button
              type="button"
              onClick={() => onMetricScopeChange('daily')}
              aria-pressed={metricScope === 'daily'}
              className={`min-h-[36px] rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                metricScope === 'daily' ? 'bg-[#dfb35c] text-[#062522]' : 'text-teal-100/80 hover:text-white'
              }`}
            >
              Daily
            </button>
            <button
              type="button"
              onClick={() => onMetricScopeChange('total')}
              aria-pressed={metricScope === 'total'}
              className={`min-h-[36px] rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                metricScope === 'total' ? 'bg-[#dfb35c] text-[#062522]' : 'text-teal-100/80 hover:text-white'
              }`}
            >
              Total
            </button>
          </div>
          <button
            type="button"
            onClick={onGoToTriage}
            className="min-h-[38px] rounded-lg border border-[#dfb35c]/45 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[#efd08c] hover:bg-[#dfb35c]/15 whitespace-nowrap"
          >
            New Assessment
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            className="min-h-[38px] rounded-lg border border-[#dfb35c]/45 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[#efd08c] hover:bg-[#dfb35c]/15 whitespace-nowrap"
          >
            Export CSV
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="min-h-[38px] rounded-lg border border-[#dfb35c]/45 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[#efd08c] hover:bg-[#dfb35c]/15 whitespace-nowrap"
          >
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => {
              if (records.length > 0) setConfirmClear(true);
            }}
            className="min-h-[38px] rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 whitespace-nowrap"
          >
            Clear Queue
          </button>
        </div>
      </div>

      {sampleRecords.length > 0 && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border-2 border-amber-500 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-900"
        >
          <span>Sample case. Not a real patient. For demonstration only.</span>
          <span className="rounded border border-amber-600 bg-amber-100 px-2 py-0.5 font-mono-tabular text-xs font-bold text-amber-900">
            SAMPLE
          </span>
        </div>
      )}

      {confirmClear && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-900">
          <span>Remove all locally saved antenatal triage records from this device?</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClearAllRecords();
                setConfirmClear(false);
              }}
              className="min-h-[36px] rounded-lg border border-red-400 bg-white px-3 py-1 text-xs font-bold text-red-700 hover:bg-red-100"
            >
              Confirm Clear All
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
        <div className="rounded-lg border border-[#dfb35c]/45 bg-[#0e4842] p-4 text-white">
          <div className="text-xs font-semibold text-teal-100/80">
            {metricScope === 'daily' ? 'Daily Verified Visits' : 'Total Verified Visits'}
          </div>
          <div className="mt-1 text-2xl font-bold font-mono-tabular text-[#efd08c]">{scopedRealRecords.length}</div>
        </div>
        <div className="rounded-lg border border-[#dfb35c]/45 bg-[#0e4842] p-4 text-white">
          <div className="text-xs font-semibold text-teal-100/80">High Risk Alerts</div>
          <div className="mt-1 text-2xl font-bold font-mono-tabular text-rose-300">
            {scopedRealRecords.filter((r) => r.finalRisk === 'high').length}
          </div>
        </div>
        <div className="rounded-lg border border-[#dfb35c]/45 bg-[#0e4842] p-4 text-white">
          <div className="text-xs font-semibold text-teal-100/80">Moderate Risk</div>
          <div className="mt-1 text-2xl font-bold font-mono-tabular text-amber-300">
            {scopedRealRecords.filter((r) => r.finalRisk === 'moderate').length}
          </div>
        </div>
        <div className="rounded-lg border border-[#dfb35c]/45 bg-[#0e4842] p-4 text-white">
          <div className="text-xs font-semibold text-teal-100/80">Pending Referral</div>
          <div className="mt-1 text-2xl font-bold font-mono-tabular text-teal-200">
            {scopedRealRecords.filter((r) => r.referralStatus === 'Pending Referral').length}
          </div>
        </div>
      </div>

      {sampleRecords.length > 0 && (
        <div className="mb-4 rounded-lg border border-dashed border-amber-600 bg-amber-50 px-4 py-2.5 text-xs sm:text-sm text-amber-900">
          <strong>Demo:</strong> {scopedSampleCount} {metricScope === 'daily' ? 'daily ' : ''}sample{' '}
          {scopedSampleCount === 1 ? 'record' : 'records'} ({sampleRecords.length} total) saved in queue (tagged{' '}
          <strong>SAMPLE</strong>) — excluded from all real clinic audit metrics above.
        </div>
      )}

      {/* Main Queue Panel */}
      <div className="rounded-xl border border-[#c8963e] bg-white shadow-sm overflow-hidden">
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by risk level">
            {(
              [
                { id: 'all', label: 'All Risks' },
                { id: 'high', label: 'High Risk' },
                { id: 'moderate', label: 'Moderate' },
                { id: 'low', label: 'Low Risk' },
              ] as const
            ).map((btn) => {
              const pressed = riskFilter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => setRiskFilter(btn.id)}
                  className={`min-h-[36px] rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    pressed
                      ? 'border-[#c8963e] bg-[#0b3b36] text-[#efd08c]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search patient, ANC ID, PHC, symptom, or nurse..."
            aria-label="Search saved clinic queue"
            className="min-h-[40px] w-full sm:w-80 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          />
        </div>

        {records.length === 0 ? (
          <div className="px-6 py-14 text-center max-w-md mx-auto">
            <h3 className="text-base font-bold text-slate-900">No Verified Antenatal Records Yet</h3>
            <p className="mt-2 text-sm text-slate-500">
              Patient triage logs appear here after a nurse or CHEW clicks{' '}
              <strong>Verify &amp; Log Clinical Decision</strong> with a confirmation timestamp.
            </p>
            <button
              type="button"
              onClick={onGoToTriage}
              className="mt-5 min-h-[42px] rounded-lg bg-[#0b3b36] px-4 py-2 text-sm font-semibold text-[#efd08c] hover:bg-[#125850]"
            >
              Start Antenatal Assessment
            </button>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-500">
            No saved antenatal records match the current {metricScope === 'daily' ? 'daily ' : ''}filter or search query.
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-[#0b3b36]">
                    <th className="px-4 py-3 whitespace-nowrap">Mother &amp; Gestation</th>
                    <th className="px-4 py-3 whitespace-nowrap">Risk Badge</th>
                    <th className="px-4 py-3 whitespace-nowrap">Vitals &amp; Trend</th>
                    <th className="px-4 py-3 whitespace-nowrap">Referral Actions &amp; Destination</th>
                    <th className="px-4 py-3 whitespace-nowrap">Verified Nurse &amp; Timestamp</th>
                    <th className="px-4 py-3 whitespace-nowrap">Referral Status</th>
                    <th className="no-print px-4 py-3 whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                  {filteredRecords.map((rec) => (
                    <tr key={rec.id} className="hover:bg-slate-50/80 align-top">
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-slate-900">
                          {rec.patientName}
                          {rec.isSample && (
                            <span className="ml-1.5 rounded border border-amber-600 bg-amber-100 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-amber-900">
                              SAMPLE
                            </span>
                          )}
                        </div>
                        <div className="font-mono-tabular text-xs text-slate-500 mt-0.5">
                          {rec.mrn} · {rec.ageYears}y · GA {rec.gestationalAge}w · {rec.gravidaParity}
                        </div>
                        <div className="text-xs text-slate-500">{rec.phcCenter}</div>
                        <div className="mt-1.5 text-xs text-slate-700">{rec.chiefComplaint}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <RiskBadge tier={rec.finalRisk} />
                        {rec.overridden && <div className="text-[11px] text-slate-500 mt-1">Nurse override</div>}
                      </td>
                      <td className="px-4 py-3.5 font-mono-tabular text-xs text-slate-700 whitespace-nowrap">
                        <div>
                          BP {rec.vitals.bpSystolic}/{rec.vitals.bpDiastolic}
                        </div>
                        <div>{rec.vitals.bpDeltaText}</div>
                        <div>
                          Hb {rec.vitals.hbLevel} g/dL · Prot {rec.vitals.urineProtein}
                        </div>
                        <div>
                          FH {rec.vitals.fundalHeight} cm · FHR {rec.vitals.fetalHeartRate}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900">{rec.receivingFacility}</div>
                        <div className="text-xs text-slate-500">
                          {rec.referralPathway} · {rec.referralTimeframe}
                        </div>
                        {rec.referralActions && rec.referralActions.length > 0 && (
                          <ul className="mt-1 list-disc pl-4 text-xs text-slate-600">
                            {rec.referralActions.map((act) => (
                              <li key={act}>{act}</li>
                            ))}
                          </ul>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900">{rec.verifiedBy}</div>
                        <div className="font-mono-tabular text-xs text-slate-500">{rec.verifiedStaffId}</div>
                        <div className="font-mono-tabular text-xs text-slate-800 mt-1">{rec.verifiedAt}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          aria-label={`Referral status for ${rec.patientName}`}
                          value={rec.referralStatus}
                          onChange={(e) => onUpdateStatus(rec.id, e.target.value as ReferralStatus)}
                          className="min-h-[36px] rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                        >
                          <option value="Pending Referral">Pending Referral</option>
                          <option value="Referred / In Transfer">Referred / In Transfer</option>
                          <option value="Completed / Reviewed">Completed / Reviewed</option>
                        </select>
                      </td>
                      <td className="no-print px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenSlip(rec)}
                            className="min-h-[36px] rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                          >
                            Slip
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRecord(rec.id)}
                            className="min-h-[36px] rounded-md border border-red-300 bg-white px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-200">
              {filteredRecords.map((rec) => (
                <div key={rec.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-slate-900 text-sm">
                        {rec.patientName}
                        {rec.isSample && (
                          <span className="ml-1.5 rounded border border-amber-600 bg-amber-100 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-amber-900">
                            SAMPLE
                          </span>
                        )}
                      </div>
                      <div className="font-mono-tabular text-xs text-slate-500">
                        {rec.mrn} · {rec.ageYears}y · GA {rec.gestationalAge}w
                      </div>
                    </div>
                    <RiskBadge tier={rec.finalRisk} />
                  </div>

                  <div className="font-mono-tabular text-xs text-slate-700 bg-slate-50 rounded-lg p-2.5 border border-slate-200">
                    BP {rec.vitals.bpSystolic}/{rec.vitals.bpDiastolic} ({rec.vitals.bpDeltaText}) · Hb {rec.vitals.hbLevel} g/dL · Prot {rec.vitals.urineProtein} · FHR {rec.vitals.fetalHeartRate}
                  </div>

                  <div className="text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">{rec.receivingFacility}</span> · {rec.verifiedAt}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <select
                      aria-label={`Referral status for ${rec.patientName}`}
                      value={rec.referralStatus}
                      onChange={(e) => onUpdateStatus(rec.id, e.target.value as ReferralStatus)}
                      className="min-h-[40px] flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option value="Pending Referral">Pending Referral</option>
                      <option value="Referred / In Transfer">Referred / In Transfer</option>
                      <option value="Completed / Reviewed">Completed / Reviewed</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => onOpenSlip(rec)}
                      className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800"
                    >
                      Slip
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRecord(rec.id)}
                      className="min-h-[40px] rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};
