import { useMemo, useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { graph } from './content';
import { search } from './framework/graph';
import FrameworkView from './framework/FrameworkView';
import Header from './components/Header';
import Profile from './pages/Profile';

function Shell() {
  const [query, setQuery] = useState('');
  const results = useMemo(() => search(graph, query), [query]);
  const matches = useMemo(() => results.map((n) => n.id), [results]);
  const profile = useLocation().pathname.startsWith('/profile');
  return (
    <div className={profile ? 'app' : 'app full'}>
      <button type="button" className="skip" onClick={() => document.getElementById('main')?.focus()}>Skip to content</button>
      <Header query={query} results={results} onQuery={setQuery} />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<FrameworkView matches={matches} />} />
          <Route path="/n/*" element={<FrameworkView matches={matches} />} />
          <Route path="/profile/:section?" element={<Profile />} />
          {/* addresses from the previous site */}
          <Route path="/blog" element={<Navigate to="/n/writing" replace />} />
          <Route path="/contact" element={<Navigate to="/n/contact/email-message-form" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <HashRouter>
        <Shell />
      </HashRouter>
    </ThemeProvider>
  );
}
