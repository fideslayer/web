import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import ts from "typescript";

const sourceFiles = execFileSync(
  "git",
  ["ls-files", "src/**/*.ts", "src/**/*.tsx"],
  {
    encoding: "utf8",
  },
)
  .trim()
  .split("\n")
  .filter(Boolean);

describe("TypeScript casts", () => {
  it("allows const assertions but rejects non-const as casts", () => {
    const violations: string[] = [];

    for (const filePath of sourceFiles) {
      const source = readFileSync(filePath, "utf8");
      const file = ts.createSourceFile(
        filePath,
        source,
        ts.ScriptTarget.Latest,
        true,
        filePath.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
      );
      const visit = (node: ts.Node) => {
        if (ts.isAsExpression(node) && node.type.getText(file) !== "const") {
          violations.push(filePath);
        }
        if (ts.isTypeAssertionExpression(node)) violations.push(filePath);
        ts.forEachChild(node, visit);
      };
      visit(file);
    }

    expect([...new Set(violations)]).toEqual([]);
  }, 60_000); // Parses all sources; 5s is too tight under load.
});
