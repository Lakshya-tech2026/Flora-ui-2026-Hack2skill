import * as THREE from "three";
import type { FlowerPalette, FlowerSpecies } from "@/types/flora";

export interface WhorlSpec {
  count: number;
  length: number;
  width: number;
  tilt: number; // angle from stem axis (radians)
  yOffset: number;
  radiusOffset: number;
  cupDepth: number;
  curlTip: number;
  ruffle: number;
  twist: number;
  isStandard?: boolean;
}

export interface SpeciesBlueprint {
  whorls: WhorlSpec[];
  stamenCount: number;
  stamenRadius: number;
  stamenHeight: number;
  pistilType: "crown" | "dome" | "pod" | "disc" | "slender" | "bearded";
  stemLength: number;
  stemCurve: number;
  sepalCount: number;
}

function pseudoNoise(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453;
  return (n - Math.floor(n)) * 2 - 1;
}

/**
 * Generates a realistic curved, cupped, organic botanical petal geometry
 * with vertex color pigmentation gradients and smooth vertex normals.
 */
export function createPetalGeometry(options: {
  species: FlowerSpecies;
  length: number;
  width: number;
  cupDepth: number;
  curlTip: number;
  ruffle: number;
  seed: number;
  palette: FlowerPalette;
  detail: "high" | "medium";
  isStandard?: boolean;
}): THREE.BufferGeometry {
  const {
    species,
    length,
    width,
    cupDepth,
    curlTip,
    ruffle,
    seed,
    palette,
    detail,
    isStandard = false,
  } = options;

  const segU = detail === "high" ? 20 : 12;
  const segV = detail === "high" ? 28 : 16;

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const colorBase = new THREE.Color(palette.base);
  const colorMid = new THREE.Color(palette.mid);
  const colorTip = new THREE.Color(palette.tip);
  const workingColor = new THREE.Color();

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = petal base, 1 = petal tip

    // Species-specific silhouette width profile
    let widthFactor = 1;
    if (species === "lotus") {
      // Pointed boat-shaped silhouette
      widthFactor = Math.sin(Math.pow(v, 0.72) * Math.PI) * (1 - 0.18 * v);
    } else if (species === "sunflower") {
      // Narrow lanceolate ray petal
      widthFactor = Math.sin(Math.pow(v, 0.65) * Math.PI) * 0.78;
    } else if (species === "jasmine") {
      // Slender star-like blade
      widthFactor = Math.sin(Math.pow(v, 0.58) * Math.PI) * 0.68;
    } else if (species === "lily") {
      // Broad sweeping tepal with tapered apex
      widthFactor = Math.sin(Math.pow(v, 0.68) * Math.PI) * (1.05 - 0.12 * v);
    } else if (species === "forget-me-not") {
      // Rounded obovate heart-like lobe
      widthFactor = Math.pow(Math.sin(v * Math.PI * 0.92), 0.58) * (0.45 + 0.75 * v);
    } else if (species === "rose") {
      // Broad cupped rose petal with softly flattened upper rim
      widthFactor = Math.pow(Math.sin(v * Math.PI * 0.94), 0.62) * (0.4 + 0.82 * v);
    } else if (species === "iris") {
      widthFactor = isStandard
        ? Math.sin(Math.pow(v, 0.75) * Math.PI) * 0.95
        : Math.sin(Math.pow(v, 0.6) * Math.PI) * (0.45 + 0.75 * v);
    } else {
      // Hero white magnolia/night-lotus sculptural petal
      widthFactor = Math.pow(Math.sin(v * Math.PI * 0.95), 0.66) * (0.35 + 0.8 * v);
    }

    // Clamp base width slightly so attachment is organic
    const halfWidth = (width * 0.5) * Math.max(0.055, widthFactor);

    // Longitudinal curvature along v
    const archForward =
      species === "lily"
        ? Math.sin(v * Math.PI * 0.82) * length * 0.52 + v * length * 0.45
        : species === "iris" && isStandard
        ? Math.sin(v * Math.PI * 0.55) * length * 0.25
        : Math.sin(v * Math.PI * 0.68) * length * 0.28 + v * length * 0.72;

    const curlZ =
      -Math.pow(v, 2.35) * curlTip +
      Math.sin(v * Math.PI) * cupDepth * 0.65;

    for (let iu = 0; iu <= segU; iu++) {
      const uNorm = iu / segU; // 0..1
      const u = uNorm * 2 - 1; // -1..1 across petal width

      // Transverse cupping (spoon curvature) + subtle midrib crease
      const transverseCup = (1 - u * u) * cupDepth * Math.sin(v * Math.PI);
      const midrib = Math.exp(-Math.abs(u) * 9) * 0.025 * length * Math.sin(v * Math.PI);

      // Ruffled organic margin waves near outer edges
      const edgeMask = Math.pow(Math.abs(u), 1.7) * Math.sin(v * Math.PI);
      const wave =
        Math.sin(v * Math.PI * 5 + seed * 3.1 + u * 2.2) * ruffle * edgeMask;

      // Subtle seeded imperfection so no petal is mathematically sterile
      const microAsymmetry =
        pseudoNoise(uNorm * 2.5, v * 2.5, seed) * 0.018 * length * v;

      const x = u * halfWidth + microAsymmetry * 0.35;
      const y = archForward;
      const z = curlZ - transverseCup - midrib + wave + microAsymmetry;

      positions.push(x, y, z);
      uvs.push(uNorm, v);

      // Vertex color pigmentation: base -> mid -> tip
      if (v < 0.38) {
        workingColor.copy(colorBase).lerp(colorMid, v / 0.38);
      } else {
        workingColor.copy(colorMid).lerp(colorTip, (v - 0.38) / 0.62);
      }
      // Subtle translucent edge brightening
      const edgeLight = Math.pow(Math.abs(u), 2) * 0.06;
      workingColor.offsetHSL(0, 0, edgeLight);
      colors.push(workingColor.r, workingColor.g, workingColor.b);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function getSpeciesBlueprint(species: FlowerSpecies): SpeciesBlueprint {
  switch (species) {
    case "hero-white":
      return {
        whorls: [
          {
            count: 6,
            length: 1.55,
            width: 1.05,
            tilt: 0.42,
            yOffset: 0.08,
            radiusOffset: 0.14,
            cupDepth: 0.28,
            curlTip: 0.14,
            ruffle: 0.045,
            twist: 0.08,
          },
          {
            count: 8,
            length: 1.9,
            width: 1.24,
            tilt: 0.84,
            yOffset: 0.02,
            radiusOffset: 0.22,
            cupDepth: 0.24,
            curlTip: 0.26,
            ruffle: 0.06,
            twist: -0.06,
          },
          {
            count: 10,
            length: 2.1,
            width: 1.32,
            tilt: 1.22,
            yOffset: -0.05,
            radiusOffset: 0.28,
            cupDepth: 0.2,
            curlTip: 0.36,
            ruffle: 0.075,
            twist: 0.05,
          },
        ],
        stamenCount: 28,
        stamenRadius: 0.28,
        stamenHeight: 0.42,
        pistilType: "crown",
        stemLength: 2.4,
        stemCurve: 0.22,
        sepalCount: 5,
      };

    case "rose":
      return {
        whorls: [
          {
            count: 5,
            length: 0.85,
            width: 0.76,
            tilt: 0.24,
            yOffset: 0.14,
            radiusOffset: 0.06,
            cupDepth: 0.32,
            curlTip: -0.08,
            ruffle: 0.03,
            twist: 0.28,
          },
          {
            count: 7,
            length: 1.15,
            width: 1.02,
            tilt: 0.52,
            yOffset: 0.08,
            radiusOffset: 0.12,
            cupDepth: 0.3,
            curlTip: 0.12,
            ruffle: 0.045,
            twist: 0.22,
          },
          {
            count: 9,
            length: 1.38,
            width: 1.22,
            tilt: 0.88,
            yOffset: 0.02,
            radiusOffset: 0.18,
            cupDepth: 0.25,
            curlTip: 0.28,
            ruffle: 0.06,
            twist: 0.16,
          },
          {
            count: 9,
            length: 1.52,
            width: 1.3,
            tilt: 1.18,
            yOffset: -0.04,
            radiusOffset: 0.24,
            cupDepth: 0.18,
            curlTip: 0.38,
            ruffle: 0.07,
            twist: 0.1,
          },
        ],
        stamenCount: 16,
        stamenRadius: 0.14,
        stamenHeight: 0.22,
        pistilType: "dome",
        stemLength: 2.1,
        stemCurve: 0.16,
        sepalCount: 5,
      };

    case "lotus":
      return {
        whorls: [
          {
            count: 8,
            length: 1.18,
            width: 0.68,
            tilt: 0.38,
            yOffset: 0.1,
            radiusOffset: 0.18,
            cupDepth: 0.24,
            curlTip: -0.06,
            ruffle: 0.02,
            twist: 0.0,
          },
          {
            count: 10,
            length: 1.48,
            width: 0.82,
            tilt: 0.78,
            yOffset: 0.04,
            radiusOffset: 0.26,
            cupDepth: 0.22,
            curlTip: 0.06,
            ruffle: 0.025,
            twist: 0.0,
          },
          {
            count: 12,
            length: 1.65,
            width: 0.88,
            tilt: 1.18,
            yOffset: -0.03,
            radiusOffset: 0.32,
            cupDepth: 0.18,
            curlTip: 0.14,
            ruffle: 0.025,
            twist: 0.0,
          },
        ],
        stamenCount: 32,
        stamenRadius: 0.32,
        stamenHeight: 0.28,
        pistilType: "pod",
        stemLength: 1.8,
        stemCurve: 0.1,
        sepalCount: 6,
      };

    case "forget-me-not":
      return {
        whorls: [
          {
            count: 5,
            length: 1.28,
            width: 1.05,
            tilt: 1.24,
            yOffset: 0.04,
            radiusOffset: 0.14,
            cupDepth: 0.12,
            curlTip: 0.08,
            ruffle: 0.02,
            twist: 0.04,
          },
          {
            count: 5,
            length: 0.88,
            width: 0.72,
            tilt: 0.92,
            yOffset: 0.08,
            radiusOffset: 0.1,
            cupDepth: 0.14,
            curlTip: 0.04,
            ruffle: 0.015,
            twist: -0.04,
          },
        ],
        stamenCount: 10,
        stamenRadius: 0.16,
        stamenHeight: 0.14,
        pistilType: "dome",
        stemLength: 1.9,
        stemCurve: 0.24,
        sepalCount: 5,
      };

    case "sunflower":
      return {
        whorls: [
          {
            count: 18,
            length: 1.28,
            width: 0.42,
            tilt: 1.16,
            yOffset: 0.02,
            radiusOffset: 0.46,
            cupDepth: 0.08,
            curlTip: 0.18,
            ruffle: 0.03,
            twist: 0.05,
          },
          {
            count: 18,
            length: 1.38,
            width: 0.46,
            tilt: 1.32,
            yOffset: -0.03,
            radiusOffset: 0.48,
            cupDepth: 0.06,
            curlTip: 0.24,
            ruffle: 0.035,
            twist: -0.05,
          },
        ],
        stamenCount: 0,
        stamenRadius: 0.46,
        stamenHeight: 0.12,
        pistilType: "disc",
        stemLength: 2.2,
        stemCurve: 0.18,
        sepalCount: 8,
      };

    case "lily":
      return {
        whorls: [
          {
            count: 3,
            length: 1.85,
            width: 0.95,
            tilt: 0.92,
            yOffset: 0.04,
            radiusOffset: 0.12,
            cupDepth: 0.18,
            curlTip: 0.46,
            ruffle: 0.05,
            twist: 0.0,
          },
          {
            count: 3,
            length: 1.92,
            width: 1.02,
            tilt: 1.08,
            yOffset: -0.02,
            radiusOffset: 0.16,
            cupDepth: 0.16,
            curlTip: 0.54,
            ruffle: 0.055,
            twist: 0.0,
          },
        ],
        stamenCount: 6,
        stamenRadius: 0.24,
        stamenHeight: 0.85,
        pistilType: "slender",
        stemLength: 2.2,
        stemCurve: 0.2,
        sepalCount: 3,
      };

    case "iris":
      return {
        whorls: [
          // 3 upright standards
          {
            count: 3,
            length: 1.45,
            width: 0.88,
            tilt: 0.26,
            yOffset: 0.16,
            radiusOffset: 0.12,
            cupDepth: 0.26,
            curlTip: -0.1,
            ruffle: 0.08,
            twist: 0.1,
            isStandard: true,
          },
          // 3 arching falls
          {
            count: 3,
            length: 1.65,
            width: 0.98,
            tilt: 1.38,
            yOffset: 0.0,
            radiusOffset: 0.16,
            cupDepth: 0.14,
            curlTip: 0.52,
            ruffle: 0.09,
            twist: 0.0,
          },
        ],
        stamenCount: 9,
        stamenRadius: 0.18,
        stamenHeight: 0.28,
        pistilType: "bearded",
        stemLength: 2.1,
        stemCurve: 0.15,
        sepalCount: 3,
      };

    case "jasmine":
    default:
      return {
        whorls: [
          {
            count: 9,
            length: 1.58,
            width: 0.44,
            tilt: 1.28,
            yOffset: 0.05,
            radiusOffset: 0.14,
            cupDepth: 0.09,
            curlTip: 0.22,
            ruffle: 0.02,
            twist: 0.16,
          },
          {
            count: 5,
            length: 1.12,
            width: 0.36,
            tilt: 0.88,
            yOffset: 0.09,
            radiusOffset: 0.1,
            cupDepth: 0.1,
            curlTip: 0.12,
            ruffle: 0.015,
            twist: -0.12,
          },
        ],
        stamenCount: 12,
        stamenRadius: 0.14,
        stamenHeight: 0.2,
        pistilType: "slender",
        stemLength: 2.0,
        stemCurve: 0.25,
        sepalCount: 5,
      };
  }
}
