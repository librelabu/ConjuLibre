// SPDX-License-Identifier: GPL-3.0-only
// The theme of every included vocabulary deck, in the order themes are listed. Names are in the
// language files as vocabTheme.<id>. Italian and French decks share the Spanish IDs after their prefix.
const VOCAB_THEMES={
 basics:'core-pronouns-determiners core-question-words-references core-prepositions-position core-time-frequency core-numbers-measurement time-scheduling quantity-degree position-direction',
 people:'personal-information-identity family-relatives relationships-life-events personality-character-1 personality-character-2 emotions-feelings-1 emotions-feelings-2 physical-appearance',
 conversation:'everyday-social-expressions phone-digital-communication communication-interaction social-informal-spanish-spain social-informal-italian social-informal-french everyday-idioms-collocations',
 descriptions:'everyday-descriptions-1 everyday-descriptions-2 everyday-descriptions-3 adverbs-manner nuanced-descriptions',
 home:'home-rooms-furniture home-household-chores housing-renting',
 food:'food-ingredients-groceries-1 food-ingredients-groceries-2 food-meals-drinks food-taste-texture cooking-methods-equipment-phrases eating-out-ordering',
 shopping:'clothing-style shopping-consumer-issues hair-salon-vocabulary hair-salon-useful-phrases everyday-services-appointments money-personal-finance',
 health:'body-external-features body-internal-anatomy health-useful-expressions health-symptoms-conditions health-care-treatment health-additional-vocabulary',
 travel:'city-public-places travel-transport travel-accommodation travel-problems-directions',
 nature:'weather-seasons nature-geography animals-plants environment-sustainability',
 work:'work-people-roles work-office-employment education-study economy-business science-technology-research',
 culture:'leisure-sports culture-books-stories culture-arts-entertainment',
 society:'news-media society-citizenship politics-law-institutions',
 ideas:'linking-ideas-sequencing opinion-debate-persuasion problems-solutions-decisions contrast-cause-conditions uncertainty-emphasis-attitude change-progress-outcomes mind-values-motivation written-formal-expressions'
};
const vocabThemes=new Map(Object.entries(VOCAB_THEMES).flatMap(([theme,decks])=>decks.split(' ').map(d=>[d,theme])));
const vocabTheme=deckId=>vocabThemes.get(deckId.replace(/^(?:vocab:)?(?:it-|fr-)?/,''));
