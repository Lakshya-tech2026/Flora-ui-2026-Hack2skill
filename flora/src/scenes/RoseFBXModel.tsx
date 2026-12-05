"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useLoader } from "@react-three/fiber";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";

interface RoseFBXModelProps {
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  reducedMotion?: boolean;
  hovered?: boolean;
  breathSpeed?: number;
}

type MaterialSlot = "m_petal" | "m_stem" | "m_leafs" | "m_thorns";

const TEXTURE_PATHS: Record<
  MaterialSlot,
  {
    albedo: string;
    normal: string;
    roughness: string;
    ao: string;
    metallic: string;
  }
> = {
  m_petal: {
    albedo: "/models/rose/textures/m_petal_albedo.jpg",
    normal: "/models/rose/textures/m_petal_normal.png",
    roughness: "/models/rose/textures/m_petal_roughness.jpg",
    ao: "/models/rose/textures/m_petal_AO.jpg",
    metallic: "/models/rose/textures/m_petal_metallic.jpg",
  },
  m_stem: {
    albedo: "/models/rose/textures/m_stem_albedo.jpg",
    normal: "/models/rose/textures/m_stem_normal.png",
    roughness: "/models/rose/textures/m_stem_roughness.jpg",
    ao: "/models/rose/textures/m_stem_AO.jpg",
    metallic: "/models/rose/textures/m_stem_metallic.jpg",
  },
  m_leafs: {
    albedo: "/models/rose/textures/m_leafs_albedo.jpg",
    normal: "/models/rose/textures/m_leafs_normal.png",
    roughness: "/models/rose/textures/m_leafs_roughness.jpg",
    ao: "/models/rose/textures/m_leafs_AO.jpg",
    metallic: "/models/rose/textures/m_leafs_metallic.jpg",
  },
  m_thorns: {
    albedo: "/models/rose/textures/m_thorns_albedo.jpg",
    normal: "/models/rose/textures/m_thorns_normal.png",
    roughness: "/models/rose/textures/m_thorns_roughness.jpg",
    ao: "/models/rose/textures/m_thorns_AO.jpg",
    metallic: "/models/rose/textures/m_thorns_metallic.jpg",
  },
};

function configureTexture(tex: THREE.Texture, isSRGB: boolean) {
  tex.colorSpace = isSRGB ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
}

export const RoseFBXModel: React.FC<RoseFBXModelProps> = ({
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  reducedMotion = false,
  hovered = false,
  breathSpeed = 0.9,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const fbx = useLoader(FBXLoader, "/models/rose/ROSE.fbx");

  // Load all 20 PBR maps via Three TextureLoader in order
  const allUrls = useMemo(() => {
    const slots: MaterialSlot[] = ["m_petal", "m_stem", "m_leafs", "m_thorns"];
    return slots.flatMap((slot) => [
      TEXTURE_PATHS[slot].albedo,
      TEXTURE_PATHS[slot].normal,
      TEXTURE_PATHS[slot].roughness,
      TEXTURE_PATHS[slot].ao,
      TEXTURE_PATHS[slot].metallic,
    ]);
  }, []);

  const textures = useLoader(THREE.TextureLoader, allUrls);

  const materials = useMemo(() => {
    const slots: MaterialSlot[] = ["m_petal", "m_stem", "m_leafs", "m_thorns"];
    const map: Record<string, THREE.Material> = {};

    slots.forEach((slot, idx) => {
      const base = idx * 5;
      const albedo = textures[base];
      const normal = textures[base + 1];
      const roughness = textures[base + 2];
      const ao = textures[base + 3];
      const metallic = textures[base + 4];

      configureTexture(albedo, true);
      configureTexture(normal, false);
      configureTexture(roughness, false);
      configureTexture(ao, false);
      configureTexture(metallic, false);

      if (slot === "m_petal") {
        map[slot] = new THREE.MeshPhysicalMaterial({
          map: albedo,
          normalMap: normal,
          normalScale: new THREE.Vector2(0.85, 0.85),
          roughnessMap: roughness,
          roughness: 0.72,
          aoMap: ao,
          aoMapIntensity: 0.85,
          metalnessMap: metallic,
          metalness: 0.04,
          sheen: 0.88,
          sheenRoughness: 0.48,
          sheenColor: new THREE.Color("#C76E7A"),
          ior: 1.38,
          side: THREE.DoubleSide,
          emissive: new THREE.Color("#823E48"),
          emissiveIntensity: hovered ? 0.24 : 0.07,
        });
      } else {
        map[slot] = new THREE.MeshStandardMaterial({
          map: albedo,
          normalMap: normal,
          roughnessMap: roughness,
          roughness: 0.78,
          aoMap: ao,
          aoMapIntensity: 0.85,
          metalnessMap: metallic,
          metalness: 0.05,
          side: slot === "m_leafs" ? THREE.DoubleSide : THREE.FrontSide,
        });
      }
    });

    return map;
  }, [textures, hovered]);

  // Clone the FBX scene graph so each instance has independent transforms/materials
  const clonedRose = useMemo(() => {
    const clone = fbx.clone(true);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map(
            (mat) => materials[mat?.name] ?? mat
          );
        } else if (mesh.material) {
          mesh.material = materials[mesh.material.name] ?? mesh.material;
        }
      }
    });
    return clone;
  }, [fbx, materials]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  useFrame((state) => {
    if (reducedMotion || !rootRef.current) return;
    const t = state.clock.getElapsedTime() * breathSpeed;
    rootRef.current.rotation.z = Math.sin(t * 0.45) * 0.025;
    rootRef.current.position.y = position[1] + Math.sin(t * 0.7) * 0.04;
  });

  // Raw ROSE.fbx height is ~105 units (bloom head around y=82..106, center x=1.8, z=-1.1).
  // Scaling by 0.032 brings it to ~3.3 units tall, centered cleanly on the bloom head.
  const normalizedScale = 0.032 * scale;

  return (
    <group ref={rootRef} position={position} rotation={rotation} scale={normalizedScale}>
      <primitive object={clonedRose} position={[-1.8, -76, 1.1]} />
    </group>
  );
};
