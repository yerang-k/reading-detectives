import type { CaseData } from '../types/case';

/** case-01 → case01 (만화 파일 이름에 씁니다) */
export const caseKey = (c: CaseData) => c.id.replace('-', '');
