// 貼圖共用零件：描邊樣式、小臉、工廠函式
export const L = '#3B2B2B';
export const o = { stroke: L, strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' };
export const BLUSH = '#FF7FA0';

export function Eyes({ kind }) {
  const xs = [-4.6, 4.6];
  switch (kind) {
    case 'happy':
      return xs.map((x) => <path key={x} d={`M${x - 1.7} 0.9 Q${x} -1.7 ${x + 1.7} 0.9`} fill="none" {...o} strokeWidth={1.9} />);
    case 'sleep':
      return xs.map((x) => <path key={x} d={`M${x - 1.7} -0.3 Q${x} 1.7 ${x + 1.7} -0.3`} fill="none" {...o} strokeWidth={1.9} />);
    case 'love':
      return xs.map((x) => <path key={x} d={`M${x} 2 C${x - 3.6} -0.6 ${x - 2.3} -3.5 ${x} -1.5 C${x + 2.3} -3.5 ${x + 3.6} -0.6 ${x} 2 Z`} fill="#FF4D79" stroke={L} strokeWidth={1} strokeLinejoin="round" />);
    case 'star':
      return xs.map((x) => <path key={x} d={`M${x} -2.6 L${x + 0.8} -0.7 L${x + 2.6} 0 L${x + 0.8} 0.7 L${x} 2.6 L${x - 0.8} 0.7 L${x - 2.6} 0 L${x - 0.8} -0.7 Z`} fill={L} stroke={L} strokeWidth={0.8} strokeLinejoin="round" />);
    case 'shy':
      return [<path key="l" d="M-6.3 -1.5 L-3.6 0 L-6.3 1.5" fill="none" {...o} strokeWidth={1.8} />, <path key="r" d="M6.3 -1.5 L3.6 0 L6.3 1.5" fill="none" {...o} strokeWidth={1.8} />];
    case 'wink':
      return [<circle key="l" cx={-4.6} cy={0} r={1.7} fill={L} />, <path key="r" d="M2.9 0.4 Q4.6 -1.4 6.3 0.4" fill="none" {...o} strokeWidth={1.9} />];
    case 'wow':
      return xs.map((x) => <g key={x}><circle cx={x} cy={0} r={2.2} fill={L} /><circle cx={x + 0.7} cy={-0.7} r={0.7} fill="#fff" /></g>);
    case 'cry':
      return xs.map((x) => <path key={x} d={`M${x - 1.8} 0.6 Q${x} -1.2 ${x + 1.8} 0.6`} fill="none" {...o} strokeWidth={1.9} />);
    case 'laugh':
      return [<path key="l" d="M-6.4 -1.6 L-3.4 0 L-6.4 1.6" fill="none" {...o} strokeWidth={1.9} />, <path key="r" d="M6.4 -1.6 L3.4 0 L6.4 1.6" fill="none" {...o} strokeWidth={1.9} />];
    case 'x':
      return xs.map((x) => <path key={x} d={`M${x - 1.6} -1.6 L${x + 1.6} 1.6 M${x + 1.6} -1.6 L${x - 1.6} 1.6`} {...o} strokeWidth={1.7} />);
    case 'none':
      return null;
    default:
      return xs.map((x) => <g key={x}><circle cx={x} cy={0} r={1.75} fill={L} /><circle cx={x + 0.55} cy={-0.6} r={0.55} fill="#fff" /></g>);
  }
}

export function Mouth({ kind }) {
  switch (kind) {
    case 'happy': case 'star':
      return <path d="M-2.6 2.1 Q0 6 2.6 2.1 Z" fill="#E5576F" {...o} strokeWidth={1.6} />;
    case 'sad': case 'angry':
      return <path d="M-2.2 4.4 Q0 2.4 2.2 4.4" fill="none" {...o} strokeWidth={1.8} />;
    case 'sleep':
      return <circle cx={0} cy={3.2} r={1} fill={L} />;
    case 'wow':
      return <ellipse cx={0} cy={3.6} rx={1.5} ry={1.9} fill={L} />;
    case 'shy':
      return <path d="M-2.2 3.2 Q-1.1 2.1 0 3.2 Q1.1 4.3 2.2 3.2" fill="none" {...o} strokeWidth={1.6} />;
    case 'wink': case 'yum':
      return <g><path d="M-2.4 2.3 Q0 4.9 2.4 2.3" fill="none" {...o} strokeWidth={1.8} /><path d="M0.2 3.6 Q1.4 6 2.4 3.4" fill="#FF7F99" stroke={L} strokeWidth={1.2} /></g>;
    case 'cry':
      return <path d="M-2.6 5 Q0 1.6 2.6 5 Z" fill="#E5576F" {...o} strokeWidth={1.5} />;
    case 'laugh':
      return <path d="M-3.4 1.8 H3.4 Q3 6.8 0 6.8 Q-3 6.8 -3.4 1.8 Z" fill="#E5576F" {...o} strokeWidth={1.5} />;
    case 'x':
      return <path d="M-2.6 3.6 Q-1.3 2.4 0 3.6 Q1.3 4.8 2.6 3.6" fill="none" {...o} strokeWidth={1.6} />;
    case 'smirk': case 'cool':
      return <path d="M-1.6 3 Q1 4.6 3 2" fill="none" {...o} strokeWidth={1.8} />;
    default:
      return <path d="M-2.2 2.4 Q0 4.6 2.2 2.4" fill="none" {...o} strokeWidth={1.8} />;
  }
}

export function Face({ x = 24, y = 26, s = 1, e = 'smile', blush = true }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {blush && <><ellipse cx={-7.8} cy={3} rx={e === 'shy' ? 2.8 : 2.2} ry={e === 'shy' ? 1.7 : 1.3} fill={BLUSH} opacity={0.6} /><ellipse cx={7.8} cy={3} rx={e === 'shy' ? 2.8 : 2.2} ry={e === 'shy' ? 1.7 : 1.3} fill={BLUSH} opacity={0.6} /></>}
      <Eyes kind={e} />
      <Mouth kind={e} />
      {e === 'angry' && <><path d="M-6.8 -3.6 L-2.8 -2" {...o} strokeWidth={1.8} /><path d="M6.8 -3.6 L2.8 -2" {...o} strokeWidth={1.8} /></>}
      {e === 'sad' && <path d="M-5.6 2 Q-7 4.4 -5.6 5.4 Q-4.2 4.4 -5.6 2 Z" fill="#7CC6F2" stroke={L} strokeWidth={0.9} />}
      {e === 'cry' && <><path d="M-5.4 1.2 Q-6.2 5 -5 8.5" fill="none" stroke="#7CC6F2" strokeWidth={2} strokeLinecap="round" /><path d="M5.4 1.2 Q6.2 5 5 8.5" fill="none" stroke="#7CC6F2" strokeWidth={2} strokeLinecap="round" /></>}
      {e === 'cool' && <><path d="M-9 -2.2 H9" {...o} strokeWidth={1.4} /><rect x={-8.6} y={-2.6} width={7.4} height={4.4} rx={1.8} fill={L} /><rect x={1.2} y={-2.6} width={7.4} height={4.4} rx={1.8} fill={L} /><path d="M-7 -1.4 L-5.4 -1.4" stroke="#fff" strokeWidth={0.9} strokeLinecap="round" /></>}
    </g>
  );
}

