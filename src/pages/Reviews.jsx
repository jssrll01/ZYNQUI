import { useEffect, useState } from 'react';
import { MessageSquareText } from 'lucide-react';
import { supabase } from '../supabase';
import { useApps } from './Store';
import { ReviewBox } from './AppPage';
import { ReviewItem, Skeleton, Empty, AppIcon } from '../ui';

export default function Reviews() {
  const { apps } = useApps();
  const [sel, setSel] = useState('all');
  const [latest, setLatest] = useState(null);
  useEffect(() => { supabase.from('reviews_view').select('*').order('created_at', { ascending: false }).limit(50).then(({ data }) => setLatest(data || [])); }, []);
  const app = (apps || []).find((a) => a.id === sel);
  return (
    <>
      <h1 className="h1">Reviews</h1>
      <p className="muted">Read what people say, or pick an app to rate it from 1 to 5 stars and write your own review.</p>
      <div className="chips"><button className={'chip' + (sel === 'all' ? ' on' : '')} onClick={() => setSel('all')}>Latest</button>
        {(apps || []).map((a) => <button key={a.id} className={'chip' + (sel === a.id ? ' on' : '')} onClick={() => setSel(a.id)}>{a.name}</button>)}</div>
      {app ? <><div className="head sm"><AppIcon app={app} size={48} /><h2>{app.name}</h2></div><ReviewBox app={app} /></>
        : latest === null ? <Skeleton h={100} />
        : latest.length ? <div className="stack">{latest.map((r) => <ReviewItem key={r.id} r={r} showApp />)}</div>
        : <Empty icon={MessageSquareText} title="No reviews yet" text="Pick an app above and be the first to review it." />}
    </>
  );
}
