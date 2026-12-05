"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { LocalEnvironment } from "./LocalEnvironment";
import { ProceduralFlower } from "./ProceduralFlower";
import { AtmosphericParticles } from "./AtmosphericParticles";
import { VolumetricLightShafts } from "./VolumetricLightShafts";
import { CinematicPostProcessing } from "./CinematicPostProcessing";
import { getVolumetricHaloTexture } from "@/lib/proceduralTextures";
import { HERO_FLOWER_PALETTE } from "@/data/flowers";

interface HeroSceneContentProps {
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  detail: "high" | "medium";
  particleMultiplier: number;
  isNocturnal: boolean;
}

function HeroSceneContent({
  scrollProgressRef,
  reducedMotion,
  detail,
  particleMultiplier,
  isNocturnal,
}: HeroSceneContentProps) {
  const flowerGroupRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Sprite>(null);
  const haloTexture = useMemo(() => getVolumetricHaloTexture(), []);
  const bloomRef = useRef(0.72);

  useFrame((state) => {
    const scroll = scrollProgressRef.current;
    const t = state.clock.getElapsedTime();

    bloomRef.current = THREE.MathUtils.lerp(
      bloomRef.current,
      0.68 + scroll * 0.42,
      0.08
    );

    if (!reducedMotion) {
      const targetCamX = state.pointer.x * 0.45 + Math.sin(t * 0.18) * 0.18;
      const targetCamY = 0.65 + state.pointer.y * 0.28 + Math.cos(t * 0.14) * 0.1;
      const targetCamZ = 6.35 - scroll * 1.15;

      state.camera.position.x = THREE.MathUtils.lerp(
        state.camera.position.x,
        targetCamX,
        0.035
      );
      state.camera.position.y = THREE.MathUtils.lerp(
        state.camera.position.y,
        targetCamY,
        0.035
      );
      state.camera.position.z = THREE.MathUtils.lerp(
        state.camera.position.z,
        targetCamZ,
        0.05
      );
      state.camera.lookAt(0, 0.1 - scroll * 0.15, 0);

      if (flowerGroupRef.current) {
        flowerGroupRef.current.rotation.y =
          t * 0.08 + state.pointer.x * 0.18 + scroll * 0.55;
        flowerGroupRef.current.rotation.x =
          0.32 + state.pointer.y * 0.08 - scroll * 0.18;
      }

      if (haloRef.current) {
        const pulse = 7.2 + Math.sin(t * 0.6) * 0.3;
        haloRef.current.scale.set(pulse, pulse, 1);
      }
    } else {
      state.camera.position.set(0, 0.55, 6.35);
      state.camera.lookAt(0, 0.1, 0);
    }
  });

  const particleCount = Math.max(36, Math.round(120 * particleMultiplier));
  const bgColor = "#080B09";

  return (
    <>
      <color attach="background" args={[bgColor]} />
      <fogExp2 attach="fog" args={[bgColor, 0.082]} />

      <ambientLight intensity={0.34} color="#263D30" />
      <hemisphereLight args={["#D6C6A9", "#263D30", 0.35]} />
      <spotLight
        position={[3.2, 5.8, 4.5]}
        angle={0.5}
        penumbra={0.95}
        intensity={42}
        color="#FFF5E4"
        castShadow
      />
      <pointLight
        position={[0, 1.4, -2.5]}
        intensity={24}
        color={isNocturnal ? "#D9CFC0" : "#D6C6A9"}
      />
      <pointLight
        position={[-3.2, -1.2, 2.0]}
        intensity={10}
        color={isNocturnal ? "#17251D" : "#596B45"}
      />
      <pointLight
        position={[2.8, -0.4, 1.8]}
        intensity={10}
        color={isNocturnal ? "#823E48" : "#A85F67"}
      />

      <sprite ref={haloRef} position={[0, 0.35, -1.6]} scale={[7.2, 7.2, 1]}>
        <spriteMaterial
          map={haloTexture}
          color={isNocturnal ? "#D9CFC0" : "#D4AE5E"}
          transparent
          opacity={0.58}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>

      <group ref={flowerGroupRef} position={[0, -0.08, 0]} rotation={[0.32, 0.2, 0]}>
        <ProceduralFlower
          species="hero-white"
          palette={HERO_FLOWER_PALETTE}
          bloomProgress={0.85}
          detail={detail}
          reducedMotion={reducedMotion}
          scale={1.1}
          showStem
          breathSpeed={0.85}
        />
      </group>

      <AtmosphericParticles
        count={particleCount}
        spread={[11, 7, 7]}
        color={isNocturnal ? "#D9CFC0" : "#D4AE5E"}
        size={0.085}
        speed={0.2}
        opacity={0.62}
        additive
        reducedMotion={reducedMotion}
      />

      <VolumetricLightShafts
        color={isNocturnal ? "#D9CFC0" : "#D4AE5E"}
        opacity={0.14}
        position={[0.5, 2.4, -0.8]}
        rotation={[0.15, 0, -0.18]}
        scale={[2.8, 6.8, 2.8]}
        reducedMotion={reducedMotion}
      />

      <LocalEnvironment />

      <CinematicPostProcessing
        enableDof={detail === "high"}
        isNocturnal
        focusDistance={0.016}
      />
    </>
  );
}

export interface HeroFlowerCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  isInView: boolean;
  reducedMotion: boolean;
  dpr: [number, number];
  detail: "high" | "medium";
  particleMultiplier: number;
  isNocturnal?: boolean;
}

export const HeroFlowerCanvas: React.FC<HeroFlowerCanvasProps> = ({
  scrollProgressRef,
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
      camera={{ position: [0, 0.55, 6.35], fov: 42, near: 0.1, far: 40 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.04,
      }}
      className="h-full w-full"
    >
      <HeroSceneContent
        scrollProgressRef={scrollProgressRef}
        reducedMotion={reducedMotion}
        detail={detail}
        particleMultiplier={particleMultiplier}
        isNocturnal={isNocturnal}
      />
    </Canvas>
  );
};
