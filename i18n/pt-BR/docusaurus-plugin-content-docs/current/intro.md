---
title: linux-cleanup
description: Um utilitário de linha de comando em Bash que recupera espaço em disco no Linux apagando de forma permanente caches que podem ser regenerados, atrás de uma lista de caminhos permitidos, um limite de ociosidade e uma confirmação interativa.
slug: /
sidebar_label: Introdução
sidebar_position: 1
last_update:
  date: 2026-12-18
---

# linux-cleanup

**Este é o manual do linux-cleanup, uma ferramenta de linha de comando em Bash que remove caches regeneráveis, logs e sobras no Linux, e do app de desktop que executa a limpeza all-safe em uma janela.** A ferramenta apaga arquivos de vez, então estas páginas foram escritas para o momento antes de uma execução real: quando você quer saber quais caminhos um modo vai visitar, o que ele se recusa a tocar e o que o relatório registra depois.

A documentação é para quem o executa na própria máquina ou em um servidor: desenvolvedores cujos caches de Gradle, pnpm ou Playwright cresceram, administradores que agendam uma execução all-safe semanal com cron e pessoas que baixaram o app de desktop e querem ler as regras que ele segue. Cada página descreve a CLI e o app de desktop publicados, nunca código não publicado.

Aqui você consulta cada modo e cada opção, lê a lista completa de caminhos protegidos, segue os guias para um alias, um cron ou a desinstalação, vê o que mudou em cada versão e descobre o que fazer quando uma execução deu errado. As cinco páginas de Comece aqui são curtas, e são as primeiras a ler.

