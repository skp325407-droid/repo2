import React, { useMemo } from 'react';

const COLORS = ['#4a9267', '#f0ae41', '#f76457', '#4498c8', '#ff9b45'];

interface ConfettiBurstProps {
  trigger: number;
}

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ trigger }) => {
  const pieces = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        id: i,
        angle: (i / 34) * 360 + (Math.random() * 16 - 8),
        distance: 90 + Math.random() * 130,
        color: COLORS[i % COLORS.length],
        delay: Math.random() * 0.14,
        size: 6 + Math.random() * 6,
      })),
    [trigger]
  );

  if (trigger === 0) return null;

  return (
    <div
      key={trigger}
      aria-hidden="true"
      className="pointer-events-none fixed left-1/2 top-1/3 z-[70]"
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          className="fp-confetti absolute block rounded-[2px]"
          style={
            {
              '--dx': `${Math.cos((p.angle * Math.PI) / 180) * p.distance}px`,
              '--dy': `${Math.sin((p.angle * Math.PI) / 180) * p.distance + 45}px`,
              '--delay': `${p.delay}s`,
              width: `${p.size}px`,
              height: `${p.size * 0.6}px`,
              backgroundColor: p.color,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};
