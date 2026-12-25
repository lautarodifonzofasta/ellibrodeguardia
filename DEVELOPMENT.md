# Desarrollo

Guía paso a paso para editar el contenido de la app, aunque no tengas experiencia programando. Para la descripción de la app en sí, ver [README.md](./README.md).

Si en algún paso te trabás, no hay drama: guardá tu pregunta y pedile una mano a quien te ayudó a armar esto. Nada de lo que hagas acá rompe la app para siempre — todo se puede deshacer.

---

## 1. Preparar tu compu (una sola vez)

Necesitás dos cosas instaladas. Si ya las tenés, saltá al paso 2.

### a) Un editor de texto para código: Visual Studio Code

Es gratis. Descargalo de [code.visualstudio.com](https://code.visualstudio.com/) e instalalo como cualquier programa (Siguiente → Siguiente → Instalar).

No uses Word ni el Bloc de notas de Windows para editar estos archivos — VS Code entiende el formato de los archivos (HTML, JSON) y te avisa con subrayado rojo si algo quedó mal escrito, antes de que sea un problema.

### b) Node.js (para poder "previsualizar" la app en tu compu)

Descargalo de [nodejs.org](https://nodejs.org/) — elegí la versión que dice **"LTS"** (es la recomendada, no la más nueva). Instalalo igual que cualquier programa.

Para confirmar que quedó instalado: abrí VS Code, andá al menú **Terminal → New Terminal** (se abre un panel abajo con fondo oscuro), escribí `node --version` y apretá Enter. Si te devuelve algo como `v20.17.0`, quedó listo.

---

## 2. Abrir el proyecto

1. Abrí VS Code.
2. Menú **File → Open Folder...** (o **Archivo → Abrir Carpeta...**) y elegí la carpeta `ellibrodeguardia` (la que tiene adentro `index.html`, `content`, `css`, etc.).
3. A la izquierda vas a ver el árbol de archivos del proyecto.

---

## 3. Ver tus cambios mientras trabajás

Cada vez que quieras ver cómo queda la app con lo que estás editando:

1. En VS Code: **Terminal → New Terminal**.
2. Escribí exactamente esto y apretá Enter:
   ```
   node tools/dev-server.mjs
   ```
3. Va a aparecer una línea como `Dev server: http://localhost:8080/`. Dejá esa terminal abierta (no la cierres) y no toques nada ahí.
4. Abrí tu navegador (Chrome, Edge, lo que uses) y andá a **http://localhost:8080** — ahí vas a ver la app corriendo con tus cambios.

Cada vez que edites un archivo y lo guardes (Ctrl+S), volvé al navegador y **recargá la página** (F5) para ver el cambio. La app no se actualiza sola.

Cuando termines por el día: volvé a la terminal y apretá Ctrl+C para apagar el servidor (o simplemente cerrá VS Code).

> ¿Por qué hace falta este paso y no alcanza con abrir `index.html` haciendo doble clic? Porque la app carga cada módulo como un archivo separado a pedido, y los navegadores no dejan hacer eso si abrís el archivo directo desde el disco (por seguridad). El servidor local resuelve eso — no instala nada raro, ni te conecta a internet, ni sube nada a ningún lado.

---

## 4. Editar un módulo clínico que ya existe

Ejemplo: vamos a editar el módulo de **Cólico renal**.

1. En el panel de archivos de VS Code, abrí la carpeta `content` → `modules` → hacé clic en `colico-renal.html`.
2. Vas a ver el texto del módulo mezclado con algunas etiquetas entre `< >` (esas etiquetas son las que le dan el formato — cajas de color, títulos, etc.).
3. Buscá con Ctrl+F el texto que querés cambiar (por ejemplo una dosis o una frase) y editalo directamente, sin tocar las partes entre `< >`.
4. Guardá con Ctrl+S.
5. Recargá `http://localhost:8080` en el navegador, navegá al módulo y confirmá que quedó como querías.

**Regla de oro:** si tenés que borrar texto, borrá solo palabras/frases, nunca un `<algo>` o `</algo>` completo (esas marcas siempre vienen de a pares — una que abre y otra que cierra). Si por error borrás una, VS Code suele subrayar en rojo la zona afectada.

**¿Cómo sé qué módulo es cuál?** El nombre del archivo es el mismo que aparece en la barra de direcciones cuando navegás a ese módulo en la app (por ejemplo, `#colico-renal`). También podés fijarte en `content/meta.json` (ver paso 5) para ver el título en español de cada uno.

---

## 5. Agregar un módulo clínico nuevo

Hacen falta dos pasos — si olvidás alguno, el módulo no va a aparecer en el menú o no se va a poder buscar.

### a) Crear el archivo de contenido

En `content/modules/`, creá un archivo nuevo con un nombre corto sin espacios ni tildes (ej: `crisis-asmatica.html`). Un punto de partida simple para copiar y pegar:

```html
<div class="cl cl-b"><div class="cl-ico">ℹ️</div><div class="cl-body"><span class="cl-title">Título breve</span>Una frase de introducción.</div></div>
<div class="card"><div class="card-body">
  <div class="sec-hd"><div class="sec-hd-lbl">Sección</div><div class="sec-hd-line"></div></div>
  <p>Acá va el contenido de esta sección.</p>
  <ul class="bullets">
    <li>Primer punto</li>
    <li>Segundo punto</li>
  </ul>
</div></div>
```

Reemplazá los textos de ejemplo por el contenido real. Si querés reproducir cajas de alerta roja/amarilla o pasos numerados como en otros módulos, lo más fácil es abrir un módulo parecido (por ejemplo `colico-renal.html`) y copiar el bloque que necesites.

No escribas el título del módulo dentro del archivo: el encabezado grande (categoría, nombre y subtítulo) lo arma la app sola con los datos de `content/meta.json` (paso b).

### b) Registrarlo en `content/meta.json`

Abrí `content/meta.json`. Es una lista de entradas, una por módulo. Buscá una categoría parecida a la tuya (por ejemplo `"🫁 Respiratorio"`) y agregá una entrada nueva junto a las de esa categoría, copiando el formato exacto:

```json
"crisis-asmatica": {
  "title": "Crisis asmática",
  "category": "🫁 Respiratorio",
  "icon": "🌬️",
  "sub": "Texto corto opcional debajo del título",
  "keywords": ["broncoespasmo", "sibilancias", "silbidos en el pecho", "salbutamol"]
},
```

Puntos importantes de JSON (así se llama este formato) para no romperlo:
- El texto va siempre entre comillas dobles `"así"`.
- Cada línea, salvo la última del bloque, termina con una coma `,`.
- Los `{` y `}` tienen que quedar en pares — VS Code los resalta si hacés clic al lado de uno.
- `"sub"` y `"badge"` son opcionales — podés borrar esa línea entera si no la necesitás (pero no dejes una coma de más al final del bloque).
- `"keywords"` son las palabras con las que alguien buscaría el módulo además del título: siglas, sinónimos y cómo lo dice el paciente («falta de aire», «se desmayó»). No hace falta repetirlas sin tilde ni en plural: el buscador ya lo resuelve. `npm test` avisa si un módulo no tiene keywords.

Guardá, recargá el navegador, y el módulo nuevo debería aparecer en la categoría correspondiente del menú lateral, en el buscador de la portada y en la lupa (Ctrl/Cmd+K).

---

## 6. Editar una calculadora

Las calculadoras (`content/calculators/*.json`) también son JSON. Es seguro editar textos (el título, la explicación, las etiquetas de las opciones) — es más delicado tocar los números de puntaje, porque de eso depende el resultado que ve el médico. Si necesitás cambiar el puntaje o los umbrales de una calculadora, mejor pedile ayuda a alguien que pueda revisar los tests (`npm test` debe seguir devolviendo "pass" para todas).

---

## 7. Editar la referencia de fármacos

Está en `content/drugs/` — un archivo JSON por categoría (`cardio.json`, `neuro.json`, etc.). Cada fármaco es un bloque así:

```json
{
  "name": "Nombre del fármaco (Marca)",
  "indication": "Para qué se usa",
  "dose": "Dosis y vía",
  "caution": "Qué tener en cuenta"
}
```

Para editar una dosis o agregar un fármaco nuevo, copiá el formato de uno existente en el mismo archivo y cambiá los textos, respetando las comas entre bloques.

---

## 8. Editar los motivos de consulta del buscador

Cuando alguien escribe un síntoma en la portada («mareo», «dolor de pecho»), el buscador muestra el módulo que corresponde y, debajo, la línea **No te olvides** con los diagnósticos a descartar. Eso sale de `content/motivos.json`, un bloque por motivo de consulta:

```json
{
  "title": "Mareo / vértigo",
  "aliases": ["mareo", "vértigo", "todo da vueltas", "inestabilidad", "mareado"],
  "opens": ["vertigo", "sincope"],
  "dontMiss": [
    { "label": "ACV de fosa posterior", "module": "vertigo" },
    { "label": "Arritmia", "module": "arritmias" },
    { "label": "Hipoglucemia", "module": "hipoglucemia" },
    { "label": "Hemorragia digestiva", "module": "hemorragia-digestiva" },
    { "label": "Intoxicación por CO", "module": "intoxicaciones" }
  ]
}
```

- `"aliases"`: cómo se escribe ese motivo en la guardia.
- `"opens"`: los módulos que muestra, en orden; el primero lleva la línea «No te olvides».
- `"dontMiss"`: los diagnósticos, en orden de importancia. **Se ven los 4 primeros**; el resto queda en reserva. `"module"` es el módulo al que lleva cada uno, o `null` si todavía no tiene módulo (se ve como texto sin enlace).

`npm test` revisa que cada módulo que nombres exista.

---

## 9. Guardar tus cambios para siempre (GitHub)

Todo lo anterior edita los archivos en tu compu — todavía no quedó guardado en GitHub (que es donde vive la versión "oficial" que después se publica). Para eso, lo más simple para alguien sin experiencia en la terminal es **GitHub Desktop**:

1. Descargalo de [desktop.github.com](https://desktop.github.com/) e instalalo.
2. Abrilo e iniciá sesión con tu cuenta de GitHub.
3. **File → Add Local Repository** y elegí la carpeta `ellibrodeguardia`.
4. Antes del commit, en la terminal de VS Code corré `node tools/generate-sw.mjs`. Actualiza `sw.js` para que quienes ya tienen la app instalada reciban tu cambio; si te lo olvidás, `npm test` te avisa.
5. Vas a ver la lista de archivos que cambiaste. Escribí una frase corta describiendo qué hiciste (por ejemplo: "Corregí dosis de furosemida") y hacé clic en **Commit to modernize-buildless** (o la rama en la que estés).
6. Hacé clic en **Push origin** (arriba a la derecha) para subir el cambio a GitHub.

Si en algún momento la app deja de andar bien después de un cambio, en GitHub Desktop podés hacer clic derecho sobre ese cambio en el historial y elegir **Revert** para deshacerlo — nada se pierde para siempre.

---

## 10. Si algo se rompe

- La página se ve en blanco o no navega: abrí las herramientas de desarrollador del navegador (F12), pestaña **Console**, y fijate si hay un mensaje en rojo. Casi siempre indica qué archivo tiene el problema.
- Un módulo o calculadora no carga: lo más común es un error de JSON (falta una coma, comillas, o `{`/`}` sin cerrar) — VS Code suele subrayarlo en rojo apenas lo abrís.
- Agregaste un módulo nuevo pero no aparece en el menú ni en el buscador: revisá que lo hayas agregado también en `content/meta.json` (paso 5b).
- Publicaste un cambio pero la app instalada sigue mostrando lo viejo: corré `node tools/generate-sw.mjs`, guardá el archivo `sw.js` que genera y volvé a subirlo. Hace falta después de cualquier cambio, no solo al agregar archivos.
- Quien tiene la app abierta cuando publicás no ve que se recargue: la versión nueva entra cuando abre otro módulo. Así no se borra una calculadora a medio llenar ni se corta el asistente de RCP.

---

## Referencia técnica rápida

Estructura del proyecto, para quien ya tenga más experiencia:

- `index.html` — shell de la app (sidebar, barra superior, buscador)
- `css/` — estilos (tokens de tema, layout, componentes, responsive). `tokens.css` tiene los colores de los dos temas (oscuro y claro); la portada usa sus propios tokens `--hero-*` (fondo bordó). En el contenido usá siempre los tokens (`var(--red)`, `var(--text2)`…), nunca colores fijos, así se ve bien en los dos temas.
- `content/` — el contenido real: un archivo por módulo clínico (`content/modules/`), por calculadora (`content/calculators/`) y por categoría de fármacos (`content/drugs/`), más `meta.json` con título/categoría/ícono/keywords de cada uno y `motivos.json` con los motivos de consulta del buscador
- `js/` — router, buscador (`search-engine.js`, compartido por la portada, la lupa y el filtro lateral), motor de calculadoras y demás lógica. En el teléfono, `tablas.js` muestra renglón por renglón las tablas que no entran, con el nombre de cada columna. Si la primera columna no tiene título, la toma como una comparación: se desliza hacia el costado
- Pantalla del iPhone, con la app instalada: iOS pinta la franja del reloj con el color de `#franja` (`js/franja.js` explica por qué existe). Si agregás una pantalla con otro color de fondo, sumá su color en `css/layout.css` y llamá a `pintarFranja()` al mostrarla. Abajo, `--pie` deja libre la barra de inicio y `--foot-h` la línea de copyright, así nada tapa texto. No agregues `viewport-fit=cover`: en los teléfonos que ya la tienen instalada, la app quedaría detrás del reloj.
- Intro al abrir la app: el dibujo está en `index.html` (el libro es el logo calcado de la animación original), la animación en `js/splash.js` y los estilos en `css/splash.css`. Sale una vez por sesión, se saltea con un toque y no aparece si se entra por un enlace directo a un módulo.
- `manifest.json` / `sw.js` — instalación como app y funcionamiento offline
- `tools/` — scripts de desarrollo (servidor local, generación del service worker)

No hay build ni dependencias: lo que está en el repo es exactamente lo que sirve GitHub Pages.
