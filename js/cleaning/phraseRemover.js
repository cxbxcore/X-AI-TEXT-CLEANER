/**
 * phraseRemover.js
 * -----------------------------------------------------------------------
 * Elimina muletillas y frases típicas de textos generados por IA, según
 * la lista cargada de config/phrases.json. DESACTIVADO por defecto,
 * porque puede alterar el estilo o el significado del texto.
 * -----------------------------------------------------------------------
 */
(function (root) {
    'use strict';

    function escapeRegExp(str) {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    class PhraseRemover {
        constructor(phrases) {
            this._phrases = phrases || [];
        }

        get name() { return 'Frases innecesarias'; }

        isEnabled(options) { return !!options.removeUnnecessaryPhrases; }

        process(input, options) {
            var changes = 0;
            if (!input || this._phrases.length === 0) return { text: input || '', changes: 0 };

            var text = input;

            for (var i = 0; i < this._phrases.length; i++) {
                var entry = this._phrases[i];
                if (!entry || !entry.phrase || !entry.phrase.trim()) continue;

                var pattern = new RegExp(
                    '(?<![\\wÀ-ÿ])' + escapeRegExp(entry.phrase.replace(/\s+$/, '')) + '(?![\\wÀ-ÿ])',
                    'gi'
                );
                var replacement = entry.replacement || '';

                text = text.replace(pattern, function () {
                    changes++;
                    return replacement;
                });
            }

            if (changes > 0) {
                // Limpieza mínima de restos: espacios y comas huérfanas
                // dejadas por la frase eliminada.
                text = text.replace(/[ \t]{2,}/g, ' ');
                text = text.replace(/,\s*,/g, ',');
                text = text.replace(/^[ \t]*,[ \t]*/gm, '');
                text = text.replace(/[ \t]+([,.;:!?])/g, '$1');
            }

            return { text: text, changes: changes };
        }
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = PhraseRemover;
    } else {
        root.XIA = root.XIA || {};
        root.XIA.Cleaning = root.XIA.Cleaning || {};
        root.XIA.Cleaning.PhraseRemover = PhraseRemover;
    }
})(typeof window === 'undefined' ? global : window);
