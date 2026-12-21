// Scout: compare what the README promises with what package.json provides.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export function documentedScripts(readme) {
  const names = new Set();
  for (const match of readme.matchAll(/\bnpm\s+run\s+([A-Za-z0-9:_-]+)/g)) {
    names.add(match[1]);
  }
  if (/\bnpm\s+test\b/.test(readme)) names.add("test");
  if (/\bnpm\s+start\b/.test(readme)) names.add("start");
  return names;
}

export function scanRepo(dir) {
  const pkgPath = join(dir, "package.json");
  const readmePath = join(dir, "README.md");
  let scripts = {};
  if (existsSync(pkgPath)) {
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
    scripts = pkg.scripts ?? {};
  }
  const readme = existsSync(readmePath) ? readFileSync(readmePath, "utf8") : "";
  const documented = documentedScripts(readme);
  const findings = [];
  for (const name of documented) {
    if (!(name in scripts)) {
      findings.push({ kind: "documented-but-missing", name, risk: "high" });
    }
  }
  for (const name of Object.keys(scripts)) {
    if (!documented.has(name)) {
      findings.push({ kind: "existing-but-undocumented", name, risk: "low" });
    }
  }
  findings.sort((a, b) => a.name.localeCompare(b.name));
  return findings;
}
