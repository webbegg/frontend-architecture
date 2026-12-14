// Every ADR in docs/adr/ states its status on the line after its title:
//   **Status:** Accepted
// optionally followed by what amends or supersedes it. Run in CI.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = join(import.meta.dirname, "..", "docs", "adr");
const STATUS = /^\*\*Status:\*\* (Proposed|Accepted|Deprecated|Superseded)\b/;

const files = readdirSync(dir).filter((f) => /^\d{4}-.+\.md$/.test(f));
const missing = files.filter((f) => {
  const lines = readFileSync(join(dir, f), "utf8").split("\n");
  // Line 1 is the title, line 2 blank, line 3 the status.
  return !(lines[0]?.startsWith("# ") && STATUS.test(lines[2] ?? ""));
});

if (files.length === 0) {
  console.error("no ADRs found in docs/adr/");
  process.exit(1);
}
if (missing.length > 0) {
  console.error(
    `ADRs without a "**Status:** Proposed|Accepted|Deprecated|Superseded" line under the title:\n` +
      missing.map((f) => `  docs/adr/${f}`).join("\n"),
  );
  process.exit(1);
}
console.log(`${files.length} ADRs, each with a status.`);
