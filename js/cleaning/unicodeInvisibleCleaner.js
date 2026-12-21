/**
 * unicodeInvisibleCleaner.js
 * -----------------------------------------------------------------------
 * Elimina caracteres Unicode invisibles o problemáticos habituales en
 * textos copiados desde asistentes de IA (zero-width space, BOM, marcas
 * bidireccionales, caracteres de control, etc.) sin dañar letras
 * acentuadas, eñes, símbolos monetarios ni emojis legítimos.
 * -----------------------------------------------------------------------
 */
(function (root) {
    'use strict';

    // Caracteres concretos que siempre se eliminan por completo.
    var EXPLICIT_REMOVE = new Set([
        0x200B, // Zero Width Space
        0x200C, // Zero Width Non-Joiner
        0x200D, // Zero Width Joiner
        0x2060, // Word Joiner
        0xFEFF, // Byte Order Mark / Zero Width No-Break Space
        0x00AD, // Soft Hyphen
        0x180E, // Mongolian Vowel Separator
        0x2061, 0x2062, 0x2063, 0x2064, // Operadores matemáticos invisibles
        0x061C  // Arabic Letter Mark
    ]);

    // Espacios "no separables" que se normalizan a un espacio normal en
    // lugar de eliminarse por completo (para no pegar palabras).
    var CONVERT_TO_SPACE = new Set([
        0x00A0, 0x2007, 0x2008, 0x2009, 0x200A, 0x202F, 0x3000,
        0x2002, 0x2003, 0x2004, 0x2005, 0x2006
    ]);

    function isBidiControl(cp) {
        return cp === 0x200E || cp === 0x200F ||
            (cp >= 0x202A && cp <= 0x202E) ||
            (cp >= 0x2066 && cp <= 0x2069);
    }

    // Rangos de formato Unicode genérico (categoría "Cf") no cubiertos
    // arriba de forma explícita, salvo los selectores de variación de
    // emoji (FE0E/FE0F), que se conservan para no romper emojis.
    function isGenericFormatChar(cp) {
        if (cp === 0xFE0E || cp === 0xFE0F) return false;
        return (cp >= 0x0600 && cp <= 0x0605) ||
            (cp >= 0x08E2 && cp <= 0x08E2) ||
            (cp >= 0xFFF9 && cp <= 0xFFFB) ||
            (cp >= 0x110BD && cp <= 0x110BD) ||
            (cp >= 0x110CD && cp <= 0x110CD) ||
            (cp >= 0x13430 && cp <= 0x13438) ||
            (cp >= 0x1BCA0 && cp <= 0x1BCA3) ||
            (cp >= 0x1D173 && cp <= 0x1D17A) ||
            (cp === 0xE0001) ||
            (cp >= 0xE0020 && cp <= 0xE007F);
    }

    function isControlChar(cp) {
        if (cp === 0x0A || cp === 0x0D || cp === 0x09) return false; // \n \r \t se conservan aquí
        return (cp >= 0x00 && cp <= 0x1F) || cp === 0x7F || (cp >= 0x80 && cp <= 0x9F);
    }

    class UnicodeInvisibleCleaner {
        get name() { return 'Caracteres Unicode invisibles'; }

        isEnabled(options) { return !!options.removeInvisibleUnicode; }

        process(input, options) {
            var changes = 0;
            if (!input) return { text: input || '', changes: 0 };

            var out = [];
            var chars = Array.from(input); // itera por code point, respeta pares suplentes (emoji, etc.)

            for (var i = 0; i < chars.length; i++) {
                var ch = chars[i];
                var cp = ch.codePointAt(0);

                if (EXPLICIT_REMOVE.has(cp) || isBidiControl(cp)) {
                    changes++;
                    continue;
                }

                if (CONVERT_TO_SPACE.has(cp)) {
                    out.push(' ');
                    changes++;
                    continue;
                }

                if (isControlChar(cp)) {
                    changes++;
                    continue;
                }

                if (isGenericFormatChar(cp)) {
                    changes++;
                    continue;
                }

                out.push(ch);
            }

            return { text: out.join(''), changes: changes };
        }
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = UnicodeInvisibleCleaner;
    } else {
        root.XIA = root.XIA || {};
        root.XIA.Cleaning = root.XIA.Cleaning || {};
        root.XIA.Cleaning.UnicodeInvisibleCleaner = UnicodeInvisibleCleaner;
    }
})(typeof window === 'undefined' ? global : window);
