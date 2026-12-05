"use client";

import React, { Component, Suspense } from "react";
import { ProceduralFlower, type ProceduralFlowerProps } from "./ProceduralFlower";
import { RoseFBXModel } from "./RoseFBXModel";
import {
  GLTFBotanicalModel,
  LilyFBXModel,
  SunflowerFBXModel,
} from "./CustomFlowerModels";

/**
 * Custom 3D Asset Router (GLB/GLTF & FBX)
 * ---------------------------------------------
 * Routes species with real 3D models (`ROSE.fbx`, `lotus.glb`, `iris.glb`,
 * `RescaledSunflower.fbx`, `lily.fbx`) to their normalized PBR loaders,
 * with Suspense and ErrorBoundary fallback to `ProceduralFlower`.
 */

interface ErrorBoundaryState {
  hasError: boolean;
}

class ModelErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export interface FlowerModelProps extends ProceduralFlowerProps {
  modelPath?: string;
}

export const FlowerModel: React.FC<FlowerModelProps> = ({
  modelPath,
  ...proceduralProps
}) => {
  const proceduralFallback = <ProceduralFlower {...proceduralProps} />;

  if (!modelPath) {
    return proceduralFallback;
  }

  const lower = modelPath.toLowerCase();

  let modelNode: React.ReactNode;
  if (lower.includes("rose.fbx")) {
    modelNode = (
      <RoseFBXModel
        scale={proceduralProps.scale}
        position={proceduralProps.position}
        rotation={proceduralProps.rotation}
        reducedMotion={proceduralProps.reducedMotion}
        hovered={proceduralProps.hovered}
        breathSpeed={proceduralProps.breathSpeed}
      />
    );
  } else if (lower.includes("sunflower")) {
    modelNode = (
      <SunflowerFBXModel
        scale={proceduralProps.scale}
        position={proceduralProps.position}
        rotation={proceduralProps.rotation}
        reducedMotion={proceduralProps.reducedMotion}
        hovered={proceduralProps.hovered}
        breathSpeed={proceduralProps.breathSpeed}
      />
    );
  } else if (lower.includes("lily.fbx")) {
    modelNode = (
      <LilyFBXModel
        scale={proceduralProps.scale}
        position={proceduralProps.position}
        rotation={proceduralProps.rotation}
        reducedMotion={proceduralProps.reducedMotion}
        hovered={proceduralProps.hovered}
        breathSpeed={proceduralProps.breathSpeed}
      />
    );
  } else {
    modelNode = (
      <GLTFBotanicalModel
        modelPath={modelPath}
        glowColor={proceduralProps.palette?.glow}
        scale={proceduralProps.scale}
        position={proceduralProps.position}
        rotation={proceduralProps.rotation}
        reducedMotion={proceduralProps.reducedMotion}
        hovered={proceduralProps.hovered}
        breathSpeed={proceduralProps.breathSpeed}
      />
    );
  }

  return (
    <ModelErrorBoundary fallback={proceduralFallback}>
      <Suspense fallback={proceduralFallback}>{modelNode}</Suspense>
    </ModelErrorBoundary>
  );
};
