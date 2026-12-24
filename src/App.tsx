export default function App() {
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
        <section className="graph-pane" aria-label="Proof graph">
          <p className="placeholder">The proof graph will appear here.</p>
        </section>
        <section id="reading-panel" className="reading-pane" aria-label="Reading panel">
          <p className="placeholder">Preparing the corpus…</p>
        </section>
      </main>
    </div>
  );
}
