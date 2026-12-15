import { configureStore, createSlice } from '@reduxjs/toolkit';

const auth = createSlice({
  name: 'auth',
  initialState: { user: null, ready: false },
  reducers: {
    setUser(s, a) { s.user = a.payload; s.ready = true; },
    setReady(s) { s.ready = true; },
    setSaved(s, a) { if (s.user) s.user.savedJobs = a.payload; },
    logout(s) {
      s.user = null;
      s.ready = true;
      try { localStorage.removeItem('sl_token'); } catch { /* ignore */ }
    },
  },
});

const ui = createSlice({
  name: 'ui',
  initialState: { toasts: [] },
  reducers: {
    addToast(s, a) { s.toasts.push(a.payload); },
    removeToast(s, a) { s.toasts = s.toasts.filter((t) => t.id !== a.payload); },
  },
});

export const { setUser, setReady, setSaved, logout } = auth.actions;
export const { addToast, removeToast } = ui.actions;

export const notify = (msg, type = 'success') => (dispatch) => {
  const id = Date.now() + Math.random();
  dispatch(addToast({ id, msg, type }));
  setTimeout(() => dispatch(removeToast(id)), 4200);
};

export const store = configureStore({ reducer: { auth: auth.reducer, ui: ui.reducer } });
