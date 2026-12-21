# SonarQube Cloud plan

1. Push this project to a public GitHub repo `dependency-night-watchman` (main).
2. sonarcloud.io → log in with GitHub (free for public projects) →
   Analyze new project → import the repo.
3. Prefer Automatic Analysis first. `sonar-project.properties` is already in
   the repo root; if SonarCloud assigns an org-prefixed project key, update
   `sonar.projectKey` to match exactly and push again.
4. Quality gate on main must pass. Expected near-zero issues: zero
   dependencies, no network calls, tested code. Fix anything it flags for
   real (no suppressions without a reason in the commit message).
5. If Automatic Analysis is unavailable, use CI analysis: add a GitHub
   Actions workflow running the SonarQube scan action with a `SONAR_TOKEN`
   repository secret generated in SonarCloud.
6. Record the SonarCloud project URL and gate status for the submission
   form and demo video.
