import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import ts from "typescript";

const sourceFiles = execFileSync("git", ["ls-files", "src"], {
  encoding: "utf8",
})
  .split("\n")
  .filter((path) => /\.(?:ts|tsx)$/.test(path));

describe("TypeScript assertion syntax", () => {
  test("product source contains no as assertions or import aliases", () => {
    const violations: string[] = [];
    for (const path of sourceFiles) {
      const source = readFileSync(path, "utf8");
      const file = ts.createSourceFile(
        path,
        source,
        ts.ScriptTarget.Latest,
        true,
        path.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
      );
      const visit = (node: ts.Node): void => {
        if (
          ts.isAsExpression(node) ||
          ts.isTypeAssertionExpression(node) ||
          (ts.isImportSpecifier(node) && node.propertyName)
        )
          violations.push(path);
        ts.forEachChild(node, visit);
      };
      visit(file);
    }
    expect([...new Set(violations)]).toEqual([]);
  });
});
