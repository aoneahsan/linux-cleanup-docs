---
title: linux-cleanup
description: パスの許可リスト、アイドルしきい値、対話式の確認を経て、再生成できるキャッシュを完全に削除し、Linux のディスク容量を取り戻す Bash 製コマンドラインツール。
slug: /
sidebar_label: はじめに
sidebar_position: 1
last_update:
  date: 2026-12-18
---

# linux-cleanup

**これは linux-cleanup のマニュアルです。linux-cleanup は Linux 上の再生成できるキャッシュ、ログ、残りファイルを削除する Bash 製のコマンドラインツールで、デスクトップアプリはその all-safe クリーンアップをウィンドウで実行します。** このツールはファイルを完全に削除するため、ここにあるページは本番の実行の直前に読むことを想定しています。あるモードがどのパスを見に行くのか、何に触れないのか、実行後にレポートが何を記録するのかを知りたいときのためのものです。

対象は、自分のマシンやサーバーで実行するすべての人です。Gradle、pnpm、Playwright のキャッシュが膨らんだ開発者、cron で毎週の all-safe 実行を組む管理者、デスクトップアプリをダウンロードしてそれが従うルールを読みたい人。どのページも公開済みの CLI とデスクトップアプリを説明しており、未公開のコードは扱いません。

ここでは各モードとフラグを調べ、保護されたパスの全一覧を読み、エイリアス、cron、アンインストールのガイドに沿って作業し、各リリースの変更点を確かめ、実行がうまくいかなかったときの対処を知ることができます。「ここから始める」の 5 ページは短く、最初に読むべきページです。

