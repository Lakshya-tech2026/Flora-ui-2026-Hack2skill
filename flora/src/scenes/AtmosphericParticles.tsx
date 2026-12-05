"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { getGlowParticleTexture } from "@/lib/proceduralTextures";

interface AtmosphericParticlesProps {
  count?: number;
  spread?: [number, number, number];
  color?: string;
  size?: number;
  speed?: number;
  opacity?: number;
  additive?: boolean;
  reducedMotion?: boolean;
}

function deterministicRandom(seed: number): number {
  const x = Math.sin(seed * 91.3458) * 47453.5453;
  return x - Math.floor(x);
}

export const AtmosphericParticles: React.FC<AtmosphericParticlesProps> = ({
  count = 120,
  spread = [10, 7, 6],
  color = "#D9CFC0",
  size = 0.085,
  speed = 0.25,
  opacity = 0.65,
  additive = false,
  reducedMotion = false,
}) => {
  const pointsRef = useRef<THREE.Points>(null);
  const texture = useMemo(() => getGlowParticleTexture(), []);

  const { positions, phases } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const ph = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (deterministicRandom(i * 3 + 1) - 0.5) * spread[0];
      pos[i * 3 + 1] = (deterministicRandom(i * 3 + 2) - 0.5) * spread[1];
      pos[i * 3 + 2] = (deterministicRandom(i * 3 + 3) - 0.5) * spread[2];
      ph[i] = deterministicRandom(i * 7 + 5) * Math.PI * 2;
    }
    return { positions: pos, phases: ph };
  }, [count, spread]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions.slice(), 3));
    return geo;
  }, [positions]);

  const material = useMemo(() => {
    return new THREE.PointsMaterial({
      color: new THREE.Color(color),
      size,
      map: texture,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      sizeAttenuation: true,
    });
  }, [color, size, texture, opacity, additive]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((state) => {
    if (reducedMotion || !pointsRef.current) return;
    const t = state.clock.getElapsedTime() * speed;
    const attr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;

    for (let i = 0; i < count; i++) {
      const baseX = positions[i * 3];
      const baseY = positions[i * 3 + 1];
      const baseZ = positions[i * 3 + 2];
      const phase = phases[i];

      arr[i * 3] = baseX + Math.sin(t + phase) * 0.28;
      arr[i * 3 + 1] =
        ((baseY + t * 0.25 + spread[1] * 0.5) % spread[1]) - spread[1] * 0.5;
      arr[i * 3 + 2] = baseZ + Math.cos(t * 0.8 + phase) * 0.22;
    }
    attr.needsUpdate = true;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} />;
};
