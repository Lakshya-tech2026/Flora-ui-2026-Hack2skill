"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { FlowerPalette, FlowerSpecies } from "@/types/flora";
import { FlowerModel } from "./GLBFFlowerModel";
import { AtmosphericParticles } from "./AtmosphericParticles";
import { VolumetricLightShafts } from "./VolumetricLightShafts";
import { CinematicPostProcessing } from "./CinematicPostProcessing";
import { LocalEnvironment } from "./LocalEnvironment";
import { getVolumetricHaloTexture } from "@/lib/proceduralTextures";

const STAGE_KEYFRAMES = [
  {
    t: 0.0,
    cam: new THREE.Vector3(0, 0.72, 4.45),
    look: new THREE.Vector3(0, 0.12, 0),
    rot: new THREE.Euler(0.32, 0.1, 0),
    bloom: 0.85,
  },
  {
    t: 0.35,
    cam: new THREE.Vector3(-1.45, 1.15, 3.65),
    look: new THREE.Vector3(0, 0.18, 0),
    rot: new THREE.Euler(0.45, 1.25, 0.08),
    bloom: 1.0,
  },
  {
    t: 0.7,
    cam: new THREE.Vector3(1.25, -0.35, 3.15),
    look: new THREE.Vector3(0, 0.25, 0),
    rot: new THREE.Euler(0.2, 2.55, -0.08),
    bloom: 1.12,
  },
  {
    t: 1.0,
    cam: new THREE.Vector3(0, 1.45, 4.65),
    look: new THREE.Vector3(0, 0.05, 0),
    rot: new THREE.Euler(0.48, 3.65, 0),
    bloom: 0.96,
  },
];

const scratchCam = new THREE.Vector3();
const scratchLook = new THREE.Vector3();

interface FlowerStageContentProps {
  species: FlowerSpecies;
  palette?: FlowerPalette;
  modelPath?: string;
  bloomProgress?: number;
  scrollProgressRef?: React.MutableRefObject<number>;
  interactive?: boolean;
  reducedMotion: boolean;
  detail: "high" | "medium";
  particleMultiplier: number;
  scale?: number;
  showStem?: boolean;
  backgroundHex?: string;
  isNocturnal: boolean;
}

