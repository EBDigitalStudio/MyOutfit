# MyOutfit · 3.0.0

**Your wardrobe. Your style.** Aplicación personal de guardarropa, recomendaciones, favoritos e historial. HTML5, CSS, JavaScript ES Modules, JSON, SVG, IndexedDB y PWA. Sin backend, cuentas, servicios de IA, fuentes externas ni dependencias de ejecución. Las tres fases están integradas.

## Ejecutar localmente

Con Node.js 20 o posterior, abrí una terminal en esta carpeta:

```powershell
node tools/server.js
```

Abrí `http://127.0.0.1:4173`. También podés usar `npm.cmd start` en PowerShell, o `npm start` en otros shells. No hace falta `npm install` para usar la aplicación. Detené el servidor con Ctrl+C. El servidor de desarrollo escucha únicamente en la computadora local; el teléfono debe abrir la URL HTTPS publicada.

Alternativa con Visual Studio Code: instalá la extensión Live Server de Ritwick Dey, abrí esta carpeta, hacé clic derecho en `index.html` y elegí **Open with Live Server**. Usá siempre el mismo origen/puerto para conservar el mismo almacenamiento. No abras `index.html` con `file://`, porque los módulos, JSON y Service Worker necesitan HTTP/HTTPS.

Durante el desarrollo, una versión cacheada puede seguir activa. Guardá el trabajo y aceptá el aviso de actualización. En las herramientas de desarrollo también podés desregistrar solo el Service Worker; **no borres IndexedDB** si querés conservar tus datos.

## Funcionalidades

- Inicio personalizado con una recomendación real del motor, accesos rápidos y conteos derivados del inventario.
- Catálogo con búsqueda por nombre, ID, marca y color; categorías, estados activos/archivados y ordenamiento.
- Alta, edición, duplicación, archivo/restauración, disponibilidad y eliminación confirmada. IDs estables; duplicar crea un nuevo ID.
- Editor visual con 12 modelos SVG, colores HEX/paletas, familias cromáticas, cuellos, mangas, bordes, botones, bolsillos, cordones, costuras, franjas y suelas. Vista previa inmediata y campos por categoría.
- Motor cartesiano dinámico: 14 superiores × 11 inferiores × 5 calzados = 770 combinaciones iniciales. Al agregar o archivar prendas el número cambia automáticamente.
- 52 outfits originales numerados, sin duplicados: 25 shorts/bermudas, 16 jeans y 11 joggers.
- Filtros combinables, prendas fijadas, contexto, mínimo, puntuaciones explicadas, modificación de una prenda, paginación y Sorprendeme.
- Favoritos de cualquier combinación: nombre y valoración opcionales, búsqueda, filtros, orden y evaluación actualizada. Se pueden guardar/quitar desde tarjeta o detalle.
- Historial por fecha, ocasión, notas y prenda; corrección (incluidas sus prendas), eliminación y opción de enviar una unidad a lavar.
- Evitar outfits completos de los últimos 3, 7, 14 o 30 días, y ordenar por prendas menos utilizadas.
- Me gusta / No me gusta: preferencias locales moderadas, restablecibles, sin entrenamiento de IA.
- Estadísticas reales de variantes, unidades conocidas, disponibilidad, archivo, categorías, colores, combinaciones, favoritos, usos, prendas más/menos usadas y ocasiones, con filtro de fechas.
- Configuración persistente: nombre inicial Ángel, mínimo 70, 12 resultados por página, período reciente de 7 días, contexto del generador y tema claro/oscuro/sistema.
- Exportación/importación JSON para transferir datos manualmente entre dispositivos. Importación validada, resumida y confirmada, combinando o reemplazando.
- PWA instalable con iconos propios; guardarropa, editor, motor, favoritos, historial y estadísticas utilizables sin conexión tras una primera carga completa.
- Navegación hash y enlaces relativos; el logo abre directamente `./index.html` en escritorio y móvil.

## Estructura de archivos

