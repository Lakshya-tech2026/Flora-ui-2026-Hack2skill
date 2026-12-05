import type { SeasonChapter } from "@/types/flora";

export const SEASONS: SeasonChapter[] = [
  {
    id: "beginning",
    number: "01",
    title: "BEGINNING",
    subtitle: "The first bloom.",
    species: "lily",
    flowerName: "White Lily",
    environmentBg: "#080B09",
    nocturnalBg: "#080B09",
    accentColor: "#D4AE5E",
    glowColor: "#D4AE5E",
    atmosphereLabel: "Obsidian · First Breath",
    poetry: [
      "Before a single word is formed,",
      "the seed cracks open in the dark—",
      "not knowing what sky waits above,",
      "only trusting that upward is real."
    ],
    reflection:
      "Every human story begins with a fragile willingness to be seen before we feel ready.",
  },
  {
    id: "becoming",
    number: "02",
    title: "BECOMING",
    subtitle: "Growing through uncertainty.",
    species: "iris",
    flowerName: "Crested Iris",
    environmentBg: "#0D1611",
    nocturnalBg: "#111A16",
    accentColor: "#A8B49A",
    glowColor: "#A8B49A",
    atmosphereLabel: "Sage Leaf · Quiet Tension",
    poetry: [
      "Between the soil and the rain,",
      "the stem learns how to bend without breaking.",
      "Nothing is wasted in the waiting—",
      "even the wind teaches posture."
    ],
    reflection:
      "Growth rarely feels graceful from the inside; it looks like doubt slowly becoming architecture.",
  },
  {
    id: "losing",
    number: "03",
    title: "LOSING",
    subtitle: "Understanding impermanence.",
    species: "rose",
    flowerName: "Crimson Rose",
    environmentBg: "#120B0D",
    nocturnalBg: "#160D10",
    accentColor: "#A85F67",
    glowColor: "#A85F67",
    atmosphereLabel: "Earth & Wild Rose · The Turning",
    poetry: [
      "A petal falls without a sound,",
      "yet the air remembers where it hung.",
      "To grieve a season is simply to confess",
      "how deeply it was inhabited."
    ],
    reflection:
      "Nothing fades because it failed; it fades because its beauty refused to turn to stone.",
  },
  {
    id: "blooming",
    number: "04",
    title: "BLOOMING",
    subtitle: "Finding meaning in change.",
    species: "lotus",
    flowerName: "Sacred Lotus",
    environmentBg: "#0C1410",
    nocturnalBg: "#0E1814",
    accentColor: "#D4AE5E",
    glowColor: "#D4AE5E",
    atmosphereLabel: "Sunlight Gold · Stillness",
    poetry: [
      "At last we stop asking the bloom to stay,",
      "and learn to stand inside its hour.",
      "Changed by every frost we survived,",
      "we open—quieter, deeper, whole."
    ],
    reflection:
      "Meaning is not found by freezing time, but by meeting each transformation with an open hand.",
  },
];
