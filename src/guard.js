const el = (t) => (t && t.nodeType === 3 ? t.parentElement : t);
const editable = (t) => { const e = el(t); return !!(e && e.closest && e.closest('input,textarea,select,[contenteditable="true"]')); };
document.addEventListener('keydown', (e) => {
  const k = String(e.key || '').toLowerCase();
  const mod = e.ctrlKey || e.metaKey;
  const dev = e.key === 'F12' || (mod && e.shiftKey && ['i', 'j', 'c'].includes(k)) || (mod && k === 'u') || (e.metaKey && e.altKey && ['i', 'j', 'c', 'u'].includes(k));
  const zoom = mod && ['+', '=', '-', '_', '0'].includes(e.key);
  if (dev || zoom) { e.preventDefault(); e.stopPropagation(); }
}, true);
document.addEventListener('contextmenu', (e) => { if (!editable(e.target)) e.preventDefault(); });
document.addEventListener('selectstart', (e) => { if (!editable(e.target)) e.preventDefault(); });
document.addEventListener('dragstart', (e) => e.preventDefault());
['gesturestart', 'gesturechange', 'gestureend'].forEach((n) => document.addEventListener(n, (e) => e.preventDefault()));
document.addEventListener('touchmove', (e) => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
document.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
