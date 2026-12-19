# El Libro de Guardia en App Store y Google Play

Esta rama (`app-capacitor`) prepara la app para iPhone y Android con **Capacitor 8**: el mismo HTML, CSS y JavaScript del sitio, empaquetado como app nativa. El sitio de GitHub Pages no cambia salvo dos cosas: `js/main.js` no registra el service worker dentro de la app, y aparece `privacidad.html`.

## Qué hay en esta rama

| Archivo | Para qué |
| --- | --- |
| `capacitor.config.json` | Nombre de la app y su identificador: `com.ellibrodeguardia.app` (después de publicar no se puede cambiar) |
| `tools/build-app.mjs` | Arma `www/`, la carpeta que va dentro de la app. Saca Google Analytics de la copia: la app no manda datos a terceros |
| `assets/` | Ícono (1024 px) y pantalla de inicio para generar todos los tamaños |
| `privacidad.html` | Borrador de política de privacidad. Las dos tiendas piden su dirección |
| `tests/app/` | Test que confirma que la app no lleva Google Analytics |

Se eligió Capacitor 8 y no el 9 porque el 9 pide Xcode 27 y Node 24; el 8 funciona con Xcode 26, que es lo mínimo que hoy acepta Apple para subir apps.

## Antes de empezar: tu Mac

1. Menú Apple → **Acerca de esta Mac**. Tiene que decir macOS Sequoia 15.6 o más nuevo. Si es más viejo, Xcode 26 no se instala y hay que actualizar macOS primero.
2. Tener 40 GB libres más o menos: Xcode y Android Studio ocupan mucho.

## Paso a paso en la Mac (gratis, sin cuentas)

1. **Xcode.** Abrí el App Store de la Mac, buscá Xcode e instalalo. Abrilo una vez y aceptá lo que pida (componentes y simulador de iOS).
2. **Herramientas de línea de comandos.** En la Terminal: `xcode-select --install`.
3. **Node 22 o más nuevo.** Bajalo de nodejs.org (versión LTS). Comprobá con `node --version`.
4. **Android Studio.** Bajalo de developer.android.com/studio, instalalo y en el asistente inicial dejá las opciones estándar (instala el SDK de Android).
5. **Bajar esta rama.**
   ```
   git clone https://github.com/lautarodifonzofasta/ellibrodeguardia.git
   cd ellibrodeguardia
   git checkout app-capacitor
   ```
6. **Instalar Capacitor** (solo dentro de esta carpeta): `npm install`
7. **Armar la carpeta de la app:** `npm run app:www`
8. **Crear los proyectos nativos** (una sola vez):
   ```
   npx cap add ios
   npx cap add android
   ```
9. **Íconos y pantalla de inicio:** `npx capacitor-assets generate --iconBackgroundColor '#1a1a1a' --splashBackgroundColor '#1a1a1a'`
10. **Probar en iPhone:** `npm run app:ios`. Se abre Xcode: arriba elegí un iPhone del simulador y apretá ▶︎.
11. **Probar en Android:** `npm run app:android`. Se abre Android Studio: elegí un emulador y apretá ▶︎.
12. **Probar sin señal:** en el simulador o emulador, poné modo avión y abrí Anafilaxia, el buscador, una calculadora y el asistente de RCP.
13. **Guardar los proyectos nativos:** `git add ios android` y hacé commit en esta rama.

Cada vez que cambies contenido: `npm run app:sync` y volvé a armar desde Xcode o Android Studio.

## Después, con cuentas (se paga)

1. **Google Play Console**, USD 25 una vez. Conviene abrirla primero: las cuentas personales nuevas tienen que hacer una prueba cerrada con 12 testers durante 14 días seguidos antes de publicar.
2. **Apple Developer Program**, USD 99 por año. Si Apple pide que una app de salud la publique una entidad legal, la cuenta tiene que ser de la organización.

## Pendientes antes de enviar a las tiendas

- Completar y publicar `privacidad.html` (fecha y correo de contacto).
- Reemplazar `assets/icon-only.png` por un ícono original de 1024 px: el actual es el de 512 px agrandado y se ve algo borroso.
- Capturas de pantalla, descripción y categoría Medicina en cada tienda.
- Declaración de apps de salud en Google Play y etiqueta de privacidad en Apple (sin recolección de datos en la app).
