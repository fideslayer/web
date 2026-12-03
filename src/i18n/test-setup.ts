// Preloads every locale so the provider renders synchronously in tests.
import { LOCALES, loadMessages } from "./locales";

await Promise.all(LOCALES.map((entry) => loadMessages(entry.code)));
