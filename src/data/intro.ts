import case01a from '../assets/intro/case01_a.webp';
import case01b from '../assets/intro/case01_b.webp';
import case02a from '../assets/intro/case02_a.webp';
import case02b from '../assets/intro/case02_b.webp';
import case03a from '../assets/intro/case03_a.webp';
import case04a from '../assets/intro/case04_a.webp';

/**
 * 사건별 오프닝 영상 구성표.
 * 그림 컷은 선생님이 만든 해설 만화에서 '정답이 드러나지 않는 첫 장면'만 잘라 썼습니다.
 * captions의 숫자는 사건 데이터 openingLines의 몇 번째 줄을 자막으로 쓸지 뜻합니다.
 */
export type IntroSceneName = 'clock' | 'board' | 'book' | 'stat';

/** 켄 번스(천천히 확대·이동) 효과의 시작·끝 상태: 확대 배율과 이동(%) */
export interface Framing {
  s: number;
  x: number;
  y: number;
}

export type IntroShot =
  | { kind: 'title'; dur: number }
  | { kind: 'image'; src: string; from: Framing; to: Framing; captions: number[]; dur: number }
  | { kind: 'scene'; scene: IntroSceneName; captions: number[]; dur: number }
  | { kind: 'suspects'; header: number | null; dur: number }
  | { kind: 'question'; dur: number };

const TITLE = { kind: 'title', dur: 3.6 } as const;
const QUESTION = { kind: 'question', dur: 4.2 } as const;

export const INTRO_SHOTS: Record<string, IntroShot[]> = {
  'case-01': [
    TITLE,
    { kind: 'image', src: case01a, from: { s: 1.05, x: 0, y: 0 }, to: { s: 1.32, x: -6, y: 4 }, captions: [0], dur: 5.5 },
    { kind: 'scene', scene: 'clock', captions: [1, 2], dur: 8.5 },
    { kind: 'image', src: case01b, from: { s: 1.3, x: 9, y: 2 }, to: { s: 1.08, x: 0, y: 0 }, captions: [3], dur: 7 },
    { kind: 'suspects', header: null, dur: 0 },
    QUESTION,
  ],
  'case-02': [
    TITLE,
    { kind: 'image', src: case02a, from: { s: 1.05, x: 0, y: 0 }, to: { s: 1.3, x: 2, y: -5 }, captions: [0], dur: 5.5 },
    { kind: 'scene', scene: 'board', captions: [1], dur: 7.5 },
    { kind: 'image', src: case02b, from: { s: 1.35, x: 8, y: 4 }, to: { s: 1.1, x: 0, y: 0 }, captions: [2], dur: 6.5 },
    { kind: 'suspects', header: 3, dur: 0 },
    QUESTION,
  ],
  'case-03': [
    TITLE,
    { kind: 'scene', scene: 'book', captions: [0, 1], dur: 10 },
    { kind: 'image', src: case03a, from: { s: 1.05, x: 0, y: 0 }, to: { s: 1.35, x: -9, y: -2 }, captions: [2], dur: 6.5 },
    { kind: 'suspects', header: 3, dur: 0 },
    QUESTION,
  ],
  'case-04': [
    TITLE,
    { kind: 'image', src: case04a, from: { s: 1.05, x: 0, y: 0 }, to: { s: 1.45, x: 14, y: 8 }, captions: [0], dur: 5 },
    { kind: 'scene', scene: 'stat', captions: [1], dur: 6.5 },
    { kind: 'image', src: case04a, from: { s: 1.45, x: -12, y: -10 }, to: { s: 1.2, x: -6, y: -6 }, captions: [2], dur: 5.5 },
    { kind: 'suspects', header: 3, dur: 0 },
    QUESTION,
  ],
};

/** 용의자 컷 길이: 인물 수에 따라 늘어납니다 */
export function suspectsDur(count: number): number {
  return 1.4 + count * 0.85 + 1.8;
}
