// 可愛貼圖：全部手繪 SVG（粗描邊 + 小臉 + 腮紅），日記心情、紀念日、頭像都用這套
// 資料庫只存 key（例如 'boba-milk'），畫面上用 <Sticker name="boba-milk" />
const L = '#3B2B2B';
const o = { stroke: L, strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' };
const BLUSH = '#FF7FA0';

function Eyes({ kind }) {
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
    default:
      return xs.map((x) => <g key={x}><circle cx={x} cy={0} r={1.75} fill={L} /><circle cx={x + 0.55} cy={-0.6} r={0.55} fill="#fff" /></g>);
  }
}

function Mouth({ kind }) {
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
    case 'wink':
      return <g><path d="M-2.4 2.3 Q0 4.9 2.4 2.3" fill="none" {...o} strokeWidth={1.8} /><path d="M0.2 3.6 Q1.4 6 2.4 3.4" fill="#FF7F99" stroke={L} strokeWidth={1.2} /></g>;
    default:
      return <path d="M-2.2 2.4 Q0 4.6 2.2 2.4" fill="none" {...o} strokeWidth={1.8} />;
  }
}

function Face({ x = 24, y = 26, s = 1, e = 'smile', blush = true }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {blush && <><ellipse cx={-7.8} cy={3} rx={e === 'shy' ? 2.8 : 2.2} ry={e === 'shy' ? 1.7 : 1.3} fill={BLUSH} opacity={0.6} /><ellipse cx={7.8} cy={3} rx={e === 'shy' ? 2.8 : 2.2} ry={e === 'shy' ? 1.7 : 1.3} fill={BLUSH} opacity={0.6} /></>}
      <Eyes kind={e} />
      <Mouth kind={e} />
      {e === 'angry' && <><path d="M-6.8 -3.6 L-2.8 -2" {...o} strokeWidth={1.8} /><path d="M6.8 -3.6 L2.8 -2" {...o} strokeWidth={1.8} /></>}
      {e === 'sad' && <path d="M-5.6 2 Q-7 4.4 -5.6 5.4 Q-4.2 4.4 -5.6 2 Z" fill="#7CC6F2" stroke={L} strokeWidth={0.9} />}
    </g>
  );
}

const Shine = ({ d = 'M13 19 Q14.5 13 20 11' }) => <path d={d} fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" opacity={0.75} />;

const mood = (fill, e) => () => (
  <>
    <circle cx="24" cy="25" r="17" fill={fill} {...o} />
    <Shine />
    <Face y={26} e={e} />
    {e === 'sleep' && <path d="M33 6 h5 l-5 5 h5" fill="none" {...o} strokeWidth={1.8} />}
  </>
);

const boba = (tea, straw) => () => (
  <>
    <path d="M27 14 L30.5 3.5" stroke={L} strokeWidth={6} strokeLinecap="round" />
    <path d="M27 14 L30.5 3.5" stroke={straw} strokeWidth={2.8} strokeLinecap="round" />
    <path d="M13.5 18 H34.5 L31.8 41 Q31.4 43.6 28.8 43.6 H19.2 Q16.6 43.6 16.2 41 Z" fill={tea} {...o} />
    <rect x="11" y="13.5" width="26" height="5.5" rx="2.7" fill="#fff" {...o} />
    <circle cx="20" cy="38.8" r="1.9" fill={L} /><circle cx="24" cy="40.2" r="1.9" fill={L} /><circle cx="28" cy="38.8" r="1.9" fill={L} />
    <Face y={28} s={0.82} />
  </>
);

