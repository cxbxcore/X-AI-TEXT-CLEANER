/**
 * dashReplacer.js
 * -----------------------------------------------------------------------
 * Sustituye los guiones largos Unicode "—" (em dash) y, opcionalmente,
 * los guiones medianos "–" (en dash) usados como incisos o como marca de
 * diálogo. No toca guiones normales "-" en palabras, fechas o comandos.
 * -----------------------------------------------------------------------
 */
(function (root) {
    'use strict';

    var CodeBlockGuard = (typeof module !== 'undefined' && module.exports)
        ? require('./codeBlockGuard.js')
        : root.XIA.Cleaning.CodeBlockGuard;

    var EM_DASH = '\u2014';
    var EN_DASH = '\u2013';

    var EM_DASH_PAIR = /\s?\u2014([^\u2014\n]+?)\u2014\s?/g;
    var EN_DASH_PAIR = /\s?\u2013([^\u2013\n]+?)\u2013\s?/g;
    var EM_DASH_DIALOGUE = /^(\s*)\u2014(\s?)/gm;
    var EN_DASH_DIALOGUE = /^(\s*)\u2013(\s?)/gm;

    function replacementFor(mode) {
        switch (mode) {
            case 'parentheses': return ', ';
            case 'commas': return ', ';
            case 'normalDash': return '-';
            case 'removeOnly': return '';
            default: return '-';
        }
    }

    function replacePairedIncisos(text, regex, mode, addChanges) {
        return text.replace(regex, function (m, inner) {
            addChanges(1);
            var trimmed = inner.trim();
            switch (mode) {
                case 'parentheses': return ' (' + trimmed + ') ';
                case 'commas': return ', ' + trimmed + ', ';
                case 'normalDash': return ' -' + trimmed + '- ';
                case 'removeOnly': return ' ' + trimmed + ' ';
                default: return ' (' + trimmed + ') ';
            }
        });
    }

    function replaceLooseDash(text, dashChar, mode, addChanges) {
        if (text.indexOf(dashChar) < 0) return text;
        var count = text.split(dashChar).length - 1;
        addChanges(count);
        return text.split(dashChar).join(replacementFor(mode));
    }

    class DashReplacer {
        get name() { return 'Guiones largos'; }

        isEnabled(options) { return !!options.replaceDashes; }

        process(input, options) {
            var changes = 0;
            var addChanges = function (n) { changes += n; };
            if (!input) return { text: input || '', changes: 0 };

            var guard = new CodeBlockGuard();
            var text = options.keepCodeBlocks ? guard.protect(input) : input;
            var mode = options.dashMode || 'parentheses';

            text = replacePairedIncisos(text, EM_DASH_PAIR, mode, addChanges);
            if (options.includeEnDash) {
                text = replacePairedIncisos(text, EN_DASH_PAIR, mode, addChanges);
            }

            text = text.replace(EM_DASH_DIALOGUE, function (m, before, after) {
                addChanges(1);
                return before + '-' + after;
            });
            if (options.includeEnDash) {
                text = text.replace(EN_DASH_DIALOGUE, function (m, before, after) {
                    addChanges(1);
                    return before + '-' + after;
                });
            }

            text = replaceLooseDash(text, EM_DASH, mode, addChanges);
            if (options.includeEnDash) {
                text = replaceLooseDash(text, EN_DASH, mode, addChanges);
            }

            if (options.keepCodeBlocks) {
                text = guard.restore(text);
            }

            return { text: text, changes: changes };
        }
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = DashReplacer;
    } else {
        root.XIA = root.XIA || {};
        root.XIA.Cleaning = root.XIA.Cleaning || {};
        root.XIA.Cleaning.DashReplacer = DashReplacer;
    }
})(typeof window === 'undefined' ? global : window);
