import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Menu, X } from 'lucide-react';
import { logout } from '../store';
import { Logo, Avatar } from './ui';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const nav = useNavigate();
  const home = user?.role === 'recruiter' ? '/recruiter' : '/dashboard';
  const link = ({ isActive }) => `rounded-md px-3 py-2 text-sm font-medium ${isActive ? 'bg-mist text-ink' : 'text-slate hover:text-ink'}`;
  const close = () => setOpen(false);
  const out = () => { dispatch(logout()); close(); nav('/'); };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between">
        <Link to="/" aria-label="Shortlist home" onClick={close}><Logo /></Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          <NavLink to="/jobs" className={link}>Browse jobs</NavLink>
          {(!user || user.role === 'recruiter') && (
            <NavLink to={user ? '/recruiter' : '/signup?role=recruiter'} className={link}>For recruiters</NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link to={home} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-mist">
                <Avatar name={user.name} size={30} />
                <span className="max-w-[9rem] truncate text-sm font-medium">{user.name}</span>
              </Link>
              <button onClick={out} className="btn btn-ghost btn-sm">Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-sm text-ink hover:bg-mist">Log in</Link>
              <Link to="/signup" className="btn btn-dark btn-sm">Create account</Link>
            </>
          )}
        </div>

        <button className="grid h-10 w-10 place-items-center rounded-lg hover:bg-mist md:hidden" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-line bg-paper md:hidden">
          <div className="wrap flex flex-col gap-1 py-3">
            <NavLink to="/jobs" className={link} onClick={close}>Browse jobs</NavLink>
            {(!user || user.role === 'recruiter') && (
              <NavLink to={user ? '/recruiter' : '/signup?role=recruiter'} className={link} onClick={close}>For recruiters</NavLink>
            )}
            {user ? (
              <>
                <NavLink to={home} className={link} onClick={close}>My dashboard</NavLink>
                <button onClick={out} className="rounded-md px-3 py-2 text-left text-sm font-medium text-coral">Log out</button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link to="/login" className="btn btn-ghost" onClick={close}>Log in</Link>
                <Link to="/signup" className="btn btn-dark" onClick={close}>Create account</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
