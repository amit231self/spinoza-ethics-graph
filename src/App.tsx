import { useEffect, useMemo, useState } from "react";
import GraphCanvas from "./components/GraphCanvas";
import { indexGraph, layoutNeighborhood } from "./lib/graph";
import type { Corpus, Depth } from "./lib/types";

const DEFAULT_NODE = "I-P11";

type LoadState = { status: "loading" | "error" } | { status: "ready"; corpus: Corpus };

function Explorer({ corpus }: { corpus: Corpus }) {
  const graph = useMemo(() => indexGraph(corpus), [corpus]);
  const [focusId, setFocusId] = useState(() => {
    const requested = new URLSearchParams(window.location.search).get("node");
    if (requested && graph.byId.has(requested)) return requested;
    return graph.byId.has(DEFAULT_NODE) ? DEFAULT_NODE : corpus.nodes[0].id;
  });
  const [depth, setDepth] = useState<Depth>(() =>
    new URLSearchParams(window.location.search).get("depth") === "2" ? 2 : 1,
  );
  const layout = useMemo(() => layoutNeighborhood(graph, focusId, depth), [graph, focusId, depth]);
  const item = graph.byId.get(focusId)!;
  const part = corpus.parts.find(({ id }) => id === item.part);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("node", focusId);
    if (depth === 2) url.searchParams.set("depth", "2");
    else url.searchParams.delete("depth");
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
  }, [focusId, depth]);

  return (
    <>
      <section className="graph-pane" aria-label="Proof graph">
        <GraphCanvas layout={layout} focusId={focusId} depth={depth} onFocusChange={setFocusId} onDepthChange={setDepth} />
      </section>
      <section id="reading-panel" className="reading-pane" aria-label="Reading panel">
        <p className="reading-pane__ref">{item.ref}</p>
        <h2>Part {item.part} {item.printedLabel}</h2>
        {part && <p className="reading-pane__part">{part.title}</p>}
        <p className="reading-pane__statement">{item.statement}</p>
      </section>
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
