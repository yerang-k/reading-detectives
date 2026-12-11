import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  FileSearch,
  Gavel,
  KeyRound,
  Lock,
  NotebookPen,
  Pin,
} from 'lucide-react';
import type { CaseData } from '../types/case';
import type { Investigation } from '../hooks/useInvestigation';
import { getVisibleDocs } from '../lib/caseLogic';
import { BriefingView } from './BriefingView';
import { CaseFilesView } from './CaseFilesView';
import { ClueVaultView } from './ClueVaultView';
import { NotesView } from './NotesView';
import { VerdictView } from './VerdictView';
import { SolutionView } from './SolutionView';
import { CinematicIntro } from './CinematicIntro';
import { InvestigationTimer } from './InvestigationTimer';
import { SoundToggle } from './SoundToggle';

export type WorkspaceTab = 'briefing' | 'files' | 'vault' | 'notes' | 'verdict' | 'solution';

interface CaseWorkspaceProps {
  caseData: CaseData;
  inv: Investigation;
  onBackArchive: () => void;
}

export function CaseWorkspace({ caseData, inv, onBackArchive }: CaseWorkspaceProps) {
  const caseId = caseData.id;
  const progress = inv.getProgress(caseId);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(
    progress.status === 'solved' ? 'solution' : 'briefing',
  );
  const [focusedDocId, setFocusedDocId] = useState<string | undefined>(undefined);
  const [replayOpening, setReplayOpening] = useState(false);

  const { startCase } = inv;
  useEffect(() => {
    startCase(caseId);
  }, [caseId, startCase]);

  const isSolved = progress.status === 'solved';
  const visibleDocs = getVisibleDocs(caseData, progress);
  const readVisible = visibleDocs.filter((d) => progress.readDocIds.includes(d.id)).length;
  const showOpening = replayOpening || !progress.openingSeen;

  const go = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToDoc = (docId: string) => {
    setFocusedDocId(docId);
    go('files');
  };

  const tabs: {
    id: WorkspaceTab;
    label: string;
    icon: React.ReactNode;
    badge?: string;
    locked?: boolean;
  }[] = [
    { id: 'briefing', label: '사건 브리핑', icon: <BookOpen className="h-4 w-4" /> },
    {
      id: 'files',
      label: '사건 파일',
      icon: <FileSearch className="h-4 w-4" />,
      badge: `${readVisible}/${visibleDocs.length}`,
    },
    {
      id: 'vault',
      label: '단서 보관함',
      icon: <Pin className="h-4 w-4" />,
      badge: `${progress.collectedClues.length} · ★${progress.foundLinkIds.length}/${caseData.keyLinks.length}`,
    },
    { id: 'notes', label: '추리 노트 · 힌트', icon: <NotebookPen className="h-4 w-4" /> },
    {
      id: 'verdict',
      label: '최종 판정',
      icon: <Gavel className="h-4 w-4" />,
      badge: !isSolved && progress.verdictAttempts.length === 1 ? '재수사' : undefined,
    },
    {
      id: 'solution',
      label: '사건 해설',
      icon: isSolved ? <KeyRound className="h-4 w-4" /> : <Lock className="h-4 w-4" />,
      locked: !isSolved,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B111E] text-[#E6E1D6]">
      {showOpening && (
        <CinematicIntro
          caseData={caseData}
          onDone={() => {
            setReplayOpening(false);
            inv.markOpeningSeen(caseId);
          }}
        />
      )}

      <header className="no-print sticky top-0 z-30 border-b border-[#C8A253]/25 bg-[#0D1424]/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 py-3.5">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={onBackArchive}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#29354F] bg-[#141D31] px-3 py-1.5 text-xs font-medium text-[#D6CEBE] transition hover:border-[#C8A253]/50 hover:text-[#FAF5EA]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">사건 목록</span>
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono-code text-xs font-bold text-[#DFB968]">{caseData.caseNumber}</span>
                  <span className="hidden text-xs text-[#7F8BA3] sm:inline">·</span>
                  <span className="hidden truncate text-xs text-[#9AA6BE] sm:inline">{caseData.readingStrategy}</span>
                </div>
                <h1 className="font-serif-kr truncate text-base font-bold text-[#FAF5EA] sm:text-lg">{caseData.title}</h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <InvestigationTimer />
              <SoundToggle />
              <div className="hidden items-center gap-2 text-xs text-[#9AA6BE] xl:flex">
                <span>자동 저장됨</span>
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
              </div>
            </div>
          </div>

          <nav className="-mb-px hidden gap-1 overflow-x-auto pb-1 sm:flex">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => go(tab.id)}
                  className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 border-b-2 px-3.5 py-2 text-xs font-bold transition sm:px-4 sm:text-sm ${
                    active
                      ? 'border-[#DFB968] text-[#DFB968]'
                      : tab.locked
                        ? 'border-transparent text-[#647088] hover:text-[#8E9AB2]'
                        : 'border-transparent text-[#A9B3C7] hover:border-[#3A4B6E] hover:text-[#F2ECE0]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono-code text-[10px] ${
                        tab.badge === '재수사'
                          ? 'bg-[#C98A2E]/30 text-[#F5D9A8]'
                          : active
                            ? 'bg-[#C8A253]/25 text-[#F6E4B7]'
                            : 'bg-[#1A253D] text-[#A2AEC4]'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* 휴대폰 전용 하단 탭 */}
      <nav
        className="no-print fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-[#C8A253]/25 bg-[#0D1424]/97 backdrop-blur sm:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        aria-label="수사 메뉴"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          const short: Record<WorkspaceTab, string> = {
            briefing: '브리핑',
            files: '자료',
            vault: '단서',
            notes: '노트',
            verdict: '판정',
            solution: '해설',
          };
          const mini =
            tab.id === 'files'
              ? tab.badge
              : tab.id === 'vault'
                ? `★${progress.foundLinkIds.length}`
                : tab.badge === '재수사'
                  ? '!'
                  : null;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => go(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex min-h-[58px] flex-col items-center justify-center gap-0.5 pt-1 text-[11px] font-bold ${
                active ? 'text-[#DFB968]' : tab.locked ? 'text-[#56627A]' : 'text-[#A9B3C7]'
              }`}
            >
              {active && <span className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-[#DFB968]" />}
              <span className="[&>svg]:h-5 [&>svg]:w-5">{tab.icon}</span>
              <span>{short[tab.id]}</span>
              {mini && (
                <span
                  className={`absolute right-1 top-1 rounded-full px-1 font-mono-code text-[9px] leading-4 ${
                    mini === '!' ? 'bg-[#C98A2E] text-[#0B111E]' : 'bg-[#1A253D] text-[#C9D1E0]'
                  }`}
                >
                  {mini}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 sm:pb-16 sm:pt-6 lg:px-8">
        {activeTab === 'briefing' && (
          <BriefingView
            caseData={caseData}
            progress={progress}
            onGoToFiles={() => go('files')}
            onUpdateSuspect={(sid, level, memo) => inv.updateSuspectNote(caseId, sid, level, memo)}
            onReplayOpening={() => setReplayOpening(true)}
          />
        )}

        {activeTab === 'files' && (
          <CaseFilesView
            caseData={caseData}
            progress={progress}
            initialDocId={focusedDocId}
            onMarkRead={(docId) => inv.markDocRead(caseId, docId)}
            onAddClue={(payload) => inv.addClue(caseId, payload)}
            onUpdateClue={(id, patch) => inv.updateClue(caseId, id, patch)}
            onRemoveClue={(id) => inv.removeClue(caseId, id)}
            onGoToVault={() => go('vault')}
          />
        )}

        {activeTab === 'vault' && (
          <ClueVaultView
            caseData={caseData}
            progress={progress}
            onUpdateClue={(id, patch) => inv.updateClue(caseId, id, patch)}
            onRemoveClue={(id) => inv.removeClue(caseId, id)}
            onAddContradiction={(a, b, reason) => inv.addContradiction(caseId, a, b, reason)}
            onRemoveContradiction={(id) => inv.removeContradiction(caseId, id)}
            onUpdateSuspect={(sid, level, memo) => inv.updateSuspectNote(caseId, sid, level, memo)}
            onJumpToDoc={handleJumpToDoc}
          />
        )}

        {activeTab === 'notes' && (
          <NotesView
            caseData={caseData}
            progress={progress}
            onAddNote={(cat, content) => inv.addNote(caseId, cat, content)}
            onRemoveNote={(id) => inv.removeNote(caseId, id)}
            onUpdateReport={(patch) => inv.updateReport(caseId, patch)}
            onUnlockHint={() => inv.unlockNextHint(caseId)}
            onJumpToDoc={handleJumpToDoc}
          />
        )}

        {activeTab === 'verdict' && (
          <VerdictView
            caseData={caseData}
            progress={progress}
            onSubmitVerdict={(v) => inv.submitVerdict(caseId, v)}
            onGoToSolution={() => go('solution')}
            onGoToVault={() => go('vault')}
            onGoToNotes={() => go('notes')}
          />
        )}

        {activeTab === 'solution' && (
          <SolutionView
            caseData={caseData}
            progress={progress}
            onUpdateReport={(patch) => inv.updateReport(caseId, patch)}
            onGoToVerdict={() => go('verdict')}
            onResetCase={() => {
              inv.resetCase(caseId);
              go('briefing');
            }}
          />
        )}
      </main>
    </div>
  );
}
