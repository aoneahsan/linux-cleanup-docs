---
title: linux-cleanup
description: Una utilidad de línea de comandos en Bash que recupera espacio en disco en Linux eliminando de forma permanente cachés que se pueden regenerar, detrás de una lista de rutas permitidas, un umbral de inactividad y una confirmación interactiva.
slug: /
sidebar_label: Introducción
sidebar_position: 1
last_update:
  date: 2026-12-18
---

# linux-cleanup

**Este es el manual de linux-cleanup, una herramienta de línea de comandos en Bash que elimina cachés regenerables, registros y restos en Linux, y de la app de escritorio que ejecuta su limpieza all-safe en una ventana.** La herramienta borra archivos para siempre, así que estas páginas están escritas para el momento previo a una ejecución real: cuando quieres saber qué rutas visitará un modo, qué se niega a tocar y qué registra el informe después.

La documentación es para quien lo ejecuta en su propio equipo o en un servidor: desarrolladores cuyas cachés de Gradle, pnpm o Playwright han crecido, administradores que programan una ejecución all-safe semanal con cron y personas que descargaron la app de escritorio y quieren leer las reglas que sigue. Cada página describe la CLI y la app de escritorio publicadas, nunca código sin publicar.

Aquí puedes consultar cada modo y cada opción, leer la lista completa de rutas protegidas, seguir las guías para un alias, una tarea cron o la desinstalación, ver qué cambió en cada versión y saber qué hacer cuando una ejecución salió mal. Las cinco páginas de Empieza aquí son breves, y son las primeras que conviene leer.

