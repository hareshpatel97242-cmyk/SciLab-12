import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

interface AnalogMeterProps {
  type: 'ammeter' | 'voltmeter' | 'galvanometer';
  value: number; // current value
  maxValue: number;
  minValue?: number;
  unit: string;
  label: string;
  gujaratiLabel: string;
  subdivision?: number;
  isCircuitClosed?: boolean;
}

export const AnalogMeter: React.FC<AnalogMeterProps> = ({
  type,
  value,
  maxValue,
  minValue = 0,
  unit,
  label,
  gujaratiLabel,
  isCircuitClosed = true,
}) => {
  const { language } = useLanguage();
  const rangeLabel = language === 'en' ? 'Range:' : language === 'hi' ? 'परास:' : 'રેન્જ:';
  // Angle range: -60 deg (min) to +60 deg (max) for standard 120-degree gauge dial
  // For Galvanometer: 0 is in the middle (-60 to +60, 0 at 0 deg)
  const isCenterZero = type === 'galvanometer';
  
  let angle = -60;
  if (isCenterZero) {
    // value ranges from -maxValue to +maxValue
    const clampedVal = Math.max(-maxValue, Math.min(maxValue, value));
    angle = (clampedVal / maxValue) * 60;
  } else {
    const range = maxValue - minValue;
    const clampedVal = Math.max(minValue, Math.min(maxValue, isCircuitClosed ? value : minValue));
    const fraction = (clampedVal - minValue) / range;
    angle = -60 + fraction * 120;
  }

  // Ticks generation
  const ticksCount = 10;
  const subTicksCount = 50;

  return (
    <div className="relative w-full max-w-[210px] aspect-[1/0.95] bg-gradient-to-b from-slate-800 to-slate-900 rounded-2xl border-2 border-slate-700 shadow-xl p-3 flex flex-col items-center justify-between select-none">
      {/* Top Glass / Dial Box */}
      <div className="relative w-full h-[125px] bg-gradient-to-b from-amber-50 to-amber-100/95 rounded-xl border border-amber-200 shadow-inner overflow-hidden flex items-center justify-center">
        {/* Mirror strip for parallax correction in real lab */}
        <div className="absolute top-[32px] w-[65%] h-[7px] bg-gradient-to-r from-slate-300 via-slate-100 to-slate-300 rounded-full border border-slate-400/60 opacity-80" />

        {/* SVG Dial Markings */}
        <svg viewBox="0 0 200 130" className="w-full h-full">
          {/* Outer Arc */}
          <path
            d="M 25 110 A 90 90 0 0 1 175 110"
            fill="none"
            stroke="#1e293b"
            strokeWidth="1.8"
          />

          {/* Sub ticks */}
          {Array.from({ length: subTicksCount + 1 }).map((_, i) => {
            const frac = i / subTicksCount;
            const deg = -60 + frac * 120;
            const rad = ((deg - 90) * Math.PI) / 180;
            const r1 = 90;
            const r2 = i % 5 === 0 ? 76 : 83;
            const x1 = 100 + r1 * Math.cos(rad);
            const y1 = 110 + r1 * Math.sin(rad);
            const x2 = 100 + r2 * Math.cos(rad);
            const y2 = 110 + r2 * Math.sin(rad);
            return (
              <line
                key={`sub-${i}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={i % 5 === 0 ? '#0f172a' : '#64748b'}
                strokeWidth={i % 5 === 0 ? 1.5 : 0.8}
              />
            );
          })}

          {/* Major Labels */}
          {Array.from({ length: ticksCount + 1 }).map((_, i) => {
            const frac = i / ticksCount;
            const deg = -60 + frac * 120;
            const rad = ((deg - 90) * Math.PI) / 180;
            const rText = 62;
            const tx = 100 + rText * Math.cos(rad);
            const ty = 110 + rText * Math.sin(rad);

            let tickVal: string;
            if (isCenterZero) {
              const v = Math.round(-maxValue + frac * (2 * maxValue));
              tickVal = Math.abs(v).toString();
            } else {
              const v = minValue + frac * (maxValue - minValue);
              tickVal = v % 1 === 0 ? v.toFixed(0) : v.toFixed(1);
            }

            return (
              <text
                key={`txt-${i}`}
                x={tx}
                y={ty + 4}
                fontSize="8.5"
                fontWeight="700"
                fontFamily="monospace"
                fill="#0f172a"
                textAnchor="middle"
              >
                {tickVal}
              </text>
            );
          })}

          {/* Dial Center Symbol Badge (A, V, G) */}
          <text
            x="100"
            y="70"
            fontSize="19"
            fontWeight="800"
            fill={type === 'ammeter' ? '#0369a1' : type === 'voltmeter' ? '#b91c1c' : '#4d7c0f'}
            textAnchor="middle"
            fontFamily="sans-serif"
          >
            {label}
          </text>

          {/* Needle / Pointer */}
          <g
            style={{
              transform: `rotate(${angle}deg)`,
              transformOrigin: '100px 110px',
              transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          >
            {/* Red needle tip */}
            <line
              x1="100"
              y1="110"
              x2="100"
              y2="20"
              stroke="#dc2626"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            {/* Needle counterweight */}
            <circle cx="100" cy="118" r="4" fill="#991b1b" />
          </g>

          {/* Pivot cap */}
          <circle cx="100" cy="110" r="7" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
          <circle cx="100" cy="110" r="2.5" fill="#f8fafc" />
        </svg>
      </div>

      {/* Bottom Meter Info and Digital Readout */}
      <div className="w-full mt-2 flex items-center justify-between px-1">
        <div className="text-left">
          <span className="text-[11px] font-bold text-slate-300 block leading-tight">
            {gujaratiLabel}
          </span>
          <span className="text-[9px] text-slate-400">
            {rangeLabel} {minValue} - {maxValue} {unit}
          </span>
        </div>
        <div className="bg-slate-950 px-2 py-0.5 rounded border border-slate-700/80 font-mono text-emerald-400 font-bold text-xs tracking-wider shadow-inner">
          {(isCircuitClosed ? value : 0).toFixed(2)} {unit}
        </div>
      </div>
    </div>
  );
};
