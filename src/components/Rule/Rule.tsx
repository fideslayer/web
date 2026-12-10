import "./rule.css";

export function Rule({
  variant = "hairline",
}: {
  variant?: "hairline" | "bar";
}) {
  return <div aria-hidden="true" className={`rule rule-${variant}`} />;
}