```text
Atuendos/
├── index.html
├── manifest.json
├── sw.js
├── .nojekyll
├── .gitignore
├── package.json
├── README.md
├── css/
│   ├── variables.css, base.css, layout.css, components.css
│   ├── pages.css, responsive.css, generator.css
│   └── personal.css
├── data/
│   ├── wardrobe.json
│   ├── curated-outfits.json
│   └── compatibility-rules.json
├── assets/icons/
│   ├── logo.svg, app-icon.svg
│   ├── icon-192.png, icon-512.png, icon-maskable-512.png
│   └── apple-touch-icon.png
├── js/
│   ├── app.js, router.js, config.js
│   ├── utils/
│   │   └── html.js, dates.js
│   ├── engine/
│   │   ├── outfit-generator.js, filters.js, scoring.js
│   │   ├── color-compatibility.js, style-compatibility.js
│   │   └── occasion-rules.js, climate-rules.js, explanations.js
│   ├── services/
│   │   ├── database.js, storage.js, validation.js, runtime.js
│   │   ├── inventory.js, wardrobe-service.js, garments-service.js
│   │   ├── outfits-service.js, favorites-service.js, history-service.js
│   │   ├── statistics-service.js, preferences-service.js
│   │   └── backup-service.js, pwa.js
│   ├── components/
│   │   ├── navigation.js, icons.js, illustrations.js, custom-illustration.js
│   │   ├── garment-card.js, garment-selector.js, garment-editor.js
│   │   ├── outfit-card.js, outfit-preview.js, outfit-detail.js, outfit-actions.js
│   │   ├── filter-panel.js, history-editor.js, color-picker.js, form-fields.js
│   │   └── modal.js, dialog.js, confirmation-modal.js, toast.js
│   └── pages/
│       ├── home.js, wardrobe.js, generator.js, favorites.js
│       └── history.js, statistics.js, settings.js
├── tools/
│   ├── server.js
│   ├── build-initial-data.js, build-engine-data.js
│   └── build-icons.js, build-sw.js
└── tests/
    ├── inventory.test.js, engine.test.js, persistence.test.js
    └── browser-check.js, responsive-check.js, production-check.js
```

`.test-tools/` y sus capturas son herramientas locales de desarrollo, excluidas por `.gitignore`. No se necesitan para publicar o usar MyOutfit. Los archivos de producción ya están preparados: no hay compilación obligatoria.

## Persistencia y coherencia

**IndexedDB** contiene un documento versionado con inventario, favoritos, historial, preferencias de outfits y configuración. Las modificaciones usan transacciones `readwrite`: primero se lee la versión más reciente y luego se guarda el resultado completo. El estado visible solo se actualiza después del commit. Las importaciones no escriben parcialmente. Los cambios se notifican a otras pestañas mediante BroadcastChannel.

**LocalStorage** guarda únicamente `myoutfit-theme`; no duplica el inventario ni el historial. Las copias JSON incluyen este tema. Al reemplazar una copia, primero se confirman los datos estructurados y luego se aplica el tema; si el navegador bloquea LocalStorage se informa de ese fallo visual sin presentar los datos ya importados como perdidos.

El inventario inicial se inserta únicamente si no hay datos guardados. Nunca se reemplazan las ediciones al recargar. El esquema actual es **1**, con migración inicial 0→1 en `database.js`; futuras versiones deben añadir migraciones incrementales en `onupgradeneeded` y actualizar explícitamente el esquema/documento. Una versión desconocida de backup se rechaza.

`history` es la fuente de los contadores. `timesWorn` y `lastWornAt` de las vistas se derivan al consultar, evitando incrementos acumulativos inconsistentes. Corregir o quitar un uso recalcula los contadores. Los campos iniciales desconocidos no se inventan.

Los favoritos, usos y preferencias conservan IDs y snapshots validados. El historial muestra la instantánea de ese momento. Los favoritos se evalúan con las prendas actuales; si falta una o cambió de tipo, se usa la instantánea correspondiente. Una prenda eliminada no reaparece en el generador. Al modificar un favorito con una prenda eliminada fijada, se informa que no hay coincidencias hasta liberar o sustituir esa selección.

### Cantidades y disponibilidad

- `quantity: null` significa cantidad sin confirmar; `availableQuantity: null` significa sin conteo de disponibles.
- Con disponibles confirmadas, `availableQuantity > 0` hace elegible la variante, incluso si otra unidad está en uso o para lavar.
- Sin disponibles confirmadas, se usa el estado general: disponible, en uso o para lavar.
- Archivada siempre queda excluida del generador.
- Las disponibles no pueden superar el total. Para indicar disponibles hay que confirmar primero el total.
- Registrar un uso no cambia la disponibilidad automáticamente. La opción de lavado descuenta una unidad disponible de cada prenda (o cambia el estado general si no hay cantidades). Corregir/eliminar ese registro no revierte el lavado: la disponibilidad se administra por separado.
- Las estadísticas distinguen unidades confirmadas y variantes con cantidades desconocidas; no presentan un total físico completo cuando falta información.

