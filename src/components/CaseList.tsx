import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  FolderOpen,
  Search,
  Sparkles,
} from 'lucide-react';
import { CASES } from '../data/cases';
import type { StudentCaseProgress } from '../types/case';
import { createInitialProgress } from '../services/storageService';
import { isDocUnlocked } from '../lib/caseLogic';

interface CaseListProps {
  progressMap: Record<string, StudentCaseProgress>;
  onBackOffice: () => void;
  onSelectCase: (caseId: string) => void;
}

export function CaseList({ progressMap, onBackOffice, onSelectCase }: CaseListProps) {
  return (
    <div className="min-h-screen bg-[#0B111E] text-[#E6E1D6]">
      <header className="sticky top-0 z-20 border-b border-[#C8A253]/20 bg-[#0D1424]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <button
            onClick={onBackOffice}
            className="inline-flex items-center gap-2 rounded-lg border border-[#29354F] bg-[#141D31] px-3.5 py-2 text-xs font-medium text-[#D6CEBE] transition hover:border-[#C8A253]/50 hover:text-[#F6EFE0]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>탐정 사무실</span>
          </button>

          <div className="text-right">
            <p className="font-mono-code text-[11px] tracking-[0.2em] text-[#C8A253]">
              CASE ARCHIVE
            </p>
            <h1 className="font-serif-kr text-base font-bold text-[#FAF5EA] sm:text-lg">
              사건 파일 보관함
            </h1>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono-code text-xs tracking-widest text-[#C8A253]">
              THE READING DETECTIVES · 4 CASES
            </p>
            <h2 className="font-serif-kr mt-1 text-2xl font-bold text-[#FAF5EA] sm:text-3xl">
              수사할 사건 파일을 선택하세요
            </h2>
            <p className="mt-2 text-sm text-[#9AA4B8]">
              각 사건은 독립된 스토리와 핵심 읽기 전략으로 구성되어 있습니다.
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {CASES.map((item) => {
            const prog = progressMap[item.id];
            const status = prog?.status ?? 'not_started';
            const visibleDocs = item.documents.filter((d) => isDocUnlocked(d, prog ?? createInitialProgress(item.id)));
            const readCount = visibleDocs.filter((d) => prog?.readDocIds.includes(d.id)).length;
            const hiddenLeft = item.documents.length - visibleDocs.length;
            const clueCount = prog?.collectedClues.length ?? 0;

            return (
              <article
                key={item.id}
                onClick={() => onSelectCase(item.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectCase(item.id);
                  }
                }}
                className="group relative flex cursor-pointer flex-col justify-between rounded-2xl border border-[#26324A] bg-[#131B2E] p-6 transition hover:-translate-y-0.5 hover:border-[#C8A253]/60 hover:bg-[#172138] hover:shadow-xl hover:shadow-black/40"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-code rounded-md border border-[#C8A253]/45 bg-[#C8A253]/12 px-2.5 py-1 text-xs font-bold text-[#DFB968]">
                        {item.caseNumber}
                      </span>
                      <span className="rounded-md bg-[#1E2A44] px-2.5 py-1 text-xs font-medium text-[#B8C2D6]">
                        {item.sessionLabel}
                      </span>
                    </div>

                    {status === 'solved' && prog?.verdictResult !== 'wrong' ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {prog?.verdictResult === 'correct_first' ? '해결 · 첫 판정 적중' : '해결 · 재수사 성공'}
                      </span>
                    ) : status === 'solved' ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-500/50 bg-slate-700/40 px-3 py-1 text-xs font-semibold text-slate-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        종결 · 진실 공개
                      </span>
                    ) : prog && prog.verdictAttempts.length > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#C98A2E]/60 bg-[#C98A2E]/15 px-3 py-1 text-xs font-semibold text-[#F5D9A8]">
                        <Search className="h-3.5 w-3.5" />
                        재수사 중
                      </span>
                    ) : status === 'in_progress' ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#C8A253]/50 bg-[#C8A253]/15 px-3 py-1 text-xs font-semibold text-[#DFB968]">
                        <Search className="h-3.5 w-3.5" />
                        수사 중
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-600/50 bg-slate-800/70 px-3 py-1 text-xs font-medium text-slate-300">
                        <FolderOpen className="h-3.5 w-3.5" />
                        미착수
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif-kr mt-4 text-xl font-bold text-[#FAF5EA] transition group-hover:text-[#DFB968]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#C8B99B]">{item.subtitle}</p>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#9DA7BC]">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-6">
                  <div className="rounded-xl border border-[#23304A] bg-[#0E1525] px-3.5 py-2.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#C8A253]">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>핵심 읽기 전략</span>
                    </div>
                    <p className="mt-0.5 text-sm font-medium text-[#EAE2D3]">
                      {item.readingStrategy}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#23304A] pt-4 text-xs text-[#94A0B8]">
                    <div className="flex items-center gap-4">
                      <span className="inline-flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5 text-[#C8A253]" />
                        열람 {readCount}/{visibleDocs.length}
                        {hiddenLeft > 0 && <span className="text-[#7F8BA3]"> · 숨은 자료 {hiddenLeft}</span>}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Sparkles className="h-3.5 w-3.5 text-[#C8A253]" />
                        핵심 연결 {prog?.foundLinkIds.length ?? 0}/{item.keyLinks.length}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#C8A253]" />
                        단서 {clueCount}개
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 font-semibold text-[#DFB968]">
                      {status === 'solved'
                        ? '해설 및 기록 보기'
                        : status === 'in_progress'
                          ? '수사 이어하기'
                          : '브리핑 열기'}
                      <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
