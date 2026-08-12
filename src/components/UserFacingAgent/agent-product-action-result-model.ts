import { cast } from "../../type-assertions";
import { APP_PATHS } from "../../app/paths";

export type ProductCardKind = "system" | "run" | "evidence";

export type ProductCard = {
  id: string;
  kind: ProductCardKind;
  path: string;
  summary?: string;
  title: string;
};

type ProductCardPayload = { resources?: unknown };
type ProductResource = {
  id?: unknown;
  kind?: unknown;
  resource_type?: unknown;
  run_id?: unknown;
  summary?: unknown;
  system_id?: unknown;
  title?: unknown;
};

export function productCardsFromActionResult(
  args: unknown,
  result: unknown,
): ProductCard[] {
  const resultCards = productResources(result).reduce<ProductCard[]>(
    (cards, resource) => cards.concat(toProductCard(resource)),
    [],
  );
  return resultCards.length > 0
    ? resultCards
    : productResources(args).reduce<ProductCard[]>(
        (cards, resource) => cards.concat(toProductCard(resource)),
        [],
      );
}

function productResources(value: unknown): ProductResource[] {
  if (!isRecord(value)) return [];
  const resources = cast<ProductCardPayload>(value).resources;
  return Array.isArray(resources) ? resources.filter(isRecord) : [];
}

function toProductCard(resource: ProductResource): ProductCard[] {
  const kind = resource.kind ?? resource.resource_type;
  const id = resource.id;
  if (!isProductCardKind(kind) || typeof id !== "string" || id.length === 0)
    return [];

  const path = productPath(
    kind,
    id,
    stringValue(resource.system_id),
    stringValue(resource.run_id),
  );
  if (!path) return [];

  return [
    {
      id,
      kind,
      path,
      ...(typeof resource.summary === "string"
        ? { summary: resource.summary }
        : {}),
      title:
        typeof resource.title === "string" && resource.title.length > 0
          ? resource.title
          : id,
    },
  ];
}

function productPath(
  kind: ProductCardKind,
  id: string,
  systemId?: string,
  runId?: string,
): string | undefined {
  if (kind === "system") return APP_PATHS.system(id);
  if (kind === "run")
    return systemId ? APP_PATHS.systemRun(systemId, id) : APP_PATHS.run(id);
  if (runId)
    return systemId
      ? APP_PATHS.systemRun(systemId, runId)
      : APP_PATHS.run(runId);
  return undefined;
}

function stringValue(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function isProductCardKind(value: unknown): value is ProductCardKind {
  return value === "system" || value === "run" || value === "evidence";
}

function isRecord(value: unknown): value is ProductResource {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
