"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ProceduralFlower } from "./ProceduralFlower";
import { AtmosphericParticles } from "./AtmosphericParticles";
import { VolumetricLightShafts } from "./VolumetricLightShafts";
import { CinematicPostProcessing } from "./CinematicPostProcessing";
import { LocalEnvironment } from "./LocalEnvironment";
import { getVolumetricHaloTexture } from "@/lib/proceduralTextures";
import { HERO_FLOWER_PALETTE } from "@/data/flowers";

interface ScrollStageContentProps {
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  detail: "high" | "medium";
  particleMultiplier: number;
}

const KEYFRAMES = [
  {
    t: 0.0,
    cam: new THREE.Vector3(0, 0.55, 6.35),
    look: new THREE.Vector3(0, 0.1, 0),
    flowerPos: new THREE.Vector3(0, 0.18, 0),
    flowerRot: new THREE.Euler(0.32, 0.15, 0),
    bloom: 0.92,
  },
  {
    t: 0.36,
    cam: new THREE.Vector3(-1.95, 1.35, 4.1),
    look: new THREE.Vector3(-0.65, 0.18, 0),
    flowerPos: new THREE.Vector3(0.55, -0.1, 0),
    flowerRot: new THREE.Euler(0.48, 1.35, 0.12),
    bloom: 1.02,
  },
  {
    t: 0.7,
    cam: new THREE.Vector3(1.45, -0.55, 2.95),
    look: new THREE.Vector3(0.25, 0.3, 0),
    flowerPos: new THREE.Vector3(-0.35, 0.05, 0),
    flowerRot: new THREE.Euler(0.18, 2.65, -0.1),
    bloom: 1.12,
  },
  {
    t: 1.0,
    cam: new THREE.Vector3(0, 2.15, 6.2),
    look: new THREE.Vector3(0, -0.15, 0),
    flowerPos: new THREE.Vector3(0, -0.25, 0),
    flowerRot: new THREE.Euler(0.55, 3.85, 0),
    bloom: 0.95,
  },
];

// Pre-allocated scratch vectors for zero-GC useFrame animation
const scratchCam = new THREE.Vector3();
const scratchLook = new THREE.Vector3();
const scratchFlowerPos = new THREE.Vector3();

