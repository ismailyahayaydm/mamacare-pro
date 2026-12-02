import React from 'react';
import { numVal } from '../utils/riskEngine';

interface BpTrajectoryChartProps {
  v1Sbp: string;
  v1Dbp: string;
  v2Sbp: string;
  v2Dbp: string;
  bpSystolic: string;
  bpDiastolic: string;
}

export const BpTrajectoryChart: React.FC<BpTrajectoryChartProps> = ({
  v1Sbp,
  v1Dbp,
  v2Sbp,
  v2Dbp,
  bpSystolic,
  bpDiastolic,
}) => {
  const pts = [
    { label: 'Visit 1', sbp: numVal(v1Sbp), dbp: numVal(v1Dbp) },
    { label: 'Visit 2', sbp: numVal(v2Sbp), dbp: numVal(v2Dbp) },
    { label: 'Today', sbp: numVal(bpSystolic), dbp: numVal(bpDiastolic) },
  ];

  const xs = [44, 170, 296];
  const mapY = (val: number) => {
    const clamped = Math.max(50, Math.min(180, val));
    return 74 - ((clamped - 50) / 130) * 58;
  };

  const threshold140Y = Number(mapY(140).toFixed(1));
  const threshold90Y = Number(mapY(90).toFixed(1));

  const validSbp = pts
    .map((p, i) => (p.sbp !== null ? ([xs[i], mapY(p.sbp), p.sbp] as [number, number, number]) : null))
    .filter((v): v is [number, number, number] => v !== null);

  const validDbp = pts
    .map((p, i) => (p.dbp !== null ? ([xs[i], mapY(p.dbp), p.dbp] as [number, number, number]) : null))
    .filter((v): v is [number, number, number] => v !== null);

  const polySbp = validSbp.length >= 2 ? validSbp.map((p) => `${p[0]},${p[1].toFixed(1)}`).join(' ') : '';
  const polyDbp = validDbp.length >= 2 ? validDbp.map((p) => `${p[0]},${p[1].toFixed(1)}`).join(' ') : '';

  return (
    <div className="rounded-lg border border-slate-200 bg-[#f4f7f6] p-3">
      <div className="text-xs font-semibold text-slate-600 mb-1">
        Multi-Visit BP Trajectory (SBP / DBP mmHg)
      </div>
      <svg
        viewBox="0 0 340 94"
        className="w-full h-[94px]"
        role="img"
        aria-label="Longitudinal blood pressure trajectory chart"
      >
        <line
          x1="20"
          y1={threshold140Y}
          x2="320"
          y2={threshold140Y}
          stroke="#fca5a5"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        <text x="322" y={threshold140Y + 3} fontSize="9" fill="#991b1b" fontFamily="monospace">
          140
        </text>
        <line
          x1="20"
          y1={threshold90Y}
          x2="320"
          y2={threshold90Y}
          stroke="#fcd34d"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        <text x="322" y={threshold90Y + 3} fontSize="9" fill="#92400e" fontFamily="monospace">
          90
        </text>

        {polySbp && <polyline fill="none" stroke="#0b3b36" strokeWidth="2.4" points={polySbp} />}
        {polyDbp && <polyline fill="none" stroke="#c24162" strokeWidth="2.4" points={polyDbp} />}

        {validSbp.map((p, idx) => (
          <g key={`sbp-${idx}`}>
            <circle cx={p[0]} cy={Number(p[1].toFixed(1))} r="3.8" fill="#0b3b36" />
            <text
              x={p[0]}
              y={Number((p[1] - 6).toFixed(1))}
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fill="#0b3b36"
              fontFamily="monospace"
            >
              {p[2]}
            </text>
          </g>
        ))}

        {validDbp.map((p, idx) => (
          <g key={`dbp-${idx}`}>
            <circle cx={p[0]} cy={Number(p[1].toFixed(1))} r="3.8" fill="#c24162" />
            <text
              x={p[0]}
              y={Number((p[1] + 11).toFixed(1))}
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fill="#9f2d4b"
              fontFamily="monospace"
            >
              {p[2]}
            </text>
          </g>
        ))}

        {pts.map((p, i) => (
          <text key={p.label} x={xs[i]} y="90" textAnchor="middle" fontSize="9.5" fill="#475569">
            {p.label}
          </text>
        ))}
      </svg>
    </div>
  );
};
