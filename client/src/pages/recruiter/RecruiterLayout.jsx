import { NavLink, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { BarChart3, Briefcase, PlusSquare, Building2 } from 'lucide-react';
import { CompanyMark } from '../../components/ui';

const LINKS = [
  ['/recruiter', 'Overview', BarChart3, true],
  ['/recruiter/jobs', 'My jobs', Briefcase, false],
  ['/recruiter/jobs/new', 'Post a job', PlusSquare, true],
  ['/recruiter/company', 'Company', Building2, false],
];

export default function RecruiterLayout() {
  const user = useSelector((s) => s.auth.user);
  const cls = ({ isActive }) => `flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-ink text-white' : 'text-slate hover:bg-mist hover:text-ink'}`;
  return (
    <div className="wrap grid gap-8 py-8 lg:grid-cols-[220px,1fr] lg:py-12">
      <aside>
        <div className="mb-4 hidden items-center gap-3 lg:flex">
          <CompanyMark name={user.company?.name} size={40} />
          <div className="min-w-0">
            <p className="truncate font-display font-semibold">{user.company?.name}</p>
            <p className="text-xs text-slate">Recruiter workspace</p>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible" aria-label="Recruiter">
          {LINKS.map(([to, label, Icon, end]) => (
            <NavLink key={to} to={to} end={end} className={cls}><Icon size={17} /> {label}</NavLink>
          ))}
        </nav>
      </aside>
      <section className="min-w-0"><Outlet /></section>
    </div>
  );
}
