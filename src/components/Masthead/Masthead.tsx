import "./masthead.css";

export function Masthead({ brand, label }: { brand: string; label: string }) {
  return (
    <header className="masthead">
      <span className="masthead-brand">
        <span aria-hidden="true" className="masthead-logo" />
        <span className="masthead-brand-name">{brand}</span>
      </span>
      <span className="masthead-label">{label}</span>
    </header>
  );
}
