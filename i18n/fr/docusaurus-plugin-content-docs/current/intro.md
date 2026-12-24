---
title: "Libérer de l’espace disque sous Linux en vidant les vieux caches"
description: Un utilitaire en ligne de commande écrit en Bash qui libère de l’espace disque sous Linux en supprimant définitivement des caches régénérables, derrière une liste de chemins autorisés, un seuil d’inactivité et une confirmation interactive.
slug: /
sidebar_label: Introduction
sidebar_position: 1
last_update:
  date: 2026-12-22
---

# linux-cleanup

linux-cleanup montre les chemins de cache et leurs limites avant toute suppression réelle. **Voici le manuel de linux-cleanup, un outil en ligne de commande écrit en Bash qui supprime les caches régénérables, les journaux et les restes sous Linux, et de l'application de bureau qui lance son nettoyage all-safe dans une fenêtre.** L'outil efface des fichiers pour de bon ; ces pages sont donc écrites pour le moment qui précède une vraie exécution : quand vous voulez savoir quels chemins un mode va parcourir, ce qu'il refuse de toucher et ce que le rapport consigne ensuite.

La documentation s'adresse à quiconque l'exécute sur sa propre machine ou sur un serveur : les développeurs dont les caches Gradle, pnpm ou Playwright ont grossi, les administrateurs qui planifient une exécution all-safe hebdomadaire avec cron, et les personnes qui ont téléchargé l'application de bureau et veulent lire les règles qu'elle suit. Chaque page décrit la CLI et l'application de bureau publiées, jamais du code non publié.

Vous pouvez y consulter chaque mode et chaque option, lire la liste complète des chemins protégés, suivre les guides pour un alias, une tâche cron ou une désinstallation, voir ce qui a changé à chaque version et savoir quoi faire quand une exécution a mal tourné. Les cinq pages de Commencer ici sont courtes, et ce sont celles à lire en premier.

