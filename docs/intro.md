---
title: linux-cleanup
description: A Bash command-line utility that reclaims disk space on Linux by permanently deleting regenerable caches, behind a path allowlist, a staleness gate, and interactive confirmation.
slug: /
sidebar_label: Introduction
sidebar_position: 1
last_update:
  date: 2026-12-18
---

# linux-cleanup

**This is the manual for linux-cleanup, a Bash command-line tool that removes regenerable caches, logs and
leftovers on Linux, and for the desktop app that runs its all-safe cleanup in a window.** The tool deletes
files for good, so these pages are written for the moment before a real run: when you want to know which
paths a mode will visit, what it refuses to touch, and what the report records afterwards.

The docs are for anyone running it on their own machine or a server: developers whose Gradle, pnpm or
Playwright caches have grown, administrators who schedule a weekly all-safe run with cron, and people who
downloaded the desktop app and want to read the rules it follows. Every page describes the published CLI
and desktop app, never unreleased code.

Here you can look up each mode and flag, read the complete list of protected paths, follow the guides for
an alias, a cron job or an uninstall, check what changed in each release, and find out what to do when a
run went wrong. The five pages under Start here are short, and they are the ones to read first.

Get linux-cleanup: [on npm](https://www.npmjs.com/package/linux-cleanup) · [the website](https://linux-cleanup.aoneahsan.com/) · [plans and pricing](https://linux-cleanup.aoneahsan.com/pricing) · [download the desktop app](https://linux-cleanup.aoneahsan.com/download) · [all places](/apps)

It is a **destructive tool**. Every deletion is permanent, and there is no undo. Its safety comes from
refusing to touch the wrong things in the first place, not from being able to put them back.

:::danger This tool deletes files permanently
There is no undo, Trash or backup step. A real cleanup permanently removes the selected files. Use
`--dry-run` to preview the chosen mode before you confirm it.

Read **[What it deletes](./safety/what-it-deletes.md)** and run
**[the read-only preview](./safety/preview-first.md)** before you let it remove anything.
:::

| | |
|---|---|
| **Package version** | 2.1.1 on npm (2026-11-22); check `linux-cleanup --version` for the installed copy |
| **Platform** | Linux only — `bash` ≥ 4 and GNU coreutils |
| **License** | [MIT](https://github.com/aoneahsan/linux-cleanup/blob/main/LICENSE) — since 1.4.0 |
| **Network access** | One public release-record request on start when online; installing or updating also uses npm or GitHub |
| **Author** | [Ahsan Mahmood](https://aoneahsan.com) · [aoneahsan@gmail.com](mailto:aoneahsan@gmail.com) |

## Start here {#start-here}

This documentation is deliberately sequenced for a tool that erases data. Read these five pages in order
before the first real run.

| Step | Page | Why |
|---|---|---|
| 1 | [What it deletes](./safety/what-it-deletes.md) | The complete target list, by category |
| 2 | [Preview before deleting](./safety/preview-first.md) | Read-only scan, then a dry run of the selected mode |
| 3 | [Safety guards](./safety/guards.md) | The four gates a path must clear before deletion |
| 4 | [Installation](./getting-started/installation.md) | `npx`, global `npm`, or `git clone` |
| 5 | [Quick start](./getting-started/quick-start.md) | Your first real cleanup |

## Popular guides {#popular-guides}

- [Reclaim the most space](./guides/reclaim-the-most-space.md): inspect disk use, then preview each mode before you choose paths.
- [Alias and weekly cron](./guides/alias-and-cron.md): what the installer writes, and how to take it out again.
- [The all-safe mode](./modes/all-safe.md): every regenerable cache in one pass, the mode built for unattended runs.
- [Stale node_modules](./modes/node-modules-finder.md): projects untouched for N days, deleted one at a time after you confirm.
- [System cleanup](./modes/system-cleanup.md): apt, the journal, Snap revisions and aged `/tmp` files, with sudo, on Debian and Ubuntu.
- [Protected paths](./reference/protected-paths.md): the full list of places it refuses to delete.
- [CLI flags](./reference/cli-flags.md): every mode, option, alias and default on one page.
- [Deletion is permanent](./safety/irreversibility.md): what "no undo" means once a real run has finished.
- [The desktop app](./desktop/overview.md): how the app runs the CLI, and what leaves your computer.
- [Recovery](./recovery.md): the steps to take after a deletion you did not want.
- [Uninstall](./guides/uninstall.md): remove the package, the alias, the cron entry and the logs.
- [Changelog](./changelog.md): what changed in each CLI release.

## What it is good at

- **Showing the candidates.** A scan names cache roots and their current size. A dry run walks the selected
  cleanup and names proposed actions.
- **Not deleting the wrong thing.** A [path allowlist](./reference/protected-paths.md) hard-refuses
  `~/Documents`, `~/.ssh`, `~/.config`, `/etc` and friends, after symlink resolution.
- **Leaving recently-used files alone.** Since 1.2.0 the default is to *prune*, not wipe: within a cache,
  only files untouched for 100+ days are removed. See [the staleness gate](./safety/guards.md#guard-2--the-staleness-gate).
- **Recording the run.** The CLI keeps a local log. Guided walkthroughs write a
  [JSON session report](./reference/report-schema.md) unless disabled; dry runs do not.
- **Checking updates.** On start, the CLI reads a public release record over HTTPS when available.

## What it is not

Being clear about the boundaries is more useful than a feature list.

- **Not a backup tool.** It deletes; it never archives. Nothing it removes is recoverable from within the tool.
- **Not an undo tool.** [`--scan`](./modes/scan.md) reads only; `--dry-run` previews the selected cleanup;
  neither can recover files after a real run.
- **Not a security scanner.** It will not find secrets, malware, or vulnerabilities.
- **Not cross-platform.** Linux only. The npm package declares `"os": ["linux"]`.
- **Not fully cross-distro.** Cache cleanup inside `$HOME` works anywhere, but the
  [`--system` mode is Debian/Ubuntu only](./distro-support.md) — it calls `apt` and `dpkg` directly.
- **Not a substitute for your judgement.** Read what it proposes before you confirm it.

## The 30-second version

```bash
# 1. See what could be reclaimed. Deletes nothing.
npx linux-cleanup --scan

# 2. Preview the selected cleanup without deleting.
npx linux-cleanup --all-safe --dry-run

# 3. Run the guided walkthrough. Review each choice before deletion.
npx linux-cleanup
```

Step 3 is the default mode. It walks ten categories, asks before each one, shows a running total of bytes
reclaimed, and writes a report at the end. See [Walkthrough](./modes/walkthrough.md).

## Questions about these docs {#faq}

### Do I need to read every page before a first run? {#read-every-page}

No. The five pages under Start here cover what it deletes, how to preview, the guards, installation and a
first run. The rest is reference to look up when a mode or a flag comes up.

### Which version do these pages describe? {#which-version}

The CLI as published on npm and the desktop app as published on the website. A page changes when a release
changes the behaviour it describes, and the changelog lists every release.

### Does linux-cleanup need root? {#need-root}

No. It runs as a normal user. Only the `--system` mode asks for sudo, and that mode targets Debian and
Ubuntu.

### Where are the desktop app's plans and download? {#plans-and-download}

On the website: the [download page](https://linux-cleanup.aoneahsan.com/download) has the AppImage and the
.deb, and [the pricing page](https://linux-cleanup.aoneahsan.com/pricing) lists the Free, Pro and Team
plans. [Accounts and plans](./desktop/accounts-and-plans.md) explains what signing in changes.

### Something went wrong. Where do I look? {#something-went-wrong}

Start with [Troubleshooting](./troubleshooting.md) for refusals, missing dependencies and cron failures. If
files you wanted were removed, read [Recovery](./recovery.md) before writing anything else to that disk.
