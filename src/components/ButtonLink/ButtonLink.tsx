import { Button, type ButtonProps } from "@mantine/core";
import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";

type ButtonLinkProperties = ButtonProps & ComponentPropsWithoutRef<typeof Link>;

/** Long names, such as a flow name, wrap instead of clipping. */
const wrappingStyles = {
  root: { height: "auto", minHeight: "var(--button-height)" },
  label: { whiteSpace: "normal", overflowWrap: "anywhere" },
} as const;

/** Navigation that looks like the primary action. The theme gives its look. */
export function ButtonLink(properties: ButtonLinkProperties) {
  return <Button component={Link} styles={wrappingStyles} {...properties} />;
}