### Errores y seguridad de datos

La interfaz informa errores de IndexedDB, restricciones del navegador y falta de cuota. Si un guardado falla no se anuncia éxito ni se actualiza el estado como si se hubiese confirmado. Configuración muestra una estimación de almacenamiento cuando el navegador la ofrece. Si IndexedDB no está disponible se informa al iniciar; no se simula persistencia en memoria.

El editor y el importador validan tipos, modelos, cantidades, fechas, IDs, colores y referencias. Los textos se escapan antes de insertarlos en HTML; los colores SVG se limitan a HEX. El importador no utiliza `eval`, no ejecuta código y rechaza claves peligrosas. El archivo tiene un límite de 25 MB y las colecciones un límite de 20.000 registros para detectar copias desproporcionadas o inválidas.

## Motor de recomendaciones

Las reglas de fases anteriores se conservan en `data/compatibility-rules.json`. Son criterios estéticos orientativos, no medidas científicas ni códigos de vestimenta.

- Restricciones estrictas: ID fijado, categoría, color principal por posición, disponibilidad y exclusión reciente. No se sustituyen prendas seleccionadas ni se cambian filtros silenciosamente.
- Ocasión, estilo, clima y horario influyen en la puntuación. Pesos base: color 40, ocasión 25, estilo 20, clima 10 y preferencias 5. Los criterios contextuales ausentes se excluyen y se normalizan los pesos activos.
- Parejas cromáticas superior/inferior, superior/calzado e inferior/calzado: 50/25/25. Matriz simétrica configurable, acentos con peso reducido, contraste de luminosidad y textura. Penalizaciones moderadas por uniformidad o acentos deportivos discordantes; sin prohibiciones cromáticas absolutas.
- Las 52 referencias originales suman solo 1,5 puntos al criterio cromático, sin garantizar una puntuación final ni anular el contexto.
- Los perfiles numéricos de estilo dependen del modelo, color y etiquetas declaradas. Los estilos y ocasiones elegidos para una prenda personalizada aportan una preferencia moderada.
- Colores nuevos: se aproximan a familias RGB o usan la familia asignada desde el editor. Los filtros visuales agrupan familias amplias; el motor distingue marino, denim, menta, chocolate, etc.
- Me gusta / No me gusta modifica en ±15 el valor del criterio personal antes de ponderarlo, limitado a 0–100. Si no hay horario, se toma como base la armonía de color. Sin preferencia ni horario, el criterio se omite. No cambia restricciones.
- «Evitar recientes» excluye únicamente la clave completa del outfit, desde hoy menos N−1 días hasta hoy, inclusive, usando fechas locales. No descarta todas las prendas de esos usos. Se aplica incluso si las tres prendas están fijadas; el mínimo de puntuación es la única excepción para evaluar tres prendas explícitas.
- Orden de compatibilidad: nota descendente y clave estable en empates. Menor uso: suma de usos de las tres prendas, luego nota y clave. Sin historial todas tienen cero usos.
- Aleatorio: Fisher–Yates para el orden; Sorprendeme solo elige coincidencias que superen el mínimo y evita repetición inmediata cuando existen alternativas. No cambia las notas.
- Cambiar una prenda fija las otras dos y conserva categorías, colores y contexto. El outfit anterior puede aparecer como comparación.

El guardarropa es principalmente veraniego. «Fresco» favorece pantalones largos sin afirmar protección suficiente para bajas temperaturas. Estilo deportivo no significa equipamiento técnico adecuado para cualquier deporte.

## Copias de seguridad y transferencias

En **Configuración → Copias de seguridad**, descargá el JSON y guardalo fuera del navegador. Contiene inventario completo (incluidas archivadas), favoritos, historial, snapshots, preferencias, configuración, tema, versión y fecha de exportación.

Para transferirlo al iPhone o la computadora, compartí el archivo manualmente por el método que prefieras y elegilo desde Configuración en el dispositivo de destino. Se valida la copia y se muestra un resumen antes de confirmar:

