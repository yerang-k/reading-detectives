import { useEffect, useRef, useState } from 'react';
import {
  Award,
  BookOpenCheck,
  Brain,
  Crown,
  Eye,
  Flame,
  Link2,
  PenLine,
  Scale,
  ScanFace,
  Trophy,
  Unlock,
} from 'lucide-react';
import type { StudentCaseProgress } from '../types/case';
import { BADGES, type BadgeIcon, computeEarnedBadges } from '../lib/badges';
import { sfx } from '../lib/sound';

const ICONS: Record<BadgeIcon, typeof Trophy> = {
  trophy: Trophy,
  eye: Eye,
  flame: Flame,
  brain: Brain,
  scale: Scale,
  link: Link2,
  unlock: Unlock,
  book: BookOpenCheck,
  pen: PenLine,
  mirror: ScanFace,
  crown: Crown,
};

export function BadgeMedal({ icon, earned, size = 'md' }: { icon: BadgeIcon; earned: boolean; size?: 'md' | 'lg' }) {
  const Icon = ICONS[icon];
  const dim = size === 'lg' ? 'h-14 w-14' : 'h-11 w-11';
  return (
    <span
      className={`flex ${dim} shrink-0 items-center justify-center rounded-full border-2 ${
        earned
          ? 'border-[#DFB968] bg-gradient-to-br from-[#F2D58E] via-[#C8A253] to-[#8A6728] text-[#2A1E08] shadow-lg shadow-[#C8A253]/25'
          : 'border-dashed border-[#334262] bg-[#0E1525] text-[#45536F]'
      }`}
    >
      <Icon className={size === 'lg' ? 'h-7 w-7' : 'h-5 w-5'} />
    </span>
  );
}

export function BadgeShelf({ earned }: { earned: string[] }) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
      {BADGES.map((b) => {
        const has = earned.includes(b.id);
        return (
          <div
            key={b.id}
            className={`flex items-center gap-3 rounded-xl border p-3 ${
              has ? 'border-[#C8A253]/45 bg-[#1A2338]' : 'border-[#222D45] bg-[#0E1525]'
            }`}
          >
            <BadgeMedal icon={b.icon} earned={has} />
            <div className="min-w-0">
              <p className={`text-sm font-bold ${has ? 'text-[#F5E6C4]' : 'text-[#6F7C96]'}`}>{b.title}</p>
              <p className={`text-[11px] leading-snug ${has ? 'text-[#B9B2A2]' : 'text-[#56637C]'}`}>{b.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const SEEN_KEY = 'reading_detectives_badges_seen_v1';

/** 새로 얻은 배지를 화면 아래쪽에 알림으로 띄웁니다. */
export function BadgeToaster({ progressMap }: { progressMap: Record<string, StudentCaseProgress> }) {
  const [queue, setQueue] = useState<string[]>([]);
  const initialized = useRef(false);

  useEffect(() => {
    const earned = computeEarnedBadges(progressMap);
    let seen: string[] | null = null;
    try {
      const raw = window.localStorage.getItem(SEEN_KEY);
      seen = raw ? JSON.parse(raw) : null;
    } catch {
      seen = null;
    }
    if (seen === null) {
      // 처음 실행: 이미 가진 배지는 조용히 기록만
      try {
        window.localStorage.setItem(SEEN_KEY, JSON.stringify(earned));
      } catch {
        // ignore
      }
      initialized.current = true;
      return;
    }
    const fresh = earned.filter((id) => !seen!.includes(id));
    if (fresh.length > 0) {
      try {
        window.localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, ...fresh]));
      } catch {
        // ignore
      }
      setQueue((q) => [...q, ...fresh]);
    }
    initialized.current = true;
  }, [progressMap]);

  const currentId = queue[0];
  useEffect(() => {
    if (!currentId) return;
    sfx.badge();
    const t = window.setTimeout(() => setQueue((q) => q.slice(1)), 2800);
    return () => window.clearTimeout(t);
  }, [currentId]);

  const badge = BADGES.find((b) => b.id === currentId);
  if (!badge) return null;

  return (
    <div key={badge.id} className="rd-fade-up fixed bottom-20 left-1/2 z-[70] sm:bottom-6 flex w-[min(92vw,380px)] -translate-x-1/2 items-center gap-3 rounded-2xl border border-[#DFB968]/70 bg-[#141D31] p-4 shadow-2xl shadow-black/60">
      <span className="rd-pop"><BadgeMedal icon={badge.icon} earned size="lg" /></span>
      <div>
        <p className="flex items-center gap-1 font-mono-code text-[10px] font-bold tracking-widest text-[#C8A253]">
          <Award className="h-3 w-3" /> NEW BADGE
        </p>
        <p className="text-base font-bold text-[#F5E6C4]">{badge.title}</p>
        <p className="text-xs text-[#B9B2A2]">{badge.description}</p>
      </div>
    </div>
  );
}
