---
title: "Libere espacio en disco en Linux borrando cachés antiguas"
description: Una utilidad de línea de comandos en Bash que recupera espacio en disco en Linux eliminando de forma permanente cachés que se pueden regenerar, detrás de una lista de rutas permitidas, un umbral de inactividad y una confirmación interactiva.
slug: /
sidebar_label: Introducción
sidebar_position: 1
last_update:
  date: 2026-12-22
---

# linux-cleanup

linux-cleanup muestra las rutas de caché y sus límites antes de una eliminación real. **Este es el manual de linux-cleanup, una herramienta de línea de comandos en Bash que elimina cachés regenerables, registros y restos en Linux, y de la app de escritorio que ejecuta su limpieza all-safe en una ventana.** La herramienta borra archivos para siempre, así que estas páginas están escritas para el momento previo a una ejecución real: cuando quieres saber qué rutas visitará un modo, qué se niega a tocar y qué registra el informe después.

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
| **Versión del paquete** | 2.1.3 en npm (2026-12-24); consulte `linux-cleanup --version` para la copia instalada |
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

## Una primera limpieza, del primer vistazo al informe {#first-cleanup}

Casi todo en una primera ejecución es leer. El orden de abajo es el que estas páginas dan por supuesto en todas partes, y es el orden en torno al que se diseñó la herramienta.

1. **Comprobar el equipo.** Ejecute `npx linux-cleanup --self-test`. Prueba `bash`, `find`, `du`, `realpath` y los demás comandos necesarios, pasa las comprobaciones de sintaxis y de las protecciones, y nombra lo primero que falte con una pista para arreglarlo. No se elimina nada.
2. **Mirar el disco.** `--scan` lista cada categoría de caché con su tamaño actual, y `--audit` lista las 20 entradas más grandes de su carpeta personal. Entre los dos se ve si el espacio que quiere recuperar está de verdad en cachés o en sus propios archivos.
3. **Previsualizar el lote.** `--all-safe --dry-run` recorre toda la limpieza regenerable y muestra lo que quitaría, sin quitarlo. Lea la lista. Si una ruta le sorprende, búsquela en [Qué elimina](./safety/what-it-deletes.md) antes de seguir.
4. **Ejecutar con control.** Inicie la herramienta sin opciones para el recorrido guiado, o ejecute `--all-safe` y responda a la única confirmación del lote. El recorrido guiado pregunta antes de cada uno de sus diez pasos y muestra el total de bytes recuperados sobre la marcha.
5. **Leer el registro.** El registro de la sesión queda en `~/.linux-cleanup/logs/`, y un recorrido guiado escribe además un informe JSON en `~/.linux-cleanup/reports/`. `--reports` lista las sesiones anteriores y convierte un informe a Markdown o HTML.
6. **Decidir una rutina.** Si el resultado es el que esperaba, `--install-cron` añade una ejecución semanal de `--all-safe -y`, y `--install-alias` añade un alias `cleanup`. Ambos tienen su opción para desinstalarlos.

El orden importa porque la herramienta no puede devolver nada. Cada paso le enseña más antes de que el siguiente pueda eliminar.

## Cómo leer una simulación {#reading-a-dry-run}

Una simulación muestra las acciones que haría una ejecución real y se detiene antes de quitar nada. En su salida conviene revisar tres cosas. Primero, las rutas: cada una debe estar dentro de una caché que usted reconozca, bajo `~/.cache`, `~/.npm/_cacache` o una raíz parecida. Segundo, los tamaños frente a lo que mostró `--scan`: el análisis informa de raíces de caché completas, mientras que una poda solo cuenta los archivos que superan el umbral de antigüedad, así que la simulación puede ser mucho menor, y esa diferencia es el umbral haciendo su trabajo. Tercero, lo rechazado: un rechazo en stderr nombra la ruta protegida que lo detuvo, lo que significa que la lista de rutas permitidas cumplió su función. Una simulación no escribe informe de sesión; si quiere conservar su salida, rediríjala a un archivo.

