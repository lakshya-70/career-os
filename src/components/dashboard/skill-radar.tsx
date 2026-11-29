"use client";

import { buildCoverage } from "@/lib/insights";
import type { SkillAnalysis } from "@/lib/types";
import { cn } from "@/lib/utils";

const SIZE = 320;
const CENTER = SIZE / 2;
const RADIUS = 108;

function polarPoint(index: number, count: number, value: number) {
  const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
  const radius = (RADIUS * value) / 100;
  return {
    x: CENTER + Math.cos(angle) * radius,
    y: CENTER + Math.sin(angle) * radius,
  };
}

function polygonPoints(values: number[]) {
  return values
    .map((value, index) => {
      const point = polarPoint(index, values.length, value);
      return `${point.x.toFixed(1)},${point.y.toFixed(1)}`;
    })
    .join(" ");
}

export function SkillRadar({
  analysis,
  targetRole,
  completedMilestones,
  totalMilestones,
  className,
}: {
  analysis: SkillAnalysis;
  targetRole: string;
  completedMilestones: number;
  totalMilestones: number;
  className?: string;
}) {
  const axes = buildCoverage(analysis, targetRole, completedMilestones, totalMilestones);
  const gridLevels = [25, 50, 75, 100];
  const labelRadius = RADIUS + 24;

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="w-full max-w-[340px]"
        role="img"
        aria-label={`Skill coverage radar for ${targetRole}`}
      >
        {gridLevels.map((level) => (
          <polygon
            key={level}
            points={polygonPoints(axes.map(() => level))}
            fill={level === 100 ? "rgba(148,163,184,0.03)" : "none"}
            stroke="rgba(148,163,184,0.14)"
            strokeWidth="1"
          />
        ))}

        {axes.map((axis, index) => {
          const outer = polarPoint(index, axes.length, 100);
          const label = polarPoint(index, axes.length, 100);
          const labelX = CENTER + ((label.x - CENTER) / RADIUS) * labelRadius;
          const labelY = CENTER + ((label.y - CENTER) / RADIUS) * labelRadius;
          const anchor =
            Math.abs(labelX - CENTER) < 12 ? "middle" : labelX > CENTER ? "start" : "end";
          return (
            <g key={axis.label}>
              <line
                x1={CENTER}
                y1={CENTER}
                x2={outer.x}
                y2={outer.y}
                stroke="rgba(148,163,184,0.12)"
                strokeWidth="1"
              />
              <text
                x={labelX}
                y={labelY + 3}
                textAnchor={anchor}
                fill="#94a3b8"
                fontSize="10"
                fontWeight="500"
              >
                {axis.label}
              </text>
              <text
                x={labelX}
                y={labelY + 15}
                textAnchor={anchor}
                fill="#f59e0b"
                fontSize="9"
                fontWeight="600"
              >
                {axis.current}%
              </text>
            </g>
          );
        })}

        <polygon
          points={polygonPoints(axes.map((axis) => axis.target))}
          fill="rgba(148,163,184,0.04)"
          stroke="rgba(203,213,225,0.35)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />

        <polygon
          points={polygonPoints(axes.map((axis) => Math.max(axis.current, 4)))}
          fill="rgba(245,158,11,0.18)"
          stroke="#f59e0b"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {axes.map((axis, index) => {
          const point = polarPoint(index, axes.length, Math.max(axis.current, 4));
          return (
            <circle
              key={axis.label}
              cx={point.x}
              cy={point.y}
              r="3.5"
              fill="#fbbf24"
              stroke="#0b1222"
              strokeWidth="1.5"
            />
          );
        })}
      </svg>

      <div className="mt-2 flex items-center gap-4 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-brand-400" />
          Where you stand
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-4 border-t border-dashed border-slate-400" />
          Role-ready target
        </span>
      </div>
    </div>
  );
}

export function CoverageBars({
  analysis,
  targetRole,
  completedMilestones,
  totalMilestones,
}: {
  analysis: SkillAnalysis;
  targetRole: string;
  completedMilestones: number;
  totalMilestones: number;
}) {
  const axes = buildCoverage(analysis, targetRole, completedMilestones, totalMilestones);
  return (
    <div className="space-y-3.5">
      {axes.map((axis) => (
        <div key={axis.label}>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-slate-400">{axis.label}</span>
            <span className="tabular-nums text-slate-500">
              <span className="font-semibold text-brand-300">{axis.current}%</span>
              <span className="mx-1 text-slate-600">/</span>
              {axis.target}%
            </span>
          </div>
          <div className="relative h-2 overflow-hidden rounded-full bg-white/[0.07]">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-brand-600 to-brand-400 transition-all duration-700"
              style={{ width: `${axis.current}%` }}
            />
            <div
              className="absolute inset-y-0 w-px bg-slate-300/60"
              style={{ left: `${axis.target}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
