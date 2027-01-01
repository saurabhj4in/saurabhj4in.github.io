import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Link, useLocation, useNavigate, useNavigationType, useParams } from 'react-router-dom';
import { graph, site } from '../content';
import type { FNode } from './graph';
import { FULL_WIDTH, layout, type Placed } from './layout';
import { usePanZoom, MAX, MIN } from './usePanZoom';
import { useMediaQuery } from './hooks';
import DetailPanel from '../components/DetailPanel';

const ROOT = 'me';
/** The root stands for "About". */
const nodeUrl = (id: string) => (id === ROOT ? '/n/about' : `/n/${id}`);
/** At most one branch is open: the one holding this node. */
const openFor = (id: string) => {
  const branch = graph.path(graph.anchor(id))[1];
  return new Set(branch?.type === 'category' ? [ROOT, branch.id] : [ROOT]);
};

export default function FrameworkView() {
  const splat = useParams()['*'] ?? '';
  const id = graph.byId.has(splat) ? splat : ROOT;
  const node = graph.byId.get(id)!;
  const selected = id === ROOT ? null : id;
  const current = selected ? graph.anchor(selected) : null; // the tree node that stands for it
  const panelNode = selected && (node.type !== 'category' || node.panel) ? node : null;

  const navigate = useNavigate();
  const location = useLocation();
  const navType = useNavigationType();
  const mobile = useMediaQuery('(max-width: 767px)');
  const sheet = useMediaQuery('(max-width: 1199px)');
  const touch = useMediaQuery('(pointer: coarse)');

  const [open, setOpen] = useState(() => openFor(id));
  // Our own clicks set `open` themselves (state.keep). Links, search and Back rebuild it from the URL.
  useLayoutEffect(() => {
    if (navType !== 'POP' && location.state?.keep) return;
    setOpen(openFor(id));
  }, [location.key, location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const placed = useMemo(() => layout(graph, open, touch ? 50 : 38), [open, touch]);
  const byId = useMemo(() => new Map(placed.map((p) => [p.node.id, p])), [placed]);
  const onPath = useMemo(() => new Set(current ? graph.path(current).map((n) => n.id) : []), [current]);
  const openBranch = [...open].find((o) => o !== ROOT);

  const canvas = useRef<HTMLDivElement>(null);
  const items = useRef(new Map<string, HTMLElement>());
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = canvas.current!;
    const observer = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Everything visible, root as near the middle as that allows.
  const auto = useMemo(() => {
    if (!size.h) return { x: 24, y: 0, k: 1 };
    const covered = panelNode && sheet ? size.h * 0.5 : 0;
    const top = Math.min(...placed.map((p) => p.y)) - 20;
    const bottom = Math.max(...placed.map((p) => p.y)) + 20;
    const inset = sheet ? 44 : 0; // the zoom buttons sit top right below 1200px
    const height = size.h - covered - 16 - inset;
    const k = Math.min(1, (size.w - 32) / FULL_WIDTH, height / (bottom - top));
    const centred = height / 2 - byId.get(ROOT)!.y * k;
    const y = Math.min(Math.max(centred, 8 - top * k), height + 8 - bottom * k);
    return { k, x: Math.max(16, (size.w - FULL_WIDTH * k) / 2), y: y + inset };
  }, [size, placed, byId, panelNode, sheet]);
  const { view, fit, dragging, handlers, zoom } = usePanZoom(canvas, !mobile, auto);
  // A new branch or node gets a fresh fit; panning is only ever temporary.
  useEffect(fit, [open, id]); // eslint-disable-line react-hooks/exhaustive-deps

  const [focusId, setFocusId] = useState(current ?? ROOT);
  const tabId = byId.has(focusId) ? focusId : ROOT;
  useEffect(() => { setFocusId(current ?? ROOT); }, [current]);
  useEffect(() => {
    document.title = id === ROOT ? `${site.name} — ${site.role}` : `${node.title} — ${site.name}`;
    // On phones the list scrolls, so follow a node opened from search, a link or the address bar.
    if (mobile && current) items.current.get(current)?.scrollIntoView({ block: 'nearest' });
  }, [id, node.title, current, mobile, placed]);

  const go = (to: string, replace = false) => navigate(to, { replace, state: { keep: true } });

  const toggle = (n: FNode) => {
    const closing = open.has(n.id);
    setOpen(new Set(closing ? [ROOT] : [ROOT, n.id]));
    go(closing ? '/' : nodeUrl(n.id), true);
  };

  const activate = (n: FNode) => {
    if (n.id !== ROOT && n.type === 'category') return toggle(n);
    go(nodeUrl(n.id));
  };

  const focusNode = (nodeId: string) => {
    setFocusId(nodeId);
    fit();
    items.current.get(nodeId)?.focus({ preventScroll: !mobile });
  };

  const close = () => {
    if (!panelNode) return;
    const back = graph.anchor(panelNode.id);
    go('/');
    requestAnimationFrame(() => focusNode(back));
  };

  const onKeyDown = (e: KeyboardEvent, p: Placed, index: number) => {
    const n = p.node;
    const branch = n.type === 'category' && n.id !== ROOT;
    const isOpen = open.has(n.id);
    const move: Record<string, () => void> = {
      ArrowDown: () => placed[index + 1] && focusNode(placed[index + 1].node.id),
      ArrowUp: () => placed[index - 1] && focusNode(placed[index - 1].node.id),
      Home: () => focusNode(ROOT),
      End: () => focusNode(placed[placed.length - 1].node.id),
      ArrowRight: () => {
        if (branch && !isOpen) toggle(n);
        else if (placed[index + 1]?.node.parentId === n.id) focusNode(placed[index + 1].node.id);
      },
      ArrowLeft: () => {
        if (branch && isOpen) toggle(n);
        else if (n.parentId) focusNode(n.parentId);
      },
      ' ': () => (e.currentTarget as HTMLElement).click(),
    };
    if (move[e.key]) { e.preventDefault(); move[e.key](); }
  };

  useEffect(() => {
    // Not from a form field: closing the panel there would throw away a half-written message.
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented && !(e.target as Element).closest('input, textarea')) close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const reset = () => { setOpen(new Set([ROOT])); go('/', true); fit(); };
  const fullscreen = () => (document.fullscreenElement ? document.exitFullscreen() : canvas.current?.closest('.framework')?.requestFullscreen());
  const trail = current ? graph.path(current) : [];

  return (
    <div className="framework">
      <div className={`stage${panelNode ? ' with-panel' : ''}`}>
        <div
          ref={canvas}
          className={`canvas${dragging ? ' dragging' : ''}`}
          onScroll={(e) => { if (!mobile) e.currentTarget.scrollTo(0, 0); }}
          style={mobile ? undefined : { backgroundPosition: `${view.x}px ${view.y}px` }}
          {...handlers}
        >
          {trail.length > 2 && (
            <nav className="crumbs no-pan" aria-label="Breadcrumb">
              <ol>{trail.slice(1).map((n, i) => (
                <li key={n.id}>{i === trail.length - 2
                  ? <span aria-current="page">{n.title}</span>
                  : <Link to={nodeUrl(n.id)}>{n.title}</Link>}</li>
              ))}</ol>
            </nav>
          )}

          <div className="world" style={mobile ? undefined : { transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}>
            {!mobile && (
              <svg className="edges" aria-hidden="true">
                {placed.map((p) => {
                  const parent = p.node.parentId ? byId.get(p.node.parentId) : undefined;
                  if (!parent) return null;
                  const x1 = parent.x + parent.w;
                  const x2 = p.x;
                  const mid = (x1 + x2) / 2;
                  const d = `M${x1} ${parent.y}C${mid} ${parent.y} ${mid} ${p.y} ${x2} ${p.y}`;
                  return <path key={p.node.id} d={d} style={{ d: `path("${d}")` } as object} className={onPath.has(p.node.id) ? 'on' : ''} />;
                })}
              </svg>
            )}
            <div role="tree" aria-label="Professional framework">
              {placed.map((p, index) => {
                const n = p.node;
                const root = n.id === ROOT;
                const branch = n.type === 'category' && !root;
                const evidence = n.level !== undefined ? graph.related(n.id).length : 0;
                const faded = openBranch && !root && p.depth === 1 && n.id !== openBranch;
                const props = {
                  role: 'treeitem',
                  'aria-level': p.depth + 1,
                  'aria-posinset': p.pos,
                  'aria-setsize': p.size,
                  'aria-expanded': branch ? open.has(n.id) : undefined,
                  'aria-selected': root ? id === 'about' : n.id === current,
                  tabIndex: n.id === tabId ? 0 : -1,
                  title: n.title,
                  ref: (el: HTMLElement | null) => { if (el) items.current.set(n.id, el); else items.current.delete(n.id); },
                  className: `node b-${graph.branch(n.id)}${root ? ' root' : ''}${branch ? ' branch' : ''}${n.type === 'external' ? ' external' : ''}${onPath.has(n.id) ? ' on' : ''}${n.id === current ? ' selected' : ''}${faded ? ' faded' : ''}`,
                  style: mobile
                    ? { marginLeft: 12 + p.depth * 18 }
                    : { width: p.w, transform: `translate(${p.x}px, ${p.y}px) translateY(-50%)` },
                  onKeyDown: (e: KeyboardEvent) => onKeyDown(e, p, index),
                  onFocus: () => setFocusId(n.id),
                };
                const label = (
                  <>
                    <span className="label">
                      {n.short ?? n.title}
                      {root && <small>{n.subtitle}</small>}
                    </span>
                    {evidence > 0 && <span className="count">{evidence}<span className="sr-only"> pieces of evidence</span></span>}
                    {n.type === 'external' && <><span className="out" aria-hidden="true">↗</span><span className="sr-only">(opens in a new tab)</span></>}
                    {branch && <span className="toggle" aria-hidden="true">{open.has(n.id) ? '−' : '+'}</span>}
                    {n.type === 'info' && !root && <span className="dot" aria-hidden="true" />}
                  </>
                );
                return n.type === 'external' ? (
                  <a key={n.id} {...props} href={n.links![0].url} target="_blank" rel="noopener noreferrer">{label}</a>
                ) : (
                  <button key={n.id} {...props} type="button" onClick={() => activate(n)}>{label}</button>
                );
              })}
            </div>
          </div>
        </div>

        {!mobile && (
          <div className="tools" role="toolbar" aria-label="View controls">
            <button onClick={() => zoom(1.2)} disabled={view.k >= MAX} aria-label="Zoom in">+</button>
            <button onClick={() => zoom(1 / 1.2)} disabled={view.k <= MIN} aria-label="Zoom out">−</button>
            <button onClick={fit}>Fit</button>
            <button onClick={reset}>Reset</button>
            <button onClick={fullscreen} aria-label="Toggle fullscreen">⛶</button>
          </div>
        )}

        {panelNode && <DetailPanel node={panelNode} onClose={close} modal={mobile} />}
      </div>
      <p className="sr-only" aria-live="polite">{selected ? `${node.title} selected` : ''}</p>
    </div>
  );
}
