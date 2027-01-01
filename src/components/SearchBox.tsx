import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { graph } from '../content';
import type { FNode } from '../framework/graph';

const mark = (text: string, query: string): ReactNode => {
  const words = query.trim().split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).filter(Boolean);
  if (!words.length) return text;
  return text.split(new RegExp(`(${words.join('|')})`, 'gi')).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
};

interface Props { query: string; results: FNode[]; onQuery: (q: string) => void }

export default function SearchBox({ query, results, onQuery }: Props) {
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(false);
  const expanded = focused && query.trim() !== '';

  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== '/' || (e.target as HTMLElement).closest('input, textarea')) return;
      e.preventDefault();
      input.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const select = (n: FNode) => {
    onQuery('');
    input.current?.blur();
    navigate(n.id === 'me' ? '/' : `/n/${n.id}`);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (query) onQuery(''); else input.current?.blur();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length) setActive((a) => (a + (e.key === 'ArrowDown' ? 1 : results.length - 1)) % results.length);
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault();
      select(results[active]);
    }
  };

  return (
    <div className="search">
      <input
        ref={input} value={query} type="text" role="combobox" autoComplete="off" spellCheck={false}
        aria-label="Search the framework" aria-expanded={expanded} aria-controls="results" aria-autocomplete="list"
        aria-activedescendant={expanded && results[active] ? `result-${active}` : undefined}
        placeholder="Search skills, projects, certifications…"
        onChange={(e) => onQuery(e.target.value)} onKeyDown={onKeyDown}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      />
      {query
        ? <button type="button" className="clear" aria-label="Clear search" onClick={() => { onQuery(''); input.current?.focus(); }}>✕</button>
        : <kbd aria-hidden="true">/</kbd>}
      <div className="results" hidden={!expanded}>
        <ul id="results" role="listbox" aria-label="Search results">
          {results.map((n, i) => (
            <li key={n.id} id={`result-${i}`} role="option" aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setActive(i)} onClick={() => select(n)}>
              <strong>{mark(n.title, query)}</strong>
              <span>{graph.path(n.id).slice(1, -1).map((p) => p.title).join(' › ')}</span>
            </li>
          ))}
        </ul>
        <p role="status">{results.length
          ? `${results.length} result${results.length > 1 ? 's' : ''} · ↑↓ to move, Enter to open`
          : expanded ? `Nothing matches “${query.trim()}”. Try AWS, VAPT or ISO 27001.` : ''}</p>
      </div>
    </div>
  );
}
