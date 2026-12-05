import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export default function Dropdown({ value, onChange, options, label }) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const box = useRef(null);
  const cur = options.find((o) => o.value === value) || options[0];
  useEffect(() => {
    if (!open) return undefined;
    const off = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', off);
    return () => document.removeEventListener('pointerdown', off);
  }, [open]);
  const pick = (v) => { onChange(v); setOpen(false); };
  const key = (e) => {
    if (e.key === 'Escape') { setOpen(false); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setHi((h) => Math.min(h + 1, options.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
    if (e.key === 'Enter' && open) { e.preventDefault(); pick(options[hi].value); }
  };
  return (
    <div className="dd" ref={box} onKeyDown={key}>
      <button type="button" className="dd-btn" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={() => { setHi(Math.max(0, options.indexOf(cur))); setOpen(!open); }}>
        <span>{cur ? cur.label : ''}</span><ChevronDown size={18} />
      </button>
      {open ? (
        <ul className="dd-list" role="listbox">
          {options.map((o, i) => (
            <li key={o.value} role="option" aria-selected={o.value === value} className={(i === hi ? 'hi ' : '') + (o.value === value ? 'on' : '')} onPointerEnter={() => setHi(i)} onClick={() => pick(o.value)}>
              <span>{o.label}</span>{o.value === value ? <Check size={16} /> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
