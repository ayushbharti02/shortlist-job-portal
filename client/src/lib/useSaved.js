import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { api, errMsg } from './api';
import { notify, setSaved } from '../store';

export function useSaved() {
  const dispatch = useDispatch();
  const nav = useNavigate();
  const loc = useLocation();
  const user = useSelector((s) => s.auth.user);
  const saved = new Set(user?.savedJobs || []);

  const toggle = async (id) => {
    if (!user) return nav('/login', { state: { from: loc.pathname + loc.search } });
    if (user.role !== 'candidate') return dispatch(notify('Saving jobs is for candidate accounts.', 'info'));
    try {
      const { data } = await api.post(`/users/saved/${id}`);
      dispatch(setSaved(data.savedJobs));
      dispatch(notify(data.saved ? 'Saved to your list.' : 'Removed from your list.'));
    } catch (e) {
      dispatch(notify(errMsg(e), 'error'));
    }
  };
  return { saved, toggle, user };
}