Consigue linux-cleanup: [en npm](https://www.npmjs.com/package/linux-cleanup) · [el sitio web](https://linux-cleanup.aoneahsan.com/es/) · [planes y precios](https://linux-cleanup.aoneahsan.com/es/pricing) · [descarga la app de escritorio](https://linux-cleanup.aoneahsan.com/es/download) · [todos los lugares](/apps)

Es una **herramienta destructiva**. Cada eliminación es permanente y no se puede deshacer. Su seguridad viene de negarse a tocar lo que no debe desde el principio, no de poder devolverlo después.

:::danger Esta herramienta elimina archivos de forma permanente
No hay deshacer, papelera ni copia de seguridad. Una limpieza real elimina para siempre los archivos seleccionados. Use `--dry-run` para revisar el modo elegido antes de confirmarlo.

Lea **[Qué elimina](./safety/what-it-deletes.md)** y ejecute **[la revisión de solo lectura](./safety/preview-first.md)** antes de dejar que elimine algo.
:::

| | |
|---|---|
| **Versión del paquete** | 2.1.1 en npm (2026-11-22); consulte `linux-cleanup --version` para la copia instalada |
| **Plataforma** | Solo Linux: `bash` ≥ 4 y GNU coreutils |
| **Licencia** | [MIT](https://github.com/aoneahsan/linux-cleanup/blob/main/LICENSE), desde la 1.4.0 |
| **Acceso a la red** | Una solicitud al registro público de versiones al iniciar, si hay conexión; instalar o actualizar también usa npm o GitHub |
| **Autor** | [Ahsan Mahmood](https://aoneahsan.com) · [aoneahsan@gmail.com](mailto:aoneahsan@gmail.com) |

## Empieza aquí {#start-here}

Esta documentación está ordenada a propósito para una herramienta que borra datos. Lee estas cinco páginas en orden antes de la primera ejecución real.

| Paso | Página | Por qué |
|---|---|---|
| 1 | [Qué elimina](./safety/what-it-deletes.md) | La lista completa de objetivos, por categoría |
| 2 | [Revisar antes de eliminar](./safety/preview-first.md) | Análisis de solo lectura y luego una simulación del modo elegido |
| 3 | [Protecciones](./safety/guards.md) | Los cuatro filtros que una ruta debe pasar antes de eliminarse |
| 4 | [Instalación](./getting-started/installation.md) | `npx`, `npm` global o `git clone` |
| 5 | [Inicio rápido](./getting-started/quick-start.md) | Su primera limpieza real |

## Guías más consultadas {#popular-guides}

- [Recuperar el máximo espacio](./guides/reclaim-the-most-space.md): inspecciona el uso del disco y luego previsualiza cada modo antes de elegir rutas.
- [Alias y cron semanal](./guides/alias-and-cron.md): qué escribe el instalador y cómo quitarlo de nuevo.
- [El modo all-safe](./modes/all-safe.md): todas las cachés regenerables en una pasada, el modo pensado para ejecuciones desatendidas.
- [node_modules olvidados](./modes/node-modules-finder.md): proyectos sin tocar durante N días, borrados uno a uno tras tu confirmación.
- [Limpieza del sistema](./modes/system-cleanup.md): apt, el journal, revisiones de Snap y archivos antiguos de `/tmp`, con sudo, en Debian y Ubuntu.
- [Rutas protegidas](./reference/protected-paths.md): la lista completa de lugares que se niega a borrar.
- [Opciones de la CLI](./reference/cli-flags.md): cada modo, opción, alias y valor por defecto en una sola página.
- [El borrado es permanente](./safety/irreversibility.md): qué significa «sin deshacer» cuando una ejecución real ha terminado.
- [La app de escritorio](./desktop/overview.md): cómo la app ejecuta la CLI y qué sale de tu equipo.
- [Recuperación](./recovery.md): los pasos tras un borrado que no querías.
- [Desinstalar](./guides/uninstall.md): quita el paquete, el alias, la entrada de cron y los registros.
- [Registro de cambios](./changelog.md): qué cambió en cada versión de la CLI.

## En qué es bueno {#what-it-is-good-at}

- **Mostrar los candidatos.** Un análisis nombra las raíces de caché y su tamaño actual. Una simulación recorre la limpieza elegida y nombra las acciones propuestas.
- **No eliminar lo que no debe.** Una [lista de rutas permitidas](./reference/protected-paths.md) rechaza sin excepción `~/Documents`, `~/.ssh`, `~/.config`, `/etc` y similares, después de resolver los enlaces simbólicos.
- **Dejar en paz los archivos usados hace poco.** Desde la 1.2.0, lo predeterminado es *podar*, no vaciar: dentro de una caché solo se eliminan los archivos sin tocar durante más de 100 días. Vea [el filtro de inactividad](./safety/guards.md#guard-2--the-staleness-gate).
- **Registrar cada ejecución.** La CLI guarda un registro local. Los recorridos guiados escriben un [informe JSON de la sesión](./reference/report-schema.md) salvo que se desactive; las simulaciones no.
- **Buscar actualizaciones.** Al iniciar, la CLI lee un registro público de versiones por HTTPS cuando está disponible.

## Lo que no es {#what-it-is-not}

Tener claros los límites sirve más que una lista de funciones.

- **No es una herramienta de copias de seguridad.** Elimina; nunca archiva. Nada de lo que elimina se puede recuperar desde la herramienta.
- **No es una herramienta para deshacer.** [`--scan`](./modes/scan.md) solo lee; `--dry-run` muestra la limpieza elegida; ninguno recupera archivos después de una ejecución real.
- **No es un escáner de seguridad.** No encontrará secretos, malware ni vulnerabilidades.
- **No es multiplataforma.** Solo Linux. El paquete de npm declara `"os": ["linux"]`.
- **No funciona igual en todas las distribuciones.** La limpieza de cachés dentro de `$HOME` funciona en cualquiera, pero [el modo `--system` es solo para Debian/Ubuntu](./distro-support.md): llama directamente a `apt` y `dpkg`.
- **No sustituye su criterio.** Lea lo que propone antes de confirmarlo.

## La versión de 30 segundos {#the-30-second-version}

```bash
# 1. Vea cuánto se podría recuperar. No elimina nada.
npx linux-cleanup --scan

# 2. Revise la limpieza elegida sin eliminar.
npx linux-cleanup --all-safe --dry-run

# 3. Ejecute el recorrido guiado. Revise cada elección antes de eliminar.
npx linux-cleanup
```

El paso 3 es el modo predeterminado. Recorre diez categorías, pregunta antes de cada una, muestra el total acumulado de bytes recuperados y escribe un informe al final. Vea [Recorrido guiado](./modes/walkthrough.md).

## Preguntas sobre esta documentación {#faq}

### ¿Tengo que leer todas las páginas antes de la primera ejecución? {#read-every-page}

No. Las cinco páginas de Empieza aquí cubren qué borra, cómo previsualizar, las salvaguardas, la instalación y una primera ejecución. El resto es referencia para consultar cuando surja un modo o una opción.

### ¿Qué versión describen estas páginas? {#which-version}

La CLI publicada en npm y la app de escritorio publicada en el sitio web. Una página cambia cuando una versión cambia el comportamiento que describe, y el registro de cambios recoge todas las versiones.

### ¿linux-cleanup necesita root? {#need-root}

No. Se ejecuta como usuario normal. Solo el modo `--system` pide sudo, y ese modo está pensado para Debian y Ubuntu.

### ¿Dónde están los planes y la descarga de la app de escritorio? {#plans-and-download}

En el sitio web: la [página de descarga](https://linux-cleanup.aoneahsan.com/es/download) tiene el AppImage y el .deb, y [la página de precios](https://linux-cleanup.aoneahsan.com/es/pricing) muestra los planes Free, Pro y Team. [Cuentas y planes](./desktop/accounts-and-plans.md) explica qué cambia al iniciar sesión.

### Algo salió mal. ¿Dónde miro? {#something-went-wrong}

Empieza por [Solución de problemas](./troubleshooting.md) para rechazos, dependencias que faltan y fallos de cron. Si se eliminaron archivos que querías, lee [Recuperación](./recovery.md) antes de escribir nada más en ese disco.
