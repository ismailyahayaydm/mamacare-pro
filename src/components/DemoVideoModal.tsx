import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BRAND_ASSETS } from '../data/clinicalCatalog';

interface DemoVideoModalProps {
  open: boolean;
  onClose: () => void;
}

const WALKTHROUGH_STEPS = [
  {
    title: '1. Maternal Antenatal Intake & LMP Calculator',
    description:
      'Record patient identifiers, automatically calculate gestational age and expected delivery date (EDD) from LMP, and flag outlier maternal ages (<12 or >55 years) before logging.',
    image: BRAND_ASSETS.midwifeCare,
    alt: 'Midwife checking maternal blood pressure at an antenatal clinic',
  },
  {
    title: '2. Multi-Visit Blood Pressure Trajectory',
    description:
      'Compare Visit 1, Visit 2, and Today BP readings side-by-side to spot progressive gestational hypertension or preeclampsia rises early.',
    image: BRAND_ASSETS.bpMonitor,
    alt: 'Digital and aneroid blood pressure monitors with stethoscope',
  },
  {
    title: '3. Lab Screening & Stockout Safety Mode',
    description:
      'Track urinalysis protein, hemoglobin levels, fundal height, and fetal heart rate. When strips or cuvettes are out of stock, Conservative Safety Mode prevents silent false-low scores.',
    image: BRAND_ASSETS.labDiagnostics,
    alt: 'Urinalysis strip bottle, portable hemoglobin meter, and prenatal capsules',
  },
  {
    title: '4. Anatomy Tracking & FMOH Referral Slips',
    description:
      'Capture symptoms in English, Hausa, Yoruba, or Igbo, verify clinical decisions with Staff ID and timestamp, and export CSV/JSON or print referral slips offline.',
    image: BRAND_ASSETS.pregnancyAnatomy,
    alt: 'Third-trimester maternal-fetal anatomy and fundal height diagram',
  },
];

export const DemoVideoModal: React.FC<DemoVideoModalProps> = ({ open, onClose }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoSrc = (import.meta.env.VITE_WALKTHROUGH_VIDEO_URL || '').trim();
  const [stepIndex, setStepIndex] = useState(0);
  const [playbackError, setPlaybackError] = useState(false);

  useEffect(() => {
    if (!open && videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }
    if (open) {
      setPlaybackError(false);
    }
  }, [open]);

  if (!open) return null;

  const currentStep = WALKTHROUGH_STEPS[stepIndex];

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#062522]/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demoModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-xl border border-[#dfb35c] bg-white shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0b3b36] px-5 py-4 border-b border-[#dfb35c]/50 text-white">
          <div>
            <h2 id="demoModalTitle" className="text-base font-bold text-[#efd08c]">
              MamaCare Pro · Clinical Workflow Walkthrough
            </h2>
            <p className="text-xs text-teal-100/80 mt-0.5">
              Step-by-step overview of antenatal intake, multi-visit BP tracking, and local referral workflow
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] rounded-lg border border-amber-300/50 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-amber-100 hover:bg-white/15"
          >
            Close
          </button>
        </div>

        <div className="p-5 space-y-4">
          {videoSrc && !playbackError ? (
            <video
              ref={videoRef}
              controls
              playsInline
              preload="metadata"
              onError={() => setPlaybackError(true)}
              className="w-full aspect-video rounded-lg border border-slate-200 bg-[#062522] block"
            >
              <source src={videoSrc} type="video/mp4" />
            </video>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-[1.1fr_1fr] items-stretch">
                <div className="bg-[#062522] h-64 md:h-80">
                  <img
                    src={currentStep.image}
                    alt={currentStep.alt}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 sm:p-6 flex flex-col justify-between bg-white">
                  <div>
                    <div className="text-xs font-bold text-[#9f2d4b] uppercase tracking-wider">
                      Step {stepIndex + 1} of {WALKTHROUGH_STEPS.length}
                    </div>
                    <h3 className="mt-1.5 text-lg font-bold text-slate-900">
                      {currentStep.title}
                    </h3>
                    <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                      {currentStep.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-3 pt-4 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() =>
                        setStepIndex((i) => (i === 0 ? WALKTHROUGH_STEPS.length - 1 : i - 1))
                      }
                      className="inline-flex items-center gap-1 min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Previous</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      {WALKTHROUGH_STEPS.map((step, idx) => (
                        <button
                          key={step.title}
                          type="button"
                          aria-label={`View step ${idx + 1}`}
                          onClick={() => setStepIndex(idx)}
                          className={`h-2.5 rounded-full transition-all ${
                            idx === stepIndex ? 'w-6 bg-[#0b3b36]' : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setStepIndex((i) => (i + 1) % WALKTHROUGH_STEPS.length)
                      }
                      className="inline-flex items-center gap-1 min-h-[38px] rounded-lg bg-[#0b3b36] px-3 py-1.5 text-xs font-semibold text-[#efd08c] hover:bg-[#125850]"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
