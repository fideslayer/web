import {
  Anchor,
  Checkbox,
  Pagination,
  Switch,
  defaultVariantColorsResolver,
  type CSSVariablesResolver,
  type VariantColorsResolver,
} from "@mantine/core";

// Literal references: the theme source guard reads them.
const tokens = {
  accentHover: "var(--fl-color-accent-hover)",
  amber: "var(--fl-color-amber)",
  go: "var(--fl-color-go)",
  ink: "var(--fl-color-ink)",
  muted: "var(--fl-color-muted)",
  nogo: "var(--fl-color-nogo)",
  paper: "var(--fl-color-paper)",
} as const;

/** Mantine colour names that stand for a Swiss role. No colour means primary. */
const roles: Record<string, string> = {
  red: tokens.nogo,
  green: tokens.go,
  teal: tokens.go,
  yellow: tokens.amber,
  orange: tokens.amber,
};

/** Swiss controls are ink on paper: a verdict colour only where the caller asks for one. */
export const fidesVariantColors: VariantColorsResolver = (input) => {
  const requested = input.color ?? input.theme.primaryColor;
  const base = defaultVariantColorsResolver({ ...input, color: requested });
  const name = requested.split(".")[0] ?? "";
  const isPrimary = name === input.theme.primaryColor;
  const color = isPrimary ? tokens.ink : roles[name];
  if (!color) return base;
  if (input.variant === "filled") {
    // A role colour has no hover token: mix it toward ink.
    const hover = isPrimary
      ? tokens.accentHover
      : `color-mix(in srgb, ${color} 85%, ${tokens.ink})`;
    return { ...base, background: color, hover, color: tokens.paper };
  }
  if (["light", "outline", "subtle", "transparent"].includes(input.variant)) {
    const framed = input.variant === "light" || input.variant === "outline";
    return {
      ...base,
      background: "transparent",
      hover: `color-mix(in srgb, ${color} 8%, transparent)`,
      color,
      border: `var(--fl-stroke-width-default) solid ${framed ? color : "transparent"}`,
    };
  }
  return base;
};

const primaryVariables = {
  "--mantine-primary-color-filled": tokens.ink,
  "--mantine-primary-color-filled-hover": tokens.accentHover,
  "--mantine-primary-color-contrast": tokens.paper,
  "--mantine-primary-color-light": "transparent",
  "--mantine-primary-color-light-color": tokens.ink,
  "--mantine-color-anchor": tokens.ink,
};

export const fidesCssVariables: CSSVariablesResolver = () => ({
  variables: {},
  // Mantine default light dimmed color (#868e96) is 3.12:1 on the page background; the muted token passes AA.
  light: {
    ...primaryVariables,
    "--mantine-color-dimmed": tokens.muted,
  },
  dark: primaryVariables,
});

/** The tick and the thumb are white by default, which vanishes on ink in the dark scheme. */
export const fidesControlDefaults = {
  // Links are ink like body text, so only the underline marks them.
  Anchor: Anchor.extend({ defaultProps: { underline: "always" } }),
  Checkbox: Checkbox.extend({ defaultProps: { iconColor: tokens.paper } }),
  // The active page number is white by default, which vanishes on ink in the dark scheme.
  Pagination: Pagination.extend({
    vars: () => ({ root: { "--pagination-active-color": tokens.paper } }),
  }),
  Switch: Switch.extend({
    defaultProps: { radius: 0 },
    styles: (_theme, props) => ({
      thumb: props.checked ? { background: tokens.paper } : {},
    }),
  }),
};
