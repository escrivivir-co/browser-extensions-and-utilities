# Filtro Menéame Queue

Extension Manifest V3 compatible con Chrome y Opera para ocultar noticias en https://www.meneame.net/queue sin necesidad de login.

Opcionalmente tambien puede aplicar esos mismos filtros en la portada y en las paginas de busqueda.

## Que filtra

- autores exactos
- fuentes exactas
- palabras o frases contenidas en el titulo
- palabras o frases contenidas en la descripcion

Las comparaciones son insensibles a mayusculas, acentos y espacios repetidos.

## Como instalarla localmente

1. Abre la pagina de extensiones del navegador.
2. Activa el modo desarrollador.
3. Usa "Cargar descomprimida" o "Load unpacked".
4. Selecciona esta carpeta completa.

## Como usarla

1. Haz clic en el icono de la extension.
2. Usa el interruptor para activar o desactivar el filtrado.
3. Pulsa "Editar listas" para abrir las opciones.
4. Si quieres, activa tambien los checkbox para portada y busqueda.
5. Escribe una entrada por linea y guarda.
6. Abre o recarga https://www.meneame.net/queue.

## Notas tecnicas

- Los elementos de Menéame se detectan sobre bloques `.news-summary`.
- El filtrado se reaplica si la pagina inserta noticias nuevas en el DOM.
- Los datos se guardan en `chrome.storage.local`, asi que no dependen de una cuenta ni de sincronizacion externa.

![](./banner.png)