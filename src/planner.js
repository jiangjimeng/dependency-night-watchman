// Planner: findings -> tasks, high risk first. High-risk work is never
// auto-fixed; it is flagged for a human in the morning report.
export function planTasks(findings) {
  return [...findings]
    .sort((a, b) => {
      if (a.risk !== b.risk) return a.risk === "high" ? -1 : 1;
      return a.name.localeCompare(b.name);
    })
    .map((finding) => ({
      id: `task-${finding.name}`,
      kind: finding.kind,
      name: finding.name,
      risk: finding.risk,
      action: finding.risk === "high" ? "flag-for-human" : "suggest-readme-fix",
    }));
}
