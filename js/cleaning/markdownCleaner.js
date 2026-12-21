/**
 * markdownCleaner.js
 * -----------------------------------------------------------------------
 * Elimina o convierte los elementos Markdown más habituales sin destruir
 * el contenido. Los bloques de código se extraen antes de aplicar el
 * resto de reglas (vía CodeBlockGuard) para no dañarlos, salvo que la
 * opción "conservar bloques de código" esté desactivada.
 * -----------------------------------------------------------------------
 */
(function (root) {
    'use strict';

    var CodeBlockGuard = (typeof module !== 'undefined' && module.exports)
        ? require('./codeBlockGuard.js')
        : root.XIA.Cleaning.CodeBlockGuard;

    var FENCED_CODE_BLOCK = /```[a-zA-Z0-9_-]*\r?\n([\s\S]*?)```/g;
    var HEADING = /^ {0,3}#{1,6}\s+(.*?)\s*#*\s*$/gm;
    var BOLD_ASTERISK = /\*\*(?!\s)([^*\n]+?)(?<!\s)\*\*/g;
    var BOLD_UNDERSCORE = /__(?!\s)([^_\n]+?)(?<!\s)__/g;
    var ITALIC_ASTERISK = /(?<![\w*])\*(?!\s)([^*\n]+?)(?<!\s)\*(?![\w*])/g;
    var ITALIC_UNDERSCORE = /(?<![\w_])_(?!\s)([^_\n]+?)(?<!\s)_(?![\w_])/g;
    var STRIKETHROUGH = /~~(?!\s)([^~\n]+?)(?<!\s)~~/g;
    var BULLET_LIST = /^\s*[-*+]\s+/gm;
    var NUMBERED_LIST = /^\s*\d+[.)]\s+/gm;
    var IMAGE_LINK = /!\[([^\]]*)\]\([^)]*\)/g;
    var INLINE_LINK = /\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
    var BLOCKQUOTE = /^ {0,3}>\s?/gm;
    var TABLE_SEPARATOR_ROW = /^\s*\|?[\s:|-]+\|[\s:|-]*$/gm;
    var TABLE_ROW = /^\s*\|(.+)\|\s*$/gm;
    var INLINE_CODE_SPAN = /`([^`\n]+)`/g;
    var HORIZONTAL_RULE = /^ {0,3}([-*_])\s*(?:\1\s*){2,}$/gm;

    class MarkdownCleaner {
        get name() { return 'Formato Markdown'; }

        isEnabled(options) { return !!options.removeMarkdown; }

        process(input, options) {
            var changes = 0;
            if (!input) return { text: input || '', changes: 0 };

            var text = input;
            var guard = null;

            if (options.keepCodeBlocks) {
                guard = new CodeBlockGuard();
                text = guard.protect(text);
            } else {
                text = text.replace(FENCED_CODE_BLOCK, function (match, inner) {
                    changes++;
                    return inner.replace(/[\r\n]+$/, '') + '\n';
                });
            }

            text = text.replace(IMAGE_LINK, function (m, alt) { changes++; return alt; });
            text = text.replace(INLINE_LINK, function (m, label) { changes++; return label; });

            text = text.replace(HORIZONTAL_RULE, function () { changes++; return ''; });

            text = text.replace(HEADING, function (m, content) { changes++; return content; });

            text = text.replace(BLOCKQUOTE, function () { changes++; return ''; });

            text = text.replace(BOLD_ASTERISK, function (m, inner) { changes++; return inner; });
            text = text.replace(BOLD_UNDERSCORE, function (m, inner) { changes++; return inner; });
            text = text.replace(STRIKETHROUGH, function (m, inner) { changes++; return inner; });
            text = text.replace(ITALIC_ASTERISK, function (m, inner) { changes++; return inner; });
            text = text.replace(ITALIC_UNDERSCORE, function (m, inner) { changes++; return inner; });

            text = text.replace(BULLET_LIST, function () { changes++; return ''; });

            if (options.removeMarkdownNumberedLists) {
                text = text.replace(NUMBERED_LIST, function () { changes++; return ''; });
            }

            text = text.replace(TABLE_SEPARATOR_ROW, function () { changes++; return ''; });
            text = text.replace(TABLE_ROW, function (m, inner) {
                changes++;
                var cells = inner.split('|').map(function (c) { return c.trim(); }).filter(function (c) { return c.length > 0; });
                return cells.join('  ');
            });

            if (!options.keepCodeBlocks) {
                text = text.replace(INLINE_CODE_SPAN, function (m, inner) { changes++; return inner; });
            }

            if (guard) {
                text = guard.restore(text);
            }

            return { text: text, changes: changes };
        }
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = MarkdownCleaner;
    } else {
        root.XIA = root.XIA || {};
        root.XIA.Cleaning = root.XIA.Cleaning || {};
        root.XIA.Cleaning.MarkdownCleaner = MarkdownCleaner;
    }
})(typeof window === 'undefined' ? global : window);