- **Combinar:** conserva los registros actuales si comparten ID/clave. Agrega solo los que faltan. Favoritos y preferencias se deduplican por outfit; historial por ID; inventario por ID. Conserva la configuración y tema actuales.
- **Reemplazar:** sustituye el conjunto de datos por la copia confirmada y aplica su configuración. Es recomendable exportar antes.

Copias con versión, estructura, fechas, cantidades, IDs o snapshots inválidos se rechazan sin modificar IndexedDB. Las instantáneas permiten referencias a prendas eliminadas de forma controlada. Si dos dispositivos registraron independientemente el mismo uso con IDs distintos, ambos se conservan al combinar: revisá esos registros en el historial.

## Publicar en GitHub Pages

No se publicó ningún repositorio ni se ejecutaron operaciones externas de publicación.

1. En GitHub, creá un repositorio, por ejemplo `myoutfit`.
2. Subí el contenido del proyecto a la raíz de la rama `main`: `index.html`, `css`, `js`, `data`, `assets`, `manifest.json`, `sw.js` y `.nojekyll`. Podés incluir README, herramientas y pruebas; no incluyas `.test-tools`, `node_modules`, capturas o copias personales.
3. En **Settings → Pages**, elegí **Deploy from a branch**, rama **main**, carpeta **/(root)** y guardá.
4. Esperá a que termine la publicación y abrí la URL que muestra GitHub, habitualmente `https://TU_USUARIO.github.io/myoutfit/`.
5. Abrí esa misma URL HTTPS desde el celular. La subruta está soportada: no hay enlaces absolutos que apunten a la raíz del dominio.

