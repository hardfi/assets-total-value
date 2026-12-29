import React, { useEffect, useState } from 'react';
import { Routes, Route, BrowserRouter as Router } from 'react-router-dom';

import './App.css';
import supabase from './api/supabase';
import { Login } from './components/Login';
import Shopping from './components/Shopping';

import { AuthSession } from '@supabase/supabase-js';
import 'primeicons/primeicons.css';
import { ProgressSpinner } from 'primereact/progressspinner';
import 'primereact/resources/primereact.min.css';
import 'primereact/resources/themes/lara-light-indigo/theme.css';

// supabase-js keeps the login under this key. Its presence means a session may
// still be recoverable even when session() is empty, i.e. the short-lived
// access token expired and a refresh is in flight.
const hasStoredSession = () => {
  try {
    return !!localStorage.getItem('supabase.auth.token');
  } catch {
    return false;
  }
};

// A failed refresh drops the stored session without emitting any auth event,
// so after this long we stop waiting and fall back to the login screen.
const RESTORE_TIMEOUT_MS = 8000;

function App() {
  const [session, setSession] = useState<AuthSession | null>(() => supabase.auth.session());
  // Without this, opening the app an hour after the last visit would flash the
  // login form until the background token refresh lands.
  const [restoring, setRestoring] = useState<boolean>(
    () => !supabase.auth.session() && hasStoredSession(),
  );

  useEffect(() => {
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setRestoring(false);
    });

    // The refresh starts when the client is created, before this effect runs,
    // so it may already have finished; pick up anything we missed.
    const current = supabase.auth.session();
    if (current) {
      setSession(current);
      setRestoring(false);
    }

    const fallback = setTimeout(() => {
      setSession(supabase.auth.session());
      setRestoring(false);
    }, RESTORE_TIMEOUT_MS);

    return () => {
      subscription?.unsubscribe();
      clearTimeout(fallback);
    };
  }, []);

  if (!session) {
    return restoring ? (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <ProgressSpinner />
      </div>
    ) : (
      <Login />
    );
  }

  return (
    <div className="App" style={{ display: 'flex', justifyContent: 'center', minHeight: '100vh' }}>
      <Router>
        <Routes>
          {/*<Route path="/" element={<Homepage />} />*/}
          <Route path="/" element={<Shopping />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;
