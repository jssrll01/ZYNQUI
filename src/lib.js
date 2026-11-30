const T = 'Asia/Manila';
export const when = (d) => (d ? new Date(d).toLocaleDateString('en-PH', { timeZone: T, year: 'numeric', month: 'short', day: 'numeric' }) : '');
export const whenFull = (d) => (d ? new Date(d).toLocaleString('en-PH', { timeZone: T, year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');
export const ago = (d) => { const s = (Date.now() - new Date(d)) / 1000; if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + 'm ago'; if (s < 86400) return Math.floor(s / 3600) + 'h ago'; if (s < 2592000) return Math.floor(s / 86400) + 'd ago'; return when(d); };
export const clean = (s) => String(s || '').replace(/[%_,()*\\]/g, ' ').trim();
