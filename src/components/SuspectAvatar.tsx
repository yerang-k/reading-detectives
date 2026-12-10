import type { SuspicionLevel } from '../types/case';

interface SuspectAvatarProps {
  seed: string;
  level?: SuspicionLevel;
  size?: number;
  dimmed?: boolean;
}

const SKIN = ['#F3D3B5', '#EBC39F', '#E0B48C', '#F6DCC4'];
const HAIR = ['#2A2320', '#3B2B22', '#1C1F2B', '#4A3426', '#232836'];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * 인물 실루엣 아바타 — 이름(id)마다 생김새가 고정되고,
 * 학생이 기록한 의심 정도에 따라 표정이 바뀝니다.
 */
export function SuspectAvatar({ seed, level = 'none', size = 56, dimmed = false }: SuspectAvatarProps) {
  const h = hash(seed);
  const hue = h % 360;
  const skin = SKIN[h % SKIN.length];
  const hair = HAIR[(h >> 3) % HAIR.length];
  const style = (h >> 5) % 4;
  const bg = `hsl(${hue} 32% 26%)`;
  const shirt = `hsl(${(hue + 40) % 360} 28% 42%)`;

  const brows: Record<SuspicionLevel, string> = {
    none: 'M23 22 h6 M35 22 h6',
    low: 'M23 22.5 q3 -1.5 6 0 M35 22.5 q3 -1.5 6 0',
    medium: 'M23 22 h6 M35 21 q3 -2.5 6 -1',
    high: 'M23 20.5 l6 2.5 M41 20.5 l-6 2.5',
    hold: 'M23 21.5 h6 M35 21.5 h6',
  };
  const mouth: Record<SuspicionLevel, string> = {
    none: 'M29 34 h6',
    low: 'M28 33 q4 3.5 8 0',
    medium: 'M28.5 34.5 l7 -1',
    high: 'M28 35.5 q4 -3.5 8 0',
    hold: '',
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="인물 아바타"
      className={`shrink-0 rounded-full ${dimmed ? 'opacity-50 grayscale' : ''}`}
    >
      <circle cx="32" cy="32" r="32" fill={bg} />
      <path d="M8 64 q4 -16 24 -16 q20 0 24 16 z" fill={shirt} />
      <path d="M27 44 h10 v6 q-5 3 -10 0 z" fill={skin} />
      {style === 1 && <path d="M17 28 q-1 16 6 20 h18 q7 -4 6 -20 z" fill={hair} />}
      <circle cx="32" cy="28" r="13" fill={skin} />
      {style === 0 && <path d="M19 26 q0 -13 13 -13 q13 0 13 13 q-6 -6 -13 -6 q-7 0 -13 6 z" fill={hair} />}
      {style === 1 && <path d="M19 27 q0 -14 13 -14 q13 0 13 14 q-4 -7 -13 -7 q-9 0 -13 7 z" fill={hair} />}
      {style === 2 && (
        <>
          <circle cx="32" cy="12" r="5" fill={hair} />
          <path d="M19 26 q0 -12 13 -12 q13 0 13 12 q-8 -5 -13 -5 q-5 0 -13 5 z" fill={hair} />
        </>
      )}
      {style === 3 && <path d="M19 27 q-1 -14 14 -14 q12 1 12 12 q-10 -1 -16 -7 q-3 6 -10 9 z" fill={hair} />}
      <circle cx="26" cy="27" r="1.6" fill="#1B1F2A" />
      <circle cx="38" cy="27" r="1.6" fill="#1B1F2A" />
      <path d={brows[level]} stroke="#2B2420" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      {level === 'hold' ? (
        <circle cx="32" cy="34" r="2" fill="none" stroke="#5A2E2E" strokeWidth="1.5" />
      ) : (
        <path d={mouth[level]} stroke="#5A2E2E" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      )}
      {level === 'high' && <path d="M45 19 q2 3 0 5 q-2 -2 0 -5 z" fill="#8FD3FF" />}
      {level === 'hold' && (
        <g>
          <circle cx="51" cy="13" r="8" fill="#7C6BD6" />
          <text x="51" y="17" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">?</text>
        </g>
      )}
      {level === 'high' && (
        <g>
          <circle cx="51" cy="13" r="8" fill="#D4504F" />
          <text x="51" y="17" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">!</text>
        </g>
      )}
    </svg>
  );
}
