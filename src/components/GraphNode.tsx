import type { Ref } from "react";
import type { GraphNodeInstance } from "../lib/graph";

const roleLabels = { up: "prerequisite", focus: "focused node", down: "dependent" };

interface GraphNodeProps {
  node: GraphNodeInstance;
  buttonRef?: Ref<HTMLButtonElement>;
  previous?: boolean;
  onActivate: (id: string) => void;
  onKeyboardFocus: (node: GraphNodeInstance) => void;
  onHover?: (key: string | null) => void;
}

export default function GraphNode({
  node, buttonRef, previous = false, onActivate, onKeyboardFocus, onHover,
}: GraphNodeProps) {
  const { item, key, role, column, x, y, width, height } = node;
  const selected = role === "focus";
  const previousStop = previous && !selected;
  const roleLabel = previousStop ? "previous stop" : roleLabels[role];
  return (
    <button
      ref={buttonRef}
      type="button"
      className="graph-node"
      style={{ left: x, top: y, width, height }}
      data-instance-key={key}
      data-node-id={item.id}
      data-role={role}
      data-depth={Math.abs(column)}
      data-part={item.part}
      data-selected={selected}
      data-previous={previousStop || undefined}
      aria-current={selected || undefined}
      aria-label={`Part ${item.part} ${item.printedLabel} (${item.id}), ${roleLabel}`}
      onClick={() => onActivate(item.id)}
      onMouseEnter={() => onHover?.(key)}
      onMouseLeave={() => onHover?.(null)}
      onFocus={(event) => {
        onHover?.(key);
        if (event.currentTarget.matches(":focus-visible")) onKeyboardFocus(node);
      }}
      onBlur={() => onHover?.(null)}
    >
      <span className="graph-node__label">
        <span>{item.ref}</span>
        {selected ? (
          <span className="graph-node__current">In focus</span>
        ) : previousStop ? (
          <span className="graph-node__previous">Previous</span>
        ) : null}
      </span>
      <span className="graph-node__preview">{item.statement}</span>
    </button>
  );
}