linux-cleanup を入手：[npm](https://www.npmjs.com/package/linux-cleanup) · [ウェブサイト](https://linux-cleanup.aoneahsan.com/ja/) · [プランと料金](https://linux-cleanup.aoneahsan.com/ja/pricing) · [デスクトップアプリのダウンロード](https://linux-cleanup.aoneahsan.com/ja/download) · [すべての入手先](/apps)

これは**削除を行うツール**です。削除はすべて完全で、元に戻せません。安全性は、後から戻せることではなく、触れてはいけないものに最初から触れないことで成り立っています。

:::danger このツールはファイルを完全に削除します
元に戻す操作、ゴミ箱、バックアップの手順はありません。本番のクリーンアップは選んだファイルを完全に削除します。確定する前に `--dry-run` で選んだモードをプレビューしてください。

何かを削除させる前に、**[何を削除するか](./safety/what-it-deletes.md)** を読み、**[読み取り専用のプレビュー](./safety/preview-first.md)** を実行してください。
:::

| | |
|---|---|
| **パッケージのバージョン** | npm の 2.1.1（2026-11-22）。インストール済みのコピーは `linux-cleanup --version` で確認 |
| **プラットフォーム** | Linux のみ — `bash` 4 以上と GNU coreutils |
| **ライセンス** | [MIT](https://github.com/aoneahsan/linux-cleanup/blob/main/LICENSE) — 1.4.0 から |
| **ネットワーク** | オンライン時、起動時に公開リリース記録を 1 回取得。インストールや更新では npm または GitHub も使用 |
| **作者** | [Ahsan Mahmood](https://aoneahsan.com) · [aoneahsan@gmail.com](mailto:aoneahsan@gmail.com) |

## ここから始める {#start-here}

このドキュメントは、データを消すツールのために意図して順番を組んでいます。最初の本番実行の前に、この 5 ページを順に読んでください。

| 手順 | ページ | 理由 |
|---|---|---|
| 1 | [何を削除するか](./safety/what-it-deletes.md) | カテゴリ別の対象一覧 |
| 2 | [削除前のプレビュー](./safety/preview-first.md) | 読み取り専用のスキャン、次に選んだモードのドライラン |
| 3 | [安全装置](./safety/guards.md) | 削除の前にパスが通過する 4 つの関門 |
| 4 | [インストール](./getting-started/installation.md) | `npx`、グローバルの `npm`、または `git clone` |
| 5 | [クイックスタート](./getting-started/quick-start.md) | 最初の本番クリーンアップ |

## よく読まれるガイド {#popular-guides}

- [空き容量を最大限に取り戻す](./guides/reclaim-the-most-space.md)：ディスクの使用状況を確かめ、パスを選ぶ前に各モードをプレビューします。
- [エイリアスと毎週の cron](./guides/alias-and-cron.md)：インストーラーが何を書き込むか、そして元に戻す方法。
- [all-safe モード](./modes/all-safe.md)：再生成できるキャッシュを一度にすべて。無人実行のためのモードです。
- [放置された node_modules](./modes/node-modules-finder.md)：N 日触れていないプロジェクトを、確認のうえ一つずつ削除します。
- [システムのクリーンアップ](./modes/system-cleanup.md)：apt、journal、Snap のリビジョン、古い `/tmp` のファイルを、sudo で、Debian と Ubuntu で。
- [保護されたパス](./reference/protected-paths.md)：削除を拒否する場所の全一覧。
- [CLI のフラグ](./reference/cli-flags.md)：すべてのモード、オプション、エイリアス、既定値を 1 ページで。
- [削除は取り消せない](./safety/irreversibility.md)：本番の実行が終わったあとの「元に戻せない」の意味。
- [デスクトップアプリ](./desktop/overview.md)：アプリが CLI をどう実行するか、そして何がコンピューターの外に出るか。
- [復旧](./recovery.md)：望まない削除のあとに取る手順。
- [アンインストール](./guides/uninstall.md)：パッケージ、エイリアス、cron の項目、ログを取り除きます。
- [変更履歴](./changelog.md)：CLI の各リリースで変わったこと。

## 得意なこと {#what-it-is-good-at}

- **候補を示す。** スキャンはキャッシュのルートと現在のサイズを示します。ドライランは選んだクリーンアップをたどり、予定している操作を示します。
- **間違ったものを消さない。** [パスの許可リスト](./reference/protected-paths.md)は、シンボリックリンクを解決したうえで `~/Documents`、`~/.ssh`、`~/.config`、`/etc` などを必ず拒否します。
- **最近使ったファイルには触れない。** 1.2.0 からは、全消去ではなく*間引き*が既定です。キャッシュの中で 100 日以上触れられていないファイルだけを削除します。[アイドルしきい値](./safety/guards.md#guard-2--the-staleness-gate)を参照。
- **実行を記録する。** CLI はローカルにログを残します。ガイド付きの手順は、無効にしない限り [JSON のセッションレポート](./reference/report-schema.md)を書き出します。ドライランでは書き出しません。
- **更新を確認する。** 起動時、利用できる場合は HTTPS で公開リリース記録を読み込みます。

## できないこと {#what-it-is-not}

機能一覧より、境界をはっきりさせるほうが役に立ちます。

- **バックアップツールではありません。** 削除するだけで、保存はしません。削除したものをツール内から戻すことはできません。
- **元に戻すツールではありません。** [`--scan`](./modes/scan.md) は読み取りのみ、`--dry-run` は選んだクリーンアップのプレビューです。どちらも本番実行後にファイルを戻せません。
- **セキュリティスキャナーではありません。** 秘密情報、マルウェア、脆弱性は探しません。
- **クロスプラットフォームではありません。** Linux のみです。npm パッケージは `"os": ["linux"]` を宣言しています。
- **すべてのディストリビューションで同じではありません。** `$HOME` 内のキャッシュ削除はどこでも動きますが、[`--system` モードは Debian/Ubuntu 専用](./distro-support.md)です。`apt` と `dpkg` を直接呼び出します。
- **あなたの判断の代わりにはなりません。** 確定する前に、提案内容を読んでください。

## 30 秒版 {#the-30-second-version}

```bash
# 1. 取り戻せる容量を確認。何も削除しません。
npx linux-cleanup --scan

# 2. 選んだクリーンアップを削除せずにプレビュー。
npx linux-cleanup --all-safe --dry-run

# 3. ガイド付きの手順を実行。削除前に各選択を確認。
npx linux-cleanup
```

手順 3 が既定のモードです。10 のカテゴリを順にたどり、各カテゴリの前に確認し、取り戻したバイト数の合計を表示して、最後にレポートを書き出します。[ガイド付きの手順](./modes/walkthrough.md)を参照。

## このドキュメントについての質問 {#faq}

### 最初の実行の前に全ページを読む必要がありますか？ {#read-every-page}

いいえ。「ここから始める」の 5 ページで、削除対象、プレビューの方法、安全装置、インストール、最初の実行までを扱っています。残りは、モードやフラグが出てきたときに調べる参照資料です。

### これらのページはどのバージョンを説明していますか？ {#which-version}

npm で公開されている CLI と、ウェブサイトで公開されているデスクトップアプリです。リリースで説明中の動作が変わるとページも変わり、変更履歴にすべてのリリースが載っています。

### linux-cleanup に root は必要ですか？ {#need-root}

いいえ。通常のユーザーで動きます。sudo を求めるのは `--system` モードだけで、このモードは Debian と Ubuntu 向けです。

### デスクトップアプリのプランとダウンロードはどこにありますか？ {#plans-and-download}

ウェブサイトにあります。[ダウンロードページ](https://linux-cleanup.aoneahsan.com/ja/download)に AppImage と .deb があり、[料金ページ](https://linux-cleanup.aoneahsan.com/ja/pricing)に Free、Pro、Team の各プランがあります。サインインで何が変わるかは[アカウントとプラン](./desktop/accounts-and-plans.md)で説明しています。

### 何かがうまくいきませんでした。どこを見ればいいですか？ {#something-went-wrong}

拒否、依存関係の不足、cron の失敗については、まず[トラブルシューティング](./troubleshooting.md)を見てください。必要なファイルが消えた場合は、そのディスクにほかの書き込みをする前に[復旧](./recovery.md)を読んでください。
