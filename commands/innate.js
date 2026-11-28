const { innates } = require("./spiritNames.js");
const levenshtein = require("js-levenshtein");

module.exports = {
  name: "innate",
  description: "Shows the text of a spirit's or aspect's innate power.",
  details:
    "Looks up an innate power by name - from a spirit's panel, or one an aspect adds or swaps in - and replies with its details (spirit, aspect, speed, range, target and each element threshold) as a JSON code block. Partial names and small typos find the closest match.",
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

/** What gets shown: the stored innate, with its owners named and ids dropped. */
function displayObject(innate) {
  const replaced = innate.replaces
    ? innates.find((other) => other.id === innate.replaces)
    : undefined;
  return {
    name: innate.name,
    spirit: innate.spirit,
    ...(innate.aspect && { aspect: innate.aspect }),
    speed: innate.speed,
    ...(innate.range && { range: innate.range }),
    targetType: innate.targetType,
    target: innate.target,
    ...(innate.note && { note: innate.note }),
    ...(replaced && { replaces: replaced.name }),
    levels: innate.levels,
  };
}

/**
 * The innate as a ```json block. Flat objects (elements, range) are kept on
 * one line so a four-level innate stays readable. Every innate fits in one
 * Discord message (tests/commands.test.js checks this).
 */
function formatInnate(innate) {
  const json = JSON.stringify(displayObject(innate), null, 2).replace(
    /\{\n\s+([^{}[\]]*?)\n\s*\}/g,
    (_match, body) => `{ ${body.replace(/,\n\s+/g, ", ")} }`,
  );
  return "```json\n" + json + "\n```";
}
