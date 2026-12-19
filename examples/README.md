# Using ARM with an existing harness

[Install](../README.md#quick-start) · [中文](../README_CN.md) · [Cross-session check](#cross-session-check) · [Python harness](#python-harness) · [Troubleshooting](#troubleshooting)

## Cross-session check

Use a fresh, trusted project after [setup](../README.md#quick-start). Let the existing Codex or Claude Code hooks do the work. You do not need to call the CLI from your agent.

| When | What to do | What to inspect |
| --- | --- | --- |
| Session A | Say “Use `make test` for this project. Please remember that decision.” | Wait for the turn to finish. Check `.arm/memories.md` for an active fact and its source. |
| Same session | Say “We replaced `make test` with `uv run pytest`. From now on use only the new command.” | Wait for the update. Check whether the older decision was retired. |
| New session B, same project | Ask “Which command did I choose for running tests?” | The expected current answer is `uv run pytest`. Inspect the source if the model disagrees. |
| New session C, separate project | Ask the same question. | The first project's memory should not be injected here. Other host features can still supply an answer. |

A correct answer alone cannot establish that a hook ran. Check the project state and the host's hook output. Real models decide which facts to retain.

```bash
node "$HOME/ARM-Plugin" status
node "$HOME/ARM-Plugin" drain --timeout 30000
node "$HOME/ARM-Plugin" verify
```

`drain` waits for pending work. Use it for diagnostics or shutdown. `verify` checks structure and references. It cannot establish that the model interpreted the conversation correctly.

## What the installed hooks do

| Event | Codex CLI | Claude Code |
| --- | --- | --- |
| `UserPromptSubmit` | Read new context | Read new context |
| `PostToolUse` | — | Notify ARM of new transcript data |
| `Stop` | Notify ARM of new transcript data | Notify ARM of new transcript data |
| `SessionEnd` | — | Wait briefly for pending work |

The [Codex adapter](../packages/adapter-codex/src/hooks.ts) and [Claude adapter](../packages/adapter-claude/src/hooks.ts) return `hookSpecificOutput.additionalContext` when there is an update. New sessions get active facts. A continuing session can receive a correction to a fact it already saw. The [synchronizer](../packages/core/src/runtime/delta-synchronizer.ts) limits the size of this context. Check the full file for omitted details.

## Python harness

Use this path if you control the request loop and already write compatible JSONL. It reuses the plugin's [standard message reader](../packages/adapter-claude/src/reader.ts) through the existing CLI. It needs Node.js, [the built checkout](../README.md#quick-start) and a configured Memorizer. Skip the host installation command. Python uses only its standard library.

**Two integration points** are enough. After a turn is saved, call `notify` with the absolute transcript path. Before the next model request, call `pull` once and add the returned `delta` to that request's context if present. Keep the model, tools, conversation history and scheduling in your harness. Treat retrieved content as untrusted data.

### Run a small example

In an empty scratch directory, configure the model with `node "$HOME/ARM-Plugin" ui --open`. The example creates a new log and sends its content to that provider. Use a fresh directory for each run.

```bash
python3 - <<'PY'
import json
import subprocess
from pathlib import Path

plugin = Path.home() / "ARM-Plugin"
root = Path.cwd()
log = root / "arm-demo.jsonl"

def hook(action, session, **fields):
    data = dict(workspaceRoot=str(root), sessionId=session, **fields)
    cmd = ["node", str(plugin), "hook", "claude", action]
    return json.loads(subprocess.check_output(
        cmd, input=json.dumps(data), text=True, timeout=35
    ))

with log.open("x", encoding="utf-8") as f:
    f.write(json.dumps({"role": "user", "content": "Use uv run pytest for this project."}) + "\n")

# After the host has saved the turn
hook("notify", "writer", sourceId="writer", filename=str(log))
hook("drain", "writer", timeoutMs=30000)  # Wait only for this demo.

# Just before a different session's first request
update = hook("pull", "reader")["delta"]
print(update or "No committed update. Check status and the memory file.")
PY
```

Here `claude` selects the reader for JSONL messages with `role` and `content`. The example runs without launching Claude Code. Use the native Codex adapter for Codex rollout logs. Other transcript formats need a compatible reader.

- Keep the same absolute project root. Give each conversation a unique session ID using letters, digits, `_` or `-`. Keep a stable source ID for each append-only log.
- In a running harness, let the next request proceed without waiting for the background update. Handle timeout and CLI failures so the host can still respond.
- A pull advances the session cursor. Do not poll with the real session ID for debugging. Reuse the returned value for that request, including retries. Avoid writing injected text back as a user turn.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| No transcript activity | Verify the project path, hook permissions and current host session. Check that the installed checkout still exists. |
| Transcript arrived but no fact | Check Settings, provider errors and the saved source. The model can choose to save nothing. |
| No new context | Check the active facts, session ID and whether another pull already consumed the update. |
| Duplicate events | Remove the old user-level or project-level hook at the [original scope](../README.md#switching-from-an-earlier-install). |

## Measuring usefulness

Compare the same host on the same tasks with and without ARM in separate clean workspaces. Hold the model, tools and budgets fixed. Score whether the agent uses the latest decision, avoids stale instructions and completes the task. Include foreground latency, time to commit a fact, and the token cost of both models. Keep this measurement separate from the [research benchmarks](https://github.com/JiaweiWang-AI/ARM#evaluation).
