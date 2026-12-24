---
title: "Free Linux disk space from old caches"
description: "The manual for linux-cleanup, a Bash tool that removes regenerable Linux caches for good, and its desktop app: the paths each mode visits and what it refuses."
slug: /
sidebar_label: Introduction
sidebar_position: 1
last_update:
  date: 2026-12-22
---

# linux-cleanup

linux-cleanup shows cache paths and their limits before a real removal. **This is the manual for linux-cleanup, a Bash command-line tool that removes regenerable caches, logs and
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
| **Package version** | 2.1.2 on npm (2026-12-24); check `linux-cleanup --version` for the installed copy |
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

## A first cleanup, from the first look to the report {#first-cleanup}

Most of a first run is reading. The order below is the one these pages
assume everywhere else, and it is the order the tool itself was designed around.

1. **Check the machine.** Run `npx linux-cleanup --self-test`. It probes `bash`, `find`, `du`, `realpath`
   and the other required commands, runs the syntax and safety-guard checks, and names the first thing
   missing with a hint for fixing it. Nothing is deleted.
2. **Look at the disk.** `--scan` lists every cache category with its current size, and `--audit` lists the
   20 largest entries in your home directory. Between them you can see whether the space you want back is
   in caches at all, or in your own files.
3. **Preview the batch.** `--all-safe --dry-run` walks the whole regenerable cleanup and prints what it
   would remove, without removing it. Read the list. If a path surprises you, look it up in
   [What it deletes](./safety/what-it-deletes.md) before going further.
4. **Run it with control.** Start the tool with no flag for the guided walkthrough, or run `--all-safe`
   and answer the one batch confirmation. The walkthrough asks before each of its ten steps and shows a
   running total of bytes reclaimed.
5. **Read the record.** The session log lands in `~/.linux-cleanup/logs/`, and a guided walkthrough also
   writes a JSON report to `~/.linux-cleanup/reports/`. `--reports` lists past sessions and converts a
   report to Markdown or HTML.
6. **Decide on a routine.** If the result is what you expected, `--install-cron` adds a weekly
   `--all-safe -y` run, and `--install-alias` adds a `cleanup` alias. Both have an uninstall flag.

The order matters because the tool cannot take anything back. Each step above shows you more before the
next one is allowed to delete.

## Reading a dry run {#reading-a-dry-run}

A dry run prints the actions a real run would take and stops short of removing anything. Three things are
worth checking in its output. First, the paths: each one should sit inside a cache you recognise, under
`~/.cache`, `~/.npm/_cacache` or a similar root. Second, the sizes against what `--scan` showed: the scan
reports whole cache roots, while a prune counts only files past the staleness threshold, so the dry run
can be much smaller, and that difference is the gate at work. Third, anything refused: a refusal on
stderr names the protected path that stopped it, which means the allowlist did its job. A dry run writes
no session report, so if you want to keep its output, redirect it to a file.

## The modes, by what they are allowed to do {#modes-by-permission}

linux-cleanup picks one mode from one flag, and the modes fall into four groups. Knowing the group tells
you most of what a mode can do before you read its page.

**Read-only.** [`--scan`](./modes/scan.md), [`--audit`](./modes/home-audit.md),
[`--globals`](./modes/globals-audit.md), `--list-targets`, `--self-test` and `--version` never delete a
cleanup target. They may still write a local log, and the release check may read the public release
record when you are online.

**Regenerable cleanup.** The [walkthrough](./modes/walkthrough.md), [`--menu`](./modes/menu.md),
[`--tui`](./modes/tui.md), [`--all-safe`](./modes/all-safe.md), [`--editor-ext`](./modes/editor-extensions.md)
and [`--system`](./modes/system-cleanup.md) remove data that the owning tool can download or rebuild:
package-manager caches, browser and application caches, superseded editor extensions, and, with sudo, apt
leftovers, old journal entries, disabled Snap revisions and aged `/tmp` files.

