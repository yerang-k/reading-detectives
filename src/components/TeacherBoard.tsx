import { useMemo, useState } from 'react';
import { ArrowLeft, BarChart3, ClipboardPaste, Eye, EyeOff, Info, Trash2, Users } from 'lucide-react';
import { CASES } from '../data/cases';
import { decodeLine, type DecodedResult } from '../lib/resultCode';

const STORE = 'reading_detectives_teacher_board_v1';

const SAMPLE = [
  '1모둠 밤부엉이 RD1-B-L3-H0',
  '1모둠 은여우 RD1-AB-L1-H2',
  '2모둠 회색매 RD1-B-L2-H1',
  '2모둠 들고양이 RD1-CB-L1-H3',
  '3모둠 청설모 RD1-A-L0-H1',
  '3모둠 너구리 RD1-AC-L0-H2',
  '4모둠 흰올빼미 RD1-B-L2-H0',
  '4모둠 검은고래 RD1-D-L1-H0',
].join('\n');

interface TeacherBoardProps {
  onBack: () => void;
}

/**
 * 교사용 판정 집계판 — 학생이 해설 화면에서 복사한 판정 코드를 붙여 넣으면
 * 사건별 판정 분포를 보여 줍니다. 서버 없이 이 브라우저에서만 계산합니다.
 */
