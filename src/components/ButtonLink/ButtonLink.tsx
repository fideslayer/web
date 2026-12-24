import { Button, type ButtonProps } from "@mantine/core";
import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";

type ButtonLinkProperties = ButtonProps & ComponentPropsWithoutRef<typeof Link>;

/** Long names, such as a flow name, wrap instead of clipping. */
const wrappingStyles = {
  root: {
    height: "auto",
    minHeight: "var(--button-height)",
    minWidth: "min(12rem, 100%)",
    paddingBlock: "var(--fl-layout-space-2)",
  },
  label: { whiteSpace: "normal", overflowWrap: "anywhere", lineHeight: 1.4 },
} as const;

/** Navigation that looks like the primary action. The theme gives its look. */
export function ButtonLink(properties: ButtonLinkProperties) {
  return <Button component={Link} styles={wrappingStyles} {...properties} />;
}