**Interactive only.** [`--stale`](./modes/personal-stale-files.md), [`--partials`](./modes/partial-downloads.md)
and [`--node-modules`](./modes/node-modules-finder.md) can reach personal or project files. They print
their candidates and wait for an answer on each entry. `--yes` does not apply to them.

**Output, repair and setup.** [`--reports`](./modes/reports.md), `--export`,
[`--doctor`](./modes/doctor.md), [`--speed`](./modes/speed.md), `--feedback`, `--debug-bundle` and the
alias and cron installers handle what happens around a cleanup. `--doctor` repairs broken shell-init lines
for nvm, pnpm, bun, deno and cargo; `--speed` measures system pressure and startup work, and any fix it
suggests asks separately.

The full grid of modes against options is on [the modes matrix](./reference/modes-matrix.md), and every
flag with its default is on [CLI flags](./reference/cli-flags.md).

## Four guards, in the order a path meets them {#four-guards}

Every path a cleanup mode selects has to pass the same checks, and the checks are the reason the tool can
be left to run on a Sunday morning without you.

1. **The path allowlist.** The target is resolved with `realpath` first, then refused if it lands on or
   inside a protected path such as `~/Documents`, `~/.ssh`, `~/.config` or `/etc`. A symlink cannot carry a
   path past it, and no flag turns it off.
2. **The staleness gate.** Inside a cache, a file goes only when both its access time and its modification
   time are older than the threshold, 100 days by default and set with `--days`. Tools rather than caches,
   such as Android emulator images, also need to be unused by any active software. `--purge-all` switches
   this gate off for a full wipe.
3. **Personal data asks every time.** The three interactive modes wait for a yes on each entry, because
   nothing on disk tells a program that a file in `~/Downloads` is the only copy you have.
4. **Sudo stays confined.** Only `--system` calls `sudo`, for a fixed list of operations, each prompted on
   its own. Dropping the page cache defaults to no.

[Safety guards](./safety/guards.md) explains each one, including the gaps no guard covers.

## Where its files go {#where-files-go}

All output lives under one data root. With `npx` or a global `npm` install that root is
`~/.linux-cleanup/`; with a `git clone` it is the clone directory itself, and both can be overridden with
[environment variables](./reference/environment-variables.md).

| Folder | What it holds |
|---|---|
| `logs/` | One log per session, plus `cron.log` from the weekly run |
| `reports/` | The walkthrough's JSON record, and Markdown or HTML copies made with `--export` |
| `feedback/` | Debug bundles you create with `--debug-bundle`, and crash bundles written after an unexpected exit |

A crash bundle holds the session log, the most recent JSON record and a short system manifest. It stays on
your machine until you choose to send it; [Send a bug report](./guides/send-a-bug-report.md) shows how.
The desktop app writes to the same `logs/` and `reports/` folders, so the window and the terminal share
one history.

## Which Linux it runs on {#which-linux}

Cleaning caches inside your home directory works on any distribution with `bash` 4 or newer and the GNU
utilities: Debian, Ubuntu, Mint and Pop!_OS, and also Fedora, Arch, openSUSE and WSL once the required
commands are present. `--system` is different. It calls `apt` and `dpkg` directly, so it belongs on Debian
and Ubuntu only; on other families its apt steps fail one by one. The table on
[Distro support](./distro-support.md) goes step by step.

macOS is not supported, and the npm package refuses to install there. Under WSL, look at any symlink from
`$HOME` into `/mnt/c/` before a cleanup: the allowlist protects Linux home paths, not every Windows folder
behind them. Node.js 14 or newer is needed only for the `npx` and `npm install -g` routes.

## Running it on a schedule {#on-a-schedule}

`--install-cron` adds one crontab entry: `--all-safe -y` every Sunday at 03:00, with its output appended
to `logs/cron.log`. That is the only unattended form the tool offers, and it is limited to regenerable
caches by design, since `--yes` never reaches the interactive modes. `--uninstall-cron` takes the entry
out again, and [Alias and weekly cron](./guides/alias-and-cron.md) shows exactly what each installer
writes. The desktop app has its own schedules on its paid plans; see [Schedules](./desktop/schedules.md).

## The desktop app and its plans {#desktop-and-plans}

