# Language data and attribution

ConjuLibre's rule-based conjugator, English study glosses, grammar explanations and UI are original work of this project. The conjugator is not imported from another app. The original catalogue contains 2,000 unique base infinitives (a legacy source-derived 1,000 plus 1,000 curated additions). We preserve this selection so existing learners keep their review history and continue studying familiar verbs. The new ranking independently reorders the same selection; it is **not** a definitive list of Spain's 2,000 most frequent verbs.

## Catalogue and frequency table

The ranked candidate selection in `web/data/verbs.js` as `WORDS`, and its more detailed representation in `data/ranking.csv`, are distributed under **CC BY-SA 4.0**, separately from the GPL-3.0-only software. The `legacy_catalog_segment` column records whether an item came from the legacy source-derived or curated portion.

- Legacy source-derived list: **Real Academia Española, Corpus del Español del Siglo XXI (CORPES XXI), version 1.5**, via [vermont42/Conjugar](https://github.com/vermont42/Conjugar)'s separately licensed frequency data (the upstream README identifies the data as `docs/frequencies.txt` and `Conjugar/Models/verbModelMap.xml`). The upstream project specifies CC BY-SA 4.0 for derived frequency data and credits Google Books Ngram 2020 (CC BY 3.0) for tie-breakers. The legacy list was truncated to 1,000 and combined with an independently curated set, then reranked. The application does not incorporate Conjugar's AGPL source code or assets. For the original RAE source see https://www.rae.es/corpes/ and for Ngram see https://storage.googleapis.com/books/ngrams/books/datasetsv3.html. The upstream project identifies its source snapshot as CORPES XXI version 1.5. We independently checked the current official RAE frequency-dictionary download on 2026-12-19; its first line expressly identifies CC BY-SA 4.0. The official download is https://www.rae.es/corpes/assets/rae/files/corpes/diccionario_frecuencias_corpes_alfa.tsv (SHA-256 `16203075050080abd4e5eabe35db5723bc74563707ea62244e48d94ba17d38cb`). The RAE coding manual has different licensing terms and is not included here. The exact archived v1.5 dataset was not redownloaded; its licensing is also documented by the upstream project.
- New frequency source: **Frecuencias del español, Karb and Sil (Wordkers), CC BY 4.0, recuento sobre los corpus que lista fuentes.json.** Source: https://datos.wordkers.com/frecuencias/. Corpus credits: https://datos.wordkers.com/frecuencias/fuentes.json. The reference is a count derived from many countries and text types, not a Spain-only spoken corpus. The snapshot reports data from 2026-10-10, exported 2026-11-28.
  - File: `lemas.tsv.gz`, SHA-256 `83377b2fe8c0f9c4d6af8ad13970adc4737c840c1b265d130e6f6de4c89c3710`.
  - Method: match exact infinitive against lemma rows that include the category `Verbo`, sort by descending global lower-bound frequency (`por_millon_min`), then descending Spain frequency (`reparto.pais:ES`), then alphabetically. 1,998 of the selected 2,000 were matched. The two unmatched entries, `desempadronar` and `enrobustecer`, sort last. No source texts are redistributed.
  - `data/ranking.csv` records the resulting rank, source numbers, match status and candidate provenance. It is the canonical snapshot of this ordering.

License texts are in [../LICENSES](../LICENSES). The full upstream frequency datasets are not bundled.

## Conjugation audit

Independent comparison source: **Conjugador del español, Karb and Sil (Wordkers), CC BY 4.0, a partir de la base del conjugador del Molino de Ideas.** https://datos.wordkers.com/conjugador/. Snapshot exported 2026-11-28.

- File: `conjugaciones.csv.gz`, SHA-256 `0f46dcb385ac05b92a238a620babe8c44d7ee81b6e75b0245b6af719808eeb15`.
- Audit by base infinitive, tense and six grammatical conjugation slots (no voseo), comparing the eleven simple study tenses and non-finite forms. Negative imperative compares against corresponding subjunctive without `no`. First-person singular imperative is not compared. Empty/unsupported entries and reference gaps are excluded; multiple listed variants count as a match when any overlap. This comparison checks base morphology, not full reflexive constructions, all compound tenses or semantic meanings.
- The initial comparison exposed 237 mismatches. Corrections to the independent rules and exceptions were made for 16 verbs, including ascender, enmendar, soldar, tatuar, oír, reír and pudrir. Selected variants were reviewed against RAE references.
- After correction, **130,752 of 130,781 compared slots match** (99.978% agreement with this snapshot, not an absolute error rate). There are 29 differences in three verbs: `ir` (vamos vs vayamos), `paliar` (regular vs accented alternatives), and `cimentar` (regular vs diphthong alternatives). ConjuLibre retains the selected variants; alternate correct answers are not uniformly displayed.
- Seventeen catalogue entries were unavailable in this reference: desafiliar, recontratar, reencauzar, reinscribir, reaprovechar, desescalar, descriminalizar, resocializar, desregularizar, reencaminar, recantar, desinscribir, notariar, readjudicar, reetiquetar, desjudicializar, enrobustecer.
- 97 app-masked slots were not compared. Pronominal use, defective forms, alternative conjugations, translations and rare entries still merit native-speaker review. Irregular highlighting compares against mechanical regular patterns, and is not an authoritative grammatical annotation.

To reproduce the comparison, download the cited reference and run:

```sh
python3 tools/compare-reference.py /path/to/conjugaciones.csv.gz
```

For reports of errors, include the verb, person, tense, proposed correction and a reliable reference. Prefer primary sources, such as the [RAE dictionary](https://dle.rae.es/). New dataset contributions need documented redistribution terms compatible with their intended use.

## Italian study (beta)

The Italian rules in `web/js/conjugation-it.js`, meanings, notes and examples are original work of this project, written with the help of AI, and have not been reviewed by a fluent speaker.

- **Selection and order:** 2,000 common verbs, including 316 reflexive verbs, chosen by hand from a ranked list, with some useful verbs that are rarer in subtitles. `data/ranking-it.csv` records the order, which also appears in `web/data/italian.js`. Both are distributed under **CC BY-SA 4.0**.
  - Word counts: [FrequencyWords](https://github.com/hermitdave/FrequencyWords) by Hermit Dave, `content/2018/it/it_50k.txt`, from OpenSubtitles 2018, **CC BY-SA 4.0**.
  - Word forms were matched to verbs with **Morph-it! 0.4.8** by Marco Baroni and Eros Zanchetta, **CC BY-SA 2.0 and LGPL**, as packaged in [italian-verbs-dict](https://www.npmjs.com/package/italian-verbs-dict) 3.4.0. Counts for forms shared by several verbs are divided by the frequency of their infinitives, so they are estimates. Verbs missing from that count, and verbs whose forms are mostly other words, such as *voltare* and *volta*, are estimated from their more distinctive forms; verbs without an estimate come last. Essere and avere are placed first. A reflexive verb follows its base verb and has the same count. Neither dataset is bundled.
- **Comparison:** the rules were compared with all verbs in Morph-it!: 282342 of 283828 compared forms match (99.48%). Gerunds stored with an attached pronoun count as a match, and futures filed under the wrong person are skipped. Differences among the 2,000 verbs were reviewed: they are accepted alternatives, such as *siederò*, or errors in the reference, such as *cuocei*. Essere, avere, the auxiliary of the passato prossimo and reflexive forms are not covered by this comparison.

To repeat it, unpack that npm package and run:

```sh
node tools/compare-italian.cjs /path/to/package/dist/verbs.json
```

## French study (beta)

The French rules in `web/js/conjugation-fr.js`, meanings, notes and examples are original work of this project, written with the help of AI, and have not been reviewed by a fluent speaker.

- **Selection and order:** 2,000 common verbs, including 317 reflexive verbs, chosen by hand from a ranked list. `data/ranking-fr.csv` records the order, which also appears in `web/data/french.js`. Both are distributed under **CC BY-SA 4.0**.
  - Word counts: [FrequencyWords](https://github.com/hermitdave/FrequencyWords) by Hermit Dave, `content/2018/fr/fr_50k.txt`, from OpenSubtitles 2018, **CC BY-SA 4.0**.
  - Word forms were matched to verbs with **Lefff** by Benoît Sagot, **LGPL-LR**, as packaged in [french-verbs-lefff](https://www.npmjs.com/package/french-verbs-lefff). Counts for forms shared by several verbs are estimates. A reflexive verb follows its base verb and has the same count. Lefff is not bundled. The gender of nouns in the vocabulary decks was checked against it as well.
- **Comparison:** the rules were compared with all verbs in Lefff: 316584 of 318754 compared forms match (99.32%), and 71395 of 71471 (99.89%) for the verbs in the app. The differences among the app's verbs were reviewed. They are accepted alternatives, such as *j’assieds* and *j’assois*, the spelling *accru*, and the forms of *frire* that are replaced by *faire frire*. The choice of auxiliary and reflexive forms are not covered by this comparison.

To repeat it, unpack that npm package and run:

```sh
node tools/compare-french.cjs /path/to/package/dist/conjugations.json
```

## Included vocabulary decks

`web/locales/en/vocabulary.js` holds 74 Spanish vocabulary decks with English meanings and a CEFR level for each deck, written with the help of AI (ChatGPT) for this project. Corrections are welcome. The levels are a guide, not an official classification. `web/locales/<id>/vocabulary.js` translates the deck names, meanings and notes into German, French and Italian. These translations were also written with AI and are beta until a fluent speaker has reviewed them. Deck IDs and card numbers are permanent because saved progress refers to them; `tests/vocabulary.cjs` checks them.

`web/locales/en/italian-reference.js` holds the Italian grammar reference and its cards, and `web/locales/<id>/italian-reference.js` the German, French and Spanish explanations and word patterns. `web/data/verb-examples-it.js` says how each Italian verb builds its example sentences, and `web/locales/<id>/italian-examples.js` translates them. All of this was written with the help of AI (Claude) and is beta until a fluent speaker has reviewed it. `tests/fixtures/italian-grammar-ids.json` lists the permanent grammar card IDs for each card language; only add to it.

`web/locales/en/italian-vocabulary.js` holds 74 decks with 2,891 cards for studying Italian. They follow the same topics and levels, with Italian words, articles and everyday expressions in place of the Spanish ones, and were written with the help of AI (Claude). `web/locales/<id>/italian-vocabulary.js` has the German, French and Spanish meanings. The Spanish ones are used once Spanish is an app and card language. All of it is beta until a fluent speaker has reviewed it. `tests/fixtures/italian-vocabulary-ids.json` lists the permanent deck IDs, which start with `it-`, and card numbers.

The French grammar and examples are organised in the same way, in `web/locales/<id>/french-reference.js`, `web/data/verb-examples-fr.js` and `web/locales/<id>/french-examples.js`, with explanations in English, German, Spanish and Italian. `web/locales/en/french-vocabulary.js` holds 74 decks with 2,894 cards on the same topics and levels, with IDs that start with `fr-`. A note gives the gender of nouns whose article does not show it, such as *l’eau*. All of it was written with the help of AI (Claude) and is beta until a fluent speaker has reviewed it. The permanent IDs are in `tests/fixtures/french-grammar-ids.json` and `tests/fixtures/french-vocabulary-ids.json`.

## Levels and themes

`web/data/verb-levels.js` gives every verb an approximate CEFR level. Everyday verbs are placed by hand in A1 and A2; the others follow the study order. `web/data/grammar-levels.js` gives every grammar topic a level by its permanent ID, and `web/data/vocabulary-themes.js` sorts the included decks into 14 themes. All three were written for this project with the help of AI (Claude). The levels are a guide, not an official classification. `tests/verb-levels.cjs` and `tests/breakdown.cjs` check them.

## Translation check

In January 2027 the English, German, French, Italian and Spanish texts were checked with the help of AI (Claude). This does not replace a fluent speaker, so they stay beta.

- **Coverage:** app text, grammar cards and reference pages were read in every language. The example sentence of every verb was read in one past tense, with samples of the other tenses after corrections. Verb meanings and vocabulary were compared with the open dictionaries of [FreeDict](https://freedict.org/), Ding and [Apertium](https://www.apertium.org/), and entries these did not confirm were read one by one.
- **French study:** every verb meaning, auxiliary, vocabulary card and grammar topic was read in English, German, Spanish and Italian, together with the passé composé example of every verb. Vocabulary and meanings were not compared with the open dictionaries above.
- **Grammar:** example sentences and translated verb forms were checked with [LanguageTool](https://languagetool.org/).
- **Doubtful cases** were looked up in the [RAE dictionaries](https://dle.rae.es/), [Duden](https://www.duden.de/), [DWDS](https://www.dwds.de/), [Larousse](https://www.larousse.fr/), [PONS](https://it.pons.com/), [Treccani](https://www.treccani.it/), the OQLF’s [Vitrine linguistique](https://vitrinelinguistique.oqlf.gouv.qc.ca/) and [Merriam-Webster](https://www.merriam-webster.com/). No text or data from these sources is included in the app.

## Typography and visual themes

Nunito: copyright 2014 The Nunito Project Authors (https://github.com/googlefonts/nunito), SIL Open Font License 1.1. The HTML embeds Regular and Bold as WOFF for offline use. The glyphs are unchanged; the font format was converted for web embedding. Full OFL is included in `LICENSES/OFL-1.1-Nunito.txt` and in the standalone HTML.

ConjuLibre's themed palettes are independently implemented, inspired by familiar colour schemes including Solarized, Dracula, Nord, Catppuccin and Gruvbox. No theme-system code, logos, game graphics or proprietary assets are included. Sunset Neon is the neon colour palette formerly named Vice City; its internal ID remains compatible with existing backups.

## Curated pronominal study forms and grammar flashcards

The 2,000 base ranks are unchanged. Additional pronominal study entries have original English study glosses and independently tracked review keys; their parent rank is not a measured frequency for the pronominal variant. Obligatory pronominal verbs retain their historical storage IDs. The new curated glosses and grammar flashcard prompts are original GPL-3.0-only project content; existing licensed data and notices remain unchanged. The new variants are generated from the existing conjugation engine and are not independently validated form by form.
