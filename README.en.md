# X-IA TEXT CLEANER

**English** · [Español](README.md)

![Logo](assets/favicon-32.png)

A local, offline tool for cleaning text copied from AI-generated answers. All processing happens on your computer: it sends no text to any server, uses no external AI models, and includes no telemetry or advertising.

Available as a desktop app (Electron, Windows) and as a local Node.js server.

## Download and installation

Windows installer (NSIS, x64): [XIA-TEXT-CLEANER-Setup-1.0.0.exe](https://github.com/cxbxcore/X-AI-TEXT-CLEANER/releases/download/v1.0.0/XIA-TEXT-CLEANER-Setup-1.0.0.exe)

More versions on the [releases page](https://github.com/cxbxcore/X-AI-TEXT-CLEANER/releases).

### From source

Requires [Node.js](https://nodejs.org/).

```bash
git clone https://github.com/cxbxcore/X-AI-TEXT-CLEANER.git
cd X-AI-TEXT-CLEANER
npm install
npm start
```

`npm start` opens the desktop app (Electron). To use it in the browser with the local server:

```bash
npm run serve
```

Then open the local address shown in the console. To build the Windows installer:

```bash
npm run dist
```

## Usage

1. Paste the text copied from an AI answer into the input area (or import it from a `.txt` or `.md` file).
2. Choose the cleaning mode: **Normal** (full cleaning), **Gentle** (only removes invisible marks and emojis), or **Markdown only** (only removes Markdown formatting), and adjust the options if you want.
3. The cleaned text appears in the output area. Copy it with the **Copy** button or download it as a `.txt` file.

## Screenshots

![Initial window](screenshots/empty-state.png)

![Window with text](screenshots/with-text.png)

## Cleaning features

- Remove Markdown formatting (bold, italics, headings, links, lists, tables, quotes, code) and emojis.
- Remove invisible Unicode characters (zero-width spaces, BOM, direction marks, etc.).
- Remove empty lines, with an option to keep paragraph breaks.
- Collapse repeated spaces and fix spacing around punctuation.
- Normalize typographic and angle quotes to straight quotes.
- Replace em dashes (—) used as asides, with several configurable modes.
- Remove phrases and filler typical of AI-generated text (off by default).
- Remove user-defined watermarks.

## Privacy

Everything is processed on your computer. The app does not connect to the internet, sends your text to no server, and includes no telemetry.

## License

MIT. See the [LICENSE](LICENSE) file.

## Author

**CXB & Dark Lord Releases**

- Instagram: [cxb.core](https://instagram.com/cxb.core)
- SoundCloud: [cxbxcore](https://soundcloud.com/cxbxcore)
- Spotify: [CXB](https://open.spotify.com/artist/5gcwcJitEUrfcz32kiSyIp)
- Linktree: [cxbxcore](https://linktr.ee/cxbxcore)
- TikTok: [cxbxcore](https://tiktok.com/@cxbxcore)
- X: [Iamcxb](https://twitter.com/Iamcxb)
- YouTube: [CXB](https://www.youtube.com/channel/UCDb-eTr3iWKXv0ukQEW-Azg)
- Discord: [Discord server](https://discord.gg/AdPUXS4cKF)

Support the project: [PayPal](http://paypal.me/saul.dxsgn)
