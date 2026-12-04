interface FlowReferenceSuggestionsProps {
  ariaLabel: string;
  names: readonly string[];
  onSelect: (name: string) => void;
}

export function FlowReferenceSuggestions({
  ariaLabel,
  names,
  onSelect,
}: FlowReferenceSuggestionsProps) {
  if (names.length === 0) return null;

  return (
    <div
      aria-label={ariaLabel}
      className="markdown-editor-flow-references"
      role="listbox"
    >
      {names.map((name) => (
        <button
          aria-label={`${ariaLabel}: /${name}`}
          className="markdown-editor-flow-reference"
          key={name}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onSelect(name)}
          role="option"
          type="button"
        >
          /{name}
        </button>
      ))}
    </div>
  );
}
