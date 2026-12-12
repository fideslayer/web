import Link from "next/link";
import "./index-row.css";

// "Index — Row" (Figma 213:3438): a linked name and its status, on a thin rule.
export function IndexRow({
  href,
  name,
  status,
}: {
  href: string;
  name: string;
  status: string;
}) {
  return (
    <div className="index-row">
      <Link className="index-row-name" href={href}>
        {name}
      </Link>
      <span className="index-row-status">{status}</span>
    </div>
  );
}
