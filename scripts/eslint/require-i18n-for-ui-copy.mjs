const ENFORCED_MARKER = "i18n-enforced";
const SKIPPED_TAGS = new Set(["code", "pre", "svg", "path"]);
const UI_ATTRIBUTES = new Set(["aria-label", "placeholder", "title", "alt"]);

function hasLetters(value) {
  return /[A-Za-z\u{0590}-\u{05FF}\u{00C0}-\u{024F}]/u.test(value.trim());
}

function isUserFacingLiteral(value) {
  return typeof value === "string" && hasLetters(value.trim());
}

export default {
  meta: {
    type: "problem",
    docs: {
      description: "Require typed translations for user-facing JSX copy in opted-in files",
    },
    schema: [],
    messages: {
      jsxText: "User-facing JSX copy must come from t(...), not a hardcoded literal.",
      attribute: "User-facing '{{name}}' must come from t(...), not a hardcoded literal.",
    },
  },

  create(context) {
    const source = context.sourceCode.text;
    if (!source.includes(ENFORCED_MARKER)) return {};

    return {
      JSXText(node) {
        if (!isUserFacingLiteral(node.value)) return;
        const parent = node.parent;
        const tagName = parent?.openingElement?.name?.name;
        if (SKIPPED_TAGS.has(tagName)) return;
        context.report({ node, messageId: "jsxText" });
      },

      JSXAttribute(node) {
        if (!UI_ATTRIBUTES.has(node.name.name)) return;
        if (node.value?.type !== "Literal") return;
        if (!isUserFacingLiteral(node.value.value)) return;
        context.report({ node, messageId: "attribute", data: { name: node.name.name } });
      },
    };
  },
};
