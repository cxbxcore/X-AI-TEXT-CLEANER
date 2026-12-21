/**
 * defaultOptions.js
 * -----------------------------------------------------------------------
 * Valores por defecto de las opciones de limpieza. Conservadores: las
 * funciones que pueden alterar el significado del texto (frases
 * innecesarias) están desactivadas por defecto.
 * -----------------------------------------------------------------------
 */
(function (root) {
    'use strict';

    function createDefaultOptions() {
        return {
            removeMarkdown: true,
            removeMarkdownNumberedLists: false,
            removeEmojis: true,
            removeInvisibleUnicode: true,
            removeEmptyLines: true,
            keepParagraphBreaks: true,
            normalizeSpaces: true,
            normalizeQuotes: true,
            replaceDashes: true,
            dashMode: 'parentheses', // 'parentheses' | 'commas' | 'normalDash' | 'removeOnly'
            includeEnDash: false,
            removeUnnecessaryPhrases: false,
            removeWatermarks: false,
            keepCodeBlocks: true
        };
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = createDefaultOptions;
    } else {
        root.XIA = root.XIA || {};
        root.XIA.Cleaning = root.XIA.Cleaning || {};
        root.XIA.Cleaning.createDefaultOptions = createDefaultOptions;
    }
})(typeof window === 'undefined' ? global : window);
