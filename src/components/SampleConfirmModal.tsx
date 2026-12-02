import React from 'react';

interface SampleConfirmModalProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const SampleConfirmModal: React.FC<SampleConfirmModalProps> = ({
  open,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#062522]/75 p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="sampleConfirmTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-lg rounded-xl border border-[#dfb35c] bg-white shadow-2xl overflow-hidden">
        <div className="bg-[#0b3b36] px-6 py-4 border-b border-[#dfb35c]/50">
          <h2 id="sampleConfirmTitle" className="text-base font-bold text-[#efd08c]">
            Overwrite Existing Form Data?
          </h2>
          <p className="text-xs text-teal-100/80 mt-0.5">
            Confirmation required before loading sample case
          </p>
        </div>
        <div className="p-6 space-y-5">
          <p className="text-sm text-slate-800 leading-relaxed">
            You have already entered or modified data in the antenatal intake form. Loading the example case (
            <strong>Aisha B. (example)</strong>) will replace your current form entries.
          </p>
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              id="cancelSampleOverwriteBtn"
              onClick={onCancel}
              className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
            >
              Cancel &amp; Keep Current Data
            </button>
            <button
              type="button"
              id="confirmSampleOverwriteBtn"
              onClick={onConfirm}
              className="min-h-[40px] rounded-lg bg-gradient-to-r from-[#dfb35c] to-[#c8963e] px-4 py-2 text-sm font-bold text-[#062522] hover:from-[#efd08c] hover:to-[#dfb35c] transition-colors"
            >
              Overwrite &amp; Load Example Case
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