function starPath(cx, cy, R, r, n = 5) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI / n) * i - Math.PI / 2;
    const rr = i % 2 ? r : R;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)} ${(cy + rr * Math.sin(a)).toFixed(2)}`);
  }
  return 'M' + pts.join(' L') + ' Z';
}
const HEART = 'M24 41 C10 32 6 24 8 17 C10 10 19 9 24 16 C29 9 38 10 40 17 C42 24 38 32 24 41 Z';

export const STICKERS = {
  // ---------- 心情 ----------
  'mood-happy': { name: '開心', g: '心情', r: mood('#FFE07A', 'happy') },
  'mood-love': { name: '戀愛', g: '心情', r: mood('#FF9EB8', 'love') },
  'mood-smile': { name: '平靜', g: '心情', r: mood('#FFD3A5', 'smile') },
  'mood-shy': { name: '害羞', g: '心情', r: mood('#FFC2CF', 'shy') },
  'mood-excited': { name: '興奮', g: '心情', r: mood('#FFB36B', 'star') },
  'mood-wink': { name: '調皮', g: '心情', r: mood('#FFE9A8', 'wink') },
  'mood-wow': { name: '驚訝', g: '心情', r: mood('#B8E6C9', 'wow') },
  'mood-sad': { name: '難過', g: '心情', r: mood('#A9D3F5', 'sad') },
  'mood-angry': { name: '生氣', g: '心情', r: mood('#FF8A80', 'angry') },
  'mood-sleepy': { name: '想睡', g: '心情', r: mood('#C9B8F2', 'sleep') },

  // ---------- 美食 ----------
  'boba-milk': { name: '珍奶', g: '美食', r: boba('#E9C49E', '#FF9EB8') },
  'boba-matcha': { name: '抹茶', g: '美食', r: boba('#B5DB8F', '#7FD1C7') },
  'boba-taro': { name: '芋頭', g: '美食', r: boba('#D4BDF2', '#FFD45C') },
  coffee: {
    name: '咖啡', g: '美食', r: () => (
      <>
        <path d="M17 11 Q15 8.5 17 6 Q19 3.5 17 1.5" fill="none" {...o} strokeWidth={1.8} opacity={0.6} />
        <path d="M24 11 Q22 8.5 24 6 Q26 3.5 24 1.5" fill="none" {...o} strokeWidth={1.8} opacity={0.6} />
        <path d="M33 21 H36 Q41 21 41 27.5 Q41 34 36 34 H33" fill="none" {...o} strokeWidth={3} />
        <path d="M10 15 H34 V34 Q34 41.5 27 41.5 H17 Q10 41.5 10 34 Z" fill="#F7D9B9" {...o} />
        <ellipse cx="22" cy="15.4" rx="11.4" ry="2.4" fill="#A86B44" />
        <Face x={22} y={28} s={0.9} />
      </>
    ),
  },
  cupcake: {
    name: '杯子蛋糕', g: '美食', r: () => (
      <>
        <path d="M14 28 H34 L31 43 H17 Z" fill="#8FD3E8" {...o} />
        <path d="M19.5 29 L20.5 42 M24 29 V42 M28.5 29 L27.5 42" stroke={L} strokeWidth={1.4} opacity={0.5} />
        <path d="M12 29 Q9.5 23 15 21 Q14 14 21 14 Q24 9 28 13 Q35 12.5 34 20 Q39.5 23 36 29 Z" fill="#FFC2D6" {...o} />
        <circle cx="26" cy="9.5" r="3.2" fill="#F0506E" {...o} strokeWidth={2} />
        <Face y={22} s={0.78} />
      </>
    ),
  },
  cake: {
    name: '生日蛋糕', g: '美食', r: () => (
      <>
        <path d="M24 3.5 Q27 7 24 10 Q21 7 24 3.5 Z" fill="#FFB020" stroke={L} strokeWidth={1.6} strokeLinejoin="round" />
        <rect x="22.4" y="11" width="3.2" height="10.5" rx="1" fill="#8FD3E8" {...o} strokeWidth={1.8} />
        <rect x="9" y="21" width="30" height="21" rx="3.5" fill="#FFE3B0" {...o} />
        <path d="M9 25 Q9 21 13 21 H35 Q39 21 39 25 V28 Q36 31.5 33.5 28 Q30.5 32 27.5 28 Q24 31.5 21 28 Q18 32 15 28 Q12 31.5 9 28 Z" fill="#FF9EB8" {...o} strokeWidth={2} />
        <Face y={35} s={0.75} />
      </>
    ),
  },
  icecream: {
    name: '冰淇淋', g: '美食', r: () => (
      <>
        <path d="M16 24 L24 44 L32 24 Z" fill="#F2C27B" {...o} />
        <path d="M19 28 L28 36 M22 25 L30 31 M29 28 L21 36 M26 25 L18 31" stroke={L} strokeWidth={1.2} opacity={0.45} />
        <path d="M13 24 Q10.5 11.5 24 10.5 Q37.5 11.5 35 24 Q32 27 29 24 Q26.5 27 24 24 Q21.5 27 19 24 Q16 27 13 24 Z" fill="#A8E0C8" {...o} />
        <Face y={18.5} s={0.78} />
      </>
    ),
  },
  donut: {
    name: '甜甜圈', g: '美食', r: () => (
      <>
        <circle cx="24" cy="25" r="17" fill="#EDBB7A" {...o} />
        <path d="M24 10.5 Q30 9.5 33.5 13.5 Q38.5 15 38 21 Q40 26 36.5 30 Q35.5 36 29.5 37 Q24 40.5 18.5 37 Q12.5 36 11.5 30 Q8 26 10 21 Q9.5 15 14.5 13.5 Q18 9.5 24 10.5 Z" fill="#FF9EB8" stroke={L} strokeWidth={1.8} strokeLinejoin="round" />
        <circle cx="24" cy="19" r="4.2" fill="#FFFDFB" {...o} strokeWidth={2} />
        <path d="M14 20 l2 -1.2 M32 17 l2 1 M33 26 l1.6 1.6 M15 28 l-1.5 1.5" stroke="#5AC8E8" strokeWidth={2} strokeLinecap="round" />
        <path d="M18 14 l1.8 0.6 M29 13 l1.4 -1.4" stroke="#FFD45C" strokeWidth={2} strokeLinecap="round" />
        <Face y={29.5} s={0.72} />
      </>
    ),
  },
  onigiri: {
    name: '飯糰', g: '美食', r: () => (
      <>
        <path d="M24 7 Q28.5 7 38.5 29 Q41.5 38.5 33 40.5 H15 Q6.5 38.5 9.5 29 Q19.5 7 24 7 Z" fill="#fff" {...o} />
        <rect x="17" y="31" width="14" height="9.5" rx="1.5" fill="#33473A" {...o} strokeWidth={2} />
        <Face y={24} s={0.85} />
      </>
    ),
  },
  strawberry: {
    name: '草莓', g: '美食', r: () => (
      <>
        <path d="M24 42 Q11 36 10 23 Q10 15 18 15 Q21 15 24 16.5 Q27 15 30 15 Q38 15 38 23 Q37 36 24 42 Z" fill="#FF6F7D" {...o} />
        <path d="M16 15 Q18 9 24 12.5 Q30 9 32 15 Q28 18.5 24 16 Q20 18.5 16 15 Z" fill="#7CC86A" {...o} strokeWidth={2} />
        <path d="M24 12.5 V7.5" {...o} strokeWidth={2.2} />
        {[[15, 22], [33, 22], [17, 31], [31, 31], [24, 36.5]].map(([x, y]) => <ellipse key={x + '' + y} cx={x} cy={y} rx={0.9} ry={1.3} fill="#FFE7A0" />)}
        <Face y={26} s={0.82} />
      </>
    ),
  },
  peach: {
    name: '水蜜桃', g: '美食', r: () => (
      <>
        <path d="M25 15 Q28.5 6 37 7.5 Q34.5 15.5 25 15 Z" fill="#7CC86A" {...o} strokeWidth={2} />
        <path d="M24 42 Q8.5 40 9.5 26.5 Q10.5 14 22 14.5 Q23.5 14.6 24 16.5 Q24.5 14.6 26 14.5 Q37.5 14 38.5 26.5 Q39.5 40 24 42 Z" fill="#FFB69B" {...o} />
        <Shine d="M14 25 Q14.5 20 18.5 18" />
        <Face y={29} s={0.88} />
      </>
    ),
  },
  ramen: {
    name: '拉麵', g: '美食', r: () => (
      <>
        <path d="M31 3 L22 21" stroke={L} strokeWidth={4.6} strokeLinecap="round" /><path d="M31 3 L22 21" stroke="#E7A35A" strokeWidth={2} strokeLinecap="round" />
        <path d="M37 5 L27 21" stroke={L} strokeWidth={4.6} strokeLinecap="round" /><path d="M37 5 L27 21" stroke="#E7A35A" strokeWidth={2} strokeLinecap="round" />
        <ellipse cx="24" cy="23" rx="16" ry="3.6" fill="#FFE7B0" {...o} strokeWidth={2} />
        <circle cx="15" cy="20.5" r="3.6" fill="#fff" {...o} strokeWidth={1.8} /><circle cx="15" cy="20.5" r="1.6" fill="#FFB020" />
        <path d="M7.5 23 H40.5 Q40.5 41 24 41 Q7.5 41 7.5 23 Z" fill="#F58B8B" {...o} />
        <Face y={31} s={0.8} />
      </>
    ),
  },
  popcorn: {
    name: '爆米花', g: '美食', r: () => (
      <>
        {[[15, 19, 4.6], [20, 14, 5], [26, 12.5, 5], [31.5, 15.5, 4.8], [34, 20, 4], [23.5, 19, 4.4]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#FFF3C4" {...o} strokeWidth={2} />)}
        <path d="M12.5 20 H35.5 L32 43 H16 Z" fill="#fff" {...o} />
        <path d="M18.3 20.6 L19.6 42.4 H23 L22.2 20.6 Z M25.8 20.6 L25 42.4 H28.4 L29.7 20.6 Z" fill="#FF6F7D" />
        <path d="M12.5 20 H35.5 L32 43 H16 Z" fill="none" {...o} />
        <Face y={31} s={0.75} />
      </>
    ),
  },
  pizza: {
    name: '披薩', g: '美食', r: () => (
      <>
        <path d="M9 12 Q24 6 39 12 L24 44 Z" fill="#FFD97D" {...o} />
        <path d="M9 12 Q24 6 39 12 L37.4 16.2 Q24 10.6 10.6 16.2 Z" fill="#E7A35A" {...o} strokeWidth={2} />
        <circle cx="18" cy="21" r="2.6" fill="#F0506E" /><circle cx="30" cy="20" r="2.4" fill="#F0506E" /><circle cx="24" cy="35" r="2.2" fill="#F0506E" />
        <Face y={25.5} s={0.68} />
      </>
    ),
  },

  // ---------- 動物 ----------
  cat: {
    name: '貓咪', g: '動物', r: () => (
      <>
        <path d="M10.5 22 L12 6.5 L22 14 Z" fill="#FFC98B" {...o} /><path d="M37.5 22 L36 6.5 L26 14 Z" fill="#FFC98B" {...o} />
        <path d="M13.5 15 L14 10.5 L17.5 13.2 Z M34.5 15 L34 10.5 L30.5 13.2 Z" fill="#FF9EB8" />
        <ellipse cx="24" cy="27.5" rx="16.5" ry="13.5" fill="#FFC98B" {...o} />
        <path d="M21 15 V18.5 M24 14.5 V18.5 M27 15 V18.5" stroke="#E8A160" strokeWidth={2} strokeLinecap="round" />
        <path d="M5 27 L11 28 M5.5 32 L11 30.5 M43 27 L37 28 M42.5 32 L37 30.5" stroke={L} strokeWidth={1.4} strokeLinecap="round" />
        <Face y={28} />
      </>
    ),
  },
  dog: {
    name: '狗狗', g: '動物', r: () => (
      <>
        <circle cx="24" cy="26" r="14.5" fill="#F3D2A8" {...o} />
        <path d="M11 13 Q4.5 24 11.5 33 Q15.5 26 15.5 17.5 Q14 13 11 13 Z" fill="#A8744F" {...o} />
        <path d="M37 13 Q43.5 24 36.5 33 Q32.5 26 32.5 17.5 Q34 13 37 13 Z" fill="#A8744F" {...o} />
        <ellipse cx="24" cy="31.5" rx="6.5" ry="4.8" fill="#FFF3E0" {...o} strokeWidth={1.8} />
        <ellipse cx="24" cy="29.4" rx="2.1" ry="1.5" fill={L} />
        <g transform="translate(24 24)"><Eyes kind="smile" /></g>
        <path d="M21.6 32.4 Q24 34.4 26.4 32.4" fill="none" {...o} strokeWidth={1.6} />
        <ellipse cx="15.5" cy="29" rx="2" ry="1.2" fill={BLUSH} opacity={0.6} /><ellipse cx="32.5" cy="29" rx="2" ry="1.2" fill={BLUSH} opacity={0.6} />
      </>
    ),
  },
  bear: {
    name: '熊熊', g: '動物', r: () => (
      <>
        <circle cx="12" cy="14" r="5.8" fill="#C69C7B" {...o} /><circle cx="36" cy="14" r="5.8" fill="#C69C7B" {...o} />
        <circle cx="12" cy="14" r="2.6" fill="#F2C9A8" /><circle cx="36" cy="14" r="2.6" fill="#F2C9A8" />
        <circle cx="24" cy="27" r="15.5" fill="#C69C7B" {...o} />
        <ellipse cx="24" cy="32" rx="6.5" ry="4.8" fill="#F2DCC4" {...o} strokeWidth={1.8} />
        <ellipse cx="24" cy="30" rx="2" ry="1.4" fill={L} />
        <g transform="translate(24 25)"><Eyes kind="smile" /></g>
        <path d="M22 33 Q24 34.8 26 33" fill="none" {...o} strokeWidth={1.5} />
        <ellipse cx="15" cy="30" rx="2" ry="1.2" fill={BLUSH} opacity={0.6} /><ellipse cx="33" cy="30" rx="2" ry="1.2" fill={BLUSH} opacity={0.6} />
      </>
    ),
  },
  bunny: {
    name: '兔兔', g: '動物', r: () => (
      <>
        <ellipse cx="17.5" cy="12" rx="4.6" ry="10" fill="#fff" {...o} transform="rotate(-12 17.5 12)" />
        <ellipse cx="30.5" cy="12" rx="4.6" ry="10" fill="#fff" {...o} transform="rotate(12 30.5 12)" />
        <ellipse cx="17.5" cy="12.5" rx="1.8" ry="6.5" fill="#FFB3C6" transform="rotate(-12 17.5 12.5)" />
        <ellipse cx="30.5" cy="12.5" rx="1.8" ry="6.5" fill="#FFB3C6" transform="rotate(12 30.5 12.5)" />
        <ellipse cx="24" cy="31" rx="15" ry="12.5" fill="#fff" {...o} />
        <Face y={31} />
      </>
    ),
  },
  chick: {
    name: '小雞', g: '動物', r: () => (
      <>
        <path d="M21 9 Q22 4 25 7 Q27 3 28.5 8" fill="none" {...o} strokeWidth={2} />
        <path d="M24 9 Q39 9 39 26 Q39 41 24 41 Q9 41 9 26 Q9 9 24 9 Z" fill="#FFE07A" {...o} />
        <path d="M9.5 29 Q4 27 5.5 33 Q8 35 11 33" fill="#FFE07A" {...o} strokeWidth={2} />
        <path d="M21.5 27.5 L24 30.5 L26.5 27.5 Z" fill="#FF9F43" stroke={L} strokeWidth={1.4} strokeLinejoin="round" />
        <g transform="translate(24 23.5)"><Eyes kind="smile" /></g>
        <ellipse cx="16" cy="28.5" rx="2" ry="1.2" fill={BLUSH} opacity={0.6} /><ellipse cx="32" cy="28.5" rx="2" ry="1.2" fill={BLUSH} opacity={0.6} />
      </>
    ),
  },
  ghost: {
    name: '小幽靈', g: '動物', r: () => (
      <>
        <path d="M11 41 V22 Q11 8 24 8 Q37 8 37 22 V41 L33 37.5 L28.5 41 L24 37.5 L19.5 41 L15 37.5 Z" fill="#fff" {...o} />
        <Face y={23} e="wow" />
      </>
    ),
  },

  // ---------- 天氣 ----------
  sun: {
    name: '晴天', g: '天氣', r: () => (
      <>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (Math.PI / 4) * i, c = Math.cos(a), s = Math.sin(a);
          return <path key={i} d={`M${24 + c * 15.5} ${24 + s * 15.5} L${24 + c * 20.5} ${24 + s * 20.5}`} stroke={L} strokeWidth={2.6} strokeLinecap="round" />;
        })}
        <circle cx="24" cy="24" r="12" fill="#FFD45C" {...o} />
        <Face y={24} s={0.82} />
      </>
    ),
  },
  cloud: {
    name: '多雲', g: '天氣', r: () => (
      <>
        <path d="M13 37 Q5.5 37 5.5 30 Q5.5 23.5 12 23.5 Q12.5 15 21 14 Q28 13 31 19 Q33 17.5 36 18.5 Q42 20.5 41 27 Q44 29 43 33.5 Q42 37 38 37 Z" fill="#fff" {...o} />
        <Face y={28.5} s={0.9} />
      </>
    ),
  },
  rain: {
    name: '下雨', g: '天氣', r: () => (
      <>
        <path d="M13 31 Q5.5 31 5.5 24 Q5.5 17.5 12 17.5 Q12.5 9 21 8 Q28 7 31 13 Q33 11.5 36 12.5 Q42 14.5 41 21 Q44 23 43 27.5 Q42 31 38 31 Z" fill="#CFE0F2" {...o} />
        {[[15, 36], [24, 39], [33, 36]].map(([x, y]) => <path key={x} d={`M${x} ${y - 3} Q${x + 2.4} ${y + 0.5} ${x} ${y + 2} Q${x - 2.4} ${y + 0.5} ${x} ${y - 3} Z`} fill="#7CC6F2" stroke={L} strokeWidth={1.4} strokeLinejoin="round" />)}
        <Face y={22} s={0.85} e="sad" />
      </>
    ),
  },
  moon: {
    name: '晚安', g: '天氣', r: () => (
      <>
        <path d="M29 7 Q14.5 8.5 12.5 22 Q11 36.5 24.5 41 Q35 44 41.5 34 Q29 35 23.5 26 Q19 16 29 7 Z" fill="#FFE07A" {...o} />
        <Face x={19.5} y={28} s={0.68} e="sleep" />
        <path d="M33 11 h5 l-5 5 h5" fill="none" {...o} strokeWidth={1.8} />
      </>
    ),
  },
  star: {
    name: '星星', g: '天氣', r: () => (
      <>
        <path d={starPath(24, 25.5, 20, 9.5)} fill="#FFD45C" {...o} strokeWidth={2.6} />
        <Face y={27.5} s={0.78} />
      </>
    ),
  },
  flower: {
    name: '小花', g: '天氣', r: () => (
      <>
        {Array.from({ length: 5 }, (_, i) => {
          const a = (Math.PI * 2 / 5) * i - Math.PI / 2;
          return <circle key={i} cx={24 + Math.cos(a) * 10.5} cy={24 + Math.sin(a) * 10.5} r={7.8} fill="#FFB3C6" {...o} />;
        })}
        <circle cx="24" cy="24" r="8.5" fill="#FFD45C" {...o} />
        <Face y={24} s={0.62} />
      </>
    ),
  },
  rainbow: {
    name: '彩虹', g: '天氣', r: () => (
      <>
        {[['#FF8A80', 17], ['#FFD45C', 13.5], ['#8EC5E8', 10]].map(([c, r]) => (
          <g key={c}>
            <path d={`M${24 - r} 33 A${r} ${r} 0 0 1 ${24 + r} 33`} fill="none" stroke={L} strokeWidth={6.4} />
            <path d={`M${24 - r} 33 A${r} ${r} 0 0 1 ${24 + r} 33`} fill="none" stroke={c} strokeWidth={3.2} />
          </g>
        ))}
        <path d="M2.5 38 Q2.5 32.5 7.5 33 Q9 29.5 12.5 31 Q16.5 31 16 35.5 Q17.5 39 13.5 39.5 H5.5 Q2.5 39.5 2.5 38 Z" fill="#fff" {...o} strokeWidth={2} />
        <path d="M45.5 38 Q45.5 32.5 40.5 33 Q39 29.5 35.5 31 Q31.5 31 32 35.5 Q30.5 39 34.5 39.5 H42.5 Q45.5 39.5 45.5 38 Z" fill="#fff" {...o} strokeWidth={2} />
      </>
    ),
  },

  // ---------- 愛心 ----------
  heart: {
    name: '愛心', g: '愛心', r: () => (
      <>
        <path d={HEART} fill="#FF8FAB" {...o} />
        <Shine d="M12 19 Q13 14 17.5 13" />
        <Face y={25} s={0.9} e="happy" />
      </>
    ),
  },
  'two-hearts': {
    name: '兩顆心', g: '愛心', r: () => (
      <>
        <path d={HEART} fill="#FFC2D6" {...o} transform="translate(17 -2) scale(.55)" strokeWidth={4} />
        <path d={HEART} fill="#FF6F91" {...o} transform="translate(-2 6) scale(.8)" strokeWidth={3} />
        <Face x={17.2} y={25.5} s={0.72} e="love" />
      </>
    ),
  },
  kiss: {
    name: '親親', g: '愛心', r: () => (
      <>
        <path d="M7 24 Q13 13.5 19.5 17.5 Q24 20 28.5 17.5 Q35 13.5 41 24 Q35 35 24 35.5 Q13 35 7 24 Z" fill="#FF5C7A" {...o} />
        <path d="M8 24 Q24 27.5 40 24" fill="none" {...o} strokeWidth={2} />
        <Shine d="M15 21 Q17 19 19.5 20" />
      </>
    ),
  },
  letter: {
    name: '情書', g: '愛心', r: () => (
      <>
        <rect x="6.5" y="12.5" width="35" height="25" rx="3.5" fill="#FFF6E0" {...o} />
        <path d="M8 14.5 L24 27 L40 14.5" fill="none" {...o} />
        <path d="M24 33.5 C19.5 30.5 18.5 27.6 19.4 25.8 C20.3 24 22.6 24 24 26 C25.4 24 27.7 24 28.6 25.8 C29.5 27.6 28.5 30.5 24 33.5 Z" fill="#FF6F91" stroke={L} strokeWidth={1.8} strokeLinejoin="round" />
      </>
    ),
  },
  ring: {
    name: '戒指', g: '愛心', r: () => (
      <>
        <circle cx="24" cy="30" r="11" fill="none" stroke={L} strokeWidth={7.4} />
        <circle cx="24" cy="30" r="11" fill="none" stroke="#FFD45C" strokeWidth={3.6} />
        <path d="M17.5 13.5 L20.8 8.5 H27.2 L30.5 13.5 L24 21 Z" fill="#BFEFFF" {...o} strokeWidth={2.2} />
        <path d="M17.5 13.5 H30.5 M22 8.5 L21 13.5 L24 21 L27 13.5 L26 8.5" fill="none" stroke={L} strokeWidth={1.3} strokeLinejoin="round" />
      </>
    ),
  },
  gift: {
    name: '禮物', g: '愛心', r: () => (
      <>
        <path d="M24 15 Q15.5 3.5 12 10.5 Q11 15.5 24 15 Z" fill="#FF8FAB" {...o} strokeWidth={2} />
        <path d="M24 15 Q32.5 3.5 36 10.5 Q37 15.5 24 15 Z" fill="#FF8FAB" {...o} strokeWidth={2} />
        <rect x="9" y="21" width="30" height="21" rx="2.5" fill="#8FD3E8" {...o} />
        <rect x="7" y="15" width="34" height="7.5" rx="2.5" fill="#B5E4F2" {...o} />
        <path d="M21.5 15.4 H26.5 V41.6 H21.5 Z" fill="#FF8FAB" stroke={L} strokeWidth={1.8} strokeLinejoin="round" />
      </>
    ),
  },
  candy: {
    name: '糖果', g: '愛心', r: () => (
      <>
        <path d="M15.5 24 L5.5 16.5 L8 24 L5.5 31.5 Z" fill="#FFD45C" {...o} strokeWidth={2} />
        <path d="M32.5 24 L42.5 16.5 L40 24 L42.5 31.5 Z" fill="#FFD45C" {...o} strokeWidth={2} />
        <circle cx="24" cy="24" r="10" fill="#FF9EB8" {...o} />
        <Face y={24.5} s={0.6} />
      </>
    ),
  },
  sparkles: {
    name: '閃亮亮', g: '愛心', r: () => (
      <>
        <path d="M22 6 Q24 20 37 23 Q24 26 22 41 Q20 26 7 23 Q20 20 22 6 Z" fill="#FFE07A" {...o} />
        <path d="M37.5 5.5 Q38.4 10.6 43 11.5 Q38.4 12.4 37.5 17.5 Q36.6 12.4 32 11.5 Q36.6 10.6 37.5 5.5 Z" fill="#FFB3C6" {...o} strokeWidth={1.8} />
        <circle cx="38" cy="36" r="2.4" fill="#8EC5E8" {...o} strokeWidth={1.6} />
      </>
    ),
  },

  // ---------- 生活 ----------
  camera: {
    name: '拍照', g: '生活', r: () => (
      <>
        <rect x="14" y="10.5" width="10" height="7" rx="2" fill="#8FC9F0" {...o} strokeWidth={2} />
        <rect x="5.5" y="15" width="37" height="25" rx="5" fill="#8FC9F0" {...o} />
        <circle cx="24" cy="27.5" r="8.5" fill="#FFFDFB" {...o} />
        <circle cx="24" cy="27.5" r="4.5" fill={L} /><circle cx="25.6" cy="25.9" r="1.4" fill="#fff" />
        <rect x="34" y="19" width="5" height="3" rx="1.2" fill="#FFD45C" stroke={L} strokeWidth={1.4} />
      </>
    ),
  },
  suitcase: {
    name: '旅行', g: '生活', r: () => (
      <>
        <path d="M18.5 15 V11 Q18.5 8.5 21 8.5 H27 Q29.5 8.5 29.5 11 V15" fill="none" {...o} strokeWidth={2.8} />
        <rect x="8.5" y="15" width="31" height="25" rx="4.5" fill="#FFB36B" {...o} />
        <path d="M15.5 15.5 V39.5 M32.5 15.5 V39.5" stroke={L} strokeWidth={1.8} opacity={0.5} />
        <circle cx="14" cy="42.5" r="2" fill={L} /><circle cx="34" cy="42.5" r="2" fill={L} />
        <Face y={27} s={0.8} />
      </>
    ),
  },
  plane: {
    name: '飛機', g: '生活', r: () => (
      <>
        <path d="M20 21 L8.5 13 L5 15.5 L13.5 25 Z" fill="#8EC5E8" {...o} strokeWidth={2} />
        <path d="M23 30 L17.5 41.5 L20.5 42.5 L30 32 Z" fill="#8EC5E8" {...o} strokeWidth={2} />
        <path d="M6 31 Q4 27.5 8 26.5 L35 15 Q42 12 44 15.5 Q45 19 39 22 L12 33 Q8 34.5 6 31 Z" fill="#fff" {...o} />
        <path d="M6.5 31 L3.5 23 L7 22.5 L11 28" fill="#FF8FAB" {...o} strokeWidth={2} />
        <circle cx="33" cy="19.5" r="1.4" fill={L} /><circle cx="28" cy="21.6" r="1.4" fill={L} /><circle cx="23" cy="23.7" r="1.4" fill={L} />
      </>
    ),
  },
  house: {
    name: '我們家', g: '生活', r: () => (
      <>
        <rect x="11.5" y="21" width="25" height="20" rx="2" fill="#FFE3B0" {...o} />
        <path d="M6.5 24 L24 8 L41.5 24 Q41.5 26 39.5 26 H8.5 Q6.5 26 6.5 24 Z" fill="#F58B8B" {...o} />
        <rect x="20.5" y="31" width="7" height="10" rx="1.5" fill="#C9A27E" {...o} strokeWidth={2} />
        <path d="M24 21.5 C21.5 19.8 21 18.2 21.5 17.2 C22 16.2 23.2 16.2 24 17.3 C24.8 16.2 26 16.2 26.5 17.2 C27 18.2 26.5 19.8 24 21.5 Z" fill="#FF6F91" stroke={L} strokeWidth={1.2} />
      </>
    ),
  },
  game: {
    name: '打電動', g: '生活', r: () => (
      <>
        <path d="M14 16 H34 Q42.5 16 42.5 28 Q42.5 37.5 36.5 37.5 Q32.5 37.5 29.5 32 H18.5 Q15.5 37.5 11.5 37.5 Q5.5 37.5 5.5 28 Q5.5 16 14 16 Z" fill="#B9A3E3" {...o} />
        <path d="M15 22.5 V30.5 M11 26.5 H19" stroke={L} strokeWidth={3} strokeLinecap="round" />
        <circle cx="32" cy="23.5" r="2.3" fill="#FF8FAB" stroke={L} strokeWidth={1.4} /><circle cx="36.5" cy="28" r="2.3" fill="#FFD45C" stroke={L} strokeWidth={1.4} />
      </>
    ),
  },
  book: {
    name: '看書', g: '生活', r: () => (
      <>
        <path d="M24 14 Q16 8.5 6.5 11.5 V37 Q16 34 24 39 Q32 34 41.5 37 V11.5 Q32 8.5 24 14 Z" fill="#FFF6E0" {...o} />
        <path d="M24 14 V39" {...o} strokeWidth={2} />
        <path d="M10.5 18 Q15 16.5 20 18 M10.5 23 Q15 21.5 20 23 M10.5 28 Q15 26.5 20 28" fill="none" stroke={L} strokeWidth={1.4} opacity={0.45} strokeLinecap="round" />
        <path d="M33 29.5 C29.5 27 28.8 24.8 29.5 23.4 C30.2 22 32 22 33 23.5 C34 22 35.8 22 36.5 23.4 C37.2 24.8 36.5 27 33 29.5 Z" fill="#FF8FAB" stroke={L} strokeWidth={1.4} />
      </>
    ),
  },
  music: {
    name: '音樂', g: '生活', r: () => (
      <>
        <path d="M17.5 34 V12.5 L36.5 8 V30" fill="none" {...o} strokeWidth={3} />
        <path d="M17.5 17.5 L36.5 13" {...o} strokeWidth={3} />
        <ellipse cx="13.5" cy="35" rx="5.5" ry="4.3" fill="#FF8FAB" {...o} transform="rotate(-15 13.5 35)" />
        <ellipse cx="32.5" cy="31" rx="5.5" ry="4.3" fill="#8EC5E8" {...o} transform="rotate(-15 32.5 31)" />
      </>
    ),
  },
  workout: {
    name: '運動', g: '生活', r: () => (
      <>
        <path d="M12 24 H36" stroke={L} strokeWidth={5.4} strokeLinecap="round" /><path d="M12 24 H36" stroke="#C8C8C8" strokeWidth={2.4} strokeLinecap="round" />
        <rect x="6" y="14" width="7.5" height="20" rx="2.5" fill="#FF8A80" {...o} />
        <rect x="34.5" y="14" width="7.5" height="20" rx="2.5" fill="#FF8A80" {...o} />
        <rect x="2.5" y="18" width="4.5" height="12" rx="1.8" fill="#FFD45C" {...o} strokeWidth={2} />
        <rect x="41" y="18" width="4.5" height="12" rx="1.8" fill="#FFD45C" {...o} strokeWidth={2} />
      </>
    ),
  },
};

export const STICKER_GROUPS = ['心情', '美食', '動物', '天氣', '愛心', '生活'].map((g) => [g, Object.keys(STICKERS).filter((k) => STICKERS[k].g === g)]);
export const AVATAR_STICKERS = ['cat', 'dog', 'bear', 'bunny', 'chick', 'ghost', 'mood-happy', 'mood-love', 'mood-wink', 'boba-milk', 'strawberry', 'peach'];

export function Sticker({ name, size = 32, className = '', title }) {
  const s = STICKERS[name] || STICKERS['mood-happy'];
  return (
    <svg className={`sticker ${className}`} width={size} height={size} viewBox="0 0 48 48" role="img" aria-label={title || s.name}>
      {s.r()}
    </svg>
  );
}

export const stickerName = (k) => STICKERS[k]?.name || '';
