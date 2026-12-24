import { useId, useLayoutEffect, useRef } from "react";
import type { resolveTrail } from "../lib/trails";
import type { Trail } from "../lib/types";

interface TrailBarProps {
  trails: readonly Trail[];
  active: ReturnType<typeof resolveTrail>;
  onStart: (id: string) => void;
  onMove: (direction: -1 | 1) => void;
  onExplore: () => void;
}

export default function TrailBar({ trails, active, onStart, onMove, onExplore }: TrailBarProps) {
  const descriptionPrefix = useId();
  const statusId = `${descriptionPrefix}-status`;
  const heading = useRef<HTMLHeadingElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<"heading" | "next" | null>(null);

  useLayoutEffect(() => {
    if (pendingFocus.current === "heading") heading.current?.focus();
    if (pendingFocus.current === "next") next.current?.focus();
    pendingFocus.current = null;
  });

  if (!trails.length) return null;

  return (
    <section className="trail-bar" aria-label="Guided trails">
      <h2 ref={heading} tabIndex={-1} aria-describedby={active ? statusId : undefined}>
        {active?.trail.title ?? "Guided trails"}
      </h2>
      {!active ? (
        <ul className="trail-bar__choices" role="list">
          {trails.map(({ id, title, purpose }) => {
            const descriptionId = `${descriptionPrefix}-${id}`;
            return (
              <li key={id}>
                <button
                  type="button"
                  aria-label={title}
                  aria-describedby={descriptionId}
                  onClick={() => {
                    pendingFocus.current = "heading";
                    onStart(id);
                  }}
                >
                  <strong>{title}</strong>
                  <span id={descriptionId}>{purpose}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="trail-bar__session">
          <div id={statusId} className="trail-bar__status" role="status" aria-atomic="true">
            <p className="trail-bar__progress">Step {active.step} of {active.trail.stops.length}</p>
            <p>{active.completed ? "Trail complete." : active.stop.prompt}</p>
          </div>
          <div className="trail-bar__actions">
            {active.completed ? (
              <button type="button" onClick={() => {
                pendingFocus.current = "heading";
                onExplore();
              }}>Explore freely</button>
            ) : (
              <>
                <button type="button" disabled={active.step === 1} onClick={() => {
                  if (active.step === 2) pendingFocus.current = "next";
                  onMove(-1);
                }}>Previous</button>
                <button type="button" ref={next} onClick={() => {
                  if (active.step === active.trail.stops.length) pendingFocus.current = "heading";
                  onMove(1);
                }}>Next</button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
