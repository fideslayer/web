import { readFileSync } from "node:fs";

/** Read a file of the repo root, given as a path from that root. */
export const read = (path) =>
  readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