function ScrollStageContent({
  scrollProgressRef,
  reducedMotion,
  detail,
  particleMultiplier,
}: ScrollStageContentProps) {
  const flowerGroupRef = useRef<THREE.Group>(null);
  const wireframeGroupRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Sprite>(null);
  const bloomRef = useRef(0.74);
  const lookVec = useMemo(() => new THREE.Vector3(0, 0.22, 0), []);
  const haloTexture = useMemo(() => getVolumetricHaloTexture(), []);

  const contourRingGeo = useMemo(() => new THREE.RingGeometry(1.65, 1.675, 64), []);
  const outerRingGeo = useMemo(() => new THREE.RingGeometry(2.35, 2.365, 64), []);
  const wildRoseLineMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#A85F67"),
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      }),
    []
  );
  const goldLineMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#D4AE5E"),
        transparent: true,
        opacity: 0.3,
        side: THREE.DoubleSide,
      }),
    []
  );

  useEffect(() => {
    return () => {
      contourRingGeo.dispose();
      outerRingGeo.dispose();
      wildRoseLineMat.dispose();
      goldLineMat.dispose();
    };
  }, [contourRingGeo, outerRingGeo, wildRoseLineMat, goldLineMat]);

  useFrame((state) => {
    const p = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    let idx = 0;
    while (idx < KEYFRAMES.length - 2 && p > KEYFRAMES[idx + 1].t) {
      idx++;
    }
    const a = KEYFRAMES[idx];
    const b = KEYFRAMES[idx + 1];
    const span = Math.max(0.0001, b.t - a.t);
    const local = THREE.MathUtils.smoothstep((p - a.t) / span, 0, 1);

    scratchCam.copy(a.cam).lerp(b.cam, local);
    scratchLook.copy(a.look).lerp(b.look, local);
    scratchFlowerPos.copy(a.flowerPos).lerp(b.flowerPos, local);

    const rotX = THREE.MathUtils.lerp(a.flowerRot.x, b.flowerRot.x, local);
    const rotY = THREE.MathUtils.lerp(a.flowerRot.y, b.flowerRot.y, local);
    const rotZ = THREE.MathUtils.lerp(a.flowerRot.z, b.flowerRot.z, local);
    const targetBloom = THREE.MathUtils.lerp(a.bloom, b.bloom, local);

    bloomRef.current = THREE.MathUtils.lerp(bloomRef.current, targetBloom, 0.1);

    if (!reducedMotion) {
      const t = state.clock.getElapsedTime();
      const mx = state.pointer.x;
      const my = state.pointer.y;

      state.camera.position.x = THREE.MathUtils.lerp(
        state.camera.position.x,
        scratchCam.x + mx * 0.55 + Math.sin(t * 0.22) * 0.14,
        0.08
      );
      state.camera.position.y = THREE.MathUtils.lerp(
        state.camera.position.y,
        scratchCam.y + my * 0.35 + Math.cos(t * 0.18) * 0.08,
        0.08
      );
      state.camera.position.z = THREE.MathUtils.lerp(
        state.camera.position.z,
        scratchCam.z,
        0.08
      );

      scratchLook.x += mx * 0.12;
      scratchLook.y += my * 0.08;
      lookVec.lerp(scratchLook, 0.08);
      state.camera.lookAt(lookVec);

      if (flowerGroupRef.current) {
        flowerGroupRef.current.position.lerp(scratchFlowerPos, 0.08);
        flowerGroupRef.current.rotation.x = THREE.MathUtils.lerp(
          flowerGroupRef.current.rotation.x,
          rotX + my * 0.12,
          0.08
        );
        flowerGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          flowerGroupRef.current.rotation.y,
          rotY + t * 0.1 + mx * 0.28,
          0.08
        );
        flowerGroupRef.current.rotation.z = THREE.MathUtils.lerp(
          flowerGroupRef.current.rotation.z,
          rotZ,
          0.08
        );
      }

      if (wireframeGroupRef.current) {
        wireframeGroupRef.current.rotation.z = t * 0.07;
        wireframeGroupRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.2) * 0.06;
      }

      if (haloRef.current) {
        const pulse = 7.4 + Math.sin(t * 0.65) * 0.35;
        haloRef.current.scale.set(pulse, pulse, 1);
      }
    } else {
      state.camera.position.copy(scratchCam);
      state.camera.lookAt(scratchLook);
      if (flowerGroupRef.current) {
        flowerGroupRef.current.position.copy(scratchFlowerPos);
        flowerGroupRef.current.rotation.set(
          rotX,
          rotY,
          rotZ
        );
      }
    }
  });

  const particleCount = Math.max(32, Math.round(96 * particleMultiplier));

  return (
    <>
      <color attach="background" args={["#080B09"]} />
      <fogExp2 attach="fog" args={["#080B09", 0.078]} />

      <ambientLight intensity={0.34} color="#263D30" />
      <hemisphereLight args={["#D6C6A9", "#263D30", 0.35]} />
      <spotLight
        position={[3.4, 5.8, 4.4]}
        angle={0.5}
        penumbra={0.95}
        intensity={44}
        color="#FFF5E4"
      />
      <pointLight position={[0, 1.4, -2.5]} intensity={24} color="#D6C6A9" />
      <pointLight position={[-3.2, -1.2, 2.0]} intensity={10} color="#596B45" />
      <pointLight position={[2.8, -0.4, 1.8]} intensity={12} color="#A85F67" />

      <gridHelper
        args={[22, 24, "#263D30", "#132018"]}
        position={[0, -2.1, 0]}
      />

      <sprite ref={haloRef} position={[0, 0.35, -1.8]} scale={[7.4, 7.4, 1]}>
        <spriteMaterial
          map={haloTexture}
          color="#D4AE5E"
          transparent
          opacity={0.52}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>

      <group ref={flowerGroupRef}>
        <ProceduralFlower
          species="hero-white"
          palette={HERO_FLOWER_PALETTE}
          bloomProgress={0.92}
          bloomProgressRef={bloomRef}
          detail={detail}
          reducedMotion={reducedMotion}
          scale={1.1}
          showStem
          breathSpeed={0.85}
        />

        <group ref={wireframeGroupRef} position={[0, -0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh geometry={contourRingGeo} material={wildRoseLineMat} />
          <mesh geometry={outerRingGeo} material={goldLineMat} />
        </group>
      </group>

      <AtmosphericParticles
        count={particleCount}
        spread={[12, 7.5, 8]}
        color="#D4AE5E"
        size={0.085}
        speed={0.22}
        opacity={0.62}
        additive
        reducedMotion={reducedMotion}
      />

      <VolumetricLightShafts
        color="#D4AE5E"
        opacity={0.14}
        position={[0.5, 2.5, -0.8]}
        rotation={[0.15, 0, -0.18]}
        scale={[2.8, 7.0, 2.8]}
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

export interface ScrollBotanicalStageProps {
  scrollProgressRef: React.MutableRefObject<number>;
  isInView: boolean;
  reducedMotion: boolean;
  dpr: [number, number];
  detail: "high" | "medium";
  particleMultiplier: number;
}

export const ScrollBotanicalStage: React.FC<ScrollBotanicalStageProps> = ({
  scrollProgressRef,
  isInView,
  reducedMotion,
  dpr,
  detail,
  particleMultiplier,
}) => {
  return (
    <Canvas
      dpr={dpr}
      frameloop={isInView ? (reducedMotion ? "demand" : "always") : "never"}
      camera={{ position: [0, 0.55, 6.35], fov: 42, near: 0.1, far: 45 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      className="h-full w-full"
    >
      <ScrollStageContent
        scrollProgressRef={scrollProgressRef}
        reducedMotion={reducedMotion}
        detail={detail}
        particleMultiplier={particleMultiplier}
      />
    </Canvas>
  );
};
