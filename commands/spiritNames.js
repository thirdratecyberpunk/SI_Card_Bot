/**
 * Spirit definitions live in data/spirits.json (validated against
 * data/schemas/spirit.schema.json) so they can be shared with other consumers
 * (e.g. a public API), each in the following structure:
 *    {
       id: stable url-safe slug of the spirit name,
       name: full spirit name,
       title: single word the spirit is referred to as
       set: 'base', 'b&c', 'f&f', 'je', 'horizons', 'ni' or unannounced expansion
       complexity: 1, 2, 3 or 4 (low, moderate, high, very high respectively)
       emote: discord emoji id,
       aliases: any cute nicknames, emojis or lore relevant names that the spirit might be referred to as
       uniques: [underscored_unique_names],
       panel: [front_panel_url, back_panel_url],
       powerProgression: (optional) power progression image url
       incarna: (optional) { aliases, panel: [front_url, empowered_url?] }
       healingCards: (optional) [{ id, name, title, panel: [front_url, back_url] }]
       innates: (optional) [innate]
       aspects: [{ id: "<spirit id>/<aspect slug>", name, emote, panel: [urls], incarna?, innates? }]
   }
 * where an innate is
 *    {
       id: "<owner id>/<innate slug>", name, speed: 'fast' | 'slow',
       targetType: 'land' | 'spirit', range: (land only) { from, distance },
       target, note?, replaces?: id of the spirit innate an aspect's innate replaces,
       levels: [{ elements: { sun: 1, ... }, orElements?, requirement?, effect }]
   }
 */
const spirits = require("../data/spirits.json");

// Every incarna, whether it belongs to a spirit or to one of its aspects.
// Aspect incarna are named "<spirit name> (<aspect name>)".
const incarna = spirits.flatMap((spirit) => [
  ...(spirit.incarna
    ? [{ id: spirit.id, name: spirit.name, ...spirit.incarna }]
    : []),
  ...spirit.aspects
    .filter((aspect) => aspect.incarna)
    .map((aspect) => ({
      id: aspect.id,
      name: `${spirit.name} (${aspect.name})`,
      ...aspect.incarna,
    })),
]);

const healingCards = spirits.flatMap((spirit) => spirit.healingCards ?? []);

// Every innate power, whether it belongs to a spirit or to one of its
// aspects, with the names of its owners attached for display.
const innates = spirits.flatMap((spirit) => [
  ...(spirit.innates ?? []).map((innate) => ({
    ...innate,
    spirit: spirit.name,
  })),
  ...spirit.aspects.flatMap((aspect) =>
    (aspect.innates ?? []).map((innate) => ({
      ...innate,
      spirit: spirit.name,
      aspect: aspect.name,
    })),
  ),
]);

exports.spirits = spirits;
exports.incarna = incarna;
exports.healingCards = healingCards;
exports.innates = innates;
