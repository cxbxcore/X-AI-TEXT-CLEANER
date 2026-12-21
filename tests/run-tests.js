'use strict';
/**
 * run-tests.js
 * -----------------------------------------------------------------------
 * Pruebas automáticas de las funciones de limpieza. Ejecutar con:
 *   node tests/run-tests.js
 * No requiere ninguna dependencia externa (usa 'node:test' y 'assert',
 * incluidos en Node.js 18+).
 * -----------------------------------------------------------------------
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const MarkdownCleaner = require(path.join('..', 'js', 'cleaning', 'markdownCleaner.js'));
const UnicodeInvisibleCleaner = require(path.join('..', 'js', 'cleaning', 'unicodeInvisibleCleaner.js'));
const EmojiRemover = require(path.join('..', 'js', 'cleaning', 'emojiRemover.js'));
const QuoteNormalizer = require(path.join('..', 'js', 'cleaning', 'quoteNormalizer.js'));
const DashReplacer = require(path.join('..', 'js', 'cleaning', 'dashReplacer.js'));
const SpaceNormalizer = require(path.join('..', 'js', 'cleaning', 'spaceNormalizer.js'));
const LineCleaner = require(path.join('..', 'js', 'cleaning', 'lineCleaner.js'));
const PhraseRemover = require(path.join('..', 'js', 'cleaning', 'phraseRemover.js'));
const WatermarkRemover = require(path.join('..', 'js', 'cleaning', 'watermarkRemover.js'));
const TextCleanerPipeline = require(path.join('..', 'js', 'cleaning', 'pipeline.js'));
const createDefaultOptions = require(path.join('..', 'js', 'cleaning', 'defaultOptions.js'));

// -------------------------------------------------------------------
// MarkdownCleaner
// -------------------------------------------------------------------
test('MarkdownCleaner: elimina negrita, cursiva, tachado, encabezados', () => {
    const cleaner = new MarkdownCleaner();
    const options = createDefaultOptions();

    const cases = [
        ['**negrita**', 'negrita'],
        ['__negrita__', 'negrita'],
        ['*cursiva*', 'cursiva'],
        ['_cursiva_', 'cursiva'],
        ['~~tachado~~', 'tachado'],
        ['# Título', 'Título'],
        ['## Subtítulo', 'Subtítulo']
    ];

    for (const [input, expected] of cases) {
        const result = cleaner.process(input, options);
        assert.equal(result.text.trim(), expected, `Fallo con input: ${input}`);
        assert.ok(result.changes > 0);
    }
});

test('MarkdownCleaner: convierte enlaces e imágenes', () => {
    const cleaner = new MarkdownCleaner();
    const options = createDefaultOptions();

    const link = cleaner.process('[texto](https://ejemplo.com)', options);
    assert.equal(link.text, 'texto');
    assert.equal(link.changes, 1);

    const image = cleaner.process('![alt](imagen.jpg)', options);
    assert.equal(image.text, 'alt');
    assert.equal(image.changes, 1);
});

test('MarkdownCleaner: elimina marcadores de listas con guion/asterisco', () => {
    const cleaner = new MarkdownCleaner();
    const options = createDefaultOptions();
    const input = '- primero\n- segundo\n* tercero';
    const result = cleaner.process(input, options);
    assert.ok(!result.text.includes('- '));
    assert.ok(!result.text.includes('* '));
    assert.equal(result.changes, 3);
});

test('MarkdownCleaner: conserva listas numeradas por defecto, las quita si se activa la opción', () => {
    const cleaner = new MarkdownCleaner();
    const options = createDefaultOptions();
    const input = '1. primero\n2. segundo';

    const kept = cleaner.process(input, options);
    assert.ok(kept.text.includes('1. primero'));

    options.removeMarkdownNumberedLists = true;
    const removed = cleaner.process(input, options);
    assert.ok(!removed.text.includes('1.'));
    assert.equal(removed.changes, 2);
});

test('MarkdownCleaner: no rompe expresiones matemáticas con asterisco', () => {
    const cleaner = new MarkdownCleaner();
    const options = createDefaultOptions();
    const input = 'El resultado de 3 * 4 = 12.';
    const result = cleaner.process(input, options);
    assert.equal(result.text, input);
    assert.equal(result.changes, 0);
});

test('MarkdownCleaner: conserva el contenido de bloques de código', () => {
    const cleaner = new MarkdownCleaner();
    const options = createDefaultOptions();
    options.keepCodeBlocks = true;
    const input = 'Texto normal.\n```csharp\nvar x = **no_markdown**;\n```\nMás texto.';
    const result = cleaner.process(input, options);
    assert.ok(result.text.includes('var x = **no_markdown**;'));
});

test('MarkdownCleaner: convierte tablas conservando el texto de las celdas', () => {
    const cleaner = new MarkdownCleaner();
    const options = createDefaultOptions();
    const input = '| Nombre | Edad |\n| --- | --- |\n| Ana | 30 |';
    const result = cleaner.process(input, options);
    assert.ok(result.text.includes('Ana'));
    assert.ok(result.text.includes('30'));
    assert.ok(!result.text.includes('---'));
});

// -------------------------------------------------------------------
// UnicodeInvisibleCleaner
// -------------------------------------------------------------------
test('UnicodeInvisibleCleaner: elimina zero-width space y BOM', () => {
    const cleaner = new UnicodeInvisibleCleaner();
    const options = createDefaultOptions();

    const zw = cleaner.process('Hola\u200Bmundo', options);
    assert.equal(zw.text, 'Holamundo');
    assert.equal(zw.changes, 1);

    const bom = cleaner.process('\uFEFFTexto de prueba', options);
    assert.equal(bom.text, 'Texto de prueba');
    assert.equal(bom.changes, 1);
});

test('UnicodeInvisibleCleaner: convierte espacio duro a espacio normal', () => {
    const cleaner = new UnicodeInvisibleCleaner();
    const options = createDefaultOptions();
    const result = cleaner.process('Precio:\u00A0100€', options);
    assert.equal(result.text, 'Precio: 100€');
    assert.equal(result.changes, 1);
});

test('UnicodeInvisibleCleaner: conserva acentos, eñes y símbolos de moneda', () => {
    const cleaner = new UnicodeInvisibleCleaner();
    const options = createDefaultOptions();
    const input = 'Ñoño, corazón, café, jalapeño, año, pingüino. Cuesta 10€ o $12.';
    const result = cleaner.process(input, options);
    assert.equal(result.text, input);
    assert.equal(result.changes, 0);
});

test('UnicodeInvisibleCleaner: conserva emojis', () => {
    const cleaner = new UnicodeInvisibleCleaner();
    const options = createDefaultOptions();
    const input = 'Hola 🙂 mundo 🚀';
    const result = cleaner.process(input, options);
    assert.equal(result.text, input);
    assert.equal(result.changes, 0);
});

// -------------------------------------------------------------------
// EmojiRemover
// -------------------------------------------------------------------
test('EmojiRemover: elimina emojis simples', () => {
    const remover = new EmojiRemover();
    const options = createDefaultOptions();
    const result = remover.process('Hola 🙂 mundo 🚀!', options);
    assert.ok(!result.text.includes('🙂'));
    assert.ok(!result.text.includes('🚀'));
    assert.equal(result.changes, 2);
});

test('EmojiRemover: no elimina símbolos de moneda ni letras acentuadas', () => {
    const remover = new EmojiRemover();
    const options = createDefaultOptions();
    const input = 'Cuesta 10€, café en Bogotá.';
    const result = remover.process(input, options);
    assert.equal(result.text, input);
    assert.equal(result.changes, 0);
});

// -------------------------------------------------------------------
// QuoteNormalizer
// -------------------------------------------------------------------
test('QuoteNormalizer: convierte comillas tipográficas dobles y simples', () => {
    const normalizer = new QuoteNormalizer();
    const options = createDefaultOptions();

    const doubleQ = normalizer.process('\u201Ctexto\u201D', options);
    assert.equal(doubleQ.text, '"texto"');
    assert.equal(doubleQ.changes, 2);

    const singleQ = normalizer.process('\u2018texto\u2019', options);
    assert.equal(singleQ.text, "'texto'");
    assert.equal(singleQ.changes, 2);
});

test('QuoteNormalizer: convierte comillas angulares y <<texto>>', () => {
    const normalizer = new QuoteNormalizer();
    const options = createDefaultOptions();

    const angle = normalizer.process('\u00ABtexto\u00BB', options);
    assert.equal(angle.text, '"texto"');

    const doubleAngle = normalizer.process('<<texto entre comillas>>', options);
    assert.equal(doubleAngle.text, '"texto entre comillas"');
});

test('QuoteNormalizer: no toca comillas angulares dentro de bloques de código', () => {
    const normalizer = new QuoteNormalizer();
    const options = createDefaultOptions();
    options.keepCodeBlocks = true;
    const input = 'Texto \u201Cnormal\u201D.\n```\nif (a<<b>>c) { }\n```';
    const result = normalizer.process(input, options);
    assert.ok(result.text.includes('a<<b>>c'));
    assert.ok(result.text.includes('"normal"'));
});

// -------------------------------------------------------------------
// DashReplacer
// -------------------------------------------------------------------
test('DashReplacer: sustituye inciso por paréntesis (modo por defecto)', () => {
    const replacer = new DashReplacer();
    const options = createDefaultOptions();
    options.dashMode = 'parentheses';
    const input = 'El resultado \u2014como veremos después\u2014 es importante.';
    const result = replacer.process(input, options);
    assert.ok(result.text.includes('(como veremos después)'));
    assert.ok(!result.text.includes('\u2014'));
});

test('DashReplacer: sustituye inciso por comas cuando se configura', () => {
    const replacer = new DashReplacer();
    const options = createDefaultOptions();
    options.dashMode = 'commas';
    const input = 'La respuesta \u2014sin embargo\u2014 fue correcta.';
    const result = replacer.process(input, options);
    assert.ok(result.text.includes(', sin embargo,'));
});

test('DashReplacer: no toca guiones normales en fechas o palabras compuestas', () => {
    const replacer = new DashReplacer();
    const options = createDefaultOptions();
    const input = 'Reunión el 21-06-2024 sobre check-in y guion-normal.';
    const result = replacer.process(input, options);
    assert.equal(result.text, input);
    assert.equal(result.changes, 0);
});

test('DashReplacer: modo "solo eliminar" no añade paréntesis ni comas', () => {
    const replacer = new DashReplacer();
    const options = createDefaultOptions();
    options.dashMode = 'removeOnly';
    const input = 'El plan \u2014ya aprobado\u2014 comienza mañana.';
    const result = replacer.process(input, options);
    assert.ok(!result.text.includes('\u2014'));
    assert.ok(!result.text.includes('('));
});

// -------------------------------------------------------------------
// SpaceNormalizer
// -------------------------------------------------------------------
test('SpaceNormalizer: colapsa espacios repetidos', () => {
    const normalizer = new SpaceNormalizer();
    const options = createDefaultOptions();
    const result = normalizer.process('Hola    mundo   cruel', options);
    assert.equal(result.text, 'Hola mundo cruel');
});

test('SpaceNormalizer: corrige espacios junto a puntuación', () => {
    const normalizer = new SpaceNormalizer();
    const options = createDefaultOptions();
    const result = normalizer.process('Hola,mundo;prueba:final', options);
    assert.equal(result.text, 'Hola, mundo; prueba: final');
});

test('SpaceNormalizer: no modifica espacios dentro de URLs', () => {
    const normalizer = new SpaceNormalizer();
    const options = createDefaultOptions();
    const input = 'Visita https://ejemplo.com/pagina?query=algo%20texto ahora.';
    const result = normalizer.process(input, options);
    assert.ok(result.text.includes('https://ejemplo.com/pagina?query=algo%20texto'));
});

// -------------------------------------------------------------------
// LineCleaner
// -------------------------------------------------------------------
test('LineCleaner: colapsa 3+ saltos de línea cuando no se eliminan líneas vacías', () => {
    const cleaner = new LineCleaner();
    const options = createDefaultOptions();
    options.removeEmptyLines = false;
    const result = cleaner.process('línea uno\n\n\n\nlínea dos', options);
    assert.equal(result.text, 'línea uno\n\nlínea dos');
});

test('LineCleaner: conserva una sola línea en blanco entre párrafos', () => {
    const cleaner = new LineCleaner();
    const options = createDefaultOptions();
    options.removeEmptyLines = true;
    options.keepParagraphBreaks = true;
    const result = cleaner.process('Párrafo uno.\n\n\n\nPárrafo dos.', options);
    assert.equal(result.text, 'Párrafo uno.\n\nPárrafo dos.');
});

test('LineCleaner: une en bloques cuando no se mantienen saltos de párrafo', () => {
    const cleaner = new LineCleaner();
    const options = createDefaultOptions();
    options.removeEmptyLines = true;
    options.keepParagraphBreaks = false;
    const result = cleaner.process('Párrafo uno.\n\nPárrafo dos.', options);
    assert.equal(result.text, 'Párrafo uno.\nPárrafo dos.');
});

// -------------------------------------------------------------------
// PhraseRemover
// -------------------------------------------------------------------
test('PhraseRemover: desactivado por defecto', () => {
    const remover = new PhraseRemover([{ phrase: 'Cabe destacar que', replacement: null }]);
    const options = createDefaultOptions();
    assert.equal(remover.isEnabled(options), false);
});

test('PhraseRemover: elimina frase configurada cuando se activa', () => {
    const remover = new PhraseRemover([{ phrase: 'Cabe destacar que', replacement: null }]);
    const options = createDefaultOptions();
    options.removeUnnecessaryPhrases = true;
    const result = remover.process('Cabe destacar que el proyecto avanza bien.', options);
    assert.ok(!result.text.includes('Cabe destacar que'));
    assert.ok(result.changes > 0);
});

test('PhraseRemover: no elimina la frase si aparece como parte de otra palabra', () => {
    const remover = new PhraseRemover([{ phrase: 'En definitiva,', replacement: null }]);
    const options = createDefaultOptions();
    options.removeUnnecessaryPhrases = true;
    const input = 'Definitivamente esto es distinto.';
    const result = remover.process(input, options);
    assert.equal(result.text, input);
    assert.equal(result.changes, 0);
});

// -------------------------------------------------------------------
// WatermarkRemover
// -------------------------------------------------------------------
test('WatermarkRemover: elimina línea completa marcada como fullLine', () => {
    const remover = new WatermarkRemover([{ text: 'Generado con IA', mode: 'fullLine' }]);
    const options = createDefaultOptions();
    options.removeWatermarks = true;
    const result = remover.process('Texto real.\nGenerado con IA\nMás texto real.', options);
    assert.ok(!result.text.includes('Generado con IA'));
    assert.ok(result.text.includes('Texto real.'));
    assert.ok(result.text.includes('Más texto real.'));
});

test('WatermarkRemover: elimina frase por palabra completa', () => {
    const remover = new WatermarkRemover([{ text: 'ChatGPT', mode: 'phrase' }]);
    const options = createDefaultOptions();
    options.removeWatermarks = true;
    const result = remover.process('Respuesta generada por ChatGPT para el usuario.', options);
    assert.ok(!result.text.includes('ChatGPT'));
});

// -------------------------------------------------------------------
// TextCleanerPipeline (integración)
// -------------------------------------------------------------------
test('Pipeline: entrada vacía no produce error', () => {
    const pipeline = new TextCleanerPipeline([], []);
    const result = pipeline.clean('', createDefaultOptions());
    assert.equal(result.cleanedText, '');
    assert.equal(result.totalChanges, 0);
});

test('Pipeline: entrada null no lanza excepción', () => {
    const pipeline = new TextCleanerPipeline([], []);
    const result = pipeline.clean(null, createDefaultOptions());
    assert.equal(result.cleanedText, '');
});

test('Pipeline: limpia un texto típico generado por IA con opciones por defecto', () => {
    const pipeline = new TextCleanerPipeline(
        [{ phrase: 'Cabe destacar que', replacement: null }],
        [{ text: 'Generado con IA', mode: 'fullLine' }]
    );
    const options = createDefaultOptions();

    const input =
        '# Introducción\n\n' +
        'Este es un **texto de ejemplo** generado por una IA.\u200B\n\n\n' +
        '- Punto uno\n' +
        '- Punto dos\n\n' +
        'El resultado \u2014como veremos\u2014 es importante.\n\n' +
        'Visita [este enlace](https://ejemplo.com) para más información.';

    const result = pipeline.clean(input, options);

    assert.ok(!result.cleanedText.includes('#'));
    assert.ok(!result.cleanedText.includes('**'));
    assert.ok(!result.cleanedText.includes('\u200B'));
    assert.ok(!result.cleanedText.includes('\u2014'));
    assert.ok(!result.cleanedText.includes('- Punto'));
    assert.ok(result.cleanedText.includes('este enlace'));
    assert.ok(!result.cleanedText.includes('(https://ejemplo.com)'));
    assert.ok(result.totalChanges > 0);
});

test('Pipeline: elimina marca de agua cuando la opción está activada', () => {
    const pipeline = new TextCleanerPipeline([], [{ text: 'Generado con IA', mode: 'fullLine' }]);
    const options = createDefaultOptions();
    options.removeWatermarks = true;
    const input = 'Contenido válido.\nGenerado con IA\nMás contenido válido.';
    const result = pipeline.clean(input, options);
    assert.ok(!result.cleanedText.includes('Generado con IA'));
    assert.ok(result.cleanedText.includes('Contenido válido.'));
});

test('Pipeline: conserva frases innecesarias por defecto', () => {
    const pipeline = new TextCleanerPipeline([{ phrase: 'Cabe destacar que', replacement: null }], []);
    const options = createDefaultOptions();
    const input = 'Cabe destacar que el resultado fue positivo.';
    const result = pipeline.clean(input, options);
    assert.ok(result.cleanedText.includes('Cabe destacar que'));
});

test('Pipeline: no produce triples saltos de línea', () => {
    const pipeline = new TextCleanerPipeline([], []);
    const options = createDefaultOptions();
    options.removeEmptyLines = false;
    const input = 'Uno\n\n\n\n\nDos';
    const result = pipeline.clean(input, options);
    assert.ok(!result.cleanedText.includes('\n\n\n'));
});
