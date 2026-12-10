import type { IntroSceneName } from '../data/intro';

/**
 * 오프닝 영상 속 움직이는 장면들 (정답이 드러나지 않는 장면만).
 * 모든 움직임은 index.css의 rdi-* 애니메이션이며, 장면이 화면에 나타난 순간부터 시간이 흐릅니다.
 * style={{ animationDelay }} 값이 '몇 초 뒤에 움직이는지'입니다.
 */
const F = { fontFamily: '"Black Han Sans","Noto Sans KR",sans-serif' };
const INK = '#141414';
const RED = '#D93A31';
const d = (s: number) => ({ animationDelay: `${s}s` });

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 800 450" className="h-full w-full" role="img" aria-label="사건 장면">
      <rect width="800" height="450" fill="#F6EFE0" />
      <g opacity="0.07">
        {Array.from({ length: 40 }).map((_, i) => (
          <line key={i} x1={i * 22} y1="0" x2={i * 22 - 120} y2="450" stroke={INK} strokeWidth="1" />
        ))}
      </g>
      {children}
      <rect x="6" y="6" width="788" height="438" fill="none" stroke={INK} strokeWidth="6" />
    </svg>
  );
}

/* ---------- 사건 01: 08:30 → 09:10, 공연 순서가 바뀐다 ---------- */
function ClockScene() {
  const rows = ['댄스부', '밴드부', '연극부', '방송부', '합창부'];
  // 변경 후 위치: 방송부 4→2, 밴드부 2→3, 연극부 3→4
  const move: Record<number, string> = { 1: 'rdi-row-down', 2: 'rdi-row-down', 3: 'rdi-row-up2' };
  return (
    <Frame>
      {/* 시계 */}
      <g transform="translate(190 215)">
        <circle r="128" fill="#fff" stroke={INK} strokeWidth="7" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <line
              key={i}
              x1={Math.sin(a) * 104}
              y1={-Math.cos(a) * 104}
              x2={Math.sin(a) * 118}
              y2={-Math.cos(a) * 118}
              stroke={INK}
              strokeWidth={i % 3 === 0 ? 7 : 3}
            />
          );
        })}
        {/* 시침 8:30 → 9:10 */}
        <g className="rdi-hour" style={d(3.4)}>
          <line x1="0" y1="10" x2="0" y2="-62" stroke={INK} strokeWidth="11" strokeLinecap="round" />
        </g>
        {/* 분침 30분 → 10분 */}
        <g className="rdi-minute" style={d(3.4)}>
          <line x1="0" y1="14" x2="0" y2="-96" stroke={RED} strokeWidth="6" strokeLinecap="round" />
        </g>
        <circle r="10" fill={INK} />
      </g>
      <g style={F}>
        <text x="190" y="390" textAnchor="middle" fontSize="34" className="rdi-out" style={{ ...F, ...d(3.4) }}>
          08:30 최종본 확인
        </text>
        <text x="190" y="390" textAnchor="middle" fontSize="30" fill={RED} className="rdi-in" style={{ ...F, ...d(4.8) }}>
          09:10 다시 열어 보니…
        </text>
      </g>

      {/* 기획안 문서 */}
      <g className="rdi-slide-r" style={d(0.4)}>
        <rect x="388" y="46" width="372" height="356" rx="6" fill="#fff" stroke={INK} strokeWidth="5" />
        <rect x="388" y="46" width="372" height="58" fill="#1D2A44" />
        <text x="574" y="85" textAnchor="middle" fontSize="27" fill="#F5E6C4" style={F}>
          축제 공연 순서 (최종)
        </text>
        {rows.map((name, i) => (
          <g key={name} className={move[i] ?? ''} style={d(5.4)}>
            <rect
              x="408"
              y={120 + i * 54}
              width="332"
              height="46"
              rx="5"
              fill={i === 3 ? '#FFE1DD' : '#F4F1EA'}
              stroke={i === 3 ? RED : '#B9B1A0'}
              strokeWidth={i === 3 ? 3.5 : 2}
            />
            <text x="436" y={152 + i * 54} fontSize="24" fill="#6B6252" style={F}>
              {i + 1}
            </text>
            <text x="480" y={153 + i * 54} fontSize="26" fill={i === 3 ? RED : INK} style={F}>
              {name}
            </text>
          </g>
        ))}
        {/* 바뀐 번호 */}
        <g className="rdi-in" style={d(6.2)}>
          <text x="700" y="207" textAnchor="middle" fontSize="30" fill={RED} style={F}>
            4→2
          </text>
        </g>
      </g>
      <g className="rdi-pop" style={d(6.6)}>
        <text x="742" y="440" textAnchor="end" fontSize="70" fill={RED} style={F} transform="rotate(-8 742 420)">
          ?!
        </text>
      </g>
    </Frame>
  );
}

