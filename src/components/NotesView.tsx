import { useState } from 'react';
import {
  ClipboardList,
  Lightbulb,
  Lock,
  NotebookPen,
  Plus,
  Trash2,
  Unlock,
} from 'lucide-react';
import type {
  CaseData,
  ClueCategory,
  ReportDraft,
  StudentCaseProgress,
} from '../types/case';

interface NotesViewProps {
  caseData: CaseData;
  progress: StudentCaseProgress;
  onAddNote: (category: ClueCategory, content: string) => void;
  onRemoveNote: (noteId: string) => void;
  onUpdateReport: (patch: Partial<ReportDraft>) => void;
  onUnlockHint: () => void;
  onJumpToDoc: (docId: string) => void;
}

const NOTE_META: Record<ClueCategory, { label: string; style: string }> = {
  fact: { label: '사실', style: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300' },
  guess: { label: '추측', style: 'border-amber-500/40 bg-amber-500/15 text-amber-300' },
  contradiction: { label: '모순', style: 'border-rose-500/40 bg-rose-500/15 text-rose-300' },
  question: { label: '의문점', style: 'border-sky-500/40 bg-sky-500/15 text-sky-300' },
};

export function NotesView({
  caseData,
  progress,
  onAddNote,
  onRemoveNote,
  onUpdateReport,
  onUnlockHint,
  onJumpToDoc,
}: NotesViewProps) {
  const [category, setCategory] = useState<ClueCategory>('fact');
  const [content, setContent] = useState('');

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onAddNote(category, content.trim());
    setContent('');
  };

  const handleFactChange = (index: 0 | 1 | 2, value: string) => {
    const next: [string, string, string] = [...progress.report.keyFacts] as [
      string,
      string,
      string,
    ];
    next[index] = value;
    onUpdateReport({ keyFacts: next });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Free-form Notes & Structured Detective Report */}
      <div className="space-y-6 lg:col-span-8">
        {/* Free-form Detective Notes */}
        <section className="rounded-2xl border border-[#26324A] bg-[#131B2E] p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <NotebookPen className="h-5 w-5 text-[#DFB968]" />
            <h2 className="font-serif-kr text-xl font-bold text-[#FAF5EA]">추리 노트</h2>
          </div>
          <p className="mt-1 text-xs text-[#94A0B8]">
            수사하며 떠오른 사실, 추측, 모순, 의문점을 자유롭게 기록하세요.
          </p>

          <form onSubmit={handleNoteSubmit} className="mt-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(['fact', 'guess', 'contradiction', 'question'] as ClueCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    category === cat
                      ? NOTE_META[cat].style
                      : 'border-[#25314B] bg-[#0E1525] text-[#8E9BB3] hover:border-[#3A4B6E]'
                  }`}
                >
                  {NOTE_META[cat].label}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <textarea
                rows={2}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="발견한 사실이나 떠오른 가설을 기록하세요..."
                className="flex-1 rounded-xl border border-[#2A3752] bg-[#0E1525] p-3 text-sm text-[#F2ECE1] placeholder:text-[#66728A] focus:border-[#C8A253] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!content.trim()}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#C8A253] px-5 py-2.5 text-xs font-bold text-[#0B111E] transition hover:bg-[#DFB968] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
                <span>노트 추가</span>
              </button>
            </div>
          </form>

          <div className="mt-5 space-y-2.5">
            {progress.notes.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#2A3754] bg-[#0E1525] p-5 text-center text-xs text-[#8894AD]">
                아직 작성한 추리 노트가 없습니다.
              </p>
            ) : (
              progress.notes.map((note) => (
                <div
                  key={note.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[#23304A] bg-[#0E1525] p-3.5"
                >
                  <div className="space-y-1.5">
                    <span
                      className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold ${NOTE_META[note.category].style}`}
                    >
                      {NOTE_META[note.category].label}
                    </span>
                    <p className="text-sm leading-relaxed text-[#EFE8DA]">{note.content}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveNote(note.id)}
                    className="rounded p-1 text-[#7B87A0] hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Structured Common Worksheet (DETECTIVE REPORT) */}
        <section className="paper-sheet rounded-2xl p-5 sm:p-7">
          <div className="flex items-center justify-between border-b border-[#D6C8AC] pb-4">
            <div>
              <p className="font-mono-code text-xs font-bold tracking-widest text-[#826328]">
                DETECTIVE REPORT · 공통 수사 보고서
              </p>
              <h3 className="font-serif-kr mt-1 text-xl font-bold text-[#1A1F29]">
                사건 수사 보고서 ({caseData.caseNumber})
              </h3>
            </div>
            <ClipboardList className="h-6 w-6 text-[#8A6728]" />
          </div>

          <div className="mt-5 space-y-6">
            <div>
              <p className="text-xs font-bold tracking-wider text-[#7A5B1F]">
                MISSION 01. 사건 파악하기 — 반드시 알아야 할 사실 3가지
              </p>
              <div className="mt-2.5 space-y-2">
                {([0, 1, 2] as const).map((idx) => (
                  <div key={idx} className="flex items-center gap-2.5">
                    <span className="font-mono-code flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#20293B] text-xs font-bold text-[#DFB968]">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={progress.report.keyFacts[idx]}
                      onChange={(e) => handleFactChange(idx, e.target.value)}
                      placeholder={`핵심 사실 ${idx + 1}을 정리하세요...`}
                      className="min-h-[40px] flex-1 rounded-lg border border-[#D4C4A5] bg-[#FFFDF8] px-3 py-2 text-sm text-[#1F242D] placeholder:text-[#968E7F] focus:border-[#8A6728] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold tracking-wider text-[#7A5B1F]">
                MISSION 03. 용의자 또는 가설 검토하기
              </p>
              <div className="mt-2.5 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4B4437]">
                    가장 의심스러운 인물 또는 유력한 가설은?
                  </label>
                  <textarea
                    rows={2}
                    value={progress.report.primaryHypothesis}
                    onChange={(e) => onUpdateReport({ primaryHypothesis: e.target.value })}
                    placeholder="현재까지 가장 타당하다고 생각하는 인물/가설과 이유를 적어 보세요..."
                    className="w-full rounded-lg border border-[#D4C4A5] bg-[#FFFDF8] p-3 text-sm text-[#1F242D] placeholder:text-[#968E7F] focus:border-[#8A6728] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4B4437]">
                    다른 가능성을 완전히 배제할 수 있는가?
                  </label>
                  <textarea
                    rows={2}
                    value={progress.report.otherPossibilitiesCheck}
                    onChange={(e) => onUpdateReport({ otherPossibilitiesCheck: e.target.value })}
                    placeholder="반례나 증거의 공백이 남아 있는지 스스로 점검해 보세요..."
                    className="w-full rounded-lg border border-[#D4C4A5] bg-[#FFFDF8] p-3 text-sm text-[#1F242D] placeholder:text-[#968E7F] focus:border-[#8A6728] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Right: 3-Step Progressive Hint System */}
      <aside className="lg:col-span-4">
        <div className="sticky top-24 rounded-2xl border border-[#C8A253]/35 bg-[#131B2E] p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-[#DFB968]" />
              <h3 className="font-serif-kr text-lg font-bold text-[#FAF5EA]">단계별 힌트</h3>
            </div>
            <span className="font-mono-code rounded-md bg-[#1C2740] px-2 py-0.5 text-xs font-semibold text-[#DFB968]">
              {progress.unlockedHintStep} / 3
            </span>
          </div>

          <p className="mt-1.5 text-xs leading-relaxed text-[#9DA7BC]">
            힌트는 순서대로 열리며 정답을 직접 알려 주지 않습니다. 막혔을 때만 한 단계씩 열어
            보세요.
          
            {caseData.documents.some((d) => d.lockedBy) && (
              <span className="mt-1 block text-[11px] text-[#C8A253]">
                ※ 3단계 힌트를 열면 잠겨 있던 추가 수사 자료도 함께 공개됩니다.
              </span>
            )}
          </p>

          <div className="mt-4 space-y-3">
            {caseData.hints.map((hint) => {
              const unlocked = progress.unlockedHintStep >= hint.step;
              const isNext = progress.unlockedHintStep + 1 === hint.step;

              return (
                <div
                  key={hint.step}
                  className={`rounded-xl border p-4 transition ${
                    unlocked
                      ? 'border-[#C8A253]/50 bg-[#1B253C]'
                      : 'border-[#23304A] bg-[#0E1525]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#DFB968]">
                      {unlocked ? hint.title : `${hint.step}단계 힌트 (잠김)`}
                    </span>
                    {unlocked ? (
                      <Unlock className="h-3.5 w-3.5 text-[#DFB968]" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-[#66728A]" />
                    )}
                  </div>

                  {unlocked ? (
                    <div className="mt-2.5 space-y-2.5">
                      <p className="text-xs leading-relaxed text-[#E7E0D2]">{hint.content}</p>
                      {hint.focusDocIds && hint.focusDocIds.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {hint.focusDocIds.map((docId) => {
                            const doc = caseData.documents.find((d) => d.id === docId);
                            if (!doc) return null;
                            return (
                              <button
                                key={docId}
                                type="button"
                                onClick={() => onJumpToDoc(docId)}
                                className="rounded-md border border-[#C8A253]/40 bg-[#C8A253]/12 px-2 py-1 text-[11px] font-semibold text-[#DFB968] hover:bg-[#C8A253]/25"
                              >
                                자료 {doc.docNumber} 바로가기
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mt-2">
                      {isNext ? (
                        <button
                          type="button"
                          onClick={onUnlockHint}
                          className="mt-1 inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#C8A253]/60 bg-[#C8A253]/15 px-3 py-2 text-xs font-bold text-[#DFB968] transition hover:bg-[#C8A253]/25"
                        >
                          <Unlock className="h-3.5 w-3.5" />
                          <span>{hint.step}단계 힌트 열기</span>
                        </button>
                      ) : (
                        <p className="text-[11px] text-[#69768E]">
                          이전 단계 힌트를 먼저 열어야 확인할 수 있습니다.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
}
