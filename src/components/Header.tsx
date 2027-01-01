import { Moon, Sun } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { site } from '../content';
import type { FNode } from '../framework/graph';
import SearchBox from './SearchBox';

interface Props { query: string; results: FNode[]; onQuery: (q: string) => void }

export default function Header(props: Props) {
  const { isDark, toggleTheme } = useTheme();
  const profile = useLocation().pathname.startsWith('/profile');
  return (
    <header className="header">
      <Link to="/" className="brand"><strong>{site.name}</strong><small>{site.role}</small></Link>
      <SearchBox {...props} />
      <nav className="views" aria-label="View">
        <Link to="/" aria-current={profile ? undefined : 'page'}>Framework</Link>
        <Link to="/profile" aria-current={profile ? 'page' : undefined}>Profile</Link>
      </nav>
      <a className="btn prep" href={site.prep.url} target="_blank" rel="noopener noreferrer" aria-label={site.prep.label}>AWS<span className="long"> SAA Prep</span> ↗</a>
      <a className="btn resume" href={site.resume} download>Résumé ↓</a>
      <Link className="btn solid contact" to="/n/contact">Contact</Link>
      <button className="btn" onClick={toggleTheme} aria-label="Toggle theme">{isDark ? <Sun size={16} /> : <Moon size={16} />}</button>
    </header>
  );
}
