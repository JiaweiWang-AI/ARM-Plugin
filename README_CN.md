# ARM 编程智能体插件

[**首次安装**](#首次安装) · [**快速接入**](#快速接入) · [**接入示例**](examples/README.md) · [**Python 调用**](examples/README.md#python-harness) · [**研究代码**](https://github.com/JiaweiWang-AI/ARM) · [**项目主页**](https://jiaweiwang-ai.github.io/ARM/) · [**English**](README.md)

团队把测试命令从 `make test` 换成了 `uv run pytest`。下次打开编程助手时，怎样让它记得最新约定，还能追溯是谁在什么时候改的？

ARM 在后台读取新增的会话记录，整理项目记忆，在后续请求时把更新传给智能体。原来的模型、工具和任务调度都由宿主管理。

## 快速接入

**已经构建过 ARM？** 在目标项目目录运行对应的一条命令即可。

| 现有环境 | 项目级接入方式 |
| --- | --- |
| Codex CLI | `node "$HOME/ARM-Plugin" install codex --scope workspace` |
| Claude Code | `node "$HOME/ARM-Plugin" install claude --scope workspace` |
| 自有 Python 程序，已记录兼容的 JSONL | [用现有 CLI 接入两个位置](examples/README.md#python-harness) |

### 首次安装

需要 Git、Node.js **22.15 或更高版本**和 npm。以下命令用 Node.js **24.24.0** 验证过。在可信的目标项目中执行。使用 **Claude Code** 时，将最后一行的 `codex` 换成 `claude`。

```bash
git clone https://github.com/JiaweiWang-AI/ARM-Plugin.git "$HOME/ARM-Plugin" &&
npm --prefix "$HOME/ARM-Plugin" run setup &&
node "$HOME/ARM-Plugin" install codex --scope workspace
```

前两行只需执行一次。请保留源码目录，钩子会用到其中的文件。最后一行写入项目的 `.codex/hooks.json` 或 `.claude/settings.json`。追加 `--dry-run` 可预览变更。省略 `--scope workspace` 会安装到用户级。已有旧版时，请先看[迁移说明](#更新与卸载)。

1. 打开本地面板的 **Settings**，配置负责整理记忆的模型和密钥。若面板没有自动打开，在项目目录运行 `node "$HOME/ARM-Plugin" ui --open`。
2. 启动或重新打开编程助手，检查项目钩子。Codex 不加载未信任目录中的项目钩子。先核对项目，再用 `/hooks` 检查命令。只批准你信任的命令。
3. 告诉助手“请记住，这个项目用 `uv run pytest` 跑测试”。等 `.arm/memories.md` 出现该记录，在同一项目新建会话，问“跑测试用哪条命令？”

> 启用前请核对模型服务商和已有的 `OPENAI_API_KEY`。会话片段可能发送给配置的模型服务商并产生费用。请勿提交密钥、`.arm/` 或带有本机路径的钩子配置。

## 使用示例

### 验证跨会话记忆

在一个已接入的空白测试项目中，先要求助手记住 `make test`。确认写入后，再明确告诉它改用 `uv run pytest`，旧命令已停用。等记忆更新后，在新会话中询问测试命令。核对新命令、旧记录状态和来源。换到独立项目后，不应再收到前一个项目的记忆。

### 接入自己的 Python 程序

如果已经保存逐行 JSON 消息，每行包含 `role` 和 `content`，可以沿用现有读取器。完成构建和模型配置后，跳过安装宿主钩子的命令。

| 时机 | 调用 | 处理方式 |
| --- | --- | --- |
| 每回合写完会话日志 | `notify` | 传入项目目录、会话 ID、稳定的日志 ID 和日志绝对路径，后台更新记忆 |
| 下次请求模型之前 | `pull` | 读取一次 `delta`，有内容时作为补充上下文传给模型，无内容时照常执行 |

[可直接运行的 Python 示例](examples/README.md#python-harness)只用标准库调用现有 Node.js CLI。这里的 `claude` 选择现成的消息读取器，无需启动 Claude Code。示例里的 `drain` 用于等待写入完成，日常请求无需等待。读取会推进当前会话的同步位置，调试时请使用独立的会话 ID。

[查看宿主事件对照](examples/README.md#what-the-installed-hooks-do) · [排查没有更新的原因](examples/README.md#troubleshooting) · [评估接入效果](examples/README.md#measuring-usefulness)

## 查看记忆

在目标项目中执行。`status` 查看处理进度，`verify` 检查记录结构和来源链接。事实含义是否正确还要对照原始会话。

```bash
node "$HOME/ARM-Plugin" status
node "$HOME/ARM-Plugin" verify
node "$HOME/ARM-Plugin" ui --open
```

![ARM 本地面板的项目活动、记忆和来源](assets/images/webui-overview.png)

用 Ctrl+C 关闭面板。注入的上下文有长度限制，完整记录保存在 `.arm/memories.md`。

## 其他宿主

DSH NEXT 在构建后运行 `node "$HOME/ARM-Plugin" install dsh --profile desktop`，把 `desktop` 换成实际配置名，再重新加载。打包时需要 PATH 中有 `pnpm`。多帧 Zstandard 日志建议使用 pnpm 10.19.0 和 Node.js 24.24.0。OpenClaw 和 Hermes 适配器目前处于实验阶段。

## 更新与卸载

先停止旧版进程，用旧版 CLI 按原范围卸载钩子或 DSH 配置，避免用户级和项目级钩子同时触发。移动源码目录前，请先卸载对应项目的钩子。以下是 Codex 的卸载命令，Claude Code 用户将 `codex` 换成 `claude`。

```bash
node "$HOME/ARM-Plugin" uninstall codex --scope workspace
```

原地更新时运行 `git -C "$HOME/ARM-Plugin" pull --ff-only`，重新执行构建与接入命令。

## 开发与许可

仓库含 CLI、记忆核心、本地面板与五个宿主适配器。8 个包均为私有工作区模块。在源码目录运行 `npx --yes pnpm@10.19.0 verify` 可检查格式、构建、类型和测试。Hermes 测试需要 Python 3，真实模型测试需另行开启。

[论文及引用](https://github.com/JiaweiWang-AI/ARM#citation)和[评测入口](https://github.com/JiaweiWang-AI/ARM#evaluation)在研究仓库。插件独立存储记忆，实际接入效果需要在目标宿主上单独评测。

基于[Mianjia Huang 的原始实现](https://github.com/WIndki/ARM-Framework-Plugin/tree/864e8dbeb10b21ced058a5b3e3fbe4512220e098)，采用 [MIT 许可](LICENSE)。当前版本支持从 GitHub 源码安装，更新了工作区依赖和测试。
