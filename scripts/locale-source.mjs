import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Joins every area file of one locale, so text checks still see all of its keys.
export function readLocaleText(srcDirectory, code) {
  const directory = join(srcDirectory, "i18n", "locales", code);
  return readdirSync(directory)
    .filter((file) => file.endsWith(".json"))
    .sort()
    .map((file) => readFileSync(join(directory, file), "utf8"))
    .join("\n");
}
