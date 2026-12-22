# Página de presentación

`presentacion/` es una página estática, sin paso de compilación: `index.html`, `pagina.css`, `pagina.js` (el scroll, el buscador, los módulos que se abren y la CURB-65) y `libro.js` (el libro de la portada, en WebGL2).

## Lo que se actualiza solo

La página lee de la app, en el momento: las tres cifras (`content/home.html`), el buscador (`js/search-engine.js`, `content/meta.json` y `content/motivos.json`) y el texto de los módulos que se abren (`content/modules/`). Lo que está escrito en el HTML es lo que se ve antes de que cargue. `tests/presentacion.test.mjs` avisa cuando quedó viejo.

## Cuando entran módulos nuevos

1. Correr `npm test`. Si falla `presentacion.test.mjs`, cambiar en `index.html` las cifras que marca (el 98 aparece en las cifras y en la última hoja, junto con el 99).
2. Para que tengan su página en el libro y su señalador:
   - `node tools/dev-server.mjs` y, aparte, `node tools/reel-el-libro/capturas.mjs pantallas id,id` para fotografiar las pantallas.
   - Sumar los títulos en `tools/reel-el-libro/letras.py` y correrlo para tener `textos.json`.
   - `python3 tools/presentacion/paginas.py --pantallas pantallas --textos textos.json --salida presentacion/libro`.
   - Sumar los `<li><button …>` en la lista `#senaladores` de `index.html`, en el mismo orden.

## Si hay que volver a dibujar las fotos

Usan el motor de `tools/reel-el-libro` (ver su `LEEME.md` para compilarlo).

- `hornear.py`: el escritorio de noche (tres fondos por tamaño, en luz lineal), el teléfono de RCP, la mañana del cierre, la imagen para compartir (`tarjeta.jpg`) y la frase escrita a mano. `--solo noche,rcp,manana,tarjeta,mano` hace una parte. Si cambia la cámara, copiar la matriz `M` de `libro/libro.json` en el script de `index.html` y las matrices de `libro/fotos.json` en el SVG del cierre y en `pagina.js`.
- `portada.mjs`: la foto que se ve antes de que cargue el libro. Correrlo después de `hornear.py`.
- `rcp.mjs`: filma el Asistente de RCP de verdad. Es el segundo ciclo, desde 1:53 hasta que pide evaluar el ritmo; el primer control no espera dos minutos.

## Para tener en cuenta

- Sin WebGL2, sin JavaScript o con «reducir movimiento» la página se ve igual, quieta.
- El teléfono se atiende solo cuando alguien baja sin tocarlo; después hojea cuatro páginas y se detiene.
- Lo que se escribe en el buscador no sale del teléfono: a Analytics va solo que se usó. Puede traer el nombre de un paciente. Hay un test que lo cuida.
- Urticaria e Isquemia mesentérica están fotografiadas desde las pestañas para abajo: el recuadro rojo de cada una tiene una frase más tajante que la guía. Cuando se corrijan en `content/modules/`, sacarles la foto como al resto.
- Los cuatro módulos que se abren muestran sus fuentes. Anafilaxia va primero porque Lautaro lo considera el fuerte de la app; tiene una corrección pendiente en Tratamiento, y cuando se corrija en `content/modules/` se ve sola en la página.
- `<html data-app="../">` dice dónde está la app, por si la página se muda de carpeta.
