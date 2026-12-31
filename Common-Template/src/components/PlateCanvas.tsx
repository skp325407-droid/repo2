import React, { useState } from 'react';
import { FOOD_BY_ID, FOOD_GROUPS, GROUP_BY_ID, FoodGroupId, PlateItem } from '../data/foods';
import { GROUP_WHY } from '../data/plans';
import { GroupPercentages } from '../utils/portions';

const CENTER = 200;
const WEDGE_R = 166;

const QUICK_BADGES: Array<{ foodId: string; angle: number }> = [
  { foodId: 'broccoli', angle: -90 },
  { foodId: 'carrots', angle: -39 },
  { foodId: 'brown-rice', angle: 12 },
  { foodId: 'chicken', angle: 63 },
  { foodId: 'salmon', angle: 115 },
  { foodId: 'apple', angle: 166 },
  { foodId: 'avocado', angle: 217 },
];

const QUICK_TRAY = [
  'broccoli',
  'carrots',
  'brown-rice',
  'chicken',
  'salmon',
  'apple',
  'avocado',
  'yogurt',
];

function polar(deg: number, radius: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return {
    x: CENTER + radius * Math.cos(rad),
    y: CENTER + radius * Math.sin(rad),
  };
}

function polarPercent(deg: number, radiusPct: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return {
    left: `${50 + radiusPct * Math.cos(rad)}%`,
    top: `${50 + radiusPct * Math.sin(rad)}%`,
  };
}

function wedgePath(start: number, end: number, radius = WEDGE_R) {
  const sweep = end - start;
  if (sweep >= 359.9) {
    return `M ${CENTER} ${CENTER - radius} A ${radius} ${radius} 0 1 1 ${CENTER} ${CENTER + radius} A ${radius} ${radius} 0 1 1 ${CENTER} ${CENTER - radius} Z`;
  }
  const p1 = polar(start, radius);
  const p2 = polar(end, radius);
  const largeArc = sweep > 180 ? 1 : 0;
  return `M ${CENTER} ${CENTER} L ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} Z`;
}

interface PlateCanvasProps {
  items: PlateItem[];
  percentages: GroupPercentages;
  score: number;
  dark: boolean;
  selectedGroup: FoodGroupId | 'all';
  bounceGroup: FoodGroupId | null;
  onSelectGroup: (group: FoodGroupId | 'all') => void;
  onRemove: (uid: string) => void;
  onQuickAdd: (foodId: string) => void;
  onDropFood: (foodId: string, group: FoodGroupId) => void;
}

