import type { StudentCaseProgress } from '../types/case';
import { CASES } from '../data/cases';
import { countCitedDocs } from './caseLogic';

export type BadgeIcon =
  | 'trophy'
  | 'eye'
  | 'flame'
  | 'brain'
  | 'scale'
  | 'link'
  | 'unlock'
  | 'book'
  | 'pen'
  | 'mirror'
  | 'crown';

export interface BadgeDef {
  id: string;
  icon: BadgeIcon;
  title: string;
  description: string;
}

export const BADGES: BadgeDef[] = [
  { id: 'first_solve', icon: 'trophy', title: '첫 사건 해결', description: '사건 하나를 정답으로 해결했다.' },
  { id: 'sharp_eye', icon: 'eye', title: '단번에 간파', description: '재수사 없이 첫 판정에서 진실을 맞혔다.' },
  { id: 'persistence', icon: 'flame', title: '끈기의 탐정', description: '빗나간 판정 뒤, 재수사 끝에 진실에 도달했다.' },
  { id: 'no_hint', icon: 'brain', title: '힌트 없는 추리', description: '힌트를 하나도 열지 않고 사건을 해결했다.' },
  { id: 'brave_hold', icon: 'scale', title: '판단 유보의 용기', description: '증거가 부족한 사건에서 섣불리 단정하지 않았다.' },
  { id: 'link_hunter', icon: 'link', title: '모순 사냥꾼', description: '한 사건의 핵심 연결을 모두 찾아냈다.' },
  { id: 'hidden_file', icon: 'unlock', title: '숨은 자료 발굴', description: '핵심 연결을 찾아 잠긴 추가 수사 자료를 열었다.' },
  { id: 'thorough', icon: 'book', title: '꼼꼼한 독서가', description: '한 사건의 기본 자료와 직접 열어 낸 숨은 자료를 모두 끝까지 읽었다.' },
  { id: 'evidence_writer', icon: 'pen', title: '근거 서술가', description: '최종 판정 근거에 서로 다른 자료를 3개 이상 인용했다.' },
  { id: 'reflective', icon: 'mirror', title: '성찰하는 탐정', description: '탐정의 성찰 세 문항을 모두 작성했다.' },
  { id: 'master', icon: 'crown', title: '명탐정', description: '모든 사건을 정답으로 해결했다.' },
];

const isCorrect = (p?: StudentCaseProgress) =>
  p?.verdictResult === 'correct_first' || p?.verdictResult === 'correct_retry';

export function computeEarnedBadges(progressMap: Record<string, StudentCaseProgress>): string[] {
  const list = CASES.map((c) => ({ c, p: progressMap[c.id] }));
  const earned = new Set<string>();
  for (const { c, p } of list) {
    if (!p) continue;
    if (isCorrect(p)) earned.add('first_solve');
    if (p.verdictResult === 'correct_first') earned.add('sharp_eye');
    if (p.verdictResult === 'correct_retry') earned.add('persistence');
    if (isCorrect(p) && p.unlockedHintStep === 0) earned.add('no_hint');
    if (isCorrect(p) && c.solution.correctOptionId === 'unknown') earned.add('brave_hold');
    if (c.keyLinks.length > 0 && c.keyLinks.every((k) => p.foundLinkIds.includes(k.id))) earned.add('link_hunter');
    if (c.keyLinks.some((k) => k.unlocksDocId && p.foundLinkIds.includes(k.id))) earned.add('hidden_file');
    // 기본 자료 전체 + 핵심 연결로 직접 열어 낸 숨은 자료 (판정 후 자동 공개된 자료는 제외)
    const mustRead = c.documents.filter((d) => !d.lockedBy || p.foundLinkIds.includes(d.lockedBy));
    if (mustRead.every((d) => p.readDocIds.includes(d.id))) earned.add('thorough');
    if (p.status === 'solved' && p.verdict && countCitedDocs(p.verdict.evidenceRefs) >= 3) earned.add('evidence_writer');
    const r = p.report;
    if ([r.reflectionMisjudgment, r.reflectionKeyClue, r.reflectionStrategy].every((t) => t.trim().length >= 10))
      earned.add('reflective');
  }
  if (list.every(({ p }) => isCorrect(p))) earned.add('master');
  return BADGES.filter((b) => earned.has(b.id)).map((b) => b.id);
}

export const RANKS = [
  { min: 0, title: '견습 탐정' },
  { min: 2, title: '정식 탐정' },
  { min: 4, title: '베테랑 탐정' },
  { min: 7, title: '수석 탐정' },
  { min: 11, title: '전설의 명탐정' },
];

export function computeRank(count: number) {
  let idx = 0;
  RANKS.forEach((r, i) => {
    if (count >= r.min) idx = i;
  });
  const next = RANKS[idx + 1];
  return {
    title: RANKS[idx].title,
    level: idx + 1,
    nextTitle: next?.title,
    toNext: next ? next.min - count : 0,
    ratio: next ? (count - RANKS[idx].min) / (next.min - RANKS[idx].min) : 1,
  };
}

export function countSolved(progressMap: Record<string, StudentCaseProgress>): number {
  return CASES.filter((c) => isCorrect(progressMap[c.id])).length;
}
