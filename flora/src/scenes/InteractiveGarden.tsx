"use client";

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import type { FlowerData } from "@/types/flora";
import { FLOWERS } from "@/data/flowers";
import { FlowerModel } from "./GLBFFlowerModel";
import { AtmosphericParticles } from "./AtmosphericParticles";
import { VolumetricLightShafts } from "./VolumetricLightShafts";
import { CinematicPostProcessing } from "./CinematicPostProcessing";
import { LocalEnvironment } from "./LocalEnvironment";
import { getVolumetricHaloTexture } from "@/lib/proceduralTextures";

interface GardenFlowerNodeProps {
  flower: FlowerData;
  isHovered: boolean;
  isSelected: boolean;
  detail: "high" | "medium";
  reducedMotion: boolean;
  isNocturnal: boolean;
  onHover: (flower: FlowerData | null) => void;
  onSelect: (flower: FlowerData) => void;
}

function GardenFlowerNode({
  flower,
  isHovered,
  isSelected,
  detail,
  reducedMotion,
  isNocturnal,
  onHover,
  onSelect,
}: GardenFlowerNodeProps) {
  const haloTexture = useMemo(() => getVolumetricHaloTexture(), []);
  const ringRef = useRef<THREE.Mesh>(null);
  const orbitRingRef = useRef<THREE.Mesh>(null);
  const active = isHovered || isSelected;

  useFrame((state) => {
    if (!reducedMotion) {
      const t = state.clock.getElapsedTime();
      if (ringRef.current) {
        const pulse = active
          ? 1.18 + Math.sin(t * 3) * 0.08
          : 0.94;
        ringRef.current.scale.setScalar(
          THREE.MathUtils.lerp(ringRef.current.scale.x, pulse, 0.1)
        );
      }
      if (orbitRingRef.current) {
        orbitRingRef.current.rotation.z = t * 0.12 + flower.gardenPosition[0];
        orbitRingRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.35 + flower.gardenPosition[2]) * 0.14;
      }
    }
  });

  return (
    <group position={flower.gardenPosition}>
      <sprite position={[0, 0.3, -0.45]} scale={[3.0, 3.0, 1]}>
        <spriteMaterial
          map={haloTexture}
          color={flower.palette.glow}
          transparent
          opacity={active ? 0.65 : 0.24}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>

      <mesh
        ref={ringRef}
        position={[0, -1.35, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.45, 0.49, 36]} />
        <meshBasicMaterial
          color={active ? "#A85F67" : isNocturnal ? "#D9CFC0" : "#596B45"}
          transparent
          opacity={active ? 0.85 : 0.28}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Orbital botanical contour ring around each flower */}
      <mesh
        ref={orbitRingRef}
        position={[0, 0.15, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.92, 0.94, 48]} />
        <meshBasicMaterial
          color={active ? "#D4AE5E" : "#A85F67"}
          transparent
          opacity={active ? 0.68 : 0.25}
          side={THREE.DoubleSide}
        />
      </mesh>

      <group
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
          onHover(flower);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "auto";
          onHover(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(flower);
        }}
        rotation={[0.25, flower.gardenPosition[0] * -0.18, 0]}
      >
        <FlowerModel
          species={flower.species}
          palette={flower.palette}
          modelPath={flower.modelPath}
          bloomProgress={active ? 1.08 : 0.92}
          detail={detail}
          reducedMotion={reducedMotion}
          hovered={active}
          scale={flower.gardenScale * (active ? 0.78 : 0.7)}
          showStem
          breathSpeed={0.9}
        />
      </group>
    </group>
  );
}

interface GardenContentProps {
  selectedId: string | null;
  hoveredId: string | null;
  onHoverFlower: (flower: FlowerData | null) => void;
  onSelectFlower: (flower: FlowerData) => void;
  reducedMotion: boolean;
  detail: "high" | "medium";
  particleMultiplier: number;
  cameraYawOffset: number;
  isNocturnal: boolean;
}

const gardenFocusScratch = new THREE.Vector3();

