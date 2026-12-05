"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { LocalEnvironment } from "./LocalEnvironment";
import { ProceduralFlower } from "./ProceduralFlower";
import { VolumetricLightShafts } from "./VolumetricLightShafts";
import { CinematicPostProcessing } from "./CinematicPostProcessing";
import { createPetalGeometry } from "@/lib/flowerGeometry";
import {
  getGlowParticleTexture,
  getPetalVeinTexture,
} from "@/lib/proceduralTextures";
import { HERO_FLOWER_PALETTE } from "@/data/flowers";

interface DriftingPetalSpec {
  angle: number;
  phase: number;
  radius: number;
  driftSpeed: number;
  spinSpeed: number;
}

function ClosingSceneContent({
  reducedMotion,
  detail,
  particleMultiplier,
  isNocturnal,
}: {
  reducedMotion: boolean;
  detail: "high" | "medium";
  particleMultiplier: number;
  isNocturnal: boolean;
}) {
  const flowerRef = useRef<THREE.Group>(null);
  const fallingPetalRefs = useRef<(THREE.Mesh | null)[]>([]);
  const particleRef = useRef<THREE.Points>(null);

  const veinTexture = useMemo(() => getPetalVeinTexture(), []);
  const glowTexture = useMemo(() => getGlowParticleTexture(), []);

  const detachedGeometry = useMemo(() => {
    return createPetalGeometry({
      species: "hero-white",
      length: 1.05,
      width: 0.65,
      cupDepth: 0.18,
      curlTip: 0.22,
      ruffle: 0.04,
      seed: 11.4,
      palette: HERO_FLOWER_PALETTE,
      detail,
    });
  }, [detail]);

  const detachedMaterials = useMemo(() => {
    return Array.from({ length: 10 }).map(
      () =>
        new THREE.MeshPhysicalMaterial({
          vertexColors: true,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.88,
          roughness: 0.42,
          sheen: 0.85,
          sheenColor: new THREE.Color("#D6C6A9"),
          roughnessMap: veinTexture,
          emissive: new THREE.Color(isNocturnal ? "#D9CFC0" : "#A85F67"),
          emissiveIntensity: 0.08,
        })
    );
  }, [veinTexture, isNocturnal]);

  const driftingPetals: DriftingPetalSpec[] = useMemo(() => {
    return Array.from({ length: 10 }).map((_, idx) => ({
      angle: (idx / 10) * Math.PI * 2,
      phase: idx * 0.1,
      radius: 0.62 + (idx % 3) * 0.12,
      driftSpeed: 0.12 + (idx % 4) * 0.015,
      spinSpeed: (idx % 2 === 0 ? 1 : -1) * (0.4 + (idx % 3) * 0.12),
    }));
  }, []);

  const particleCount = Math.max(40, Math.round(130 * particleMultiplier));
  const { particleSeeds, particleGeo, particleMat } = useMemo(() => {
    const arr = new Float32Array(particleCount * 3);
    const seeds = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const a = (i / particleCount) * Math.PI * 2;
      const r = 0.2 + ((i * 17) % 100) / 38;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = (((i * 23) % 100) / 100 - 0.5) * 4.5;
      arr[i * 3 + 2] = Math.sin(a) * r;

      seeds[i * 3] = a;
      seeds[i * 3 + 1] = ((i * 31) % 100) / 100;
      seeds[i * 3 + 2] = r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));

    const mat = new THREE.PointsMaterial({
      color: new THREE.Color(isNocturnal ? "#D9CFC0" : "#D4AE5E"),
      size: 0.095,
      map: glowTexture,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    return { particleSeeds: seeds, particleGeo: geo, particleMat: mat };
  }, [particleCount, glowTexture, isNocturnal]);

  useEffect(() => {
    return () => {
      detachedGeometry.dispose();
      detachedMaterials.forEach((m) => m.dispose());
      particleGeo.dispose();
      particleMat.dispose();
    };
  }, [detachedGeometry, detachedMaterials, particleGeo, particleMat]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();

    if (flowerRef.current) {
      flowerRef.current.rotation.y = t * 0.09;
    }

    driftingPetals.forEach((spec, idx) => {
      const mesh = fallingPetalRefs.current[idx];
      const mat = detachedMaterials[idx];
      if (!mesh || !mat) return;

      const cycle = (t * spec.driftSpeed + spec.phase) % 1;
      const easeOut = 1 - Math.pow(1 - cycle, 2);

      const radial = spec.radius + easeOut * 2.4;
      const angle = spec.angle + cycle * 0.85;
      mesh.position.set(
        Math.cos(angle) * radial,
        0.15 - easeOut * 2.3 + Math.sin(cycle * Math.PI * 2) * 0.16,
        Math.sin(angle) * radial
      );
      mesh.rotation.set(
        0.95 + cycle * 1.4,
        angle + cycle * spec.spinSpeed,
        Math.sin(t + idx) * 0.4
      );
      const scale = Math.max(0.15, 1 - cycle * 0.78);
      mesh.scale.setScalar(scale);

      mat.opacity =
        cycle < 0.15
          ? (cycle / 0.15) * 0.85
          : Math.max(0, (1 - cycle) / 0.85) * 0.85;
    });

    if (particleRef.current) {
      const attr = particleRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        const angle = particleSeeds[i * 3];
        const offset = particleSeeds[i * 3 + 1];
        const r = particleSeeds[i * 3 + 2];
        const cycle = (t * 0.09 + offset) % 1;

        arr[i * 3] = Math.cos(angle + cycle * 0.6) * (r + cycle * 1.1);
        arr[i * 3 + 1] = -1.6 + cycle * 4.4;
        arr[i * 3 + 2] = Math.sin(angle + cycle * 0.6) * (r + cycle * 1.1);
      }
      attr.needsUpdate = true;
    }
  });

  const bg = isNocturnal ? "#080B09" : "#263D30";

  return (
    <>
      <color attach="background" args={[bg]} />
      <fogExp2 attach="fog" args={[bg, isNocturnal ? 0.11 : 0.095]} />

      <ambientLight
        intensity={isNocturnal ? 0.24 : 0.42}
        color={isNocturnal ? "#17251D" : "#596B45"}
      />
      <hemisphereLight
        args={[
          isNocturnal ? "#D9CFC0" : "#D6C6A9",
          isNocturnal ? "#17251D" : "#263D30",
          isNocturnal ? 0.28 : 0.45,
        ]}
      />
      <spotLight
        position={[0, 5.2, 3.8]}
        angle={0.48}
        penumbra={1}
        intensity={isNocturnal ? 26 : 36}
        color="#D6C6A9"
      />
      <pointLight
        position={[0, 0.5, -2.2]}
        intensity={isNocturnal ? 14 : 18}
        color={isNocturnal ? "#D9CFC0" : "#A85F67"}
      />

      <group ref={flowerRef} position={[0, 0.2, 0]} rotation={[0.38, 0, 0]}>
        <ProceduralFlower
          species="hero-white"
          palette={HERO_FLOWER_PALETTE}
          bloomProgress={0.95}
          detail={detail}
          reducedMotion={reducedMotion}
          scale={0.85}
          showStem
          breathSpeed={0.6}
        />
      </group>

      {driftingPetals.map((_, idx) => (
        <mesh
          key={`released-petal-${idx}`}
          ref={(el) => {
            fallingPetalRefs.current[idx] = el;
          }}
          geometry={detachedGeometry}
          material={detachedMaterials[idx]}
        />
      ))}

      <points ref={particleRef} geometry={particleGeo} material={particleMat} />

      <VolumetricLightShafts
        color={isNocturnal ? "#D9CFC0" : "#D4AE5E"}
        opacity={0.12}
        position={[0, 2.5, -0.6]}
        rotation={[0.08, 0, 0]}
        scale={[2.2, 6.2, 2.2]}
        reducedMotion={reducedMotion}
      />

      <LocalEnvironment />

      <CinematicPostProcessing
        enableDof={detail === "high"}
        isNocturnal
        focusDistance={0.018}
      />
    </>
  );
}

export interface ClosingBloomCanvasProps {
  isInView: boolean;
  reducedMotion: boolean;
  dpr: [number, number];
  detail: "high" | "medium";
  particleMultiplier: number;
  isNocturnal?: boolean;
}

export const ClosingBloomCanvas: React.FC<ClosingBloomCanvasProps> = ({
  isInView,
  reducedMotion,
  dpr,
  detail,
  particleMultiplier,
  isNocturnal = false,
}) => {
  return (
    <Canvas
      dpr={dpr}
      frameloop={isInView ? (reducedMotion ? "demand" : "always") : "never"}
      camera={{ position: [0, 0.55, 5.2], fov: 40, near: 0.1, far: 30 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.02,
      }}
      className="h-full w-full"
    >
      <ClosingSceneContent
        reducedMotion={reducedMotion}
        detail={detail}
        particleMultiplier={particleMultiplier}
        isNocturnal={isNocturnal}
      />
    </Canvas>
  );
};
