import { useEffect, useRef, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Hourglass,
  Lock,
  MessageSquare,
  PlusCircle,
  Sparkles,
  Table2,
} from 'lucide-react';
import type {
  CaseData,
  ClueCategory,
  CollectedClue,
  EvidenceDocument,
  EvidenceType,
  StudentCaseProgress,
} from '../types/case';
import { isDocUnlocked, matchSnippetId } from '../lib/caseLogic';
import { sfx } from '../lib/sound';

const CATEGORY_OPTIONS: { id: ClueCategory; label: string; style: string }[] = [
  { id: 'fact', label: '사실', style: 'hover:bg-emerald-100 text-emerald-800' },
  { id: 'guess', label: '추측', style: 'hover:bg-amber-100 text-amber-800' },
  { id: 'contradiction', label: '모순', style: 'hover:bg-rose-100 text-rose-800' },
  { id: 'question', label: '의문점', style: 'hover:bg-sky-100 text-sky-800' },
];

/** 단서 수집 버튼 — 누르면 사실/추측/모순/의문점 중 하나를 학생이 직접 고르게 합니다. */
function CollectButton({
  collected,
  currentCategory,
  compact,
  inline,
  onPick,
  onRemove,
}: {
  collected: boolean;
  currentCategory?: ClueCategory;
  compact?: boolean;
  /** 표 안처럼 팝업이 잘리는 곳에서는 제자리에서 펼침 */
  inline?: boolean;
  /** 새로 수집하거나(미수집), 분류를 바꿈(수집됨) */
  onPick: (category: ClueCategory) => void;
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const choose = (cat: ClueCategory) => {
    setOpen(false);
    onPick(cat);
  };
  const remove = () => {
    setOpen(false);
    onRemove();
  };

  if (inline && open) {
    return (
      <div ref={ref} className="rd-pop flex shrink-0 flex-wrap justify-end gap-1">
        {CATEGORY_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => choose(opt.id)}
            className={`rounded-md border px-2 py-1 text-[11px] font-bold ${opt.style} ${
              currentCategory === opt.id ? 'border-[#8A6728] bg-[#F4EAD4] ring-1 ring-[#8A6728]' : 'border-[#D9CBAE] bg-white'
            }`}
          >
            {opt.label}
          </button>
        ))}
        {collected && (
          <button type="button" onClick={remove} className="rounded-md border border-rose-300 bg-white px-2 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-50">
            취소
          </button>
        )}
      </div>
    );
  }

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-1.5 rounded-lg font-bold transition ${
          compact ? 'px-2.5 py-1.5 text-xs' : 'min-h-[38px] px-3 py-1.5 text-xs'
        } ${
          collected
            ? 'bg-[#8A6728] text-[#FAF5EA]'
            : 'border border-[#BFA472] bg-[#F4EAD4] text-[#6B4E19] hover:bg-[#E8D7B2]'
        }`}
      >
        {collected ? <BookmarkCheck className="h-3.5 w-3.5" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
        <span>{collected ? '수집됨' : compact ? '수집' : '단서 수집'}</span>
      </button>
      {open && (
        <div className="rd-pop absolute left-0 top-full z-30 mt-1.5 w-44 sm:left-auto sm:right-0 rounded-xl border border-[#C9B48A] bg-[#FFFDF8] p-2 shadow-xl">
          <p className="px-1 pb-1.5 text-[11px] font-bold text-[#6E5019]">
            {collected ? '분류를 바꾸거나 수집을 취소할 수 있어요' : '이 단서는 무엇인가요?'}
          </p>
          <div className="grid grid-cols-2 gap-1">
            {CATEGORY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => choose(opt.id)}
                className={`rounded-lg border px-2 py-1.5 text-xs font-bold ${opt.style} ${
                  currentCategory === opt.id ? 'border-[#8A6728] bg-[#F4EAD4] ring-1 ring-[#8A6728]' : 'border-[#E2D6BE] bg-white'
                }`}
              >
                {currentCategory === opt.id ? `✓ ${opt.label}` : opt.label}
              </button>
            ))}
          </div>
          {collected && (
            <button
              type="button"
              onClick={remove}
              className="mt-1.5 w-full rounded-lg border border-rose-200 bg-white px-2 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50"
            >
              수집 취소
            </button>
          )}
        </div>
      )}
    </div>
  );
}

interface CaseFilesViewProps {
  caseData: CaseData;
  progress: StudentCaseProgress;
  initialDocId?: string;
  onMarkRead: (docId: string) => void;
  onAddClue: (payload: Omit<CollectedClue, 'id' | 'caseId' | 'createdAt'>) => boolean;
  onUpdateClue: (clueId: string, patch: { category?: ClueCategory }) => void;
  onRemoveClue: (clueId: string) => void;
  onGoToVault: () => void;
}

const DOC_TYPE_LABEL: Record<EvidenceType, string> = {
  statement: '진술서',
  log: '출입·수정 기록',
  messenger: '메신저',
  memo: '확인 메모',
  post: '게시판 글',
  notice: '규정·안내문',
  report: '보고서·요약',
  ai_analysis: 'AI 분석문',
};

export function CaseFilesView({
  caseData,
  progress,
  initialDocId,
  onMarkRead,
  onAddClue,
  onUpdateClue,
  onRemoveClue,
  onGoToVault,
}: CaseFilesViewProps) {
  const [activeDocId, setActiveDocId] = useState<string>(
    initialDocId ?? caseData.documents[0]?.id ?? '',
  );
  const [customText, setCustomText] = useState('');
  const [customCategory, setCustomCategory] = useState<ClueCategory>('fact');
  const [customMemo, setCustomMemo] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (initialDocId && caseData.documents.some((d) => d.id === initialDocId)) {
      setActiveDocId(initialDocId);
    }
  }, [initialDocId, caseData.documents]);

  const viewerRef = useRef<HTMLElement | null>(null);
  const openDoc = (id: string, scroll = false) => {
    setActiveDocId(id);
    if (scroll && viewerRef.current) {
      const top = viewerRef.current.getBoundingClientRect().top + window.scrollY - 130;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  const activeDoc: EvidenceDocument | undefined =
    caseData.documents.find((d) => d.id === activeDocId && isDocUnlocked(d, progress)) ??
    caseData.documents[0];

  // 열람 완료: 문서 끝(각주)까지 화면에 나타나고, 최소 4초 이상 머물렀을 때 기록
  const endRef = useRef<HTMLDivElement>(null);
  const [dwellDocId, setDwellDocId] = useState<string | null>(null);
  const [endDocId, setEndDocId] = useState<string | null>(null);
  const activeId = activeDoc?.id;
  const alreadyRead = activeId ? progress.readDocIds.includes(activeId) : false;

  useEffect(() => {
    if (!activeId) return;
    // 글 길이에 비례한 최소 체류 시간: 짧은 자료 1.5초 ~ 긴 자료 4초
    const doc = caseData.documents.find((d) => d.id === activeId);
    const chars = doc
      ? [
          ...(doc.snippets ?? []).map((s) => s.text),
          ...(doc.messages ?? []).map((m) => m.text),
          ...(doc.table?.rows ?? []).map((r) => r.cells.join(' ')),
        ].join('').length
      : 0;
    const dwellMs = Math.min(4000, Math.max(1500, chars * 12));
    const t = window.setTimeout(() => setDwellDocId(activeId), dwellMs);
    const el = endRef.current;
    let obs: IntersectionObserver | undefined;
    if (el && 'IntersectionObserver' in window) {
      obs = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) setEndDocId(activeId);
      });
      obs.observe(el);
    } else {
      setEndDocId(activeId);
    }
    return () => {
      window.clearTimeout(t);
      obs?.disconnect();
    };
  }, [activeId, caseData.documents]);

  useEffect(() => {
    if (activeId && dwellDocId === activeId && endDocId === activeId && !alreadyRead) onMarkRead(activeId);
  }, [activeId, dwellDocId, endDocId, alreadyRead, onMarkRead]);

  const visibleCount = caseData.documents.filter((d) => isDocUnlocked(d, progress)).length;
  const readVisibleCount = caseData.documents.filter(
    (d) => isDocUnlocked(d, progress) && progress.readDocIds.includes(d.id),
  ).length;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2400);
  };

  if (!activeDoc) return null;

  const findClue = (text: string) =>
    progress.collectedClues.find((c) => c.docId === activeDoc.id && c.text.trim() === text.trim());
  const isCollected = (text: string) => Boolean(findClue(text));

  const CATEGORY_LABEL: Record<ClueCategory, string> = {
    fact: '사실',
    guess: '추측',
    contradiction: '모순',
    question: '의문점',
  };

  const handleQuickCollect = (text: string, snippetId: string, category: ClueCategory) => {
    const existing = findClue(text);
    if (existing) {
      if (existing.category !== category) {
        onUpdateClue(existing.id, { category });
        showToast(`분류를 '${CATEGORY_LABEL[category]}'(으)로 바꿨습니다.`);
      }
      return;
    }
    onAddClue({
      docId: activeDoc.id,
      evidenceCode: activeDoc.evidenceCode,
      docTitle: `자료 ${activeDoc.docNumber}. ${activeDoc.title}`,
      snippetId,
      text,
      category,
      memo: '',
    });
    sfx.collect();
    showToast(`'${CATEGORY_LABEL[category]}' 단서로 수집했습니다.`);
  };

  const handleRemoveCollected = (text: string) => {
    const existing = findClue(text);
    if (!existing) return;
    onRemoveClue(existing.id);
    showToast('수집을 취소했습니다. (연결 보드의 관련 연결도 함께 지워집니다)');
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customText.trim();
    if (!trimmed) return;
    const added = onAddClue({
      docId: activeDoc.id,
      evidenceCode: activeDoc.evidenceCode,
      docTitle: `자료 ${activeDoc.docNumber}. ${activeDoc.title}`,
      snippetId: matchSnippetId(activeDoc, trimmed),
      text: trimmed,
      category: customCategory,
      memo: customMemo.trim(),
    });
    if (added) {
      setCustomText('');
      setCustomMemo('');
      showToast('직접 입력한 단서가 보관함에 저장되었습니다.');
    } else {
      showToast('동일한 단서가 이미 보관함에 있습니다.');
    }
  };

  return (
    <div className="space-y-4">
      {toastMsg && (
        <div className="fixed bottom-20 left-4 right-4 z-50 flex items-center gap-2 rounded-xl sm:bottom-5 sm:left-auto sm:right-5 border border-[#C8A253]/60 bg-[#141D31] px-4 py-3 text-sm font-medium text-[#F5E6C4] shadow-2xl">
          <BookmarkCheck className="h-4 w-4 text-[#DFB968]" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Document Selector Sidebar (Horizontal scroll on mobile, sidebar on desktop) */}
        <aside className="min-w-0 lg:col-span-4 xl:col-span-3">
          <div className="rounded-2xl border border-[#26324A] bg-[#131B2E] p-3 sm:p-4">
            <div className="mb-3 flex items-center justify-between px-1">
              <p className="font-mono-code text-[11px] font-semibold tracking-wider text-[#C8A253]">
                FILES ({readVisibleCount}/{visibleCount})
              </p>
              <button
                onClick={onGoToVault}
                className="text-xs font-semibold text-[#DFB968] hover:underline"
              >
                단서 {progress.collectedClues.length}개 →
              </button>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
              {caseData.documents.map((doc) => {
                if (!isDocUnlocked(doc, progress)) {
                  return (
                    <div
                      key={doc.id}
                      className="flex min-w-[210px] shrink-0 flex-col rounded-xl border border-dashed border-[#3A4763] bg-[#0B111D] p-3 text-left lg:min-w-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-code text-[11px] font-semibold text-[#5E6B86]">
                          {doc.evidenceCode}
                        </span>
                        <Lock className="h-3.5 w-3.5 text-[#5E6B86]" />
                      </div>
                      <p className="mt-1 text-sm font-bold text-[#6F7C96]">자료 {doc.docNumber}. ■■■■■■</p>
                      <span className="mt-1 text-[11px] leading-snug text-[#5E6B86]">
                        추가 수사 자료 · 핵심 모순·연결을 찾아내면 열립니다
                      </span>
                    </div>
                  );
                }
                const isActive = doc.id === activeDoc.id;
                const isRead = progress.readDocIds.includes(doc.id);
                const docClueCount = progress.collectedClues.filter(
                  (c) => c.docId === doc.id,
                ).length;

                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setActiveDocId(doc.id)}
                    className={`flex min-w-[210px] shrink-0 flex-col rounded-xl border p-3 text-left transition lg:min-w-0 ${
                      isActive
                        ? 'border-[#C8A253] bg-[#1C2740] shadow-md shadow-black/30'
                        : 'border-[#232F49] bg-[#0E1525] hover:border-[#394A6D] hover:bg-[#141D32]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-code text-[11px] font-semibold text-[#C8A253]">
                        {doc.evidenceCode}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {doc.lockedBy && !isRead && (
                          <span className="rd-glow rounded bg-rose-500/80 px-1.5 py-0.5 font-mono-code text-[10px] font-bold text-white">
                            NEW
                          </span>
                        )}
                        {docClueCount > 0 && (
                          <span className="rounded bg-[#C8A253]/20 px-1.5 py-0.5 font-mono-code text-[10px] font-bold text-[#DFB968]">
                            단서 {docClueCount}
                          </span>
                        )}
                        {isRead && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                      </div>
                    </div>
                    <p className="mt-1 text-sm font-bold text-[#F3EDE1]">
                      자료 {doc.docNumber}. {doc.title}
                    </p>
                    <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#95A1B8]">
                      {doc.type === 'messenger' ? (
                        <MessageSquare className="h-3 w-3" />
                      ) : doc.type === 'log' ? (
                        <Table2 className="h-3 w-3" />
                      ) : (
                        <FileText className="h-3 w-3" />
                      )}
                      {DOC_TYPE_LABEL[doc.type]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Ivory Paper Document Viewer */}
        <section ref={viewerRef} className="min-w-0 space-y-5 lg:col-span-8 xl:col-span-9">
          <div className="paper-sheet rounded-2xl p-5 sm:p-8">
            {/* Paper Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#D4C5A9] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-code rounded bg-[#1E2532] px-2 py-0.5 text-xs font-semibold text-[#DFB968]">
                    {activeDoc.evidenceCode}
                  </span>
                  <span className="rounded border border-[#B8A27A] bg-[#EFE5CF] px-2 py-0.5 text-xs font-semibold text-[#6F531D]">
                    {DOC_TYPE_LABEL[activeDoc.type]}
                  </span>
                </div>
                <h2 className="font-serif-kr mt-2 text-2xl font-bold text-[#181D26]">
                  자료 {activeDoc.docNumber}. {activeDoc.title}
                </h2>
                {activeDoc.subtitle && (
                  <p className="mt-0.5 text-sm text-[#575044]">{activeDoc.subtitle}</p>
                )}
                <p className="mt-2 font-mono-code text-xs text-[#6B6456]">{activeDoc.sourceMeta}</p>
              </div>

              <span className="classified-stamp rounded px-2.5 py-1 font-mono-code text-[11px] font-bold">
                {activeDoc.classification}
              </span>
            </div>

            <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-[#EDE3CE]/80 px-3 py-2 text-xs text-[#6B5120]">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>
                중요한 문장·기록·대화 옆의 <strong>[단서 수집]</strong>을 누르고 사실·추측·모순·의문점 중
                하나를 고르면 단서 보관함에 저장됩니다.
              </span>
            </div>

            {/* 1) Snippets (Statements, Posts, Memos, Notices, Reports, AI Analysis) */}
            {activeDoc.snippets && activeDoc.snippets.length > 0 && (
              <div className="mt-6 space-y-3.5">
                {activeDoc.snippets.map((snippet) => {
                  const fullClueText = snippet.speaker
                    ? `${snippet.speaker}: ${snippet.text}`
                    : snippet.label
                      ? `[${snippet.label}] ${snippet.text}`
                      : snippet.text;
                  const collected = isCollected(fullClueText);

                  return (
                    <div
                      key={snippet.id}
                      className={`rounded-xl border p-4 transition ${
                        collected
                          ? 'border-[#B68D3E] bg-[#F2E6C9]'
                          : 'border-[#DDD1BA] bg-[#FBF8F1] hover:border-[#C5AD7E]'
                      }`}
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div className="flex-1">
                          {(snippet.speaker || snippet.label) && (
                            <p className="text-xs font-bold tracking-wide text-[#7E5B1E]">
                              {snippet.speaker ?? snippet.label}
                            </p>
                          )}
                          <p className="mt-1.5 text-[15px] leading-[1.85] text-[#1D232E]">
                            {snippet.text}
                          </p>
                          {snippet.subtext && (
                            <p className="mt-2 text-xs font-medium text-[#646B78]">
                              {snippet.subtext}
                            </p>
                          )}
                        </div>

                        <CollectButton
                          collected={collected}
                          currentCategory={findClue(fullClueText)?.category}
                          onPick={(cat) => handleQuickCollect(fullClueText, snippet.id, cat)}
                          onRemove={() => handleRemoveCollected(fullClueText)}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 2) Tabular Logs & Statistics */}
            {activeDoc.table && (
              <div className="mt-6 overflow-x-auto rounded-xl border border-[#D4C5A9] bg-[#FBF8F1]">
                <table className="w-full min-w-[460px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#D4C5A9] bg-[#ECE2CD] text-xs font-bold text-[#4B3B1E]">
                      {activeDoc.table.headers.map((h) => (
                        <th key={h} className="px-4 py-3">
                          {h}
                        </th>
                      ))}
                      <th className="w-44 px-4 py-3 text-right">단서</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4D9C5]">
                    {activeDoc.table.rows.map((row) => {
                      const collected = isCollected(row.clueText);
                      return (
                        <tr
                          key={row.id}
                          className={
                            collected
                              ? 'bg-[#F2E6C9]/80'
                              : 'transition hover:bg-[#F5EFE0]'
                          }
                        >
                          {row.cells.map((cell, idx) => (
                            <td
                              key={`${row.id}-${idx}`}
                              className={`px-4 py-3 text-[#1F242D] ${
                                idx === 0 ? 'font-mono-code font-semibold text-[#5C4418]' : ''
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                          <td className="px-4 py-2.5 text-right">
                            <div className="flex justify-end">
                              <CollectButton
                                compact
                                inline
                                collected={collected}
                                currentCategory={findClue(row.clueText)?.category}
                                onPick={(cat) => handleQuickCollect(row.clueText, row.id, cat)}
                                onRemove={() => handleRemoveCollected(row.clueText)}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* 3) Messenger Chat UI */}
            {activeDoc.messages && activeDoc.messages.length > 0 && (
              <div className="mt-6 overflow-hidden rounded-xl border border-[#D4C5A9] bg-[#EFE9DC]">
                <div className="flex items-center justify-between border-b border-[#D4C5A9] bg-[#212A3E] px-4 py-3 text-xs font-semibold text-[#F2E7D0]">
                  <span className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-[#DFB968]" />
                    {activeDoc.chatRoomTitle ?? activeDoc.title}
                  </span>
                  <span className="font-mono-code text-[11px] text-[#A8B3C8]">MESSAGE LOG</span>
                </div>

                <div className="space-y-3 p-4">
                  {activeDoc.messages.map((msg) => {
                    const clueText = `[${msg.timestamp}] ${msg.speaker}: ${msg.text}`;
                    const collected = isCollected(clueText);

                    return (
                      <div
                        key={msg.id}
                        className={`rounded-xl border p-3.5 transition ${
                          collected
                            ? 'border-[#B68D3E] bg-[#F5E9CC]'
                            : 'border-[#DDD2BC] bg-[#FFFDF8]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#1D2638]">{msg.speaker}</span>
                            {msg.timestamp && (
                              <span className="font-mono-code text-[11px] text-[#7A7467]">
                                {msg.timestamp}
                              </span>
                            )}
                          </div>
                          <CollectButton
                            compact
                            collected={collected}
                            currentCategory={findClue(clueText)?.category}
                            onPick={(cat) => handleQuickCollect(clueText, msg.id, cat)}
                            onRemove={() => handleRemoveCollected(clueText)}
                          />
                        </div>
                        <p className="mt-1.5 text-[15px] leading-relaxed text-[#1F242D]">
                          {msg.text}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Footnotes */}
            {activeDoc.footnotes && activeDoc.footnotes.length > 0 && (
              <div className="mt-6 space-y-1.5 border-t border-dashed border-[#CBBBA0] pt-4">
                {activeDoc.footnotes.map((fn, idx) => (
                  <p key={idx} className="text-xs leading-relaxed text-[#5F584A]">
                    {fn}
                  </p>
                ))}
              </div>
            )}

            <div
              ref={endRef}
              className={`mt-6 flex items-center justify-center gap-1.5 rounded-lg py-2 text-[11px] font-semibold ${
                alreadyRead ? 'bg-emerald-100/70 text-emerald-800' : 'bg-[#EDE3CE]/70 text-[#7A6232]'
              }`}
            >
              {alreadyRead ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" /> 열람 완료로 기록되었습니다
                </>
              ) : (
                <>
                  <Hourglass className="h-3.5 w-3.5" /> 문서를 끝까지 읽으면 열람 완료로 기록됩니다
                </>
              )}
            </div>
          </div>

          {/* Custom Clue Excerpt Form */}
          <form
            onSubmit={handleCustomSubmit}
            className="rounded-2xl border border-[#26324A] bg-[#131B2E] p-5"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-[#F5EFE2]">
              <PlusCircle className="h-4 w-4 text-[#DFB968]" />
              <span>이 문서에서 나만의 단서 직접 기록하기</span>
            </div>
            <p className="mt-1 text-xs text-[#94A0B8]">
              위 문서에서 발견한 핵심 구절이나 나만의 해석을 직접 적어 단서 보관함에 추가할 수
              있습니다.
            </p>
            <p className="mt-1 text-[11px] text-[#C8A253]">
              ※ 문서의 문장을 그대로 옮겨 적으면 핵심 연결 판정에도 쓰입니다. 가장 정확한 방법은 문서 안의 [단서 수집] 버튼이에요.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-12">
              <input
                type="text"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="핵심 문장 또는 발견한 사실 입력..."
                className="min-h-[44px] rounded-xl border border-[#2A3752] bg-[#0D1424] px-3.5 py-2 text-sm text-[#F2ECE1] placeholder:text-[#6C778E] focus:border-[#C8A253] focus:outline-none sm:col-span-6"
              />
              <select
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value as ClueCategory)}
                className="min-h-[44px] rounded-xl border border-[#2A3752] bg-[#0D1424] px-3 py-2 text-sm text-[#F2ECE1] focus:border-[#C8A253] focus:outline-none sm:col-span-2"
              >
                <option value="fact">사실</option>
                <option value="guess">추측</option>
                <option value="contradiction">모순</option>
                <option value="question">의문점</option>
              </select>
              <input
                type="text"
                value={customMemo}
                onChange={(e) => setCustomMemo(e.target.value)}
                placeholder="단서의 의미 메모 (선택)"
                className="min-h-[44px] rounded-xl border border-[#2A3752] bg-[#0D1424] px-3.5 py-2 text-sm text-[#F2ECE1] placeholder:text-[#6C778E] focus:border-[#C8A253] focus:outline-none sm:col-span-4"
              />
            </div>

            <div className="mt-3 flex justify-end">
              <button
                type="submit"
                disabled={!customText.trim()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#C8A253] px-4 py-2 text-xs font-bold text-[#0B111E] transition hover:bg-[#DFB968] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <BookmarkPlus className="h-3.5 w-3.5" />
                <span>단서 보관함에 추가</span>
              </button>
            </div>
          </form>

          {/* 이전·다음 자료 (휴대폰에서 목록까지 다시 올라가지 않아도 되게) */}
          {(() => {
            const openable = caseData.documents.filter((d) => isDocUnlocked(d, progress));
            const idx = openable.findIndex((d) => d.id === activeDoc?.id);
            const prev = idx > 0 ? openable[idx - 1] : null;
            const next = idx >= 0 && idx < openable.length - 1 ? openable[idx + 1] : null;
            return (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={!prev}
                  onClick={() => prev && openDoc(prev.id, true)}
                  className="flex min-h-[56px] items-center gap-2 rounded-xl border border-[#29354F] bg-[#141D31] px-3 py-2 text-left text-xs text-[#C9D1E0] transition hover:border-[#C8A253]/50 disabled:opacity-30"
                >
                  <ChevronLeft className="h-4 w-4 shrink-0 text-[#DFB968]" />
                  <span className="min-w-0">
                    <span className="block text-[10px] text-[#7F8BA3]">이전 자료</span>
                    <span className="block truncate font-semibold">{prev ? `자료 ${prev.docNumber}. ${prev.title}` : '처음 자료예요'}</span>
                  </span>
                </button>
                <button
                  type="button"
                  disabled={!next}
                  onClick={() => next && openDoc(next.id, true)}
                  className="flex min-h-[56px] items-center justify-end gap-2 rounded-xl border border-[#C8A253]/40 bg-[#1A2338] px-3 py-2 text-right text-xs text-[#F2ECE0] transition hover:border-[#C8A253] disabled:opacity-30"
                >
                  <span className="min-w-0">
                    <span className="block text-[10px] text-[#C8A253]">다음 자료</span>
                    <span className="block truncate font-semibold">{next ? `자료 ${next.docNumber}. ${next.title}` : '마지막 자료예요'}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#DFB968]" />
                </button>
              </div>
            );
          })()}
        </section>
      </div>
    </div>
  );
}
