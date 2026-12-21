/**
 * lineCleaner.js
 * -----------------------------------------------------------------------
 * Gestiona las líneas vacías del texto:
 * - Si removeEmptyLines está activo y keepParagraphBreaks también, se
 *   conserva como máximo una línea vacía entre párrafos.
 * - Si removeEmptyLines está activo y keepParagraphBreaks no, se eliminan
 *   todas las líneas vacías (el texto queda en bloques continuos).
 * - Si removeEmptyLines está desactivado, solo se evita que queden tres
 *   o más saltos de línea consecutivos.
 * En todos los casos se recortan espacios/tabulaciones de cada línea.
 * -----------------------------------------------------------------------
 */
(function (root) {
    'use strict';

    var NORMALIZE_NEWLINES = /\r\n?/g;
    var THREE_OR_MORE_NEWLINES = /\n{3,}/g;

    class LineCleaner {
        get name() { return 'Líneas vacías y párrafos'; }

        // Este paso siempre se ejecuta: el recorte de líneas y el control
        // de saltos excesivos son un mínimo higiénico.
        isEnabled() { return true; }

        process(input, options) {
            var changes = 0;
            if (!input) return { text: input || '', changes: 0 };

            var text = input.replace(NORMALIZE_NEWLINES, function (m) {
                if (m !== '\n') changes++;
                return '\n';
            });

            var lines = text.split('\n');
            var trimmedLines = lines.map(function (line) {
                var trimmed = line.replace(/^[ \t]+|[ \t]+$/g, '');
                if (trimmed.length !== line.length) changes++;
                return trimmed;
            });

            if (!options.removeEmptyLines) {
                var joined = trimmedLines.join('\n');
                var collapsed = joined.replace(THREE_OR_MORE_NEWLINES, function () { changes++; return '\n\n'; });
                return { text: collapsed, changes: changes };
            }

            var resultLines = [];
            var previousWasEmpty = false;
            var isFirstLine = true;

            for (var i = 0; i < trimmedLines.length; i++) {
                var line = trimmedLines[i];
                var isEmpty = line.length === 0;

                if (isEmpty) {
                    if (!options.keepParagraphBreaks) {
                        changes++;
                        continue;
                    }
                    if (previousWasEmpty || isFirstLine) {
                        changes++;
                        continue;
                    }
                    previousWasEmpty = true;
                    resultLines.push('');
                    continue;
                }

                resultLines.push(line);
                previousWasEmpty = false;
                isFirstLine = false;
            }

            var finalText = resultLines.join('\n').replace(/\n+$/, '');
            return { text: finalText, changes: changes };
        }
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = LineCleaner;
    } else {
        root.XIA = root.XIA || {};
        root.XIA.Cleaning = root.XIA.Cleaning || {};
        root.XIA.Cleaning.LineCleaner = LineCleaner;
    }
})(typeof window === 'undefined' ? global : window);
