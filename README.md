# Moodle Scraper Chrome Extension

Extension de Chrome (Manifest V3) para extraer preguntas y respuestas seleccionadas de un examen de Moodle paginado.

## Archivos
- manifest.json
- popup.html
- popup.js
- background.js
- content.js

## Instalacion en Chrome
1. Abre chrome://extensions.
2. Activa Developer mode.
3. Pulsa Load unpacked.
4. Selecciona la carpeta del repositorio descargado.

## Uso
1. Abre una pagina del examen con parametro ?page=.
2. Abre el popup de la extension.
3. Pulsa Iniciar Scraping.
4. Cuando termine, pulsa Descargar JSON.

## Notas
- El script actual esta configurado para navegar de page=0 a page=134.
- Los datos se guardan en chrome.storage.local.
