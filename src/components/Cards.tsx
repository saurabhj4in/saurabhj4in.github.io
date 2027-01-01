// Blocks shared by the Profile page and the framework's side panel.
import { Link } from 'react-router-dom';
import { graph, site } from '../content';
import type { FNode } from '../framework/graph';

const out = { target: '_blank', rel: 'noopener noreferrer' };
const Tags = ({ tags }: { tags?: string[] }) => tags ? <p className="tags">{tags.map((t) => <span key={t} className="tag">{t}</span>)}</p> : null;

export function Jobs({ jobs }: { jobs: FNode[] }) {
  return jobs.map((job) => (
    <article key={job.id} className="card job">
      <div>
        <h3>{job.title}</h3>
        <p>{job.meta![0]}</p>
        <small>{job.meta![1]}<br />{job.meta![2]}</small>
      </div>
      <ul>{job.body!.map((b) => <li key={b}>{b}</li>)}</ul>
    </article>
  ));
}

const LEVELS = [['expert', 'Expert'], ['proficient', 'Proficient'], ['familiar', 'Familiar'], ['', 'Also used']];

// One card per area; the level is a row label instead of being repeated on every skill.
export function SkillMatrix({ skills }: { skills: FNode[] }) {
  return (
    <div className="matrix">{[...new Set(skills.map((s) => s.group!))].map((group) => (
      <div key={group} className="card">
        <h3>{group}</h3>
        <dl>{LEVELS.map(([level, label]) => {
          const row = skills.filter((s) => s.group === group && (s.level ?? '') === level);
          return row.length > 0 && (
            <div key={label} className={`lv-${level || 'used'}`}>
              <dt>{label}</dt>
              <dd>{row.map((s) => <Link key={s.id} to={`/n/${s.id}`}>{s.title}</Link>)}</dd>
            </div>
          );
        })}</dl>
      </div>
    ))}</div>
  );
}

export function ProjectCards({ projects }: { projects: FNode[] }) {
  return (
    <div className="projects">{projects.map((p, i) => p.type === 'external' ? (
      <a key={p.id} className="card site" href={p.links![0].url} {...out}>
        <span className="tag">{p.tags![0]}</span>
        <h3>{p.title}</h3>
        <p>{p.description}</p>
        <strong>{p.links![0].label} ↗</strong>
      </a>
    ) : (
      <article key={p.id} className={`card project hue-${(i % 4) + 1}`}>
        <header><h3>{p.title}</h3><span className="tag">{p.tags![0]}</span></header>
        <p>{p.description}</p>
        <code><span aria-hidden="true">$ </span>{p.cmd}</code>
        <ol aria-label="What it does">{p.body!.map((step) => <li key={step}>{step}</li>)}</ol>
        <footer>
          <Tags tags={p.tags!.slice(1)} />
          <a href={p.links![0].url} {...out}>View on GitHub ↗</a>
        </footer>
      </article>
    ))}</div>
  );
}

const certs = () => graph.children('credentials').filter((c) => c.media);

// The first certificate leads as a large plate; the rest sit beside their badge.
export function Badges() {
  const honours = graph.children('credentials').filter((c) => !c.media);
  return (
    <>
      <ul className="wallet">{certs().map((c) => (
        <li key={c.id}>
          <a href={c.links![0].url} {...out}>
            <img src={c.media![0]} alt="" width={96} height={96} loading="lazy" />
            <span>
              <small>{c.issuer}</small>
              <strong>{c.description === c.issuer ? c.title : c.description}</strong>
              <code>{c.meta![0]}</code>
              <em>Verify ↗</em>
            </span>
          </a>
        </li>
      ))}</ul>
      <ul className="honours">{honours.map((r) => (
        <li key={r.id}>{r.links ? <a href={r.links[0].url} {...out}>{r.description} ↗</a> : r.description}</li>
      ))}</ul>
    </>
  );
}

// One certificate, drawn as a certificate, with the others a click away.
export function Certificate({ cert }: { cert: FNode }) {
  return (
    <>
      <figure className="certificate">
        <img src={cert.media![0]} alt={`${cert.title} badge`} width={180} height={180} />
        <figcaption>
          <small>{cert.issuer}</small>
          <strong>{cert.description === cert.issuer ? cert.title : cert.description}</strong>
          <span>Held by {site.name}</span>
          <code>{cert.meta![0]}</code>
        </figcaption>
        <a className="btn solid" href={cert.links![0].url} {...out}>Verify credential ↗</a>
      </figure>
      <nav className="switcher" aria-label="Other certificates">
        {certs().map((c) => (
          <Link key={c.id} to={`/n/${c.id}`} title={c.title} aria-current={c.id === cert.id ? 'true' : undefined}>
            <img src={c.media![0]} alt={c.title} width={48} height={48} />
          </Link>
        ))}
      </nav>
    </>
  );
}
