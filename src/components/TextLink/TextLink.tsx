import NextLink from "next/link";
import type { ComponentProps } from "react";
import "./text-link.css";

// Swiss "Link" atom (Figma 35:2608): label type, underlined, ink.
export function TextLink({
  className,
  ...linkProperties
}: ComponentProps<typeof NextLink>) {
  return (
    <NextLink
      className={className ? `text-link ${className}` : "text-link"}
      {...linkProperties}
    />
  );
}
