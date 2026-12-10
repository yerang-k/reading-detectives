import { ArrowRight, Clapperboard, Compass, FileSearch, MapPin, ShieldAlert, Users } from 'lucide-react';
import { SuspectAvatar } from './SuspectAvatar';
import { CaseScene } from './CaseScene';
import type { CaseData, StudentCaseProgress, SuspicionLevel } from '../types/case';

interface BriefingViewProps {
  caseData: CaseData;
  progress: StudentCaseProgress;
  onGoToFiles: () => void;
  onUpdateSuspect: (suspectId: string, level: SuspicionLevel, memo: string) => void;
  onReplayOpening: () => void;
}

const SUSPICION_LABELS: Record<SuspicionLevel, { label: string; style: string }> = {
  none: { label: '미평가', style: 'border-slate-600/50 bg-slate-800/60 text-slate-300' },
  low: { label: '의심 낮음', style: 'border-sky-500/40 bg-sky-500/15 text-sky-300' },
  medium: { label: '주시 필요', style: 'border-amber-500/40 bg-amber-500/15 text-amber-300' },
  high: { label: '강력 의심', style: 'border-rose-500/40 bg-rose-500/15 text-rose-300' },
  hold: { label: '판단 유보', style: 'border-violet-500/40 bg-violet-500/15 text-violet-300' },
};

export function BriefingView({
  caseData,
  progress,
  onGoToFiles,
  onUpdateSuspect,
  onReplayOpening,
}: BriefingViewProps) {
  return (
    <div className="space-y-6">
      {/* Main Briefing Dossier */}
      <section className="paper-sheet rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D8CCB4] pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-code rounded bg-[#1F242D] px-2.5 py-0.5 text-xs font-semibold text-[#DFB968]">
                {caseData.caseNumber}
              </span>
              <span className="font-mono-code text-xs font-medium text-[#7B6232]">
                {caseData.sessionLabel} · {caseData.difficultyLabel}
              </span>
            </div>
            <h2 className="font-serif-kr mt-2 text-2xl font-bold text-[#181D26] sm:text-3xl">
              {caseData.title}
            </h2>
            <p className="mt-1 text-sm font-medium text-[#5A5140]">{caseData.subtitle}</p>
          </div>
          <div className="order-last w-full sm:order-none sm:w-[300px]">
            <CaseScene caseId={caseData.id} />
          </div>

          <div className="flex flex-col items-end gap-3">
            <span className="classified-stamp rounded px-3 py-1 font-mono-code text-xs font-bold">
              CASE BRIEFING
            </span>
            <button
              type="button"
              onClick={onReplayOpening}
              className="no-print inline-flex items-center gap-1.5 rounded-lg border border-[#C7B38C] bg-[#EFE5D0] px-2.5 py-1 text-[11px] font-semibold text-[#5A4216] hover:bg-[#E4D3B0]"
            >
              <Clapperboard className="h-3.5 w-3.5" /> 오프닝 영상 다시 보기
            </button>
          </div>
        </div>

        {/* Metadata bar */}
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#4F5664]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#8A6728]" />
            <span>발생 장소: {caseData.location}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5 text-[#8A6728]" />
            <span>사건 시점: {caseData.incidentDate}</span>
          </span>
        </div>

        {/* Summary */}
        <div className="mt-6 space-y-5">
          <div>
            <h3 className="font-serif-kr text-sm font-bold tracking-wider text-[#7A5B1F]">
              01. 사건 개요
            </h3>
            <p className="mt-2 text-base leading-[1.85] text-[#222833]">{caseData.summary}</p>
          </div>

          <div className="rounded-xl border-l-4 border-[#9A7228] bg-[#EFE6D2] p-4 sm:p-5">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#7A5616]">
              <ShieldAlert className="h-4 w-4" />
              <span>02. 탐정의 미션</span>
            </div>
            <p className="mt-1.5 text-base font-semibold leading-relaxed text-[#1B202A]">
              {caseData.mission}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#D7C9AE] bg-[#FAF6EC] px-4 py-3.5">
            <div>
              <p className="text-[11px] font-bold tracking-wider text-[#826328]">
                이번 사건의 핵심 읽기 전략
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#1E242F]">
                {caseData.readingStrategy}
              </p>
            </div>
            <button
              onClick={onGoToFiles}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1A2338] px-5 py-2.5 text-sm font-bold text-[#F5E6C4] transition hover:bg-[#24314E]"
            >
              <FileSearch className="h-4 w-4 text-[#DFB968]" />
              <span>사건 파일 열람하기 ({caseData.documents.filter((d) => !d.lockedBy).length}건)</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Related Persons / Suspects */}
      <section className="rounded-2xl border border-[#26324A] bg-[#131B2E] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#DFB968]" />
            <h3 className="font-serif-kr text-lg font-bold text-[#FAF5EA]">
              사건 관련 인물 ({caseData.suspects.length}명)
            </h3>
          </div>
          <p className="text-xs text-[#94A0B8]">
            수사를 진행하며 의심 정도를 기록할 수 있습니다.
          </p>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {caseData.suspects.map((suspect) => {
            const note = progress.suspectNotes[suspect.id];
            const level: SuspicionLevel = note?.level ?? 'none';
            const badge = SUSPICION_LABELS[level];

            return (
              <div
                key={suspect.id}
                className="flex flex-col justify-between rounded-xl border border-[#24304A] bg-[#0E1525] p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <SuspectAvatar seed={suspect.id + suspect.name} level={level} size={56} />
                      <div>
                        <h4 className="text-base font-bold text-[#F4EFE4]">{suspect.name}</h4>
                        <p className="text-xs font-medium text-[#C8A253]">{suspect.role}</p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.style}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#B2BCCF]">
                    {suspect.description}
                  </p>
                </div>

                <div className="mt-4 border-t border-[#1F2A42] pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(['low', 'medium', 'high', 'hold'] as SuspicionLevel[]).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          onUpdateSuspect(suspect.id, level === opt ? 'none' : opt, note?.memo ?? '')
                        }
                        className={`rounded-md border px-2 py-1 text-[11px] font-medium transition ${
                          level === opt
                            ? SUSPICION_LABELS[opt].style
                            : 'border-[#25314B] bg-[#141D31] text-[#8E9BB3] hover:border-[#C8A253]/40'
                        }`}
                      >
                        {SUSPICION_LABELS[opt].label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