function FlowerStageContent({
  species,
  palette,
  modelPath,
  bloomProgress = 1,
  scrollProgressRef,
  interactive = false,
  reducedMotion,
  detail,
  particleMultiplier,
  scale = 1.08,
  showStem = true,
  backgroundHex = "#080B09",
  isNocturnal,
}: FlowerStageContentProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringsRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Sprite>(null);
  const bloomRef = useRef(bloomProgress);
  const lookVec = useMemo(() => new THREE.Vector3(0, 0.12, 0), []);
  const haloTexture = useMemo(() => getVolumetricHaloTexture(), []);
  const glowColor = palette?.glow ?? "#D4AE5E";

  const innerRingGeo = useMemo(() => new THREE.RingGeometry(1.32, 1.345, 64), []);
  const outerRingGeo = useMemo(() => new THREE.RingGeometry(1.82, 1.835, 64), []);
  const roseRingMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#A85F67"),
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
      }),
    []
  );
  const goldRingMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#D4AE5E"),
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
      }),
    []
  );

  useEffect(() => {
    return () => {
      innerRingGeo.dispose();
      outerRingGeo.dispose();
      roseRingMat.dispose();
      goldRingMat.dispose();
    };
  }, [innerRingGeo, outerRingGeo, roseRingMat, goldRingMat]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();

    if (ringsRef.current) {
      ringsRef.current.rotation.z = t * 0.09;
      ringsRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.25) * 0.08;
    }

    if (haloRef.current) {
      const pulse = 5.4 + Math.sin(t * 0.65) * 0.28;
      haloRef.current.scale.set(pulse, pulse, 1);
    }

    if (!groupRef.current) return;

    if (interactive) {
      const mx = state.pointer.x;
      const my = state.pointer.y;
      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        mx * 0.28,
        0.045
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        -0.22 + my * 0.12 + Math.sin(t * 0.65) * 0.035,
        0.045
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        0.32 - my * 0.12,
        0.045
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        mx * 0.22,
        0.045
      );
      return;
    }

    const p = THREE.MathUtils.clamp(scrollProgressRef?.current ?? 0, 0, 1);
    let idx = 0;
    while (idx < STAGE_KEYFRAMES.length - 2 && p > STAGE_KEYFRAMES[idx + 1].t) {
      idx++;
    }
    const a = STAGE_KEYFRAMES[idx];
    const b = STAGE_KEYFRAMES[idx + 1];
    const span = Math.max(0.0001, b.t - a.t);
    const local = THREE.MathUtils.smoothstep((p - a.t) / span, 0, 1);

    scratchCam.copy(a.cam).lerp(b.cam, local);
    scratchLook.copy(a.look).lerp(b.look, local);

    const rotX = THREE.MathUtils.lerp(a.rot.x, b.rot.x, local);
    const rotY = THREE.MathUtils.lerp(a.rot.y, b.rot.y, local);
    const rotZ = THREE.MathUtils.lerp(a.rot.z, b.rot.z, local);
    const targetBloom = THREE.MathUtils.lerp(a.bloom, b.bloom, local) * bloomProgress;
    bloomRef.current = THREE.MathUtils.lerp(bloomRef.current, targetBloom, 0.1);

    const mx = state.pointer.x;
    const my = state.pointer.y;

    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      scratchCam.x + mx * 0.45 + Math.sin(t * 0.2) * 0.12,
      0.07
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      scratchCam.y + my * 0.28 + Math.cos(t * 0.18) * 0.07,
      0.07
    );
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      scratchCam.z,
      0.07
    );

    scratchLook.x += mx * 0.08;
    scratchLook.y += my * 0.06;
    lookVec.lerp(scratchLook, 0.08);
    state.camera.lookAt(lookVec);

    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      rotY + t * 0.16 + mx * 0.35,
      0.07
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      rotX - my * 0.18,
      0.07
    );
    groupRef.current.rotation.z = THREE.MathUtils.lerp(
      groupRef.current.rotation.z,
      rotZ,
      0.07
    );
  });

  const particleCount = Math.max(18, Math.round(45 * particleMultiplier));

  return (
    <>
      <color attach="background" args={[backgroundHex]} />
      <fogExp2 attach="fog" args={[backgroundHex, 0.085]} />

      <ambientLight intensity={0.44} color="#263D30" />
      <hemisphereLight args={["#D6C6A9", "#263D30", 0.42]} />
      <spotLight
        position={[3, 4.8, 4.2]}
        angle={0.55}
        penumbra={0.9}
        intensity={species === "sunflower" ? 54 : 42}
        color="#FFF5E4"
      />
      <pointLight position={[0, 1.2, -2.5]} intensity={18} color={glowColor} />
      <pointLight position={[-2.5, -1.2, 2.2]} intensity={8} color="#596B45" />

      {/* Subtle architectural botanical floor grid */}
      <gridHelper
        args={[16, 18, "#263D30", "#121E17"]}
        position={[0, -1.75, 0]}
      />

      <sprite ref={haloRef} position={[0, 0.2, -1.4]} scale={[5.4, 5.4, 1]}>
        <spriteMaterial
          map={haloTexture}
          color={glowColor}
          transparent
          opacity={0.44}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>

      <group ref={groupRef} position={[0, -0.22, 0]} rotation={[0.32, 0, 0]}>
        <FlowerModel
          species={species}
          palette={palette}
          modelPath={modelPath}
          bloomProgress={bloomProgress}
          bloomProgressRef={bloomRef}
          detail={detail}
          reducedMotion={reducedMotion}
          scale={scale}
          showStem={showStem}
        />

        {/* Orbital Wild Rose & Sunlight Gold botanical contour rings */}
        <group ref={ringsRef} position={[0, -0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh geometry={innerRingGeo} material={roseRingMat} />
          <mesh geometry={outerRingGeo} material={goldRingMat} />
        </group>
      </group>

      <AtmosphericParticles
        count={particleCount}
        spread={[6.5, 5, 4.5]}
        color={isNocturnal ? glowColor : "#D4AE5E"}
        size={0.075}
        speed={0.2}
        opacity={0.54}
        additive
        reducedMotion={reducedMotion}
      />

      <VolumetricLightShafts
        color={isNocturnal ? glowColor : "#D4AE5E"}
        opacity={0.11}
        position={[0.3, 2.2, -0.6]}
        rotation={[0.14, 0, -0.18]}
        scale={[2.2, 5.8, 2.2]}
        reducedMotion={reducedMotion}
      />

      {interactive && (
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={!reducedMotion}
          autoRotateSpeed={0.65}
          enableDamping
          dampingFactor={0.055}
          minPolarAngle={Math.PI * 0.25}
          maxPolarAngle={Math.PI * 0.65}
        />
      )}

      <LocalEnvironment />

      <CinematicPostProcessing
        enableDof={detail === "high" && !interactive}
        isNocturnal
        focusDistance={0.014}
      />
    </>
  );
}

export interface FlowerSceneProps {
  species: FlowerSpecies;
  palette?: FlowerPalette;
  modelPath?: string;
  bloomProgress?: number;
  scrollProgressRef?: React.MutableRefObject<number>;
  interactive?: boolean;
  isInView?: boolean;
  reducedMotion: boolean;
  dpr: [number, number];
  detail: "high" | "medium";
  particleMultiplier: number;
  scale?: number;
  showStem?: boolean;
  backgroundHex?: string;
  isNocturnal?: boolean;
}

export const FlowerScene: React.FC<FlowerSceneProps> = ({
  species,
  palette,
  modelPath,
  bloomProgress = 1,
  scrollProgressRef,
  interactive = false,
  isInView = true,
  reducedMotion,
  dpr,
  detail,
  particleMultiplier,
  scale = 1.08,
  showStem = true,
  backgroundHex = "#080B09",
  isNocturnal = false,
}) => {
  return (
    <Canvas
      dpr={dpr}
      frameloop={isInView ? (reducedMotion && !interactive ? "demand" : "always") : "never"}
      camera={{ position: [0, 0.72, 4.45], fov: 40, near: 0.1, far: 30 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      className="h-full w-full"
    >
      <FlowerStageContent
        species={species}
        palette={palette}
        modelPath={modelPath}
        bloomProgress={bloomProgress}
        scrollProgressRef={scrollProgressRef}
        interactive={interactive}
        reducedMotion={reducedMotion}
        detail={detail}
        particleMultiplier={particleMultiplier}
        scale={scale}
        showStem={showStem}
        backgroundHex={backgroundHex}
        isNocturnal={isNocturnal}
      />
    </Canvas>
  );
};
