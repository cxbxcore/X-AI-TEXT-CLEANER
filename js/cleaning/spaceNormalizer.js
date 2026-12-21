/**
 * spaceNormalizer.js
 * -----------------------------------------------------------------------
 * Reduce espacios repetidos a uno solo, corrige espacios sobrantes antes
 * de la puntuación y asegura un único espacio después de coma, punto,
 * punto y coma o dos puntos. Respeta bloques de código y URLs.
 * -----------------------------------------------------------------------
 */
(function (root) {
    'use strict';

    var CodeBlockGuard = (typeof module !== 'undefined' && module.exports)
        ? require('./codeBlockGuard.js')
        : root.XIA.Cleaning.CodeBlockGuard;

    var URL_REGEX = /https?:\/\/\S+|www\.\S+/g;
    var REPEATED_SPACE = /[ \t]{2,}/g;
    var SPACE_BEFORE_PUNCTUATION = /[ \t]+([,;:.!?])/g;
    var MISSING_SPACE_AFTER_PUNCTUATION = /([,;:])(?=[^\s\d])/g;
    var TRAILING_SPACE = /[ \t]+$/gm;
    var LEADING_SPACE = /^[ \t]+/gm;

    var URL_PLACEHOLDER_PREFIX = '\u0003URL';
    var URL_PLACEHOLDER_SUFFIX = '\u0004';

    class UrlGuard {
        constructor() { this._urls = []; }
        protect(input) {
            this._urls = [];
            var self = this;
            return input.replace(URL_REGEX, function (m) {
                self._urls.push(m);
                return URL_PLACEHOLDER_PREFIX + (self._urls.length - 1) + URL_PLACEHOLDER_SUFFIX;
            });
        }
        restore(text) {
            var result = text;
            for (var i = 0; i < this._urls.length; i++) {
                result = result.split(URL_PLACEHOLDER_PREFIX + i + URL_PLACEHOLDER_SUFFIX).join(this._urls[i]);
            }
            return result;
        }
    }

    class SpaceNormalizer {
        get name() { return 'Normalización de espacios'; }

        isEnabled(options) { return !!options.normalizeSpaces; }

        process(input, options) {
            var changes = 0;
            if (!input) return { text: input || '', changes: 0 };

            var guard = new CodeBlockGuard();
            var text = options.keepCodeBlocks ? guard.protect(input) : input;

            var urlGuard = new UrlGuard();
            text = urlGuard.protect(text);

            text = text.replace(SPACE_BEFORE_PUNCTUATION, function (m, p) { changes++; return p; });
            text = text.replace(MISSING_SPACE_AFTER_PUNCTUATION, function (m, p) { changes++; return p + ' '; });
            text = text.replace(REPEATED_SPACE, function () { changes++; return ' '; });
            text = text.replace(LEADING_SPACE, function () { changes++; return ''; });
            text = text.replace(TRAILING_SPACE, function () { changes++; return ''; });

            text = urlGuard.restore(text);

            if (options.keepCodeBlocks) {
                text = guard.restore(text);
            }

            return { text: text, changes: changes };
        }
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = SpaceNormalizer;
    } else {
        root.XIA = root.XIA || {};
        root.XIA.Cleaning = root.XIA.Cleaning || {};
        root.XIA.Cleaning.SpaceNormalizer = SpaceNormalizer;
    }
})(typeof window === 'undefined' ? global : window);
