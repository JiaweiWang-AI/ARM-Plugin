# 编码助手中的 ARM

[项目主页](https://jiaweiwang-ai.github.io/ARM/) · [论文代码](https://github.com/JiaweiWang-AI/ARM) · [论文引用](https://github.com/JiaweiWang-AI/ARM#citation) · [English](README.md)

ARM 从编码助手已有的对话记录中提取项目决策，在后台更新 `.arm/memories.md`，并在后续交互时同步变化。你可以在本地控制台检查记忆和原始对话的对应关系。

## 从 GitHub 安装

准备 Git、Node.js 和 npm。测试使用 Node.js **24.24.0**。如已装过旧版，请先阅读[旧版迁移](#旧版迁移)。

在你信任的项目目录中运行以下三行，即可接入 **Codex CLI**。

```bash
git clone https://github.com/JiaweiWang-AI/ARM-Plugin.git "$HOME/ARM-Plugin" &&
npm --prefix "$HOME/ARM-Plugin" run setup &&
node "$HOME/ARM-Plugin" install codex --scope workspace
```

前两行下载并构建源码，使用固定版本的 pnpm 和锁文件。请保留源码目录。第三行只向当前项目的 `.codex/hooks.json` 写入钩子。接入另一个项目时，只要在该项目中执行第三行。

1. 在本地控制台的 **Settings** 里选择记忆模型，配置 API 密钥。如果没有自动打开，运行 `node "$HOME/ARM-Plugin" ui --open`。
2. 在 Codex 中使用 `/hooks` 检查并批准可信的钩子。
3. 告诉助手“这个项目用 `uv run pytest` 跑测试”。等记忆库中出现该条记录，再在同一项目里新开会话，问“这里怎么跑测试？”

记忆模型可能将对话片段发给指定服务商并产生费用。启用前检查服务商和已有的 `OPENAI_API_KEY`。不要把 `.arm/`、密钥或包含本机路径的钩子配置提交到仓库。

## 其他编码助手

保留前两行，将第三行替换为对应命令。

| 编码助手 | 命令 | 范围 |
| --- | --- | --- |
| Claude Code | `node "$HOME/ARM-Plugin" install claude --scope workspace` | 当前项目的 `.claude/settings.json` |
| DSH NEXT | `node "$HOME/ARM-Plugin" install dsh --profile desktop` | 把 `desktop` 换成你的配置名称，安装后重新加载 |

DSH 需要在 PATH 中提供 pnpm。建议使用 pnpm 10.19.0 和 Node.js 24.24.0，以便完整读取多帧 Zstandard 日志。OpenClaw 和 Hermes 适配器仍在试验阶段。

可在安装命令末尾加 `--dry-run` 预览改动。Codex 和 Claude Code 省略 `--scope workspace` 会将钩子写入用户级配置。

## 检查与卸载

在目标项目目录中按需分别执行以下命令。

```bash
node "$HOME/ARM-Plugin" ui --open
node "$HOME/ARM-Plugin" status
node "$HOME/ARM-Plugin" verify
node "$HOME/ARM-Plugin" uninstall codex --scope workspace
```

控制台可用 Ctrl+C 关闭。`status` 显示钩子的触发情况，`verify` 检查已保存记忆的结构和来源链接。记忆内容是否准确，请在控制台对照原始对话查看。

## 旧版迁移

先关闭旧版 ARM 进程，再用旧版 CLI 按原安装范围卸载钩子或 DSH 配置。例如，原先装的是用户级 Codex 钩子，就运行 `arm uninstall codex`。项目级安装不会清除已有的用户级钩子，同时启用会导致重复触发。

移动源码目录前，先按安装时的目标和范围卸载。更新当前版本时，运行 `git -C "$HOME/ARM-Plugin" pull --ff-only`，再执行构建和接入命令。

## 开发与许可

8 个包均为仓库内的私有工作区模块，安装时无需下载全局 ARM 包。在源码目录执行 `npx --yes pnpm@10.19.0 verify` 可以检查格式、构建、类型和测试。Hermes 的部分测试需要 Python 3，真实模型测试需另行开启。

保留[原始实现](https://github.com/WIndki/ARM-Framework-Plugin/tree/864e8dbeb10b21ced058a5b3e3fbe4512220e098)的 [MIT 许可](LICENSE)。此版本支持从 GitHub 构建和安装，更新了工作区依赖与测试。
