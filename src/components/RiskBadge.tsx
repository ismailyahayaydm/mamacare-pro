import React from 'react';
import { AlertTriangle, AlertCircle, Check } from 'lucide-react';
import { RISK_META } from '../data/clinicalCatalog';
import type { RiskTier } from '../types/maternal';

interface RiskBadgeProps {
  tier: RiskTier;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ tier }) => {
  const meta = RISK_META[tier] || RISK_META.low;

  const styleMap: Record<RiskTier, string> = {
    high: 'bg-red-50 text-red-800 border-red-300',
    moderate: 'bg-amber-50 text-amber-800 border-amber-300',
    low: 'bg-emerald-50 text-emerald-900 border-emerald-300',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-bold whitespace-nowrap shrink-0 ${styleMap[tier]}`}
    >
      {tier === 'high' && <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />}
      {tier === 'moderate' && <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />}
      {tier === 'low' && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
      <span>{meta.label}</span>
    </span>
  );
};
