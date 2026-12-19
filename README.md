# ARM for coding agents

[Project page](https://jiaweiwang-ai.github.io/ARM/) · [Research code](https://github.com/JiaweiWang-AI/ARM) · [Paper citation](https://github.com/JiaweiWang-AI/ARM#citation) · [简体中文](README_CN.md)

ARM remembers project decisions across coding sessions. It reads the host’s conversation log, updates `.arm/memories.md` in the background and gives the agent changes on later turns. The [local dashboard](#inspect-memory) lets you trace a memory back to its source.

## Quick start

Use Git and Node.js with npm. We tested Node.js **24.24.0**. Run the following in a trusted project to connect **Codex CLI**. [Switching from an earlier install?](#switching-from-an-earlier-install)

```bash
git clone https://github.com/JiaweiWang-AI/ARM-Plugin.git "$HOME/ARM-Plugin" &&
npm --prefix "$HOME/ARM-Plugin" run setup &&
node "$HOME/ARM-Plugin" install codex --scope workspace
```

The first two lines build the CLI once with pinned pnpm and a frozen lockfile. Keep the checkout in place. The last line adds hooks to this project’s `.codex/hooks.json`. For another project, run just the last line there.

1. In the local dashboard, open **Settings**, choose a Memorizer model and provide its API key. If the dashboard did not open, run `node "$HOME/ARM-Plugin" ui --open`.
2. In Codex, review the hooks with `/hooks`. Enable them only for a project you trust.
3. Tell the agent “Use `uv run pytest` to run this project’s tests.” Once the decision appears in the vault, start a new session in the same project and ask “How do I run the tests?”

> The Memorizer can send conversation excerpts to the configured model provider and incur API charges. Check the provider and any existing `OPENAI_API_KEY` before enabling hooks. Keep `.arm/`, keys and machine-specific hook paths out of commits.

## Other hosts

Use the same clone and setup commands. Replace the third line with **one** of the following.

| Host | Command | Scope |
| --- | --- | --- |
| Claude Code | `node "$HOME/ARM-Plugin" install claude --scope workspace` | Current project, `.claude/settings.json` |
| DSH NEXT | `node "$HOME/ARM-Plugin" install dsh --profile desktop` | Named profile. Replace `desktop` with your profile and reload it. |

DSH NEXT needs `pnpm` on your PATH for packaging. Use pnpm 10.19.0 and Node.js 24.24.0 for multi-frame Zstandard logs. The OpenClaw and Hermes adapters are experimental.

Append `--dry-run` to preview changes. For Codex or Claude Code, omit `--scope workspace` only if you want user-wide hooks.

## Inspect memory

From the project directory, run each command separately. The UI stays open until you press Ctrl+C.

```bash
node "$HOME/ARM-Plugin" ui --open
node "$HOME/ARM-Plugin" status
node "$HOME/ARM-Plugin" verify
```

![ARM dashboard showing workspace activity and memory status](assets/images/webui-overview.png)

**Status** shows whether hooks have fired. **Verify** checks the structure and source links of saved memories. Open the vault to compare a claim with the conversation itself.

## Switching from an earlier install

Close running ARM processes and use the previous CLI to remove its hooks or DSH bundle **at the original scope** before switching. For instance, `arm uninstall codex` removes the old user-level Codex hooks. Installing new project hooks leaves user-level hooks in place. Avoid enabling both at once.

To remove this checkout’s integration, use the same target and scope you installed, for example `node "$HOME/ARM-Plugin" uninstall codex --scope workspace`. Remove hooks before moving the checkout. To update it in place, pull with `git -C "$HOME/ARM-Plugin" pull --ff-only`, rerun setup and reinstall the chosen integration.

## Development

The [CLI](packages/cli) connects the [core](packages/core), [dashboard](packages/webui) and five host adapters in a single pnpm workspace. All eight packages are private workspace modules built from this repository. No global ARM package is needed.

Run `npx --yes pnpm@10.19.0 verify` in the checkout for lint, build, type checks and tests. Python 3 is needed for Hermes provider tests. Live model tests are opt-in.

## License and origin

[MIT](LICENSE). This distribution builds on [Mianjia Huang’s original implementation](https://github.com/WIndki/ARM-Framework-Plugin/tree/864e8dbeb10b21ced058a5b3e3fbe4512220e098), with a GitHub source installer, local workspace dependencies and updated tests.
