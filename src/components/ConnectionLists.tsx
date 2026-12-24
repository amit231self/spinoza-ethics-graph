import type { Connection, getConnections } from "../lib/graph";

const groups = [
  { key: "dependsOn", title: "Depends on", empty: "No proof dependencies." },
  { key: "leadsTo", title: "Leads to", empty: "No dependents yet." },
  { key: "mentionedInNotes", title: "Mentioned in notes", empty: "No note mentions." },
] as const;

const kindLabels = { proof: "Proof reference", sequence: "Sequence reference", mention: "Note mention" };
const evidenceLabel = (kind: string) => kind.charAt(0).toUpperCase() + kind.slice(1).replaceAll("-", " ");

function ConnectionEntry({ entry, onFocusChange }: { entry: Connection; onFocusChange: (id: string) => void }) {
  const { item, kind, filtered } = entry;
  return (
    <button className="connection-entry" type="button" onClick={() => onFocusChange(item.id)}>
      <span className="connection-entry__ref">{item.ref}</span>
      <span className="connection-entry__label">{item.printedLabel}</span>
      <span className="connection-entry__kind">{kindLabels[kind]}</span>
      {filtered && <span className="connection-entry__filtered">Filtered</span>}
      {entry.kind === "mention" && (
        <span className="connection-entry__evidence">
          {entry.direction === "incoming" ? "Cites this item" : "Cited by this item"}
          {entry.evidence.length > 0 && ` · ${entry.evidence.map(evidenceLabel).join(", ")}`}
        </span>
      )}
    </button>
  );
}

export default function ConnectionLists({ connections, onFocusChange }: {
  connections: ReturnType<typeof getConnections>;
  onFocusChange: (id: string) => void;
}) {
  return (
    <div className="connection-lists">
      {groups.map(({ key, title, empty }) => {
        const entries = connections[key];
        const id = `connections-${key}`;
        return (
          <section className="connection-group" aria-labelledby={id} key={key}>
            <h3 id={id}>{title}{" "}<span className="connection-count">({entries.length})</span></h3>
            {entries.length === 0 ? <p>{empty}</p> : (
              <ul role="list">
                {entries.map((entry) => (
                  <li key={`${entry.item.id}:${entry.kind}:${entry.kind === "mention" ? entry.direction : ""}`}>
                    <ConnectionEntry entry={entry} onFocusChange={onFocusChange} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
