# MyOutfit · 4.0.3

**Your wardrobe. Your style.** Guardarropa personal, generador contextual, atuendos formales, favoritos e historial. HTML, CSS, JavaScript ES Modules, SVG, JSON, IndexedDB y PWA; sin frameworks, backend ni dependencias de ejecución. Conserva el diseño y los modos claro, oscuro y sistema.

## Ejecutar localmente

Con Node.js 20 o posterior:

```powershell
npm.cmd start
```

Abrí `http://127.0.0.1:4173`. No hace falta instalar dependencias para utilizar la aplicación. Usá HTTP/HTTPS, no `file://`, y el mismo origen para conservar IndexedDB. `npm start` también funciona desde otras terminales. El servidor solo escucha en la computadora local.

## Guardarropa y recomendaciones

El inventario inicial tiene **47 variantes**: 5 remeras, 1 camiseta de fútbol, 10 polos, 6 camisas, 6 jeans, 7 shorts/bermudas, 2 joggers, 1 pantalón de vestir, 1 saco y 8 calzados. Los conteos se calculan desde los datos. S05 conserva su ID y su diseño corregido de chino clásico; S07 tiene tono, textura, botón metálico y detalle tricolor propios.

Hay **82 recomendaciones seleccionadas únicas**: los 52 outfits originales conservan exactamente sus números y prendas; las 30 incorporaciones ocupan los números 53–82. No reciben una puntuación perfecta por pertenecer a la colección. El generador también construye combinaciones dinámicas con prendas nuevas o personalizadas.

El editor mantiene 22 modelos SVG locales y admite las nuevas categorías, patrones de rayas y rombos, colores, mangas, botones, bolsillos, talla y conjunto. Los modelos provisionales se identifican como aproximados y siguen siendo editables. No se presupone el tejido de las prendas.

## Inicio y generador

- «Elegí tu estilo»: Casual, Smart casual, Formal y Verano, con iconos, ilustraciones y descripciones. Se conservan los accesos anteriores.
- Accesos por ocasión agrupados en un desplegable para no sobrecargar Inicio.
- Filtros independientes de estilo principal, estilo secundario, ocasión, nivel del evento/oficina, temporada, temperatura y horario. «Casual elegante» sigue admitido como alias de Smart casual.
- Verano puede combinarse con cualquier estilo. Formal + mucho calor conserva las restricciones formales.
- Selector visual por categoría, tipo/modelo, búsqueda y disponibilidad. Fijación de superior, inferior, calzado y saco; Automático, Sin saco, Con saco o saco específico.
- Sector «Atuendos formales» desde Inicio y Generador: traje completo, formal sin saco, semiformal, oficina y evento elegante. Utiliza el mismo catálogo. `TRAJE01` vincula SC01 y PV01.
- Paginación, orden por compatibilidad o menor uso, Sorprendeme, colores, mínimo y exclusión de outfits recientes siguen disponibles.

## Modelo y algoritmo

Las posiciones obligatorias son `top`, `bottom` y `shoes`; `outer` es opcional. La clave antigua sigue siendo `JSON.stringify([topId,bottomId,shoesId])`. Con saco se agrega su ID como cuarto elemento. Un outfit con saco y el mismo outfit sin saco son combinaciones distintas. Las instantáneas, favoritos, preferencias, historial, lavado, sustitución y backups usan las posiciones presentes. No se reescriben las claves antiguas.

El saco se muestra separado de la camisa. Cambiar una prenda fija las demás y conserva la presencia o ausencia del saco. El historial permite agregar, sustituir o retirar la capa exterior sin duplicar el uso. Si una prenda se elimina, los registros conservan su instantánea.

El motor conserva los pesos base: **color 40%, ocasión 25%, estilo 20%, clima 10% y preferencias 5%**. Normaliza únicamente los criterios activos a una escala 0–100. Las valoraciones personales tienen influencia moderada. Se distinguen:

