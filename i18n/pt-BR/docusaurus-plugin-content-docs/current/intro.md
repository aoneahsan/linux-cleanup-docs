---
title: "Libere espaço em disco no Linux removendo caches antigos"
description: Um utilitário de linha de comando em Bash que recupera espaço em disco no Linux apagando de forma permanente caches que podem ser regenerados, atrás de uma lista de caminhos permitidos, um limite de ociosidade e uma confirmação interativa.
slug: /
sidebar_label: Introdução
sidebar_position: 1
last_update:
  date: 2026-12-22
---

# linux-cleanup

O linux-cleanup mostra os caminhos de cache e os limites deles antes de uma remoção real. **Este é o manual do linux-cleanup, uma ferramenta de linha de comando em Bash que remove caches regeneráveis, logs e sobras no Linux, e do app de desktop que executa a limpeza all-safe em uma janela.** A ferramenta apaga arquivos de vez, então estas páginas foram escritas para o momento antes de uma execução real: quando você quer saber quais caminhos um modo vai visitar, o que ele se recusa a tocar e o que o relatório registra depois.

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
| **Versão do pacote** | 2.1.2 no npm (2026-12-24); use `linux-cleanup --version` para ver a cópia instalada |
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

## Uma primeira limpeza, da primeira olhada ao relatório {#first-cleanup}

Quase tudo numa primeira execução é leitura. A ordem abaixo é a que estas páginas pressupõem em todo lugar, e é a ordem em torno da qual a ferramenta foi pensada.

1. **Verificar a máquina.** Rode `npx linux-cleanup --self-test`. Ele testa `bash`, `find`, `du`, `realpath` e os outros comandos necessários, roda as verificações de sintaxe e das proteções e nomeia a primeira coisa que faltar, com uma dica de como resolver. Nada é apagado.
2. **Olhar o disco.** `--scan` lista cada categoria de cache com o tamanho atual, e `--audit` lista as 20 maiores entradas da sua pasta pessoal. Juntos, eles mostram se o espaço que você quer de volta está mesmo em caches ou nos seus próprios arquivos.
3. **Pré-visualizar o lote.** `--all-safe --dry-run` percorre toda a limpeza regenerável e mostra o que removeria, sem remover. Leia a lista. Se um caminho surpreender você, procure-o em [O que ele apaga](./safety/what-it-deletes.md) antes de continuar.
4. **Rodar com controle.** Inicie a ferramenta sem opção para o passeio guiado, ou rode `--all-safe` e responda à única confirmação do lote. O passeio guiado pergunta antes de cada uma das suas dez etapas e mostra o total de bytes recuperados conforme avança.
5. **Ler o registro.** O log da sessão fica em `~/.linux-cleanup/logs/`, e um passeio guiado também grava um relatório JSON em `~/.linux-cleanup/reports/`. `--reports` lista as sessões anteriores e converte um relatório para Markdown ou HTML.
6. **Decidir uma rotina.** Se o resultado for o esperado, `--install-cron` adiciona uma execução semanal de `--all-safe -y`, e `--install-alias` adiciona um alias `cleanup`. Os dois têm uma opção para desinstalar.

A ordem importa porque a ferramenta não consegue devolver nada. Cada etapa mostra mais antes que a seguinte possa apagar.

## Como ler uma simulação {#reading-a-dry-run}

Uma simulação mostra as ações que uma execução real faria e para antes de remover qualquer coisa. Vale conferir três coisas na saída. Primeiro, os caminhos: cada um deve ficar dentro de um cache que você reconhece, em `~/.cache`, `~/.npm/_cacache` ou uma raiz parecida. Segundo, os tamanhos comparados ao que o `--scan` mostrou: a verificação informa raízes de cache inteiras, enquanto uma poda conta só os arquivos além do limite de ociosidade, então a simulação pode ser bem menor, e essa diferença é o limite trabalhando. Terceiro, o que foi recusado: uma recusa no stderr nomeia o caminho protegido que a barrou, sinal de que a lista de caminhos permitidos fez o seu papel. Uma simulação não grava relatório de sessão; se quiser guardar a saída, redirecione-a para um arquivo.

