# Localization roadmap

ConjuLibre ships in English, German (beta), French (beta), Italian (beta) and Spanish (beta). The study language is European Spanish, Italian (beta) or French (beta), chosen in Settings. The app language and card language can be chosen separately in Settings.

## Separate language concerns

- **Study language**: Spanish (Spain), Italian or French. Most of this guide describes Spanish study. Text that differs for Italian or French study is in the `italian*.js` and `french*.js` files in `web/locales/<id>/` (interface and verb meanings, grammar, example sentences, vocabulary), and `web/js/study-language.js` puts it in place. The Spanish infinitives, conjugated forms, pronouns and example sentences remain Spanish.
- **Interface language**: Navigation, settings, feedback, accessibility labels and explanatory text. A device locale may choose a sensible default; the user should be able to override it.
- **Learning language**: English definitions, grammar explanations and example translations can be replaced by Portuguese, Catalan or other languages. Bilingual search should use Spanish plus the selected learning language. This is the *card language* in Settings; the interface language is the *app language*.
- **Pronunciation**: The answer voice is es-ES, it-IT or fr-FR, following the study language.

## Source organization

- `web/locales/en/messages.js`: interface text by key, plus `LOCALES`, the registry of languages. English is the fallback for anything missing.
- `web/locales/en/verb-glosses.js` and `reference.js`: English card content.
- `web/locales/<id>/examples.js` and `sentences.js`: translations of the example sentences on verb pages. `web/data/verb-examples.js` gives each verb a Spanish ending, `examples.js` translates the nouns and, where the verb's first meaning does not fit, the verb phrase, and `sentences.js` builds the sentence for each tense.
- `web/locales/en/vocabulary.js`: the included vocabulary decks with English meanings. `web/locales/<id>/vocabulary.js` translates the deck names, meanings and notes, keyed by deck ID and card number. Anything missing stays in English. `italian-vocabulary.js` in the same folders does this for the Italian decks, and `french-vocabulary.js` for the French ones.
- `web/js/i18n.js`: language choice, `tr()` for plain text, `trh()` for escaped HTML, and the layering of translated content over English.

New users follow the device language when it is available. Existing users keep English until they choose otherwise. Changes apply immediately.

**Keep review identifiers independent of translations.** Every built-in grammar topic and card has a permanent ID stored in `web/locales/en/reference.js`, equal to the ID used by earlier releases, so existing progress and backups keep working. Displayed text can be reworded or translated freely. Never change, reuse or remove a released ID; give new topics and examples new unique IDs. Map translations to these IDs. `tests/grammar-ids.cjs` checks every released ID, progress, topic selections and backup restore. Italian grammar follows the same rules in `italian-reference.js`, checked by `tests/italian-content.cjs`, and French grammar in `french-reference.js`, checked by `tests/french-content.cjs`.

## Adding a language

1. Create `web/locales/<id>/` with a script that sets `LOCALES.<id>`, and load it in `web/index.html` between `locales/en/messages.js` and `js/i18n.js`. Run `node scripts/update-web-cache.cjs`.
2. Provide `name` (in its own language), `tag` (such as `de-DE`), `infinitive` (how a verb meaning is written, such as `{meaning}`) and `messages`. Keep every `{placeholder}`. A message can be `{one, other}` where it depends on a count.
3. App-language content: `tenses`, `moods`, `groups`, `families`, `sections` and `tour`.
4. Card-language content: `glosses` and `pronominal` by infinitive, `notes`, `regularRules`, `regularExtra`, `familyNotes`, `cloze`, and `topics` keyed by section and permanent topic ID as `[title, rule, note, [example meanings]]`. Never translate the Spanish examples.
5. `patterns` replaces the English-to-Spanish ending comparisons with ones for that language. Give these topics and examples new permanent IDs that start with the language ID, such as `de-1`.
6. Optionally, add `examples` with `nouns`, `phrases`, `own` and `sentence()`, as described above. Without it, example sentences on verb pages are translated into English.
7. Add `language.<id>` to the English messages.
8. Have a fluent speaker review the text. Contributions are under GPL-3.0-only or a separately documented compatible licence.

`tests/languages.cjs` checks for untranslated text, placeholders, switching without losing progress, and accent-insensitive search. Messages shown by the Android wrapper come from the same catalogue (`native.*`). Set `beta:true` until a fluent speaker has reviewed the translation. `web/locales/de/` is a complete example. Set `separator` if the language writes the `;` between meanings differently, as French does.

A studied language is never offered for its own cards. `web/locales/es/` therefore has interface text, deck names and the content for Italian and French study, but no card content for Spanish study. `web/locales/it/italian.js` and `web/locales/fr/french.js` have no meanings for the same reason.

Early candidate languages can be chosen by contributor interest, rather than promising unsupported locales.
