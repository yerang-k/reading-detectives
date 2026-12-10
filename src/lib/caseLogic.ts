import type { CaseData, EvidenceDocument, KeyLink, StudentCaseProgress } from '../types/case';

/** 잠긴 추가 수사 자료가 공개되었는지 판단합니다. */
export function isDocUnlocked(doc: EvidenceDocument, progress: StudentCaseProgress): boolean {
  if (!doc.lockedBy) return true;
  if (progress.status === 'solved') return true;
  if (progress.unlockedHintStep >= 3) return true;
  // 첫 판정이 빗나가면 재수사를 위해 잠긴 자료를 모두 공개
  if (progress.verdictAttempts.length >= 1) return true;
  return progress.foundLinkIds.includes(doc.lockedBy);
}

export function getVisibleDocs(caseData: CaseData, progress: StudentCaseProgress): EvidenceDocument[] {
  return caseData.documents.filter((d) => isDocUnlocked(d, progress));
}

/** 두 단서(snippet/row/message id)가 사건의 핵심 연결에 해당하는지 찾습니다. */
export function findKeyLink(
  caseData: CaseData,
  snippetA?: string,
  snippetB?: string,
): KeyLink | undefined {
  if (!snippetA || !snippetB || snippetA === snippetB) return undefined;
  return caseData.keyLinks.find(
    (k) =>
      (k.sideA.includes(snippetA) && k.sideB.includes(snippetB)) ||
      (k.sideA.includes(snippetB) && k.sideB.includes(snippetA)),
  );
}

export const KEY_LINK_HEADLINE: Record<KeyLink['kind'], string> = {
  모순: '모순 발견!',
  연결: '핵심 연결 발견!',
  한계: '자료의 한계 발견!',
};

/**
 * 학생이 근거에 인용한 서로 다른 자료 수.
 * 인식 예: EVD-01-03, EVD-01-3, 자료 3, 자료3, 3번 자료, 자료 1·2·3, 1번, 2번, 3번 자료
 */
export function countCitedDocs(text: string): number {
  const set = new Set<string>();
  const add = (n: string) => set.add(String(Number(n)));
  for (const m of text.matchAll(/EVD-\d{1,2}-(\d{1,2})/gi)) add(m[1]);
  // "자료 1, 2, 3" / "자료 1·2·3" / "자료1과 2"
  for (const m of text.matchAll(/자료\s*((?:\d{1,2}\s*(?:번)?\s*(?:[,·、/]|과|와|및|그리고)?\s*)+)/g))
    for (const n of m[1].matchAll(/\d{1,2}/g)) add(n[0]);
  // "1번, 2번, 3번 자료" / "3번 자료"
  for (const m of text.matchAll(/((?:\d{1,2}\s*번\s*(?:[,·、/]|과|와|및)?\s*)+)자료/g))
    for (const n of m[1].matchAll(/\d{1,2}/g)) add(n[0]);
  return set.size;
}

const norm = (t: string) => t.replace(/[\s"“”'‘’.,·!?()[\]:]/g, '');

/**
 * 학생이 직접 적은 단서가 문서 속 문장(진술·표 행·메시지)과 겹치면 그 문장 id를 찾아 줍니다.
 * 6글자 이상 겹칠 때만 연결합니다.
 */
export function matchSnippetId(doc: EvidenceDocument, typed: string): string | undefined {
  const t = norm(typed);
  if (t.length < 6) return undefined;
  const items: { id: string; text: string }[] = [
    ...(doc.snippets ?? []).map((s) => ({ id: s.id, text: s.text })),
    ...(doc.messages ?? []).map((m) => ({ id: m.id, text: m.text })),
    ...(doc.table?.rows ?? []).map((r) => ({ id: r.id, text: r.cells.join(' ') })),
  ];
  let best: { id: string; score: number } | undefined;
  for (const it of items) {
    const s = norm(it.text);
    if (!s) continue;
    if (s.includes(t) || t.includes(s)) {
      const score = Math.min(s.length, t.length);
      if (!best || score > best.score) best = { id: it.id, score };
    }
  }
  return best?.id;
}
