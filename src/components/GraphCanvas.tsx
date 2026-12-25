import { select } from "d3-selection";
import { zoom, zoomIdentity, zoomTransform } from "d3-zoom";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { edgePath, type GraphNodeInstance, type Neighborhood } from "../lib/graph";
import type { Depth } from "../lib/types";
import { fitView, resetView, revealBounds, type Bounds, type ViewTransform } from "../lib/viewport";
import GraphNode from "./GraphNode";
import "../styles/graph.css";

interface GraphCanvasProps {
  layout: Neighborhood;
  focusId: string;
  previousId?: string;
  depth: Depth;
  onFocusChange: (id: string) => void;
  onDepthChange: (depth: Depth) => void;
}

function connectViewport(element: HTMLDivElement, layer: HTMLDivElement) {
  const surface = select(element);
  const measure = () => ({ width: element.clientWidth, height: element.clientHeight });
  let size = measure();
  let bounds: Bounds | undefined;
  let mode: "reset" | "fit" | "manual" = "reset";

  const behavior = zoom<HTMLDivElement, unknown>()
    .clickDistance(5)
    .extent((): [[number, number], [number, number]] => [[0, 0], [size.width, size.height]])
    .filter((event: MouseEvent | TouchEvent | WheelEvent) => {
      if (event.type === "wheel") return true;
      return (!event.ctrlKey && !("button" in event && event.button)) &&
        !(event.target instanceof Element && event.target.closest("button"));
    })
    .on("zoom", (event) => {
      const { x, y, k } = event.transform;
      if (event.sourceEvent) mode = "manual";
      layer.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
    });

  surface.call(behavior).on("dblclick.zoom", null);

  const apply = ({ x, y, k }: ViewTransform) => {
    surface.call(behavior.transform, zoomIdentity.translate(x, y).scale(k));
  };
  const fit = () => {
    if (!bounds || !size.width || !size.height) return;
    mode = "fit";
    apply(fitView(bounds, size));
  };
  const reset = () => {
    mode = "reset";
    apply(resetView(size));
  };
  const updateZoomRange = () => {
    const fitScale = bounds && size.width && size.height ? fitView(bounds, size).k : 1;
    behavior.scaleExtent([Math.min(fitScale, zoomTransform(element).k, 0.1), 3]);
  };

  const observer = new ResizeObserver(() => {
    const next = measure();
    // A hidden tab has no size. Keep the last visible viewport as the zoom reference.
    if (!next.width || !next.height || (next.width === size.width && next.height === size.height)) return;
    const previous = size;
    size = next;
    updateZoomRange();
    if (mode === "fit") fit();
    else if (mode === "reset") reset();
    else {
      const { x, y, k } = zoomTransform(element);
      apply({ x: x + (size.width - previous.width) / 2, y: y + (size.height - previous.height) / 2, k });
    }
  });
  observer.observe(element);

  return {
    setBounds(next: Bounds, recenter: boolean) {
      bounds = next;
      updateZoomRange();
      if (recenter) reset();
      else if (mode === "fit") fit();
    },
    zoomBy(factor: number) {
      mode = "manual";
      surface.call(behavior.scaleBy, factor);
    },
    fit,
    reset,
    reveal(node: GraphNodeInstance) {
      const current = zoomTransform(element);
      const next = revealBounds({
        left: node.x,
        top: node.y,
        right: node.x + node.width,
        bottom: node.y + node.height,
      }, size, current);
      if (next.x !== current.x || next.y !== current.y) {
        mode = "manual";
        apply(next);
      }
    },
    disconnect() {
      observer.disconnect();
      surface.on(".zoom", null);
      behavior.on("zoom", null);
    },
  };
}

