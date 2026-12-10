export type EvidenceType =
  | 'statement'
  | 'log'
  | 'messenger'
  | 'memo'
  | 'post'
  | 'notice'
  | 'report'
  | 'ai_analysis';

export interface SelectableSnippet {
  id: string;
  label?: string;
  speaker?: string;
  timestamp?: string;
  text: string;
  subtext?: string;
}

export interface TableRowItem {
  id: string;
  cells: string[];
  /** Plain text representation when collected as a clue */
  clueText: string;
}

export interface EvidenceDocument {
  id: string;
  evidenceCode: string; // e.g., "EVD-01-01"
  docNumber: number;
  title: string;
  subtitle?: string;
  type: EvidenceType;
  classification: '대외비' | '증거 자료' | '참고 기록' | '기밀 진술' | '디지털 로그';
  sourceMeta: string;
  /** For statement / post / notice / memo / ai_analysis */
  snippets?: SelectableSnippet[];
  /** For tabular logs / schedules / statistics */
  table?: {
    headers: string[];
    rows: TableRowItem[];
  };
  /** For messenger chat UI */
  chatRoomTitle?: string;
  messages?: SelectableSnippet[];
  /** Footnotes or caveats displayed at bottom of the paper */
  footnotes?: string[];
  /** 핵심 연결(KeyLink) id. 지정되면 해당 연결을 찾거나 3단계 힌트를 열어야 공개되는 추가 수사 자료 */
  lockedBy?: string;
}

export type KeyLinkKind = '모순' | '연결' | '한계';

/**
 * 사건의 "핵심 연결" — 학생이 모순 연결 보드에서 두 단서를 이어 붙였을 때
 * 정답 연결인지 판정하는 데 사용합니다. sideA/sideB에는 snippet·row·message id를 넣습니다.
 */
export interface KeyLink {
  id: string;
  kind: KeyLinkKind;
  title: string;
  sideA: string[];
  sideB: string[];
  revealText: string;
  unlocksDocId?: string;
}

export interface Suspect {
  id: string;
  name: string;
  role: string;
  description: string;
  initialTag: string;
}

export interface HintItem {
  step: 1 | 2 | 3;
  title: string;
  content: string;
  focusDocIds?: string[];
}

export interface VerdictOption {
  id: string;
  label: string;
  description: string;
}

export interface FinalQuestion {
  id: string;
  prompt: string;
  placeholder: string;
}

export interface KeyClueExplanation {
  evidenceCode: string;
  docTitle: string;
  excerpt: string;
  significance: string;
}

export interface CaseSolution {
  correctOptionId: string;
  verdictHeadline: string;
  truthSummary: string;
  detailedExplanation: string[];
  keyClues: KeyClueExplanation[];
  easyToMissPoints: string[];
  correctedStatement?: string;
  readingStrategyTitle: string;
  readingStrategyExplanation: string;
  curriculumLinks: string[];
}

export interface CaseData {
  id: string;
  caseNumber: string; // "CASE 01"
  sessionLabel: string; // "1차시"
  title: string;
  subtitle: string;
  readingStrategy: string;
  difficultyLabel: string;
  estimatedMinutes: number;
  location: string;
  incidentDate: string;
  summary: string;
  mission: string;
  suspects: Suspect[];
  documents: EvidenceDocument[];
  hints: HintItem[];
  keyLinks: KeyLink[];
  /** 사건 진입 시 오프닝 연출에서 한 줄씩 타이핑되는 문장 */
  openingLines: string[];
  verdictPrompt: string;
  verdictOptions: VerdictOption[];
  finalQuestions: FinalQuestion[];
  solution: CaseSolution;
}

// ---------- Student Investigation State ----------

export type ClueCategory = 'fact' | 'guess' | 'contradiction' | 'question';

export interface CollectedClue {
  id: string;
  caseId: string;
  docId: string;
  evidenceCode: string;
  docTitle: string;
  snippetId?: string;
  text: string;
  category: ClueCategory;
  memo: string;
  createdAt: string;
}

export interface ContradictionLink {
  id: string;
  clueAId: string;
  clueBId: string;
  reason: string;
  createdAt: string;
}

export type SuspicionLevel = 'none' | 'low' | 'medium' | 'high' | 'hold';

export interface SuspectNote {
  suspectId: string;
  level: SuspicionLevel;
  memo: string;
}

export interface DetectiveNoteItem {
  id: string;
  category: ClueCategory;
  content: string;
  createdAt: string;
}

export interface ReportDraft {
  keyFacts: [string, string, string];
  primaryHypothesis: string;
  otherPossibilitiesCheck: string;
  reflectionMisjudgment: string;
  reflectionKeyClue: string;
  reflectionStrategy: string;
}

export interface VerdictSubmission {
  selectedOptionId: string;
  conclusionText: string;
  evidenceRefs: string;
  questionAnswers: Record<string, string>;
  submittedAt: string;
}

export interface VerdictAttempt {
  optionId: string;
  correct: boolean;
  at: string;
}

/** correct_first: 첫 판정에 해결 · correct_retry: 재수사 끝에 해결 · wrong: 두 번 모두 빗나가 종결 */
export type VerdictResult = 'correct_first' | 'correct_retry' | 'wrong';

export interface StudentCaseProgress {
  caseId: string;
  /** solved = 사건 종료(정답 여부와 무관, verdictResult로 구분) */
  status: 'not_started' | 'in_progress' | 'solved';
  readDocIds: string[];
  unlockedHintStep: 0 | 1 | 2 | 3;
  collectedClues: CollectedClue[];
  contradictionLinks: ContradictionLink[];
  suspectNotes: Record<string, SuspectNote>;
  notes: DetectiveNoteItem[];
  report: ReportDraft;
  verdict?: VerdictSubmission;
  verdictAttempts: VerdictAttempt[];
  verdictResult?: VerdictResult;
  foundLinkIds: string[];
  openingSeen: boolean;
  lastUpdatedAt: string;
}