1. Restricciones estructurales y formales obligatorias, antes de puntuar.
2. Armonía cromática y patrones; con saco se evalúan también sus tres relaciones con las otras prendas.
3. Preferencias de estilo, incluyendo la formalidad individual y la coherencia del conjunto.
4. Adecuación a ocasión, clima, temporada y horario.

Formal estricto exige camisa de vestir lisa de manga larga, pantalón de vestir y zapatos formales. Traje completo exige además el mismo identificador de conjunto en saco y pantalón. Se excluyen camisetas, polos, shorts, joggers, jeans, sandalias y zapatillas en ese contexto. Las camisas decorativas quedan disponibles para semiformal. Smart casual permite saco con jeans oscuros y calzado apropiado, sin considerarlo traje completo.

Una selección fijada incompatible no se sustituye: se informa el conflicto. Si se fijaron las tres prendas principales, se puede pedir una evaluación separada; se identifica como inadecuada, su nota se limita a 39 y queda fuera de Sorprendeme. El mínimo puede omitirse para evaluar una selección completa, pero nunca evita silenciosamente las restricciones obligatorias.

Las estadísticas cuentan estructuras válidas de tres y cuatro prendas. Con la semilla actual son **2558 combinaciones teóricas**; se recalculan al cambiar o archivar prendas. No se multiplica indiscriminadamente el saco por todo el guardarropa. Las recomendaciones compatibles son las que además cumplen filtros y mínimo, y su cantidad aparece en el generador.

## Persistencia, migración y copias

IndexedDB `myoutfit` mantiene su estructura y esquema de documento en versión 1. La versión independiente del inventario es 4. La migración de la fase 1 añade los 17 IDs nuevos en una transacción `readwrite`, preserva los IDs existentes y se ejecuta una sola vez. Se conserva al pasar de fase 1 a 4.0.0; una instalación nueva carga directamente las 47 variantes.

No se reinicializa la base ni se borran cantidades, disponibilidad, favoritos, historial, preferencias o prendas personales. No se restauran prendas antiguas eliminadas ni se desarchivan prendas. Los IDs nuevos ya ocupados mantienen su contenido. Las bajas posteriores se registran en `deletedBaseIds`.

S05 se corrige conservando los datos personales. Si su diseño estaba personalizado, la versión anterior completa queda en `inventoryConflicts`, se muestra un aviso en Inicio y se incluye en la exportación JSON. El aviso se puede cerrar de forma persistente y también se oculta al generar una copia JSON. No se crea una segunda prenda activa. Una escritura fallida revierte la transacción completa.

Las copias antiguas de esquema 1 siguen siendo válidas. Las nuevas admiten tres o cuatro prendas y conservan versión de inventario, bajas y conflictos. Combinar conserva el destino ante IDs coincidentes; reemplazar aplica la copia tras la confirmación existente. Las referencias ausentes siguen siendo válidas gracias a instantáneas verificadas. El tema se aplica después de confirmar los datos, sin presentar un fallo de LocalStorage como pérdida de IndexedDB.

## PWA y GitHub Pages

Sitio existente: **https://ebdigitalstudio.github.io/MyOutfit/**. Repositorio existente: **https://github.com/EBDigitalStudio/MyOutfit**, rama `main`. Se conservan las rutas relativas, el dominio, el manifest y el alcance del Service Worker.

`sw.js` utiliza la versión **4.0.3** y precarga los recursos locales. La actualización se comprueba al registrar el worker, al volver a la pestaña y al recuperar conexión. El usuario puede guardar los formularios abiertos antes de aceptar «Actualizar ahora». Al activar, se retiran únicamente las cachés con el prefijo de MyOutfit para ese alcance; IndexedDB permanece intacto. El modo offline requiere una primera carga completa.

Para regenerar el manifiesto de caché después de modificar recursos:

```powershell
npm.cmd run prepare:offline
```

La carpeta de trabajo original no tenía `.git`. Para preservar el historial se clonó el remoto en `.test-tools/publish-checkout`, se comparó su base 3.0 con los archivos locales y se preparó allí la integración. La publicación usa el repositorio y la rama existentes, sin force push ni archivos personales. `.test-tools/`, capturas, dependencias de pruebas y backups personales están excluidos.

