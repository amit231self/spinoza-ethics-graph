import { useLayoutEffect, useRef } from "react";
import type { getConnections } from "../lib/graph";
import type { Corpus, CorpusNode } from "../lib/types";
import ConnectionLists from "./ConnectionLists";
import SourceText from "./SourceText";
import "../styles/reading.css";

interface DetailPanelProps {
  item: CorpusNode;
  part: Corpus["parts"][number] | undefined;
  byId: ReadonlyMap<string, CorpusNode>;
  connections: ReturnType<typeof getConnections>;
  onFocusChange: (id: string) => void;
}

export default function DetailPanel({ item, part, byId, connections, onFocusChange }: DetailPanelProps) {
  const panel = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const readingDestination = useRef<string | null>(null);

  useLayoutEffect(() => {
    if (panel.current) panel.current.scrollTop = 0;
    if (readingDestination.current === item.id) heading.current?.focus();
    readingDestination.current = null;
  }, [item.id]);

  function activate(id: string) {
    if (id !== item.id) readingDestination.current = id;
    onFocusChange(id);
  }

  return (
    <section id="reading-panel" className="reading-pane" aria-label="Reading panel" ref={panel} tabIndex={0}>
      <header className="reading-pane__header">
        <p className="reading-pane__metadata">
          <span className="reading-pane__ref">{item.ref}</span>
          <span className="reading-pane__type">{item.type}</span>
        </p>
        <h2 ref={heading} tabIndex={-1}>Part {item.part} {item.printedLabel}</h2>
        {part && <p className="reading-pane__part">{part.title}</p>}
      </header>
      <SourceText key={`source-${item.id}`} item={item} byId={byId} onFocusChange={activate} />
      <ConnectionLists key={`connections-${item.id}`} connections={connections} onFocusChange={activate} />
    </section>
  );
}
