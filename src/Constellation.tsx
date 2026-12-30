import type { CSSProperties } from 'react';
import type { ConstellationGeometry } from './geometry';

export type Participant = {
  id: string;
  pointIndex: number;
  isYou?: boolean;
  joinedAt: number;
  fadeAt?: number;
};

type ConstellationProps = {
  participants: Participant[];
  geometry: ConstellationGeometry | null;
};

const BODY_PATH = [
  'M 640 24',
  'C 700 28 752 66 780 113',
  'C 794 165 786 211 766 246',
  'C 788 281 801 345 808 413',
  'C 813 457 866 477 896 516',
  'C 899 554 881 592 843 616',
  'C 785 632 713 641 640 646',
  'C 567 641 495 632 437 616',
  'C 399 592 381 554 384 516',
  'C 414 477 467 457 472 413',
  'C 479 345 492 281 514 246',
  'C 494 211 486 165 500 113',
  'C 528 66 580 28 640 24 Z',
].join(' ');

export default function Constellation({ participants, geometry }: ConstellationProps) {
  const points = geometry?.points ?? [];
  const sourceEdges = geometry?.edges ?? [];
  const active = participants.filter((person) => !person.fadeAt);
  const byPoint = new Map(participants.map((person) => [person.pointIndex, person]));
  const activeCount = active.length;
  const lineOpacity = Math.min(0.46, 0.08 + Math.max(0, activeCount - 2) / 100 * 0.38);

  return (
    <svg
      className="constellation-layer"
      viewBox="0 0 1280 720"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="A faint Buddha outline made visible by golden stars representing people meditating."
    >
      <defs>
        <filter id="veil-soften" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <radialGradient id="star-glow">
          <stop offset="0" stopColor="#fff7dc" stopOpacity="1" />
          <stop offset="0.12" stopColor="#ffe5a6" stopOpacity="0.96" />
          <stop offset="0.32" stopColor="#f7c56e" stopOpacity="0.42" />
          <stop offset="0.7" stopColor="#e6a64a" stopOpacity="0.10" />
          <stop offset="1" stopColor="#e6a64a" stopOpacity="0" />
        </radialGradient>
        <filter id="star-soft-glow" x="-180%" y="-180%" width="460%" height="460%">
          <feGaussianBlur stdDeviation="2.1" />
        </filter>
      </defs>

      <path d={BODY_PATH} fill="#050a16" opacity="0.96" filter="url(#veil-soften)" />

      <g className="constellation-threads" stroke="#edc16f" strokeWidth="0.85" strokeLinecap="round">
        {sourceEdges.map(([a, b], index) => {
          const first = byPoint.get(a);
          const second = byPoint.get(b);
          if (!first || !second) return null;
          const p1 = points[a];
          const p2 = points[b];
          const fade = first.fadeAt || second.fadeAt ? 0 : 1;
          return (
            <line
              key={index}
              x1={p1.x * 1280}
              y1={p1.y * 720}
              x2={p2.x * 1280}
              y2={p2.y * 720}
              opacity={lineOpacity * fade}
            />
          );
        })}
      </g>

      <g className="participant-stars">
        {participants.map((person) => {
          const point = points[person.pointIndex];
          if (!point) return null;
          return (
            <g key={person.id} transform={`translate(${point.x * 1280} ${point.y * 720})`}>
              <g
                className={`participant-star${person.fadeAt ? ' fading' : ' appearing'}`}
                style={{ '--star-delay': `${(person.pointIndex % 17) * 0.23}s` } as CSSProperties & { '--star-delay': string }}
              >
                <circle className="star-halo" r="18" fill="url(#star-glow)" filter="url(#star-soft-glow)" />
                <circle className="star-core" r="2.05" fill="#fff1c7" />
                <circle className="star-center" r="0.8" fill="#ffffff" />
                {person.isYou && !person.fadeAt && (
                  <text className="you-indicator" x="13" y="-12">YOU</text>
                )}
              </g>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
