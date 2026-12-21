/**
 * pipeline.js
 * -----------------------------------------------------------------------
 * Orquesta la ejecución de todos los pasos de limpieza en un orden
 * pensado para minimizar interferencias entre reglas:
 *
 *  1. Unicode invisible      5. Sustitución de guiones largos
 *  2. Marcas de agua         6. Frases innecesarias
 *  3. Formato Markdown       7. Normalización de espacios
 *  4. Emojis                 8. Comillas
 *                            9. Líneas vacías / párrafos (siempre al final)
 * -----------------------------------------------------------------------
 */
(function (root) {
    'use strict';

    var isNode = typeof module !== 'undefined' && module.exports;

    var UnicodeInvisibleCleaner = isNode ? require('./unicodeInvisibleCleaner.js') : root.XIA.Cleaning.UnicodeInvisibleCleaner;
    var WatermarkRemover = isNode ? require('./watermarkRemover.js') : root.XIA.Cleaning.WatermarkRemover;
    var MarkdownCleaner = isNode ? require('./markdownCleaner.js') : root.XIA.Cleaning.MarkdownCleaner;
    var EmojiRemover = isNode ? require('./emojiRemover.js') : root.XIA.Cleaning.EmojiRemover;
    var QuoteNormalizer = isNode ? require('./quoteNormalizer.js') : root.XIA.Cleaning.QuoteNormalizer;
    var DashReplacer = isNode ? require('./dashReplacer.js') : root.XIA.Cleaning.DashReplacer;
    var PhraseRemover = isNode ? require('./phraseRemover.js') : root.XIA.Cleaning.PhraseRemover;
    var SpaceNormalizer = isNode ? require('./spaceNormalizer.js') : root.XIA.Cleaning.SpaceNormalizer;
    var LineCleaner = isNode ? require('./lineCleaner.js') : root.XIA.Cleaning.LineCleaner;

    class TextCleanerPipeline {
        constructor(phrases, watermarks) {
            this._steps = [
                new UnicodeInvisibleCleaner(),
                new WatermarkRemover(watermarks || []),
                new MarkdownCleaner(),
                new EmojiRemover(),
                new QuoteNormalizer(),
                new DashReplacer(),
                new PhraseRemover(phrases || []),
                new SpaceNormalizer(),
                new LineCleaner()
            ];
        }

        /**
         * @param {string} input
         * @param {object} options
         * @returns {{cleanedText: string, originalCharacterCount: number, finalCharacterCount: number, totalChanges: number, changesByStep: Object<string, number>}}
         */
        clean(input, options) {
            var original = input || '';

            if (original.length === 0) {
                return {
                    cleanedText: '',
                    originalCharacterCount: 0,
                    finalCharacterCount: 0,
                    totalChanges: 0,
                    changesByStep: {}
                };
            }

            var text = original;
            var totalChanges = 0;
            var changesByStep = {};

            for (var i = 0; i < this._steps.length; i++) {
                var step = this._steps[i];
                if (!step.isEnabled(options)) continue;

                var result = step.process(text, options);
                text = result.text;
                changesByStep[step.name] = (changesByStep[step.name] || 0) + result.changes;
                totalChanges += result.changes;
            }

            return {
                cleanedText: text,
                originalCharacterCount: Array.from(original).length,
                finalCharacterCount: Array.from(text).length,
                totalChanges: totalChanges,
                changesByStep: changesByStep
            };
        }
    }

    if (isNode) {
        module.exports = TextCleanerPipeline;
    } else {
        root.XIA = root.XIA || {};
        root.XIA.Cleaning = root.XIA.Cleaning || {};
        root.XIA.Cleaning.TextCleanerPipeline = TextCleanerPipeline;
    }
})(typeof window === 'undefined' ? global : window);