## Los modos, según lo que tienen permitido hacer {#modes-by-permission}

linux-cleanup elige un modo a partir de una sola opción, y los modos se agrupan en cuatro. Saber el grupo le dice casi todo lo que un modo puede hacer antes de leer su página.

**Solo lectura.** [`--scan`](./modes/scan.md), [`--audit`](./modes/home-audit.md), [`--globals`](./modes/globals-audit.md), `--list-targets`, `--self-test` y `--version` nunca eliminan un objetivo de limpieza. Aun así pueden escribir un registro local, y la comprobación de versiones puede leer el registro público de versiones cuando hay conexión.

**Limpieza regenerable.** El [recorrido guiado](./modes/walkthrough.md), [`--menu`](./modes/menu.md), [`--tui`](./modes/tui.md), [`--all-safe`](./modes/all-safe.md), [`--editor-ext`](./modes/editor-extensions.md) y [`--system`](./modes/system-cleanup.md) quitan datos que la herramienta dueña puede volver a descargar o reconstruir: cachés de gestores de paquetes, cachés de navegadores y aplicaciones, versiones sustituidas de extensiones del editor y, con sudo, restos de apt, entradas antiguas del diario del sistema, revisiones de Snap desactivadas y archivos viejos de `/tmp`.

**Solo interactivos.** [`--stale`](./modes/personal-stale-files.md), [`--partials`](./modes/partial-downloads.md) y [`--node-modules`](./modes/node-modules-finder.md) pueden llegar a archivos personales o de proyectos. Muestran sus candidatos y esperan una respuesta por cada entrada. `--yes` no se les aplica.

**Salida, reparación y configuración.** [`--reports`](./modes/reports.md), `--export`, [`--doctor`](./modes/doctor.md), [`--speed`](./modes/speed.md), `--feedback`, `--debug-bundle` y los instaladores del alias y del cron se ocupan de lo que rodea a una limpieza. `--doctor` repara líneas de inicio del shell rotas para nvm, pnpm, bun, deno y cargo; `--speed` mide la presión sobre el sistema y el trabajo al arrancar, y cada arreglo que propone pregunta por separado.

La tabla completa de modos frente a opciones está en [la matriz de modos](./reference/modes-matrix.md), y cada opción con su valor predeterminado en [Opciones de la CLI](./reference/cli-flags.md).

## Cuatro protecciones, en el orden en que una ruta las encuentra {#four-guards}

Cada ruta que elige un modo de limpieza tiene que pasar las mismas comprobaciones, y esas comprobaciones son la razón por la que la herramienta puede quedarse funcionando un domingo por la mañana sin usted.

1. **La lista de rutas permitidas.** Primero el objetivo se resuelve con `realpath` y después se rechaza si cae en una ruta protegida o dentro de ella, como `~/Documents`, `~/.ssh`, `~/.config` o `/etc`. Un enlace simbólico no puede colar una ruta, y ninguna opción la desactiva.
2. **El umbral de antigüedad.** Dentro de una caché, un archivo solo se va cuando su hora de acceso y su hora de modificación superan ambas el umbral, 100 días de forma predeterminada y ajustable con `--days`. Las herramientas, a diferencia de las cachés, como las imágenes del emulador de Android, además no deben estar en uso por ningún software activo. `--purge-all` desactiva este umbral para un borrado completo.
3. **Los datos personales preguntan siempre.** Los tres modos interactivos esperan un sí para cada entrada, porque nada en el disco le dice a un programa que un archivo de `~/Downloads` es la única copia que tiene.
4. **Sudo queda acotado.** Solo `--system` llama a `sudo`, para una lista fija de operaciones, y pregunta por cada una. Vaciar la caché de páginas tiene «no» como respuesta predeterminada.

[Protecciones](./safety/guards.md) explica cada una, incluidos los huecos que ninguna cubre.

## Dónde van sus archivos {#where-files-go}

