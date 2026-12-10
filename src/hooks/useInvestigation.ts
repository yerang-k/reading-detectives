import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ClueCategory,
  CollectedClue,
  ContradictionLink,
  DetectiveNoteItem,
  KeyLink,
  ReportDraft,
  StudentCaseProgress,
  SuspicionLevel,
  VerdictResult,
  VerdictSubmission,
} from '../types/case';
import { createInitialProgress, storageService } from '../services/storageService';
import { getCaseById } from '../data/cases';
import { findKeyLink } from '../lib/caseLogic';

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export interface LinkOutcome {
  keyLink?: KeyLink;
  isNewDiscovery: boolean;
}

export interface VerdictOutcome {
  correct: boolean;
  /** true면 사건 종료(해설 공개), false면 재수사 기회 */
  final: boolean;
  result?: VerdictResult;
  unlockedHintStep: number;
}

const touch = (prev: StudentCaseProgress): StudentCaseProgress['status'] =>
  prev.status === 'not_started' ? 'in_progress' : prev.status;

export function useInvestigation() {
  const [progressMap, setProgressMap] = useState<Record<string, StudentCaseProgress>>(() =>
    storageService.loadAll(),
  );
  const mapRef = useRef(progressMap);
  mapRef.current = progressMap;

  useEffect(() => {
    storageService.saveAll(progressMap);
  }, [progressMap]);

  const current = (caseId: string) => mapRef.current[caseId] ?? createInitialProgress(caseId);

  const getProgress = useCallback(
    (caseId: string): StudentCaseProgress => progressMap[caseId] ?? createInitialProgress(caseId),
    [progressMap],
  );

  const updateCase = useCallback(
    (caseId: string, updater: (prev: StudentCaseProgress) => StudentCaseProgress) => {
      setProgressMap((prevMap) => {
        const cur = prevMap[caseId] ?? createInitialProgress(caseId);
        const updated = updater(cur);
        const nextMap = {
          ...prevMap,
          [caseId]: { ...updated, lastUpdatedAt: new Date().toISOString() },
        };
        mapRef.current = nextMap;
        return nextMap;
      });
    },
    [],
  );

  const startCase = useCallback(
    (caseId: string) => updateCase(caseId, (prev) => ({ ...prev, status: touch(prev) })),
    [updateCase],
  );

  const markOpeningSeen = useCallback(
    (caseId: string) => updateCase(caseId, (prev) => ({ ...prev, openingSeen: true, status: touch(prev) })),
    [updateCase],
  );

  const markDocRead = useCallback(
    (caseId: string, docId: string) => {
      if (current(caseId).readDocIds.includes(docId)) return;
      updateCase(caseId, (prev) =>
        prev.readDocIds.includes(docId)
          ? prev
          : { ...prev, status: touch(prev), readDocIds: [...prev.readDocIds, docId] },
      );
    },
    [updateCase],
  );

  const addClue = useCallback(
    (caseId: string, payload: Omit<CollectedClue, 'id' | 'caseId' | 'createdAt'>): boolean => {
      const exists = current(caseId).collectedClues.some(
        (c) => c.docId === payload.docId && c.text.trim() === payload.text.trim(),
      );
      if (exists) return false;
      const newClue: CollectedClue = {
        ...payload,
        id: uid('clue'),
        caseId,
        createdAt: new Date().toISOString(),
      };
      updateCase(caseId, (prev) => ({
        ...prev,
        status: touch(prev),
        collectedClues: [newClue, ...prev.collectedClues],
      }));
      return true;
    },
    [updateCase],
  );

  const updateClue = useCallback(
    (caseId: string, clueId: string, patch: Partial<Pick<CollectedClue, 'category' | 'memo'>>) => {
      updateCase(caseId, (prev) => ({
        ...prev,
        collectedClues: prev.collectedClues.map((c) => (c.id === clueId ? { ...c, ...patch } : c)),
      }));
    },
    [updateCase],
  );

  const removeClue = useCallback(
    (caseId: string, clueId: string) => {
      updateCase(caseId, (prev) => ({
        ...prev,
        collectedClues: prev.collectedClues.filter((c) => c.id !== clueId),
        contradictionLinks: prev.contradictionLinks.filter(
          (l) => l.clueAId !== clueId && l.clueBId !== clueId,
        ),
      }));
    },
    [updateCase],
  );

  /** 연결을 저장하고, 사건의 핵심 연결인지 판정해 돌려줍니다. */
  const addContradiction = useCallback(
    (caseId: string, clueAId: string, clueBId: string, reason: string): LinkOutcome => {
      const prog = current(caseId);
      const caseData = getCaseById(caseId);
      const a = prog.collectedClues.find((c) => c.id === clueAId);
      const b = prog.collectedClues.find((c) => c.id === clueBId);
      const keyLink = caseData ? findKeyLink(caseData, a?.snippetId, b?.snippetId) : undefined;
      const isNewDiscovery = Boolean(keyLink && !prog.foundLinkIds.includes(keyLink.id));
      const link: ContradictionLink = {
        id: uid('link'),
        clueAId,
        clueBId,
        reason,
        createdAt: new Date().toISOString(),
      };
      updateCase(caseId, (prev) => ({
        ...prev,
        contradictionLinks: [link, ...prev.contradictionLinks],
        foundLinkIds:
          keyLink && !prev.foundLinkIds.includes(keyLink.id)
            ? [...prev.foundLinkIds, keyLink.id]
            : prev.foundLinkIds,
      }));
      return { keyLink, isNewDiscovery };
    },
    [updateCase],
  );

  const removeContradiction = useCallback(
    (caseId: string, linkId: string) => {
      updateCase(caseId, (prev) => ({
        ...prev,
        contradictionLinks: prev.contradictionLinks.filter((l) => l.id !== linkId),
      }));
    },
    [updateCase],
  );

  const updateSuspectNote = useCallback(
    (caseId: string, suspectId: string, level: SuspicionLevel, memo: string) => {
      updateCase(caseId, (prev) => ({
        ...prev,
        status: touch(prev),
        suspectNotes: { ...prev.suspectNotes, [suspectId]: { suspectId, level, memo } },
      }));
    },
    [updateCase],
  );

  const addNote = useCallback(
    (caseId: string, category: ClueCategory, content: string) => {
      updateCase(caseId, (prev) => {
        const note: DetectiveNoteItem = {
          id: uid('note'),
          category,
          content,
          createdAt: new Date().toISOString(),
        };
        return { ...prev, status: touch(prev), notes: [note, ...prev.notes] };
      });
    },
    [updateCase],
  );

  const removeNote = useCallback(
    (caseId: string, noteId: string) => {
      updateCase(caseId, (prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== noteId) }));
    },
    [updateCase],
  );

  const updateReport = useCallback(
    (caseId: string, patch: Partial<ReportDraft>) => {
      updateCase(caseId, (prev) => ({
        ...prev,
        status: touch(prev),
        report: { ...prev.report, ...patch },
      }));
    },
    [updateCase],
  );

  const unlockNextHint = useCallback(
    (caseId: string) => {
      updateCase(caseId, (prev) => ({
        ...prev,
        status: touch(prev),
        unlockedHintStep: Math.min(3, prev.unlockedHintStep + 1) as 0 | 1 | 2 | 3,
      }));
    },
    [updateCase],
  );

  /**
   * 판정 제출 — 정답이면 해결, 첫 오답이면 힌트 1단계를 더 열고 재수사 기회를 줍니다.
   * 두 번째 오답이면 사건을 종결하고 해설을 공개합니다.
   */
  const submitVerdict = useCallback(
    (caseId: string, verdict: Omit<VerdictSubmission, 'submittedAt'>): VerdictOutcome => {
      const prog = current(caseId);
      const caseData = getCaseById(caseId);
      const correct = verdict.selectedOptionId === caseData?.solution.correctOptionId;
      const attemptNo = prog.verdictAttempts.length;
      const final = correct || attemptNo >= 1;
      const result: VerdictResult | undefined = correct
        ? attemptNo === 0
          ? 'correct_first'
          : 'correct_retry'
        : final
          ? 'wrong'
          : undefined;
      const nextHint = final
        ? prog.unlockedHintStep
        : (Math.min(3, prog.unlockedHintStep + 1) as 0 | 1 | 2 | 3);
      const now = new Date().toISOString();
      updateCase(caseId, (prev) => ({
        ...prev,
        status: final ? 'solved' : touch(prev),
        verdict: { ...verdict, submittedAt: now },
        verdictAttempts: [...prev.verdictAttempts, { optionId: verdict.selectedOptionId, correct, at: now }],
        verdictResult: result,
        unlockedHintStep: nextHint,
      }));
      return { correct, final, result, unlockedHintStep: nextHint };
    },
    [updateCase],
  );

  const resetCase = useCallback((caseId: string) => {
    storageService.clearCase(caseId);
    setProgressMap((prev) => {
      const next = { ...prev };
      delete next[caseId];
      // 다시 수사할 때는 오프닝을 건너뜀
      next[caseId] = { ...createInitialProgress(caseId), openingSeen: true };
      mapRef.current = next;
      return next;
    });
  }, []);

  return {
    progressMap,
    getProgress,
    startCase,
    markOpeningSeen,
    markDocRead,
    addClue,
    updateClue,
    removeClue,
    addContradiction,
    removeContradiction,
    updateSuspectNote,
    addNote,
    removeNote,
    updateReport,
    unlockNextHint,
    submitVerdict,
    resetCase,
  };
}

export type Investigation = ReturnType<typeof useInvestigation>;
