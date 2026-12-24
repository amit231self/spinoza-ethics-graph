import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { searchItems, type SearchIndex, type SearchResult } from "../lib/search";
import type { PartId } from "../lib/types";

interface SearchBoxProps {
  index: SearchIndex;
  hiddenParts: ReadonlySet<PartId>;
  focusId: string;
  onSelect: (id: string) => void;
}

export default function SearchBox({ index, hiddenParts, focusId, onSelect }: SearchBoxProps) {
  const input = useRef<HTMLInputElement>(null);
  const activeOption = useRef<HTMLDivElement>(null);
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState<{ results: SearchResult[]; index: number } | null>(null);
  const results = useMemo(() => searchItems(index, query, hiddenParts, focusId), [index, query, hiddenParts, focusId]);
  const active = selection?.results === results ? selection.index : -1;
  const showResults = open && results.length > 0;
  const optionId = (i: number) => `${listId}-option-${i}`;

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      const target = event.target;
      if (event.key !== "/" || event.defaultPrevented || event.isComposing ||
        event.ctrlKey || event.metaKey || event.altKey ||
        (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select, [role='textbox']")))) return;
      const field = input.current;
      if (!field?.getClientRects().length) return;
      event.preventDefault();
      field.focus();
      setOpen(true);
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  useEffect(() => {
    if (showResults && active >= 0) activeOption.current?.scrollIntoView({ block: "nearest" });
  }, [showResults, active, results]);

  function close() {
    setOpen(false);
    setSelection(null);
  }

  function choose(result: SearchResult) {
    close();
    onSelect(result.item.id);
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape" && open) {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      if (results.length) {
        const next = event.key === "ArrowDown"
          ? (active + 1) % results.length
          : (active < 0 ? results.length - 1 : (active - 1 + results.length) % results.length);
        setSelection({ results, index: next });
      }
    } else if (event.key === "Enter" && showResults) {
      event.preventDefault();
      choose(results[active < 0 ? 0 : active]);
    }
  }

  return (
    <div className="search-box">
      <div className="search-box__field">
        <input
          ref={input}
          type="text"
          role="combobox"
          aria-label="Search the Ethics"
          aria-keyshortcuts="/"
          aria-autocomplete="list"
          aria-expanded={showResults}
          aria-controls={showResults ? listId : undefined}
          aria-activedescendant={showResults && active >= 0 ? optionId(active) : undefined}
          autoComplete="off"
          placeholder="Search the Ethics"
          value={query}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onBlur={close}
          onKeyDown={onKeyDown}
          onChange={(event) => {
            setQuery(event.target.value);
            setSelection(null);
            setOpen(true);
          }}
        />
        <kbd aria-hidden="true">/</kbd>
      </div>
      <p className="search-box__popup search-box__message" role="status">
        {open && !showResults ? (query.trim() ? "No matching items" : "Search by reference, Part, type, or text.") : ""}
      </p>
      {showResults && (
        <div className="search-box__popup">
          {/* A scrollable popup should not take a Tab stop from its controlling input. */}
          <div className="search-box__results" role="listbox" id={listId} aria-label="Search results" tabIndex={-1}>
            {results.map((result, i) => {
              const selected = i === active;
              return (
                <div
                  key={result.item.id}
                  id={optionId(i)}
                  ref={selected ? activeOption : undefined}
                  className="search-box__result"
                  role="option"
                  aria-selected={selected}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(result)}
                >
                  <div className="search-box__metadata">
                    <span className="search-box__ref">{result.item.id}</span>
                    <span className="search-box__type">{result.item.type}</span>
                  </div>
                  <div className="search-box__snippet">{result.snippet}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
