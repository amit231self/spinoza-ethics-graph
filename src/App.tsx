import { useEffect, useMemo, useState } from "react";
import DetailPanel from "./components/DetailPanel";
import GraphCanvas from "./components/GraphCanvas";
import SearchBox from "./components/SearchBox";
import TrailBar from "./components/TrailBar";
import trailData from "./data/trails.json";
import { countHiddenConnections, getConnections, indexGraph, layoutNeighborhood } from "./lib/graph";
import { indexSearch } from "./lib/search";
import { moveTrail, resolveTrail, validateTrail } from "./lib/trails";
import type { ActiveTrail, Corpus, Depth, PartId, Trail } from "./lib/types";

const DEFAULT_NODE = "I-P11";

type LoadState = { status: "loading" | "error" } | { status: "ready"; corpus: Corpus };

interface ExplorerView {
  focusId: string;
  depth: Depth;
  hiddenParts: ReadonlySet<PartId>;
  activeTrail: ActiveTrail | null;
}

function readView(corpus: Corpus, trails: readonly Trail[]): ExplorerView {
  const params = new URLSearchParams(window.location.search);
  const requested = params.get("node");
  const fallback = corpus.nodes.find(({ id }) => id === DEFAULT_NODE) ?? corpus.nodes[0];
  const hidden = params.get("hide")?.split(",") ?? [];
  const trailId = params.get("trail");
  const stepParam = params.get("step");
  const step = Number(stepParam);
  const activeTrail = trailId && String(step) === stepParam
    ? { trailId, step, completed: params.get("trailComplete") === "1" }
    : null;
  const active = resolveTrail(trails, activeTrail);
  return {
    focusId: active?.stop.nodeId ?? (corpus.nodes.find(({ id }) => id === requested) ?? fallback).id,
    depth: params.get("depth") === "2" ? 2 : 1,
    hiddenParts: new Set(corpus.parts.map(({ id }) => id).filter((id) => hidden.includes(id))),
    activeTrail: active ? activeTrail : null,
  };
}

function writeView({ focusId, depth, hiddenParts, activeTrail }: ExplorerView, method: "pushState" | "replaceState") {
  const url = new URL(window.location.href);
  const set = (key: string, value: string | null) => {
    if (value === null) url.searchParams.delete(key);
    else url.searchParams.set(key, value);
  };
  set("node", focusId);
  set("depth", depth === 2 ? "2" : null);
  set("hide", hiddenParts.size ? [...hiddenParts].sort().join(",") : null);
  set("trail", activeTrail?.trailId ?? null);
  set("step", activeTrail ? String(activeTrail.step) : null);
  set("trailComplete", activeTrail?.completed ? "1" : null);
  if (url.href !== window.location.href) window.history[method](window.history.state, "", url);
}

function Explorer({ corpus }: { corpus: Corpus }) {
  const graph = useMemo(() => indexGraph(corpus), [corpus]);
  const searchIndex = useMemo(() => indexSearch(corpus), [corpus]);
  const trails = useMemo(() => trailData.filter((trail) => !validateTrail(trail, corpus).length), [corpus]);
  const [view, setView] = useState(() => readView(corpus, trails));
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
    const restore = () => setView(readView(corpus, trails));
    writeView(readView(corpus, trails), "replaceState");
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [corpus, trails]);

  function updateView(next: ExplorerView, method: "pushState" | "replaceState" = "replaceState") {
    writeView(next, method);
    setView(next);
  }

  function focusNode(id: string) {
    // Keep the trail entry available through Back when choosing a passage directly.
    if (graph.byId.has(id) && (id !== focusId || activeTrail)) {
      updateView({ ...view, focusId: id, activeTrail: null }, activeTrail ? "pushState" : "replaceState");
    }
  }

  function togglePart(id: PartId) {
    const next = new Set(hiddenParts);
    if (!next.delete(id)) next.add(id);
    updateView({ ...view, hiddenParts: next });
  }

  function visitTrail(state: ActiveTrail) {
    const destination = resolveTrail(trails, state);
    if (destination) updateView({ ...view, focusId: destination.stop.nodeId, activeTrail: state }, "pushState");
  }

  function move(direction: -1 | 1) {
    if (!active || !activeTrail) return;
    const next = moveTrail(active.trail, activeTrail, direction);
    if (next) visitTrail(next);
  }

  return (
    <>
      <section className="graph-pane" aria-label="Proof graph">
        <div className="discovery-controls">
          <div className="graph-controls" role="group" aria-label="Part filters">
            <span className="graph-toolbar__label">Show Parts</span>
            {corpus.parts.map(({ id, roman }) => (
              <button key={id} type="button" aria-label={`Part ${roman}`} aria-pressed={!hiddenParts.has(id)} onClick={() => togglePart(id)}>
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
        <p className="hidden-connections" role="status">
          {hiddenConnections > 0 ? `${hiddenConnections} hidden ${hiddenConnections === 1 ? "connection" : "connections"} due to Part filters.` : ""}
        </p>
        <GraphCanvas
          layout={layout}
          focusId={focusId}
          depth={depth}
          onFocusChange={focusNode}
          onDepthChange={(depth) => updateView({ ...view, depth })}
        />
      </section>
      <DetailPanel item={item} part={part} byId={graph.byId} connections={connections} onFocusChange={focusNode} />
    </>
  );
}

export default function App() {
  const [load, setLoad] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function loadCorpus() {
      try {
        const response = await fetch(new URL("data/ethics.json", document.baseURI), { signal: controller.signal });
        if (!response.ok) throw new Error("Corpus request failed");
        const corpus: Corpus = await response.json();
        if (!Array.isArray(corpus?.nodes) || !corpus.nodes.length ||
          !Array.isArray(corpus.edges) || !Array.isArray(corpus.parts)) {
          throw new Error("Corpus data is unavailable");
        }
        if (!controller.signal.aborted) setLoad({ status: "ready", corpus });
      } catch {
        if (!controller.signal.aborted) setLoad({ status: "error" });
      }
    }
    void loadCorpus();
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setLoad({ status: "loading" });
    setAttempt((count) => count + 1);
  }

  return (
    <div className="app">
      <header className="masthead">
        <div className="masthead__title">
          <span className="masthead__kicker">Spinoza · 1677</span>
          <h1>Ethica</h1>
        </div>
        <p className="masthead__subtitle">Spinoza&rsquo;s Ethics, connected</p>
      </header>
      <main id="main" className="workspace">
        {load.status === "ready" ? <Explorer corpus={load.corpus} /> : (
          <>
            <section className="graph-pane" aria-label="Proof graph">
              {load.status === "loading" ? (
                <p className="placeholder" role="status">Preparing the corpus…</p>
              ) : (
                <>
                  <p className="placeholder" role="alert">The corpus could not be loaded.</p>
                  <button className="corpus-retry" type="button" onClick={retry}>Retry</button>
                </>
              )}
            </section>
            <section id="reading-panel" className="reading-pane" aria-label="Reading panel" />
          </>
        )}
      </main>
    </div>
  );
}
