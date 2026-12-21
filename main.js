'use strict';
/**
 * main.js — X-IA TEXT CLEANER (Electron, proceso principal)
 * -------------------------------------------------------------------
 * Crea la ventana nativa de la aplicación y atiende, vía IPC, las
 * operaciones que necesitan acceso al sistema: portapapeles, diálogos
 * de abrir/guardar archivo, lectura de config/*.json y persistencia de
 * las opciones de limpieza y la geometría de la ventana.
 *
 * Privacidad: no hay ninguna llamada de red en este archivo. Todo el
 * contenido de texto permanece en memoria o se escribe únicamente
 * cuando el propio usuario pulsa "Guardar" en el diálogo nativo.
 * -------------------------------------------------------------------
 */
const { app, BrowserWindow, ipcMain, clipboard, dialog, Menu } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

let mainWindow = null;

const userDataDir = app.getPath('userData');
const windowStateFile = path.join(userDataDir, 'window-state.json');
const optionsFile = path.join(userDataDir, 'options.json');

// ---------------------------------------------------------------
// Geometría de la ventana (posición, tamaño, maximizado)
// ---------------------------------------------------------------

function loadWindowState() {
    try {
        const raw = fs.readFileSync(windowStateFile, 'utf-8');
        return JSON.parse(raw);
    } catch (e) {
        return { width: 1100, height: 700 };
    }
}

function saveWindowState() {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    try {
        const bounds = mainWindow.isMaximized() ? mainWindow.getNormalBounds() : mainWindow.getBounds();
        const state = {
            width: bounds.width,
            height: bounds.height,
            x: bounds.x,
            y: bounds.y,
            isMaximized: mainWindow.isMaximized()
        };
        fs.mkdirSync(userDataDir, { recursive: true });
        fs.writeFileSync(windowStateFile, JSON.stringify(state, null, 2), 'utf-8');
    } catch (e) {
        // No crítico: si falla, simplemente no se recuerda la geometría.
    }
}

// ---------------------------------------------------------------
// Ventana principal
// ---------------------------------------------------------------

function createWindow() {
    const state = loadWindowState();

    mainWindow = new BrowserWindow({
        width: state.width || 1100,
        height: state.height || 700,
        x: state.x,
        y: state.y,
        minWidth: 640,
        minHeight: 420,
        backgroundColor: '#08090a',
        icon: path.join(__dirname, 'assets', 'app.ico'),
        autoHideMenuBar: true,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
            spellcheck: false
        }
    });

    // La aplicación tiene su propio menú dibujado en HTML (estilo Bloc de
    // notas); se quita el menú nativo de Electron para no duplicarlo.
    Menu.setApplicationMenu(null);

    if (state.isMaximized) {
        mainWindow.maximize();
    }

    mainWindow.loadFile(path.join(__dirname, 'index.html'));

    mainWindow.on('close', saveWindowState);
    mainWindow.on('closed', function () {
        mainWindow = null;
    });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});

// ---------------------------------------------------------------
// IPC: puente seguro entre la interfaz (preload.js) y el sistema
// ---------------------------------------------------------------

ipcMain.handle('clipboard:read', function () {
    try {
        return { ok: true, text: clipboard.readText() };
    } catch (e) {
        return { ok: false, error: String(e) };
    }
});

ipcMain.handle('clipboard:write', function (event, text) {
    try {
        clipboard.writeText(text || '');
        return { ok: true };
    } catch (e) {
        return { ok: false, error: String(e) };
    }
});

ipcMain.handle('config:load', function (event, fileName) {
    try {
        // Solo se permite leer dentro de la carpeta "config" de la app,
        // usando únicamente el nombre de archivo (sin rutas ni "..").
        const safeName = path.basename(String(fileName || ''));
        const filePath = path.join(__dirname, 'config', safeName);
        const raw = fs.readFileSync(filePath, 'utf-8');
        return { ok: true, data: JSON.parse(raw) };
    } catch (e) {
        return { ok: false, error: String(e) };
    }
});

ipcMain.handle('file:openText', async function () {
    const result = await dialog.showOpenDialog(mainWindow, {
        title: 'Abrir archivo de texto',
        filters: [
            { name: 'Archivos de texto', extensions: ['txt'] },
            { name: 'Todos los archivos', extensions: ['*'] }
        ],
        properties: ['openFile']
    });

    if (result.canceled || result.filePaths.length === 0) {
        return { ok: false, canceled: true };
    }

    try {
        const content = fs.readFileSync(result.filePaths[0], 'utf-8');
        return { ok: true, content: content };
    } catch (e) {
        return { ok: false, error: String(e) };
    }
});

ipcMain.handle('file:saveText', async function (event, payload) {
    const content = (payload && payload.content) || '';
    const defaultName = (payload && payload.defaultName) || 'texto_limpio.txt';

    const result = await dialog.showSaveDialog(mainWindow, {
        title: 'Guardar resultado',
        defaultPath: defaultName,
        filters: [
            { name: 'Texto', extensions: ['txt'] },
            { name: 'Markdown', extensions: ['md'] },
            { name: 'Todos los archivos', extensions: ['*'] }
        ]
    });

    if (result.canceled || !result.filePath) {
        return { ok: false, canceled: true };
    }

    try {
        fs.writeFileSync(result.filePath, content, 'utf-8');
        return { ok: true, filePath: result.filePath };
    } catch (e) {
        return { ok: false, error: String(e) };
    }
});

ipcMain.handle('options:load', function () {
    try {
        const raw = fs.readFileSync(optionsFile, 'utf-8');
        return { ok: true, data: JSON.parse(raw) };
    } catch (e) {
        return { ok: false };
    }
});

ipcMain.handle('options:save', function (event, options) {
    try {
        fs.mkdirSync(userDataDir, { recursive: true });
        fs.writeFileSync(optionsFile, JSON.stringify(options, null, 2), 'utf-8');
        return { ok: true };
    } catch (e) {
        return { ok: false, error: String(e) };
    }
});

ipcMain.handle('app:getVersion', function () {
    return app.getVersion();
});
