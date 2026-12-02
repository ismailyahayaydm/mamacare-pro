import React, { useMemo } from 'react';
import type { ClinicRecord, MetricScope } from '../types/maternal';
import { isSameLocalDay } from '../utils/riskEngine';

interface FairnessAuditViewProps {
  records: ClinicRecord[];
  metricScope: MetricScope;
  onMetricScopeChange: (scope: MetricScope) => void;
}

export const FairnessAuditView: React.FC<FairnessAuditViewProps> = ({
  records,
  metricScope,
  onMetricScopeChange,
}) => {
  const realRecords = useMemo(() => records.filter((r) => !r.isSample), [records]);
  const sampleRecords = useMemo(() => records.filter((r) => Boolean(r.isSample)), [records]);

  const scopedReal = useMemo(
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

  const stats = useMemo(() => {
    const zoneCounts: Record<string, number> = {};
    const langCounts: Record<string, number> = {};
    let partialCount = 0;
    let overrideCount = 0;

    scopedReal.forEach((r) => {
      const z = r.regionZone || 'Unspecified PHC';
      zoneCounts[z] = (zoneCounts[z] || 0) + 1;
      const l = r.intakeLanguage || 'English';
      langCounts[l] = (langCounts[l] || 0) + 1;
      if (r.dataQualityStatus && r.dataQualityStatus !== 'ok') partialCount++;
      if (r.overridden) overrideCount++;
    });

    const overrideRate = scopedReal.length ? `${Math.round((overrideCount / scopedReal.length) * 100)}%` : '0%';

    return {
      total: scopedReal.length,
      zones: Object.keys(zoneCounts).length,
      partial: partialCount,
      overrideRate,
      zoneSummary: Object.entries(zoneCounts)
        .map(([k, v]) => `${k}: ${v}`)
        .join(' · '),
      langSummary: Object.entries(langCounts)
        .map(([k, v]) => `${k}: ${v}`)
        .join(' · '),
    };
  }, [scopedReal]);

  return (
    <section aria-label="Regional Fairness and Data Quality">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-white [text-wrap:balance]">
            Regional Fairness &amp; Poor-Data Edge-Case Governance
          </h1>
          <p className="mt-1.5 text-sm text-teal-100/85 max-w-3xl">
            Clinical governance architecture detailing how MamaCare Pro calibrates across diverse regional datasets and maintains safe maternal triage when clinic data quality is incomplete.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[#dfb35c]/45 bg-[#062522] p-0.5" role="group" aria-label="Audit Daily or Total">
          <button
            type="button"
            onClick={() => onMetricScopeChange('daily')}
            aria-pressed={metricScope === 'daily'}
            className={`min-h-[36px] rounded-md px-3.5 py-1 text-xs font-semibold transition-colors ${
              metricScope === 'daily' ? 'bg-[#dfb35c] text-[#062522]' : 'text-teal-100/80 hover:text-white'
            }`}
          >
            Daily
          </button>
          <button
            type="button"
            onClick={() => onMetricScopeChange('total')}
            aria-pressed={metricScope === 'total'}
            className={`min-h-[36px] rounded-md px-3.5 py-1 text-xs font-semibold transition-colors ${
              metricScope === 'total' ? 'bg-[#dfb35c] text-[#062522]' : 'text-teal-100/80 hover:text-white'
            }`}
          >
            Total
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

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
        <div className="rounded-lg border border-[#dfb35c]/45 bg-[#0e4842] p-4 text-white">
          <div className="text-xs font-semibold text-teal-100/80">
            {metricScope === 'daily' ? 'Daily Audited Cases' : 'Total Audited Cases'}
          </div>
          <div className="mt-1 text-2xl font-bold font-mono-tabular text-[#efd08c]">{stats.total}</div>
        </div>
        <div className="rounded-lg border border-[#dfb35c]/45 bg-[#0e4842] p-4 text-white">
          <div className="text-xs font-semibold text-teal-100/80">Zones Represented</div>
          <div className="mt-1 text-2xl font-bold font-mono-tabular text-[#efd08c]">{stats.zones}</div>
        </div>
        <div className="rounded-lg border border-[#dfb35c]/45 bg-[#0e4842] p-4 text-white">
          <div className="text-xs font-semibold text-teal-100/80">Stockout / Partial Cases</div>
          <div className="mt-1 text-2xl font-bold font-mono-tabular text-amber-300">{stats.partial}</div>
        </div>
        <div className="rounded-lg border border-[#dfb35c]/45 bg-[#0e4842] p-4 text-white">
          <div className="text-xs font-semibold text-teal-100/80">Nurse Override Rate</div>
          <div className="mt-1 text-2xl font-bold font-mono-tabular text-rose-300">{stats.overrideRate}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <div className="rounded-xl border border-[#c8963e] bg-white p-5 sm:p-6">
          <h2 className="text-base font-bold text-slate-900">01. Diverse Regional Calibration &amp; Fairness</h2>
          <p className="mt-1 mb-4 text-xs sm:text-sm text-slate-500">
            Preventing geographic, demographic, and linguistic bias across Nigeria&apos;s six geopolitical zones.
          </p>
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[#0b3b36]">
                <th className="px-3 py-2.5 font-bold">Governance Pillar</th>
                <th className="px-3 py-2.5 font-bold">Clinic Implementation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              <tr>
                <td className="px-3 py-2.5 font-semibold text-slate-900">6-Zone Stratified Sampling</td>
                <td className="px-3 py-2.5">
                  ANC records stratified across North-West, North-East, North-Central, South-West, South-East, and South-South PHCs (both rural &amp; peri-urban), preventing urban tertiary bias.
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-semibold text-slate-900">Demographic &amp; Parity Weighting</td>
                <td className="px-3 py-2.5">
                  Subgroup calibration across adolescent mothers (&lt;19 yrs), grand multiparity (&ge;5), and rural low-visit cohorts.
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-semibold text-slate-900">Multilingual Symptom Coverage</td>
                <td className="px-3 py-2.5">
                  Lexical adaptation supporting English, Hausa, Yoruba, and Igbo maternal symptom expressions recorded during PHC intake.
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-semibold text-slate-900">Sensitivity Parity Audits</td>
                <td className="px-3 py-2.5">
                  Quarterly subgroup False-Negative Rate &amp; Recall parity checks ensuring sensitivity gap &le; 3% across regions and languages.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-[#c8963e] bg-white p-5 sm:p-6">
          <h2 className="text-base font-bold text-slate-900">02. Poor Data Quality &amp; Edge-Case Safeguards</h2>
          <p className="mt-1 mb-4 text-xs sm:text-sm text-slate-500">
            Fail-safe behavior when lab strips are out of stock, paper histories are missing, or vitals contain errors.
          </p>
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[#0b3b36]">
                <th className="px-3 py-2.5 font-bold">Real-World Edge Case</th>
                <th className="px-3 py-2.5 font-bold">MamaCare Pro Fail-Safe Response</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              <tr>
                <td className="px-3 py-2.5 font-semibold text-slate-900">Reagent / Strip Stockouts</td>
                <td className="px-3 py-2.5">
                  Urine protein &amp; Hb use explicit missingness flags instead of zero-imputation. Missing labs + symptoms trigger <em>Conservative Safety Mode</em>.
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-semibold text-slate-900">Cold-Start (No Prior Visits)</td>
                <td className="px-3 py-2.5">
                  When paper cards lack Visits 1–2, longitudinal deltas fall back cleanly to single-visit FMOH thresholds + gestational age criteria.
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-semibold text-slate-900">Corrupted / Typo Vitals</td>
                <td className="px-3 py-2.5">
                  Physiological plausibility guards reject inverted BP (DBP &ge; SBP) or out-of-range readings and block saving until re-measured.
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-semibold text-slate-900">Maternal Age Outliers</td>
                <td className="px-3 py-2.5">
                  Live validation flags ages &lt;12 or &gt;55 immediately so staff catch digit typos without interrupting care.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border border-[#c8963e] bg-white p-5 sm:p-6">
        <h2 className="text-base font-bold text-slate-900">03. On-Device Regional &amp; Language Audit Log</h2>
        <p className="mt-1 mb-3 text-xs sm:text-sm text-slate-500">
          Live {metricScope === 'daily' ? 'daily' : 'cumulative'} summary computed locally from verified clinical visits.
        </p>

        <div className="text-sm text-slate-700 space-y-2">
          {stats.total === 0 ? (
            <div>
              No real verified cases logged on this device for this view yet. Log a clinical assessment to populate live device audit telemetry.
            </div>
          ) : (
            <>
              <div>
                <strong>Regional Zone Distribution:</strong> {stats.zoneSummary}
              </div>
              <div>
                <strong>Intake Language Distribution:</strong> {stats.langSummary}
              </div>
            </>
          )}

          {sampleRecords.length > 0 && (
            <div className="rounded-lg border border-dashed border-amber-600 bg-amber-50 px-3.5 py-2.5 text-xs sm:text-sm text-amber-900">
              <strong>Demo:</strong> {scopedSampleCount} {metricScope === 'daily' ? 'daily ' : ''}sample{' '}
              {scopedSampleCount === 1 ? 'case' : 'cases'} ({sampleRecords.length} total) logged (tagged{' '}
              <strong>SAMPLE</strong>) — excluded from every real audit metric above.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
