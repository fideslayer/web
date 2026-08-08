import { execFileSync } from "node:child_process";

const source = process.env.REGISTRY_OPENAPI_SOURCE;
if (!source) {
  throw new Error(
    "REGISTRY_OPENAPI_SOURCE is required; set it to the Registry-generated openapi.json file or its published URL.",
  );
}

execFileSync(
  process.platform === "win32" ? "pnpm.cmd" : "pnpm",
  ["exec", "openapi-typescript", source, "-o", "src/generated/registry.ts"],
  { stdio: "inherit" },
);
