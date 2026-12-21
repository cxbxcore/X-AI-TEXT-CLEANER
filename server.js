'use strict';
/**
 * server.js — X-IA TEXT CLEANER
 * -------------------------------------------------------------------
 * Servidor HTTP local mínimo, sin dependencias externas (solo módulos
 * incluidos en Node.js). Sirve los archivos estáticos de esta carpeta
 * (index.html, css/, js/, config/, assets/) en http://127.0.0.1:PUERTO.
 *
 * Solo escucha en 127.0.0.1 (localhost): no es accesible desde otros
 * equipos de la red. No hay telemetría, no se registra el contenido de
 * las peticiones, y no se realiza ninguna llamada a servicios externos.
 *
 * Se ejecuta mediante START.cmd, pero también puede lanzarse
 * manualmente con:
 *     node server.js
 * -------------------------------------------------------------------
 */

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = __dirname;
const PREFERRED_PORT = 8934;
const MAX_PORT_ATTEMPTS = 15;
const HOST = '127.0.0.1';

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.ico': 'image/x-icon',
    '.txt': 'text/plain; charset=utf-8'
};

function safeJoin(root, requestPath) {
    // Evita salir de la carpeta del proyecto (path traversal) con "..".
    const decoded = decodeURIComponent(requestPath.split('?')[0]);
    const normalized = path.normalize(decoded).replace(/^(\.\.[/\\])+/, '');
    return path.join(root, normalized);
}

function serveFile(res, filePath) {
    fs.readFile(filePath, function (err, data) {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('404 - Archivo no encontrado');
            return;
        }
        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        res.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'no-cache' });
        res.end(data);
    });
}

function requestHandler(req, res) {
    let urlPath = req.url === '/' ? '/index.html' : req.url;
    let filePath = safeJoin(ROOT_DIR, urlPath);

    fs.stat(filePath, function (err, stats) {
        if (!err && stats.isDirectory()) {
            filePath = path.join(filePath, 'index.html');
        }
        serveFile(res, filePath);
    });
}

function startServer(port, attemptsLeft) {
    const server = http.createServer(requestHandler);

    server.on('error', function (err) {
        if (err.code === 'EADDRINUSE' && attemptsLeft > 0) {
            startServer(port + 1, attemptsLeft - 1);
        } else {
            console.error('No se pudo iniciar el servidor local: ' + err.message);
            process.exitCode = 1;
        }
    });

    server.listen(port, HOST, function () {
        const url = 'http://' + HOST + ':' + port + '/';
        console.log('============================================================');
        console.log('  X-IA TEXT CLEANER - servidor local iniciado');
        console.log('============================================================');
        console.log('  ' + url);
        console.log('');
        console.log('  Esta ventana debe permanecer abierta mientras uses la app.');
        console.log('  Cierrala (o pulsa Ctrl+C) cuando termines para salir.');
        console.log('============================================================');

        // Escribe el puerto real usado en un archivo temporal para que
        // START.cmd sepa qué URL abrir en el navegador.
        try {
            fs.writeFileSync(path.join(ROOT_DIR, '.server-port'), String(port), 'utf-8');
        } catch (e) {
            // No es crítico si falla; START.cmd usará el puerto por defecto.
        }
    });
}

startServer(PREFERRED_PORT, MAX_PORT_ATTEMPTS);