Toda la salida vive bajo una sola raíz de datos. Con `npx` o una instalación global con `npm`, esa raíz es `~/.linux-cleanup/`; con un `git clone`, es la propia carpeta del clon, y ambas se pueden cambiar con [variables de entorno](./reference/environment-variables.md).

| Carpeta | Qué guarda |
|---|---|
| `logs/` | Un registro por sesión, más `cron.log` de la ejecución semanal |
| `reports/` | El informe JSON del recorrido guiado, y sus copias en Markdown o HTML hechas con `--export` |
| `feedback/` | Los paquetes de depuración creados con `--debug-bundle`, y los paquetes de fallo escritos tras una salida inesperada |

Un paquete de fallo contiene el registro de la sesión, el informe JSON más reciente y un breve inventario del sistema. Se queda en su equipo hasta que usted decida enviarlo; [Enviar un informe de error](./guides/send-a-bug-report.md) explica cómo. La aplicación de escritorio escribe en las mismas carpetas `logs/` y `reports/`, así que la ventana y la terminal comparten un único historial.

## En qué Linux funciona {#which-linux}

La limpieza de cachés dentro de su carpeta personal funciona en cualquier distribución con `bash` 4 o posterior y las utilidades GNU: Debian, Ubuntu, Mint y Pop!_OS, y también Fedora, Arch, openSUSE y WSL una vez instalados los comandos necesarios. `--system` es distinto. Llama directamente a `apt` y `dpkg`, así que su sitio es Debian y Ubuntu; en otras familias sus pasos de apt fallan uno tras otro. La tabla de [Compatibilidad con distribuciones](./distro-support.md) va paso a paso.

macOS no es compatible, y el paquete de npm se niega a instalarse allí. En WSL, revise cualquier enlace simbólico de `$HOME` hacia `/mnt/c/` antes de una limpieza: la lista protege rutas personales de Linux, no cada carpeta de Windows que haya detrás. Node.js 14 o posterior solo hace falta para las vías `npx` y `npm install -g`.

## Ejecutarlo de forma programada {#on-a-schedule}

`--install-cron` añade una sola entrada al crontab: `--all-safe -y` cada domingo a las 03:00, con su salida añadida a `logs/cron.log`. Es la única forma desatendida que ofrece la herramienta, y está limitada por diseño a las cachés regenerables, ya que `--yes` nunca llega a los modos interactivos. `--uninstall-cron` quita la entrada, y [Alias y cron semanal](./guides/alias-and-cron.md) muestra exactamente lo que escribe cada instalador. La aplicación de escritorio tiene sus propias programaciones en sus planes de pago; vea [Programaciones](./desktop/schedules.md).

## La aplicación de escritorio y sus planes {#desktop-and-plans}

