import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { graph, site } from '../content';
import ContactForm from '../components/ContactForm';
import { Badges, ProjectCards, SkillMatrix, Jobs } from '../components/Cards';

const kids = graph.children;
const Ext = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
);
const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });

function Writing() {
  // every article, series parts included
  const posts = graph.nodes.filter((n) => n.type === 'external' && n.id.startsWith('writing/')).sort((a, b) => b.meta![0].localeCompare(a.meta![0]));
  const categories = ['All', ...new Set(posts.map((p) => p.tags![0]))];
  const [category, setCategory] = useState('All');
  const shown = category === 'All' ? posts : posts.filter((p) => p.tags![0] === category);
  const lead = category === 'All' ? shown.find((p) => p.featured) : undefined;
  const rest = shown.filter((p) => p !== lead);
  return (
    <>
      <p>{site.blogIntro}</p>
      <div className="filters" role="group" aria-label="Filter articles">
        {categories.map((c) => <button key={c} className="chip" aria-pressed={c === category} onClick={() => setCategory(c)}>{c}</button>)}
      </div>
      {lead && (
        <article className="card lead-story">
          <img src={lead.media![0]} alt="" loading="lazy" />
          <div>
            <small>{lead.tags![0]} · Featured</small>
            <h3><Ext href={lead.links![0].url}>{lead.title}</Ext></h3>
            <p>{lead.description}</p>
            <small>{day(lead.meta![0])} · {lead.meta![1]}</small>
          </div>
        </article>
      )}
      {[...new Set(rest.map((p) => p.meta![0].slice(0, 4)))].map((year) => (
        <section key={year} className="year" aria-label={year}>
          <h3>{year}</h3>
          <ul>{rest.filter((p) => p.meta![0].startsWith(year)).map((p) => (
            <li key={p.id}>
              <a href={p.links![0].url} target="_blank" rel="noopener noreferrer">
                <img src={p.media![0]} alt="" loading="lazy" />
                <span>
                  <strong>{p.title}</strong>
                  <small>{day(p.meta![0]).replace(`, ${year}`, '')} · {p.tags![0]} · {p.meta![1]}</small>
                </span>
              </a>
            </li>
          ))}</ul>
        </section>
      ))}
    </>
  );
}

const section = (id: string) => {
  const node = graph.byId.get(id)!;
  switch (id) {
    case 'about':
      return (
        <>
          <div className="columns">{node.body!.map((b) => <p key={b}>{b}</p>)}</div>
          <h3>Education</h3>
          <div className="grid two">{node.entries!.map((e) => (
            <article key={e.title} className="card">
              <h4>{e.title}</h4><small>{e.meta.join(' · ')}</small><p>{e.description}</p>
              <ul>{e.body.map((b) => <li key={b}>{b}</li>)}</ul>
            </article>
          ))}</div>
        </>
      );
    case 'experience':
      return <Jobs jobs={kids(id)} />;
    case 'skills':
      return <SkillMatrix skills={kids(id).filter((n) => n.level !== undefined)} />;
    case 'projects':
      return <ProjectCards projects={kids(id)} />;
    case 'credentials':
      return <Badges />;
    case 'writing':
      return <Writing />;
    case 'contact':
      return (
        <div className="grid two">
          <div>
            <p>{site.contactIntro}</p>
            <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
            <ul>{node.contacts!.map((c) => <li key={c.url}><Ext href={c.url}>{c.label}</Ext>{c.note && ` — ${c.note}`}</li>)}</ul>
          </div>
          <ContactForm />
        </div>
      );
  }
};

const ORDER = ['credentials', 'experience', 'skills', 'projects', 'writing', 'about', 'contact'];

export default function Profile() {
  const { section: target } = useParams();
  useEffect(() => {
    document.title = `Profile — ${site.name}`;
    const el = target ? document.getElementById(`sec-${target}`) : null;
    if (el) el.scrollIntoView(); else window.scrollTo(0, 0);
  }, [target]);
  // What a recruiter checks first; background and contact close the page.
  const branches = ORDER.map((id) => graph.byId.get(id)!);

  return (
    <div className="profile">
      <aside className="who">
        <div className="intro">
          <img src={site.avatar} alt={site.name} width={96} height={96} />
          <h1>{site.name}</h1>
          <p className="muted">{site.headline}</p>
        </div>
        <p className="actions">
          <a className="btn solid" href={site.resume} download>Download Resume</a>
          <Link className="btn" to="/">Explore the framework</Link>
        </p>
        <ul className="stats">{site.stats.map((s) => <li key={s.label}><strong>{s.value}</strong><small>{s.label}</small></li>)}</ul>
        <nav aria-label="Sections">{branches.map((b) => <Link key={b.id} to={`/profile/${b.id}`} aria-current={b.id === target ? 'true' : undefined}>{b.title}</Link>)}</nav>
        <p className="muted">Worked with {site.workedWith.join(' · ')}</p>
      </aside>
      <div className="sections">
        <p className="lead">{graph.byId.get('me')!.description!.split('\n').map((line) => <span key={line}>{line}</span>)}</p>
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