## Pruebas

```powershell
npm.cmd test
npm.cmd run test:production
```

Con el servidor local activo:

```powershell
npm.cmd run test:browser
npm.cmd run test:responsive
npm.cmd run test:phase1
npm.cmd run test:phase2
```

Las pruebas de navegador usan Chrome y Playwright de desarrollo en `.test-tools/node_modules`; no son dependencias de la aplicación. Para preparar ese entorno si falta:

```powershell
npm.cmd install --prefix .test-tools --no-save --package-lock=false --cache .test-tools/npm-cache @playwright/test
```

Resultados de la validación 4.0.0:

- 43 pruebas unitarias: regresión 3.x, 47 variantes, 82 recomendaciones, reglas formales, combinaciones contextuales, traje, claves, sustitución, snapshots, copias, migración e idempotencia.
- 92 comprobaciones de regresión de navegador.
- 96 comprobaciones de producción: CRUD, persistencia, rollback por cuota, backups, offline, actualización del Service Worker y subruta de Pages.
- 108 estados responsive generales en Chrome, ambos temas, de 320 a 430 px.
- Prueba fase 1: migración real de IndexedDB 3.x, fallo y reintento atómicos, archivo/bajas, edición de las 18 prendas nuevas o corregidas, importación antigua y conservación de referencias.
- 103 comprobaciones fase 2: accesos, sector formal, saco separado, favoritos/historial de cuatro prendas, sustitución, conflictos, copia y recarga, offline y 72 estados responsive avanzados.
- Sin errores de JavaScript/consola en los recorridos aprobados. Capturas revisadas de Inicio y detalle formal en claro y oscuro, incluyendo 320 y 390 px.

Los anchos comprobados son 320, 375, 390, 393, 414 y 430 px, además de escritorio. Se mide `scrollWidth <= clientWidth`, límites de elementos y recortes internos. No se probó un iPhone físico ni se volvió a ejecutar WebKit en esta entrega.

## Archivos de la actualización

- Datos: `data/wardrobe.json`, `data/curated-outfits.json`, `data/compatibility-rules.json`.
- Nuevos módulos: `js/engine/outfit-structure.js`, `js/engine/context-rules.js`, `js/services/inventory-migrations.js`, `js/components/detailed-illustration.js` y `css/advanced.css`.
- Motor: filtros, generación, color, estilo, ocasión, clima, puntuación y explicaciones en `js/engine/`.
- Pantallas: Inicio, Generador, Favoritos, Estadísticas, Configuración; integración en `js/app.js` y `js/config.js`.
- Componentes: selector/editor de prendas, filtros, tarjetas, previews, detalle, editor de historial e ilustraciones.
- Servicios: inventario, validación, almacenamiento, prendas, outfits, guardarropa, backups y PWA.
- Distribución: `index.html`, `package.json`, `tools/build-sw.js`, `sw.js` y este documento.
- Pruebas: nuevas `phase1.test.js`, `phase1-browser.js`, `phase2.test.js`, `phase2-browser.js`, fixtures 3.x; actualización de inventario, motor, persistencia y recorridos de navegador/producción.

## Límites y mantenimiento

Los datos personales pertenecen al navegador/origen; no hay sincronización automática ni cuentas. Las recomendaciones son orientativas. El código de vestimenta de una oficina o evento puede variar: se elige explícitamente el nivel. Los modelos provisionales no atribuyen marcas ni composición textil desconocidas. No se inventaron corbatas ni accesorios; las posiciones y reglas están centralizadas para ampliar el modelo en el futuro.

Los scripts `build-initial-data.js` y `build-engine-data.js` reproducen la semilla histórica 3.x: no deben ejecutarse para regenerar los datos 4.0.0. No se necesitan para iniciar ni publicar la aplicación. Conservá siempre los IDs originales, probá las migraciones y regenerá `sw.js` al cambiar recursos de producción.
