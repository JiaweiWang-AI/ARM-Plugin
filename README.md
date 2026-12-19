# ARM for coding agents

[**First install**](#first-install) · [**Quick start**](#quick-start) · [**Examples**](examples/README.md) · [**Python harness**](examples/README.md#python-harness) · [**Research code**](https://github.com/JiaweiWang-AI/ARM) · [**Project page**](https://jiaweiwang-ai.github.io/ARM/) · [**简体中文**](README_CN.md)

ARM gives your coding agent a memory for project decisions. Tell it once that your team switched from `make test` to `uv run pytest`. In a new session, it can pick up the current command and trace the decision back to the conversation.

Your agent keeps its own model, tools and control loop. ARM reads new transcript entries in the background and supplies committed changes on a later prompt.

## Quick start

**Already built ARM?** Run one command from the project you want to connect.

| Your harness | Connect this project |
| --- | --- |
| Codex CLI | `node "$HOME/ARM-Plugin" install codex --scope workspace` |
| Claude Code | `node "$HOME/ARM-Plugin" install claude --scope workspace` |
| Your own loop with compatible JSONL | [Call the existing CLI at two points](examples/README.md#python-harness) |

### First install

Use Git, Node.js **22.15+** and npm. We tested Node.js **24.24.0**. In a trusted project, run the following for **Codex CLI**. For **Claude Code**, replace `codex` on the last line with `claude`.

```bash
git clone https://github.com/JiaweiWang-AI/ARM-Plugin.git "$HOME/ARM-Plugin" &&
npm --prefix "$HOME/ARM-Plugin" run setup &&
node "$HOME/ARM-Plugin" install codex --scope workspace
```

The first two lines build the plugin once with pinned pnpm and a frozen lockfile. Keep the checkout in place. The final command writes project hooks to `.codex/hooks.json` or `.claude/settings.json`. Add `--dry-run` to preview it. Omitting `--scope workspace` installs user-wide hooks. [Upgrading an old install?](#switching-from-an-earlier-install)

1. In **Settings**, choose a Memorizer model and configure its API key. If the dashboard did not open, run `node "$HOME/ARM-Plugin" ui --open` in the project.
2. Start or reopen your agent. Codex skips project hooks in untrusted directories. Review the project first, then use `/hooks` to inspect the commands. Approve only commands you trust.
3. Say “Remember that this project runs tests with `uv run pytest`.” Wait until the fact appears in `.arm/memories.md`. Open a fresh session in the same project and ask “How do I run tests?”

> Before enabling ARM, check the provider and any existing `OPENAI_API_KEY`. Conversation excerpts can be sent to the configured model and incur charges. Keep credentials, `.arm/` and machine-specific hook paths out of commits.

## Examples

| Goal | Example |
| --- | --- |
| Check that a newer decision replaces an older one | [Two sessions and a separate project](examples/README.md#cross-session-check) |
| See which host events ARM uses | [Codex and Claude Code hooks](examples/README.md#what-the-installed-hooks-do) |
| Reuse a Python harness that writes JSONL | [Notify after saving a turn, pull before requesting a response](examples/README.md#python-harness) |
| Compare your agent with and without ARM | [What to measure](examples/README.md#measuring-usefulness) |

## Inspect memory

From the connected project, use `status` to see activity and `verify` to check saved references. Open the dashboard to compare a fact with its source.

```bash
node "$HOME/ARM-Plugin" status
node "$HOME/ARM-Plugin" verify
node "$HOME/ARM-Plugin" ui --open
```

![Local ARM dashboard showing project activity, memory and source links](assets/images/webui-overview.png)

The dashboard stays open until you press Ctrl+C. If updates are missing, see [troubleshooting](examples/README.md#troubleshooting).

## Other hosts

For DSH NEXT, run `node "$HOME/ARM-Plugin" install dsh --profile desktop` after building. Replace `desktop` with your profile and reload it. Packaging requires `pnpm` on PATH. Use pnpm 10.19.0 and Node.js 24.24.0 for multi-frame Zstandard logs. OpenClaw and Hermes adapters are experimental.

## Switching from an earlier install

Close old ARM processes and use the previous CLI to remove its hooks or DSH bundle at the original scope. Project hooks can run alongside existing user-wide hooks and duplicate events.

To disconnect this project, run the command for the installed host before moving the checkout.

```bash
node "$HOME/ARM-Plugin" uninstall codex --scope workspace
```

For Claude Code, replace `codex` with `claude`. To update in place, run `git -C "$HOME/ARM-Plugin" pull --ff-only`, repeat setup and reinstall your chosen hooks.

## Development

The [CLI](packages/cli) connects the [memory core](packages/core), [dashboard](packages/webui) and five adapters. All eight packages are private workspace modules. Run `npx --yes pnpm@10.19.0 verify` in the checkout for lint, builds, type checks and tests. Hermes tests require Python 3. Live model tests are opt-in.

## Research and license

ARM-Plugin applies the [ARM paper](https://github.com/JiaweiWang-AI/ARM#citation) to coding agents. The [research implementation and benchmark runners](https://github.com/JiaweiWang-AI/ARM#evaluation) have their own storage and evaluation protocols. Performance in a coding harness needs separate measurement.

[MIT](LICENSE). Based on [Mianjia Huang’s original implementation](https://github.com/WIndki/ARM-Framework-Plugin/tree/864e8dbeb10b21ced058a5b3e3fbe4512220e098), with a GitHub source installer, local workspace dependencies and updated tests.
