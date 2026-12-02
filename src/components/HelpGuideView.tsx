import React from 'react';
import { Download, PlayCircle } from 'lucide-react';
import { BRAND_ASSETS } from '../data/clinicalCatalog';

interface HelpGuideViewProps {
  onBackToTriage: () => void;
  onOpenDemoVideo: () => void;
}

export const HelpGuideView: React.FC<HelpGuideViewProps> = ({
  onBackToTriage,
  onOpenDemoVideo,
}) => {
  return (
    <section aria-label="Offline Clinic Help Guide">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-white [text-wrap:balance]">
            MamaCare Pro · Offline Clinic &amp; App Guide
          </h1>
          <p className="mt-1.5 text-sm text-teal-100/85 max-w-3xl">
            Built-in field reference and template package for Primary Healthcare Center nurses, midwives, and CHEWs. Works 100% offline with zero internet required.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenDemoVideo}
            className="inline-flex items-center gap-1.5 min-h-[38px] rounded-lg border border-[#dfb35c]/50 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#efd08c] hover:bg-white/15"
          >
            <PlayCircle className="w-4 h-4" aria-hidden="true" />
            <span>Watch Video Guide</span>
          </button>
          <a
            href="/mamacare-pro-codester-package.zip"
            download="MamaCare-Pro-React-PWA-Template.zip"
            className="inline-flex items-center gap-1.5 min-h-[38px] rounded-lg border border-rose-300/60 bg-gradient-to-r from-[#db6482] to-[#c24162] px-3.5 py-1.5 text-xs font-bold text-white hover:from-[#e47994] hover:to-[#d34e6f]"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download Source ZIP</span>
          </a>
          <button
            type="button"
            onClick={onBackToTriage}
            className="min-h-[38px] rounded-lg bg-gradient-to-r from-[#dfb35c] to-[#c8963e] px-3.5 py-1.5 text-xs font-bold text-[#062522] hover:from-[#efd08c] hover:to-[#dfb35c]"
          >
            Return to Health Tracker
          </button>
        </div>
      </div>

      {/* Brand Cover & Midwife Visual Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2 rounded-xl border border-[#dfb35c]/50 bg-[#0e4842] overflow-hidden grid grid-cols-1 sm:grid-cols-[240px_1fr] items-stretch">
          <div className="h-48 sm:h-auto bg-[#062522]">
            <img
              src={BRAND_ASSETS.midwifeCare}
              alt="Nigerian midwife measuring blood pressure of an expectant mother in a bright clinic"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-5 flex flex-col justify-center text-white">
            <h2 className="text-base font-bold text-[#efd08c]">
              MamaCare Pro · Smart Pregnancy &amp; Maternal Health Tracker
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-teal-100/85 leading-relaxed">
              Designed for rapid bedside antenatal screening: combines longitudinal blood pressure delta tracking, conservative lab-stockout handling, multilingual symptom capture, printable referral slips, and full Progressive Web App installability.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[#dfb35c]/50 bg-[#0e4842] p-4 flex items-center gap-4 text-white">
          <img
            src={BRAND_ASSETS.profileIcon}
            alt="MamaCare Pro official app profile icon"
            referrerPolicy="no-referrer"
            className="w-20 h-20 rounded-xl border border-[#dfb35c]/50 object-cover shrink-0"
          />
          <div>
            <h3 className="text-sm font-bold text-[#efd08c]">PWA &amp; Profile Branding</h3>
            <p className="mt-1 text-xs text-teal-100/80 leading-relaxed">
              Installable React Web Template / PWA with standalone icons, offline caching, and downloadable cover banners ready for web deployment.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <div className="rounded-xl border border-[#c8963e] bg-white p-5 sm:p-6">
          <h2 className="text-base font-bold text-slate-900">01. Step-by-Step Antenatal Tracker Workflow</h2>
          <p className="mt-1 mb-4 text-xs sm:text-sm text-slate-500">
            Follow these steps during each routine or urgent ANC consultation.
          </p>
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <tbody className="divide-y divide-slate-200 text-slate-700">
              <tr>
                <td className="py-2.5 pr-3 font-semibold text-slate-900 whitespace-nowrap">Step 1 · Intake &amp; LMP</td>
                <td className="py-2.5">
                  Enter patient name, ANC card/MRN ID, maternal age (auto-flags outliers &lt;12 or &gt;55), and select the <strong>Last Menstrual Period (LMP)</strong> date to calculate Gestational Age and EDD.
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-semibold text-slate-900 whitespace-nowrap">Step 2 · Longitudinal Vitals</td>
                <td className="py-2.5">
                  Copy BP and weight from prior ANC visits (Visits 1–2) alongside today&apos;s seated BP, Hemoglobin (Hb), urinalysis protein, fundal height, and fetal heart rate.
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-semibold text-slate-900 whitespace-nowrap">Step 3 · Multilingual Symptoms</td>
                <td className="py-2.5">
                  Choose <strong>English, Hausa, Yoruba, or Igbo</strong>, tap matching symptom phrases or type/dictate notes, and verify the checked danger-sign boxes.
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-semibold text-slate-900 whitespace-nowrap">Step 4 · Review Drivers</td>
                <td className="py-2.5">
                  Inspect the computed Risk Tier, Smart Clinical Drivers, BP Trajectory chart, and Data Quality banner.
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-semibold text-slate-900 whitespace-nowrap">Step 5 · Verify &amp; Log</td>
                <td className="py-2.5">
                  Select FMOH referral actions, enter your Nurse/CHEW Name and Staff ID, tick attestation, and click <strong>Verify &amp; Log Clinical Decision</strong>.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-[#c8963e] bg-white p-5 sm:p-6">
          <h2 className="text-base font-bold text-slate-900">02. FMOH &amp; WHO Clinical Threshold Reference</h2>
          <p className="mt-1 mb-4 text-xs sm:text-sm text-slate-500">
            Deterministic screening thresholds used by MamaCare Pro.
          </p>
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[#0b3b36]">
                <th className="px-3 py-2 font-bold">Parameter</th>
                <th className="px-3 py-2 font-bold">Moderate Alert</th>
                <th className="px-3 py-2 font-bold">High Risk / Urgent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              <tr>
                <td className="px-3 py-2.5 font-semibold text-slate-900">Blood Pressure</td>
                <td className="px-3 py-2.5 font-mono-tabular text-xs">
                  SBP 130–139 / DBP 85–89
                  <br />
                  or +20/+10 mmHg rise
                </td>
                <td className="px-3 py-2.5 font-mono-tabular text-xs">
                  &ge; 140/90 mmHg
                  <br />
                  or &ge; +15 mmHg DBP surge
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-semibold text-slate-900">Urinalysis Protein</td>
                <td className="px-3 py-2.5 font-mono-tabular text-xs">Trace or +1</td>
                <td className="px-3 py-2.5 font-mono-tabular text-xs">+2 or +3 (Preeclampsia alert)</td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-semibold text-slate-900">Hemoglobin (Hb)</td>
                <td className="px-3 py-2.5 font-mono-tabular text-xs">7.0 – 10.9 g/dL</td>
                <td className="px-3 py-2.5 font-mono-tabular text-xs">&lt; 7.0 g/dL (Severe anemia)</td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-semibold text-slate-900">Fundal Height &amp; FHR</td>
                <td className="px-3 py-2.5 font-mono-tabular text-xs">FH &gt; &plusmn;3 cm vs GA</td>
                <td className="px-3 py-2.5 font-mono-tabular text-xs">FHR &lt; 110 or &gt; 160 bpm</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-[#c8963e] bg-white p-5 sm:p-6 overflow-x-auto">
          <h2 className="text-base font-bold text-slate-900">03. Multilingual Danger-Sign Phrase Reference</h2>
          <p className="mt-1 mb-4 text-xs sm:text-sm text-slate-500">
            Verbal screening phrases in Hausa, Yoruba, and Igbo for rapid intake.
          </p>
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[#0b3b36]">
                <th className="px-2.5 py-2 font-bold">Danger Sign</th>
                <th className="px-2.5 py-2 font-bold">Hausa</th>
                <th className="px-2.5 py-2 font-bold">Yoruba</th>
                <th className="px-2.5 py-2 font-bold">Igbo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              <tr>
                <td className="px-2.5 py-2 font-semibold text-slate-900">Severe Headache</td>
                <td className="px-2.5 py-2">Ciwon kai mai tsanani</td>
                <td className="px-2.5 py-2">Orí fífọ́ líle</td>
                <td className="px-2.5 py-2">Isi ọwụwa siri ike</td>
              </tr>
              <tr>
                <td className="px-2.5 py-2 font-semibold text-slate-900">Blurred Vision</td>
                <td className="px-2.5 py-2">Duhun gani</td>
                <td className="px-2.5 py-2">Ojú ríran bàìbàì</td>
                <td className="px-2.5 py-2">Anya ọchịchịrị</td>
              </tr>
              <tr>
                <td className="px-2.5 py-2 font-semibold text-slate-900">Swollen Feet / Face</td>
                <td className="px-2.5 py-2">Kumburin ƙafa / fuska</td>
                <td className="px-2.5 py-2">Wíwú ẹsẹ̀ / ojú</td>
                <td className="px-2.5 py-2">Ụkwụ / ihu zịrị azị</td>
              </tr>
              <tr>
                <td className="px-2.5 py-2 font-semibold text-slate-900">Reduced Fetal Movement</td>
                <td className="px-2.5 py-2">Jariri ba ya motsi sosai</td>
                <td className="px-2.5 py-2">Ọmọ inú kò yí dáadáa</td>
                <td className="px-2.5 py-2">Nwa anaghị emegharị ahụ</td>
              </tr>
              <tr>
                <td className="px-2.5 py-2 font-semibold text-slate-900">Vaginal Bleeding</td>
                <td className="px-2.5 py-2">Zubar jini</td>
                <td className="px-2.5 py-2">Ẹ̀jẹ̀ rírí</td>
                <td className="px-2.5 py-2">Ọbara na-apụta</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-[#c8963e] bg-white p-5 sm:p-6">
          <h2 className="text-base font-bold text-slate-900">04. Stockouts, Poor Data &amp; Shift Backup Guide</h2>
          <p className="mt-1 mb-4 text-xs sm:text-sm text-slate-500">
            Practical guidance for uninterrupted offline clinic operations.
          </p>
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <tbody className="divide-y divide-slate-200 text-slate-700">
              <tr>
                <td className="py-2.5 pr-3 font-semibold text-slate-900">Test Strip / Hb Stockout</td>
                <td className="py-2.5">
                  Select <em>Not Available (Strip Stockout)</em> for Urinalysis Protein and leave Hb blank. MamaCare Pro automatically activates <strong>Conservative Safety Mode</strong>.
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-semibold text-slate-900">Daily vs Total Tracking</td>
                <td className="py-2.5">
                  Switch between <strong>Daily</strong> (today&apos;s shift) and <strong>Total</strong> (all saved records) in the Clinic Queue and Fairness Audit views.
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-semibold text-slate-900">Printing Referral Slips</td>
                <td className="py-2.5">
                  Open <strong>Clinic Queue</strong>, tap <strong>Slip</strong> next to any verified patient, and click <strong>Print Referral Slip</strong> for hospital handoff.
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-semibold text-slate-900">End-of-Shift Backup</td>
                <td className="py-2.5">
                  Use <strong>Export CSV</strong> or <strong>Export JSON</strong> in the Queue view to save a local backup copy before clearing device storage.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
