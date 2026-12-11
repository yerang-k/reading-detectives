import { useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Link2,
  Pin,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  CaseData,
  ClueCategory,
  KeyLink,
  StudentCaseProgress,
  SuspicionLevel,
} from '../types/case';
import type { LinkOutcome } from '../hooks/useInvestigation';
import { findKeyLink } from '../lib/caseLogic';
import { LinkDiscoveryModal } from './LinkDiscoveryModal';
import { SuspectAvatar } from './SuspectAvatar';

interface ClueVaultViewProps {
  caseData: CaseData;
  progress: StudentCaseProgress;
  onUpdateClue: (clueId: string, patch: { category?: ClueCategory; memo?: string }) => void;
  onRemoveClue: (clueId: string) => void;
  onAddContradiction: (clueAId: string, clueBId: string, reason: string) => LinkOutcome;
  onRemoveContradiction: (linkId: string) => void;
  onUpdateSuspect: (suspectId: string, level: SuspicionLevel, memo: string) => void;
  onJumpToDoc: (docId: string) => void;
}

const CATEGORY_META: Record<ClueCategory, { label: string; style: string }> = {
  fact: { label: '사실', style: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300' },
  guess: { label: '추측', style: 'border-amber-500/40 bg-amber-500/15 text-amber-300' },
  contradiction: { label: '모순', style: 'border-rose-500/40 bg-rose-500/15 text-rose-300' },
  question: { label: '의문점', style: 'border-sky-500/40 bg-sky-500/15 text-sky-300' },
};

const SUSPICION_META: Record<SuspicionLevel, { label: string; style: string }> = {
  none: { label: '미평가', style: 'border-slate-600/50 bg-slate-800/70 text-slate-300' },
  low: { label: '의심 낮음', style: 'border-sky-500/40 bg-sky-500/15 text-sky-300' },
  medium: { label: '주시 필요', style: 'border-amber-500/40 bg-amber-500/15 text-amber-300' },
  high: { label: '강력 의심', style: 'border-rose-500/40 bg-rose-500/15 text-rose-300' },
  hold: { label: '판단 유보', style: 'border-violet-500/40 bg-violet-500/15 text-violet-300' },
};

export function ClueVaultView({
  caseData,
  progress,
  onUpdateClue,
  onRemoveClue,
  onAddContradiction,
  onRemoveContradiction,
  onUpdateSuspect,
  onJumpToDoc,
}: ClueVaultViewProps) {
  const [filter, setFilter] = useState<'all' | ClueCategory>('all');
  const [clueAId, setClueAId] = useState('');
  const [clueBId, setClueBId] = useState('');
  const [contradictionReason, setContradictionReason] = useState('');
  const [discovery, setDiscovery] = useState<KeyLink | null>(null);
  const [linkToast, setLinkToast] = useState<string | null>(null);

  const filteredClues =
    filter === 'all'
      ? progress.collectedClues
      : progress.collectedClues.filter((c) => c.category === filter);

  const handleLinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clueAId || !clueBId || clueAId === clueBId || !contradictionReason.trim()) return;
    const outcome = onAddContradiction(clueAId, clueBId, contradictionReason.trim());
    if (outcome.keyLink && outcome.isNewDiscovery) {
      setDiscovery(outcome.keyLink);
    } else {
      setLinkToast(
        outcome.keyLink
          ? '이미 찾아낸 핵심 연결입니다. 다른 단서 조합도 살펴보세요.'
          : '연결을 기록했습니다. 사건의 핵심 연결인지는 다른 자료와 더 대조해 보세요.',
      );
      window.setTimeout(() => setLinkToast(null), 3200);
    }
    setClueAId('');
    setClueBId('');
    setContradictionReason('');
  };

  const getClueById = (id: string) => progress.collectedClues.find((c) => c.id === id);
  const foundCount = progress.foundLinkIds.length;
  const totalLinks = caseData.keyLinks.length;

  return (
    <div className="space-y-6">
      {discovery && (
        <LinkDiscoveryModal
          caseData={caseData}
          keyLink={discovery}
          foundCount={foundCount}
          onClose={() => setDiscovery(null)}
          onOpenDoc={(docId) => {
            setDiscovery(null);
            onJumpToDoc(docId);
          }}
        />
      )}
      {linkToast && (
        <div className="rd-fade-up fixed bottom-20 left-4 right-4 z-50 rounded-xl sm:bottom-5 sm:left-auto sm:right-5 sm:max-w-sm border border-[#3A4B6E] bg-[#141D31] px-4 py-3 text-sm text-[#E5DEC9] shadow-2xl">
          {linkToast}
        </div>
      )}
      {/* 1. Collected Clues Vault */}
      <section className="rounded-2xl border border-[#26324A] bg-[#131B2E] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Pin className="h-5 w-5 text-[#DFB968]" />
              <h2 className="font-serif-kr text-xl font-bold text-[#FAF5EA]">
                단서 보관함 ({progress.collectedClues.length})
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#94A0B8]">
              수집한 단서를 사실·추측·모순·의문점으로 구분하고, 각 단서의 의미를 메모해 두세요.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['all', 'fact', 'guess', 'contradiction', 'question'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  filter === key
                    ? 'border-[#C8A253] bg-[#C8A253]/20 text-[#DFB968]'
                    : 'border-[#25314B] bg-[#0E1525] text-[#98A4BC] hover:border-[#3A4B6E]'
                }`}
              >
                {key === 'all' ? '전체' : CATEGORY_META[key].label}
              </button>
            ))}
          </div>
        </div>

        {filteredClues.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-[#2C3A57] bg-[#0E1525] p-8 text-center">
            <Bookmark className="mx-auto h-8 w-8 text-[#5C6A85]" />
            <p className="mt-3 text-sm font-semibold text-[#D6CEBE]">
              {progress.collectedClues.length === 0
                ? '아직 수집한 단서가 없습니다.'
                : '선택한 분류에 해당하는 단서가 없습니다.'}
            </p>
            <p className="mt-1 text-xs text-[#8D99B2]">
              [사건 파일] 탭에서 문서를 읽고 중요한 문장이나 기록 옆의 [단서 수집] 버튼을 눌러
              보세요.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {filteredClues.map((clue) => (
              <div
                key={clue.id}
                className="flex flex-col justify-between rounded-xl border border-[#2A3754] bg-[#0E1525] p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onJumpToDoc(clue.docId)}
                      className="text-left text-xs font-semibold text-[#C8A253] hover:underline"
                    >
                      <span className="font-mono-code mr-1.5">{clue.evidenceCode}</span>
                      {clue.docTitle}
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveClue(clue.id)}
                      title="단서 삭제"
                      className="rounded p-1 text-[#7D89A3] transition hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="mt-2.5 rounded-lg border border-[#222D45] bg-[#141D32] p-3 text-sm leading-relaxed text-[#EFE8DA]">
                    {clue.text}
                  </p>
                </div>

                <div className="mt-3 space-y-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {(['fact', 'guess', 'contradiction', 'question'] as ClueCategory[]).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => onUpdateClue(clue.id, { category: cat })}
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold transition ${
                          clue.category === cat
                            ? CATEGORY_META[cat].style
                            : 'border-[#25314B] bg-[#141D31] text-[#8491AB] hover:border-[#3A4B6E]'
                        }`}
                      >
                        {CATEGORY_META[cat].label}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={clue.memo}
                    onChange={(e) => onUpdateClue(clue.id, { memo: e.target.value })}
                    placeholder="이 단서가 뜻하는 의미나 메모를 입력하세요..."
                    className="w-full rounded-lg border border-[#26334E] bg-[#131C30] px-3 py-2 text-xs text-[#EAE2D3] placeholder:text-[#66728A] focus:border-[#C8A253] focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. Contradiction Linker (서로 모순되는 진술 연결) */}
      <section className="rounded-2xl border border-[#26324A] bg-[#131B2E] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Link2 className="h-5 w-5 text-rose-400" />
              <h3 className="font-serif-kr text-lg font-bold text-[#FAF5EA]">
                모순·연결 보드 ({progress.contradictionLinks.length})
              </h3>
            </div>
            <p className="mt-1 text-xs text-[#94A0B8]">
              서로 충돌하거나 이어지는 두 단서를 연결해 보세요. 사건의 핵심을 짚으면 수사 본부가 반응합니다.
            </p>
          </div>
          <div className="rounded-xl border border-[#2A3754] bg-[#0E1525] px-3.5 py-2 text-right">
            <p className="font-mono-code text-[10px] tracking-wider text-[#C8A253]">KEY LINKS</p>
            <div className="mt-1 flex items-center justify-end gap-1.5">
              {caseData.keyLinks.map((k) => {
                const found = progress.foundLinkIds.includes(k.id);
                return (
                  <span
                    key={k.id}
                    title={found ? k.title : '아직 찾지 못한 핵심 연결'}
                    className={`h-3 w-3 rounded-full border ${
                      found ? 'border-[#DFB968] bg-[#DFB968]' : 'border-[#3A4B6E] bg-transparent'
                    }`}
                  />
                );
              })}
              <span className="ml-1 font-mono-code text-xs font-bold text-[#F5E6C4]">
                {foundCount}/{totalLinks}
              </span>
            </div>
          </div>
        </div>

        {progress.collectedClues.length < 2 ? (
          <p className="mt-4 rounded-xl border border-[#232F49] bg-[#0E1525] p-4 text-xs text-[#8D99B2]">
            모순 연결을 만들려면 먼저 단서를 2개 이상 수집해 주세요.
          </p>
        ) : (
          <form onSubmit={handleLinkSubmit} className="mt-4 space-y-3 rounded-xl border border-[#24314C] bg-[#0E1525] p-4">
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#C8A253]">단서 A</label>
                <select
                  value={clueAId}
                  onChange={(e) => setClueAId(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border border-[#2A3752] bg-[#141D32] px-3 py-2 text-xs text-[#F0E9DC] focus:border-[#C8A253] focus:outline-none"
                >
                  <option value="">첫 번째 단서 선택...</option>
                  {progress.collectedClues.map((c) => (
                    <option key={c.id} value={c.id}>
                      [{c.evidenceCode}] {c.text.slice(0, 55)}
                      {c.text.length > 55 ? '...' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#C8A253]">단서 B</label>
                <select
                  value={clueBId}
                  onChange={(e) => setClueBId(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border border-[#2A3752] bg-[#141D32] px-3 py-2 text-xs text-[#F0E9DC] focus:border-[#C8A253] focus:outline-none"
                >
                  <option value="">충돌하는 두 번째 단서 선택...</option>
                  {progress.collectedClues
                    .filter((c) => c.id !== clueAId)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        [{c.evidenceCode}] {c.text.slice(0, 55)}
                        {c.text.length > 55 ? '...' : ''}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={contradictionReason}
                onChange={(e) => setContradictionReason(e.target.value)}
                placeholder="두 단서가 어떻게 충돌하거나 이어지는지 설명하세요..."
                className="min-h-[42px] flex-1 rounded-lg border border-[#2A3752] bg-[#141D32] px-3.5 py-2 text-xs text-[#F0E9DC] placeholder:text-[#69758E] focus:border-[#C8A253] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!clueAId || !clueBId || clueAId === clueBId || !contradictionReason.trim()}
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-rose-500/85 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>연결 판정하기</span>
              </button>
            </div>
          </form>
        )}

        {progress.contradictionLinks.length > 0 && (
          <div className="mt-4 space-y-3">
            {progress.contradictionLinks.map((link) => {
              const a = getClueById(link.clueAId);
              const b = getClueById(link.clueBId);
              if (!a || !b) return null;
              const key = findKeyLink(caseData, a.snippetId, b.snippetId);
              return (
                <div
                  key={link.id}
                  className={`rounded-xl border p-4 ${
                    key ? 'border-[#C8A253]/60 bg-[#C8A253]/10' : 'border-rose-500/35 bg-rose-950/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    {key ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DFB968]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        핵심 {key.kind} · {key.title}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-300">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        나의 연결
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onRemoveContradiction(link.id)}
                      className="text-[#8E9AB2] hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-2.5 grid gap-2 md:grid-cols-2">
                    <div className="rounded-lg border border-[#29354F] bg-[#0F172A] p-2.5 text-xs text-[#E5DEC9]">
                      <span className="font-mono-code font-semibold text-[#C8A253]">
                        {a.evidenceCode}
                      </span>
                      <p className="mt-1 leading-relaxed">{a.text}</p>
                    </div>
                    <div className="rounded-lg border border-[#29354F] bg-[#0F172A] p-2.5 text-xs text-[#E5DEC9]">
                      <span className="font-mono-code font-semibold text-[#C8A253]">
                        {b.evidenceCode}
                      </span>
                      <p className="mt-1 leading-relaxed">{b.text}</p>
                    </div>
                  </div>

                  <p className="mt-2.5 text-xs font-medium text-rose-200">
                    ↳ 분석: {link.reason}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Suspect Suspicion Board */}
      <section className="rounded-2xl border border-[#26324A] bg-[#131B2E] p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-[#DFB968]" />
          <h3 className="font-serif-kr text-lg font-bold text-[#FAF5EA]">
            용의자별 의심 정도 및 메모
          </h3>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {caseData.suspects.map((suspect) => {
            const note = progress.suspectNotes[suspect.id];
            const level: SuspicionLevel = note?.level ?? 'none';

            return (
              <div
                key={suspect.id}
                className="rounded-xl border border-[#24304A] bg-[#0E1525] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <SuspectAvatar seed={suspect.id + suspect.name} level={level} size={48} />
                    <div>
                      <p className="text-sm font-bold text-[#F3EDE1]">{suspect.name}</p>
                      <p className="text-xs text-[#C8A253]">{suspect.role}</p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${SUSPICION_META[level].style}`}
                  >
                    {SUSPICION_META[level].label}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(['low', 'medium', 'high', 'hold'] as SuspicionLevel[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() =>
                        onUpdateSuspect(suspect.id, level === opt ? 'none' : opt, note?.memo ?? '')
                      }
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
                        level === opt
                          ? SUSPICION_META[opt].style
                          : 'border-[#25314B] bg-[#141D31] text-[#8A97B0] hover:border-[#3E5075]'
                      }`}
                    >
                      {SUSPICION_META[opt].label}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={2}
                  value={note?.memo ?? ''}
                  onChange={(e) => onUpdateSuspect(suspect.id, level, e.target.value)}
                  placeholder="의심하거나 배제하는 구체적 근거를 적어 두세요..."
                  className="mt-3 w-full rounded-lg border border-[#25324D] bg-[#141D32] p-2.5 text-xs text-[#EAE2D3] placeholder:text-[#66728A] focus:border-[#C8A253] focus:outline-none"
                />
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