/* ---------- 사건 02: 학생회 게시판에 익명의 글 ---------- */
function BoardScene() {
  const comments = [
    { x: 500, y: 300, t: '헐, 누구 얘기야?', delay: 3.4 },
    { x: 490, y: 352, t: '문체 보면 누군지 알 것 같은데', delay: 4.4 },
    { x: 504, y: 404, t: '확인된 얘기 맞아?', delay: 5.4 },
  ];
  return (
    <Frame>
      {/* 노트북 화면 */}
      <rect x="50" y="40" width="430" height="300" rx="14" fill="#1D2A44" stroke={INK} strokeWidth="5" />
      <rect x="66" y="56" width="398" height="268" rx="4" fill="#fff" />
      <rect x="66" y="56" width="398" height="40" fill="#E9E3D6" />
      <text x="84" y="83" fontSize="22" style={F}>
        학생회 게시판
      </text>
      <path d="M20 340 h510 l-28 36 h-454 z" fill="#BFB6A3" stroke={INK} strokeWidth="5" />
      {/* 기존 글 */}
      {['축제 부스 신청 안내', '분실물 보관함 위치', '체육대회 사진 공유'].map((t, i) => (
        <g key={t} className="rdi-push" style={d(1.3)}>
          <rect x="80" y={172 + i * 46} width="370" height="38" rx="4" fill="#F4F1EA" />
          <text x="96" y={198 + i * 46} fontSize="18" fill="#6B6252" style={F}>
            {t}
          </text>
        </g>
      ))}
      {/* 새 익명 글 */}
      <g className="rdi-drop" style={d(1.3)}>
        <rect x="80" y="108" width="370" height="54" rx="5" fill="#FFF3D6" stroke={RED} strokeWidth="3.5" />
        <rect x="92" y="122" width="52" height="26" rx="13" fill={RED} />
        <text x="118" y="141" textAnchor="middle" fontSize="15" fill="#fff" style={F}>
          NEW
        </text>
        <text x="156" y="143" fontSize="21" style={F}>
          [익명] 어제 학생회실에서…
        </text>
      </g>
      <g className="rdi-pulse" style={d(2.2)}>
        <circle cx="440" cy="110" r="16" fill={RED} />
        <text x="440" y="117" textAnchor="middle" fontSize="18" fill="#fff" style={F}>
          !
        </text>
      </g>
      {/* 조회수 */}
      <g className="rdi-in" style={d(2.4)}>
        <text x="740" y="80" textAnchor="end" fontSize="24" fill="#6B6252" style={F}>
          조회수
        </text>
        <text x="740" y="150" textAnchor="end" fontSize="64" fill={INK} className="rdi-out" style={{ ...F, ...d(3.6) }}>
          12
        </text>
        <text x="740" y="150" textAnchor="end" fontSize="64" fill={INK} className="rdi-flash" style={{ ...F, ...d(3.6) }}>
          87
        </text>
        <text x="740" y="150" textAnchor="end" fontSize="64" fill={RED} className="rdi-in" style={{ ...F, ...d(5.2) }}>
          214
        </text>
      </g>
      {/* 댓글 말풍선 */}
      {comments.map((c) => (
        <g key={c.t} className="rdi-pop" style={d(c.delay)}>
          <rect x={c.x} y={c.y - 34} width={280} height="44" rx="22" fill="#fff" stroke={INK} strokeWidth="3.5" />
          <text x={c.x + 140} y={c.y - 5} textAnchor="middle" fontSize="19" style={F}>
            {c.t}
          </text>
        </g>
      ))}
    </Frame>
  );
}