The desktop app is the same CLI in a window. It bundles `cleanup.sh` and runs one mode through it, the
all-safe cleanup: a dry run first, then a real run when you confirm. The rules about what is removed and
what is refused stay in the CLI; the app shows its decisions and never edits them. It installs as an
AppImage or a .deb from [the download page](https://linux-cleanup.aoneahsan.com/download).

The CLI itself is free and MIT-licensed. The app has three plans, and every one of them has the full
all-safe cleanup, unlimited dry runs and the same protected list:

| | Free | Pro | Team |
|---|---|---|---|
| Real runs | 15 a month per computer, 15 more signed in | No monthly limit | No monthly limit, every seat |
| Synced receipts (numbers only) | No | Up to 5 computers | Up to 5 computers per seat |
| Schedules and exports | No | Yes | Yes |
| Team report | No | No | Yes |

Current prices are on [the pricing page](https://linux-cleanup.aoneahsan.com/pricing). Sign-in is with
Google and is optional. File paths and names never leave your computer; when you sign in, step results
and sizes are synced as numbers only. [Accounts and plans](./desktop/accounts-and-plans.md) has the
detail.

## Exit codes worth knowing {#exit-codes}

A script that runs from cron is judged by its exit code, so these are the ones to watch for:

- `0`: the run finished, and every requested action completed or was declined.
- `2`: an unknown flag or a bad argument. Help is printed, nothing is cleaned.
- `3`: the public release record says this version must be updated first.
- `127`: a required command is missing. `--self-test` names it.
- `130` and `143`: you pressed Ctrl-C, or the run was sent SIGTERM. Neither counts as a crash.

Any other non-zero code writes a crash bundle to `feedback/`. The full list is on
[Exit codes](./reference/exit-codes.md), and the machine-readable stream the desktop app reads is on
[JSON events](./reference/json-events.md).

## When a run went wrong {#when-it-went-wrong}

Two different things can go wrong, and they have different pages.

If the tool refused something, stopped early or failed under cron, start with
[Troubleshooting](./troubleshooting.md). Most refusals are the allowlist doing its job, and the message
names the protected path.

If it removed something you wanted, read [Recovery](./recovery.md) before you write anything else to that
disk. For a cache there is nothing to recover: the owning tool downloads it again. For a personal file the
page explains how to find the run in the logs and what file-carving tools can and cannot do. The tool
keeps no backup, so prevention, through the preview and the interactive prompts, is the only real
protection.

## Words these pages use {#glossary}

**Regenerable.** Data the owning program can rebuild or download again, such as a package cache. Only
regenerable data is cleaned without a per-entry question.

**Prune.** Remove the stale files inside a cache and keep the cache directory itself, so the owning tool
still finds its layout. The default since 1.2.0.

**Purge.** Remove everything in a target, regardless of age. Only with `--purge-all`.

**Protected path.** A location the allowlist refuses, after symlinks are resolved.

**Dry run.** A walk through the selected mode that prints its actions and deletes nothing.

**Session report.** The JSON record a guided walkthrough writes at the end, convertible to Markdown or
HTML with `--export`.

**Data root.** The one folder that holds logs, reports and feedback bundles, `~/.linux-cleanup/` for npm
installs.

## Languages and versions of these docs {#languages}

These docs are written in British English and published in ten languages: English, Simplified Chinese,
Hindi, Spanish, Arabic, French, Brazilian Portuguese, Russian, Japanese and Urdu. Arabic and Urdu read
right to left. Commands, flags and paths stay as you type them in every language. The pages follow the
CLI as it is published on npm, and the [changelog](./changelog.md) records each release, from the 1.2.0
switch to pruning through to 2.1.2.

## Who makes linux-cleanup {#who-makes-it}

linux-cleanup is built by Ahsan Mahmood at Zaions. The code of the CLI is public on GitHub under the MIT
licence, and bug reports are welcome through `--feedback`. [About](./about.md) covers the design
principles and how to contribute, and [the developer page](/about-developer) tells how the project came
about and lists the other products from the same hands.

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