## Os modos, pelo que podem fazer {#modes-by-permission}

O linux-cleanup escolhe um modo a partir de uma única opção, e os modos se dividem em quatro grupos. Saber o grupo já diz quase tudo o que um modo pode fazer antes de abrir a página dele.

**Somente leitura.** [`--scan`](./modes/scan.md), [`--audit`](./modes/home-audit.md), [`--globals`](./modes/globals-audit.md), `--list-targets`, `--self-test` e `--version` nunca apagam um alvo de limpeza. Ainda podem gravar um log local, e a verificação de versões pode ler o registro público de versões quando você está on-line.

**Limpeza regenerável.** O [passeio guiado](./modes/walkthrough.md), [`--menu`](./modes/menu.md), [`--tui`](./modes/tui.md), [`--all-safe`](./modes/all-safe.md), [`--editor-ext`](./modes/editor-extensions.md) e [`--system`](./modes/system-cleanup.md) removem dados que a ferramenta dona consegue baixar ou reconstruir de novo: caches de gerenciadores de pacotes, caches de navegadores e aplicativos, versões substituídas de extensões do editor e, com sudo, sobras do apt, entradas antigas do journal, revisões desativadas do Snap e arquivos velhos de `/tmp`.

**Somente interativos.** [`--stale`](./modes/personal-stale-files.md), [`--partials`](./modes/partial-downloads.md) e [`--node-modules`](./modes/node-modules-finder.md) podem chegar a arquivos pessoais ou de projetos. Eles mostram os candidatos e esperam uma resposta para cada entrada. `--yes` não vale para eles.

**Saída, reparo e configuração.** [`--reports`](./modes/reports.md), `--export`, [`--doctor`](./modes/doctor.md), [`--speed`](./modes/speed.md), `--feedback`, `--debug-bundle` e os instaladores do alias e do cron cuidam do que acontece em volta de uma limpeza. `--doctor` conserta linhas quebradas de inicialização do shell para nvm, pnpm, bun, deno e cargo; `--speed` mede a pressão sobre o sistema e o trabalho na inicialização, e cada correção que ele sugere pergunta à parte.

A grade completa de modos por opções está na [matriz de modos](./reference/modes-matrix.md), e cada opção com o seu padrão em [Opções da CLI](./reference/cli-flags.md).

## Quatro proteções, na ordem em que um caminho as encontra {#four-guards}

Todo caminho escolhido por um modo de limpeza passa pelas mesmas verificações, e são elas que permitem deixar a ferramenta rodando num domingo de manhã sem você.

1. **A lista de caminhos permitidos.** O alvo é resolvido primeiro com `realpath` e depois recusado se cair num caminho protegido ou dentro dele, como `~/Documents`, `~/.ssh`, `~/.config` ou `/etc`. Um link simbólico não consegue passar um caminho por ela, e nenhuma opção a desliga.
2. **O limite de ociosidade.** Dentro de um cache, um arquivo só sai quando o horário de acesso e o horário de modificação são, os dois, mais antigos que o limite, 100 dias por padrão, ajustável com `--days`. Ferramentas, em vez de caches, como imagens do emulador Android, também precisam não estar em uso por nenhum software ativo. `--purge-all` desliga esse limite para uma limpeza completa.
3. **Dados pessoais perguntam sempre.** Os três modos interativos esperam um sim para cada entrada, porque nada no disco diz a um programa que um arquivo em `~/Downloads` é a única cópia que você tem.
4. **O sudo fica confinado.** Só o `--system` chama o `sudo`, para uma lista fixa de operações, cada uma perguntada separadamente. Descartar o cache de páginas tem "não" como padrão.

[Proteções](./safety/guards.md) explica cada uma, inclusive as lacunas que nenhuma proteção cobre.

## Para onde vão os arquivos dele {#where-files-go}

