"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useLoader } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { getPetalVeinTexture } from "@/lib/proceduralTextures";

interface CommonModelProps {
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  reducedMotion?: boolean;
  hovered?: boolean;
  breathSpeed?: number;
}

function normalizeCloneBounds(
  object: THREE.Object3D,
  targetSize: number,
  verticalBias = 0
): { autoScale: number; offset: [number, number, number] } {
  const box = new THREE.Box3();
  const childBox = new THREE.Box3();

  object.updateMatrixWorld(true);
  object.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh && mesh.visible && mesh.geometry) {
      mesh.geometry.computeBoundingBox();
      if (mesh.geometry.boundingBox) {
        childBox.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
        box.union(childBox);
      }
    }
  });

  if (box.isEmpty()) {
    return { autoScale: 1, offset: [0, 0, 0] };
  }

  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const autoScale = targetSize / maxDim;

  return {
    autoScale,
    offset: [-center.x, -center.y - size.y * verticalBias, -center.z],
  };
}

/* ------------------------------------------------------------------ */
/* GLB / GLTF Botanical Model (Lotus & Crested Iris)                  */
/* ------------------------------------------------------------------ */
export const GLTFBotanicalModel: React.FC<
  CommonModelProps & { modelPath: string; glowColor?: string }
> = ({
  modelPath,
  glowColor = "#D9CFC0",
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  reducedMotion = false,
  hovered = false,
  breathSpeed = 0.85,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const gltf = useGLTF(modelPath);

  const { cloned, autoScale, offset } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;

      // Hide calibration cubes (e.g. Cube.001 in Crested Iris photogrammetry scan)
      if (/^cube/i.test(mesh.name)) {
        mesh.visible = false;
        return;
      }

      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const applyMatProps = (mat: THREE.Material) => {
        const clonedMat = mat.clone();
        clonedMat.side = THREE.DoubleSide;
        if ("emissive" in clonedMat && clonedMat instanceof THREE.MeshStandardMaterial) {
          if (clonedMat.name === "Material.001") {
            mesh.visible = false;
          }
          clonedMat.emissive = new THREE.Color(glowColor);
          clonedMat.emissiveIntensity = hovered ? 0.18 : 0.03;
        }
        return clonedMat;
      };

      if (Array.isArray(mesh.material)) {
        mesh.material = mesh.material.map(applyMatProps);
      } else if (mesh.material) {
        mesh.material = applyMatProps(mesh.material);
      }
    });

    const isIris = modelPath.includes("iris");
    const bounds = normalizeCloneBounds(clone, isIris ? 2.55 : 2.35, 0);
    return { cloned: clone, ...bounds };
  }, [gltf.scene, modelPath, glowColor, hovered]);

  useEffect(() => {
    return () => {
      cloned.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.isMesh) {
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
    };
  }, [cloned]);

  useFrame((state) => {
    if (reducedMotion || !rootRef.current) return;
    const t = state.clock.getElapsedTime() * breathSpeed;
    rootRef.current.rotation.z = Math.sin(t * 0.45) * 0.02;
    rootRef.current.position.y = position[1] + Math.sin(t * 0.7) * 0.04;
  });

  return (
    <group
      ref={rootRef}
      position={position}
      rotation={rotation}
      scale={autoScale * scale}
    >
      <primitive object={cloned} position={offset} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Sunflower FBX Model                                                */
/* ------------------------------------------------------------------ */
export const SunflowerFBXModel: React.FC<CommonModelProps> = ({
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  reducedMotion = false,
  hovered = false,
  breathSpeed = 0.85,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const fbx = useLoader(FBXLoader, "/models/sunflower/RescaledSunflower.fbx");
  const [albedo, ao, normal] = useLoader(THREE.TextureLoader, [
    "/models/sunflower/Sunflower.png",
    "/models/sunflower/SunflowerAO.png",
    "/models/sunflower/SunflowerNormal.png",
  ]);

  const { materials, texWrappers } = useMemo(() => {
    const albedoMap = albedo.clone();
    albedoMap.colorSpace = THREE.SRGBColorSpace;
    albedoMap.anisotropy = 4;
    albedoMap.needsUpdate = true;

    const aoMap = ao.clone();
    aoMap.colorSpace = THREE.NoColorSpace;
    aoMap.needsUpdate = true;

    const normalMap = normal.clone();
    normalMap.colorSpace = THREE.NoColorSpace;
    normalMap.needsUpdate = true;

    const flowerMat = new THREE.MeshPhysicalMaterial({
      map: albedoMap,
      aoMap,
      aoMapIntensity: 1.05,
      normalMap,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughness: 0.48,
      sheen: 0.72,
      sheenColor: new THREE.Color("#EEC86E"),
      side: THREE.DoubleSide,
      emissive: new THREE.Color("#D79E3B"),
      emissiveIntensity: hovered ? 0.12 : 0.025,
    });

    const leafMat = new THREE.MeshStandardMaterial({
      map: albedoMap,
      aoMap,
      aoMapIntensity: 0.95,
      normalMap,
      normalScale: new THREE.Vector2(0.72, 0.72),
      color: new THREE.Color("#6F7A3D"),
      roughness: 0.74,
      side: THREE.DoubleSide,
    });

    const stemMat = new THREE.MeshStandardMaterial({
      map: albedoMap,
      aoMap,
      aoMapIntensity: 1.15,
      normalMap,
      normalScale: new THREE.Vector2(0.42, 0.42),
      color: new THREE.Color("#4F6428"),
      roughness: 0.82,
    });

    return {
      materials: { flower: flowerMat, leaf: leafMat, stem: stemMat },
      texWrappers: [albedoMap, aoMap, normalMap],
    };
  }, [albedo, ao, normal, hovered]);

  const { cloned, autoScale, offset } = useMemo(() => {
    const clone = fbx.clone(true);
    clone.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        const name = `${mesh.name} ${mesh.parent?.name ?? ""}`.toLowerCase();
        if (/stem|branch|stalk/.test(name)) {
          mesh.material = materials.stem;
        } else if (/leaf|leav|sepal/.test(name)) {
          mesh.material = materials.leaf;
        } else {
          mesh.material = materials.flower;
        }
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    const bounds = normalizeCloneBounds(clone, 2.95, 0.12);
    return { cloned: clone, ...bounds };
  }, [fbx, materials]);

  useEffect(() => {
    return () => {
      materials.flower.dispose();
      materials.leaf.dispose();
      materials.stem.dispose();
      texWrappers.forEach((t) => t.dispose());
    };
  }, [materials, texWrappers]);

  useFrame((state) => {
    if (reducedMotion || !rootRef.current) return;
    const t = state.clock.getElapsedTime() * breathSpeed;
    rootRef.current.rotation.z = Math.sin(t * 0.45) * 0.025;
    rootRef.current.position.y = position[1] + Math.sin(t * 0.7) * 0.04;
  });

  return (
    <group
      ref={rootRef}
      position={position}
      rotation={rotation}
      scale={autoScale * scale}
    >
      <primitive object={cloned} position={offset} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Lily FBX Model                                                     */
/* ------------------------------------------------------------------ */
export const LilyFBXModel: React.FC<CommonModelProps> = ({
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  reducedMotion = false,
  hovered = false,
  breathSpeed = 0.85,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const fbx = useLoader(FBXLoader, "/models/lily/lily.fbx");
  const leafTexture = useLoader(
    THREE.TextureLoader,
    "/models/lily/leaves_texture1469.jpg"
  );
  const veinTexture = useMemo(() => getPetalVeinTexture(), []);

  const { materials, leafTexWrapper } = useMemo(() => {
    const leafMap = leafTexture.clone();
    leafMap.colorSpace = THREE.SRGBColorSpace;
    leafMap.wrapS = THREE.RepeatWrapping;
    leafMap.wrapT = THREE.RepeatWrapping;
    leafMap.needsUpdate = true;

    const petalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#F4EFE6"),
      roughness: 0.38,
      metalness: 0.02,
      ior: 1.38,
      sheen: 0.9,
      sheenColor: new THREE.Color("#FAF6EE"),
      roughnessMap: veinTexture,
      bumpMap: veinTexture,
      bumpScale: 0.014,
      side: THREE.DoubleSide,
      emissive: new THREE.Color("#EFE7D6"),
      emissiveIntensity: hovered ? 0.18 : 0.07,
    });

    const leafMat = new THREE.MeshStandardMaterial({
      map: leafMap,
      color: new THREE.Color("#3D6147"),
      roughness: 0.65,
      side: THREE.DoubleSide,
    });

    const stamenMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#C98E46"),
      emissive: new THREE.Color("#B67E44"),
      emissiveIntensity: 0.3,
      roughness: 0.45,
    });

    return { materials: { petalMat, leafMat, stamenMat }, leafTexWrapper: leafMap };
  }, [leafTexture, veinTexture, hovered]);

  const { cloned, autoScale, offset } = useMemo(() => {
    const clone = fbx.clone(true);
    clone.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const matName =
        (Array.isArray(mesh.material)
          ? mesh.material[0]?.name
          : mesh.material?.name) || "";

      if (matName === "lambert5") {
        mesh.material = materials.leafMat;
      } else if (matName === "things") {
        mesh.material = materials.stamenMat;
      } else {
        mesh.material = materials.petalMat;
      }
    });
    const bounds = normalizeCloneBounds(clone, 2.5, 0.08);
    return { cloned: clone, ...bounds };
  }, [fbx, materials]);

  useEffect(() => {
    return () => {
      materials.petalMat.dispose();
      materials.leafMat.dispose();
      materials.stamenMat.dispose();
      leafTexWrapper.dispose();
    };
  }, [materials, leafTexWrapper]);

  useFrame((state) => {
    if (reducedMotion || !rootRef.current) return;
    const t = state.clock.getElapsedTime() * breathSpeed;
    rootRef.current.rotation.z = Math.sin(t * 0.45) * 0.025;
    rootRef.current.position.y = position[1] + Math.sin(t * 0.7) * 0.04;
  });

  return (
    <group
      ref={rootRef}
      position={position}
      rotation={rotation}
      scale={autoScale * scale}
    >
      <primitive object={cloned} position={offset} />
    </group>
  );
};
