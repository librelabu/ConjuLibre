# Localization roadmap

ConjuLibre currently uses English as the interface, translation and explanation language and European Spanish as the fixed study language. Other base/native languages are not yet implemented. The conjugation engine and review schedule are independent from the display language, which makes this a natural next feature.

## Separate language concerns

- **Study language**: Spanish (Spain). The Spanish infinitives, conjugated forms, pronouns and example sentences remain Spanish.
- **Interface language**: Navigation, settings, feedback, accessibility labels and explanatory text. A device locale may choose a sensible default; the user should be able to override it.
- **Learning language**: English definitions, grammar explanations and example translations can be replaced by French, German, Portuguese, Catalan, Italian or other languages. Bilingual search should use Spanish plus the selected learning language. Interface and learning languages can share one preference initially and be separated later if needed.
- **Pronunciation**: The Spanish answer voice remains es-ES.

## Source organization and remaining localization work

The ranked verb catalogue is in `web/data/verbs.js`; the curated pronominal entry keys are in `web/data/pronominal.js`. English definitions are in `web/locales/en/verb-glosses.js` and reference, tense and grammar content in `web/locales/en/reference.js`. The conjugation engine and application logic are in `web/js/`. This is a source refactor only: no locale switch or translated interface has been added.

**Keep review identifiers independent of translations.** Every built-in grammar topic and card has a permanent ID stored in `web/locales/en/reference.js`, equal to the ID used by earlier releases, so existing progress and backups keep working. Displayed text can be reworded or translated freely. Never change, reuse or remove a released ID; give new topics and examples new unique IDs. Map translations to these IDs. `tests/grammar-ids.cjs` checks every released ID, progress, topic selections and backup restore.

## Proposed implementation

1. Extract remaining English UI text from `web/index.html` and `web/js/` into a stable key-based default message catalog (e.g. `study.goal`, `study.known`, `tense.pret`). Use functions with named variables rather than concatenated sentences; source every accessibility label too.
2. Keep Spanish verb keys unchanged. Store glosses in per-language dictionaries keyed by infinitive, e.g. `tener → avoir`. The current English definitions are in `web/locales/en/verb-glosses.js` as `GLOSSES`; use `node tools/export-glosses.cjs` to create a template of all 2,000. Do not automatically prefix every language with English “to”; each translator controls infinitive display conventions.
3. Translate grammar reference content and tense descriptions alongside glossary entries. Do not translate Spanish example sentences; provide translated meanings. Keep tenses and grammar topic IDs stable.
4. Save the selected locale in settings and include it in backup export. Untranslated keys and glosses fall back to English; progress keys and ranking data never change. Add the bundled translations to the offline build; avoid runtime translation APIs and accounts.
5. Use `Intl` for dates, numbers and pluralization, `lang` attributes for both languages, and locale-appropriate direction and line breaking. Test long translated strings, screen readers and smaller phones.
6. Have fluent speakers review translations through pull requests, using contributions under GPL-3.0-only (or separately documented compatible data licenses).

Early candidate languages can be chosen by contributor interest, rather than promising unsupported locales.
