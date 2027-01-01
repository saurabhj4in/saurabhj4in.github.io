import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Link, useLocation, useNavigate, useNavigationType, useParams } from 'react-router-dom';
import { graph, site } from '../content';
import type { FNode } from './graph';
import { GAP, layout, type Placed } from './layout';
import { usePanZoom, MAX, MIN, type View } from './usePanZoom';
import { useMediaQuery } from './hooks';
import DetailPanel from '../components/DetailPanel';

const ROOT = 'me';
const nodeUrl = (id: string) => (id === ROOT ? '/' : `/n/${id}`);
/** What must be open for a node to show (a category also opens itself). */
const openFor = (id: string) => graph.path(id).filter((n) => n.type === 'category').map((n) => n.id);
const inBranch = (id: string, top: string) => id === top || id.startsWith(`${top}/`);

export default function FrameworkView({ matches }: { matches: string[] }) {
  const splat = useParams()['*'] ?? '';
  const id = graph.byId.has(splat) ? splat : ROOT;
  const node = graph.byId.get(id)!;
  const selected = splat && id !== ROOT ? id : null;
  const panelNode = selected && node.type !== 'category' ? node : null;

  const navigate = useNavigate();
  const location = useLocation();
  const navType = useNavigationType();
  const mobile = useMediaQuery('(max-width: 767px)');
  const touch = useMediaQuery('(pointer: coarse)');
  const row = touch ? 50 : 38;

  const [open, setOpen] = useState(() => new Set([ROOT, ...openFor(id)]));
  // Our own clicks set `open` themselves (state.keep). Links, search and Back rebuild it from the URL.
  useLayoutEffect(() => {
    if (navType !== 'POP' && location.state?.keep) return;
    setOpen(new Set([ROOT, ...openFor(id)]));
  }, [location.key, location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const shownOpen = useMemo(
    () => (matches.length ? new Set([...open, ...matches.flatMap((m) => graph.path(m).slice(0, -1).map((n) => n.id))]) : open),
    [open, matches],
  );
  const placed = useMemo(() => layout(graph, shownOpen, row), [shownOpen, row]);
  const byId = useMemo(() => new Map(placed.map((p) => [p.node.id, p])), [placed]);
  const onPath = useMemo(
    () => new Set([...(selected ? [selected] : []), ...matches].flatMap((m) => graph.path(m).map((n) => n.id))),
    [selected, matches],
  );

  const canvas = useRef<HTMLDivElement>(null);
  const items = useRef(new Map<string, HTMLElement>());
  const { view, setView, dragging, handlers, zoom } = usePanZoom(canvas, !mobile);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [focusId, setFocusId] = useState(id);
  const [hover, setHover] = useState<string | null>(null);
  const [overview, setOverview] = useState(true);
  const tabId = byId.has(focusId) ? focusId : ROOT;

  useEffect(() => { setFocusId(id); setHover(null); }, [id]);
  useEffect(() => {
    document.title = id === ROOT ? `${site.name} — ${site.role}` : `${node.title} — ${site.name}`;
  }, [id, node.title]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    observer.observe(el);
    return () => observer.disconnect();
  }, [mobile]);

  /** Shift the view so these boxes are on screen, clear of an overlaid panel. */
  const reveal = useCallback((v: View, boxes: Placed[]): View => {
    const el = canvas.current;
    if (!el || !boxes.length) return v;
    const overlay = panelNode ? window.innerWidth < 1200 ? el.clientHeight * 0.5 : 0 : 0;
    const right = el.clientWidth - 16;
    const bottom = el.clientHeight - overlay - 56;
    const l = Math.min(...boxes.map((b) => b.x)) * v.k + v.x;
    const r = Math.max(...boxes.map((b) => b.x + b.w)) * v.k + v.x;
    const t = Math.min(...boxes.map((b) => b.y - 18)) * v.k + v.y;
    const b = Math.max(...boxes.map((b) => b.y + 18)) * v.k + v.y;
    const dx = r > right ? Math.max(right - r, Math.min(0, 16 - l)) : l < 16 ? 16 - l : 0;
    const dy = b > bottom ? Math.max(bottom - b, Math.min(0, 16 - t)) : t < 16 ? 16 - t : 0;
    return { ...v, x: v.x + dx, y: v.y + dy };
  }, [panelNode]);

  // Keep the node you acted on where it is, then bring its children (or itself) into view.
  const previous = useRef<{ id: string; y: number } | null>(null);
  const anchor = useRef(id);
  const touched = useRef(false); // until the visitor acts, keep the root centred as the canvas settles
  // Crossing the phone breakpoint changes the whole canvas, so place the tree afresh.
  useLayoutEffect(() => { touched.current = false; previous.current = null; }, [mobile]);
  useLayoutEffect(() => {
    const el = canvas.current;
    if (mobile || !el || !size.h) return;
    const root = byId.get(ROOT)!;
    const focus = byId.get(anchor.current) ?? byId.get(id) ?? root;
    const targets = matches.length
      ? matches.flatMap((m) => byId.get(m) ?? [])
      : [...placed.filter((p) => p.node.parentId === id && id !== ROOT), ...(byId.has(id) ? [byId.get(id)!] : [])];
    const before = previous.current;
    setView((v) => {
      if (!touched.current) return reveal({ k: 1, x: Math.max(24, (el.clientWidth - 720) / 2), y: el.clientHeight / (panelNode && window.innerWidth < 1200 ? 4 : 2) - root.y }, targets);
      const held = before && before.id === focus.node.id ? { ...v, y: v.y + (before.y - focus.y) * v.k } : v;
      return reveal(held, targets);
    });
    previous.current = { id: focus.node.id, y: focus.y };
  }, [placed, size, id, mobile, matches, reveal, setView, byId, panelNode]);

  // On phones the list scrolls, so follow a node opened from search, a link or the address bar.
  useEffect(() => {
    if (mobile && id !== ROOT) items.current.get(id)?.scrollIntoView({ block: 'nearest' });
  }, [id, mobile, placed]);

  /** Remember where a node is before the layout changes under it. */
  const hold = (nodeId: string) => {
    anchor.current = nodeId;
    const p = byId.get(nodeId);
    if (p) previous.current = { id: nodeId, y: p.y };
  };

  const go = (to: string, replace = false) => navigate(nodeUrl(to), { replace, state: { keep: true } });

  const toggle = (n: FNode) => {
    hold(n.id);
    const next = new Set(open);
    if (n.id !== ROOT && next.has(n.id)) {
      for (const o of open) if (inBranch(o, n.id)) next.delete(o);
    } else {
      // one branch at a time: close the siblings
      for (const s of graph.children(n.parentId ?? '')) for (const o of open) if (s.id !== n.id && inBranch(o, s.id)) next.delete(o);
      next.add(n.id);
    }
    setOpen(next);
    go(n.id, true);
  };

  const activate = (n: FNode) => {
    if (n.type === 'category') return toggle(n);
    hold(n.id);
    go(n.id);
  };

  const focusNode = (nodeId: string) => {
    setFocusId(nodeId);
    items.current.get(nodeId)?.focus({ preventScroll: !mobile });
    const p = byId.get(nodeId);
    if (p && !mobile) setView((v) => reveal(v, [p]));
  };

  const close = () => {
    if (!panelNode) return;
    const back = panelNode.id;
    hold(back);
    go(panelNode.parentId!);
    requestAnimationFrame(() => focusNode(back));
  };

  const onKeyDown = (e: KeyboardEvent, p: Placed, index: number) => {
    const n = p.node;
    const isOpen = shownOpen.has(n.id);
    const move: Record<string, () => void> = {
      ArrowDown: () => placed[index + 1] && focusNode(placed[index + 1].node.id),
      ArrowUp: () => placed[index - 1] && focusNode(placed[index - 1].node.id),
      Home: () => focusNode(ROOT),
      End: () => focusNode(placed[placed.length - 1].node.id),
      ArrowRight: () => {
        if (n.type !== 'category') return;
        if (!isOpen) toggle(n);
        else if (placed[index + 1]?.node.parentId === n.id) focusNode(placed[index + 1].node.id);
      },
      ArrowLeft: () => {
        if (n.type === 'category' && isOpen && n.id !== ROOT) toggle(n);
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

  const fit = () => {
    const el = canvas.current!;
    const width = Math.max(...placed.map((p) => p.x + p.w));
    const top = Math.min(...placed.map((p) => p.y)) - 18;
    const height = Math.max(...placed.map((p) => p.y)) + 18 - top;
    const k = Math.min(MAX, Math.max(MIN, Math.min((el.clientWidth - 48) / width, (el.clientHeight - 90) / height)));
    setView({ k, x: Math.max(24, (el.clientWidth - width * k) / 2), y: Math.max(16, (el.clientHeight - 60 - height * k) / 2) - top * k });
  };
  const reset = (next: string[]) => {
    anchor.current = ROOT;
    touched.current = false;
    previous.current = null;
    setOpen(new Set(next));
    go(ROOT, true);
    setSize((s) => ({ ...s }));
  };
  const fullscreen = () => (document.fullscreenElement ? document.exitFullscreen() : canvas.current?.closest('.framework')?.requestFullscreen());

  const hovered = hover && hover !== selected ? byId.get(hover) : undefined;
  const preview = hovered && (hovered.node.description ?? hovered.node.body?.[0]
    ?? (hovered.node.type === 'category' ? `${graph.children(hovered.node.id).length} items` : 'Select for details'));

  return (
    <div className="framework">
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>{graph.path(id).map((n) => (
          <li key={n.id}>{n.id === id
            ? <span aria-current="page">{n.title}</span>
            : <Link to={nodeUrl(n.id)}>{n.title}</Link>}</li>
        ))}</ol>
      </nav>

      <div className={`stage${panelNode ? ' with-panel' : ''}`}
        onPointerDownCapture={(e) => { if (!(e.target as Element).closest('.tools')) touched.current = true; }}
        onWheelCapture={() => { touched.current = true; }}
        onKeyDownCapture={() => { touched.current = true; }}>
        <div
          ref={canvas}
          className={`canvas${dragging ? ' dragging' : ''}`}
          style={mobile ? undefined : { backgroundPosition: `${view.x}px ${view.y}px` }}
          onScroll={(e) => { if (!mobile) e.currentTarget.scrollTo(0, 0); }}
          {...handlers}
        >
          {overview && id === ROOT && (
            <aside className="overview no-pan">
              <button className="x" onClick={() => setOverview(false)} aria-label="Dismiss overview">✕</button>
              <strong>Recruiter overview</strong>
              {site.overview.map((line) => <span key={line}>{line}</span>)}
              <Link to="/profile">Open profile view →</Link>
            </aside>
          )}

          <div className="world" style={mobile ? undefined : { transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}>
            {!mobile && (
              <svg className="edges" aria-hidden="true">
                {placed.map((p) => {
                  const parent = p.node.parentId ? byId.get(p.node.parentId) : undefined;
                  if (!parent) return null;
                  const x1 = parent.x + parent.w;
                  const mid = x1 + GAP / 2;
                  const d = `M${x1} ${parent.y}C${mid} ${parent.y} ${mid} ${p.y} ${p.x} ${p.y}`;
                  return <path key={p.node.id} d={d} style={{ d: `path("${d}")` } as object} className={onPath.has(p.node.id) ? 'on' : ''} />;
                })}
              </svg>
            )}
            <div role="tree" aria-label="Professional framework">
              {placed.map((p, index) => {
                const n = p.node;
                const category = n.type === 'category';
                const isOpen = shownOpen.has(n.id);
                const props = {
                  role: 'treeitem',
                  'aria-level': p.depth + 1,
                  'aria-posinset': p.pos,
                  'aria-setsize': p.size,
                  'aria-expanded': category ? isOpen : undefined,
                  'aria-selected': n.id === selected,
                  'aria-describedby': hover === n.id && hovered ? 'preview' : undefined,
                  tabIndex: n.id === tabId ? 0 : -1,
                  ref: (el: HTMLElement | null) => { if (el) items.current.set(n.id, el); else items.current.delete(n.id); },
                  className: `node ${n.type} b-${graph.branch(n.id)}${n.id === ROOT ? ' root' : ''}${n.id === selected ? ' selected' : ''}${onPath.has(n.id) ? ' on' : ''}${matches.includes(n.id) ? ' hit' : ''}`,
                  style: mobile
                    ? { paddingLeft: 14 + p.depth * 16 }
                    : { width: p.w, transform: `translate(${p.x}px, ${p.y}px) translateY(-50%)` },
                  onKeyDown: (e: KeyboardEvent) => onKeyDown(e, p, index),
                  onFocus: () => { setFocusId(n.id); setHover(n.id); },
                  onBlur: () => setHover(null),
                  onMouseEnter: () => setHover(n.id),
                  onMouseLeave: () => setHover(null),
                };
                const label = (
                  <>
                    <span className="label" title={n.title}>{n.title}</span>
                    {category && n.id !== ROOT && <span className="toggle" aria-hidden="true">{isOpen ? '−' : '+'}</span>}
                    {n.type === 'info' && <span className="dot" aria-hidden="true" />}
                    {n.type === 'external' && <><span aria-hidden="true">↗</span><span className="sr-only">(opens in a new tab)</span></>}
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

          {!mobile && hovered && (
            <div id="preview" role="tooltip" className="preview" style={{ left: view.x + hovered.x * view.k, top: view.y + (hovered.y + 20) * view.k }}>
              <strong>{hovered.node.title}</strong>
              <span>{preview}</span>
            </div>
          )}
        </div>

        <div className="tools" role="toolbar" aria-label="View controls">
          {!mobile && <>
            <button onClick={() => zoom(1.2)} disabled={view.k >= MAX} aria-label="Zoom in">+</button>
            <button onClick={() => zoom(1 / 1.2)} disabled={view.k <= MIN} aria-label="Zoom out">−</button>
            <button onClick={fit}>Fit</button>
          </>}
          <button onClick={() => reset([ROOT])}>Reset</button>
          <button onClick={() => reset([ROOT, ...graph.children(ROOT).map((n) => n.id)])}>Expand 2 levels</button>
          <button onClick={() => reset([])}>Collapse</button>
          {!mobile && <button onClick={fullscreen} aria-label="Toggle fullscreen">⛶</button>}
        </div>
        {!mobile && (
          <div className="legend">
            <span><i className="k category" />Category (expands)</span>
            <span><i className="k info" />Details •</span>
            <span><i className="k external" />External ↗</span>
          </div>
        )}

        {panelNode && <DetailPanel node={panelNode} onClose={close} modal={mobile} />}
      </div>
      <p className="sr-only" aria-live="polite">{selected ? `${node.title} selected` : ''}</p>
    </div>
  );
}
