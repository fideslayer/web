const selector = '[data-testid="copilot-assistant-message"]';
export function assistantElements(roots: Iterable<Element>) {
  return Array.from(roots).flatMap((root) =>
    Array.from(root.querySelectorAll(selector)),
  );
}
/** Retain only weak DOM identities and numeric fingerprints, never message text. */
export function createDomBaseline(
  roots: Iterable<Element>,
  ids: Iterable<string> = [],
) {
  const nodes = new WeakMap<Node, number>();
  const before = new WeakMap<Element, number>();
  let serial = 0;
  const fingerprint = (element: Element) => {
    let hash = 2166136261;
    const add = (value: number) => {
      hash = Math.imul(hash ^ value, 16777619);
    };
    const visit = (node: Node) => {
      let id = nodes.get(node);
      if (id === undefined) {
        id = ++serial;
        nodes.set(node, id);
      }
      add(id);
      // Read text transiently; neither text nor this fingerprint leaves memory.
      if (node.nodeType === Node.TEXT_NODE) {
        const value = node.nodeValue ?? "";
        for (let i = 0; i < value.length; i++) add(value.charCodeAt(i));
      }
      for (const child of node.childNodes) visit(child);
    };
    if (element.firstElementChild) visit(element.firstElementChild);
    return hash;
  };
  const track = (id: string) => {
    for (const element of assistantElements(roots))
      if (element.getAttribute("data-message-id") === id)
        before.set(element, fingerprint(element));
  };
  for (const id of ids) track(id);
  return Object.assign(
    (element: Element) =>
      !before.has(element) || before.get(element) !== fingerprint(element),
    { track },
  );
}
