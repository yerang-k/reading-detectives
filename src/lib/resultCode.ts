import type { CaseData, StudentCaseProgress } from '../types/case';
import { CASES } from '../data/cases';

/**
 * 학급 집계용 판정 코드
 * 형식: RD{사건번호}-{판정 선택지 알파벳(1차[2차])}-L{핵심 연결 수}-H{열어 본 힌트 단계}
 * 예) RD1-AB-L2-H1 → 1번 사건, 1차 A 선택 → 2차 B 선택, 핵심 연결 2개, 힌트 1단계
 * 개인정보 없이 판정 결과만 담습니다.
 */
const LETTERS = 'ABCDEFGH';

export function encodeResult(caseData: CaseData, progress: StudentCaseProgress): string | null {
  if (progress.status !== 'solved' || progress.verdictAttempts.length === 0) return null;
  const caseNo = CASES.findIndex((c) => c.id === caseData.id) + 1;
  const letters = progress.verdictAttempts
    .map((a) => LETTERS[caseData.verdictOptions.findIndex((o) => o.id === a.optionId)] ?? 'X')
    .join('');
  return `RD${caseNo}-${letters}-L${progress.foundLinkIds.length}-H${progress.unlockedHintStep}`;
}

export interface DecodedResult {
  label: string;
  caseIndex: number;
  attemptOptionIds: string[];
  links: number;
  hints: number;
  raw: string;
}

const RE = /RD(\d+)-([A-H]{1,2})-L(\d+)-H(\d)/i;

export function decodeLine(line: string): DecodedResult | null {
  const m = line.match(RE);
  if (!m) return null;
  const caseIndex = Number(m[1]) - 1;
  const c = CASES[caseIndex];
  if (!c) return null;
  const attemptOptionIds = m[2]
    .toUpperCase()
    .split('')
    .map((ch) => c.verdictOptions[LETTERS.indexOf(ch)]?.id)
    .filter((x): x is string => Boolean(x));
  if (attemptOptionIds.length === 0) return null;
  const label = line.replace(m[0], '').replace(/[|,:\t]/g, ' ').trim();
  return {
    label,
    caseIndex,
    attemptOptionIds,
    links: Number(m[3]),
    hints: Number(m[4]),
    raw: m[0].toUpperCase(),
  };
}
