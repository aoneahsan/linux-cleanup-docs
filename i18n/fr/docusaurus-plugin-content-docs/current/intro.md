---
title: linux-cleanup
description: Un utilitaire en ligne de commande écrit en Bash qui libère de l’espace disque sous Linux en supprimant définitivement des caches régénérables, derrière une liste de chemins autorisés, un seuil d’inactivité et une confirmation interactive.
slug: /
sidebar_label: Introduction
sidebar_position: 1
last_update:
  date: 2026-12-18
---

# linux-cleanup

**Voici le manuel de linux-cleanup, un outil en ligne de commande écrit en Bash qui supprime les caches régénérables, les journaux et les restes sous Linux, et de l'application de bureau qui lance son nettoyage all-safe dans une fenêtre.** L'outil efface des fichiers pour de bon ; ces pages sont donc écrites pour le moment qui précède une vraie exécution : quand vous voulez savoir quels chemins un mode va parcourir, ce qu'il refuse de toucher et ce que le rapport consigne ensuite.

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
| **Version du paquet** | 2.1.1 sur npm (2026-11-22) ; `linux-cleanup --version` donne la version installée |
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
