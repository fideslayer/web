import ts from "typescript";

// Compare emitted JavaScript, not diff-line syntax: object values can look like types.
export function isTypeOnlyRewire(before, after) {
  if (
    typeof before !== "string" ||
    typeof after !== "string" ||
    before === after
  )
    return false;
  const emit = (source) =>
    ts.transpileModule(source, {
      fileName: "component.tsx",
      compilerOptions: {
        jsx: ts.JsxEmit.Preserve,
        target: ts.ScriptTarget.ESNext,
        module: ts.ModuleKind.ESNext,
        verbatimModuleSyntax: true,
      },
      reportDiagnostics: true,
    });
  const previous = emit(before);
  const current = emit(after);
  return (
    !previous.diagnostics?.length &&
    !current.diagnostics?.length &&
    previous.outputText === current.outputText
  );
}