export const Shine = ({ d = 'M13 19 Q14.5 13 20 11' }) => <path d={d} fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" opacity={0.75} />;

export const mood = (fill, e) => () => (
  <>
    <circle cx="24" cy="25" r="17" fill={fill} {...o} />
    <Shine />
    <Face y={26} e={e} />
    {e === 'sleep' && <path d="M33 6 h5 l-5 5 h5" fill="none" {...o} strokeWidth={1.8} />}
  </>
);

export const boba = (tea, straw) => () => (
  <>
    <path d="M27 14 L30.5 3.5" stroke={L} strokeWidth={6} strokeLinecap="round" />
    <path d="M27 14 L30.5 3.5" stroke={straw} strokeWidth={2.8} strokeLinecap="round" />
    <path d="M13.5 18 H34.5 L31.8 41 Q31.4 43.6 28.8 43.6 H19.2 Q16.6 43.6 16.2 41 Z" fill={tea} {...o} />
    <rect x="11" y="13.5" width="26" height="5.5" rx="2.7" fill="#fff" {...o} />
    <circle cx="20" cy="38.8" r="1.9" fill={L} /><circle cx="24" cy="40.2" r="1.9" fill={L} /><circle cx="28" cy="38.8" r="1.9" fill={L} />
    <Face y={28} s={0.82} />
  </>
);

export function starPath(cx, cy, R, r, n = 5) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI / n) * i - Math.PI / 2;
    const rr = i % 2 ? r : R;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)} ${(cy + rr * Math.sin(a)).toFixed(2)}`);
  }
  return 'M' + pts.join(' L') + ' Z';
}
export const HEART = 'M24 41 C10 32 6 24 8 17 C10 10 19 9 24 16 C29 9 38 10 40 17 C42 24 38 32 24 41 Z';


// 簡短繪圖函式（每個都帶描邊）
export const P = (d, f = 'none', sw = 2.4) => <path d={d} fill={f} {...o} strokeWidth={sw} />;
export const C = (cx, cy, r, f, sw = 2.4) => <circle cx={cx} cy={cy} r={r} fill={f} {...o} strokeWidth={sw} />;
export const E = (cx, cy, rx, ry, f, sw = 2.4, rot = 0) => <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={f} {...o} strokeWidth={sw} transform={rot ? `rotate(${rot} ${cx} ${cy})` : undefined} />;
export const R = (x, y, w, h, rx, f, sw = 2.4, rot = 0) => <rect x={x} y={y} width={w} height={h} rx={rx} fill={f} {...o} strokeWidth={sw} transform={rot ? `rotate(${rot} ${x + w / 2} ${y + h / 2})` : undefined} />;
export const Ln = (d, sw = 2.2, c = L) => <path d={d} fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />;
// 有描邊的粗線（吸管、筷子、莖）
export const Thick = (d, c, w = 3) => <><path d={d} fill="none" stroke={L} strokeWidth={w + 3} strokeLinecap="round" strokeLinejoin="round" /><path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></>;
export const Dots = (pts, r, f, sw = 0) => <g>{pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={r} fill={f} stroke={sw ? L : 'none'} strokeWidth={sw} />)}</g>;
export const F = (x, y, s = 1, e = 'smile') => <Face x={x} y={y} s={s} e={e} />;
