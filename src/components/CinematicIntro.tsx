import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronsRight, Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX } from 'lucide-react';
import type { CaseData } from '../types/case';
import { INTRO_SHOTS, suspectsDur, type IntroShot } from '../data/intro';
import { setSoundOn, sfx } from '../lib/sound';
import { useSoundOn } from './SoundToggle';
import { IntroScene } from './IntroScenes';
import { SuspectAvatar } from './SuspectAvatar';

interface CinematicIntroProps {
  caseData: CaseData;
  onDone: () => void;
}

const TYPE_SPEED = 24; // 초당 글자 수
const FINAL_BUTTON_AT = 1.8; // 마지막 컷에서 '수사 시작' 버튼이 나오는 시점(초)

/**
 * 수사 시작 전 오프닝 영상.
 * 그림 컷(천천히 확대·이동) → 움직이는 사건 장면 → 용의자 등장 → 사건의 질문 순서로 자동 재생됩니다.
 * 음성은 없고, 자막은 화면 아래에 타이핑되듯 나타납니다.
 */
export function CinematicIntro({ caseData, onDone }: CinematicIntroProps) {
  const soundOn = useSoundOn();

  const shots = useMemo(() => {
    const base: IntroShot[] = INTRO_SHOTS[caseData.id] ?? [
      { kind: 'title', dur: 3.6 },
      { kind: 'suspects', header: null, dur: 0 },
      { kind: 'question', dur: 4.2 },
    ];
    return base.map((s) => (s.kind === 'suspects' ? { ...s, dur: suspectsDur(caseData.suspects.length) } : s));
  }, [caseData]);

  const starts = useMemo(() => {
    const out: number[] = [];
    let acc = 0;
    for (const s of shots) {
      out.push(acc);
      acc += s.dur;
    }
    return out;
  }, [shots]);
  const total = starts[starts.length - 1] + shots[shots.length - 1].dur;

  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [round, setRound] = useState(0); // 다시 보기 할 때마다 장면을 새로 그림
  const lastTs = useRef<number | null>(null);

  // 재생 시계
  useEffect(() => {
    if (paused) {
      lastTs.current = null;
      return;
    }
    let raf = 0;
    const tick = (ts: number) => {
      if (lastTs.current != null) {
        const dt = Math.min(0.1, (ts - lastTs.current) / 1000);
        setElapsed((e) => Math.min(total, e + dt));
      }
      lastTs.current = ts;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      lastTs.current = null;
    };
  }, [paused, total]);

  let shotIdx = 0;
  for (let i = 0; i < starts.length; i++) if (elapsed >= starts[i]) shotIdx = i;
  const shot = shots[shotIdx];
  const local = elapsed - starts[shotIdx];
  const finished = shot.kind === 'question' && local >= FINAL_BUTTON_AT;
  const ended = elapsed >= total;

  // 자막
  const caption = useMemo(() => {
    let lines: string[] = [];
    if (shot.kind === 'image' || shot.kind === 'scene') lines = shot.captions.map((i) => caseData.openingLines[i] ?? '');
    if (shot.kind === 'suspects')
      lines = [shot.header != null ? caseData.openingLines[shot.header] : `용의선상에 오른 사람은 ${caseData.suspects.length}명.`];
    if (!lines.length) return null;
    const seg = (shot.dur - 0.3) / lines.length;
    const idx = Math.max(0, Math.min(lines.length - 1, Math.floor((local - 0.2) / seg)));
    const text = lines[idx];
    const chars = Math.max(0, Math.min(text.length, Math.floor((local - 0.2 - idx * seg) * TYPE_SPEED)));
    return { key: `${shotIdx}-${idx}`, text, chars };
  }, [shot, local, shotIdx, caseData]);

  // 효과음 (기본은 꺼져 있음)
  const typedRef = useRef(0);
  useEffect(() => {
    if (!caption) return;
    if (caption.chars > typedRef.current && caption.chars % 3 === 0 && caption.text[caption.chars - 1] !== ' ') sfx.type();
    typedRef.current = caption.chars;
  }, [caption]);
  const stampedRef = useRef(-1);
  useEffect(() => {
    if (shot.kind === 'question' && local >= 1.3 && stampedRef.current !== round) {
      stampedRef.current = round;
      sfx.stamp();
    }
  }, [shot.kind, local, round]);

  const skip = useCallback(() => {
    const q = shots.findIndex((s) => s.kind === 'question');
    setElapsed(Math.max(elapsed, starts[q] + FINAL_BUTTON_AT + 0.4));
  }, [shots, starts, elapsed]);

  const replay = () => {
    setElapsed(0);
    setPaused(false);
    setRound((r) => r + 1);
  };

  // 키보드: 스페이스 = 일시정지, Esc = 건너뛰기, Enter = 끝났을 때 수사 시작
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        e.preventDefault();
        if (!ended) setPaused((p) => !p);
      } else if (e.key === 'Escape') skip();
      else if (e.key === 'Enter' && finished) onDone();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [skip, finished, ended, onDone]);

  return (
    <div className={`fixed inset-0 z-[60] flex flex-col bg-black text-[#F2ECE0] ${paused ? 'rdi-paused' : ''}`}>
      {/* 상단: 진행 막대 + 조작 버튼 */}
      <div className="relative z-20 flex items-center gap-3 px-4 pb-2 pt-3 sm:px-6">
        <span className="hidden font-mono-code text-[11px] tracking-[0.25em] text-[#C8A253] sm:inline">
          {caseData.caseNumber} · OPENING
        </span>
        <div className="flex flex-1 gap-1">
          {shots.map((s, i) => {
            const fill = i < shotIdx ? 1 : i > shotIdx ? 0 : Math.min(1, local / s.dur);
            return (
              <div key={i} className="h-1 overflow-hidden rounded-full bg-white/15" style={{ flexGrow: s.dur }}>
                <div className="h-full bg-[#DFB968]" style={{ width: `${fill * 100}%` }} />
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-1.5">
          <IconBtn
            label={paused ? '이어서 재생' : '일시정지'}
            onClick={() => (ended ? replay() : setPaused((p) => !p))}
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </IconBtn>
          <IconBtn label={soundOn ? '효과음 끄기' : '효과음 켜기'} onClick={() => setSoundOn(!soundOn)}>
            {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </IconBtn>
          {!finished && (
            <button
              type="button"
              onClick={skip}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-white/25 px-3 text-xs font-semibold text-white/80 hover:bg-white/10"
            >
              건너뛰기 <SkipForward className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 무대 */}
      <div className="rdi-stage relative min-h-0 flex-1 overflow-hidden">
        <div key={`${round}-${shotIdx}`} className="rdi-shot-in absolute inset-0">
          <ShotView shot={shot} caseData={caseData} local={local} />
        </div>

        {/* 필름 질감 · 비네트 */}
        <div className="pointer-events-none absolute inset-0 z-10 shadow-[inset_0_0_160px_rgba(0,0,0,0.85)]" />
        <div className="rdi-flicker pointer-events-none absolute inset-0 z-10 [background-image:repeating-linear-gradient(0deg,#fff_0,#fff_1px,transparent_1px,transparent_3px)]" />

        {/* 자막 */}
        {caption && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-5 sm:pb-8">
            <p
              key={caption.key}
              className="rdi-rise max-w-3xl rounded-lg bg-black/75 px-5 py-3 text-center font-serif-kr text-base leading-relaxed text-[#FAF5EA] shadow-xl sm:text-2xl"
            >
              {caption.text.slice(0, caption.chars)}
              {caption.chars < caption.text.length && <span className="rd-caret ml-0.5 text-[#DFB968]">▍</span>}
            </p>
          </div>
        )}

        {paused && !ended && (
          <button
            type="button"
            onClick={() => setPaused(false)}
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/40"
            aria-label="이어서 재생"
          >
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#C8A253] text-[#0B111E]">
              <Play className="ml-1 h-9 w-9" />
            </span>
          </button>
        )}

        {finished && (
          <div className="absolute inset-x-0 bottom-0 z-30 flex flex-wrap items-center justify-center gap-3 px-4 pb-8 sm:pb-12">
            <button
              type="button"
              onClick={replay}
              className="rdi-rise inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/30 px-5 py-3 text-sm font-semibold text-white/85 hover:bg-white/10"
            >
              <RotateCcw className="h-4 w-4" /> 다시 보기
            </button>
            <button
              type="button"
              onClick={onDone}
              className="rdi-rise rd-glow inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#C8A253] px-7 py-3 text-base font-bold text-[#0B111E] hover:bg-[#DFB968]"
            >
              수사 시작 <ChevronsRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-full border border-white/25 text-white/85 hover:bg-white/10"
    >
      {children}
    </button>
  );
}

function ShotView({ shot, caseData, local }: { shot: IntroShot; caseData: CaseData; local: number }) {
  if (shot.kind === 'title') {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,#14203A_0%,#05080F_70%)] px-6 text-center">
        <p className="rdi-in font-mono-code text-xs tracking-[0.4em] text-[#C8A253]" style={{ animationDelay: '0.2s' }}>
          INCOMING CASE FILE
        </p>
        <p className="rdi-letters mt-5 font-mono-code text-4xl font-black text-[#DFB968] sm:text-6xl" style={{ animationDelay: '0.4s' }}>
          {caseData.caseNumber}
        </p>
        <div className="relative mt-5 overflow-hidden px-2">
          <h2 className="rdi-rise font-serif-kr text-3xl font-bold text-[#FAF5EA] sm:text-5xl" style={{ animationDelay: '1s' }}>
            {caseData.title}
          </h2>
          <span
            className="rdi-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#F5E6C4]/45 to-transparent"
            style={{ animationDelay: '1.6s' }}
          />
        </div>
        <p className="rdi-rise mt-6 text-sm text-[#9AA6BE] sm:text-base" style={{ animationDelay: '1.9s' }}>
          {caseData.location} · {caseData.incidentDate}
        </p>
      </div>
    );
  }

  if (shot.kind === 'image') {
    const tf = (f: { s: number; x: number; y: number }) => `scale(${f.s}) translate(${f.x}%, ${f.y}%)`;
    return (
      <div className="relative flex h-full items-center justify-center px-3 pb-28 pt-2 sm:pb-32">
        <img src={shot.src} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl" />
        <div
          className="relative overflow-hidden rounded-md border border-[#C8A253]/40 shadow-2xl"
          style={{ height: 'min(100%, calc(92vw * 0.882))', aspectRatio: '746 / 658' }}
        >
          <img
            src={shot.src}
            alt="사건 장면 그림"
            className="rdi-kb h-full w-full object-cover"
            style={
              {
                '--kb-from': tf(shot.from),
                '--kb-to': tf(shot.to),
                '--kb-dur': `${shot.dur}s`,
              } as React.CSSProperties
            }
          />
        </div>
      </div>
    );
  }

  if (shot.kind === 'scene') {
    return (
      <div className="flex h-full items-center justify-center bg-[#0B111E] px-3 pb-28 pt-2 sm:pb-32">
        <div
          className="overflow-hidden rounded-md shadow-2xl"
          style={{ height: 'min(100%, calc(94vw * 0.5625))', aspectRatio: '16 / 9' }}
        >
          <IntroScene scene={shot.scene} />
        </div>
      </div>
    );
  }

  if (shot.kind === 'suspects') {
    return (
      <div className="relative flex h-full flex-col items-center justify-center overflow-hidden bg-[#070B14] px-4 pb-28">
        <div className="rdi-spot pointer-events-none absolute -top-20 left-1/2 h-[120%] w-[90%] -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgba(223,185,104,0.28),transparent_65%)]" />
        <p className="rdi-in relative font-mono-code text-xs tracking-[0.4em] text-[#C8A253]">PERSONS OF INTEREST</p>
        <div className="relative mt-5 flex max-w-4xl flex-wrap justify-center gap-3 sm:gap-5">
          {caseData.suspects.map((s, i) => (
            <div
              key={s.id}
              className="rdi-card-drop flex w-[150px] flex-col items-center rounded-xl border border-[#C8A253]/35 bg-[#111A2C]/95 px-3 py-4 text-center shadow-xl sm:w-[210px] sm:py-5"
              style={{ animationDelay: `${0.9 + i * 0.85}s` }}
            >
              <SuspectAvatar seed={s.id} size={84} level={local > 0.9 + i * 0.85 + 0.6 ? 'medium' : 'none'} />
              <p className="mt-2 font-serif-kr text-lg font-bold text-[#FAF5EA] sm:text-2xl">{s.name}</p>
              <p className="text-[11px] text-[#9AA6BE] sm:text-xs">{s.role}</p>
              <span className="mt-2 rounded-full bg-[#C9473F]/20 px-2 py-0.5 text-[11px] font-semibold text-[#F0A39C]">
                {s.initialTag}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // question
  return (
    <div className="flex h-full flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,#1A2540_0%,#05080F_72%)] px-6 pb-28 text-center">
      <p className="rdi-in font-mono-code text-xs tracking-[0.4em] text-[#C8A253]">THE QUESTION</p>
      <h2
        className="rdi-rise mt-5 max-w-3xl font-serif-kr text-2xl font-bold leading-snug text-[#FAF5EA] sm:text-4xl"
        style={{ animationDelay: '0.3s' }}
      >
        {caseData.subtitle}
      </h2>
      {local >= 1.3 && (
        <div className="rd-stamp-in rd-stamp-ink mt-8 rounded-md px-5 py-2 font-mono-code text-lg font-black text-[#C9473F] sm:text-2xl">
          CASE OPEN
        </div>
      )}
    </div>
  );
}
