#!/usr/bin/env bash
# Night-run wrapper: real patrol cycles with timestamped evidence.
# Usage: scripts/night-run.sh [hours]   (default 6)
# Each cycle patrols a rotating fixture (copied fresh so fixes are real work
# every cycle), runs the test suite, and appends to runs/<runId>/.
# If OMEGA_BIN is set, each cycle is driven through an Omega agent turn;
# otherwise the patrol CLI runs directly and that fact is logged honestly.
set -u
cd "$(dirname "$0")/.."
HOURS="${1:-6}"
RUN_ID="night-$(date +%Y%m%d-%H%M%S)"
RUN_DIR="runs/$RUN_ID"
mkdir -p "$RUN_DIR"
END=$(( $(date +%s) + HOURS * 3600 ))
echo "$(date -Is) start $RUN_ID hours=$HOURS omega=${OMEGA_BIN:-none}" | tee -a "$RUN_DIR/wrapper.log"
cycle=0
while [[ "$(date +%s)" -lt "$END" ]]; do
  cycle=$((cycle + 1))
  target="fixtures/target-a"; [[ $((cycle % 2)) -eq 0 ]] && target="fixtures/target-b"
  work="$RUN_DIR/work-$cycle"
  cp -r "$target" "$work"
  echo "$(date -Is) cycle $cycle target=$target" >> "$RUN_DIR/wrapper.log"
  if [[ -n "${OMEGA_BIN:-}" ]]; then
    "$OMEGA_BIN" chat --backend ollama --model "${OMEGA_MODEL:-qwen3:1.7b}" \
      --workspace . --session "$RUN_ID" --yolo --no-tui \
      "Cycle $cycle: run node src/cli.js patrol $work --state $RUN_DIR/state-$cycle.json, then npm test. Append a one-line timestamped note to $RUN_DIR/cycles.md saying what changed and what needs a human." \
      >> "$RUN_DIR/omega.log" 2>&1 || echo "$(date -Is) cycle $cycle omega failed, patrol fallback" >> "$RUN_DIR/wrapper.log"
  fi
  # Patrol itself is idempotent/resumable; running it after Omega also
  # guarantees a checkpointed state file exists for every cycle.
  node src/cli.js patrol "$work" --state "$RUN_DIR/state-$cycle.json" >> "$RUN_DIR/log.jsonl" 2>&1
  npm test >> "$RUN_DIR/test.log" 2>&1
  echo "$(date -Is) cycle $cycle done test_exit=$?" >> "$RUN_DIR/wrapper.log"
done
node src/cli.js report --state "$RUN_DIR/state-$cycle.json" > "$RUN_DIR/morning-report.md" 2>/dev/null || true
echo "$(date -Is) end $RUN_ID cycles=$cycle" | tee -a "$RUN_DIR/wrapper.log"
