import { useEffect, useRef, useState } from 'react';

let openSheets = 0;
import { X, Check } from 'lucide-react';
import { Sticker, STICKER_GROUPS, STICKERS } from '../lib/stickers.jsx';
import { ICON_GROUPS, Icon } from '../lib/icons.jsx';
import { SWATCHES } from '../lib/utils.js';

// 底部彈出（手機）／置中對話框（桌機）
export function Sheet({ title, onClose, children, className = '', head, wide }) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const myLevel = ++openSheets;
    const h = (e) => { if (e.key === 'Escape' && myLevel === openSheets) { e.stopPropagation(); closeRef.current?.(); } };
    window.addEventListener('keydown', h);
    document.documentElement.classList.add('no-scroll');
    return () => {
      window.removeEventListener('keydown', h);
      if (--openSheets === 0) document.documentElement.classList.remove('no-scroll');
    };
  }, []);
  return (
    <div className="sheet-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className={`sheet ${wide ? 'wide' : ''} ${className}`} role="dialog" aria-label={title}>
        <div className="sheet-head">
          <h3>{title}</h3>
          {head}
          <button className="icon-btn" onClick={onClose} aria-label="關閉"><X size={20} strokeWidth={2.6} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Avatar({ p, size = 40, ring }) {
  return (
    <span className={`avatar ${ring ? 'ring' : ''}`} style={{ width: size, height: size }}>
      {p?.usePhoto ? <img src={p.photo} alt="" referrerPolicy="no-referrer" /> : <Sticker name={p?.avatar || 'bunny'} size={size * 0.86} />}
    </span>
  );
}

export function Seg({ value, onChange, options, className = '' }) {
  return (
    <div className={`seg ${className}`}>
      {options.map(([v, label]) => (
        <button key={v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{label}</button>
      ))}
    </div>
  );
}

export function Empty({ sticker = 'mood-wink', children, action }) {
  return (
    <div className="empty-card">
      <Sticker name={sticker} size={56} />
      <div>{children}</div>
      {action}
    </div>
  );
}

// 貼圖選擇器（分組分頁）
export function StickerPicker({ value, onChange, compact }) {
  const [group, setGroup] = useState(() => STICKERS[value]?.g || '心情');
  const list = STICKER_GROUPS.find(([g]) => g === group)?.[1] || [];
  return (
    <div className={`sticker-picker ${compact ? 'compact' : ''}`}>
      <div className="chips-row tight">
        {STICKER_GROUPS.map(([g, ks]) => (
          <button key={g} className={`chip ${g === group ? 'on' : ''}`} onClick={() => setGroup(g)}>
            <Sticker name={ks[0]} size={18} /> {g}
          </button>
        ))}
      </div>
      <div className="sticker-grid">
        {list.map((k) => (
          <button key={k} className={`sticker-btn ${value === k ? 'on' : ''}`} onClick={() => onChange(k)} title={STICKERS[k].name}>
            <Sticker name={k} size={compact ? 38 : 44} />
            <small>{STICKERS[k].name}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

// 線條圖示選擇器
export function IconPicker({ value, onChange, color = 'var(--pri)' }) {
  return (
    <div className="icon-picker">
      {ICON_GROUPS.map(([g, list]) => (
        <div key={g}>
          <span className="icon-group">{g}</span>
          <div className="emoji-grid">
            {list.map((k) => (
              <button key={k} className={value === k ? 'on' : ''} style={value === k ? { background: color } : undefined} onClick={() => onChange(k)} aria-label={k}>
                <Icon name={k} size={20} />
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Swatches({ value, onChange }) {
  return (
    <div className="swatches">
      {SWATCHES.map((c) => (
        <button key={c} className={value === c ? 'on' : ''} style={{ background: c }} onClick={() => onChange(c)} aria-label={c}>
          {value === c && <Check size={16} strokeWidth={3} />}
        </button>
      ))}
      <label className="swatch-custom" style={{ background: SWATCHES.includes(value) ? 'conic-gradient(#ff8fab,#ffd97d,#9ad7c9,#8ec5e8,#b9a3e3,#ff8fab)' : value }}>
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  );
}

export function IconBadge({ icon, color, size = 'md' }) {
  return <span className={`icon-badge ${size}`} style={{ background: color }}><Icon name={icon} /></span>;
}

export const Toggle = ({ on, onChange, label }) => (
  <button className={`toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)} role="switch" aria-checked={on} aria-label={label}><i /></button>
);
