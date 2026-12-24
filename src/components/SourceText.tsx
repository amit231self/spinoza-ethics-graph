import type { CorpusNode, Segment } from "../lib/types";

interface SourceTextProps {
  item: CorpusNode;
  byId: ReadonlyMap<string, CorpusNode>;
  onFocusChange: (id: string) => void;
}

function InlineText({ segments, byId, onFocusChange }: {
  segments: Segment[];
  byId: SourceTextProps["byId"];
  onFocusChange: SourceTextProps["onFocusChange"];
}) {
  return segments.map((segment, index) => {
    if (typeof segment === "string") return segment;
    const target = byId.get(segment.target);
    if (!target) return segment.text;
    return (
      <button
        key={index}
        className="source-text__citation"
        type="button"
        aria-label={`${segment.text} — Go to Part ${target.part} ${target.printedLabel} (${target.ref})`}
        onClick={() => onFocusChange(target.id)}
      >
        {segment.text}
      </button>
    );
  });
}

export default function SourceText({ item, byId, onFocusChange }: SourceTextProps) {
  const statementIndex = item.sections.findIndex(({ kind }) => kind === "statement");
  return (
    <article className="source-text" aria-label="Source text">
      {statementIndex === -1 && <p className="source-text__body reading-pane__statement">{item.statement}</p>}
      {item.sections.map(({ kind, label, segments }, index) => (
        <section className="source-text__section" key={index} data-section-kind={kind}>
          {label && <h3>{label}</h3>}
          <p className={`source-text__body${index === statementIndex ? " reading-pane__statement" : ""}`}>
            <InlineText segments={segments} byId={byId} onFocusChange={onFocusChange} />
          </p>
        </section>
      ))}
      {!!item.footnotes?.length && (
        <section className="source-text__section source-text__footnotes">
          <h3>Footnotes</h3>
          {item.footnotes.map(({ marker, segments }) => (
            <p className="source-text__body" key={marker}>
              <span className="source-text__marker">[{marker}]</span>{" "}
              <InlineText segments={segments} byId={byId} onFocusChange={onFocusChange} />
            </p>
          ))}
        </section>
      )}
    </article>
  );
}