/* ---------- 사건 03: 신간 입고 → 문자 → 빈 서가 ---------- */
function BookScene() {
  const colors = ['#C2483E', '#3B4A6B', '#D9A92E', '#6E9C7A', '#3B4A6B', '#8E5A3C', '#C2483E', '#6E9C7A'];
  return (
    <Frame>
      {/* 밤 오버레이 */}
      <rect width="800" height="450" fill="#0D1424" className="rdi-night" style={d(5.6)} />
      {/* 서가 */}
      <g>
        <rect x="70" y="70" width="400" height="300" fill="#C99A63" stroke={INK} strokeWidth="6" />
        <rect x="88" y="88" width="364" height="124" fill="#EADBC0" />
        <rect x="88" y="232" width="364" height="120" fill="#EADBC0" />
        <rect x="150" y="40" width="240" height="44" rx="6" fill="#fff" stroke={INK} strokeWidth="4" />
        <text x="270" y="72" textAnchor="middle" fontSize="26" style={F}>
          예약 도서
        </text>
        {colors.map((c, i) =>
          i === 4 ? null : (
            <rect key={i} x={98 + i * 43} y={104 + (i % 3) * 6} width="34" height={106 - (i % 3) * 6} fill={c} stroke={INK} strokeWidth="3" />
          ),
        )}
        {colors.map((c, i) => (
          <rect key={`b${i}`} x={98 + i * 43} y={246 + (i % 2) * 6} width="34" height={104 - (i % 2) * 6} fill={c} opacity="0.55" stroke={INK} strokeWidth="3" />
        ))}
        {/* 신간 한 권: 떨어져 꽂혔다가, 밤이 지나며 사라진다 */}
        <g className="rdi-bookdrop" style={d(0.6)}>
          <g className="rdi-vanish" style={d(7)}>
            <rect x="270" y="98" width="34" height="112" fill="#F1C232" stroke={INK} strokeWidth="3.5" />
            <path d="M276 120 h22 M276 132 h22" stroke={INK} strokeWidth="2.5" />
          </g>
        </g>
        <rect x="268" y="96" width="38" height="116" fill="none" stroke={RED} strokeWidth="4" strokeDasharray="8 6" className="rdi-in" style={d(7.6)} />
        <text x="287" y="290" textAnchor="middle" fontSize="80" fill={RED} className="rdi-pop" style={{ ...F, ...d(8) }}>
          ?
        </text>
      </g>
      <g className="rdi-in" style={d(1.2)}>
        <rect x="248" y="380" width="240" height="44" rx="6" fill={INK} />
        <text x="368" y="410" textAnchor="middle" fontSize="22" fill="#F5E6C4" style={F}>
          월 14:00 · 신간 1권 입고
        </text>
      </g>
      {/* 휴대폰 문자 */}
      <g className="rdi-slide-r" style={d(2.6)}>
        <rect x="530" y="56" width="214" height="340" rx="28" fill="#1D2A44" stroke={INK} strokeWidth="5" />
        <rect x="544" y="80" width="186" height="296" rx="10" fill="#EEF2F8" />
        <g className="rdi-pop" style={d(3.2)}>
          <rect x="556" y="104" width="160" height="70" rx="14" fill="#fff" stroke="#9AA6BE" strokeWidth="2" />
          <text x="572" y="134" fontSize="17" style={F}>
            몰래 들고
          </text>
          <text x="572" y="158" fontSize="17" style={F}>
            오고 싶다
          </text>
        </g>
        <g className="rdi-pop" style={d(4.4)}>
          <rect x="556" y="190" width="160" height="70" rx="14" fill="#FFF3B8" stroke="#C8A253" strokeWidth="2" />
          <text x="572" y="220" fontSize="17" style={F}>
            1순위가 못 빌리면
          </text>
          <text x="572" y="244" fontSize="17" style={F}>
            좋겠다 ㅋㅋ
          </text>
        </g>
      </g>
      {/* 다음 날 아침 */}
      <g className="rdi-in" style={d(6.6)}>
        <rect x="548" y="300" width="196" height="50" rx="8" fill={RED} />
        <text x="646" y="334" textAnchor="middle" fontSize="24" fill="#fff" style={F}>
          화요일 아침
        </text>
      </g>
    </Frame>
  );
}