La aplicación de escritorio es la misma CLI en una ventana. Incluye `cleanup.sh` y ejecuta con él un solo modo, la limpieza all-safe: primero una simulación y luego una ejecución real cuando usted confirma. Las reglas sobre qué se quita y qué se rechaza siguen en la CLI; la aplicación muestra sus decisiones y nunca las cambia. Se instala como AppImage o como .deb desde [la página de descarga](https://linux-cleanup.aoneahsan.com/download).

La CLI en sí es gratuita y tiene licencia MIT. La aplicación tiene tres planes, y todos incluyen la limpieza all-safe completa, simulaciones ilimitadas y la misma lista de rutas protegidas:

| | Free | Pro | Team |
|---|---|---|---|
| Ejecuciones reales | 15 al mes por equipo, 15 más con sesión iniciada | Sin límite mensual | Sin límite mensual, en cada puesto |
| Recibos sincronizados (solo cifras) | No | Hasta 5 equipos | Hasta 5 equipos por puesto |
| Programaciones y exportaciones | No | Sí | Sí |
| Informe de equipo | No | No | Sí |

Los precios actuales están en [la página de precios](https://linux-cleanup.aoneahsan.com/pricing). El inicio de sesión es con Google y es opcional. Las rutas y los nombres de archivo nunca salen de su equipo; con la sesión iniciada, los resultados de los pasos y los tamaños se sincronizan solo como cifras. [Cuentas y planes](./desktop/accounts-and-plans.md) tiene los detalles.

## Códigos de salida que conviene conocer {#exit-codes}

Un script que se ejecuta desde cron se juzga por su código de salida; estos son los que hay que vigilar:

- `0`: la ejecución terminó, y cada acción pedida se completó o se rechazó.
- `2`: una opción desconocida o un argumento incorrecto. Se muestra la ayuda y no se limpia nada.
- `3`: el registro público de versiones indica que antes hay que actualizar esta versión.
- `127`: falta un comando necesario. `--self-test` lo nombra.
- `130` y `143`: pulsó Ctrl-C, o la ejecución recibió SIGTERM. Ninguno cuenta como fallo.

Cualquier otro código distinto de cero escribe un paquete de fallo en `feedback/`. La lista completa está en [Códigos de salida](./reference/exit-codes.md), y el flujo legible por máquina que lee la aplicación de escritorio en [Eventos JSON](./reference/json-events.md).

## Cuando una ejecución salió mal {#when-it-went-wrong}

Pueden salir mal dos cosas distintas, y cada una tiene su página.

Si la herramienta rechazó algo, se detuvo antes de tiempo o falló bajo cron, empiece por [Solución de problemas](./troubleshooting.md). La mayoría de los rechazos son la lista de rutas permitidas haciendo su trabajo, y el mensaje nombra la ruta protegida.

Si quitó algo que usted quería conservar, lea [Recuperación](./recovery.md) antes de escribir nada más en ese disco. Para una caché no hay nada que recuperar: la herramienta dueña la vuelve a descargar. Para un archivo personal, la página explica cómo encontrar la ejecución en los registros y qué pueden hacer y qué no las herramientas de recuperación que analizan el disco. La herramienta no guarda copias de seguridad, así que la prevención, con la simulación y las preguntas interactivas, es la única protección real.

## Las palabras de estas páginas {#glossary}

**Regenerable.** Datos que el programa dueño puede reconstruir o volver a descargar, como una caché de paquetes. Solo los datos regenerables se limpian sin preguntar entrada por entrada.

**Podar.** Quitar los archivos antiguos de una caché y conservar la carpeta de la caché, para que la herramienta dueña siga encontrando su estructura. Es lo predeterminado desde la 1.2.0.

**Purgar.** Quitarlo todo en un objetivo, sin importar la antigüedad. Solo con `--purge-all`.

**Ruta protegida.** Un lugar que la lista de rutas permitidas rechaza, después de resolver los enlaces simbólicos.

**Simulación.** Un recorrido por el modo elegido que muestra sus acciones y no elimina nada.

**Informe de sesión.** El informe JSON que escribe un recorrido guiado al final, convertible a Markdown o HTML con `--export`.

**Raíz de datos.** La única carpeta que guarda registros, informes y paquetes de comentarios, `~/.linux-cleanup/` en las instalaciones con npm.

## Idiomas y versiones de esta documentación {#languages}

Esta documentación está escrita en inglés británico y se publica en diez idiomas: inglés, chino simplificado, hindi, español, árabe, francés, portugués de Brasil, ruso, japonés y urdu. El árabe y el urdu se leen de derecha a izquierda. Los comandos, las opciones y las rutas se quedan tal como se escriben, en todos los idiomas. Las páginas siguen la CLI tal como está publicada en npm, y el [registro de cambios](./changelog.md) recoge cada versión, desde el paso a la poda en la 1.2.0 hasta la 2.1.3.

## Quién hace linux-cleanup {#who-makes-it}

linux-cleanup lo desarrolla Ahsan Mahmood en Zaions. El código de la CLI es público en GitHub con licencia MIT, y los informes de errores son bienvenidos a través de `--feedback`. [Acerca de](./about.md) cuenta los principios de diseño y cómo contribuir, y [la página del desarrollador](/about-developer) explica cómo nació el proyecto y enumera los demás productos del mismo autor.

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