Obtenir linux-cleanup : [sur npm](https://www.npmjs.com/package/linux-cleanup) · [le site web](https://linux-cleanup.aoneahsan.com/fr/) · [formules et tarifs](https://linux-cleanup.aoneahsan.com/fr/pricing) · [télécharger l'application de bureau](https://linux-cleanup.aoneahsan.com/fr/download) · [tous les endroits](/apps)

C’est un **outil destructif**. Chaque suppression est définitive, sans annulation possible. Sa sécurité vient de son refus de toucher les mauvaises choses dès le départ, pas de sa capacité à les remettre en place.

:::danger Cet outil supprime des fichiers définitivement
Il n’y a ni annulation, ni corbeille, ni sauvegarde. Un nettoyage réel supprime définitivement les fichiers sélectionnés. Utilisez `--dry-run` pour prévisualiser le mode choisi avant de le confirmer.

Lisez **[Ce qu’il supprime](./safety/what-it-deletes.md)** et lancez **[la prévisualisation en lecture seule](./safety/preview-first.md)** avant de le laisser supprimer quoi que ce soit.
:::

| | |
|---|---|
| **Version du paquet** | 2.1.2 sur npm (2026-12-24) ; `linux-cleanup --version` donne la version installée |
| **Plateforme** | Linux uniquement — `bash` ≥ 4 et GNU coreutils |
| **Licence** | [MIT](https://github.com/aoneahsan/linux-cleanup/blob/main/LICENSE) — depuis la 1.4.0 |
| **Accès réseau** | Une requête au registre public des versions au démarrage, si connecté ; l’installation et la mise à jour passent aussi par npm ou GitHub |
| **Auteur** | [Ahsan Mahmood](https://aoneahsan.com) · [aoneahsan@gmail.com](mailto:aoneahsan@gmail.com) |

## Commencer ici {#start-here}

Cette documentation est ordonnée à dessein pour un outil qui efface des données. Lisez ces cinq pages dans l'ordre avant la première vraie exécution.

| Étape | Page | Pourquoi |
|---|---|---|
| 1 | [Ce qu’il supprime](./safety/what-it-deletes.md) | La liste complète des cibles, par catégorie |
| 2 | [Prévisualiser avant de supprimer](./safety/preview-first.md) | Analyse en lecture seule, puis simulation du mode choisi |
| 3 | [Garde-fous](./safety/guards.md) | Les quatre barrières qu’un chemin doit franchir avant suppression |
| 4 | [Installation](./getting-started/installation.md) | `npx`, `npm` global ou `git clone` |
| 5 | [Démarrage rapide](./getting-started/quick-start.md) | Votre premier nettoyage réel |

## Guides les plus consultés {#popular-guides}

- [Récupérer le plus d'espace](./guides/reclaim-the-most-space.md) : examinez l'occupation du disque, puis prévisualisez chaque mode avant de choisir des chemins.
- [Alias et cron hebdomadaire](./guides/alias-and-cron.md) : ce que l'installateur écrit, et comment le retirer.
- [Le mode all-safe](./modes/all-safe.md) : tous les caches régénérables en une passe, le mode conçu pour les exécutions sans surveillance.
- [node_modules oubliés](./modes/node-modules-finder.md) : les projets intacts depuis N jours, supprimés un par un après votre confirmation.
- [Nettoyage du système](./modes/system-cleanup.md) : apt, le journal, les révisions Snap et les vieux fichiers de `/tmp`, avec sudo, sur Debian et Ubuntu.
- [Chemins protégés](./reference/protected-paths.md) : la liste complète des endroits qu'il refuse de supprimer.
- [Options de la CLI](./reference/cli-flags.md) : chaque mode, option, alias et valeur par défaut sur une seule page.
- [La suppression est définitive](./safety/irreversibility.md) : ce que « pas d'annulation » veut dire une fois une vraie exécution terminée.
- [L'application de bureau](./desktop/overview.md) : comment l'application lance la CLI, et ce qui quitte votre ordinateur.
- [Récupération](./recovery.md) : les étapes après une suppression que vous ne vouliez pas.
- [Désinstaller](./guides/uninstall.md) : retirer le paquet, l'alias, l'entrée cron et les journaux.
- [Journal des modifications](./changelog.md) : ce qui a changé à chaque version de la CLI.

## Ce qu’il fait bien {#what-it-is-good-at}

- **Montrer les candidats.** Une analyse nomme les racines de cache et leur taille actuelle. Une simulation parcourt le nettoyage choisi et nomme les actions proposées.
- **Ne pas supprimer ce qu’il ne faut pas.** Une [liste de chemins autorisés](./reference/protected-paths.md) refuse catégoriquement `~/Documents`, `~/.ssh`, `~/.config`, `/etc` et apparentés, après résolution des liens symboliques.
- **Laisser tranquilles les fichiers récents.** Depuis la 1.2.0, le comportement par défaut est d’*élaguer*, pas de vider : dans un cache, seuls les fichiers inutilisés depuis plus de 100 jours sont supprimés. Voir [le seuil d’inactivité](./safety/guards.md#guard-2--the-staleness-gate).
- **Garder une trace.** La CLI tient un journal local. Les parcours guidés écrivent un [rapport de session JSON](./reference/report-schema.md) sauf désactivation ; les simulations non.
- **Vérifier les mises à jour.** Au démarrage, la CLI lit un registre public des versions en HTTPS quand il est disponible.

## Ce qu’il n’est pas {#what-it-is-not}

Être clair sur les limites sert davantage qu’une liste de fonctions.

- **Pas un outil de sauvegarde.** Il supprime ; il n’archive jamais. Rien de ce qu’il supprime ne se récupère depuis l’outil.
- **Pas un outil d’annulation.** [`--scan`](./modes/scan.md) ne fait que lire ; `--dry-run` prévisualise le nettoyage choisi ; aucun des deux ne récupère des fichiers après une exécution réelle.
- **Pas un scanner de sécurité.** Il ne trouvera ni secrets, ni logiciels malveillants, ni vulnérabilités.
- **Pas multiplateforme.** Linux uniquement. Le paquet npm déclare `"os": ["linux"]`.
- **Pas complet sur toutes les distributions.** Le nettoyage des caches dans `$HOME` fonctionne partout, mais [le mode `--system` est réservé à Debian/Ubuntu](./distro-support.md) : il appelle directement `apt` et `dpkg`.
- **Pas un substitut à votre jugement.** Lisez ce qu’il propose avant de confirmer.

## La version en 30 secondes {#the-30-second-version}

```bash
# 1. Voir ce qui pourrait être libéré. Ne supprime rien.
npx linux-cleanup --scan

# 2. Prévisualiser le nettoyage choisi sans rien supprimer.
npx linux-cleanup --all-safe --dry-run

# 3. Lancer le parcours guidé. Vérifier chaque choix avant suppression.
npx linux-cleanup
```

L’étape 3 est le mode par défaut. Elle parcourt dix catégories, demande avant chacune, affiche le total des octets libérés au fil de l’eau et écrit un rapport à la fin. Voir [Parcours guidé](./modes/walkthrough.md).

## Un premier nettoyage, du premier coup d’œil au rapport {#first-cleanup}

L’essentiel d’une première exécution, c’est de la lecture. L’ordre ci-dessous est celui que ces pages supposent partout ailleurs, et c’est l’ordre autour duquel l’outil a été conçu.

1. **Vérifier la machine.** Lancez `npx linux-cleanup --self-test`. Il teste `bash`, `find`, `du`, `realpath` et les autres commandes requises, exécute les contrôles de syntaxe et des garde-fous, puis nomme la première chose manquante avec une piste pour la corriger. Rien n’est supprimé.
2. **Regarder le disque.** `--scan` liste chaque catégorie de cache avec sa taille actuelle, et `--audit` liste les 20 plus grosses entrées de votre dossier personnel. À eux deux, ils montrent si l’espace que vous voulez récupérer se trouve vraiment dans des caches, ou dans vos propres fichiers.
3. **Prévisualiser le lot.** `--all-safe --dry-run` parcourt tout le nettoyage régénérable et affiche ce qu’il retirerait, sans le retirer. Lisez la liste. Si un chemin vous surprend, cherchez-le dans [Ce qu’il supprime](./safety/what-it-deletes.md) avant d’aller plus loin.
4. **Lancer avec contrôle.** Démarrez l’outil sans option pour le parcours guidé, ou lancez `--all-safe` et répondez à l’unique confirmation du lot. Le parcours guidé demande avant chacune de ses dix étapes et affiche le total des octets libérés au fil de l’eau.
5. **Lire la trace.** Le journal de session arrive dans `~/.linux-cleanup/logs/`, et un parcours guidé écrit aussi un rapport JSON dans `~/.linux-cleanup/reports/`. `--reports` liste les sessions passées et convertit un rapport en Markdown ou en HTML.
6. **Choisir une routine.** Si le résultat correspond à ce que vous attendiez, `--install-cron` ajoute une exécution hebdomadaire de `--all-safe -y`, et `--install-alias` ajoute un alias `cleanup`. Chacun a son option de désinstallation.

L’ordre compte, parce que l’outil ne peut rien rendre. Chaque étape vous en montre davantage avant que la suivante n’ait le droit de supprimer.

## Lire une simulation {#reading-a-dry-run}

Une simulation affiche les actions qu’une exécution réelle effectuerait et s’arrête avant de retirer quoi que ce soit. Trois choses méritent d’être vérifiées dans sa sortie. D’abord les chemins : chacun doit se trouver dans un cache que vous reconnaissez, sous `~/.cache`, `~/.npm/_cacache` ou une racine semblable. Ensuite les tailles, comparées à ce que `--scan` a montré : l’analyse rapporte des racines de cache entières, alors qu’un élagage ne compte que les fichiers au-delà du seuil d’ancienneté ; la simulation peut donc être bien plus petite, et cet écart, c’est le seuil qui travaille. Enfin, tout ce qui a été refusé : un refus sur stderr nomme le chemin protégé qui l’a arrêté, ce qui veut dire que la liste de chemins autorisés a fait son travail. Une simulation n’écrit pas de rapport de session ; si vous voulez garder sa sortie, redirigez-la vers un fichier.

## Les modes, selon ce qu’ils ont le droit de faire {#modes-by-permission}

linux-cleanup choisit un mode à partir d’une seule option, et les modes se rangent en quatre groupes. Connaître le groupe vous dit l’essentiel de ce qu’un mode peut faire avant même d’ouvrir sa page.

**Lecture seule.** [`--scan`](./modes/scan.md), [`--audit`](./modes/home-audit.md), [`--globals`](./modes/globals-audit.md), `--list-targets`, `--self-test` et `--version` ne suppriment jamais une cible de nettoyage. Ils peuvent tout de même écrire un journal local, et la vérification des versions peut lire le registre public des versions quand vous êtes en ligne.

**Nettoyage régénérable.** Le [parcours guidé](./modes/walkthrough.md), [`--menu`](./modes/menu.md), [`--tui`](./modes/tui.md), [`--all-safe`](./modes/all-safe.md), [`--editor-ext`](./modes/editor-extensions.md) et [`--system`](./modes/system-cleanup.md) retirent des données que l’outil propriétaire sait retélécharger ou reconstruire : caches des gestionnaires de paquets, caches des navigateurs et des applications, versions d’extensions d’éditeur remplacées et, avec sudo, les restes d’apt, les anciennes entrées du journal système, les révisions Snap désactivées et les vieux fichiers de `/tmp`.

**Interactif uniquement.** [`--stale`](./modes/personal-stale-files.md), [`--partials`](./modes/partial-downloads.md) et [`--node-modules`](./modes/node-modules-finder.md) peuvent atteindre des fichiers personnels ou de projet. Ils affichent leurs candidats et attendent une réponse pour chaque entrée. `--yes` ne s’applique pas à eux.

**Sortie, réparation et installation.** [`--reports`](./modes/reports.md), `--export`, [`--doctor`](./modes/doctor.md), [`--speed`](./modes/speed.md), `--feedback`, `--debug-bundle` et les installateurs d’alias et de cron s’occupent de ce qui entoure un nettoyage. `--doctor` répare les lignes d’initialisation du shell cassées pour nvm, pnpm, bun, deno et cargo ; `--speed` mesure la pression sur le système et le travail au démarrage, et chaque correction qu’il propose demande séparément.

La grille complète des modes face aux options se trouve dans [la matrice des modes](./reference/modes-matrix.md), et chaque option avec sa valeur par défaut dans [Options de la CLI](./reference/cli-flags.md).

## Quatre garde-fous, dans l’ordre où un chemin les rencontre {#four-guards}

Chaque chemin choisi par un mode de nettoyage doit passer les mêmes contrôles, et ces contrôles sont la raison pour laquelle on peut laisser l’outil tourner un dimanche matin sans vous.

1. **La liste de chemins autorisés.** La cible est d’abord résolue avec `realpath`, puis refusée si elle tombe sur un chemin protégé ou à l’intérieur, comme `~/Documents`, `~/.ssh`, `~/.config` ou `/etc`. Un lien symbolique ne peut pas faire passer un chemin au travers, et aucune option ne la désactive.
2. **Le seuil d’ancienneté.** Dans un cache, un fichier ne part que si son heure d’accès et son heure de modification sont toutes deux plus anciennes que le seuil, 100 jours par défaut, réglable avec `--days`. Les outils, par opposition aux caches, comme les images d’émulateur Android, doivent en plus n’être utilisés par aucun logiciel actif. `--purge-all` désactive ce seuil pour un effacement complet.
3. **Les données personnelles demandent à chaque fois.** Les trois modes interactifs attendent un oui pour chaque entrée, parce que rien sur le disque n’indique à un programme qu’un fichier de `~/Downloads` est votre seule copie.
4. **Sudo reste confiné.** Seul `--system` appelle `sudo`, pour une liste fixe d’opérations, chacune demandée à part. Vider le cache de pages vaut non par défaut.

[Garde-fous](./safety/guards.md) explique chacun d’eux, y compris les trous qu’aucun garde-fou ne couvre.

## Où vont ses fichiers {#where-files-go}

Toute la sortie vit sous une seule racine de données. Avec `npx` ou une installation `npm` globale, cette racine est `~/.linux-cleanup/` ; avec un `git clone`, c’est le dossier du clone lui-même, et les deux peuvent être remplacées par des [variables d’environnement](./reference/environment-variables.md).

| Dossier | Ce qu’il contient |
|---|---|
| `logs/` | Un journal par session, plus `cron.log` de l’exécution hebdomadaire |
| `reports/` | Le rapport JSON du parcours guidé, et ses copies Markdown ou HTML faites avec `--export` |
| `feedback/` | Les archives de débogage créées avec `--debug-bundle`, et les archives de plantage écrites après une sortie inattendue |

Une archive de plantage contient le journal de la session, le rapport JSON le plus récent et un court inventaire du système. Elle reste sur votre machine jusqu’à ce que vous décidiez de l’envoyer ; [Envoyer un rapport de bug](./guides/send-a-bug-report.md) montre comment. L’application de bureau écrit dans les mêmes dossiers `logs/` et `reports/`, si bien que la fenêtre et le terminal partagent un seul historique.

## Sur quel Linux il tourne {#which-linux}

Le nettoyage des caches de votre dossier personnel fonctionne sur toute distribution qui a `bash` 4 ou plus récent et les utilitaires GNU : Debian, Ubuntu, Mint et Pop!_OS, mais aussi Fedora, Arch, openSUSE et WSL une fois les commandes requises présentes. `--system` est différent. Il appelle directement `apt` et `dpkg`, sa place est donc sur Debian et Ubuntu uniquement ; sur les autres familles, ses étapes apt échouent l’une après l’autre. Le tableau de [Prise en charge des distributions](./distro-support.md) détaille chaque étape.

macOS n’est pas pris en charge, et le paquet npm refuse de s’y installer. Sous WSL, examinez tout lien symbolique de `$HOME` vers `/mnt/c/` avant un nettoyage : la liste protège les chemins personnels Linux, pas chaque dossier Windows qui se trouve derrière. Node.js 14 ou plus récent n’est nécessaire que pour les voies `npx` et `npm install -g`.

## Le lancer à intervalles réguliers {#on-a-schedule}

`--install-cron` ajoute une seule entrée crontab : `--all-safe -y` chaque dimanche à 03:00, avec sa sortie ajoutée à `logs/cron.log`. C’est la seule forme sans surveillance que propose l’outil, et elle se limite par conception aux caches régénérables, puisque `--yes` n’atteint jamais les modes interactifs. `--uninstall-cron` retire l’entrée, et [Alias et cron hebdomadaire](./guides/alias-and-cron.md) montre exactement ce qu’écrit chaque installateur. L’application de bureau a ses propres planifications sur ses offres payantes ; voir [Planifications](./desktop/schedules.md).

## L’application de bureau et ses offres {#desktop-and-plans}

L’application de bureau, c’est la même CLI dans une fenêtre. Elle embarque `cleanup.sh` et lui fait exécuter un seul mode, le nettoyage all-safe : d’abord une simulation, puis une exécution réelle quand vous confirmez. Les règles sur ce qui est retiré et ce qui est refusé restent dans la CLI ; l’application montre ses décisions et ne les modifie jamais. Elle s’installe en AppImage ou en .deb depuis [la page de téléchargement](https://linux-cleanup.aoneahsan.com/download).

La CLI elle-même est gratuite et sous licence MIT. L’application a trois offres, et chacune comprend le nettoyage all-safe complet, des simulations illimitées et la même liste de chemins protégés :

| | Free | Pro | Team |
|---|---|---|---|
| Exécutions réelles | 15 par mois et par ordinateur, 15 de plus une fois connecté | Pas de limite mensuelle | Pas de limite mensuelle, pour chaque siège |
| Reçus synchronisés (chiffres uniquement) | Non | Jusqu’à 5 ordinateurs | Jusqu’à 5 ordinateurs par siège |
| Planifications et exports | Non | Oui | Oui |
| Rapport d’équipe | Non | Non | Oui |

Les prix actuels sont sur [la page des tarifs](https://linux-cleanup.aoneahsan.com/pricing). La connexion se fait avec Google et reste facultative. Les chemins et noms de fichiers ne quittent jamais votre ordinateur ; une fois connecté, les résultats des étapes et les tailles sont synchronisés sous forme de chiffres uniquement. [Comptes et offres](./desktop/accounts-and-plans.md) donne le détail.

## Les codes de sortie à connaître {#exit-codes}

Un script lancé par cron se juge à son code de sortie ; voici ceux à surveiller :

- `0` : l’exécution est terminée, et chaque action demandée a été menée à bien ou refusée.
- `2` : une option inconnue ou un argument incorrect. L’aide s’affiche, rien n’est nettoyé.
- `3` : le registre public des versions indique que cette version doit d’abord être mise à jour.
- `127` : une commande requise manque. `--self-test` la nomme.
- `130` et `143` : vous avez appuyé sur Ctrl-C, ou l’exécution a reçu SIGTERM. Aucun des deux ne compte comme un plantage.

Tout autre code non nul écrit une archive de plantage dans `feedback/`. La liste complète est dans [Codes de sortie](./reference/exit-codes.md), et le flux lisible par machine que lit l’application de bureau dans [Événements JSON](./reference/json-events.md).

## Quand une exécution a mal tourné {#when-it-went-wrong}

Deux choses différentes peuvent mal tourner, et elles ont chacune leur page.

Si l’outil a refusé quelque chose, s’est arrêté tôt ou a échoué sous cron, commencez par [Dépannage](./troubleshooting.md). La plupart des refus, c’est la liste de chemins autorisés qui fait son travail, et le message nomme le chemin protégé.

S’il a retiré quelque chose que vous vouliez garder, lisez [Récupération](./recovery.md) avant d’écrire quoi que ce soit d’autre sur ce disque. Pour un cache, il n’y a rien à récupérer : l’outil propriétaire le retélécharge. Pour un fichier personnel, la page explique comment retrouver l’exécution dans les journaux et ce que les outils de récupération par analyse du disque peuvent faire ou non. L’outil ne garde aucune sauvegarde ; la prévention, par la simulation et les questions interactives, est donc la seule vraie protection.

## Les mots de ces pages {#glossary}

**Régénérable.** Des données que le programme propriétaire peut reconstruire ou retélécharger, comme un cache de paquets. Seules les données régénérables sont nettoyées sans question entrée par entrée.

**Élaguer.** Retirer les fichiers anciens d’un cache en gardant le dossier du cache lui-même, pour que l’outil propriétaire retrouve sa structure. Le comportement par défaut depuis la 1.2.0.

**Purger.** Tout retirer dans une cible, quel que soit l’âge des fichiers. Uniquement avec `--purge-all`.

**Chemin protégé.** Un emplacement que la liste de chemins autorisés refuse, après résolution des liens symboliques.

**Simulation.** Un passage dans le mode choisi qui affiche ses actions et ne supprime rien.

**Rapport de session.** Le rapport JSON qu’écrit un parcours guidé à la fin, convertible en Markdown ou en HTML avec `--export`.

**Racine de données.** L’unique dossier qui contient journaux, rapports et archives de retour, `~/.linux-cleanup/` pour les installations npm.

## Langues et versions de cette documentation {#languages}

Cette documentation est rédigée en anglais britannique et publiée en dix langues : anglais, chinois simplifié, hindi, espagnol, arabe, français, portugais du Brésil, russe, japonais et ourdou. L’arabe et l’ourdou se lisent de droite à gauche. Les commandes, options et chemins restent tels que vous les tapez, dans toutes les langues. Les pages suivent la CLI telle qu’elle est publiée sur npm, et le [journal des modifications](./changelog.md) consigne chaque version, du passage à l’élagage en 1.2.0 jusqu’à la 2.1.2.

## Qui fait linux-cleanup {#who-makes-it}

linux-cleanup est développé par Ahsan Mahmood chez Zaions. Le code de la CLI est public sur GitHub sous licence MIT, et les rapports de bug sont les bienvenus via `--feedback`. [À propos](./about.md) présente les principes de conception et la manière de contribuer, et [la page du développeur](/about-developer) raconte la naissance du projet et liste les autres produits du même auteur.

## Questions sur cette documentation {#faq}

### Faut-il lire toutes les pages avant une première exécution ? {#read-every-page}

Non. Les cinq pages de Commencer ici couvrent ce qu'il supprime, la prévisualisation, les garde-fous, l'installation et une première exécution. Le reste est une référence à consulter quand un mode ou une option se présente.

### Quelle version ces pages décrivent-elles ? {#which-version}

La CLI publiée sur npm et l'application de bureau publiée sur le site web. Une page change quand une version modifie le comportement qu'elle décrit, et le journal des modifications liste chaque version.

### linux-cleanup a-t-il besoin de root ? {#need-root}

Non. Il tourne en utilisateur normal. Seul le mode `--system` demande sudo, et ce mode vise Debian et Ubuntu.

### Où trouver les formules et le téléchargement de l'application de bureau ? {#plans-and-download}

Sur le site web : la [page de téléchargement](https://linux-cleanup.aoneahsan.com/fr/download) propose l'AppImage et le .deb, et [la page des tarifs](https://linux-cleanup.aoneahsan.com/fr/pricing) présente les formules Free, Pro et Team. [Comptes et formules](./desktop/accounts-and-plans.md) explique ce que la connexion change.

### Quelque chose s'est mal passé. Où regarder ? {#something-went-wrong}

Commencez par [Dépannage](./troubleshooting.md) pour les refus, les dépendances manquantes et les échecs de cron. Si des fichiers que vous vouliez ont été supprimés, lisez [Récupération](./recovery.md) avant d'écrire quoi que ce soit d'autre sur ce disque.
