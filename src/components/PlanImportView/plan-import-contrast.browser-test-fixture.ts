export type Rgba = { r: number; g: number; b: number; a: number };

export function parseColor(value: string): Rgba {
  const parts = value.match(/[\d.]+/g)?.map(Number) ?? [];
  // color(srgb r g b / a) uses 0-1 channels; rgb()/rgba() use 0-255.
  const scale = value.startsWith("color(") ? 255 : 1;
  return {
    r: (parts[0] ?? 0) * scale,
    g: (parts[1] ?? 0) * scale,
    b: (parts[2] ?? 0) * scale,
    a: parts[3] ?? 1,
  };
}

export function blend(top: Rgba, bottom: Rgba): Rgba {
  const mix = (t: number, b: number) => t * top.a + b * (1 - top.a);
  return {
    r: mix(top.r, bottom.r),
    g: mix(top.g, bottom.g),
    b: mix(top.b, bottom.b),
    a: 1,
  };
}

export function backgroundBehind(element: HTMLElement): Rgba {
  const layers: Rgba[] = [];
  for (
    let node: HTMLElement | null = element;
    node;
    node = node.parentElement
  ) {
    const color = parseColor(getComputedStyle(node).backgroundColor);
    if (color.a > 0) layers.push(color);
    if (color.a === 1) break;
  }
  return layers.reverse().reduce((below, layer) => blend(layer, below), {
    r: 255,
    g: 255,
    b: 255,
    a: 1,
  });
}

export function luminance({ r, g, b }: Rgba) {
  const linear = [r, g, b].map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return (
    0.2126 * (linear[0] ?? 0) +
    0.7152 * (linear[1] ?? 0) +
    0.0722 * (linear[2] ?? 0)
  );
}

export function contrastRatio(element: HTMLElement) {
  const background = backgroundBehind(element);
  const text = blend(parseColor(getComputedStyle(element).color), background);
  const [light = 0, dark = 0] = [luminance(text), luminance(background)].sort(
    (a, b) => b - a,
  );
  return (light + 0.05) / (dark + 0.05);
}