La publicación desde rama y carpeta raíz está documentada en la [guía oficial de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

**Privacidad:** un sitio/repositorio público permite que otras personas consulten el inventario inicial de `data/wardrobe.json`. Revisalo antes de publicar. Las prendas, favoritos, notas e historial agregados en IndexedDB se guardan localmente y no se envían al servidor. No subas tus backups personales al repositorio. El sitio no tiene autenticación.

## Instalar en iPhone y usar offline

1. Abrí la URL HTTPS publicada desde Safari.
2. Esperá a que termine la primera carga y se prepare el modo sin conexión.
3. Pulsá **Compartir → Agregar a pantalla de inicio**.
4. Si aparece la opción, mantené activado **Abrir como app web**.
5. Confirmá el nombre MyOutfit y abrí el icono instalado.

El procedimiento puede variar ligeramente según la versión de iOS; consultá la [guía de Apple para convertir una web en app](https://support.apple.com/guide/iphone/iphea86e5236/ios). Las instrucciones también están dentro de Configuración. No se depende de `beforeinstallprompt`.

La PWA incluye PNG de 192/512, maskable de 512, apple-touch-icon de 180, display standalone y áreas seguras de iOS. Se mantiene el tema claro/oscuro de la aplicación. La instalación física y sus permisos los realiza el usuario.

El Service Worker se registra solo en contextos seguros compatibles. Precarga **72 recursos locales**. No intercepta otros orígenes ni recursos fuera de su scope; la caché está identificada por scope y versión. La navegación y los módulos esenciales usan la versión cacheada coherente hasta que se acepta una actualización. El nuevo worker no fuerza una recarga de un editor abierto. Al activarlo se limpia únicamente la caché anterior del mismo scope; IndexedDB y LocalStorage no se borran. Sin Service Worker, la aplicación sigue funcionando con conexión.

## Pruebas

Sin instalar paquetes, las pruebas puras se ejecutan con:

```powershell
npm.cmd test
```

Para las pruebas de navegador opcionales, con Google Chrome instalado:

```powershell
npm.cmd install --prefix .test-tools --no-save --package-lock=false --cache .test-tools/npm-cache @playwright/test
npm.cmd run test:production
```

`test:production` levanta su propio servidor de prueba en una subruta `/myoutfit/` y usa un perfil de navegador aislado. No modifica los datos de tu navegador habitual. Comprueba CRUD, cantidades, favoritos, historial, backup, recargas, offline, actualización de Service Worker y layout. Simula un fallo de cuota para comprobar el rollback y el mensaje de error.

Para regresión del generador y layout, mantené `node tools/server.js` abierto y ejecutá:

```powershell
npm.cmd run test:browser
npm.cmd run test:responsive
```

`test:responsive` admite `MYOUTFIT_BROWSER=webkit` con WebKit de Playwright instalado. En Windows puede utilizarse una carpeta temporal fuera de OneDrive para los binarios del navegador. Las capturas se guardan en `.test-tools/artifacts/`.

### Resultados de la entrega

- **28 pruebas unitarias aprobadas**: inventario, motor, validación, backup, disponibilidad parcial, uso derivado, preferencias y filtro reciente.
- **92 comprobaciones de regresión de navegador aprobadas**: generador, filtros, selector, originales, paginación, temas y catálogo.
- **96 comprobaciones de producción aprobadas**, incluyendo persistencia, fallo de cuota con rollback, restauración, modo offline y actualización del Service Worker conservando los datos. Sin errores de JavaScript/consola durante el recorrido.
- **216 estados responsive aprobados** (108 en Chrome y 108 en WebKit), en ambos temas y con modales. Layout comprobado a 320, 375, 390, 393, 414 y 430 px; pruebas adicionales de escritorio. La validación usa `document.documentElement.scrollWidth <= document.documentElement.clientWidth` y revisa límites de elementos y recortes internos.
- Las pruebas se hacen con Chrome y WebKit de escritorio/emulado. **No se probó un iPhone físico ni una publicación real en GitHub Pages.** Se verificó la subruta de proyecto mediante un servidor local aislado.

### Comprobación manual recomendada en iPhone

- Publicar, abrir desde Safari e instalar siguiendo los pasos anteriores.
- Revisar teclado, selector de color/archivo, áreas seguras y modales con orientación vertical y horizontal.
- Guardar una prenda, un favorito y un uso; cerrar y volver a abrir desde el icono.
- Activar modo avión y comprobar guardarropa, generador, edición, favoritos, historial y estadísticas.
- Exportar un JSON, transferirlo a la computadora e importar combinando; comprobar los conflictos esperados.
- Publicar una actualización con otra versión de caché; aceptar el aviso y confirmar que los datos siguen presentes.

## Actualizaciones y mantenimiento

1. Hacé una copia de seguridad antes de cambios importantes.
2. Conservá los IDs del inventario y la numeración de los originales.
3. Al modificar archivos de la app, incrementá `VERSION` en `tools/build-sw.js` y actualizá la versión visible/package si corresponde. Ejecutá `npm.cmd run prepare:offline` para regenerar la lista y `sw.js` listo para publicar. También se puede mantener `sw.js` manualmente; no hace falta ejecutar una compilación para usar el proyecto.
4. Ejecutá las pruebas relevantes. Incluí cambios en nuevos módulos dentro de la lista de precarga.
5. Subí los archivos a la misma rama de GitHub. GitHub Pages volverá a publicar. En la app, guardá cambios y aceptá «Actualizar ahora».
6. Para cambios de estructura persistente, añadí migraciones incrementales y pruebas de restauración. No elimines la base ni aumentes la versión sin una migración definida.

`tools/build-initial-data.js` y `tools/build-engine-data.js` son fuentes reproducibles de las semillas originales: sobrescriben esos JSON si se ejecutan; no son pasos necesarios para arrancar ni deben usarse para administrar el guardarropa personal. `tools/build-icons.js` regenera los PNG desde el SVG local y usa Playwright solo como herramienta de desarrollo.

## Limitaciones conocidas

- Los datos pertenecen al navegador/origen; cambiar de dominio, puerto o navegador requiere exportar/importar. No hay sincronización automática.
- El navegador puede limpiar almacenamiento por falta de espacio, navegación privada o acciones del usuario. La instalación PWA no sustituye las copias de seguridad.
- La exportación mueve manualmente el guardarropa; no resuelve automáticamente ediciones concurrentes de un mismo registro en dos dispositivos. Al combinar gana el destino, como indica la interfaz.
- Las imágenes y colores son representaciones aproximadas. Cantidades iniciales no confirmadas permanecen desconocidas. Los usos anteriores al inicio del historial no se inventan.
- El motor evalúa el producto cartesiano completo; el guardarropa inicial es pequeño. Inventarios muy grandes pueden tardar más y requerir optimización o un worker en una versión futura.
- No se incluyen nube, reconocimiento de prendas, probador virtual, clima automático, calendario avanzado, tienda, autenticación ni backend.
