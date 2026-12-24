export interface PathStop {
  sequence: number;
  nodeId: string;
}

interface PathStripProps {
  stops: readonly PathStop[];
  focusId: string;
  onSelect: (id: string) => void;
}

export default function PathStrip({ stops, focusId, onSelect }: PathStripProps) {
  const current = stops.map(({ nodeId }) => nodeId).lastIndexOf(focusId);
  return (
    <nav className="path-strip" aria-label="Recent path">
      <span className="graph-toolbar__label" aria-hidden="true">Recent path</span>
      <ol role="list">
        {stops.map(({ sequence, nodeId }, index) => (
          <li key={sequence}>
            <button type="button" aria-current={index === current || undefined} onClick={() => onSelect(nodeId)}>
              {nodeId}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
