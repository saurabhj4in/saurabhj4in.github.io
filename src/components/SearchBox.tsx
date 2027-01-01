import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { graph } from '../content';
import { grouped, type FNode } from '../framework/graph';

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
  const groups = useMemo(() => grouped(graph, results), [results]);
  const shown = useMemo(() => groups.flatMap((g) => g.items), [groups]);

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
    navigate(`/n/${n.id}`);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (query) onQuery(''); else input.current?.blur();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (shown.length) setActive((a) => (a + (e.key === 'ArrowDown' ? 1 : shown.length - 1)) % shown.length);
    } else if (e.key === 'Enter' && shown[active]) {
      e.preventDefault();
      select(shown[active]);
    }
  };

  return (
    <div className="search">
      <input
        ref={input} value={query} type="text" role="combobox" autoComplete="off" spellCheck={false}
        aria-label="Search the framework" aria-expanded={expanded} aria-controls="results" aria-autocomplete="list"
        aria-activedescendant={expanded && shown[active] ? `result-${active}` : undefined}
        placeholder="Search…"
        onChange={(e) => onQuery(e.target.value)} onKeyDown={onKeyDown}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      />
      {query
        ? <button type="button" className="clear" aria-label="Clear search" onClick={() => { onQuery(''); input.current?.focus(); }}>✕</button>
        : <kbd aria-hidden="true">/</kbd>}
      <div className="results" hidden={!expanded}>
        <div id="results" role="listbox" aria-label="Search results">
          {groups.map((g) => (
            <div key={g.name} role="group" aria-label={g.name}>
              <h4 aria-hidden="true">{g.name}{g.more > 0 && <span> · {g.more} more, keep typing</span>}</h4>
              {g.items.map((n) => {
                const i = shown.indexOf(n);
                return (
                  <div key={n.id} id={`result-${i}`} role="option" aria-selected={i === active} className="result"
                    onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setActive(i)} onClick={() => select(n)}>
                    {mark(n.title, query)}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <p role="status">{results.length
          ? `${results.length} result${results.length > 1 ? 's' : ''}`
          : expanded ? `Nothing matches “${query.trim()}”. Try AWS, VAPT or ISO 27001.` : ''}</p>
      </div>
    </div>
  );
}
