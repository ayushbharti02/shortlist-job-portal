import { Suspense, lazy, useEffect } from 'react';
import { Link, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { api } from './lib/api';
import { logout, setReady, setUser } from './store';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import { PageLoader, Toaster } from './components/ui';
import Landing from './pages/Landing';
import Jobs from './pages/Jobs';
import JobDetail from './pages/JobDetail';
import { Login, Signup } from './pages/Auth';
import CandidateDashboard from './pages/CandidateDashboard';
const RecruiterLayout = lazy(() => import('./pages/recruiter/RecruiterLayout'));
const Overview = lazy(() => import('./pages/recruiter/Overview'));
const MyJobs = lazy(() => import('./pages/recruiter/MyJobs'));
const JobForm = lazy(() => import('./pages/recruiter/JobForm'));
const Applicants = lazy(() => import('./pages/recruiter/Applicants'));
const CompanySettings = lazy(() => import('./pages/recruiter/CompanySettings'));

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function Shell() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1"><Suspense fallback={<PageLoader />}><Outlet /></Suspense></main>
      <Footer />
    </div>
  );
}

function NotFound() {
  return (
    <div className="wrap py-24 text-center">
      <h1 className="text-5xl font-bold">This page isn't on the list.</h1>
      <p className="mt-3 text-slate">The link may be old, or the job may have been removed.</p>
      <Link to="/jobs" className="btn btn-primary mt-6">Browse open jobs</Link>
    </div>
  );
}

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    let token = null;
    try { token = localStorage.getItem('sl_token'); } catch { /* ignore */ }
    if (!token) { dispatch(setReady()); return; }
    api.get('/auth/me')
      .then(({ data }) => dispatch(setUser(data.user)))
      .catch((e) => (e?.response?.status === 401 ? dispatch(logout()) : dispatch(setReady())));
  }, [dispatch]);

  return (
    <>
      <ScrollTop />
      <Toaster />
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Landing />} />
          <Route path="jobs" element={<Jobs />} />
          <Route path="jobs/:id" element={<JobDetail />} />
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
          <Route element={<ProtectedRoute role="candidate" />}>
            <Route path="dashboard" element={<CandidateDashboard />} />
          </Route>
          <Route element={<ProtectedRoute role="recruiter" />}>
            <Route path="recruiter" element={<RecruiterLayout />}>
              <Route index element={<Overview />} />
              <Route path="jobs" element={<MyJobs />} />
              <Route path="jobs/new" element={<JobForm />} />
              <Route path="jobs/:id/edit" element={<JobForm />} />
              <Route path="jobs/:id/applicants" element={<Applicants />} />
              <Route path="company" element={<CompanySettings />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
