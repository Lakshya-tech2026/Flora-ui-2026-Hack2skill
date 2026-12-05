"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { FlowerPalette, FlowerSpecies } from "@/types/flora";
import { createPetalGeometry, getSpeciesBlueprint } from "@/lib/flowerGeometry";
import { getPetalVeinTexture } from "@/lib/proceduralTextures";
import { HERO_FLOWER_PALETTE } from "@/data/flowers";

export interface ProceduralFlowerProps {
  species: FlowerSpecies;
  palette?: FlowerPalette;
  bloomProgress?: number; // 0 (closed bud) -> 1 (open bloom)
  bloomProgressRef?: React.MutableRefObject<number>;
  detail?: "high" | "medium";
  reducedMotion?: boolean;
  hovered?: boolean;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  showStem?: boolean;
  breathSpeed?: number;
}

const DEFAULT_PALETTES: Record<FlowerSpecies, FlowerPalette> = {
  "hero-white": HERO_FLOWER_PALETTE,
  rose: {
    base: "#2F0E16",
    mid: "#823E48",
    tip: "#B96C75",
    core: "#47141E",
    glow: "#9E4C58",
    attenuation: "#68232E",
  },
  lotus: {
    base: "#D9CFC0",
    mid: "#E8DDD1",
    tip: "#C78B95",
    core: "#D8B467",
    glow: "#E5C7C0",
    attenuation: "#D6B2AC",
  },
  "forget-me-not": {
    base: "#D8E4EE",
    mid: "#87A7C7",
    tip: "#698BAE",
    core: "#E3C26E",
    glow: "#97B8D9",
    attenuation: "#7496BA",
  },
  sunflower: {
    base: "#9E6420",
    mid: "#D79E3B",
    tip: "#EEC86E",
    core: "#2C1B10",
    glow: "#E0AE4B",
    attenuation: "#B97D28",
  },
  lily: {
    base: "#C8C1AE",
    mid: "#EFE8DC",
    tip: "#FAF6EE",
    core: "#B67E44",
    glow: "#EFE7D6",
    attenuation: "#CFC4B0",
  },
  iris: {
    base: "#3B3156",
    mid: "#6C5E96",
    tip: "#9E91C4",
    core: "#CFA355",
    glow: "#8677B2",
    attenuation: "#504473",
  },
  jasmine: {
    base: "#C3CEBC",
    mid: "#F0ECE2",
    tip: "#FCF9F2",
    core: "#D8D6A8",
    glow: "#E6EFE2",
    attenuation: "#BDCBB9",
  },
};