Obtenha o linux-cleanup: [no npm](https://www.npmjs.com/package/linux-cleanup) · [o site](https://linux-cleanup.aoneahsan.com/pt-BR/) · [planos e preços](https://linux-cleanup.aoneahsan.com/pt-BR/pricing) · [baixe o app de desktop](https://linux-cleanup.aoneahsan.com/pt-BR/download) · [todos os lugares](/apps)

É uma **ferramenta destrutiva**. Toda exclusão é permanente e não tem como desfazer. A segurança dela vem de se recusar a tocar no que não deve desde o início, e não de conseguir devolver depois.

:::danger Esta ferramenta apaga arquivos de forma permanente
Não há desfazer, lixeira nem backup. Uma limpeza real apaga para sempre os arquivos selecionados. Use `--dry-run` para visualizar o modo escolhido antes de confirmar.

Leia **[O que ele apaga](./safety/what-it-deletes.md)** e rode **[a visualização somente leitura](./safety/preview-first.md)** antes de deixá-lo apagar qualquer coisa.
:::

| | |
|---|---|
| **Versão do pacote** | 2.1.1 no npm (2026-11-22); use `linux-cleanup --version` para ver a cópia instalada |
| **Plataforma** | Somente Linux — `bash` ≥ 4 e GNU coreutils |
| **Licença** | [MIT](https://github.com/aoneahsan/linux-cleanup/blob/main/LICENSE) — desde a 1.4.0 |
| **Acesso à rede** | Uma consulta ao registro público de versões ao iniciar, quando há conexão; instalar ou atualizar também usa o npm ou o GitHub |
| **Autor** | [Ahsan Mahmood](https://aoneahsan.com) · [aoneahsan@gmail.com](mailto:aoneahsan@gmail.com) |

## Comece aqui {#start-here}

Esta documentação foi ordenada de propósito para uma ferramenta que apaga dados. Leia estas cinco páginas em ordem antes da primeira execução real.

| Passo | Página | Por quê |
|---|---|---|
| 1 | [O que ele apaga](./safety/what-it-deletes.md) | A lista completa de alvos, por categoria |
| 2 | [Visualizar antes de apagar](./safety/preview-first.md) | Verificação somente leitura e depois uma simulação do modo escolhido |
| 3 | [Proteções](./safety/guards.md) | As quatro barreiras que um caminho precisa passar antes de ser apagado |
| 4 | [Instalação](./getting-started/installation.md) | `npx`, `npm` global ou `git clone` |
| 5 | [Início rápido](./getting-started/quick-start.md) | Sua primeira limpeza real |

## Guias mais acessados {#popular-guides}

- [Recuperar o máximo de espaço](./guides/reclaim-the-most-space.md): veja o uso do disco e depois pré-visualize cada modo antes de escolher caminhos.
- [Alias e cron semanal](./guides/alias-and-cron.md): o que o instalador grava e como removê-lo de novo.
- [O modo all-safe](./modes/all-safe.md): todos os caches regeneráveis de uma vez, o modo feito para execuções sem supervisão.
- [node_modules esquecidos](./modes/node-modules-finder.md): projetos parados há N dias, apagados um a um depois da sua confirmação.
- [Limpeza do sistema](./modes/system-cleanup.md): apt, o journal, revisões do Snap e arquivos antigos em `/tmp`, com sudo, no Debian e no Ubuntu.
- [Caminhos protegidos](./reference/protected-paths.md): a lista completa dos lugares que ele se recusa a apagar.
- [Opções da CLI](./reference/cli-flags.md): cada modo, opção, alias e padrão em uma só página.
- [A exclusão é permanente](./safety/irreversibility.md): o que «sem desfazer» significa depois que uma execução real termina.
- [O app de desktop](./desktop/overview.md): como o app executa a CLI e o que sai do seu computador.
- [Recuperação](./recovery.md): os passos depois de uma exclusão que você não queria.
- [Desinstalar](./guides/uninstall.md): remova o pacote, o alias, a entrada do cron e os logs.
- [Registro de alterações](./changelog.md): o que mudou em cada versão da CLI.

## No que ele é bom {#what-it-is-good-at}

- **Mostrar os candidatos.** Uma verificação nomeia as raízes de cache e o tamanho atual de cada uma. Uma simulação percorre a limpeza escolhida e nomeia as ações propostas.
- **Não apagar a coisa errada.** Uma [lista de caminhos permitidos](./reference/protected-paths.md) recusa sem exceção `~/Documents`, `~/.ssh`, `~/.config`, `/etc` e similares, depois de resolver links simbólicos.
- **Deixar em paz os arquivos usados há pouco.** Desde a 1.2.0, o padrão é *podar*, não esvaziar: dentro de um cache, só saem arquivos sem uso há mais de 100 dias. Veja [o limite de ociosidade](./safety/guards.md#guard-2--the-staleness-gate).
- **Registrar cada execução.** A CLI mantém um log local. Os passeios guiados gravam um [relatório JSON da sessão](./reference/report-schema.md), a menos que desativado; simulações não.
- **Verificar atualizações.** Ao iniciar, a CLI lê um registro público de versões por HTTPS quando disponível.

## O que ele não é {#what-it-is-not}

Deixar os limites claros ajuda mais do que uma lista de recursos.

- **Não é uma ferramenta de backup.** Ele apaga; nunca arquiva. Nada do que ele apaga pode ser recuperado de dentro da ferramenta.
- **Não é uma ferramenta de desfazer.** [`--scan`](./modes/scan.md) só lê; `--dry-run` mostra a limpeza escolhida; nenhum dos dois recupera arquivos depois de uma execução real.
- **Não é um scanner de segurança.** Ele não encontra segredos, malware nem vulnerabilidades.
- **Não é multiplataforma.** Somente Linux. O pacote npm declara `"os": ["linux"]`.
- **Não funciona por completo em todas as distribuições.** A limpeza de caches dentro do `$HOME` funciona em qualquer lugar, mas [o modo `--system` é só para Debian/Ubuntu](./distro-support.md): ele chama `apt` e `dpkg` diretamente.
- **Não substitui o seu julgamento.** Leia o que ele propõe antes de confirmar.

## A versão de 30 segundos {#the-30-second-version}

```bash
# 1. Veja o que pode ser recuperado. Não apaga nada.
npx linux-cleanup --scan

# 2. Visualize a limpeza escolhida sem apagar.
npx linux-cleanup --all-safe --dry-run

# 3. Rode o passeio guiado. Revise cada escolha antes de apagar.
npx linux-cleanup
```

O passo 3 é o modo padrão. Ele passa por dez categorias, pergunta antes de cada uma, mostra o total acumulado de bytes recuperados e grava um relatório no fim. Veja [Passeio guiado](./modes/walkthrough.md).

## Perguntas sobre esta documentação {#faq}

### Preciso ler todas as páginas antes da primeira execução? {#read-every-page}

Não. As cinco páginas de Comece aqui cobrem o que ele apaga, como pré-visualizar, as proteções, a instalação e uma primeira execução. O resto é referência para consultar quando um modo ou uma opção aparecer.

### Qual versão estas páginas descrevem? {#which-version}

A CLI publicada no npm e o app de desktop publicado no site. Uma página muda quando uma versão altera o comportamento que ela descreve, e o registro de alterações lista todas as versões.

### O linux-cleanup precisa de root? {#need-root}

Não. Ele roda como usuário comum. Só o modo `--system` pede sudo, e esse modo é voltado para Debian e Ubuntu.

### Onde ficam os planos e o download do app de desktop? {#plans-and-download}

No site: a [página de download](https://linux-cleanup.aoneahsan.com/pt-BR/download) tem o AppImage e o .deb, e [a página de preços](https://linux-cleanup.aoneahsan.com/pt-BR/pricing) mostra os planos Free, Pro e Team. [Contas e planos](./desktop/accounts-and-plans.md) explica o que muda ao entrar na conta.

### Algo deu errado. Onde procuro? {#something-went-wrong}

Comece por [Solução de problemas](./troubleshooting.md) para recusas, dependências ausentes e falhas do cron. Se arquivos que você queria foram removidos, leia [Recuperação](./recovery.md) antes de gravar qualquer outra coisa nesse disco.
