import { Button, type ButtonProps } from "@mantine/core";
import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";

type ButtonLinkProperties = ButtonProps & ComponentPropsWithoutRef<typeof Link>;

/** Long names, such as a flow name, wrap instead of clipping. The touch target is at least 44px. */
const wrappingStyles = {
  root: {
    height: "auto",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "max(var(--button-height), 2.75rem)",
    minWidth: "min(12rem, 100%)",
    paddingBlock: "var(--fl-layout-space-2)",
  },
  label: {
    whiteSpace: "normal",
    overflowWrap: "anywhere",
    lineHeight: "var(--fl-typography-line-height-default)",
  },
} as const;

/** Navigation that looks like the primary action. The theme gives its look. */
export function ButtonLink(properties: ButtonLinkProperties) {
  // A compact link sits in a row of compact buttons and keeps their size.
  const compact = String(properties.size).startsWith("compact");
  return (
    <Button
      component={Link}
      styles={compact ? undefined : wrappingStyles}
      {...properties}
    />
  );
}
