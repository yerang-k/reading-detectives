/**
 * 사건 브리핑·오프닝용 장면 그림 (정답이 드러나지 않는 장면만 그립니다)
 */
const SPEED = (cx: number, cy: number) =>
  Array.from({ length: 30 }, (_, i) => {
    const a = (i / 30) * Math.PI * 2;
    const r1 = 78 + (i % 3) * 12;
    return (
      <line
        key={i}
        x1={cx + Math.cos(a) * r1}
        y1={cy + Math.sin(a) * r1 * 0.62}
        x2={cx + Math.cos(a) * 280}
        y2={cy + Math.sin(a) * 170}
        stroke="#141414"
        strokeWidth={i % 2 ? 1 : 2}
        opacity={0.13}
      />
    );
  });

const F = { fontFamily: '"Black Han Sans","Noto Sans KR",sans-serif' };

function Computer() {
  return (
    <>
      <rect x="0" y="150" width="400" height="60" fill="#d9cdb4" />
      <rect x="118" y="34" width="164" height="108" rx="7" fill="#fff" stroke="#141414" strokeWidth="4" />
      <rect x="130" y="46" width="140" height="82" fill="#eaf1ff" />
      <path d="M142 58 h28 l6 7 h36 v32 h-70 z" fill="#ffd23f" stroke="#141414" strokeWidth="2.5" />
      <text x="177" y="87" textAnchor="middle" fontSize="13" style={F}>기획안</text>
      <text x="236" y="76" fontSize="15" fill="#e3342f" style={F}>4→2</text>
      <path d="M232 88 q16 14 30 0" stroke="#e3342f" strokeWidth="3" fill="none" />
      <rect x="186" y="142" width="28" height="12" fill="#141414" />
      <rect x="158" y="154" width="84" height="8" rx="3" fill="#141414" />
      <text x="16" y="40" fontSize="24" style={F}>08:30 ✓</text>
      <text x="290" y="190" fontSize="24" fill="#e3342f" style={F}>09:10 ?!</text>
      <text x="300" y="60" fontSize="15" style={F}>PC-3</text>
    </>
  );
}
function Board() {
  return (
    <>
      <rect x="70" y="26" width="260" height="146" fill="#c99a63" stroke="#141414" strokeWidth="4" />
      <rect x="88" y="44" width="70" height="50" fill="#fff" stroke="#141414" strokeWidth="2" transform="rotate(-4 123 69)" />
      <rect x="250" y="52" width="62" height="44" fill="#ffe8a3" stroke="#141414" strokeWidth="2" transform="rotate(5 281 74)" />
      <rect x="150" y="66" width="110" height="90" fill="#fff" stroke="#141414" strokeWidth="3" />
      <circle cx="205" cy="70" r="6" fill="#e3342f" stroke="#141414" strokeWidth="2" />
      <text x="205" y="100" textAnchor="middle" fontSize="20" style={F}>익명 제보</text>
      <path d="M166 116 h78 M166 128 h64 M166 140 h70" stroke="#141414" strokeWidth="2" />
      <text x="292" y="150" fontSize="44" fill="#e3342f" style={F}>?</text>
      <rect x="20" y="176" width="360" height="24" fill="#d9cdb4" />
    </>
  );
}
function Library() {
  const colors = ['#e3342f', '#3b4a6b', '#ffd23f', '#8fb996', '#141414'];
  return (
    <>
      <rect x="80" y="28" width="240" height="144" fill="#fff" stroke="#141414" strokeWidth="4" />
      <path d="M80 100 h240" stroke="#141414" strokeWidth="4" />
      {Array.from({ length: 10 }).map((_, i) =>
        i === 5 ? null : (
          <rect key={i} x={92 + i * 22} y={42 + (i % 3) * 4} width="18" height={54 - (i % 3) * 4} fill={colors[i % 5]} stroke="#141414" strokeWidth="2" />
        ),
      )}
      <rect x="202" y="42" width="18" height="54" fill="none" stroke="#e3342f" strokeWidth="3" strokeDasharray="5 4" />
      <text x="211" y="24" textAnchor="middle" fontSize="18" fill="#e3342f" style={F}>신간 ?</text>
      {Array.from({ length: 10 }).map((_, i) => (
        <rect key={`b${i}`} x={92 + i * 22} y={110 + (i % 2) * 4} width="18" height={52 - (i % 2) * 4} fill="#d6d6d6" stroke="#141414" strokeWidth="2" />
      ))}
      <text x="14" y="190" fontSize="18" style={F}>월 14:00 입고 → 화 08:20 ?</text>
    </>
  );
}
function Slides() {
  return (
    <>
      <rect x="70" y="22" width="260" height="126" fill="#fff" stroke="#141414" strokeWidth="4" />
      <text x="200" y="90" textAnchor="middle" fontSize="56" fill="#e3342f" style={F}>78%</text>
      <text x="200" y="124" textAnchor="middle" fontSize="20" style={F}>하루 5시간 이상?</text>
      <path d="M196 148 v24" stroke="#141414" strokeWidth="4" />
      <path d="M330 200 v-50 q0 -8 8 -8 q8 0 8 8 v22" fill="#F0CBA8" stroke="#141414" strokeWidth="3" />
      <text x="314" y="130" fontSize="22" style={F}>잠깐!</text>
    </>
  );
}

const SCENES: Record<string, () => React.ReactNode> = {
  'case-01': Computer,
  'case-02': Board,
  'case-03': Library,
  'case-04': Slides,
};

export function CaseScene({ caseId, className = '' }: { caseId: string; className?: string }) {
  const Scene = SCENES[caseId];
  if (!Scene) return null;
  return (
    <svg viewBox="0 0 400 210" role="img" aria-label="사건 장면" className={`block h-auto w-full rounded-xl border-[3px] border-[#141414] bg-white ${className}`}>
      {SPEED(200, 100)}
      <Scene />
    </svg>
  );
}
