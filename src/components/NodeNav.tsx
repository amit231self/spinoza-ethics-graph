import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import type { Connection } from "../lib/graph";
import type { CorpusNode, EdgeKind } from "../lib/types";

type Choice = { item: CorpusNode; kind: EdgeKind };

function shortTitle(statement: string, limit = 54) {
  const flat = statement.replace(/\s+/g, " ").trim();
  if (flat.length <= limit) return flat;
  const cut = flat.slice(0, limit - 1);
  const boundary = cut.lastIndexOf(" ");
  return `${(boundary >= 28 ? cut.slice(0, boundary) : cut).trimEnd()}…`;
}

function buildChoices(prerequisites: readonly Connection[]): Choice[] {
  const byId = new Map<string, Choice>();
  for (const connection of prerequisites) {
    if (connection.kind !== "proof" && connection.kind !== "sequence") continue;
    const existing = byId.get(connection.item.id);
    if (!existing || (existing.kind !== "proof" && connection.kind === "proof")) {
      byId.set(connection.item.id, { item: connection.item, kind: connection.kind });
    }
  }
  return [...byId.values()].sort((a, b) =>
    (a.kind === b.kind ? 0 : a.kind === "proof" ? -1 : 1) ||
    a.item.sortOrder - b.item.sortOrder ||
    a.item.id.localeCompare(b.item.id),
  );
}

interface NodeNavProps {
  canGoBack: boolean;
  canGoForward: boolean;
  prerequisites: readonly Connection[];
  onBack: () => void;
  onForward: () => void;
  onLevelUp: (id: string) => void;
}

export default function NodeNav({
  canGoBack, canGoForward, prerequisites, onBack, onForward, onLevelUp,
}: NodeNavProps) {
  const choices = useMemo(() => buildChoices(prerequisites), [prerequisites]);
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const levelButton = useRef<HTMLButtonElement>(null);
  const firstItem = useRef<HTMLButtonElement>(null);
  const many = choices.length > 1;

  useEffect(() => {
    setOpen(false);
  }, [prerequisites]);

  useEffect(() => {
    if (!open) return;
    firstItem.current?.focus();
    const closeOutside = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  const levelTitle = choices.length === 0
    ? "No direct prerequisites"
    : choices.length === 1
      ? `Go up to ${choices[0].item.ref}`
      : open
        ? "Close prerequisite list"
        : "Choose a prerequisite";

  function levelUp() {
    if (choices.length === 0) return;
    if (choices.length === 1) {
      onLevelUp(choices[0].item.id);
      return;
    }
    setOpen((current) => !current);
  }

  function choose(id: string) {
    setOpen(false);
    onLevelUp(id);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!open) return;
    if (event.key === "Escape") {
      event.stopPropagation();
      setOpen(false);
      levelButton.current?.focus();
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      const items = [...(container.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [])];
      const index = items.indexOf(document.activeElement as HTMLButtonElement);
      if (index === -1) return;
      event.preventDefault();
      const next = (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      items[next]?.focus();
    }
  }

  return (
    <div className="node-nav" role="group" aria-label="Passage navigation" ref={container} onKeyDown={onKeyDown}>
      <button
        type="button"
        className="node-nav__button"
        aria-label="Go back in history"
        disabled={!canGoBack}
        onClick={onBack}
      >
        <ArrowLeft size={15} strokeWidth={1.8} aria-hidden="true" />
        <span>Back</span>
      </button>
      <button
        ref={levelButton}
        type="button"
        className="node-nav__button node-nav__button--level"
        disabled={choices.length === 0}
        aria-haspopup={many ? "menu" : undefined}
        aria-expanded={many ? open : undefined}
        title={levelTitle}
        onClick={levelUp}
      >
        <ArrowUp size={15} strokeWidth={1.8} aria-hidden="true" />
        <span>Level up</span>
      </button>
      <button
        type="button"
        className="node-nav__button"
        aria-label="Go forward in history"
        disabled={!canGoForward}
        onClick={onForward}
      >
        <span>Forward</span>
        <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
      </button>
      {open && many && (
        <div className="node-nav__menu" role="menu" aria-label="Choose a prerequisite">
          <p className="node-nav__menu-title">Go up to a prerequisite</p>
          {choices.map(({ item, kind }, index) => (
            <button
              key={`${item.id}:${kind}`}
              ref={index === 0 ? firstItem : undefined}
              type="button"
              role="menuitem"
              className="node-nav__item"
              title={item.statement}
              onClick={() => choose(item.id)}
            >
              <span className="node-nav__item-ref">{item.ref}</span>
              <span className="node-nav__item-title">{shortTitle(item.statement)}</span>
              <span className="node-nav__item-kind">{kind === "proof" ? "Proof" : "Sequence"}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
