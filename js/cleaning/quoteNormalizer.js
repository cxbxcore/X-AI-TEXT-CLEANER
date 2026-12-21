/**
 * quoteNormalizer.js
 * -----------------------------------------------------------------------
 * Convierte comillas tipográficas ("" ''), comillas angulares (« »)
 * y secuencias <<texto>> (cuando se usan como comillas) en comillas
 * rectas. No toca operadores matemáticos ni código fuente.
 * -----------------------------------------------------------------------
 */
(function (root) {
    'use strict';

    var CodeBlockGuard = (typeof module !== 'undefined' && module.exports)
        ? require('./codeBlockGuard.js')
        : root.XIA.Cleaning.CodeBlockGuard;

    var CURLY_DOUBLE = /[\u201C\u201D\u201E\u201F]/g;
    var CURLY_SINGLE = /[\u2018\u2019\u201A\u201B]/g;
    var ANGLE_QUOTE = /[\u00AB\u00BB]/g;
    var DOUBLE_ANGLE_BRACKET_QUOTE = /<<([^<>\n]{1,300})>>/g;

    class QuoteNormalizer {
        get name() { return 'Normalización de comillas'; }

        isEnabled(options) { return !!options.normalizeQuotes; }

        process(input, options) {
            var changes = 0;
            if (!input) return { text: input || '', changes: 0 };

            var guard = new CodeBlockGuard();
            var text = options.keepCodeBlocks ? guard.protect(input) : input;

            text = text.replace(CURLY_DOUBLE, function () { changes++; return '"'; });
            text = text.replace(CURLY_SINGLE, function () { changes++; return "'"; });
            text = text.replace(ANGLE_QUOTE, function () { changes++; return '"'; });
            text = text.replace(DOUBLE_ANGLE_BRACKET_QUOTE, function (m, inner) {
                changes++;
                return '"' + inner + '"';
            });

            if (options.keepCodeBlocks) {
                text = guard.restore(text);
            }

            return { text: text, changes: changes };
        }
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = QuoteNormalizer;
    } else {
        root.XIA = root.XIA || {};
        root.XIA.Cleaning = root.XIA.Cleaning || {};
        root.XIA.Cleaning.QuoteNormalizer = QuoteNormalizer;
    }
})(typeof window === 'undefined' ? global : window);
