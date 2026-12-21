// Fixer: only low-risk, documentation-only changes. Anything that would
// invent behaviour (a documented-but-missing script) is flagged for a human.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export function applyFix(dir, task) {
  if (task.action !== "suggest-readme-fix") {
    return { changed: false, note: "needs human" };
  }
  const readmePath = join(dir, "README.md");
  const readme = existsSync(readmePath) ? readFileSync(readmePath, "utf8") : "";
  const line = `- \`npm run ${task.name}\``;
  if (readme.includes(line)) {
    return { changed: false, note: `README already documents ${task.name}` };
  }
  const section = readme.includes("## Scripts") ? "" : "\n## Scripts\n";
  const next = `${readme.replace(/\n*$/, "\n")}${section}${line}\n`;
  writeFileSync(readmePath, next);
  return { changed: true, note: `documented npm run ${task.name} in README` };
}
