/** Weak agent identity keeps clones/providers separate without retaining SDK state. */
export type BrowserDomScope = {
  roots: Set<Element>;
  listeners: Set<() => void>;
};
const scopes = new WeakMap<object, BrowserDomScope>();
export function browserDomScope(agent: object): BrowserDomScope {
  let scope = scopes.get(agent);
  if (!scope) {
    scope = { roots: new Set(), listeners: new Set() };
    scopes.set(agent, scope);
  }
  return scope;
}
export function registerBrowserSurface(agent: object, root: Element) {
  const scope = browserDomScope(agent);
  scope.roots.add(root);
  for (const listener of scope.listeners) listener();
  return () => {
    scope.roots.delete(root);
    for (const listener of scope.listeners) listener();
  };
}
