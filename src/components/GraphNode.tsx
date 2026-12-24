import type { Ref } from "react";
import type { GraphNodeInstance } from "../lib/graph";

const roleLabels = { up: "prerequisite", focus: "focused node", down: "dependent" };

interface GraphNodeProps {
  node: GraphNodeInstance;
  buttonRef?: Ref<HTMLButtonElement>;
  onActivate: (id: string) => void;
  onKeyboardFocus: (node: GraphNodeInstance) => void;
}

export default function GraphNode({ node, buttonRef, onActivate, onKeyboardFocus }: GraphNodeProps) {
  const { item, key, role, column, x, y, width, height } = node;
  const selected = role === "focus";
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
      aria-current={selected || undefined}
      aria-label={`Part ${item.part} ${item.printedLabel} (${item.id}), ${roleLabels[role]}`}
      onClick={() => onActivate(item.id)}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) onKeyboardFocus(node);
      }}
    >
      <span className="graph-node__label">
        <span>{item.ref}</span>
        {selected && <span className="graph-node__current">In focus</span>}
      </span>
      <span className="graph-node__preview">{item.statement}</span>
    </button>
  );
}
