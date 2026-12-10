import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Gavel,
  RotateCcw,
  Scale,
  Send,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { CaseData, StudentCaseProgress, VerdictSubmission } from '../types/case';
import type { VerdictOutcome } from '../hooks/useInvestigation';
import { getVisibleDocs, isDocUnlocked } from '../lib/caseLogic';
import { SuspectAvatar } from './SuspectAvatar';
import { VerdictResultOverlay } from './VerdictResultOverlay';

interface VerdictViewProps {
  caseData: CaseData;
  progress: StudentCaseProgress;
  onSubmitVerdict: (verdict: Omit<VerdictSubmission, 'submittedAt'>) => VerdictOutcome;
  onGoToSolution: () => void;
  onGoToVault: () => void;
  onGoToNotes: () => void;
}

export function VerdictView({
  caseData,
  progress,
  onSubmitVerdict,
  onGoToSolution,
  onGoToVault,
  onGoToNotes,
}: VerdictViewProps) {
  const existing = progress.verdict;
  const rejectedIds = progress.status === 'solved' ? [] : progress.verdictAttempts.filter((a) => !a.correct).map((a) => a.optionId);
  const [selectedOptionId, setSelectedOptionId] = useState(
    existing && !rejectedIds.includes(existing.selectedOptionId) ? existing.selectedOptionId : '',
  );
  const [outcome, setOutcome] = useState<VerdictOutcome | null>(null);
  const [revealedDocs, setRevealedDocs] = useState<string[]>([]);
  const [conclusionText, setConclusionText] = useState(existing?.conclusionText ?? '');
  const [evidenceRefs, setEvidenceRefs] = useState(existing?.evidenceRefs ?? '');
  const [questionAnswers, setQuestionAnswers] = useState<Record<string, string>>(
    existing?.questionAnswers ?? {},
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const isSolved = progress.status === 'solved' && Boolean(existing);
  const isRetry = !isSolved && progress.verdictAttempts.length >= 1;
  const firstWrong = isRetry
    ? caseData.verdictOptions.find((o) => o.id === progress.verdictAttempts[0].optionId)
    : undefined;

  const visibleDocs = getVisibleDocs(caseData, progress);
  const unreadCount = visibleDocs.filter((d) => !progress.readDocIds.includes(d.id)).length;

  const validateAndConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOptionId) {
      setErrorMsg('최종 판정 선택지를 하나 골라 주세요.');
      return;
    }
    if (conclusionText.trim().length < 15) {
      setErrorMsg('단순 선택이 아니라, 왜 그렇게 판단했는지 근거를 15자 이상 작성해 주세요.');
      return;
    }
    if (evidenceRefs.trim().length < 4) {
      setErrorMsg('판단의 근거가 된 자료 번호나 핵심 문장을 입력해 주세요.');
      return;
    }
    setErrorMsg(null);
    setConfirmOpen(true);
  };

  const handleFinalConfirm = () => {
    const lockedNow = caseData.documents
      .filter((d) => !isDocUnlocked(d, progress))
      .map((d) => `자료 ${d.docNumber}. ${d.title}`);
    setRevealedDocs(lockedNow);
    const result = onSubmitVerdict({
      selectedOptionId,
      conclusionText: conclusionText.trim(),
      evidenceRefs: evidenceRefs.trim(),
      questionAnswers,
    });
    setConfirmOpen(false);
    setOutcome(result);
    if (!result.final) setSelectedOptionId('');
  };

  const appendClueToEvidence = (code: string, text: string) => {
    const line = `[${code}] ${text}`;
    setEvidenceRefs((prev) => (prev.trim() ? `${prev.trim()}\n${line}` : line));
  };

  return (
    <div className="space-y-6">
      {outcome && (
        <VerdictResultOverlay
          outcome={outcome}
          revealedDocs={revealedDocs}
          onSolution={() => {
            setOutcome(null);
            onGoToSolution();
          }}
          onRetry={() => {
            setOutcome(null);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onGoVault={() => {
            setOutcome(null);
            onGoToVault();
          }}
          onGoNotes={() => {
            setOutcome(null);
            onGoToNotes();
          }}
        />
      )}

      {isRetry && firstWrong && (
        <div className="flex flex-wrap items-start gap-3 rounded-2xl border border-[#C98A2E]/60 bg-[#2A1E0E]/70 p-5">
          <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-[#E3A64B]" />
          <div className="flex-1">
            <p className="text-sm font-bold text-[#F5D9A8]">재수사 중 · 마지막 판정 기회</p>
            <p className="mt-1 text-xs leading-relaxed text-[#E0C9A0]">
              첫 판정 <strong>"{firstWrong.label}"</strong>은(는) 사건 기록과 맞지 않았습니다. 새로 열린 힌트와
              단서를 다시 대조한 뒤, 결론과 근거를 고쳐 다시 판정하세요.
            </p>
          </div>
        </div>
      )}

      {isSolved && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-500/40 bg-emerald-950/30 p-5">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-emerald-400" />
            <div>
              <p className="text-sm font-bold text-emerald-200">최종 판정이 제출되었습니다.</p>
              <p className="text-xs text-emerald-300/80">
                사건 해설 탭에서 실제 사건의 진실과 나의 추리를 비교해 볼 수 있습니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoToSolution}
            className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-[#081018] transition hover:bg-emerald-400"
          >
            사건 해설 보기 →
          </button>
        </div>
      )}

      {unreadCount > 0 && !isSolved && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-950/25 p-4 text-xs text-amber-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <p>
            아직 열람하지 않은 사건 파일이 <strong>{unreadCount}건</strong> 남아 있습니다. 규칙
            1번에 따라 모든 자료를 읽고 최종 판정을 내리는 것을 권장합니다.
          </p>
        </div>
      )}

      <form onSubmit={validateAndConfirm} className="space-y-6">
        {/* Step 1: Verdict Selection */}
        <section className="rounded-2xl border border-[#26324A] bg-[#131B2E] p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-[#DFB968]" />
            <h2 className="font-serif-kr text-xl font-bold text-[#FAF5EA]">
              MISSION 04. 최종 판정 내리기
            </h2>
          </div>
          <p className="mt-2 text-sm font-medium text-[#E4DCCB]">{caseData.verdictPrompt}</p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {caseData.verdictOptions.map((opt) => {
              const active = selectedOptionId === opt.id;
              const rejected = rejectedIds.includes(opt.id);
              const suspect = caseData.suspects.find((sp) => sp.id === opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isSolved || rejected}
                  onClick={() => setSelectedOptionId(opt.id)}
                  className={`relative flex flex-col rounded-xl border p-4 text-left transition ${
                    rejected
                      ? 'border-[#2A3346] bg-[#0B101B] opacity-60'
                      : active
                        ? 'border-[#DFB968] bg-[#C8A253]/15 shadow-md shadow-black/30'
                        : 'border-[#25314B] bg-[#0E1525] hover:border-[#42557A]'
                  } disabled:cursor-default`}
                >
                  {rejected && (
                    <span className="absolute right-3 top-3 inline-flex rotate-[-6deg] items-center gap-1 rounded border-2 border-rose-400/70 px-1.5 py-0.5 font-mono-code text-[10px] font-black text-rose-300">
                      <XCircle className="h-3 w-3" /> 기각
                    </span>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2.5 text-sm font-bold text-[#FAF5EA]">
                      {suspect && (
                        <SuspectAvatar
                          seed={suspect.id + suspect.name}
                          level={progress.suspectNotes[suspect.id]?.level ?? 'none'}
                          size={34}
                          dimmed={rejected}
                        />
                      )}
                      {opt.label}
                    </span>
                    {!rejected && (
                      <span
                        className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                          active ? 'border-[#DFB968] bg-[#DFB968]' : 'border-[#526282]'
                        }`}
                      />
                    )}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9AA6BE]">{opt.description}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 2: Reasoning & Evidence */}
        <section className="paper-sheet rounded-2xl p-5 sm:p-7">
          <div className="flex items-center gap-2 border-b border-[#D5C7AC] pb-3">
            <Gavel className="h-5 w-5 text-[#8A6728]" />
            <h3 className="font-serif-kr text-lg font-bold text-[#1A1F29]">
              나의 최종 추리와 근거 서술
            </h3>
          </div>

          <div className="mt-5 space-y-5">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#6E5019]">
                1. 나의 최종 추리 결론 (필수 · 15자 이상)
              </label>
              <textarea
                rows={4}
                disabled={isSolved}
                value={conclusionText}
                onChange={(e) => setConclusionText(e.target.value)}
                placeholder="나는 이 사건의 진실이 다음과 같다고 판단한다. (왜 그렇게 생각하는지 논리적으로 설명해 주세요)"
                className="w-full rounded-xl border border-[#D4C4A5] bg-[#FFFDF8] p-3.5 text-sm leading-relaxed text-[#1F242D] placeholder:text-[#968E7F] focus:border-[#8A6728] focus:outline-none disabled:opacity-80"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#6E5019]">
                2. 판단의 근거가 되는 자료 번호와 구체적 문장 (필수)
              </label>
              <textarea
                rows={3}
                disabled={isSolved}
                value={evidenceRefs}
                onChange={(e) => setEvidenceRefs(e.target.value)}
                placeholder="예: 자료 2의 진술, 자료 3의 기록, 자료 5의 표처럼 근거가 된 자료 번호와 핵심 내용을 함께 적어 보세요."
                className="w-full rounded-xl border border-[#D4C4A5] bg-[#FFFDF8] p-3.5 text-sm leading-relaxed text-[#1F242D] placeholder:text-[#968E7F] focus:border-[#8A6728] focus:outline-none disabled:opacity-80"
              />

              {/* Quick insert from collected clues */}
              {!isSolved && progress.collectedClues.length > 0 && (
                <div className="mt-2.5">
                  <p className="text-[11px] font-semibold text-[#6F6656]">
                    수집한 단서 클릭해서 근거에 바로 넣기:
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {progress.collectedClues.slice(0, 6).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => appendClueToEvidence(c.evidenceCode, c.text)}
                        className="rounded-md border border-[#C7B38C] bg-[#EFE5D0] px-2.5 py-1 text-[11px] font-medium text-[#5A4216] transition hover:bg-[#E4D3B0]"
                      >
                        + {c.evidenceCode} ({c.text.slice(0, 22)}...)
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Case-specific Final Inquiry Questions */}
            <div className="border-t border-[#D6C8AC] pt-5">
              <p className="text-xs font-bold tracking-wider text-[#6E5019]">
                3. 사건 핵심 추리 질문 (수업 활동 점검)
              </p>
              <div className="mt-3 space-y-4">
                {caseData.finalQuestions.map((q) => (
                  <div key={q.id}>
                    <label className="mb-1.5 block text-sm font-semibold text-[#1E242F]">
                      {q.prompt}
                    </label>
                    <textarea
                      rows={2}
                      disabled={isSolved}
                      value={questionAnswers[q.id] ?? ''}
                      onChange={(e) =>
                        setQuestionAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      placeholder={q.placeholder}
                      className="w-full rounded-xl border border-[#D4C4A5] bg-[#FFFDF8] p-3 text-sm text-[#1F242D] placeholder:text-[#968E7F] focus:border-[#8A6728] focus:outline-none disabled:opacity-80"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-400 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {!isSolved && (
            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#1A2338] px-6 py-3 text-sm font-bold text-[#F5E6C4] shadow-lg transition hover:bg-[#253352]"
              >
                <Send className="h-4 w-4 text-[#DFB968]" />
                <span>{isRetry ? '마지막 판정 제출하기' : '최종 판정 제출하기'}</span>
              </button>
            </div>
          )}
        </section>
      </form>

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[#C8A253]/50 bg-[#131B2E] p-6 shadow-2xl">
            <div className="flex items-center gap-2.5 text-[#DFB968]">
              <ShieldCheck className="h-5 w-5" />
              <h3 className="font-serif-kr text-lg font-bold text-[#FAF5EA]">
                최종 판정을 제출할까요?
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#B6BECD]">
              {isRetry
                ? '마지막 판정입니다. 제출하면 결과와 관계없이 사건의 진실과 해설이 공개됩니다.'
                : '판정이 맞으면 사건이 해결되고, 빗나가면 힌트와 함께 재수사 기회가 한 번 주어집니다. 결론과 근거가 충분한지 확인해 주세요.'}
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-xl border border-[#2C3A57] bg-[#1A243B] px-4 py-2.5 text-xs font-semibold text-[#D6CEBE] hover:bg-[#222F4D]"
              >
                다시 검토하기
              </button>
              <button
                type="button"
                onClick={handleFinalConfirm}
                className="rounded-xl bg-[#C8A253] px-5 py-2.5 text-xs font-bold text-[#0B111E] hover:bg-[#DFB968]"
              >
                판정 제출
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
