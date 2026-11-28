/**
 * Discord emoji for Spirit Island game icons (elements, speeds, range
 * sources and pieces), used to render rules text the way the printed
 * cards and the wiki do.
 *
 * Custom emoji are `<:Name:id>` strings from the Spirit Island Discord
 * server. An icon set to `null` has no custom emoji: rules text keeps its
 * word, and `icon()` returns the given fallback. To add one, type
 * `\:EmojiName:` in a server that has it, and paste the `<:Name:id>`
 * Discord sends back.
 */
const EMOJI = {
  // Elements
  sun: "<:ESun:852590484353843200>",
  moon: "<:EMoon:852590484143603772>",
  fire: "<:EFire:852590485549744180>",
  air: "<:EAir:852604219210727434>",
  water: "<:EWater:852604219894398986>",
  earth: "<:EEarth:852590485142110258>",
  plant: "<:EPlant:852604219411136533>",
  animal: "<:EAnimal:852604219630157851>",

  // Speeds
  fast: "<:SpeedFast:1181395799033262152>",
  slow: "<:SpeedSlow:1181395807342178344>",

  // Range sources
  presence: "<:Presence:1386717211930005694>",
  sacredSite: "<:SacredSitePresence:1386717220817604646>",
  destroyedPresence: "<:DestroyedPresence:1386717215302353037>",

  // Pieces and tokens
  dahan: "<:Dahan:1386717225016103043>",
  explorer: "<:InvaderExplorer:1386717229403345057>",
  town: "<:InvaderTown:1386717208595529819>",
  city: "<:InvaderCity:1386717227511840858>",
  blight: "<:Blight:1386717222554042519>",
  fear: "<:TokenFear:852589106918981663>",
  beasts: "<:TokenBeasts:852366051743498290>",
  disease: "<:TokenDisease:852366051736158219>",
  strife: "<:TokenStrife:852366051848093756>",
  wilds: "<:TokenWilds:852366051832102993>",
  badlands: "<:TokenBadlands:852366051454746665>",
  vitality: "<:TokenVitality:1136437572822892544>",
  deeps: "<:TokenDeeps1:1136437567244468234>",
  quake: "<:TokenQuake:1136437569941426268>",
  rot: "<:TokenRot:1386713043542610072>",
  metal: "<:TokenMetal:1386716124032536708>",
  endlessDark: "<:TokenTheEndlessDarkTED:1386716134073438218>",
};

/**
 * Each incarna's emoji, keyed by the id of the spirit or aspect it belongs
 * to. Rules text names an incarna by "Incarna" or by its spirit's name
 * (where the card shows the incarna's icon).
 */
const INCARNA = {
  "breath-of-darkness-down-your-spine":
    "<:IncarnaBreathOfDarknessBoDDYS:1386717457414225930>",
  "covets-gleaming-shards-of-earth":
    "<:IncarnaCovetsGleaming:1386717465110773941>",
  "ember-eyed-behemoth": "<:IncarnaEmberEyedBehemothEEB:1386717469690953738>",
  "lure-of-the-deep-wilderness/lair": "<:IncarnaLair:1386717472102682784>",
  "serpent-slumbering-beneath-the-island/locus":
    "<:IncarnaLocus:1386717477903532113>",
  "towering-roots-of-the-jungle": "<:IncarnaToweringRoots:1386717482781245562>",
  "wandering-voice-keens-delirium":
    "<:IncarnaWanderingVoiceDelirium:1386717489030762526>",
  "thunderspeaker/warrior": "<:IncarnaWarrior:1386717491287560365>",
};

/** The emoji for `key`, or `fallback` if it has none. */
function icon(key, fallback = "") {
  return EMOJI[key] ?? fallback;
}

// Words in rules text that the printed cards show as an icon. Longest
// first, so "Destroyed Presence" wins over "Presence".
const WORD_ICONS = [
  [/\bDestroyed Presence\b/g, "destroyedPresence"],
  [/\bSacred Site\b/g, "sacredSite"],
  [/\bPresence\b/g, "presence"],
  [/\bExplorers?\b/g, "explorer"],
  [/\bTowns?\b/g, "town"],
  [/\b(?:City|Cities)\b/g, "city"],
  [/\bDahan\b/g, "dahan"],
  [/\bBlight\b/g, "blight"],
  [/\bFear\b(?! Card)/g, "fear"],
  [/\bBeasts\b/g, "beasts"],
  [/\bDisease\b/g, "disease"],
  [/\bStrife\b/g, "strife"],
  [/\bWilds\b/g, "wilds"],
  [/\bBadlands\b/g, "badlands"],
  [/\bVitality\b/g, "vitality"],
  [/\bDeeps\b/g, "deeps"],
  [/\bQuake\b/g, "quake"],
  [/\bRot\b/g, "rot"],
  [/\b[Mm]etal\b/g, "metal"],
  [/\bEndless Dark\b/g, "endlessDark"],
  [/\bSun\b/g, "sun"],
  [/\bMoon\b/g, "moon"],
  [/\bFire\b/g, "fire"],
  [/\bAir\b/g, "air"],
  [/\bWater\b/g, "water"],
  [/\bEarth\b/g, "earth"],
  [/\bPlant\b/g, "plant"],
  [/\bAnimal\b/g, "animal"],
];

/** Swaps icon words in rules text for their emoji. */
function iconify(text) {
  let result = text;
  for (const [pattern, key] of WORD_ICONS) {
    if (EMOJI[key]) result = result.replace(pattern, EMOJI[key]);
  }
  return result;
}

module.exports = { EMOJI, INCARNA, icon, iconify };