export const PlateCanvas: React.FC<PlateCanvasProps> = ({
  items,
  percentages,
  score,
  dark,
  selectedGroup,
  bounceGroup,
  onSelectGroup,
  onRemove,
  onQuickAdd,
  onDropFood,
}) => {
  const [highlightGroup, setHighlightGroup] = useState<FoodGroupId | null>(null);
  const [tip, setTip] = useState<{ group: FoodGroupId; x: number; y: number } | null>(null);

  // Build cumulative angles from the live percentages (always summing to 100%).
  let cursor = 0;
  const wedges = FOOD_GROUPS.map((group) => {
    const pct = percentages[group.id];
    const start = cursor;
    const end = cursor + (pct / 100) * 360;
    cursor = end;
    return { group, pct, start, end, mid: (start + end) / 2 };
  });

  const groupItems = FOOD_GROUPS.reduce<Record<FoodGroupId, PlateItem[]>>((acc, g) => {
    acc[g.id] = [];
    return acc;
  }, {} as Record<FoodGroupId, PlateItem[]>);
  for (const item of items) {
    const food = FOOD_BY_ID[item.foodId];
    if (food) groupItems[food.group].push(item);
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative mx-auto aspect-square w-full max-w-[390px] select-none">
        {/* Soft halo behind the plate */}
        <div
          className={`pointer-events-none absolute -inset-4 rounded-full blur-2xl ${
            dark
              ? 'bg-gradient-to-br from-leaf-800/40 via-slate-900/20 to-citrus-800/30'
              : 'bg-gradient-to-br from-leaf-100/70 via-white/40 to-citrus-100/50'
          }`}
        />

        {/* Realistic circular SVG plate */}
        <svg
          viewBox="0 0 400 400"
          className="absolute inset-[10%] h-[80%] w-[80%] overflow-visible"
          role="img"
          aria-label="Interactive meal plate divided into five food groups"
        >
          <defs>
            <filter id="plateShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="9" stdDeviation="11" floodColor="#2d5f43" floodOpacity="0.16" />
            </filter>
            <filter id="tokenShadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#2d5f43" floodOpacity="0.22" />
            </filter>
            <radialGradient id="rimGrad" cx="32%" cy="22%" r="85%">
              <stop offset="0%" stopColor={dark ? '#334155' : '#ffffff'} />
              <stop offset="72%" stopColor={dark ? '#283649' : '#fcfaf6'} />
              <stop offset="100%" stopColor={dark ? '#1e293b' : '#eee9df'} />
            </radialGradient>
            <radialGradient id="sheen" cx="28%" cy="18%" r="85%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.42" />
              <stop offset="55%" stopColor="#ffffff" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
            <clipPath id="plateClip">
              <circle cx={CENTER} cy={CENTER} r={WEDGE_R} />
            </clipPath>
            {FOOD_GROUPS.map((g) => (
              <linearGradient key={`grad-${g.id}`} id={`wedge-${g.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={g.hex} />
                <stop offset="100%" stopColor={g.hexDeep} />
              </linearGradient>
            ))}
          </defs>

          {/* Ceramic rim & plate base */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={192}
            fill="url(#rimGrad)"
            stroke={dark ? '#475569' : '#e7e2d7'}
            strokeWidth="1.5"
            filter="url(#plateShadow)"
          />
          <circle
            cx={CENTER}
            cy={CENTER}
            r={175}
            fill="none"
            stroke={dark ? '#475569' : '#e9e4da'}
            strokeWidth="2"
          />

          {/* Dynamic wedges */}
          <g clipPath="url(#plateClip)">
            {wedges.map(({ group, pct, start, end, mid }) => {
              if (pct <= 0) return null;
              const isActive = highlightGroup === group.id || selectedGroup === group.id;
              const isBouncing = bounceGroup === group.id;
              const labelRadius = pct >= 8 ? 118 : 128;
              const label = polar(mid, labelRadius);
              return (
                <g
                  key={group.id}
                  className={isBouncing ? 'fp-wedge-bounce' : undefined}
                  role="button"
                  tabIndex={0}
                  aria-label={`${group.name}: ${pct}% of plate. ${GROUP_WHY[group.id]}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectGroup(selectedGroup === group.id ? 'all' : group.id);
                    }
                  }}
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                    if (rect) {
                      setTip({
                        group: group.id,
                        x: (e.clientX - rect.left) / rect.width,
                        y: (e.clientY - rect.top) / rect.height,
                      });
                    }
                    setHighlightGroup(group.id);
                  }}
                  onMouseLeave={() => {
                    setTip(null);
                    setHighlightGroup(null);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'copy';
                    setHighlightGroup(group.id);
                  }}
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) setHighlightGroup(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const foodId = e.dataTransfer.getData('text/plain');
                    setHighlightGroup(null);
                    setTip(null);
                    if (foodId) onDropFood(foodId, group.id);
                  }}
                  onClick={() => onSelectGroup(selectedGroup === group.id ? 'all' : group.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <title>{`${group.name} (${pct}%) — ${GROUP_WHY[group.id]}`}</title>
                  <path
                    d={wedgePath(start, end)}
                    fill={`url(#wedge-${group.id})`}
                    fillOpacity={isActive ? 1 : 0.92}
                    stroke={dark ? '#1e293b' : '#ffffff'}
                    strokeWidth="2.5"
                    className="transition-[fill-opacity] duration-200"
                  />
                  {/* On-plate label & icon */}
                  <g pointerEvents="none" transform={`translate(${label.x.toFixed(1)}, ${label.y.toFixed(1)})`}>
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      y={pct >= 8 ? -16 : -10}
                      fontSize={pct >= 8 ? 22 : 18}
                    >
                      {group.emoji}
                    </text>
                    {pct >= 12 && (
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        y={4}
                        fontSize="12.5"
                        fontWeight="800"
                        fill="#233b2c"
                      >
                        {group.name}
                      </text>
                    )}
                    {pct >= 8 && pct < 12 && (
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        y={4}
                        fontSize="11"
                        fontWeight="800"
                        fill="#233b2c"
                      >
                        {group.shortName}
                      </text>
                    )}
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      y={pct >= 8 ? 21 : 11}
                      fontSize={pct >= 8 ? 14 : 12}
                      fontWeight="800"
                      fill="#1f3327"
                    >
                      {pct}%
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Ceramic sheen */}
            <circle cx={CENTER} cy={CENTER} r={WEDGE_R} fill="url(#sheen)" pointerEvents="none" />

            {/* Placed food tokens */}
            {FOOD_GROUPS.flatMap((group) => {
              const list = groupItems[group.id];
              if (!list.length) return [];
              const wedge = wedges.find((w) => w.group.id === group.id)!;
              const spread = (wedge.pct / 100) * 360 * 0.7;
              return list.map((item, i) => {
                const food = FOOD_BY_ID[item.foodId];
                if (!food) return null;
                const t = list.length === 1 ? 0 : i / (list.length - 1) - 0.5;
                const angle = wedge.mid + t * spread;
                const radius = 76 + (i % 2) * 20;
                const pos = polar(angle, radius);
                return (
                  <g
                    key={item.uid}
                    transform={`translate(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)})`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemove(item.uid);
                    }}
                    className="fp-token-pop cursor-pointer"
                    role="button"
                    aria-label={`Remove ${food.name}`}
                  >
                    <title>{`${food.name} — click to remove`}</title>
                    <circle
                      r="18"
                      fill="#ffffff"
                      stroke={group.hexDeep}
                      strokeWidth="2"
                      filter="url(#tokenShadow)"
                    />
                    <text textAnchor="middle" dominantBaseline="central" y="1" fontSize="20">
                      {food.emoji}
                    </text>
                  </g>
                );
              });
            })}
          </g>

          {/* Center medallion with live balance score */}
          <g pointerEvents="none">
            <circle
              cx={CENTER}
              cy={CENTER}
              r="34"
              fill={dark ? '#1e293b' : '#ffffff'}
              stroke={dark ? '#475569' : '#e7e2d7'}
              strokeWidth="2.5"
            />
            <text
              x={CENTER}
              y={CENTER - 3}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="24"
              fontWeight="800"
              fill={dark ? '#9ccdad' : '#2d5f43'}
            >
              {score}
            </text>
            <text
              x={CENTER}
              y={CENTER + 15}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="8.5"
              fontWeight="800"
              letterSpacing="1"
              fill="#94a3b8"
            >
              / 100
            </text>
          </g>
        </svg>

        {/* Guided hover tooltip explaining each food group */}
        {tip && (
          <div
            role="tooltip"
            className="pointer-events-none absolute z-30 w-48 -translate-x-1/2 -translate-y-[115%] rounded-xl border border-white bg-white/95 p-2.5 shadow-xl backdrop-blur dark:border-slate-700 dark:bg-slate-900/95"
            style={{
              left: `${Math.max(26, Math.min(74, 10 + tip.x * 80))}%`,
              top: `${10 + tip.y * 80}%`,
            }}
          >
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
              {GROUP_BY_ID[tip.group].emoji} {GROUP_BY_ID[tip.group].name} ·{' '}
              {percentages[tip.group]}%
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
              {GROUP_WHY[tip.group]}
            </p>
          </div>
        )}

        {/* Floating quick-add badges around the rim */}
        {QUICK_BADGES.map(({ foodId }, idx) => {
          const food = FOOD_BY_ID[foodId];
          if (!food) return null;
          const group = GROUP_BY_ID[food.group];
          const pos = polarPercent(QUICK_BADGES[idx].angle, 47);
          return (
            <button
              key={foodId}
              type="button"
              onClick={() => onQuickAdd(foodId)}
              title={`Quick add ${food.name}`}
              aria-label={`Quick add ${food.name}`}
              className="fp-float group absolute z-20 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-white text-2xl shadow-[0_6px_18px_rgba(45,95,67,0.18)] transition duration-200 hover:scale-[1.15] hover:shadow-lg focus-visible:ring-4 focus-visible:ring-leaf-300 dark:border-slate-700 dark:bg-slate-800 sm:h-12 sm:w-12 sm:text-[26px]"
              style={{ ...pos, animationDelay: `${idx * 0.35}s` }}
            >
              <span className="drop-shadow-sm">{food.emoji}</span>
              <span
                className={`absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full text-sm font-bold text-white shadow-sm ${group.solid}`}
              >
                +
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-5 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
        Hover a slice for tips · Tap a floating badge to quick-add · Drag foods from the tray · Tap
        any food on the plate to remove it
      </p>

      {/* Drag-and-drop quick tray */}
      <div className="mt-4 w-full rounded-2xl border border-sand-200/80 bg-sand-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/60">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            🧺 Quick Drag Tray
          </span>
          <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
            drag to matching wedge
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {QUICK_TRAY.map((foodId) => {
            const food = FOOD_BY_ID[foodId];
            if (!food) return null;
            const group = GROUP_BY_ID[food.group];
            return (
              <button
                key={foodId}
                type="button"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', food.id);
                  e.dataTransfer.effectAllowed = 'copy';
                }}
                onDragEnd={() => setHighlightGroup(null)}
                onClick={() => onQuickAdd(food.id)}
                title={`Drag ${food.name} onto ${group.name}, or click to add`}
                className="flex cursor-grab items-center gap-1.5 rounded-xl border border-white bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:shadow-soft active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-leaf-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <span className="text-base leading-none">{food.emoji}</span>
                <span>{food.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
