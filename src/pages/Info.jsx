import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

function BackBtn() {
  const nav = useNavigate();
  const loc = useLocation();
  return <button type="button" className="iback" aria-label="Back" onClick={() => (loc.key !== 'default' ? nav(-1) : nav('/account'))}><ArrowLeft size={20} /></button>;
}
const Page = ({ title, children }) => <article className="doc"><div className="pghd"><BackBtn /><h1 className="h1">{title}</h1></div><small className="muted">Last updated: November 30, 2026</small>{children}</article>;
export const About = () => (
  <Page title="About ZYNQUI">
    <p>ZYNQUI builds web apps for shopping, communication, entertainment, business and reading. This store is the one place to find every ZYNQUI app, open it, install it on your phone and tell us what you think.</p>
    <h2>What you can do here</h2>
    <p>Browse apps, read announcements, rate and review each app from 1 to 5 stars, and send a ticket if something is not working.</p>
    <h2>Contact</h2><p>Use Support in the menu and we will reply on your ticket.</p>
  </Page>
);
export const Privacy = () => (
  <Page title="Privacy Policy">
    <h2>What we collect</h2><p>Your email, username and password (stored securely by our authentication provider), the reviews you write, and the tickets you send. We do not collect payment details in this store.</p>
    <h2>How we use it</h2><p>To sign you in, show your username next to your reviews, answer your tickets and keep the store safe. We do not sell your data or show ads.</p>
    <h2>Where it is stored</h2><p>Data is stored with Supabase. Access is limited by database rules so people can only read or change what they are allowed to.</p>
    <h2>Your choices</h2><p>You can edit or delete your reviews at any time. To delete your account or data, send a ticket from Support.</p>
  </Page>
);
export const Terms = () => (
  <Page title="Terms of Use">
    <h2>Using the store</h2><p>By using this store you agree to use it lawfully and not to disrupt it or other people.</p>
    <h2>Accounts</h2><p>Keep your password private. You are responsible for activity on your account. We may suspend accounts that abuse the store.</p>
    <h2>Reviews and tickets</h2><p>Be honest and respectful. We may hide reviews that contain abuse, spam or private information. Do not send false reports.</p>
    <h2>Apps</h2><p>Each app may have its own terms. App details can change as apps are updated. The store is provided as is.</p>
    <h2>Changes</h2><p>We may update these terms. Continued use means you accept the new version.</p>
  </Page>
);
