import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { graph, site } from '../content';
import type { FNode } from '../framework/graph';
import ContactForm from '../components/ContactForm';

const kids = graph.children;
const leaves = (id: string): FNode[] => kids(id).flatMap((n) => (n.type === 'category' ? leaves(n.id) : [n]));
const Ext = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
);
const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });

function Writing() {
  const posts = leaves('writing').sort((a, b) => b.meta![0].localeCompare(a.meta![0]));
  const categories = ['All', ...kids('writing').map((c) => c.title)];
  const [category, setCategory] = useState('All');
  const shown = category === 'All' ? posts : posts.filter((p) => p.tags![0] === category);
  return (
    <>
      <p>{site.blogIntro}</p>
      <div className="filters" role="group" aria-label="Filter articles">
        {categories.map((c) => <button key={c} className="chip" aria-pressed={c === category} onClick={() => setCategory(c)}>{c}</button>)}
      </div>
      <div className="grid three">
        {shown.map((p) => (
          <article key={p.id} className={`card${p.featured && category === 'All' ? ' featured' : ''}`}>
            <img src={p.media![0]} alt="" loading="lazy" />
            <small>{p.tags![0]}{p.featured ? ' · Featured' : ''}</small>
            <h3><Ext href={p.links![0].url}>{p.title}</Ext></h3>
            <p>{p.description}</p>
            <small>{day(p.meta![0])} · {p.meta![1]}</small>
          </article>
        ))}
      </div>
    </>
  );
}

const section = (id: string) => {
  switch (id) {
    case 'about':
      return (
        <>
          {kids('about').filter((n) => n.type === 'info').map((n) => <p key={n.id}>{n.body![0]}</p>)}
          <h3>Education</h3>
          <div className="grid two">{kids('about/education').map((e) => (
            <article key={e.id} className="card">
              <h4>{e.title}</h4><small>{e.meta!.join(' · ')}</small><p>{e.description}</p>
              <ul>{e.body!.map((b) => <li key={b}>{b}</li>)}</ul>
            </article>
          ))}</div>
        </>
      );
    case 'experience':
      return kids(id).map((org) => (
        <article key={org.id} className="job">
          <h3>{org.meta![0]} · {org.title}</h3>
          <small>{org.meta![1]} · {org.meta![2]}</small>
          <ul>{kids(org.id).map((b) => <li key={b.id}>{b.body![0]}</li>)}</ul>
        </article>
      ));
    case 'projects':
      return (
        <div className="grid two">{kids(id).map((p) => (
          <article key={p.id} className="card">
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            <ul>{p.body!.map((b) => <li key={b}>{b}</li>)}</ul>
            <p className="tags">{p.tags!.map((t) => <span key={t} className="chip">{t}</span>)}</p>
            <Ext href={p.links![0].url}>View on GitHub ↗</Ext>
          </article>
        ))}</div>
      );
    case 'credentials':
      return (
        <>
          <ul className="certs">{kids('credentials/certifications').map((c) => (
            <li key={c.id}>
              <Ext href={c.links![0].url}>
                <img src={c.media![0]} alt="" width={80} height={80} loading="lazy" />
                <strong>{c.title}</strong>
              </Ext>
              <small>{c.description} · {c.meta![0]}</small>
            </li>
          ))}</ul>
          <ul>{kids('credentials/recognition').map((r) => (
            <li key={r.id}>{r.links ? <Ext href={r.links[0].url}>{r.description}</Ext> : r.description}</li>
          ))}</ul>
        </>
      );
    case 'writing':
      return <Writing />;
    case 'contact':
      return (
        <div className="grid two">
          <div>
            <p>{site.contactIntro}</p>
            <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
            <ul>{kids(id).filter((n) => n.type === 'external' && !n.links![0].url.startsWith('/')).map((n) => (
              <li key={n.id}><Ext href={n.links![0].url}>{n.title}</Ext>{n.description && ` — ${n.description}`}</li>
            ))}</ul>
          </div>
          <ContactForm />
        </div>
      );
    default: {
      // practice areas: skills by group, each linking to its evidence
      const groups = kids(id).some((n) => n.type === 'category') ? kids(id) : [graph.byId.get(id)!];
      return groups.map((g) => (
        <div key={g.id} className="skills">
          {g.id !== id && <h3>{g.title}</h3>}
          <ul>{kids(g.id).map((s) => (
            <li key={s.id}><Link className="chip" to={`/n/${s.id}`}>{s.title}{s.level && <em> · {s.level}</em>}</Link></li>
          ))}</ul>
        </div>
      ));
    }
  }
};

export default function Profile() {
  const { section: target } = useParams();
  useEffect(() => {
    document.title = `Profile — ${site.name}`;
    const el = target ? document.getElementById(`sec-${target}`) : null;
    if (el) el.scrollIntoView(); else window.scrollTo(0, 0);
  }, [target]);
  const branches = kids('me');

  return (
    <div className="profile">
      <nav aria-label="Sections">{branches.map((b) => <Link key={b.id} to={`/profile/${b.id}`}>{b.title}</Link>)}</nav>
      <div>
        <div className="intro">
          <img src={site.avatar} alt={site.name} width={80} height={80} />
          <div>
            <h1>{site.name}</h1>
            <p className="muted">{site.headline}</p>
          </div>
        </div>
        <p>{graph.byId.get('me')!.description}</p>
        <p className="actions">
          <a className="btn solid" href={site.resume} download>Download Resume</a>
          <Link className="btn" to="/">Explore the framework</Link>
        </p>
        <ul className="stats">{site.stats.map((s) => <li key={s.label}><strong>{s.value}</strong><small>{s.label}</small></li>)}</ul>
        <p className="muted">Worked with {site.workedWith.join(' · ')}</p>
        {branches.map((b) => (
          <section key={b.id} id={`sec-${b.id}`} aria-labelledby={`h-${b.id}`}>
            <h2 id={`h-${b.id}`}>{b.title}</h2>
            {section(b.id)}
          </section>
        ))}
        <footer className="muted">© {new Date().getFullYear()} {site.name}. All rights reserved.</footer>
      </div>
    </div>
  );
}