Toda a saída fica sob uma única raiz de dados. Com `npx` ou uma instalação global pelo `npm`, essa raiz é `~/.linux-cleanup/`; com um `git clone`, é a própria pasta do clone, e as duas podem ser trocadas por [variáveis de ambiente](./reference/environment-variables.md).

| Pasta | O que guarda |
|---|---|
| `logs/` | Um log por sessão, mais o `cron.log` da execução semanal |
| `reports/` | O relatório JSON do passeio guiado e as cópias em Markdown ou HTML feitas com `--export` |
| `feedback/` | Os pacotes de depuração criados com `--debug-bundle` e os pacotes de falha gravados depois de uma saída inesperada |

Um pacote de falha contém o log da sessão, o relatório JSON mais recente e um breve inventário do sistema. Ele fica na sua máquina até você decidir enviá-lo; [Enviar um relato de bug](./guides/send-a-bug-report.md) mostra como. O aplicativo de desktop grava nas mesmas pastas `logs/` e `reports/`, então a janela e o terminal compartilham um só histórico.

## Em qual Linux ele roda {#which-linux}

Limpar caches dentro da sua pasta pessoal funciona em qualquer distribuição com `bash` 4 ou mais recente e os utilitários GNU: Debian, Ubuntu, Mint e Pop!_OS, e também Fedora, Arch, openSUSE e WSL depois que os comandos necessários estiverem presentes. O `--system` é diferente. Ele chama `apt` e `dpkg` diretamente, então o lugar dele é só Debian e Ubuntu; nas outras famílias, as etapas do apt falham uma a uma. A tabela de [Suporte a distribuições](./distro-support.md) vai etapa por etapa.

O macOS não é suportado, e o pacote npm se recusa a instalar lá. No WSL, olhe qualquer link simbólico do `$HOME` para `/mnt/c/` antes de uma limpeza: a lista protege caminhos pessoais do Linux, não cada pasta do Windows por trás deles. O Node.js 14 ou mais recente só é necessário para os caminhos `npx` e `npm install -g`.

## Rodar com agendamento {#on-a-schedule}

`--install-cron` adiciona uma única entrada no crontab: `--all-safe -y` todo domingo às 03:00, com a saída acrescentada a `logs/cron.log`. É a única forma sem supervisão que a ferramenta oferece, e ela se limita por projeto aos caches regeneráveis, já que o `--yes` nunca chega aos modos interativos. `--uninstall-cron` tira a entrada, e [Alias e cron semanal](./guides/alias-and-cron.md) mostra exatamente o que cada instalador grava. O aplicativo de desktop tem agendamentos próprios nos planos pagos; veja [Agendamentos](./desktop/schedules.md).

## O aplicativo de desktop e os planos {#desktop-and-plans}

