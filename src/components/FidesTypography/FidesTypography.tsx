import { Text, Title } from "@mantine/core";
import type { ComponentPropsWithoutRef, PropsWithChildren } from "react";

type FidesTextVariant = "body" | "muted" | "label" | "caption";

type FidesTextProps = PropsWithChildren<
  ComponentPropsWithoutRef<typeof Text> & {
    variant?: FidesTextVariant;
  }
>;

const textVariantProps: Record<
  FidesTextVariant,
  ComponentPropsWithoutRef<typeof Text>
> = {
  body: { size: "sm" },
  muted: { size: "sm", c: "dimmed" },
  label: { size: "xs", fw: 600 },
  caption: { size: "xs", c: "dimmed" },
};

export function FidesText({ variant = "body", ...props }: FidesTextProps) {
  return <Text {...textVariantProps[variant]} {...props} />;
}

type FidesHeadingProps = ComponentPropsWithoutRef<typeof Title>;

export function FidesHeading(props: FidesHeadingProps) {
  return <Title order={2} size="h3" {...props} />;
}
