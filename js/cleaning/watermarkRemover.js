/**
 * watermarkRemover.js
 * -----------------------------------------------------------------------
 * Elimina marcas de agua (frases o líneas) definidas por el usuario en
 * config/watermarks.json. La coincidencia se hace por palabra completa
 * (modo "phrase") o por línea completa (modo "fullLine"), nunca en medio
 * de una palabra.
 * -----------------------------------------------------------------------
 */
(function (root) {
    'use strict';

    function escapeRegExp(str) {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    class WatermarkRemover {
        constructor(watermarks) {
            this._watermarks = watermarks || [];
        }

        get name() { return 'Marcas de agua'; }

        isEnabled(options) { return !!options.removeWatermarks; }

        process(input, options) {
            var changes = 0;
            if (!input || this._watermarks.length === 0) return { text: input || '', changes: 0 };

            var fullLineWatermarks = this._watermarks
                .filter(function (w) { return w.mode === 'fullLine' && w.text && w.text.trim(); })
                .map(function (w) { return w.text.trim(); });

            var lines = input.replace(/\r\n/g, '\n').split('\n');
            var keptLines = [];

            for (var i = 0; i < lines.length; i++) {
                var line = lines[i];
                var trimmedLine = line.trim();
                var matches = fullLineWatermarks.some(function (w) {
                    var lower = trimmedLine.toLowerCase();
                    var wLower = w.toLowerCase();
                    return lower === wLower || (trimmedLine.length > 0 && lower.indexOf(wLower) >= 0 && trimmedLine.length <= w.length + 20);
                });

                if (matches) {
                    changes++;
                    continue;
                }
                keptLines.push(line);
            }

            var text = keptLines.join('\n');

            var phraseWatermarks = this._watermarks
                .filter(function (w) { return w.mode === 'phrase' && w.text && w.text.trim(); })
                .map(function (w) { return w.text.trim(); });

            for (var j = 0; j < phraseWatermarks.length; j++) {
                var phrase = phraseWatermarks[j];
                var pattern = new RegExp('(?<![\\wÀ-ÿ])' + escapeRegExp(phrase) + '(?![\\wÀ-ÿ])', 'gi');
                text = text.replace(pattern, function () { changes++; return ''; });
            }

            return { text: text, changes: changes };
        }
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = WatermarkRemover;
    } else {
        root.XIA = root.XIA || {};
        root.XIA.Cleaning = root.XIA.Cleaning || {};
        root.XIA.Cleaning.WatermarkRemover = WatermarkRemover;
    }
})(typeof window === 'undefined' ? global : window);
