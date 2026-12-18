---
title: linux-cleanup
description: 一个 Bash 命令行工具，在路径白名单、闲置阈值和交互确认的保护下，通过永久删除可再生成的缓存来回收 Linux 上的磁盘空间。
slug: /
sidebar_label: 简介
sidebar_position: 1
last_update:
  date: 2026-12-18
---

# linux-cleanup

**这是 linux-cleanup 的使用手册。linux-cleanup 是一个用 Bash 写的命令行工具，用来删除 Linux 上可重新生成的缓存、日志和残留文件；桌面应用则在窗口中运行它的 all-safe 清理。** 这个工具会永久删除文件，所以这些页面是为真正运行之前的那一刻写的：当你想知道某个模式会检查哪些路径、哪些东西它拒绝碰、以及运行后报告会记录什么。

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
| **软件包版本** | npm 上的 2.1.1（2026-11-22）；已安装的版本请用 `linux-cleanup --version` 查看 |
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
