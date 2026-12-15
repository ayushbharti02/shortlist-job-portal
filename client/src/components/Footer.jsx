import { Link } from 'react-router-dom';
import { Logo } from './ui';

export default function Footer() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="wrap grid gap-10 py-12 md:grid-cols-[1.4fr,1fr,1fr,1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-slate">A job portal built around one idea: you should always know where you stand.</p>
        </div>
        <FooterCol title="Candidates" links={[['Browse jobs', '/jobs'], ['Create account', '/signup'], ['Log in', '/login']]} />
        <FooterCol title="Recruiters" links={[['Start hiring', '/signup?role=recruiter'], ['Recruiter login', '/login']]} />
        <FooterCol title="Explore" links={[['Remote roles', '/jobs?mode=Remote'], ['Internships', '/jobs?type=Internship'], ['Freshers', '/jobs?exp=0']]} />
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-slate">© {new Date().getFullYear()} Shortlist. Built as a MERN portfolio project.</div>
    </footer>
  );
}

function FooterCol({ title, links }) {
  return (
    <div>
      <h4 className="text-sm font-semibold">{title}</h4>
      <ul className="mt-3 space-y-2 text-sm text-slate">
        {links.map(([t, to]) => (
          <li key={t}><Link to={to} className="hover:text-ink">{t}</Link></li>
        ))}
      </ul>
    </div>
  );
}
