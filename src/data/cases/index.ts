import type { CaseData } from '../../types/case';
import { case01 } from './case01';
import { case02 } from './case02';
import { case03 } from './case03';
import { case04 } from './case04';

/**
 * 사건 데이터 레지스트리
 * 새로운 사건을 추가할 때는 새 파일(예: case05.ts)을 작성하고
 * 이 배열에 등록하기만 하면 전체 UI와 저장소에 자동 반영됩니다.
 */
export const CASES: CaseData[] = [case01, case02, case03, case04];

export function getCaseById(caseId: string): CaseData | undefined {
  return CASES.find((c) => c.id === caseId);
}
