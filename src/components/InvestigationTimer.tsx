import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Timer, X } from 'lucide-react';
import { sfx } from '../lib/sound';

const KEY = 'reading_detectives_timer_v1';
const PRESETS = [5, 10, 15, 20, 30, 45];

interface TimerState {
  durationMs: number;
  endAt: number | null; // 진행 중
  remainingMs: number | null; // 일시정지
}

function load(): TimerState | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as TimerState) : null;
  } catch {
    return null;
  }
}
function save(s: TimerState | null) {
  try {
    if (s) window.localStorage.setItem(KEY, JSON.stringify(s));
    else window.localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}

const fmt = (ms: number) => {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

/** 교사가 켜고 끄는 선택형 수사 타이머 (기본 꺼짐) */
export function InvestigationTimer() {
  const [state, setState] = useState<TimerState | null>(load);
  const [now, setNow] = useState(Date.now());
  const [menuOpen, setMenuOpen] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const alarmed = useRef(false);

  useEffect(() => save(state), [state]);

  useEffect(() => {
    if (!state?.endAt) return;
    const t = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(t);
  }, [state?.endAt]);

  const remaining = state ? (state.endAt ? state.endAt - now : (state.remainingMs ?? state.durationMs)) : 0;

  useEffect(() => {
    if (state?.endAt && remaining <= 0 && !alarmed.current) {
      alarmed.current = true;
      setTimeUp(true);
      sfx.alarm();
      setState({ ...state, endAt: null, remainingMs: 0 });
    }
  }, [remaining, state]);

  const start = (min: number) => {
    alarmed.current = false;
    setTimeUp(false);
    setState({ durationMs: min * 60000, endAt: Date.now() + min * 60000, remainingMs: null });
    setMenuOpen(false);
  };
  const pause = () => state?.endAt && setState({ ...state, endAt: null, remainingMs: state.endAt - Date.now() });
  const resume = () =>
    state?.remainingMs && setState({ ...state, endAt: Date.now() + state.remainingMs, remainingMs: null });
  const clear = () => {
    setState(null);
    setTimeUp(false);
    setMenuOpen(false);
  };

  const running = Boolean(state?.endAt);
  const urgent = running && remaining <= 60000;

  return (
    <div className="relative">
      {state ? (
        <div
          className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs ${
            urgent
              ? 'animate-pulse border-rose-500/70 bg-rose-950/50 text-rose-200'
              : 'border-[#C8A253]/50 bg-[#141D31] text-[#F5E6C4]'
          }`}
        >
          <Timer className="h-3.5 w-3.5" />
          <span className="font-mono-code text-sm font-bold tabular-nums">{fmt(remaining)}</span>
          {running ? (
            <button type="button" onClick={pause} title="일시정지" className="rounded p-0.5 hover:bg-white/10">
              <Pause className="h-3.5 w-3.5" />
            </button>
          ) : remaining > 0 ? (
            <button type="button" onClick={resume} title="계속" className="rounded p-0.5 hover:bg-white/10">
              <Play className="h-3.5 w-3.5" />
            </button>
          ) : null}
          <button type="button" onClick={() => setMenuOpen((v) => !v)} title="다시 설정" className="rounded p-0.5 hover:bg-white/10">
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button type="button" onClick={clear} title="타이머 끄기" className="rounded p-0.5 hover:bg-white/10">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#29354F] bg-[#141D31] px-2.5 py-1.5 text-xs font-medium text-[#9AA6BE] hover:text-[#F2ECE0]"
        >
          <Timer className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">수사 타이머</span>
        </button>
      )}

      {menuOpen && (
        <div className="absolute right-0 top-full z-40 mt-2 w-56 rounded-xl border border-[#2C3A57] bg-[#131B2E] p-3 shadow-2xl">
          <p className="text-[11px] font-semibold text-[#C8A253]">수사 제한 시간 (교사 설정용)</p>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {PRESETS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => start(m)}
                className="rounded-lg border border-[#2A3752] bg-[#0E1525] py-1.5 text-xs font-bold text-[#F2ECE0] hover:border-[#C8A253]"
              >
                {m}분
              </button>
            ))}
          </div>
        </div>
      )}

      {timeUp && (
        <div className="rd-fade-up fixed left-1/2 top-24 z-50 flex w-[min(92vw,520px)] -translate-x-1/2 items-start gap-3 rounded-2xl border border-rose-500/60 bg-[#2A1218] p-4 text-sm text-rose-100 shadow-2xl">
          <Timer className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
          <div className="flex-1">
            <p className="font-bold">수사 시간이 끝났습니다!</p>
            <p className="mt-0.5 text-xs text-rose-200/90">지금까지 모은 근거로 최종 판정을 내려 보세요.</p>
          </div>
          <button type="button" onClick={() => setTimeUp(false)} className="rounded p-1 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
