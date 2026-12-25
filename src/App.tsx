import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import DetailPanel from "./components/DetailPanel";
import GraphCanvas from "./components/GraphCanvas";
import NodeNav from "./components/NodeNav";
import PathStrip from "./components/PathStrip";
import SearchBox from "./components/SearchBox";
import TrailBar from "./components/TrailBar";
import trailData from "./data/trails.json";
import { isExplorerCorpus, type ExplorerCorpus } from "./lib/corpus";
import { countHiddenConnections, getConnections, indexGraph, layoutNeighborhood, relationBetween } from "./lib/graph";
import { indexSearch } from "./lib/search";
import { moveTrail, resolveTrail, validateTrail } from "./lib/trails";
import type { ActiveTrail, ExplorerView, PartId, PathStop, PathVia } from "./lib/types";
import { parseView, serializeView } from "./lib/urlState";

const PATH_LIMIT = 8;
// Match the split layout in base.css and graph.css.
const SPLIT_VIEW = "(min-width: 1024px)";
const PANE_TABS = [
  { id: "graph", label: "Graph", panelId: "graph-panel" },
  { id: "text", label: "Text", panelId: "reading-panel" },
] as const;
type Pane = (typeof PANE_TABS)[number]["id"];

function subscribeToSplitView(onChange: () => void) {
  const query = window.matchMedia(SPLIT_VIEW);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function isSplitView() {
  return window.matchMedia(SPLIT_VIEW).matches;
}

type LoadState = { status: "loading" | "error" } | { status: "ready"; corpus: ExplorerCorpus };
type HistoryMode = "pushState" | "replaceState";
type NavigationState = { view: ExplorerView; unknownReference: string | null; path: PathStop[] };
type BrowserHistoryState = { ethicaIndex?: number; ethicaMax?: number } | null;

function browserState(): BrowserHistoryState {
  return (window.history.state ?? null) as BrowserHistoryState;
}

function readHistoryIndex() {
  const value = Number(browserState()?.ethicaIndex ?? 0);
  return Number.isInteger(value) && value >= 0 ? value : 0;
}

function readHistoryMax() {
  const value = Number(browserState()?.ethicaMax ?? 0);
  return Number.isInteger(value) && value >= 0 ? value : 0;
}

function writeView(
  view: ExplorerView,
  method: HistoryMode,
  index = readHistoryIndex(),
  max = Math.max(index, readHistoryMax()),
) {
  const url = serializeView(new URL(window.location.href), view);
  const state = { ...(browserState() ?? {}), ethicaIndex: index, ethicaMax: max };
  if (url.href === window.location.href) {
    window.history.replaceState(state, "", url);
    return false;
  }
  window.history[method](state, "", url);
  return true;
}

function Explorer({ corpus, mobilePane, setMobilePane, splitView }: {
  corpus: ExplorerCorpus;
  mobilePane: Pane;
  setMobilePane: (pane: Pane) => void;
  splitView: boolean;
}) {
  const graph = useMemo(() => indexGraph(corpus), [corpus]);
  const searchIndex = useMemo(() => indexSearch(corpus), [corpus]);
  const trails = useMemo(() => trailData.filter((trail) => !validateTrail(trail, corpus).length), [corpus]);
  const [historyIndex, setHistoryIndex] = useState(readHistoryIndex);
  const historyMax = useRef(Math.max(historyIndex, readHistoryMax()));
  const [{ view, unknownReference, path }, setNavigation] = useState<NavigationState>(() => {
    const initial = parseView(new URL(window.location.href), corpus, trails);
    return { ...initial, path: [{ sequence: 0, nodeId: initial.view.focusId, via: "start" }] };
  });
  const [showNotice, setShowNotice] = useState(false);
  const [readingFocus, setReadingFocus] = useState(0);
  const pendingHistoryReadingFocus = useRef(false);
  const tabButtons = useRef<Partial<Record<Pane, HTMLButtonElement | null>>>({});
  const { focusId, depth, hiddenParts, activeTrail } = view;
  const active = resolveTrail(trails, activeTrail);
  const layout = useMemo(
    () => layoutNeighborhood(graph, focusId, depth, hiddenParts), [graph, focusId, depth, hiddenParts],
  );
  const connections = useMemo(() => getConnections(graph, focusId, hiddenParts), [graph, focusId, hiddenParts]);
  const hiddenConnections = countHiddenConnections(connections);
  const item = graph.byId.get(focusId)!;
  const part = corpus.parts.find(({ id }) => id === item.part);

  useEffect(() => {
    const readAndCanonicalize = () => {
      const index = readHistoryIndex();
      historyMax.current = Math.max(historyMax.current, readHistoryMax(), index);
      setHistoryIndex(index);
      const parsed = parseView(new URL(window.location.href), corpus, trails);
      writeView(parsed.view, "replaceState", index, historyMax.current);
      return parsed;
    };
    const restore = () => {
      const parsed = readAndCanonicalize();
      setNavigation((current) => ({ ...current, ...parsed }));
      if (pendingHistoryReadingFocus.current) {
        pendingHistoryReadingFocus.current = false;
        setReadingFocus((value) => value + 1);
      }
    };
    readAndCanonicalize();
    // Populate the live region after mount, without re-reading the initial notice.
    setShowNotice(true);
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [corpus, trails]);

  function updateView(next: ExplorerView, method: HistoryMode = "replaceState", via?: PathVia) {
    const pushing = method === "pushState";
    const index = pushing ? historyIndex + 1 : historyIndex;
    const max = pushing ? Math.max(historyMax.current, index) : historyMax.current;
    if (!writeView(next, method, index, max)) return;
    if (pushing) {
      historyMax.current = max;
      setHistoryIndex(index);
    }
    setNavigation(({ path }) => {
      const last = path[path.length - 1];
      return {
        view: next,
        unknownReference: null,
        path: pushing && last.nodeId !== next.focusId
          ? [
              ...path,
              {
                sequence: last.sequence + 1,
                nodeId: next.focusId,
                via: via ?? relationBetween(graph, last.nodeId, next.focusId),
              },
            ].slice(-PATH_LIMIT)
          : path,
      };
    });
  }

  function focusNode(id: string) {
    if (graph.byId.has(id) && (id !== focusId || activeTrail)) {
      updateView({ ...view, focusId: id, activeTrail: null }, "pushState");
      if (!splitView) {
        setMobilePane("text");
        setReadingFocus((value) => value + 1);
      }
    }
  }

  function goHistory(direction: "back" | "forward") {
    if (!splitView) {
      pendingHistoryReadingFocus.current = true;
      setMobilePane("text");
    }
    window.history[direction]();
  }

  function togglePart(id: PartId) {
    const next = new Set(hiddenParts);
    if (!next.delete(id)) next.add(id);
    updateView({ ...view, hiddenParts: next });
  }

  function visitTrail(state: ActiveTrail, via: PathVia = "step") {
    const destination = resolveTrail(trails, state);
    if (destination) {
      updateView({ ...view, focusId: destination.stop.nodeId, activeTrail: state }, "pushState", via);
    }
  }

  function move(direction: -1 | 1) {
    if (!active || !activeTrail) return;
    const next = moveTrail(active.trail, activeTrail, direction);
    if (next) visitTrail(next);
  }

  const previousId = path.length > 1 && path[path.length - 1].nodeId === focusId
    ? path[path.length - 2].nodeId
    : undefined;
  const canGoBack = historyIndex > 0;
  const canGoForward = historyIndex < historyMax.current;

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, pane: Pane) {
    let next: Pane;
    switch (event.key) {
      case "ArrowLeft":
      case "ArrowRight":
        next = pane === "graph" ? "text" : "graph";
        break;
      case "Home": next = "graph"; break;
      case "End": next = "text"; break;
      default: return;
    }
    event.preventDefault();
    setMobilePane(next);
    tabButtons.current[next]?.focus();
  }

  return (
    <>
      {!splitView && (
        <div className="pane-tabs" role="tablist" aria-label="Explorer panes">
          {PANE_TABS.map(({ id, label, panelId }) => (
            <button
              key={id}
              ref={(button) => { tabButtons.current[id] = button; }}
              id={`${id}-tab`}
              type="button"
              role="tab"
              aria-selected={mobilePane === id}
              aria-controls={panelId}
              tabIndex={mobilePane === id ? 0 : -1}
              onClick={() => setMobilePane(id)}
              onKeyDown={(event) => onTabKeyDown(event, id)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <section
        id="graph-panel"
        className="graph-pane"
        role={splitView ? undefined : "tabpanel"}
        aria-label={splitView ? "Proof graph" : undefined}
        aria-labelledby={splitView ? undefined : "graph-tab"}
        tabIndex={splitView ? undefined : 0}
        hidden={!splitView && mobilePane !== "graph"}
      >
        <div className="discovery-controls">
          <div className="graph-controls part-filters" role="group" aria-label="Part filters">
            <span className="graph-toolbar__label">Show Parts</span>
            {corpus.parts.map(({ id, roman }) => (
              <button key={id} type="button" data-part={id} aria-label={`Part ${roman}`} aria-pressed={!hiddenParts.has(id)} onClick={() => togglePart(id)}>
                {roman}
              </button>
            ))}
            <button type="button" onClick={() => updateView({ ...view, hiddenParts: new Set<PartId>() })}>
              Show all Parts
            </button>
          </div>
          <SearchBox index={searchIndex} hiddenParts={hiddenParts} focusId={focusId} onSelect={focusNode} />
        </div>
        <TrailBar
          trails={trails}
          active={active}
          onStart={(trailId) => visitTrail({ trailId, step: 1, completed: false })}
          onMove={move}
          onExplore={() => updateView({ ...view, activeTrail: null }, "pushState")}
        />
        <div className="path-navigation">
          <NodeNav
            prerequisites={connections.dependsOn}
            canGoBack={canGoBack}
            canGoForward={canGoForward}
            onBack={() => goHistory("back")}
            onForward={() => goHistory("forward")}
            onLevelUp={focusNode}
          />
          <PathStrip stops={path} focusId={focusId} nodesById={graph.byId} onSelect={focusNode} />
        </div>
        <p className="navigation-notice" role="status">
          {showNotice && unknownReference !== null
            ? `Unknown reference ${unknownReference ? `“${unknownReference}”` : "(empty)"}. Showing ${focusId} instead.`
            : ""}
        </p>
        <p className="hidden-connections" role="status">
          {hiddenConnections > 0 ? `${hiddenConnections} hidden ${hiddenConnections === 1 ? "connection" : "connections"} due to Part filters.` : ""}
        </p>
        <GraphCanvas
          layout={layout}
          focusId={focusId}
          previousId={previousId}
          depth={depth}
          onFocusChange={focusNode}
          onDepthChange={(depth) => updateView({ ...view, depth })}
        />
      </section>
      <DetailPanel
        item={item}
        part={part}
        byId={graph.byId}
        connections={connections}
        onFocusChange={focusNode}
        focusSignal={readingFocus}
        tabId={splitView ? undefined : "text-tab"}
        hidden={!splitView && mobilePane !== "text"}
      />
    </>
  );
}

export default function App() {
  const [load, setLoad] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [mobilePane, setMobilePane] = useState<Pane>("graph");
  const splitView = useSyncExternalStore(subscribeToSplitView, isSplitView);
  const main = useRef<HTMLElement>(null);
  const skipTarget = load.status === "ready" ? "reading-panel" : "main";

  useEffect(() => {
    const controller = new AbortController();
    async function loadCorpus() {
      try {
        const response = await fetch(new URL("data/ethics.json", document.baseURI), { signal: controller.signal });
        if (!response.ok) throw new Error("Corpus request failed");
        const corpus: unknown = await response.json();
        if (!isExplorerCorpus(corpus)) throw new Error("Corpus data is unavailable");
        if (!controller.signal.aborted) setLoad({ status: "ready", corpus });
      } catch {
        if (!controller.signal.aborted) setLoad({ status: "error" });
      }
    }
    void loadCorpus();
    return () => controller.abort();
  }, [attempt]);

  function skip(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    if (load.status === "ready" && !splitView && mobilePane !== "text") {
      // Reveal the panel before focusing it, without navigating to a URL fragment.
      flushSync(() => setMobilePane("text"));
    }
    document.getElementById(skipTarget)?.focus({ preventScroll: true });
  }

  function retry() {
    flushSync(() => {
      setLoad({ status: "loading" });
      setAttempt((count) => count + 1);
    });
    // The same main landmark remains in place through loading, success and failure.
    main.current?.focus({ preventScroll: true });
  }

  return (
    <div className="app">
      <a className="skip-link" href={`#${skipTarget}`} onClick={skip}>
        {load.status === "ready" ? "Skip to reading panel" : "Skip to corpus status"}
      </a>
      <header className="masthead">
        <div className="masthead__title">
          <span className="masthead__kicker">Spinoza · 1677</span>
          <h1>Ethica</h1>
        </div>
        <p className="masthead__subtitle">Spinoza&rsquo;s Ethics, connected</p>
      </header>
      <main
        id="main"
        ref={main}
        className="workspace"
        tabIndex={-1}
        aria-labelledby={load.status === "ready" ? undefined : "corpus-status"}
      >
        {load.status === "ready" ? (
          <Explorer corpus={load.corpus} mobilePane={mobilePane} setMobilePane={setMobilePane} splitView={splitView} />
        ) : (
          <div className="corpus-state">
            {load.status === "loading" ? (
              <p key="loading" id="corpus-status" className="placeholder" role="status">Preparing the corpus…</p>
            ) : (
              <>
                <p id="corpus-status" className="placeholder" role="alert">The corpus could not be loaded.</p>
                <button className="corpus-retry" type="button" onClick={retry}>Retry</button>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