/* ---------- 사건 04: 78%가 솟아오르고, 손이 올라간다 ---------- */
function StatScene() {
  const bars = [
    { h: 70, c: '#9AA6BE' },
    { h: 120, c: '#D9A92E' },
    { h: 236, c: RED },
  ];
  return (
    <Frame>
      {/* 발표 화면 */}
      <rect x="48" y="40" width="704" height="300" rx="6" fill="#fff" stroke={INK} strokeWidth="5" />
      <text x="84" y="104" fontSize="34" style={F}>
        청소년
      </text>
      <g className="rdi-glitch" style={d(1.4)}>
        <text x="84" y="190" fontSize="96" fill={RED} style={F}>
          78%
        </text>
      </g>
      <text x="84" y="246" fontSize="30" style={F}>
        하루 5시간 이상 사용!
      </text>
      <line x1="440" y1="310" x2="720" y2="310" stroke={INK} strokeWidth="4" />
      {bars.map((b, i) => (
        <rect
          key={i}
          x={470 + i * 82}
          y={310 - b.h}
          width="58"
          height={b.h}
          fill={b.c}
          stroke={INK}
          strokeWidth="3"
          className="rdi-grow"
          style={{ ...d(0.5 + i * 0.35), transformOrigin: `${499 + i * 82}px 310px` }}
        />
      ))}
      {/* 객석 */}
      {[90, 210, 330, 450, 570, 690].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy={400} r="30" fill="#2A3346" />
          <rect x={x - 42} y={420} width="84" height="40" rx="18" fill="#2A3346" />
          {i === 4 && (
            <g className="rdi-hand" style={d(3.2)}>
              <rect x={x + 24} y={330} width="18" height="62" rx="9" fill="#F3D3B5" stroke={INK} strokeWidth="3" />
            </g>
          )}
        </g>
      ))}
      <g className="rdi-pop" style={d(3.7)}>
        <rect x="250" y="346" width="320" height="54" rx="27" fill="#fff" stroke={INK} strokeWidth="4" />
        <text x="410" y="382" textAnchor="middle" fontSize="24" style={F}>
          그 통계, 원래 자료랑 다른데?
        </text>
      </g>
      <g className="rdi-in" style={d(5)}>
        {['원본', '요약', 'AI', '발표'].map((t, i) => (
          <g key={t}>
            <rect x={60 + i * 88} y="270" width="70" height="40" rx="6" fill="#1D2A44" />
            <text x={95 + i * 88} y="298" textAnchor="middle" fontSize="20" fill="#F5E6C4" style={F}>
              {t}
            </text>
            {i < 3 && (
              <text x={139 + i * 88} y="298" textAnchor="middle" fontSize="20" fill={RED} className="rdi-blink-q" style={F}>
                ?
              </text>
            )}
          </g>
        ))}
      </g>
    </Frame>
  );
}

export function IntroScene({ scene }: { scene: IntroSceneName }) {
  if (scene === 'clock') return <ClockScene />;
  if (scene === 'board') return <BoardScene />;
  if (scene === 'book') return <BookScene />;
  return <StatScene />;
}
