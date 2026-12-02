import React, { useEffect, useRef, useState } from 'react';

interface DemoVideoModalProps {
  open: boolean;
  onClose: () => void;
}

export const DemoVideoModal: React.FC<DemoVideoModalProps> = ({ open, onClose }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [downloadLabel, setDownloadLabel] = useState('Save MP4 to Phone');
  const [downloading, setDownloading] = useState(false);
  const [copyLabel, setCopyLabel] = useState('Copy Video Link');
  const [playbackError, setPlaybackError] = useState(false);

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/maternaguard-demo-60s.mp4`
      : '/maternaguard-demo-60s.mp4';

  useEffect(() => {
    if (!open && videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }
    if (open) {
      setPlaybackError(false);
    }
  }, [open]);

  if (!open) return null;

  const handleDownload = async () => {
    setDownloadLabel('Preparing MP4...');
    setDownloading(true);
    try {
      const resp = await fetch('/maternaguard-demo-60s.mp4');
      if (!resp.ok) throw new Error('Failed');
      const blob = await resp.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = 'MamaCare-Pro-Demo-Video.mp4';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 8000);
      setDownloadLabel('Download Started');
    } catch {
      setDownloadLabel('Use Direct URL Below');
    } finally {
      setDownloading(false);
      setTimeout(() => setDownloadLabel('Save MP4 to Phone'), 2400);
    }
  };

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setCopyLabel('Link Copied');
    } catch {
      setCopyLabel('Copy Link Below');
    }
    setTimeout(() => setCopyLabel('Copy Video Link'), 2200);
  };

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
              MamaCare Pro · Guided Walkthrough Video
            </h2>
            <p className="text-xs text-teal-100/80 mt-0.5">
              1920 × 1080 Full HD MP4 · Male Voiceover &amp; Word-by-Word Captions
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={downloading}
              onClick={handleDownload}
              className="min-h-[38px] rounded-lg bg-gradient-to-r from-[#dfb35c] to-[#c8963e] px-3.5 py-1.5 text-xs font-bold text-[#062522] hover:from-[#efd08c] hover:to-[#dfb35c] disabled:opacity-60"
            >
              {downloadLabel}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              {copyLabel}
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

        <div className="p-5 space-y-3">
          <video
            ref={videoRef}
            controls
            playsInline
            preload="metadata"
            onError={() => setPlaybackError(true)}
            className="w-full aspect-video rounded-lg border border-slate-200 bg-[#062522] block"
          >
            <source src="/maternaguard-demo-60s.mp4" type="video/mp4" />
          </video>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="demoDirectUrlInput" className="text-xs font-semibold text-slate-600">
              Direct MP4 URL:
            </label>
            <input
              id="demoDirectUrlInput"
              type="text"
              readOnly
              value={shareUrl}
              onClick={(e) => e.currentTarget.select()}
              className="flex-1 min-w-[240px] rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 font-mono-tabular text-xs text-slate-700"
            />
          </div>

          {playbackError && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              Direct video playback requires serving the app bundle with the hosted demo MP4 asset.
            </div>
          )}

          <p className="text-xs text-slate-500">
            To save on your phone: tap <strong>Save MP4 to Phone</strong> or copy the direct MP4 URL into Chrome or Safari.
          </p>
        </div>
      </div>
    </div>
  );
};
