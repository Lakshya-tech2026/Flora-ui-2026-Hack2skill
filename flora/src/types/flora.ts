export type FlowerSpecies =
  | "hero-white"
  | "rose"
  | "lotus"
  | "forget-me-not"
  | "sunflower"
  | "lily"
  | "iris"
  | "jasmine";

export interface FlowerPalette {
  base: string;
  mid: string;
  tip: string;
  core: string;
  glow: string;
  attenuation: string;
}

export interface FlowerData {
  id: string;
  slug: string;
  species: FlowerSpecies;
  name: string;
  botanicalName: string;
  numeral: string;
  essence: string;
  shortInterpretation: string;
  hiddenMeaning: string;
  poeticStory: string[];
  whisper: string;
  palette: FlowerPalette;
  photoPath: string;
  photoAttribution: string;
  /**
   * Optional path to a custom compressed GLTF/GLB Blender asset (e.g. "/models/rose.glb").
   * When omitted or unavailable, FLORA renders its procedural botanical geometry.
   */
  modelPath?: string;
  gardenPosition: [number, number, number];
  gardenScale: number;
}

export interface SeasonChapter {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  species: FlowerSpecies;
  flowerName: string;
  environmentBg: string;
  nocturnalBg: string;
  accentColor: string;
  glowColor: string;
  atmosphereLabel: string;
  poetry: string[];
  reflection: string;
}

export interface UnspokenPoem {
  id: string;
  numeral: string;
  flowerRef: string;
  species: FlowerSpecies;
  lines: string[];
  hiddenPrompt: string;
  revealedWhisper: string;
}
