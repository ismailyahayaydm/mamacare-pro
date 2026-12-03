import React from 'react';
import { Activity, BookOpen, ClipboardList, ShieldCheck, PlayCircle } from 'lucide-react';
import type { AppViewTab } from '../types/maternal';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  activeTab: AppViewTab;
  onSelectTab: (tab: AppViewTab) => void;
  queueCount: number;
  onOpenDemoVideo: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  queueCount,
  onOpenDemoVideo,
}) => {
  const navItems: Array<{ id: AppViewTab; label: string; shortLabel: string }> = [
    { id: 'triage', label: 'Health Tracker', shortLabel: 'Tracker' },
    { id: 'queue', label: 'Clinic Queue', shortLabel: 'Queue' },
    { id: 'governance', label: 'Fairness & Quality', shortLabel: 'Audit' },
    { id: 'help', label: 'Help Guide', shortLabel: 'Guide' },
  ];

  const getMobileIcon = (id: AppViewTab) => {
    switch (id) {
      case 'triage':
        return <Activity className="w-5 h-5" aria-hidden="true" />;
      case 'queue':
        return <ClipboardList className="w-5 h-5" aria-hidden="true" />;
      case 'governance':
        return <ShieldCheck className="w-5 h-5" aria-hidden="true" />;
      case 'help':
        return <BookOpen className="w-5 h-5" aria-hidden="true" />;
    }
  };

  return (
    <>
      <header className="no-print sticky top-0 z-30 border-b border-[#dfb35c]/35 bg-[#062522] text-white">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4 md:gap-8 px-4 sm:px-6 h-14 md:h-16">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#tracker"
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('triage');
            }}
            className="text-lg sm:text-xl font-bold tracking-tight text-[#efd08c] whitespace-nowrap shrink-0 hover:text-amber-200 transition-colors"
          >
            MamaCare Pro
          </a>

          {/* Zone 2: Desktop Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-6" role="tablist" aria-label="Workspace Views">
            {navItems.map((item) => {
              const selected = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onSelectTab(item.id)}
                  className={`relative inline-flex items-center gap-1.5 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    selected
                      ? 'text-[#efd08c] border-b-2 border-[#db6482]'
                      : 'text-teal-100/80 hover:text-white border-b-2 border-transparent'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'queue' && (
                    <span className="font-mono-tabular text-xs font-bold text-[#f294a8]">
                      ({queueCount})
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action (+ conditional PWA Install) */}
          <div className="flex items-center gap-2.5 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={onOpenDemoVideo}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#dfb35c] to-[#c8963e] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold text-[#062522] hover:from-[#efd08c] hover:to-[#dfb35c] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <PlayCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Workflow Tour</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (Thumb-Zone Navigation, compact 56px height) */}
      <nav
        className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 grid grid-cols-4 h-14 border-t border-[#dfb35c]/30 bg-[#062522]/95 backdrop-blur-md text-teal-100"
        aria-label="Mobile Navigation"
      >
        {navItems.map((item) => {
          const selected = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors min-h-[44px] ${
                selected ? 'text-[#efd08c] bg-white/10' : 'text-teal-100/75 hover:text-white'
              }`}
            >
              {getMobileIcon(item.id)}
              <span className="whitespace-nowrap">
                {item.shortLabel}
                {item.id === 'queue' ? ` (${queueCount})` : ''}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