export function TeacherBoard({ onBack }: TeacherBoardProps) {
  const [input, setInput] = useState(() => {
    try {
      return window.localStorage.getItem(STORE) ?? '';
    } catch {
      return '';
    }
  });
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [showFirst, setShowFirst] = useState(false);

  const update = (v: string) => {
    setInput(v);
    try {
      window.localStorage.setItem(STORE, v);
    } catch {
      // ignore
    }
  };

  const { rows, invalid } = useMemo(() => {
    const lines = input.split('\n').map((l) => l.trim()).filter(Boolean);
    const rows: DecodedResult[] = [];
    let invalid = 0;
    const seen = new Set<string>();
    for (const l of lines) {
      const d = decodeLine(l);
      if (!d) {
        invalid++;
        continue;
      }
      const key = `${d.label}|${d.raw}`;
      if (seen.has(key)) continue;
      seen.add(key);
      rows.push(d);
    }
    return { rows, invalid };
  }, [input]);

  return (
    <div className="min-h-screen bg-[#0B111E] text-[#E6E1D6]">
      <header className="border-b border-[#C8A253]/25 bg-[#0D1424]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-lg border border-[#29354F] bg-[#141D31] px-3.5 py-2 text-xs font-medium text-[#D6CEBE] hover:border-[#C8A253]/50"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> 탐정 사무실
          </button>
          <div className="text-right">
            <p className="font-mono-code text-[11px] tracking-[0.25em] text-[#C8A253]">TEACHER CONSOLE</p>
            <h1 className="font-serif-kr text-lg font-bold text-[#FAF5EA]">교사용 판정 집계판</h1>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:px-8">
        <section className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-[#26324A] bg-[#131B2E] p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#F5EFE2]">
              <ClipboardPaste className="h-4 w-4 text-[#DFB968]" /> 판정 코드 붙여 넣기
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#94A0B8]">
              한 줄에 한 명씩. 코드 앞뒤에 모둠명·코드명을 함께 적어도 됩니다.
            </p>
            <textarea
              value={input}
              onChange={(e) => update(e.target.value)}
              rows={12}
              placeholder={'예)\n1모둠 밤부엉이 RD1-B-L3-H0\n2모둠 RD1-AB-L1-H2'}
              className="mt-3 w-full rounded-xl border border-[#2A3752] bg-[#0D1424] p-3 font-mono-code text-xs leading-relaxed text-[#F2ECE1] placeholder:text-[#5B677E] focus:border-[#C8A253] focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8D99B2]">
              <span>
                인식 {rows.length}건{invalid > 0 && <span className="text-amber-300"> · 인식 실패 {invalid}줄</span>}
              </span>
              <div className="flex gap-1.5">
                <button type="button" onClick={() => update(SAMPLE)} className="rounded-md border border-[#2A3752] px-2.5 py-1 font-semibold text-[#C9C1AF] hover:border-[#C8A253]">
                  예시 데이터
                </button>
                <button type="button" onClick={() => update('')} className="inline-flex items-center gap-1 rounded-md border border-[#2A3752] px-2.5 py-1 font-semibold text-[#C9C1AF] hover:border-rose-400">
                  <Trash2 className="h-3 w-3" /> 비우기
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#26324A] bg-[#131B2E] p-5 text-xs leading-relaxed text-[#B2BCCF]">
            <p className="flex items-center gap-1.5 font-bold text-[#DFB968]">
              <Info className="h-3.5 w-3.5" /> 사용 방법
            </p>
            <ol className="mt-2 list-decimal space-y-1 pl-4">
              <li>학생이 최종 판정을 마치면 [사건 해설] 화면에 <strong>판정 코드</strong>가 나타납니다.</li>
              <li>학생은 코드를 복사해 패들렛·구글 설문·학급 채팅 등에 제출합니다. <strong>[수사 보고서 복사]</strong> 텍스트도 함께 내도록 하면 서술형 근거까지 한 번에 확인할 수 있습니다.</li>
              <li>모은 코드를 이 칸에 한꺼번에 붙여 넣으면 사건별 판정 분포가 그려집니다.</li>
              <li>정답을 가린 채 분포를 띄워 "왜 그렇게 판단했나?" 토론을 연 뒤, 정답을 공개하세요.</li>
            </ol>
            <p className="mt-3 rounded-lg border border-[#24314C] bg-[#0E1525] p-2.5 text-[11px] text-[#8D99B2]">
              코드에는 판정 선택·핵심 연결 수·힌트 단계만 담기며 학생 개인정보는 들어가지 않습니다. 실명 대신 모둠명·코드명을 쓰도록 안내해 주세요.
            </p>
          </div>
        </section>

        <section className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-serif-kr text-lg font-bold text-[#FAF5EA]">
              <BarChart3 className="h-5 w-5 text-[#DFB968]" /> 사건별 판정 분포
            </h2>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setShowFirst((v) => !v)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${showFirst ? 'border-[#C8A253] bg-[#C8A253]/15 text-[#DFB968]' : 'border-[#2A3752] text-[#9AA6BE]'}`}
              >
                {showFirst ? '1차 판정 보는 중' : '최종 판정 보는 중'}
              </button>
              <button
                type="button"
                onClick={() => setRevealAnswer((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${revealAnswer ? 'border-emerald-400 bg-emerald-500/15 text-emerald-300' : 'border-[#2A3752] text-[#9AA6BE]'}`}
              >
                {revealAnswer ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                {revealAnswer ? '정답 공개됨' : '정답 가림'}
              </button>
            </div>
          </div>

          {rows.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#2C3A57] bg-[#0E1525] p-10 text-center text-sm text-[#8D99B2]">
              <Users className="mx-auto h-8 w-8 text-[#5C6A85]" />
              <p className="mt-3">왼쪽에 판정 코드를 붙여 넣으면 여기에 분포가 나타납니다.</p>
            </div>
          )}

          {CASES.map((c, idx) => {
            const list = rows.filter((r) => r.caseIndex === idx);
            if (list.length === 0) return null;
            const pick = (r: DecodedResult) => (showFirst ? r.attemptOptionIds[0] : r.attemptOptionIds[r.attemptOptionIds.length - 1]);
            const correctId = c.solution.correctOptionId;
            const solvedN = list.filter((r) => r.attemptOptionIds[r.attemptOptionIds.length - 1] === correctId).length;
            const firstN = list.filter((r) => r.attemptOptionIds[0] === correctId).length;
            const avgLinks = list.reduce((s, r) => s + r.links, 0) / list.length;
            const avgHints = list.reduce((s, r) => s + r.hints, 0) / list.length;
            const max = Math.max(1, ...c.verdictOptions.map((o) => list.filter((r) => pick(r) === o.id).length));
            return (
              <div key={c.id} className="rounded-2xl border border-[#26324A] bg-[#131B2E] p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-serif-kr text-base font-bold text-[#FAF5EA]">
                    <span className="font-mono-code mr-2 text-xs text-[#DFB968]">{c.caseNumber}</span>
                    {c.title}
                  </p>
                  <span className="text-xs text-[#94A0B8]">{list.length}명 제출</span>
                </div>
                <div className="mt-4 space-y-2.5">
                  {c.verdictOptions.map((o) => {
                    const n = list.filter((r) => pick(r) === o.id).length;
                    const isAns = revealAnswer && o.id === correctId;
                    return (
                      <div key={o.id}>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className={`font-semibold ${isAns ? 'text-emerald-300' : 'text-[#E4DCCB]'}`}>
                            {isAns && '✔ '}
                            {o.label}
                          </span>
                          <span className="font-mono-code text-[#9AA6BE]">
                            {n}명 · {Math.round((n / list.length) * 100)}%
                          </span>
                        </div>
                        <div className="mt-1 h-3 overflow-hidden rounded-full bg-[#0E1525]">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ${isAns ? 'bg-emerald-400' : 'bg-[#C8A253]'}`}
                            style={{ width: `${(n / max) * 100}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
                  {[
                    { k: '최종 해결률', v: revealAnswer ? `${Math.round((solvedN / list.length) * 100)}%` : '••' },
                    { k: '첫 판정 적중', v: revealAnswer ? `${Math.round((firstN / list.length) * 100)}%` : '••' },
                    { k: '평균 핵심 연결', v: `${avgLinks.toFixed(1)} / ${c.keyLinks.length}` },
                    { k: '평균 힌트 단계', v: avgHints.toFixed(1) },
                  ].map((s) => (
                    <div key={s.k} className="rounded-lg border border-[#222D45] bg-[#0E1525] px-2 py-2">
                      <p className="text-[10px] text-[#8D99B2]">{s.k}</p>
                      <p className="font-mono-code text-sm font-bold text-[#F5E6C4]">{s.v}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}
