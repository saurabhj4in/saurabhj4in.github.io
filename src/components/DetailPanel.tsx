import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { graph, site } from '../content';
import type { FNode } from '../framework/graph';
import ContactForm from './ContactForm';

const GROUPS: Record<string, string> = {
  experience: 'Used at', projects: 'Projects', credentials: 'Certifications', writing: 'Articles', about: 'Also mentioned in',
};

export default function DetailPanel({ node, onClose, modal }: { node: FNode; onClose: () => void; modal: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    setCopied(false);
    ref.current?.scrollTo(0, 0);
    if (modal) ref.current?.focus();
  }, [node.id, modal]);

  const groups = new Map<string, FNode[]>();
  for (const r of graph.related(node.id)) {
    const key = graph.branch(r.id);
    const name = GROUPS[key] ?? 'Related skills';
    (groups.get(name) ?? groups.set(name, []).get(name)!).push(r);
  }
  const isSkill = node.level !== undefined;

  // The full-screen sheet on phones keeps focus inside itself.
  const trap = (e: KeyboardEvent) => {
    if (!modal || e.key !== 'Tab') return;
    const all = [...ref.current!.querySelectorAll<HTMLElement>('a[href], button, input:not([type=hidden]), textarea')].filter((el) => el.tabIndex >= 0);
    const edge = e.shiftKey ? all[0] : all[all.length - 1];
    if (document.activeElement === edge || document.activeElement === ref.current) {
      e.preventDefault();
      (e.shiftKey ? all[all.length - 1] : all[0]).focus();
    }
  };

  return (
    <>
      {modal && <div className="scrim" onClick={onClose} />}
      <aside ref={ref} className="panel" tabIndex={-1} onKeyDown={trap}
        role={modal ? 'dialog' : 'complementary'} aria-modal={modal || undefined} aria-labelledby="panel-title">
        <button className="x" onClick={onClose} aria-label="Close details">✕</button>
        <small>{isSkill ? 'Skill' : graph.path(node.id)[1].title}</small>
        <h2 id="panel-title">{node.title}</h2>
        {node.level && <span className="chip">Self-rated: {node.level}</span>}
        {node.meta && <ul className="meta">{node.meta.map((m) => <li key={m}>{m}</li>)}</ul>}
        {node.media?.map((src) => <img key={src} src={src} alt="" loading="lazy" className={node.id.startsWith('writing/') ? 'cover' : 'badge'} />)}
        {node.description && node.id !== 'contact/email-message-form' && <p>{node.description}</p>}
        {node.body && (node.body.length > 1
          ? <ul>{node.body.map((b) => <li key={b}>{b}</li>)}</ul>
          : <p>{node.body[0]}</p>)}
        {node.tags && <p className="tags">{node.tags.map((t) => <span key={t} className="chip">{t}</span>)}</p>}
        {node.links && (
          <p className="actions">{node.links.map((l) => (
            <a key={l.url} className="btn solid" href={l.url}
              {...(l.url.startsWith('mailto:') ? {} : l.url === site.resume ? { download: true } : { target: '_blank', rel: 'noopener noreferrer' })}>
              {l.label}
            </a>
          ))}</p>
        )}
        {node.id === 'contact/email-message-form' && <><p>{node.description}</p><ContactForm /></>}
        {[...groups].map(([name, list]) => (
          <section key={name}>
            <h3>{name}</h3>
            <ul>{list.map((r) => (
              <li key={r.id}>
                <Link to={`/n/${r.id}`}>{name === 'Used at' ? `${graph.byId.get(r.parentId!)!.title} · ` : ''}{r.title}</Link>
              </li>
            ))}</ul>
          </section>
        ))}
        {isSkill && !groups.size && <p className="muted">No role, project or article on this site names this skill yet.</p>}
        <button className="copy" onClick={() => navigator.clipboard.writeText(window.location.href).then(() => setCopied(true))}>
          {copied ? 'Link copied' : 'Copy link to this node'}
        </button>
      </aside>
    </>
  );
}
