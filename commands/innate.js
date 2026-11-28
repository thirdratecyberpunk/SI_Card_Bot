const { innates } = require("./spiritNames.js");
const levenshtein = require("js-levenshtein");
const { INCARNA, icon, iconify } = require("../utils/emoji.cjs");

module.exports = {
  name: "innate",
  description: "Shows the text of a spirit's or aspect's innate power.",
  details:
    "Looks up an innate power by name - from a spirit's panel, or one an aspect adds or swaps in - and replies with it laid out like the panel: speed, range and target, then each element threshold and its effect, using the game's icons as emoji. Partial names and small typos find the closest match.",
  public: true,
  options: [
    {
      name: "name",
      description: "Innate power name (or part of it)",
      type: "string",
      required: true,
    },
  ],
  execute(msg, args) {
    const query = (args || []).join(" ").trim();
    if (!query) {
      return msg.channel.send("Usage: /innate name:<innate power name>");
    }

    const innate = findInnate(query);
    if (!innate) {
      return msg.channel.send(
        `No innate power matches "${query}". Try part of its name, e.g. "thundering".`,
      );
    }
    return msg.channel.send(formatInnate(innate));
  },
  findInnate,
  formatInnate,
};

/** Lowercase, drop apostrophes and collapse punctuation to spaces. */
function normalise(text) {
  return text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * The innate whose name best matches `query`: an exact name, else the
 * shortest name containing the query, else the closest by Levenshtein
 * distance over same-length substrings (so "thundring" still finds
 * Thundering Destruction). Returns null when nothing is close.
 */
function findInnate(query, list = innates) {
  const search = normalise(query);
  if (!search) return null;
  const named = list.map((innate) => ({
    innate,
    name: normalise(innate.name),
  }));

  const exact = named.find((entry) => entry.name === search);
  if (exact) return exact.innate;

  const containing = named
    .filter((entry) => entry.name.includes(search))
    .sort((a, b) => a.name.length - b.name.length);
  if (containing.length > 0) return containing[0].innate;

  let best = null;
  let bestScore = Infinity;
  for (const { innate, name } of named) {
    const score =
      name.length <= search.length
        ? levenshtein(name, search)
        : Math.min(
            ...Array.from({ length: name.length - search.length + 1 }, (_, i) =>
              levenshtein(name.substring(i, i + search.length), search),
            ),
          );
    if (score < bestScore) {
      bestScore = score;
      best = innate;
    }
  }
  const maxDistance = Math.max(1, Math.floor(search.length / 3));
  return bestScore <= maxDistance ? best : null;
}

const ELEMENT_ORDER = [
  "sun",
  "moon",
  "fire",
  "air",
  "water",
  "earth",
  "plant",
  "animal",
];

/**
 * A function rendering this innate's rules text with icons: its incarna
 * (named as "Incarna" or by its spirit's name) as the incarna's own emoji,
 * then every other icon word.
 */
function rulesRenderer(innate) {
  const ownerId = innate.id.slice(0, innate.id.lastIndexOf("/"));
  const incarna = INCARNA[ownerId];
  return (text) => {
    let result = text;
    if (incarna) {
      result = result
        .split(innate.spirit)
        .join(incarna)
        .replace(/\bIncarna\b/g, incarna);
    }
    return iconify(result);
  };
}

/** "**1**<sun> **2**<water>", in the printed element order. */
function elementList(elements) {
  return ELEMENT_ORDER.filter((element) => elements[element])
    .map((element) => `**${elements[element]}**${icon(element, ` ${element}`)}`)
    .join(" ");
}

function threshold(level, rules) {
  let text = elementList(level.elements);
  if (level.orElements) text += ` **or** ${elementList(level.orElements)}`;
  if (level.requirement) text += ` *(${rules(level.requirement)})*`;
  return text;
}

/**
 * The innate laid out like its panel (and the wiki): name, then a
 * speed / range / target bar, then one line per element threshold with
 * icon words in the rules text swapped for their emoji. Every innate fits
 * in one Discord message (tests/commands.test.js checks this).
 */
function formatInnate(innate) {
  const replaced = innate.replaces
    ? innates.find((other) => other.id === innate.replaces)
    : undefined;
  const owner = [
    innate.spirit,
    innate.aspect && `${innate.aspect} aspect`,
    replaced && `replaces ${replaced.name}`,
  ]
    .filter(Boolean)
    .join(" · ");

  const rules = rulesRenderer(innate);
  const speed = innate.speed === "fast" ? "Fast" : "Slow";
  const range = innate.range
    ? `${rules(innate.range.from)} ${innate.range.distance}`
    : "—";
  const targetLabel = innate.targetType === "land" ? "Target Land" : "Target";
  const bar = [
    `**Speed** ${icon(innate.speed)} ${speed}`,
    `**Range** ${range}`,
    `**${targetLabel}** ${rules(innate.target)}`,
  ].join("  |  ");

  return [
    `### ${innate.name.toUpperCase()}`,
    `-# ${owner}`,
    bar,
    ...(innate.note ? [`> ${rules(innate.note)}`] : []),
    "",
    ...innate.levels.map(
      (level) => `${threshold(level, rules)}  ${rules(level.effect)}`,
    ),
  ].join("\n");
}
