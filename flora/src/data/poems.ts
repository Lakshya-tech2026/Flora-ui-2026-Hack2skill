import type { UnspokenPoem } from "@/types/flora";

export const UNSPOKEN_POEMS: UnspokenPoem[] = [
  {
    id: "poem-1",
    numeral: "I",
    flowerRef: "Night-blooming Jasmine",
    species: "jasmine",
    lines: [
      "We keep our truest sentences",
      "folded beneath the tongue,",
      "waiting for an hour quiet enough",
      "not to bruise them."
    ],
    hiddenPrompt: "Touch to reveal the unspoken note",
    revealedWhisper:
      "Even silence is a letter, addressed to the only person who knows how to read what you withheld.",
  },
  {
    id: "poem-2",
    numeral: "II",
    flowerRef: "Forget-me-not",
    species: "forget-me-not",
    lines: [
      "What we call memory",
      "is merely a pressed petal",
      "discovered years later",
      "inside an ordinary book."
    ],
    hiddenPrompt: "Touch to reveal the unspoken note",
    revealedWhisper:
      "You do not forget the people who changed the temperature of your days; you simply carry them differently.",
  },
  {
    id: "poem-3",
    numeral: "III",
    flowerRef: "Damask Rose",
    species: "rose",
    lines: [
      "No bloom apologizes",
      "for opening too slowly,",
      "nor asks the passing breeze",
      "to remember its color."
    ],
    hiddenPrompt: "Touch to reveal the unspoken note",
    revealedWhisper:
      "Some feelings were never meant to be explained—only witnessed before they pass.",
  },
];
