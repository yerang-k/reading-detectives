import type { StudentCaseProgress } from '../types/case';
import { getCaseById } from '../data/cases';

const STORAGE_KEY = 'reading_detectives_progress_v1';

/**
 * 추후 교사용 관리자 및 원격 DB(Supabase / Firebase 등) 연동을 위해
 * 스토리지 어댑터 인터페이스로 분리한 저장소 계층입니다.
 */
export interface StorageAdapter {
  loadAll(): Record<string, StudentCaseProgress>;
  saveAll(data: Record<string, StudentCaseProgress>): void;
  clearCase(caseId: string): void;
  clearAll(): void;
}

class LocalStorageAdapter implements StorageAdapter {
  loadAll(): Record<string, StudentCaseProgress> {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (typeof parsed !== 'object' || parsed === null) return {};
      const out: Record<string, StudentCaseProgress> = {};
      for (const [id, value] of Object.entries(parsed)) {
        out[id] = normalizeProgress(id, value as Partial<StudentCaseProgress>);
      }
      return out;
    } catch {
      return {};
    }
  }

  saveAll(data: Record<string, StudentCaseProgress>): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota errors gracefully
    }
  }

  clearCase(caseId: string): void {
    const all = this.loadAll();
    delete all[caseId];
    this.saveAll(all);
  }

  clearAll(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
}

export const storageService: StorageAdapter = new LocalStorageAdapter();

export function createInitialProgress(caseId: string): StudentCaseProgress {
  return {
    caseId,
    status: 'not_started',
    readDocIds: [],
    unlockedHintStep: 0,
    collectedClues: [],
    contradictionLinks: [],
    suspectNotes: {},
    notes: [],
    report: {
      keyFacts: ['', '', ''],
      primaryHypothesis: '',
      otherPossibilitiesCheck: '',
      reflectionMisjudgment: '',
      reflectionKeyClue: '',
      reflectionStrategy: '',
    },
    verdictAttempts: [],
    foundLinkIds: [],
    openingSeen: false,
    lastUpdatedAt: new Date().toISOString(),
  };
}

/** 이전 버전에서 저장된 진행 기록에 새 필드를 채워 넣습니다. */
export function normalizeProgress(
  caseId: string,
  raw: Partial<StudentCaseProgress>,
): StudentCaseProgress {
  const base = createInitialProgress(caseId);
  const merged: StudentCaseProgress = {
    ...base,
    ...raw,
    report: { ...base.report, ...(raw.report ?? {}) },
    verdictAttempts: raw.verdictAttempts ?? [],
    foundLinkIds: raw.foundLinkIds ?? [],
    openingSeen: raw.openingSeen ?? Boolean(raw.status && raw.status !== 'not_started'),
  };
  // 구버전에서 이미 제출된 사건은 1차 판정으로 간주
  if (merged.status === 'solved' && merged.verdict && merged.verdictAttempts.length === 0) {
    const correct = merged.verdict.selectedOptionId === getCaseById(caseId)?.solution.correctOptionId;
    merged.verdictAttempts = [{ optionId: merged.verdict.selectedOptionId, correct, at: merged.lastUpdatedAt }];
    merged.verdictResult = correct ? 'correct_first' : 'wrong';
  }
  return merged;
}
