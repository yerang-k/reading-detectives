import { useEffect } from 'react';
import { Lightbulb, NotebookPen, Pin, RotateCcw, Search } from 'lucide-react';
import type { VerdictOutcome } from '../hooks/useInvestigation';
import { sfx } from '../lib/sound';
import { Sparks } from './Sparks';

interface VerdictResultOverlayProps {
  outcome: VerdictOutcome;
  /** 첫 오답으로 새로 공개된 잠긴 자료 목록 */
  revealedDocs?: string[];
  onSolution: () => void;
  onRetry: () => void;
  onGoVault: () => void;
  onGoNotes: () => void;
}

export function VerdictResultOverlay({ outcome, revealedDocs = [], onSolution, onRetry, onGoVault, onGoNotes }: VerdictResultOverlayProps) {
  const { correct, final, result } = outcome;

  useEffect(() => {
    if (correct) {
      sfx.stamp();
      window.setTimeout(() => sfx.badge(), 450);
    } else {
      sfx.fail();
      window.setTimeout(() => sfx.stamp(), 250);
    }
  }, [correct]);

  const stamp = correct
    ? { text: 'CASE SOLVED', sub: '사건 해결', color: 'text-[#D9473D]' }
    : final
      ? { text: 'CASE CLOSED', sub: '사건 종결', color: 'text-[#8C96A8]' }
      : { text: 'UNSOLVED', sub: '아직 미제 사건', color: 'text-[#C98A2E]' };

  return (
    <div className="fixed inset-0 z-[55] flex items-center justify-center bg-[#05080F]/90 p-4 backdrop-blur-sm">
      <div className={`relative w-full max-w-lg rounded-2xl border bg-[#131B2E] p-7 text-center shadow-2xl ${correct ? 'border-[#C8A253]/70' : 'border-[#3A4763]'} ${!correct && !final ? 'rd-shake' : ''}`}>
        {correct && <Sparks count={18} />}
        <div className={`rd-stamp-in rd-stamp-ink mx-auto inline-block rounded-md px-6 py-2 font-mono-code text-3xl font-black ${stamp.color}`}>
          {stamp.text}
        </div>
        <p className={`font-serif-kr mt-4 text-2xl font-bold ${correct ? 'text-[#F5E6C4]' : 'text-[#E6E1D6]'}`}>{stamp.sub}</p>

        {correct && (
          <p className="rd-fade-up mt-3 text-sm leading-relaxed text-[#D6CFC0]" style={{ animationDelay: '0.4s' }}>
            {result === 'correct_first'
              ? '재수사 없이 첫 판정에서 진실을 꿰뚫었습니다. 이제 근거가 얼마나 정확했는지 해설과 비교해 보세요.'
              : '빗나간 판정을 딛고, 재수사 끝에 진실에 도달했습니다. 무엇이 생각을 바꾸었는지 돌아보세요.'}
          </p>
        )}

        {!correct && !final && (
          <div className="rd-fade-up mt-3 space-y-3 text-sm text-[#D6CFC0]" style={{ animationDelay: '0.3s' }}>
            <p className="leading-relaxed">
              판정이 사건 기록과 맞지 않습니다. 하지만 아직 <strong className="text-[#F5E6C4]">마지막 기회가 한 번</strong> 남아 있어요.
            </p>
            <div className="mx-auto flex max-w-sm items-center justify-center gap-2 rounded-xl border border-[#C8A253]/40 bg-[#C8A253]/10 px-4 py-2.5 text-xs font-semibold text-[#F5E6C4]">
              <Lightbulb className="h-4 w-4 text-[#DFB968]" />
              수사 지원: 힌트 {outcome.unlockedHintStep}단계가 열렸습니다
            </div>
            {revealedDocs.length > 0 && (
              <div className="mx-auto max-w-sm rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-100">
                <p className="font-semibold">숨겨져 있던 추가 자료도 공개되었습니다</p>
                <p className="mt-0.5 text-emerald-200/80">{revealedDocs.join(' · ')}</p>
              </div>
            )}
          </div>
        )}

        {!correct && final && (
          <p className="rd-fade-up mt-3 text-sm leading-relaxed text-[#C9C1AF]" style={{ animationDelay: '0.3s' }}>
            이번 사건은 진실에 닿지 못한 채 종결되었습니다. 해설에서 놓친 단서와 읽기 전략을 확인하고, 다음 사건에서 설욕하세요.
          </p>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-2">
          {!correct && !final ? (
            <>
              <button type="button" onClick={onGoVault} className="inline-flex items-center gap-1.5 rounded-xl border border-[#2C3A57] bg-[#1A243B] px-4 py-2.5 text-xs font-semibold text-[#D6CEBE] hover:bg-[#222F4D]">
                <Pin className="h-3.5 w-3.5" /> 단서 다시 보기
              </button>
              <button type="button" onClick={onGoNotes} className="inline-flex items-center gap-1.5 rounded-xl border border-[#2C3A57] bg-[#1A243B] px-4 py-2.5 text-xs font-semibold text-[#D6CEBE] hover:bg-[#222F4D]">
                <NotebookPen className="h-3.5 w-3.5" /> 열린 힌트 보기
              </button>
              <button type="button" onClick={onRetry} className="inline-flex items-center gap-1.5 rounded-xl bg-[#C8A253] px-4 py-2.5 text-xs font-bold text-[#0B111E] hover:bg-[#DFB968]">
                <RotateCcw className="h-3.5 w-3.5" /> 재수사 시작
              </button>
            </>
          ) : (
            <button type="button" onClick={onSolution} className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#C8A253] px-6 py-3 text-sm font-bold text-[#0B111E] hover:bg-[#DFB968]">
              <Search className="h-4 w-4" /> 사건의 진실 확인하기
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
