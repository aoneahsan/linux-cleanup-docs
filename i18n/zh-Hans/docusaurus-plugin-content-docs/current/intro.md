---
title: "清理旧缓存，释放 Linux 磁盘空间"
description: 一个 Bash 命令行工具，在路径白名单、闲置阈值和交互确认的保护下，通过永久删除可再生成的缓存来回收 Linux 上的磁盘空间。
slug: /
sidebar_label: 简介
sidebar_position: 1
last_update:
  date: 2026-12-22
---

# linux-cleanup

linux-cleanup 会在真正删除之前，列出缓存路径和它们的限制。 **这是 linux-cleanup 的使用手册。linux-cleanup 是一个用 Bash 写的命令行工具，用来删除 Linux 上可重新生成的缓存、日志和残留文件；桌面应用则在窗口中运行它的 all-safe 清理。** 这个工具会永久删除文件，所以这些页面是为真正运行之前的那一刻写的：当你想知道某个模式会检查哪些路径、哪些东西它拒绝碰、以及运行后报告会记录什么。

这份文档写给在自己的电脑或服务器上运行它的人：Gradle、pnpm 或 Playwright 缓存越积越多的开发者，用 cron 安排每周 all-safe 运行的管理员，以及下载了桌面应用、想了解它遵循哪些规则的人。每一页描述的都是已发布的 CLI 和桌面应用，从不描述未发布的代码。

在这里你可以查到每个模式和参数，阅读完整的受保护路径清单，按指南设置别名、cron 任务或卸载，查看每个版本改了什么，以及在运行出问题时该怎么办。“从这里开始”下的五页都很短，应当最先读。

