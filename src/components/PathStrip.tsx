import type { CorpusNode, PathStop, PathVia } from "../lib/types";

const VIA_LABELS: Record<PathVia, string> = {
  start: "Start",
  proof: "via proof",
  sequence: "via sequence",
  note: "via note",
  step: "via step",
  jump: "via jump",
};

function shortTitle(statement: string, limit = 52) {
  const flat = statement.replace(/\s+/g, " ").trim();
  if (flat.length <= limit) return flat;
  const cut = flat.slice(0, limit - 1);
  const boundary = cut.lastIndexOf(" ");
  return `${(boundary >= 28 ? cut.slice(0, boundary) : cut).trimEnd()}…`;
}

interface PathStripProps {
  stops: readonly PathStop[];
  focusId: string;
  nodesById: ReadonlyMap<string, CorpusNode>;
  canGoBack: boolean;
  canGoForward: boolean;
  onSelect: (id: string) => void;
  onBack: () => void;
  onForward: () => void;
}

export default function PathStrip({
  stops, focusId, nodesById, canGoBack, canGoForward, onSelect, onBack, onForward,
}: PathStripProps) {
  const current = stops.map(({ nodeId }) => nodeId).lastIndexOf(focusId);
  return (
    <div className="path-navigation">
      <div className="graph-controls history-controls" role="group" aria-label="History controls">
        <button type="button" aria-label="Go back in history" disabled={!canGoBack} onClick={onBack}>
          ← Back
        </button>
        <button type="button" aria-label="Go forward in history" disabled={!canGoForward} onClick={onForward}>
          Forward →
        </button>
      </div>
      <nav className="path-strip" aria-label="Recent path">
        <span className="graph-toolbar__label" aria-hidden="true">Recent path</span>
        <ol role="list">
          {stops.map(({ sequence, nodeId, via }, index) => {
            const item = nodesById.get(nodeId);
            const ref = item?.ref ?? nodeId;
            const title = shortTitle(item?.statement ?? "");
            const viaLabel = VIA_LABELS[via];
            return (
              <li key={sequence}>
                <button
                  type="button"
                  data-path-node-id={nodeId}
                  data-via={via}
                  aria-current={index === current || undefined}
                  aria-label={`${ref}: ${title}, ${viaLabel}`}
                  title={item?.statement}
                  onClick={() => onSelect(nodeId)}
                >
                  <span className="path-stop__via">{viaLabel}</span>
                  <span className="path-stop__ref">{ref}</span>
                  <span className="path-stop__title" aria-hidden="true">{title}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