O aplicativo de desktop é a mesma CLI numa janela. Ele traz o `cleanup.sh` embutido e roda um único modo por ele, a limpeza all-safe: primeiro uma simulação, depois uma execução real quando você confirma. As regras sobre o que sai e o que é recusado ficam na CLI; o aplicativo mostra as decisões dela e nunca as altera. Ele é instalado como AppImage ou .deb pela [página de download](https://linux-cleanup.aoneahsan.com/download).

A CLI em si é gratuita e tem licença MIT. O aplicativo tem três planos, e todos incluem a limpeza all-safe completa, simulações ilimitadas e a mesma lista de caminhos protegidos:

| | Free | Pro | Team |
|---|---|---|---|
| Execuções reais | 15 por mês por computador, mais 15 com login | Sem limite mensal | Sem limite mensal, em cada assento |
| Recibos sincronizados (só números) | Não | Até 5 computadores | Até 5 computadores por assento |
| Agendamentos e exportações | Não | Sim | Sim |
| Relatório da equipe | Não | Não | Sim |

Os preços atuais estão na [página de preços](https://linux-cleanup.aoneahsan.com/pricing). O login é com o Google e é opcional. Caminhos e nomes de arquivos nunca saem do seu computador; com login, os resultados das etapas e os tamanhos são sincronizados só como números. [Contas e planos](./desktop/accounts-and-plans.md) traz os detalhes.

## Códigos de saída que vale conhecer {#exit-codes}

Um script que roda pelo cron é julgado pelo código de saída; estes são os que merecem atenção:

- `0`: a execução terminou, e cada ação pedida foi concluída ou recusada.
- `2`: uma opção desconhecida ou um argumento errado. A ajuda é exibida e nada é limpo.
- `3`: o registro público de versões diz que esta versão precisa ser atualizada antes.
- `127`: falta um comando necessário. O `--self-test` diz qual.
- `130` e `143`: você apertou Ctrl-C, ou a execução recebeu SIGTERM. Nenhum dos dois conta como falha.

Qualquer outro código diferente de zero grava um pacote de falha em `feedback/`. A lista completa está em [Códigos de saída](./reference/exit-codes.md), e o fluxo legível por máquina que o aplicativo de desktop lê, em [Eventos JSON](./reference/json-events.md).

## Quando uma execução deu errado {#when-it-went-wrong}

Duas coisas diferentes podem dar errado, e cada uma tem a sua página.

Se a ferramenta recusou algo, parou cedo ou falhou no cron, comece por [Solução de problemas](./troubleshooting.md). A maioria das recusas é a lista de caminhos permitidos fazendo o seu papel, e a mensagem nomeia o caminho protegido.

Se ela removeu algo que você queria manter, leia [Recuperação](./recovery.md) antes de gravar qualquer outra coisa nesse disco. Para um cache, não há nada a recuperar: a ferramenta dona baixa de novo. Para um arquivo pessoal, a página explica como achar a execução nos logs e o que as ferramentas de recuperação que vasculham o disco conseguem ou não fazer. A ferramenta não guarda backup, então a prevenção, com a simulação e as perguntas interativas, é a única proteção de verdade.

## As palavras destas páginas {#glossary}

**Regenerável.** Dados que o programa dono consegue reconstruir ou baixar de novo, como um cache de pacotes. Só dados regeneráveis são limpos sem uma pergunta por entrada.

**Podar.** Remover os arquivos ociosos dentro de um cache e manter a pasta do cache, para que a ferramenta dona continue encontrando a sua estrutura. É o padrão desde a 1.2.0.

**Expurgar.** Remover tudo de um alvo, seja qual for a idade. Só com `--purge-all`.

**Caminho protegido.** Um local que a lista de caminhos permitidos recusa, depois de resolver os links simbólicos.

**Simulação.** Uma passada pelo modo escolhido que mostra as ações e não apaga nada.

**Relatório de sessão.** O relatório JSON que um passeio guiado grava no fim, conversível para Markdown ou HTML com `--export`.

**Raiz de dados.** A única pasta que guarda logs, relatórios e pacotes de feedback, `~/.linux-cleanup/` nas instalações pelo npm.

## Idiomas e versões desta documentação {#languages}

Esta documentação é escrita em inglês britânico e publicada em dez idiomas: inglês, chinês simplificado, hindi, espanhol, árabe, francês, português do Brasil, russo, japonês e urdu. Árabe e urdu são lidos da direita para a esquerda. Comandos, opções e caminhos ficam como você os digita, em todos os idiomas. As páginas acompanham a CLI como ela está publicada no npm, e o [registro de alterações](./changelog.md) anota cada versão, da troca para a poda na 1.2.0 até a 2.1.2.

## Quem faz o linux-cleanup {#who-makes-it}

O linux-cleanup é desenvolvido por Ahsan Mahmood na Zaions. O código da CLI é público no GitHub sob a licença MIT, e relatos de bugs são bem-vindos pelo `--feedback`. [Sobre](./about.md) apresenta os princípios de design e como contribuir, e [a página do desenvolvedor](/about-developer) conta como o projeto surgiu e lista os outros produtos do mesmo autor.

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