export default function GraphCanvas({
  layout, focusId, previousId, depth, onFocusChange, onDepthChange,
}: GraphCanvasProps) {
  const markerId = useId();
  const viewport = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const focusedButton = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<string | null>(null);
  const restoreFocus = useRef(false);
  const controls = useRef<ReturnType<typeof connectViewport> | null>(null);
  const [hoverKey, setHoverKey] = useState<string | null>(null);
  const focusKey = `focus:${focusId}`;
  // The focused card already has its edges highlighted; a separate hover only helps for other cards.
  const activeKey = hoverKey && hoverKey !== focusKey && layout.nodes.some(({ key }) => key === hoverKey)
    ? hoverKey
    : null;

  useLayoutEffect(() => {
    const controller = connectViewport(viewport.current!, layer.current!);
    controls.current = controller;
    return () => {
      controller.disconnect();
      controls.current = null;
      lastFocus.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    const recenter = lastFocus.current !== focusId;
    controls.current?.setBounds(layout.bounds, recenter);
    lastFocus.current = focusId;
    if (recenter && restoreFocus.current) {
      restoreFocus.current = false;
      focusedButton.current?.focus({ preventScroll: true });
    }
  }, [layout, focusId]);

  function activate(id: string) {
    if (id !== focusId) restoreFocus.current = true;
    onFocusChange(id);
  }

  return (
    <div className="focus-graph">
      <div className="graph-toolbar">
        <div className="graph-controls" role="group" aria-label="Neighborhood depth">
          <span className="graph-toolbar__label">Depth</span>
          {([1, 2] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-label={`Depth ${value}`}
              aria-pressed={depth === value}
              onClick={() => onDepthChange(value)}
            >
              {value}
            </button>
          ))}
        </div>
        <div className="graph-controls" role="group" aria-label="Graph viewport controls">
          <button type="button" aria-label="Zoom in" title="Zoom in" onClick={() => controls.current?.zoomBy(1.25)}>+</button>
          <button type="button" aria-label="Zoom out" title="Zoom out" onClick={() => controls.current?.zoomBy(0.8)}>−</button>
          <button type="button" onClick={() => controls.current?.fit()}>Fit graph</button>
          <button type="button" onClick={() => controls.current?.reset()}>Reset view</button>
        </div>
      </div>
      <ul className="graph-legend" role="list" aria-label="Edge legend">
        <li><span className="graph-legend__line" aria-hidden="true" />Proof</li>
        <li><span className="graph-legend__line graph-legend__line--sequence" aria-hidden="true" />Sequence</li>
      </ul>
      <div className="graph-viewport" ref={viewport}>
        <div className="graph-layer" ref={layer}>
          <svg className="graph-edges" width="1" height="1" aria-hidden="true" focusable="false">
            <defs>
              <marker id={markerId} viewBox="0 0 8 8" refX="8" refY="4" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 0 L 8 4 L 0 8 Z" />
              </marker>
            </defs>
            {layout.edges.map((edge) => {
              const touchesFocus = edge.from.key === focusKey || edge.to.key === focusKey;
              const touchesActive = activeKey !== null && (edge.from.key === activeKey || edge.to.key === activeKey);
              const highlighted = activeKey === null ? touchesFocus : touchesActive;
              const dimmed = activeKey !== null && !touchesActive;
              return (
                <path
                  key={edge.key}
                  data-edge-key={edge.key}
                  data-edge-kind={edge.kind}
                  data-edge-from={edge.from.item.id}
                  data-edge-to={edge.to.item.id}
                  data-from-instance={edge.from.key}
                  data-to-instance={edge.to.key}
                  data-edge-highlighted={highlighted ? "true" : undefined}
                  data-edge-dimmed={dimmed ? "true" : undefined}
                  d={edgePath(edge)}
                  strokeDasharray={edge.kind === "sequence" ? "5 4" : undefined}
                  markerEnd={`url(#${markerId})`}
                />
              );
            })}
          </svg>
          {layout.emptySides.map(({ role, x, y, width, height }) => (
            <p key={role} className="graph-empty" style={{ left: x, top: y, width, height }}>
              {role === "up" ? "No prerequisites" : "No dependents yet"}
            </p>
          ))}
          {layout.nodes.map((node) => (
            <GraphNode
              key={node.key}
              node={node}
              buttonRef={node.role === "focus" ? focusedButton : undefined}
              previous={node.item.id === previousId}
              onActivate={activate}
              onKeyboardFocus={(instance) => controls.current?.reveal(instance)}
              onHover={setHoverKey}
            />
          ))}
        </div>
      </div>
      <p className="graph-gesture-hint">Drag the background to pan. Hover a card to trace its links. Pinch, use the wheel, or use the controls to zoom.</p>
    </div>
  );
}