function GardenContent({
  selectedId,
  hoveredId,
  onHoverFlower,
  onSelectFlower,
  reducedMotion,
  detail,
  particleMultiplier,
  cameraYawOffset,
  isNocturnal,
}: GardenContentProps) {
  const focusTarget = useMemo(() => new THREE.Vector3(0, 0.15, -0.8), []);

  useFrame((state) => {
    const selected = FLOWERS.find((f) => f.id === selectedId);
    if (selected) {
      gardenFocusScratch.set(
        selected.gardenPosition[0] * 0.45,
        selected.gardenPosition[1] * 0.35 + 0.1,
        selected.gardenPosition[2] * 0.35 - 0.6
      );
    } else {
      gardenFocusScratch.set(0, 0.15, -0.8);
    }
    focusTarget.lerp(gardenFocusScratch, 0.05);

    if (!reducedMotion) {
      const t = state.clock.getElapsedTime();
      const targetX =
        state.pointer.x * 1.45 + Math.sin(t * 0.12) * 0.35 + cameraYawOffset;
      const targetY = 1.55 + state.pointer.y * 0.55 + Math.cos(t * 0.15) * 0.12;
      const targetZ = selected ? 5.6 : 6.9;

      state.camera.position.x = THREE.MathUtils.lerp(
        state.camera.position.x,
        targetX,
        0.045
      );
      state.camera.position.y = THREE.MathUtils.lerp(
        state.camera.position.y,
        targetY,
        0.045
      );
      state.camera.position.z = THREE.MathUtils.lerp(
        state.camera.position.z,
        targetZ,
        0.05
      );
    } else {
      state.camera.position.set(cameraYawOffset * 0.6, 1.55, 6.9);
    }

    state.camera.lookAt(focusTarget);
  });

  const particleCount = Math.max(40, Math.round(110 * particleMultiplier));
  const bg = "#080B09";

  return (
    <>
      <color attach="background" args={[bg]} />
      <fogExp2 attach="fog" args={[bg, 0.078]} />

      <ambientLight intensity={0.36} color="#263D30" />
      <hemisphereLight args={["#D6C6A9", "#263D30", 0.38]} />
      <directionalLight position={[3, 7, 4]} intensity={1.45} color="#FFF5E4" />
      <pointLight
        position={[0, 2.8, -1.5]}
        intensity={16}
        color={isNocturnal ? "#D9CFC0" : "#D4AE5E"}
      />
      <pointLight
        position={[-4.5, 0.5, 1.2]}
        intensity={9}
        color={isNocturnal ? "#823E48" : "#A85F67"}
      />
      <pointLight
        position={[4.5, 0.5, -1.2]}
        intensity={10}
        color={isNocturnal ? "#17251D" : "#596B45"}
      />

      {/* Glossy Obsidian Conservatory Floor + Subtle Spatial Grid */}
      <mesh position={[0, -1.42, -1]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[14, 48]} />
        <meshStandardMaterial
          color="#0B130E"
          roughness={0.24}
          metalness={0.55}
          envMapIntensity={0.95}
        />
      </mesh>
      <gridHelper
        args={[24, 24, "#263D30", "#111D16"]}
        position={[0, -1.41, -1]}
      />

      <VolumetricLightShafts
        color={isNocturnal ? "#D9CFC0" : "#D4AE5E"}
        opacity={0.12}
        position={[-1.4, 2.8, -1.5]}
        rotation={[0.12, 0, -0.22]}
        scale={[3.4, 7.2, 3.4]}
        reducedMotion={reducedMotion}
      />

      <AtmosphericParticles
        count={particleCount}
        spread={[14, 5.5, 10]}
        color={isNocturnal ? "#D9CFC0" : "#D4AE5E"}
        size={0.075}
        speed={0.18}
        opacity={0.56}
        additive
        reducedMotion={reducedMotion}
      />

      {FLOWERS.map((flower) => (
        <GardenFlowerNode
          key={flower.id}
          flower={flower}
          isHovered={hoveredId === flower.id}
          isSelected={selectedId === flower.id}
          detail={detail}
          reducedMotion={reducedMotion}
          isNocturnal={isNocturnal}
          onHover={(f) => onHoverFlower(f)}
          onSelect={onSelectFlower}
        />
      ))}

      <LocalEnvironment />

      <CinematicPostProcessing
        enableDof={detail === "high"}
        isNocturnal
        focusDistance={0.024}
      />
    </>
  );
}

export interface InteractiveGardenCanvasProps {
  selectedId: string | null;
  onSelectFlower: (flower: FlowerData) => void;
  onHoverFlower: (flower: FlowerData | null) => void;
  isInView: boolean;
  reducedMotion: boolean;
  dpr: [number, number];
  detail: "high" | "medium";
  particleMultiplier: number;
  cameraYawOffset?: number;
  isNocturnal?: boolean;
}

export const InteractiveGardenCanvas: React.FC<InteractiveGardenCanvasProps> = ({
  selectedId,
  onSelectFlower,
  onHoverFlower,
  isInView,
  reducedMotion,
  dpr,
  detail,
  particleMultiplier,
  cameraYawOffset = 0,
  isNocturnal = false,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const handleHover = (flower: FlowerData | null) => {
    setHoveredId(flower ? flower.id : null);
    onHoverFlower(flower);
  };

  return (
    <Canvas
      dpr={dpr}
      frameloop={isInView ? (reducedMotion ? "demand" : "always") : "never"}
      camera={{ position: [0, 1.55, 6.9], fov: 44, near: 0.1, far: 45 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.04,
      }}
      className="h-full w-full"
    >
      <GardenContent
        selectedId={selectedId}
        hoveredId={hoveredId}
        onHoverFlower={handleHover}
        onSelectFlower={onSelectFlower}
        reducedMotion={reducedMotion}
        detail={detail}
        particleMultiplier={particleMultiplier}
        cameraYawOffset={cameraYawOffset}
        isNocturnal={isNocturnal}
      />
    </Canvas>
  );
};
