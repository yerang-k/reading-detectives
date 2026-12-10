export interface ClassRule {
  number: string;
  title: string;
  description: string;
}

export const DETECTIVE_RULES: ClassRule[] = [
  {
    number: '01',
    title: '사건 파일에 제시된 자료는 모두 읽는다.',
    description: '일부 진술이나 표만 보고 성급히 판단하지 말고, 모든 문서와 각주까지 꼼꼼히 확인합니다.',
  },
  {
    number: '02',
    title: '사실과 추측을 구분한다.',
    description: '기록으로 확인되는 객관적 사실과, 나의 해석·추측을 명확히 나누어 정리합니다.',
  },
  {
    number: '03',
    title: '누군가를 의심할 때는 반드시 근거를 제시한다.',
    description: '단순한 인상이나 느낌이 아니라, 자료 번호와 구체적 문장을 근거로 들어야 합니다.',
  },
  {
    number: '04',
    title: '하나의 단서만으로 결론을 내리지 않는다.',
    description: '시간 기록, 진술서, 메신저, 규칙 등 서로 다른 자료를 교차 검증합니다.',
  },
  {
    number: '05',
    title: '정답을 맞히는 것보다 근거를 정확히 읽어 내는 것이 중요하다.',
    description: '증거가 부족할 때는 판단을 유보하는 것도 훌륭한 탐정의 태도입니다.',
  },
];

export interface SessionPhase {
  step: string;
  title: string;
  minutes: string;
  description: string;
}

export const SESSION_TIMELINE: SessionPhase[] = [
  { step: '01', title: '사건 브리핑', minutes: '5분', description: '사건 상황과 미션 확인' },
  { step: '02', title: '자료 열람', minutes: '15분', description: '사건 파일 정독 및 단서 수집' },
  { step: '03', title: '단서 분석', minutes: '15분', description: '자료 대조·모순 연결·추리 정리' },
  { step: '04', title: '최종 판정', minutes: '10분', description: '결론과 근거 작성 및 제출' },
  { step: '05', title: '사건 해설', minutes: '5분', description: '진실 확인 및 읽기 전략 성찰' },
];
