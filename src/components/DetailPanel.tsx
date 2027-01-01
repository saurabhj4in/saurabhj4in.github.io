import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { graph, site } from '../content';
import type { FNode } from '../framework/graph';
import ContactForm from './ContactForm';
import { Badges, Certificate } from './Cards';

const GROUPS: Record<string, string> = {
  experience: 'Used at', projects: 'Projects', credentials: 'Certifications', writing: 'Articles', skills: 'Related skills',
};
const out = { target: '_blank', rel: 'noopener noreferrer' };

function Articles() {
  const posts = graph.shown('writing');
  const categories = ['All', ...new Set(posts.map((p) => p.tags![0]))];
  const [category, setCategory] = useState('All');
  return (
    <>
      <div className="filters" role="group" aria-label="Filter articles">
        {categories.map((c) => <button key={c} className="chip" aria-pressed={c === category} onClick={() => setCategory(c)}>{c}</button>)}
      </div>
      <ul className="list">
        {posts.filter((p) => category === 'All' || p.tags![0] === category).map((p) => (
          <li key={p.id}>
            {p.links ? <a href={p.links[0].url} {...out}>{p.title} ↗</a> : <Link to={`/n/${p.id}`}>{p.title}</Link>}
            <small>{p.meta![0]} · {p.tags![0]}</small>
          </li>
        ))}
      </ul>
    </>
  );
}

function Body({ node }: { node: FNode }) {
  if (node.id === 'writing') return <Articles />;
  if (node.id === 'credentials') return <Badges />;
  if (node.issuer) return <Certificate cert={node} />;
  if (node.id === 'skills/other') {
    const rest = graph.nodes.filter((n) => n.level !== undefined && !graph.inTree(n));
    return (
      <>
        <p className="muted">Skills without enough on this site to show for a node of their own.</p>
        {[...new Set(rest.map((s) => s.group!))].map((group) => (
          <section key={group}>
            <h3>{group}</h3>
            <p>{rest.filter((s) => s.group === group).map((s, i) => (
              <span key={s.id}>{i > 0 && ', '}{graph.related(s.id).length ? <Link to={`/n/${s.id}`}>{s.title}</Link> : s.title}</span>
            ))}</p>
          </section>
        ))}
      </>
    );
  }

  const groups = new Map<string, FNode[]>();
  for (const r of graph.related(node.id)) {
    const name = GROUPS[graph.branch(r.id)];
    if (name) (groups.get(name) ?? groups.set(name, []).get(name)!).push(r);
  }
  const parts = graph.children(node.id).filter((n) => n.hidden);
  return (
    <>
      {node.level && <span className="chip">Self-rated: {node.level}</span>}
      {node.meta && <ul className="meta">{node.meta.map((m) => <li key={m}>{m}</li>)}</ul>}
      {node.media?.map((src) => <img key={src} src={src} alt="" loading="lazy" className={node.id.startsWith('writing/') ? 'cover' : 'badge'} />)}
      {node.description && node.id !== 'contact' && <p>{node.description}</p>}
      {node.body && (node.id !== 'about' && node.body.length > 1
        ? <ul>{node.body.map((b) => <li key={b}>{b}</li>)}</ul>
        : node.body.map((b) => <p key={b}>{b}</p>))}
      {node.tags && <p className="tags">{node.tags.map((t) => <span key={t} className="chip">{t}</span>)}</p>}
      {parts.length > 0 && <ol className="list">{parts.map((p) => <li key={p.id}><a href={p.links![0].url} {...out}>{p.title} ↗</a></li>)}</ol>}
      {node.links && (
        <p className="actions">{node.links.map((l) => <a key={l.url} className="btn solid" href={l.url} {...out}>{l.label}</a>)}</p>
      )}
      {node.entries && (
        <section>
          <h3>Education</h3>
          {node.entries.map((e) => (
            <div key={e.title}>
              <h4>{e.title}</h4>
              <small>{e.meta.join(' · ')}</small>
              <p>{e.description}</p>
              <ul>{e.body.map((b) => <li key={b}>{b}</li>)}</ul>
            </div>
          ))}
        </section>
      )}
      {node.id === 'about' && <p className="actions"><Link className="btn solid" to="/n/contact">Get in touch</Link></p>}
      {node.id === 'contact' && (
        <>
          <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
          <ContactForm />
          <h3>Elsewhere</h3>
          <ul>{node.contacts!.map((c) => <li key={c.url}><a href={c.url} {...out}>{c.label}</a></li>)}</ul>
        </>
      )}
      {[...groups].map(([name, list]) => (
        <section key={name}>
          <h3>{name}</h3>
          <ul className={name === 'Related skills' ? 'related' : undefined}>{list.map((r) => <li key={r.id}><Link to={`/n/${r.id}`}>{r.title}</Link></li>)}</ul>
        </section>
      ))}
      {node.level !== undefined && !groups.size && <p className="muted">No role, project or article on this site names this skill yet.</p>}
    </>
  );
}

export default function DetailPanel({ node, onClose, modal }: { node: FNode; onClose: () => void; modal: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const [tall, setTall] = useState(false);
  useEffect(() => {
    setCopied(false);
    setTall(false);
    ref.current?.scrollTo(0, 0);
    if (modal) ref.current?.focus();
  }, [node.id, modal]);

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
      <aside ref={ref} className={`panel${tall ? ' tall' : ''}`} tabIndex={-1} onKeyDown={trap}
        role={modal ? 'dialog' : 'complementary'} aria-modal={modal || undefined} aria-labelledby="panel-title">
        <button className="x" onClick={onClose} aria-label="Close details">✕</button>
        <button className="grow" onClick={() => setTall(!tall)} aria-expanded={tall}>{tall ? 'Show less' : 'Show more'}</button>
        <h2 id="panel-title">{node.id === 'about' ? site.name : node.title}</h2>
        <Body node={node} />
        <button className="copy" onClick={() => navigator.clipboard.writeText(window.location.href).then(() => setCopied(true))}>
          {copied ? 'Link copied' : 'Copy link'}
        </button>
      </aside>
    </>
  );
}
