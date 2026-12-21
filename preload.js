'use strict';
/**
 * preload.js — X-IA TEXT CLEANER (Electron)
 * -------------------------------------------------------------------
 * Se ejecuta con acceso a Node.js ANTES de cargar index.html, pero con
 * contextIsolation activado: expone únicamente las funciones concretas
 * que la interfaz necesita (portapapeles, diálogos de archivo, config),
 * nunca acceso directo a fs/child_process/etc. desde la página.
 * -------------------------------------------------------------------
 */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('xiaApi', {
    isElectron: true,

    readClipboard: () => ipcRenderer.invoke('clipboard:read'),
    writeClipboard: (text) => ipcRenderer.invoke('clipboard:write', text),

    loadConfig: (fileName) => ipcRenderer.invoke('config:load', fileName),

    openTextFile: () => ipcRenderer.invoke('file:openText'),
    saveTextFile: (content, defaultName) => ipcRenderer.invoke('file:saveText', { content: content, defaultName: defaultName }),

    loadOptions: () => ipcRenderer.invoke('options:load'),
    saveOptions: (options) => ipcRenderer.invoke('options:save', options),

    getVersion: () => ipcRenderer.invoke('app:getVersion')
});