export const ProceduralFlower: React.FC<ProceduralFlowerProps> = ({
  species,
  palette,
  bloomProgress = 1,
  bloomProgressRef,
  detail = "high",
  reducedMotion = false,
  hovered = false,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  showStem = true,
  breathSpeed = 1,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const petalRefs = useRef<(THREE.Group | null)[]>([]);

  const activePalette = palette ?? DEFAULT_PALETTES[species];
  const blueprint = useMemo(() => getSpeciesBlueprint(species), [species]);

  const veinTexture = useMemo(() => getPetalVeinTexture(), []);

  // Build unique petal geometries per whorl & petal index
  const petalInstances = useMemo(() => {
    const items: Array<{
      geometry: THREE.BufferGeometry;
      angle: number;
      baseTilt: number;
      radiusOffset: number;
      yOffset: number;
      twist: number;
      whorlIdx: number;
      seed: number;
    }> = [];

    blueprint.whorls.forEach((whorl, wIdx) => {
      const phaseShift = (wIdx * Math.PI) / Math.max(1, whorl.count);
      for (let i = 0; i < whorl.count; i++) {
        const angle = (i / whorl.count) * Math.PI * 2 + phaseShift;
        const seed = wIdx * 17.3 + i * 3.7;
        const geometry = createPetalGeometry({
          species,
          length: whorl.length,
          width: whorl.width,
          cupDepth: whorl.cupDepth,
          curlTip: whorl.curlTip,
          ruffle: whorl.ruffle,
          seed,
          palette: activePalette,
          detail,
          isStandard: whorl.isStandard,
        });

        items.push({
          geometry,
          angle,
          baseTilt: whorl.tilt,
          radiusOffset: whorl.radiusOffset,
          yOffset: whorl.yOffset,
          twist: whorl.twist,
          whorlIdx: wIdx,
          seed,
        });
      }
    });

    return items;
  }, [blueprint, species, activePalette, detail]);

  // Translucent physical petal material
  const petalMaterial = useMemo(() => {
    const isDark = species === "rose" || species === "iris";
    return new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      roughness: isDark ? 0.5 : 0.38,
      metalness: 0.02,
      ior: 1.38,
      iridescence: 0.14,
      iridescenceIOR: 1.32,
      sheen: 0.95,
      sheenRoughness: 0.42,
      sheenColor: new THREE.Color(activePalette.tip),
      clearcoat: 0.08,
      clearcoatRoughness: 0.65,
      roughnessMap: veinTexture,
      bumpMap: veinTexture,
      bumpScale: 0.016,
      envMapIntensity: 1.15,
      emissive: new THREE.Color(activePalette.glow),
      emissiveIntensity: hovered ? 0.22 : 0.075,
    });
  }, [species, activePalette, veinTexture, hovered]);

  // Stem curved tube geometry
  const stemGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.05, 0),
      new THREE.Vector3(
        blueprint.stemCurve * 0.4,
        -blueprint.stemLength * 0.35,
        0.06
      ),
      new THREE.Vector3(
        -blueprint.stemCurve * 0.25,
        -blueprint.stemLength * 0.72,
        -0.04
      ),
      new THREE.Vector3(0, -blueprint.stemLength, 0),
    ]);
    return new THREE.TubeGeometry(curve, detail === "high" ? 24 : 12, 0.048, 10, false);
  }, [blueprint.stemCurve, blueprint.stemLength, detail]);

  const stemMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color("#344B3A"),
      roughness: 0.68,
      metalness: 0.04,
    });
  }, []);

  const stamenMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(activePalette.core),
      emissive: new THREE.Color(activePalette.core),
      emissiveIntensity: 0.35,
      roughness: 0.4,
    });
  }, [activePalette.core]);

  // Sunflower phyllotaxis florets
  const sunflowerFlorets = useMemo(() => {
    if (blueprint.pistilType !== "disc") return [];
    const count = detail === "high" ? 96 : 48;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const list: Array<{ x: number; y: number; z: number; s: number }> = [];
    for (let i = 0; i < count; i++) {
      const r = 0.44 * Math.sqrt(i / count);
      const theta = i * goldenAngle;
      list.push({
        x: Math.cos(theta) * r,
        y: 0.06 + (1 - r / 0.45) * 0.08,
        z: Math.sin(theta) * r,
        s: 0.028 + (1 - r / 0.5) * 0.015,
      });
    }
    return list;
  }, [blueprint.pistilType, detail]);

  // Stamen positions
  const stamens = useMemo(() => {
    const arr: Array<{ angle: number; tilt: number; height: number; r: number }> = [];
    for (let i = 0; i < blueprint.stamenCount; i++) {
      const angle = (i / Math.max(1, blueprint.stamenCount)) * Math.PI * 2;
      const ring = i % 2 === 0 ? 1 : 0.72;
      arr.push({
        angle,
        tilt: 0.25 + (i % 3) * 0.08,
        height: blueprint.stamenHeight * (0.85 + (i % 2) * 0.2),
        r: blueprint.stamenRadius * ring,
      });
    }
    return arr;
  }, [blueprint.stamenCount, blueprint.stamenHeight, blueprint.stamenRadius]);

  // Dispose geometries & materials properly
  useEffect(() => {
    return () => {
      petalInstances.forEach((p) => p.geometry.dispose());
    };
  }, [petalInstances]);

  useEffect(() => {
    return () => {
      petalMaterial.dispose();
    };
  }, [petalMaterial]);

  useEffect(() => {
    return () => {
      stemGeometry.dispose();
      stemMaterial.dispose();
      stamenMaterial.dispose();
    };
  }, [stemGeometry, stemMaterial, stamenMaterial]);

  // Natural continuous botanical breathing & hover glow
  useFrame((state) => {
    if (reducedMotion || !rootRef.current) return;
    const t = state.clock.getElapsedTime() * breathSpeed;

    rootRef.current.rotation.z = Math.sin(t * 0.45) * 0.025;
    rootRef.current.position.y = position[1] + Math.sin(t * 0.7) * 0.04;

    const rawBloom = bloomProgressRef ? bloomProgressRef.current : bloomProgress;
    const clampedBloom = THREE.MathUtils.clamp(rawBloom, 0.08, 1.18);
    const hoverExpand = hovered ? 0.08 : 0;

    petalRefs.current.forEach((group, idx) => {
      if (!group) return;
      const spec = petalInstances[idx];
      if (!spec) return;
      const wave = Math.sin(t * 0.9 + spec.seed) * 0.032;
      const targetTilt =
        spec.baseTilt * (0.28 + 0.72 * clampedBloom) + wave + hoverExpand;
      group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetTilt, 0.08);
    });
  });

  return (
    <group
      ref={rootRef}
      position={position}
      rotation={rotation}
      scale={scale}
    >
      {/* Petals */}
      {petalInstances.map((item, idx) => (
        <group
          key={`${species}-petal-${idx}`}
          rotation={[0, item.angle, 0]}
          position={[0, item.yOffset, 0]}
        >
          <group
            ref={(el) => {
              petalRefs.current[idx] = el;
            }}
            position={[0, 0, item.radiusOffset]}
            rotation={[
              item.baseTilt * (0.28 + 0.72 * bloomProgress),
              0,
              item.twist,
            ]}
          >
            <mesh
              geometry={item.geometry}
              material={petalMaterial}
              castShadow
              receiveShadow
            />
          </group>
        </group>
      ))}

      {/* Calyx / Sepals */}
      {Array.from({ length: blueprint.sepalCount }).map((_, idx) => {
        const angle = (idx / blueprint.sepalCount) * Math.PI * 2;
        return (
          <group key={`sepal-${idx}`} rotation={[0, angle, 0]}>
            <mesh
              position={[0, -0.06, 0.16]}
              rotation={[1.38, 0, 0]}
              scale={[0.16, 0.42, 0.08]}
              material={stemMaterial}
            >
              <coneGeometry args={[0.5, 1, 6]} />
            </mesh>
          </group>
        );
      })}

      {/* Receptacle & Pistil Core */}
      <mesh position={[0, -0.02, 0]} material={stemMaterial}>
        <sphereGeometry args={[0.18, 16, 12]} />
      </mesh>

      {blueprint.pistilType === "disc" ? (
        <group>
          <mesh position={[0, 0.04, 0]} material={stamenMaterial}>
            <cylinderGeometry args={[0.46, 0.36, 0.1, 24]} />
          </mesh>
          {sunflowerFlorets.map((fl, i) => (
            <mesh
              key={`floret-${i}`}
              position={[fl.x, fl.y, fl.z]}
              material={stamenMaterial}
            >
              <sphereGeometry args={[fl.s, 6, 6]} />
            </mesh>
          ))}
        </group>
      ) : blueprint.pistilType === "pod" ? (
        <mesh position={[0, 0.08, 0]} material={stamenMaterial}>
          <cylinderGeometry args={[0.22, 0.12, 0.16, 16]} />
        </mesh>
      ) : (
        <mesh position={[0, 0.14, 0]} material={stamenMaterial}>
          <sphereGeometry args={[0.11, 14, 14]} />
        </mesh>
      )}

      {/* Stamens */}
      {stamens.map((st, idx) => (
        <group key={`stamen-${idx}`} rotation={[0, st.angle, 0]}>
          <group position={[0, 0.04, st.r * 0.5]} rotation={[st.tilt, 0, 0]}>
            <mesh position={[0, st.height * 0.5, 0]} material={stamenMaterial}>
              <cylinderGeometry args={[0.008, 0.012, st.height, 6]} />
            </mesh>
            <mesh position={[0, st.height, 0]} material={stamenMaterial}>
              <sphereGeometry args={[0.026, 8, 8]} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Curved Stem */}
      {showStem && (
        <mesh geometry={stemGeometry} material={stemMaterial} />
      )}
    </group>
  );
};
