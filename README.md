# X-IA TEXT CLEANER

[English](README.en.md) · **Español**

![Logo](assets/favicon-32.png)

Herramienta local y sin conexión para limpiar texto copiado de respuestas generadas por inteligencias artificiales. Todo el procesamiento se hace en tu equipo: no envía texto a ningún servidor, no usa modelos de IA externos y no incluye telemetría ni publicidad.

Disponible como aplicación de escritorio (Electron, Windows) y como servidor local de Node.js.

## Descarga e instalación

Instalador Windows (NSIS, x64): [XIA-TEXT-CLEANER-Setup-1.0.0.exe](https://github.com/cxbxcore/X-AI-TEXT-CLEANER/releases/download/v1.0.0/XIA-TEXT-CLEANER-Setup-1.0.0.exe)

Más versiones en la [página de releases](https://github.com/cxbxcore/X-AI-TEXT-CLEANER/releases).

### Desde el código fuente

Requiere [Node.js](https://nodejs.org/).

```bash
git clone https://github.com/cxbxcore/X-AI-TEXT-CLEANER.git
cd X-AI-TEXT-CLEANER
npm install
npm start
```

`npm start` abre la aplicación de escritorio (Electron). Para usarla en el navegador con el servidor local:

```bash
npm run serve
```

Y abre la dirección local que muestra la consola. Para compilar el instalador de Windows:

```bash
npm run dist
```

## Uso

1. Pega el texto copiado de una respuesta de IA en el área de entrada (o impórtalo desde un archivo `.txt` o `.md`).
2. Elige el modo de limpieza: **Normal** (limpieza completa), **Suave** (solo quita marcas invisibles y emojis) o **Solo Markdown** (solo quita el formato Markdown), y ajusta las opciones si quieres.
3. El texto limpio aparece en el área de salida. Cópialo con el botón **Copiar** o descárgalo como archivo `.txt`.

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

## Privacidad

Todo se procesa en tu equipo. La aplicación no se conecta a internet, no envía tu texto a ningún servidor y no incluye telemetría.

## Licencia

MIT. Consulta el archivo [LICENSE](LICENSE).

## Autor

**CXB & Dark Lord Releases**

- Instagram: [cxb.core](https://instagram.com/cxb.core)
- SoundCloud: [cxbxcore](https://soundcloud.com/cxbxcore)
- Spotify: [CXB](https://open.spotify.com/artist/5gcwcJitEUrfcz32kiSyIp)
- Linktree: [cxbxcore](https://linktr.ee/cxbxcore)
- TikTok: [cxbxcore](https://tiktok.com/@cxbxcore)
- X: [Iamcxb](https://twitter.com/Iamcxb)
- YouTube: [CXB](https://www.youtube.com/channel/UCDb-eTr3iWKXv0ukQEW-Azg)
- Discord: [Servidor de Discord](https://discord.gg/AdPUXS4cKF)

Apoya el proyecto: [PayPal](http://paypal.me/saul.dxsgn)