获取 linux-cleanup：[npm 上](https://www.npmjs.com/package/linux-cleanup) · [官网](https://linux-cleanup.aoneahsan.com/zh-Hans/) · [方案与价格](https://linux-cleanup.aoneahsan.com/zh-Hans/pricing) · [下载桌面应用](https://linux-cleanup.aoneahsan.com/zh-Hans/download) · [所有获取渠道](/apps)

这是一个**会删除数据的工具**。每次删除都是永久的，无法撤销。它的安全来自一开始就拒绝触碰不该碰的东西，而不是事后能把东西放回去。

:::danger 此工具会永久删除文件
没有撤销、回收站或备份步骤。实际清理会永久删除所选文件。确认之前，先用 `--dry-run` 预览所选模式。

在让它删除任何内容之前，请先阅读 **[会删除什么](./safety/what-it-deletes.md)** 并运行 **[只读预览](./safety/preview-first.md)**。
:::

| | |
|---|---|
| **软件包版本** | npm 上的 2.1.2（2026-12-24）；已安装的版本请用 `linux-cleanup --version` 查看 |
| **平台** | 仅限 Linux——`bash` ≥ 4 和 GNU coreutils |
| **许可证** | [MIT](https://github.com/aoneahsan/linux-cleanup/blob/main/LICENSE)——自 1.4.0 起 |
| **网络访问** | 联网时启动会请求一次公开的版本记录；安装或更新时还会用到 npm 或 GitHub |
| **作者** | [Ahsan Mahmood](https://aoneahsan.com) · [aoneahsan@gmail.com](mailto:aoneahsan@gmail.com) |

## 从这里开始 {#start-here}

这份文档是为一个会删除数据的工具有意按顺序编排的。第一次真正运行之前，请按顺序读完这五页。

| 步骤 | 页面 | 原因 |
|---|---|---|
| 1 | [会删除什么](./safety/what-it-deletes.md) | 按类别列出的完整目标清单 |
| 2 | [删除前先预览](./safety/preview-first.md) | 先只读扫描，再对所选模式做试运行 |
| 3 | [安全防护](./safety/guards.md) | 路径被删除前必须通过的四道关卡 |
| 4 | [安装](./getting-started/installation.md) | `npx`、全局 `npm` 或 `git clone` |
| 5 | [快速开始](./getting-started/quick-start.md) | 您的第一次实际清理 |

## 常用指南 {#popular-guides}

- [腾出最多空间](./guides/reclaim-the-most-space.md)：先查看磁盘占用，再在选择路径之前预览每个模式。
- [别名与每周 cron](./guides/alias-and-cron.md)：安装程序会写入什么，以及如何再把它去掉。
- [all-safe 模式](./modes/all-safe.md)：一次处理所有可重新生成的缓存，专为无人值守运行设计。
- [闲置的 node_modules](./modes/node-modules-finder.md)：N 天没动过的项目，在你确认后逐个删除。
- [系统清理](./modes/system-cleanup.md)：apt、journal、Snap 修订版和 `/tmp` 中的旧文件，需要 sudo，适用于 Debian 和 Ubuntu。
- [受保护路径](./reference/protected-paths.md)：它拒绝删除的全部位置清单。
- [CLI 参数](./reference/cli-flags.md)：所有模式、选项、别名和默认值，集中在一页。
- [删除不可撤销](./safety/irreversibility.md)：真正运行结束后，“没有撤销”意味着什么。
- [桌面应用](./desktop/overview.md)：应用如何运行 CLI，以及哪些数据会离开你的电脑。
- [恢复](./recovery.md)：误删之后应采取的步骤。
- [卸载](./guides/uninstall.md)：移除软件包、别名、cron 条目和日志。
- [更新日志](./changelog.md)：CLI 每个版本改了什么。

## 它擅长什么 {#what-it-is-good-at}

- **展示候选项。** 扫描会列出缓存根目录及其当前大小。试运行会走完所选清理流程并列出拟执行的操作。
- **不删错东西。** [路径白名单](./reference/protected-paths.md)会在解析符号链接之后，硬性拒绝 `~/Documents`、`~/.ssh`、`~/.config`、`/etc` 等目录。
- **不碰最近用过的文件。** 自 1.2.0 起，默认是*修剪*而不是清空：在一个缓存中，只删除 100 天以上未被访问的文件。见[闲置阈值关卡](./safety/guards.md#guard-2--the-staleness-gate)。
- **记录每次运行。** 命令行会保留本地日志。引导式流程会写一份 [JSON 会话报告](./reference/report-schema.md)（除非被关闭）；试运行不会。
- **检查更新。** 启动时，命令行会在可用时通过 HTTPS 读取一份公开的版本记录。

## 它不是什么 {#what-it-is-not}

说清边界比列功能更有用。

- **不是备份工具。** 它只删除，从不归档。它删除的东西无法在工具内恢复。
- **不是撤销工具。** [`--scan`](./modes/scan.md) 只读；`--dry-run` 预览所选清理；二者都无法在实际运行后恢复文件。
- **不是安全扫描器。** 它不会查找密钥、恶意软件或漏洞。
- **不跨平台。** 仅限 Linux。npm 软件包声明了 `"os": ["linux"]`。
- **并非支持所有发行版。** `$HOME` 内的缓存清理在任何发行版上都能用，但 [`--system` 模式仅支持 Debian/Ubuntu](./distro-support.md)——它会直接调用 `apt` 和 `dpkg`。
- **不能代替您的判断。** 确认之前，请先看清它打算做什么。

## 30 秒版本 {#the-30-second-version}

```bash
# 1. 看看能回收多少空间。不删除任何内容。
npx linux-cleanup --scan

# 2. 预览所选清理，不删除任何内容。
npx linux-cleanup --all-safe --dry-run

# 3. 运行引导式流程。每项删除前都先确认。
npx linux-cleanup
```

第 3 步是默认模式。它会依次走过十个类别，每个类别前都会询问，显示已回收字节的累计数，并在最后写一份报告。见[引导流程](./modes/walkthrough.md)。

## 第一次清理：从先看一眼到读报告 {#first-cleanup}

第一次运行，大部分时间花在阅读上。下面的顺序是这份文档处处默认的顺序，工具本身也是围绕它设计的。

1. **检查机器。** 运行 `npx linux-cleanup --self-test`。它会检查 `bash`、`find`、`du`、`realpath` 以及其他必需命令，执行语法和安全关卡检查，并指出第一个缺少的东西，附上修复提示。不会删除任何文件。
2. **看看磁盘。** `--scan` 列出每一类缓存及其当前大小，`--audit` 列出主目录中最大的 20 项。两者合起来，能看出你想腾出的空间究竟在缓存里，还是在你自己的文件里。
3. **预览整批操作。** `--all-safe --dry-run` 会走完全部可再生数据的清理，并打印它会删除的内容，但不真的删除。请读一遍列表。如果某个路径让你意外，先到[它会删除什么](./safety/what-it-deletes.md)里查清楚再继续。
4. **在掌控下运行。** 不带任何参数启动工具即进入引导式流程；或者运行 `--all-safe`，回答那唯一一次整批确认。引导式流程在十个步骤的每一步之前都会询问，并随时显示已腾出的字节总数。
5. **读记录。** 会话日志保存在 `~/.linux-cleanup/logs/`，引导式流程还会在 `~/.linux-cleanup/reports/` 写一份 JSON 报告。`--reports` 列出过去的会话，并可把报告转成 Markdown 或 HTML。
6. **定下习惯。** 如果结果符合预期，`--install-cron` 会添加每周一次的 `--all-safe -y` 运行，`--install-alias` 会添加一个 `cleanup` 别名。两者都有对应的卸载参数。

顺序之所以重要，是因为这个工具无法把任何东西还回来。每一步都会让你看到更多，然后下一步才被允许删除。

## 怎样读试运行的输出 {#reading-a-dry-run}

试运行会打印真实运行将执行的操作，并在删除任何东西之前停下。它的输出里有三点值得检查。第一是路径：每条路径都应位于你认得的缓存里，在 `~/.cache`、`~/.npm/_cacache` 或类似的根目录之下。第二是大小，与 `--scan` 显示的对比：扫描报告的是整个缓存根目录的大小，而修剪只计算超过闲置阈值的文件，所以试运行的数字可能小得多，这个差距正是阈值在起作用。第三是被拒绝的内容：stderr 上的拒绝信息会写出拦下它的受保护路径，这说明路径白名单尽到了职责。试运行不写会话报告；如果想保留它的输出，请重定向到文件。

## 按权限划分的模式 {#modes-by-permission}

linux-cleanup 通过一个参数选定一种模式，模式分为四组。知道了所属的组，不必打开该模式的页面，就能知道它大致能做什么。

**只读。** [`--scan`](./modes/scan.md)、[`--audit`](./modes/home-audit.md)、[`--globals`](./modes/globals-audit.md)、`--list-targets`、`--self-test` 和 `--version` 从不删除清理目标。它们仍可能写本地日志；联网时，版本检查可能读取公开的版本记录。

**可再生数据的清理。** [引导式流程](./modes/walkthrough.md)、[`--menu`](./modes/menu.md)、[`--tui`](./modes/tui.md)、[`--all-safe`](./modes/all-safe.md)、[`--editor-ext`](./modes/editor-extensions.md) 和 [`--system`](./modes/system-cleanup.md) 删除的是所属工具能重新下载或重建的数据：包管理器缓存、浏览器和应用缓存、已被替代的编辑器扩展版本；在 sudo 下还有 apt 的残留、系统日志的旧条目、已停用的 Snap 修订版，以及 `/tmp` 中的旧文件。

**仅限交互。** [`--stale`](./modes/personal-stale-files.md)、[`--partials`](./modes/partial-downloads.md) 和 [`--node-modules`](./modes/node-modules-finder.md) 可能触及个人文件或项目文件。它们会列出候选项，并逐项等待你的回答。`--yes` 对它们无效。

**输出、修复与设置。** [`--reports`](./modes/reports.md)、`--export`、[`--doctor`](./modes/doctor.md)、[`--speed`](./modes/speed.md)、`--feedback`、`--debug-bundle`，以及别名和 cron 的安装程序，负责清理前后的事情。`--doctor` 修复 nvm、pnpm、bun、deno 和 cargo 损坏的 shell 初始化行；`--speed` 测量系统压力和启动时的工作量，它建议的每项修复都会单独询问。

模式与选项的完整对照见[模式矩阵](./reference/modes-matrix.md)，每个参数及其默认值见[命令行参数](./reference/cli-flags.md)。

## 四道关卡，按路径经过的顺序 {#four-guards}

清理模式选中的每条路径都要通过同样的检查，正因为有这些检查，才可以放心让工具在周日早上无人看管地运行。

1. **路径白名单。** 目标先用 `realpath` 解析，若落在受保护路径上或其内部，例如 `~/Documents`、`~/.ssh`、`~/.config` 或 `/etc`，就会被拒绝。符号链接无法把路径带过这一关，也没有任何参数能关闭它。
2. **闲置阈值。** 在缓存内部，只有访问时间和修改时间都早于阈值的文件才会被删除，默认 100 天，可用 `--days` 调整。属于工具而非缓存的内容，例如 Android 模拟器镜像，还必须没有任何正在运行的软件依赖它。`--purge-all` 会关闭这道阈值，做彻底清空。
3. **个人数据每次都要问。** 三个交互模式会逐项等待你说"是"，因为磁盘上没有任何信息能告诉程序，`~/Downloads` 里的某个文件是否是你仅有的一份。
4. **sudo 受限。** 只有 `--system` 会调用 `sudo`，而且只用于一份固定的操作清单，每项单独询问。丢弃页缓存的默认答案是否。

[安全关卡](./safety/guards.md)逐一说明每道关卡，也说明了哪些空白是任何关卡都覆盖不到的。

## 它的文件放在哪里 {#where-files-go}

所有输出都放在同一个数据根目录下。通过 `npx` 或 `npm` 全局安装时，根目录是 `~/.linux-cleanup/`；通过 `git clone` 时，就是克隆目录本身。两者都可以用[环境变量](./reference/environment-variables.md)改掉。

| 文件夹 | 存放内容 |
|---|---|
| `logs/` | 每次会话一份日志，以及每周运行写入的 `cron.log` |
| `reports/` | 引导式流程的 JSON 报告，以及用 `--export` 生成的 Markdown 或 HTML 版本 |
| `feedback/` | 用 `--debug-bundle` 创建的调试包，以及意外退出后写下的崩溃包 |

崩溃包里有会话日志、最近一份 JSON 报告和一份简短的系统清单。在你决定发送之前，它一直留在你的机器上；发送方法见[提交错误报告](./guides/send-a-bug-report.md)。桌面应用写入同样的 `logs/` 和 `reports/` 文件夹，所以窗口和终端共用一份历史。

## 能在哪些 Linux 上运行 {#which-linux}

清理主目录内的缓存，在任何装有 `bash` 4 或更新版本以及 GNU 工具的发行版上都能运行：Debian、Ubuntu、Mint 和 Pop!_OS，装齐必需命令之后的 Fedora、Arch、openSUSE 和 WSL 也可以。`--system` 则不同。它直接调用 `apt` 和 `dpkg`，所以只适合 Debian 和 Ubuntu；在其他系列上，它的 apt 步骤会一个接一个失败。[发行版支持](./distro-support.md)里的表格逐步列出了情况。

不支持 macOS，npm 包也会拒绝在那里安装。在 WSL 中，清理前请检查从 `$HOME` 指向 `/mnt/c/` 的每个符号链接：白名单保护的是 Linux 主目录下的路径，而不是其背后的每个 Windows 文件夹。只有走 `npx` 和 `npm install -g` 这两条路时才需要 Node.js 14 或更新版本。

## 按计划运行 {#on-a-schedule}

`--install-cron` 只在 crontab 中添加一条记录：每周日 03:00 运行 `--all-safe -y`，输出追加到 `logs/cron.log`。这是工具提供的唯一无人值守方式，并且按设计只针对可再生的缓存，因为 `--yes` 永远到不了交互模式。`--uninstall-cron` 会删除这条记录，[别名与每周 cron](./guides/alias-and-cron.md) 准确列出了每个安装程序写入的内容。桌面应用的付费方案里另有自己的计划任务；见[计划任务](./desktop/schedules.md)。

## 桌面应用和它的方案 {#desktop-and-plans}

桌面应用就是装进窗口里的同一个命令行工具。它内置 `cleanup.sh`，并只通过它运行一种模式，即 all-safe 清理：先试运行，你确认后再真实运行。哪些删除、哪些拒绝，规则都在命令行工具里；应用只展示它的决定，从不修改。可从[下载页面](https://linux-cleanup.aoneahsan.com/download)以 AppImage 或 .deb 安装。

命令行工具本身免费，采用 MIT 许可证。应用有三种方案，每一种都包含完整的 all-safe 清理、不限次数的试运行，以及同一份受保护路径清单：

| | Free | Pro | Team |
|---|---|---|---|
| 真实运行 | 每台电脑每月 15 次，登录后再加 15 次 | 无月度上限 | 无月度上限，每个席位都是 |
| 同步的回执（仅数字） | 无 | 最多 5 台电脑 | 每个席位最多 5 台电脑 |
| 计划任务与导出 | 无 | 有 | 有 |
| 团队报告 | 无 | 无 | 有 |

当前价格见[价格页面](https://linux-cleanup.aoneahsan.com/pricing)。登录使用 Google，且是可选的。文件路径和文件名从不离开你的电脑；登录后，各步骤的结果和大小只以数字形式同步。详情见[账户与方案](./desktop/accounts-and-plans.md)。

## 值得了解的退出码 {#exit-codes}

由 cron 运行的脚本要看退出码，下面这些值得留意：

- `0`：运行结束，每项请求的操作都已完成或被拒绝。
- `2`：未知参数或参数错误。会打印帮助，不清理任何东西。
- `3`：公开的版本记录要求先更新这个版本。
- `127`：缺少必需的命令。`--self-test` 会指出是哪一个。
- `130` 和 `143`：你按了 Ctrl-C，或者运行收到了 SIGTERM。两者都不算崩溃。

其他任何非零退出码都会在 `feedback/` 写入崩溃包。完整列表见[退出码](./reference/exit-codes.md)，桌面应用读取的机器可读事件流见 [JSON 事件](./reference/json-events.md)。

## 运行出了问题时 {#when-it-went-wrong}

可能出问题的情况有两种，各有各的页面。

如果工具拒绝了某些内容、提前停止，或在 cron 下失败，请从[故障排除](./troubleshooting.md)开始。大多数拒绝都是路径白名单在尽职，提示信息会写出那个受保护路径。

如果它删掉了你想保留的东西，请先读[恢复](./recovery.md)，再往那块磁盘写任何东西。缓存没有需要恢复的：所属工具会重新下载。对于个人文件，这一页说明如何在日志中找到那次运行，以及扫描磁盘的恢复工具能做什么、不能做什么。工具不保留任何备份，所以靠试运行和交互式询问来预防，是唯一真正的保护。

## 这份文档里的用语 {#glossary}

**可再生。** 所属程序能够重建或重新下载的数据，例如包缓存。只有可再生的数据会在不逐项询问的情况下被清理。

**修剪。** 删除缓存内部长期闲置的文件，同时保留缓存文件夹本身，让所属工具仍能找到自己的目录结构。自 1.2.0 起为默认行为。

**清空。** 不论新旧，删除目标中的全部内容。仅在使用 `--purge-all` 时发生。

**受保护路径。** 在解析符号链接之后，被路径白名单拒绝的位置。

**试运行。** 走一遍所选模式、打印将执行的操作但不删除任何东西的运行。

**会话报告。** 引导式流程在结束时写下的 JSON 报告，可用 `--export` 转成 Markdown 或 HTML。

**数据根目录。** 存放日志、报告和反馈包的唯一文件夹；通过 npm 安装时为 `~/.linux-cleanup/`。

## 这份文档的语言与版本 {#languages}

这份文档以英式英语写成，并以十种语言发布：英语、简体中文、印地语、西班牙语、阿拉伯语、法语、巴西葡萄牙语、俄语、日语和乌尔都语。阿拉伯语和乌尔都语从右向左阅读。命令、参数和路径在所有语言中都保持你输入时的原样。各页面以 npm 上发布的命令行工具为准，[更新日志](./changelog.md)记录了每一个版本，从 1.2.0 改为修剪，一直到 2.1.2。

## 谁在做 linux-cleanup {#who-makes-it}

linux-cleanup 由 Zaions 的 Ahsan Mahmood 开发。命令行工具的代码以 MIT 许可证在 GitHub 上公开，欢迎通过 `--feedback` 报告错误。[关于](./about.md)介绍了设计原则和参与方式，[开发者页面](/about-developer)讲述了这个项目的由来，并列出同一作者的其他产品。

## 关于这份文档的问题 {#faq}

### 第一次运行前需要读完所有页面吗？ {#read-every-page}

不需要。“从这里开始”下的五页已经涵盖它删除什么、如何预览、保护机制、安装和第一次运行。其余页面是参考资料，用到某个模式或参数时再查。

### 这些页面描述的是哪个版本？ {#which-version}

npm 上已发布的 CLI 和官网上已发布的桌面应用。当某个版本改变了页面所描述的行为时，页面才会更新；更新日志列出了所有版本。

### linux-cleanup 需要 root 吗？ {#need-root}

不需要。它以普通用户身份运行。只有 `--system` 模式会请求 sudo，而且该模式面向 Debian 和 Ubuntu。

### 桌面应用的方案和下载在哪里？ {#plans-and-download}

在官网上：[下载页面](https://linux-cleanup.aoneahsan.com/zh-Hans/download)提供 AppImage 和 .deb，[价格页面](https://linux-cleanup.aoneahsan.com/zh-Hans/pricing)列出 Free、Pro 和 Team 方案。[账户与方案](./desktop/accounts-and-plans.md)说明登录后有什么变化。

### 出了问题，该看哪里？ {#something-went-wrong}

遇到拒绝、缺少依赖或 cron 失败，先看[故障排查](./troubleshooting.md)。如果误删了需要的文件，在向那块磁盘写入任何东西之前，先读[恢复](./recovery.md)。
