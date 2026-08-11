import { execFileSync } from "node:child_process";

const source = process.env.AUTH_SERVICE_OPENAPI_SOURCE;
if (!source) {
  throw new Error(
    "AUTH_SERVICE_OPENAPI_SOURCE is required; set it to Auth Service's generated openapi.json file or published URL.",
  );
}

execFileSync(
  process.platform === "win32" ? "pnpm.cmd" : "pnpm",
  ["exec", "openapi-typescript", source, "-o", "src/generated/auth-service.ts"],
  { stdio: "inherit" },
);
