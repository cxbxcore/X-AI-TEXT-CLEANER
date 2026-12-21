/**
 * codeBlockGuard.js
 * -----------------------------------------------------------------------
 * Sustituye temporalmente los bloques de código (```...``` y `codigo`)
 * por marcadores de posición para que el resto de pasos de limpieza
 * (espacios, comillas, guiones) no los toquen. Se restauran al final
 * con restore().
 * -----------------------------------------------------------------------
 */
(function (root) {
    'use strict';

    var FENCED_REGEX = /```[\s\S]*?```/g;
    var INLINE_REGEX = /`[^`\n]+`/g;
    var PLACEHOLDER_PREFIX = '\u0001CODEBLOCK';
    var PLACEHOLDER_SUFFIX = '\u0002';

    class CodeBlockGuard {
        constructor() {
            this._extracted = [];
        }

        /** Extrae los bloques de código y los sustituye por marcadores únicos. */
        protect(input) {
            this._extracted = [];
            var self = this;

            var result = input.replace(FENCED_REGEX, function (match) {
                self._extracted.push(match);
                return self._buildPlaceholder(self._extracted.length - 1);
            });

            result = result.replace(INLINE_REGEX, function (match) {
                self._extracted.push(match);
                return self._buildPlaceholder(self._extracted.length - 1);
            });

            return result;
        }

        /** Restaura los bloques de código originales en el texto procesado. */
        restore(processedText) {
            if (this._extracted.length === 0) return processedText;
            var result = processedText;
            for (var i = 0; i < this._extracted.length; i++) {
                result = result.split(this._buildPlaceholder(i)).join(this._extracted[i]);
            }
            return result;
        }

        _buildPlaceholder(index) {
            return PLACEHOLDER_PREFIX + index + PLACEHOLDER_SUFFIX;
        }
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = CodeBlockGuard;
    } else {
        root.XIA = root.XIA || {};
        root.XIA.Cleaning = root.XIA.Cleaning || {};
        root.XIA.Cleaning.CodeBlockGuard = CodeBlockGuard;
    }
})(typeof window === 'undefined' ? global : window);
