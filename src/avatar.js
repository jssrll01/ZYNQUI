const CLOUD = 'bvw3okdf';
const PRESET = 'xmarket_user_profile';
export const WEEK = 7 * 86400000;
export const cld = (url, size) => (url && url.indexOf('/image/upload/') > -1 ? url.replace('/image/upload/', '/image/upload/c_fill,g_auto,w_' + size * 2 + ',h_' + size * 2 + ',f_auto,q_auto/') : url);
function square(file, side = 512) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const src = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(src);
      const s = Math.min(img.naturalWidth, img.naturalHeight);
      const sx = (img.naturalWidth - s) / 2;
      const sy = (img.naturalHeight - s) / 2;
      const out = Math.min(side, s);
      const c = document.createElement('canvas');
      c.width = out; c.height = out;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, out, out);
      ctx.drawImage(img, sx, sy, s, s, 0, 0, out, out);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not process the photo'))), 'image/jpeg', 0.85);
    };
    img.onerror = () => { URL.revokeObjectURL(src); reject(new Error('Could not read the photo')); };
    img.src = src;
  });
}
export async function uploadAvatar(file) {
  const blob = await square(file);
  const fd = new FormData();
  fd.append('file', blob, 'avatar.jpg');
  fd.append('upload_preset', PRESET);
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 60000);
  try {
    const res = await fetch('https://api.cloudinary.com/v1_1/' + CLOUD + '/image/upload', { method: 'POST', body: fd, signal: ctrl.signal });
    const j = await res.json().catch(() => ({}));
    if (!res.ok || !j.secure_url) throw new Error((j.error && j.error.message) || 'Upload failed');
    return j.secure_url;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('Upload timed out');
    throw e;
  } finally { clearTimeout(t); }
}
