import { useEffect, useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import { supabase } from './supabase';
import { useAuth } from './auth';
import { useToast, grad } from './ui';
import { cld, uploadAvatar, WEEK } from './avatar';

const left = (ms) => {
  if (ms < 3600000) { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + 'm ' + String(s % 60).padStart(2, '0') + 's'; }
  const m = Math.ceil(ms / 60000);
  const d = Math.floor(m / 1440); const h = Math.floor((m % 1440) / 60);
  return (d ? d + 'd ' : '') + h + 'h ' + (m % 60) + 'm';
};

export default function AvatarEditor({ name }) {
  const { profile, refresh } = useAuth();
  const show = useToast();
  const pick = useRef(null);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now());
  const next = profile && profile.avatar_changed_at ? new Date(profile.avatar_changed_at).getTime() + WEEK : 0;
  const rem = next - now;
  const locked = rem > 0;
  const fast = locked && rem < 3600000;
  useEffect(() => { setNow(Date.now()); }, [next]);
  useEffect(() => {
    if (!locked) return undefined;
    const t = setInterval(() => setNow(Date.now()), fast ? 1000 : 30000);
    return () => clearInterval(t);
  }, [locked, fast]);
  const choose = () => {
    if (busy) return;
    if (locked) return show('You can change your photo again in ' + left(rem), 'info');
    if (pick.current) pick.current.click();
  };
  const onFile = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (!/^image\//.test(f.type)) return show('Choose an image file.', 'error');
    if (f.size > 10 * 1048576) return show('Photo must be under 10 MB.', 'error');
    if (!window.confirm('Use this photo? You can only change it once every 7 days.')) return;
    setBusy(true);
    try {
      const url = await uploadAvatar(f);
      const { data, error } = await supabase.rpc('set_avatar', { p_url: url });
      if (error) throw new Error(error.message);
      if (!data || !data.ok) throw new Error((data && data.error) || 'Could not save the photo.');
      refresh();
      show('Profile photo updated', 'ok');
    } catch (er) { show(er.message || 'Something went wrong.', 'error'); }
    setBusy(false);
  };
  return (
    <div className="pf-avwrap">
      <button type="button" className={'pf-av pf-avbtn' + (busy ? ' busy' : '')} style={{ background: grad(name) }} onClick={choose} aria-label="Change profile photo" disabled={busy}>
        {profile && profile.avatar_url ? <img src={cld(profile.avatar_url, 76)} alt="" /> : (name || '?')[0].toUpperCase()}
        {!locked && <span className="pf-cam"><Camera size={14} /></span>}
      </button>
      <input ref={pick} type="file" accept="image/*" style={{ display: 'none' }} onChange={onFile} />
      <span className="pf-avnote">{busy ? 'Uploading...' : locked ? 'Change again in ' + left(rem) : 'Tap to change'}</span>
    </div>
  );
}
