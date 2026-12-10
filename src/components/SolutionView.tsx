import { useState } from 'react';
import {
  AlertTriangle,
  BookOpenCheck,
  CheckCircle2,
  Copy,
  KeyRound,
  Lock,
  Link2,
  Printer,
  QrCode,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { CaseData, ReportDraft, StudentCaseProgress } from '../types/case';
import { encodeResult } from '../lib/resultCode';
import { loadProfile, profileLabel } from '../lib/profile';
import { ComicViewer } from './ComicViewer';
import { caseKey } from '../lib/caseKey';

interface SolutionViewProps {
  caseData: CaseData;
  progress: StudentCaseProgress;
  onUpdateReport: (patch: Partial<ReportDraft>) => void;
  onGoToVerdict: () => void;
  onResetCase: () => void;
}

export function SolutionView({
  caseData,
  progress,
  onUpdateReport,
  onGoToVerdict,
  onResetCase,
}: SolutionViewProps) {
  const [copied, setCopied] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);

  // Strictly locked until Final Verdict is submitted!
  if (progress.status !== 'solved' || !progress.verdict) {
    return (
      <div className="rounded-2xl border border-[#26324A] bg-[#131B2E] p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C8A253]/40 bg-[#1B253C] text-[#DFB968]">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="font-serif-kr mt-4 text-xl font-bold text-[#FAF5EA]">
          사건 해설은 아직 봉인되어 있습니다
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#9DA7BC]">
          수사 중에는 정답이 노출되지 않습니다. [최종 판정] 탭에서 나만의 결론과 근거를 제출하면
          사건의 진실과 읽기 전략 해설이 공개됩니다.
        </p>
        <button
          type="button"
          onClick={onGoToVerdict}
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#C8A253] px-5 py-2.5 text-sm font-bold text-[#0B111E] hover:bg-[#DFB968]"
        >
          <span>최종 판정 작성하러 가기</span>
        </button>
      </div>
    );
  }

  const { solution } = caseData;
  const studentChoice = caseData.verdictOptions.find(
    (o) => o.id === progress.verdict?.selectedOptionId,
  );
  const isMatched = progress.verdict.selectedOptionId === solution.correctOptionId;
  const result = progress.verdictResult;
  const resultCode = encodeResult(caseData, progress);
  const who = profileLabel(loadProfile());
  const resultLabel =
    result === 'correct_first'
      ? '사건 해결 · 첫 판정 적중'
      : result === 'correct_retry'
        ? '사건 해결 · 재수사 성공'
        : '사건 종결 · 진실 공개';
  const attemptLabels = progress.verdictAttempts.map(
    (a) => caseData.verdictOptions.find((o) => o.id === a.optionId)?.label ?? a.optionId,
  );

  const handleCopyCode = async () => {
    if (!resultCode) return;
    try {
      await navigator.clipboard.writeText(who ? `${who} ${resultCode}` : resultCode);
      setCodeCopied(true);
      window.setTimeout(() => setCodeCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  const handleCopyReport = async () => {
    const lines = [
      `[THE READING DETECTIVES 수사 보고서]`,
      `사건: ${caseData.caseNumber}. ${caseData.title}`,
      ...(who ? [`탐정: ${who}`] : []),
      `결과: ${resultLabel}${resultCode ? ` (판정 코드 ${resultCode})` : ''}`,
      `판정 기록: ${attemptLabels.join(' → ')}`,
      `핵심 연결 발견: ${progress.foundLinkIds.length} / ${caseData.keyLinks.length}`,
      ``,
      `■ 나의 최종 판정: ${studentChoice?.label ?? ''}`,
      `■ 나의 결론: ${progress.verdict?.conclusionText ?? ''}`,
      `■ 제시한 근거: ${progress.verdict?.evidenceRefs ?? ''}`,
      ``,
      `■ MISSION 01 핵심 사실:`,
      ...progress.report.keyFacts.map((f, i) => `  ${i + 1}. ${f || '(미작성)'}`),
      ``,
      `■ MISSION 05 탐정의 성찰:`,
      `- 처음에 잘못 판단했던 부분: ${progress.report.reflectionMisjudgment || '(미작성)'}`,
      `- 결정적인 단서: ${progress.report.reflectionKeyClue || '(미작성)'}`,
      `- 새롭게 알게 된 읽기 전략: ${progress.report.reflectionStrategy || '(미작성)'}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="space-y-6">
      {/* Truth Banner */}
      <section className="rounded-2xl border border-[#C8A253]/50 bg-gradient-to-br from-[#18233A] via-[#131C30] to-[#0E1525] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#C8A253]/50 bg-[#C8A253]/15 px-3.5 py-1 font-mono-code text-xs font-bold text-[#DFB968]">
            <KeyRound className="h-3.5 w-3.5" />
            {result === 'wrong' ? 'CASE CLOSED' : 'CASE SOLVED'} · {resultLabel}
          </span>

          <div className="no-print flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyReport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#304060] bg-[#172238] px-3 py-1.5 text-xs font-semibold text-[#E5DEC9] hover:border-[#C8A253]/60"
            >
              <Copy className="h-3.5 w-3.5 text-[#DFB968]" />
              <span>{copied ? '보고서 복사됨!' : '수사 보고서 복사'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#304060] bg-[#172238] px-3 py-1.5 text-xs font-semibold text-[#E5DEC9] hover:border-[#C8A253]/60"
            >
              <Printer className="h-3.5 w-3.5 text-[#DFB968]" />
              <span>인쇄</span>
            </button>
          </div>
        </div>

        <h2 className="font-serif-kr mt-4 text-2xl font-bold text-[#FAF5EA] sm:text-3xl">
          {solution.verdictHeadline}
        </h2>
        <p className="mt-3 text-base leading-relaxed text-[#D8D1C2]">{solution.truthSummary}</p>

        {/* Side-by-side comparison: My Verdict vs Actual Truth */}
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[#2B3854] bg-[#0D1424]/90 p-4">
            <p className="text-xs font-bold tracking-wider text-[#9AA6BE]">내가 세운 추리</p>
            {attemptLabels.length > 1 && (
              <p className="mt-1 text-[11px] text-[#8E9BB3]">
                1차 판정 <span className="line-through">{attemptLabels[0]}</span> → 재수사 후 최종 판정
              </p>
            )}
            <p className="mt-1.5 text-sm font-bold text-[#FAF5EA]">
              {studentChoice?.label ?? '선택 없음'}
            </p>
            <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#BCC5D6]">
              {progress.verdict.conclusionText}
            </p>
            <div className="mt-3 border-t border-[#212C45] pt-2.5 text-[11px] text-[#8E9BB3]">
              <span className="font-semibold text-[#C8A253]">제시한 근거: </span>
              {progress.verdict.evidenceRefs}
            </div>
          </div>

          <div
            className={`rounded-xl border p-4 ${
              isMatched
                ? 'border-emerald-500/40 bg-emerald-950/25'
                : 'border-[#C8A253]/45 bg-[#1B253A]'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#DFB968]">
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {isMatched
                  ? '핵심 판단 일치! 근거의 정교함을 아래 해설과 비교해 보세요.'
                  : '실제 사건의 진실과 나의 추리를 비교하며 놓친 단서를 확인해 보세요.'}
              </span>
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#EAE2D3]">
              {solution.detailedExplanation.map((para, i) => (
                <li key={i} className="flex gap-2">
                  <span className="font-mono-code text-[#C8A253]">0{i + 1}</span>
                  <span>{para}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {solution.correctedStatement && (
          <div className="mt-5 rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-4">
            <p className="text-xs font-bold text-emerald-300">원본 자료 기반 정확히 복원한 문장</p>
            <p className="mt-1.5 text-sm font-semibold leading-relaxed text-emerald-100">
              {solution.correctedStatement}
            </p>
          </div>
        )}
      </section>

      <ComicViewer fileKey={caseKey(caseData)} title={caseData.title} />

      {/* Key links retrospective + class code */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[#26324A] bg-[#131B2E] p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Link2 className="h-5 w-5 text-[#DFB968]" />
              <h3 className="font-serif-kr text-lg font-bold text-[#FAF5EA]">핵심 연결 회고</h3>
            </div>
            <span className="font-mono-code text-sm font-bold text-[#F5E6C4]">
              {progress.foundLinkIds.length} / {caseData.keyLinks.length} 발견
            </span>
          </div>
          <div className="mt-4 space-y-2.5">
            {caseData.keyLinks.map((k) => {
              const found = progress.foundLinkIds.includes(k.id);
              return (
                <div
                  key={k.id}
                  className={`rounded-xl border p-3.5 ${
                    found ? 'border-[#C8A253]/50 bg-[#C8A253]/10' : 'border-[#2A3754] bg-[#0E1525]'
                  }`}
                >
                  <p className={`text-xs font-bold ${found ? 'text-[#DFB968]' : 'text-[#8E9BB3]'}`}>
                    {found ? '✔ 찾아낸 연결' : '○ 놓친 연결'} · {k.kind} — {k.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#C9C1AF]">{k.revealText}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-[#C8A253]/45 bg-[#141D31] p-6 lg:col-span-4">
          <div className="flex items-center gap-2">
            <QrCode className="h-5 w-5 text-[#DFB968]" />
            <h3 className="font-serif-kr text-lg font-bold text-[#FAF5EA]">학급 공유용 판정 코드</h3>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#94A0B8]">
            선생님이 안내한 곳(패들렛·설문 등)에 이 코드를 제출하면 반 전체의 판정 분포를 함께 볼 수 있어요.
          </p>
          <p className="mt-2 rounded-lg border border-[#C8A253]/40 bg-[#C8A253]/10 px-3 py-2 text-[11px] leading-relaxed text-[#F2E3BC]">
            서술형 평가를 위해 화면 위쪽의 <strong>[수사 보고서 복사]</strong> 내용도 코드와 함께 제출하세요.
          </p>
          {resultCode && (
            <div className="mt-4 rounded-xl border border-dashed border-[#C8A253]/60 bg-[#0D1424] p-4 text-center">
              {who && <p className="text-xs text-[#B9B2A2]">{who}</p>}
              <p className="font-mono-code mt-1 text-xl font-black tracking-wider text-[#F5E6C4]">{resultCode}</p>
            </div>
          )}
          <button
            type="button"
            onClick={handleCopyCode}
            className="no-print mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#C8A253] px-4 py-2.5 text-xs font-bold text-[#0B111E] hover:bg-[#DFB968]"
          >
            <Copy className="h-3.5 w-3.5" />
            {codeCopied ? '복사되었습니다!' : '판정 코드 복사'}
          </button>
          {!who && (
            <p className="mt-2 text-[11px] text-[#7F8BA3]">
              탐정 사무실에서 코드명·모둠을 등록하면 코드 앞에 함께 붙습니다. (실명 대신 코드명 사용)
            </p>
          )}
        </section>
      </div>

      {/* Decisive Clues & Easy-to-Miss Points */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="paper-sheet rounded-2xl p-6 lg:col-span-7">
          <div className="flex items-center gap-2 border-b border-[#D6C8AC] pb-3">
            <Sparkles className="h-5 w-5 text-[#8A6728]" />
            <h3 className="font-serif-kr text-lg font-bold text-[#1A1F29]">사건의 결정적 단서</h3>
          </div>

          <div className="mt-4 space-y-3.5">
            {solution.keyClues.map((clue) => (
              <div
                key={clue.evidenceCode}
                className="rounded-xl border border-[#D8C9AC] bg-[#FFFDF8] p-4"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono-code rounded bg-[#1E2532] px-2 py-0.5 text-[11px] font-semibold text-[#DFB968]">
                    {clue.evidenceCode}
                  </span>
                  <span className="text-xs font-bold text-[#6E5019]">{clue.docTitle}</span>
                </div>
                <p className="mt-2 rounded-lg bg-[#F3EAD5] px-3 py-2 text-sm font-medium text-[#1D232E]">
                  {clue.excerpt}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#4C525E]">↳ {clue.significance}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6 lg:col-span-5">
          {/* Easy to miss */}
          <div className="rounded-2xl border border-[#26324A] bg-[#131B2E] p-5">
            <div className="flex items-center gap-2 text-amber-300">
              <AlertTriangle className="h-5 w-5" />
              <h3 className="font-serif-kr text-base font-bold text-[#FAF5EA]">
                놓치기 쉬운 문장과 추리 함정
              </h3>
            </div>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#C4CCE0]">
              {solution.easyToMissPoints.map((pt, i) => (
                <li
                  key={i}
                  className="rounded-xl border border-[#23304A] bg-[#0E1525] p-3 text-xs leading-relaxed"
                >
                  {pt}
                </li>
              ))}
            </ul>
          </div>

          {/* Reading Strategy */}
          <div className="rounded-2xl border border-[#C8A253]/35 bg-[#151E33] p-5">
            <div className="flex items-center gap-2 text-[#DFB968]">
              <BookOpenCheck className="h-5 w-5" />
              <h3 className="font-serif-kr text-base font-bold text-[#FAF5EA]">
                교과 연계 읽기 전략
              </h3>
            </div>
            <p className="mt-2 text-sm font-bold text-[#DFB968]">{solution.readingStrategyTitle}</p>
            <p className="mt-2 text-xs leading-relaxed text-[#CFD6E6]">
              {solution.readingStrategyExplanation}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {solution.curriculumLinks.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[#C8A253]/40 bg-[#C8A253]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#DFB968]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* MISSION 05: Detective Reflection */}
      <section className="paper-sheet rounded-2xl p-6">
        <p className="font-mono-code text-xs font-bold tracking-widest text-[#826328]">
          MISSION 05 · DETECTIVE REFLECTION
        </p>
        <h3 className="font-serif-kr mt-1 text-xl font-bold text-[#1A1F29]">탐정의 성찰</h3>
        <p className="mt-1 text-xs text-[#5E574A]">
          게임을 마친 뒤 스스로의 읽기 과정을 돌아보며 기록해 보세요. (자동 저장됩니다)
        </p>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#6E5019]">
              1. 처음에 내가 잘못 판단했던 부분은?
            </label>
            <textarea
              rows={3}
              value={progress.report.reflectionMisjudgment}
              onChange={(e) => onUpdateReport({ reflectionMisjudgment: e.target.value })}
              placeholder="수사 초반에 헷갈렸거나 성급히 단정했던 부분..."
              className="w-full rounded-xl border border-[#D4C4A5] bg-[#FFFDF8] p-3 text-xs leading-relaxed text-[#1F242D] placeholder:text-[#968E7F] focus:border-[#8A6728] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#6E5019]">
              2. 가장 결정적이었던 단서는?
            </label>
            <textarea
              rows={3}
              value={progress.report.reflectionKeyClue}
              onChange={(e) => onUpdateReport({ reflectionKeyClue: e.target.value })}
              placeholder="내 생각을 결정적으로 바꾼 자료와 문장..."
              className="w-full rounded-xl border border-[#D4C4A5] bg-[#FFFDF8] p-3 text-xs leading-relaxed text-[#1F242D] placeholder:text-[#968E7F] focus:border-[#8A6728] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#6E5019]">
              3. 새롭게 알게 된 읽기 전략은?
            </label>
            <textarea
              rows={3}
              value={progress.report.reflectionStrategy}
              onChange={(e) => onUpdateReport({ reflectionStrategy: e.target.value })}
              placeholder="앞으로 다른 글이나 자료를 읽을 때 적용할 전략..."
              className="w-full rounded-xl border border-[#D4C4A5] bg-[#FFFDF8] p-3 text-xs leading-relaxed text-[#1F242D] placeholder:text-[#968E7F] focus:border-[#8A6728] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Reset Case Option */}
      <div className="no-print flex justify-end">
        {!resetConfirm ? (
          <button
            type="button"
            onClick={() => setResetConfirm(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2B3752] bg-[#131B2E] px-3.5 py-2 text-xs text-[#9AA6BE] hover:border-rose-500/50 hover:text-rose-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>이 사건 기록 초기화하고 다시 수사하기</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-2 text-xs">
            <span className="text-rose-200">정말 이 사건의 모든 기록을 지울까요?</span>
            <button
              type="button"
              onClick={() => {
                onResetCase();
                setResetConfirm(false);
              }}
              className="rounded-lg bg-rose-500 px-3 py-1 font-bold text-white hover:bg-rose-400"
            >
              초기화
            </button>
            <button
              type="button"
              onClick={() => setResetConfirm(false)}
              className="rounded-lg bg-[#1C2740] px-3 py-1 text-[#D6CEBE]"
            >
              취소
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
