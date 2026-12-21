// Verifier: re-scan after fixes and report what still needs a human.
import { scanRepo } from "./scout.js";

export function verify(dir) {
  const findings = scanRepo(dir);
  return {
    ok: findings.every((finding) => finding.risk !== "high"),
    remaining: findings,
    high: findings.filter((finding) => finding.risk === "high").length,
    low: findings.filter((finding) => finding.risk === "low").length,
  };
}
