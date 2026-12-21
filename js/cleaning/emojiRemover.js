/**
 * emojiRemover.js
 * -----------------------------------------------------------------------
 * Elimina emojis (rangos Unicode de pictogramas, símbolos, transporte,
 * banderas, etc.) y emoticonos de texto clásicos ( :) :-( ;D ... ).
 * No afecta a símbolos monetarios, letras acentuadas ni signos de
 * puntuación normales.
 * -----------------------------------------------------------------------
 */
(function (root) {
    'use strict';

    var CLASSIC_EMOTICON_REGEX = /(^|\s)[:;=xX][\-o]?[)(DdPp/\\|3oO]/g;

    function isEmojiCodepoint(cp) {
        if (cp >= 0x1F300 && cp <= 0x1FAFF) return true; // Misc símbolos, emoticonos, transporte, suplemento
        if (cp >= 0x2600 && cp <= 0x27BF) return true;    // Símbolos diversos y dingbats
        if (cp >= 0x1F1E6 && cp <= 0x1F1FF) return true;  // Indicadores regionales (banderas)
        if (cp === 0x2764) return true;                    // Corazón ❤
        if (cp === 0x2B50) return true;                    // Estrella ⭐
        if (cp === 0x2B55) return true;                    // Círculo grande ⭕
        if (cp === 0x2194) return true;                    // Flecha doble usada como emoji ocasional
        if (cp === 0x231A || cp === 0x231B) return true;   // Reloj ⌚⌛
        if (cp >= 0x23E9 && cp <= 0x23FA) return true;     // Controles multimedia
        if ([0x25AA, 0x25AB, 0x25FB, 0x25FC, 0x25FD, 0x25FE].indexOf(cp) >= 0) return true;
        return false;
    }

    function isJoinerOrModifier(cp) {
        return cp === 0x200D || cp === 0xFE0F || cp === 0xFE0E || (cp >= 0x1F3FB && cp <= 0x1F3FF);
    }

    class EmojiRemover {
        get name() { return 'Emojis y emoticonos'; }

        isEnabled(options) { return !!options.removeEmojis; }

        process(input, options) {
            var changes = 0;
            if (!input) return { text: input || '', changes: 0 };

            var chars = Array.from(input);
            var out = [];
            var i = 0;

            while (i < chars.length) {
                var cp = chars[i].codePointAt(0);

                if (isEmojiCodepoint(cp)) {
                    changes++;
                    i++;
                    // Consumir selector de variación / modificador de tono de
                    // piel / ZWJ que pudiera seguir, para no dejar restos sueltos.
                    while (i < chars.length && isJoinerOrModifier(chars[i].codePointAt(0))) {
                        var wasZwj = chars[i].codePointAt(0) === 0x200D;
                        i++;
                        if (wasZwj && i < chars.length && isEmojiCodepoint(chars[i].codePointAt(0))) {
                            i++;
                        }
                    }
                    continue;
                }

                out.push(chars[i]);
                i++;
            }

            var result = out.join('');
            result = result.replace(CLASSIC_EMOTICON_REGEX, function (match, prefix) {
                changes++;
                return prefix;
            });

            return { text: result, changes: changes };
        }
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = EmojiRemover;
    } else {
        root.XIA = root.XIA || {};
        root.XIA.Cleaning = root.XIA.Cleaning || {};
        root.XIA.Cleaning.EmojiRemover = EmojiRemover;
    }
})(typeof window === 'undefined' ? global : window);
