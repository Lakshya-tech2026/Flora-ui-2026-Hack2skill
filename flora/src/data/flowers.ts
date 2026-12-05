import type { FlowerData } from "@/types/flora";

export const FLOWERS: FlowerData[] = [
  {
    id: "rose",
    slug: "rose",
    species: "rose",
    name: "Rose",
    botanicalName: "Rosa × damascena",
    numeral: "I",
    essence: "Unspoken love",
    shortInterpretation:
      "Velvet folds guarding an ache too tender to name aloud.",
    hiddenMeaning:
      "What is kept behind the thorn is rarely pride—it is devotion afraid of becoming ordinary once spoken.",
    poeticStory: [
      "Before ink knew how to tremble on paper, the rose learned how to fold silence inward, layer by crimson layer.",
      "Every outer petal is a promise offered to the air; every inner spiral is the confession held back at the threshold of the throat.",
      "To give a dark rose is to admit: I remember the exact hour the light changed when you entered the room."
    ],
    whisper: "Some loves survive longest in the things we never dared to ask.",
    modelPath: "/models/rose/ROSE.fbx",
    photoPath: "/images/flowers/rose.jpg",
    photoAttribution: "Wikimedia Commons · CC BY-SA 4.0",
    palette: {
      base: "#2F0E16",
      mid: "#823E48",
      tip: "#B96C75",
      core: "#47141E",
      glow: "#9E4C58",
      attenuation: "#68232E",
    },
    gardenPosition: [-3.4, 0.35, 1.1],
    gardenScale: 1.05,
  },
  {
    id: "lotus",
    slug: "lotus",
    species: "lotus",
    name: "Lotus",
    botanicalName: "Nelumbo nucifera",
    numeral: "II",
    essence: "Strength through adversity",
    shortInterpretation:
      "Born in dark water, yet untouched by the weight of where it began.",
    hiddenMeaning:
      "Resilience is not the absence of mud; it is the quiet decision to rise toward light without forgetting the depths.",
    poeticStory: [
      "Beneath the black mirror of still water, roots weave patiently through silt that no sunlight ever visits.",
      "When the lotus finally surfaces, it carries no bitterness from the dark—only an unhurried architecture of ivory and pale rose.",
      "Water beads and slides from its skin, as if teaching us that sorrow may touch our lives without becoming our home."
    ],
    whisper: "You were never meant to belong to the shadow that shaped your roots.",
    modelPath: "/models/lotus/lotus.glb",
    photoPath: "/images/flowers/lotus.jpg",
    photoAttribution: "Wikimedia Commons · CC BY 2.0",
    palette: {
      base: "#D9CFC0",
      mid: "#E8DDD1",
      tip: "#C78B95",
      core: "#D8B467",
      glow: "#E5C7C0",
      attenuation: "#D6B2AC",
    },
    gardenPosition: [3.2, -0.15, 0.8],
    gardenScale: 1.15,
  },
  {
    id: "forget-me-not",
    slug: "forget-me-not",
    species: "forget-me-not",
    name: "Forget-me-not",
    botanicalName: "Myosotis sylvatica",
    numeral: "III",
    essence: "Memories that remain",
    shortInterpretation:
      "Five small fragments of sky stitched together against forgetting.",
    hiddenMeaning:
      "Even when names fade from daily conversation, certain afternoons stay luminous inside the chest.",
    poeticStory: [
      "So small you might overlook it in tall grass—until you notice it mirrors the exact blue of dusk right before stars appear.",
      "Memory does not always arrive as a monument. Sometimes it arrives as a tiny gold eye surrounded by five patient petals.",
      "Nothing truly loved disappears completely; it simply shrinks into a quiet talisman you carry unseen."
    ],
    whisper: "Time alters the distance, never the weight of what was true.",
    photoPath: "/images/flowers/forget-me-not.jpg",
    photoAttribution: "André Karwath · Wikimedia Commons · CC BY-SA 2.5",
    palette: {
      base: "#D8E4EE",
      mid: "#87A7C7",
      tip: "#698BAE",
      core: "#E3C26E",
      glow: "#97B8D9",
      attenuation: "#7496BA",
    },
    gardenPosition: [-2.1, -0.45, -2.1],
    gardenScale: 0.92,
  },
  {
    id: "sunflower",
    slug: "sunflower",
    species: "sunflower",
    name: "Sunflower",
    botanicalName: "Helianthus annuus",
    numeral: "IV",
    essence: "Hope and optimism",
    shortInterpretation:
      "A stubborn compass turning toward warmth even under bruised skies.",
    hiddenMeaning:
      "Hope is not naive blindness to winter; it is an unbroken habit of looking for where morning will begin.",
    poeticStory: [
      "Long before dawn breaks, the young bloom faces east—practicing faith in an empty horizon.",
      "Inside its dark center, hundreds of tiny florets spiral in mathematical grace, proving that brilliance is built from quiet repetition.",
      "Even when the sun retreats, two sunflowers turn toward one another, sharing what light remains."
    ],
    whisper: "Turn toward the small light, and the shadow falls behind you.",
    modelPath: "/models/sunflower/RescaledSunflower.fbx",
    photoPath: "/images/flowers/sunflower.jpg",
    photoAttribution: "Wilfredo Rodríguez · Wikimedia Commons · CC0",
    palette: {
      base: "#9E6420",
      mid: "#D79E3B",
      tip: "#EEC86E",
      core: "#2C1B10",
      glow: "#E0AE4B",
      attenuation: "#B97D28",
    },
    gardenPosition: [2.4, 0.75, -2.5],
    gardenScale: 1.1,
  },
  {
    id: "lily",
    slug: "lily",
    species: "lily",
    name: "Lily",
    botanicalName: "Lilium candidum",
    numeral: "V",
    essence: "New beginnings",
    shortInterpretation:
      "A clear bell of pale light ringing softly after long silence.",
    hiddenMeaning:
      "Renewal does not demand erasing who you were—only opening your hands to let the next chapter breathe.",
    poeticStory: [
      "Six sweeping tepals arch outward like wings paused at the instant of flight, carrying a fragrance that fills an entire hallway before you see the stem.",
      "The lily arrives after rain, uncreased and deliberate, as though the earth cleared a space solely for something honest to begin.",
      "Every threshold feels fragile at first; grace is simply trusting the air to hold you."
    ],
    whisper: "Begin again without apology; even the frost knows how to step aside.",
    modelPath: "/models/lily/lily.fbx",
    photoPath: "/images/flowers/lily.jpg",
    photoAttribution: "Bessi · Wikimedia Commons · CC0",
    palette: {
      base: "#C8C1AE",
      mid: "#EFE8DC",
      tip: "#FAF6EE",
      core: "#B67E44",
      glow: "#EFE7D6",
      attenuation: "#CFC4B0",
    },
    gardenPosition: [0.1, 0.55, -3.6],
    gardenScale: 1.12,
  },
  {
    id: "iris",
    slug: "iris",
    species: "iris",
    name: "Iris",
    botanicalName: "Iris germanica",
    numeral: "VI",
    essence: "Wisdom and courage",
    shortInterpretation:
      "Three petals lifted like vows, three bowed like seasoned grace.",
    hiddenMeaning:
      "True courage is quiet discernment—knowing what to stand tall for, and what to lay gently down.",
    poeticStory: [
      "Named for the messenger who walked between storm clouds and earth on a bridge of refracted light.",
      "Its geometry refuses uniformity: half of its petals ascend like blades of twilight, while the lower half open into a lantern of gold.",
      "Wisdom lives in that balance—bearing the weight of memory while refusing to surrender wonder."
    ],
    whisper: "Stand upright in the wind; the storm was never the author of your shape.",
    modelPath: "/models/iris/iris.glb",
    photoPath: "/images/flowers/iris.jpg",
    photoAttribution: "Wikimedia Commons · CC0",
    palette: {
      base: "#3B3156",
      mid: "#6C5E96",
      tip: "#9E91C4",
      core: "#CFA355",
      glow: "#8677B2",
      attenuation: "#504473",
    },
    gardenPosition: [-3.9, -0.1, -1.5],
    gardenScale: 1.0,
  },
  {
    id: "jasmine",
    slug: "jasmine",
    species: "jasmine",
    name: "Night-blooming jasmine",
    botanicalName: "Cestrum nocturnum",
    numeral: "VII",
    essence: "Beauty revealed in silence",
    shortInterpretation:
      "Unfolding only after the noise of daylight has finally gone to sleep.",
    hiddenMeaning:
      "The rarest truths do not compete for applause; they wait until the world grows quiet enough to notice.",
    poeticStory: [
      "By noon it keeps its slender stars tightly shut, indistinguishable from surrounding leaves.",
      "Only when midnight cools the courtyard do its white petals uncurl, releasing an unmistakable perfume into the dark.",
      "Not every gift belongs to the spotlight. Some things are meant to be found solely by those who linger after dusk."
    ],
    whisper: "What blooms in the dark has no need to prove itself to the sun.",
    photoPath: "/images/flowers/jasmine.jpg",
    photoAttribution: "Wikimedia Commons · CC BY-SA 4.0",
    palette: {
      base: "#C3CEBC",
      mid: "#F0ECE2",
      tip: "#FCF9F2",
      core: "#D8D6A8",
      glow: "#E6EFE2",
      attenuation: "#BDCBB9",
    },
    gardenPosition: [3.8, 0.25, -1.4],
    gardenScale: 0.98,
  },
];

export const HERO_FLOWER_PALETTE = {
  base: "#795C46",
  mid: "#D6C6A9",
  tip: "#EDE4D5",
  core: "#D4AE5E",
  glow: "#A85F67",
  attenuation: "#A8937A",
};
