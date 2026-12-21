# X-IA TEXT CLEANER

![Logo](assets/favicon-32.png)

Herramienta local y sin conexión para limpiar texto copiado de respuestas generadas por inteligencias artificiales. Todo el procesamiento se hace en tu equipo: no envía texto a ningún servidor, no usa modelos de IA externos y no incluye telemetría ni publicidad.

Disponible como aplicación de escritorio (Electron, Windows) y como servidor local de Node.js.

## Descarga

Instalador Windows (NSIS, x64): [XIA-TEXT-CLEANER-Setup-1.0.0.exe](https://github.com/cxbxcore/X-AI-TEXT-CLEANER/releases/download/v1.0.0/XIA-TEXT-CLEANER-Setup-1.0.0.exe)

Más versiones en la [página de releases](https://github.com/cxbxcore/X-AI-TEXT-CLEANER/releases).

## Autor

CXB

## Capturas

![Ventana inicial](screenshots/empty-state.png)

![Ventana con texto](screenshots/with-text.png)

## Funciones de limpieza

- Eliminar formato Markdown (negrita, cursiva, encabezados, enlaces, listas, tablas, citas, código) y emojis.
- Eliminar caracteres Unicode invisibles (espacios de ancho cero, BOM, marcas de dirección, etc.).
- Eliminar líneas vacías, con opción de mantener los saltos de párrafo.
- Reducir espacios repetidos y corregir espacios junto a signos de puntuación.
- Normalizar comillas tipográficas y angulares a comillas rectas.
- Sustituir guiones largos (—) usados como incisos, con varios modos configurables.
- Eliminar frases y muletillas típicas de textos generados por IA (desactivado por defecto).
- Eliminar marcas de agua definidas por el usuario.

Todas las opciones se activan o desactivan desde `Opciones → Configurar limpieza...`.

## Uso

### Aplicación de escritorio (Electron)

```bash
npm install
npm run electron
```

### Servidor local (navegador)

```bash
npm start
```

Abre la URL que se muestra en la consola (por defecto `http://127.0.0.1:8934/`).

### Crear instalador (Windows)

```bash
npm run dist
```

El instalador queda en `dist-installer/`.

## Configuración editable

- `config/phrases.json` — frases/muletillas de IA a eliminar.
- `config/watermarks.json` — marcas de agua a eliminar (modo `phrase` o `fullLine`).

Puedes editarlos con cualquier editor de texto; los cambios se aplican al recargar la aplicación.

## Pruebas

```bash
npm test
```

Usa `node:test` y `node:assert`, sin dependencias externas. 37 pruebas cubren los módulos de limpieza y el pipeline.

## Privacidad

No hay ninguna llamada de red en la aplicación. El texto permanece en memoria o se escribe únicamente cuando el propio usuario pulsa "Guardar" en el diálogo nativo. Las opciones se guardan localmente (perfil de usuario en Electron, `localStorage` en navegador).
