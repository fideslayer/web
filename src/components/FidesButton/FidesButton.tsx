import { Button, type ButtonProps } from "@mantine/core";
import type { ComponentPropsWithoutRef } from "react";

export type FidesButtonProps = ButtonProps & ComponentPropsWithoutRef<"button">;

export function FidesButton({ size = "sm", ...props }: FidesButtonProps) {
  return <Button size={size} {...props} />;
}
