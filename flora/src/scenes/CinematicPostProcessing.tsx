"use client";

import React, { Component } from "react";
import { Bloom, EffectComposer } from "@react-three/postprocessing";

interface PostProcessingBoundaryState {
  hasError: boolean;
}

class PostProcessingBoundary extends Component<
  { children: React.ReactNode },
  PostProcessingBoundaryState
> {
  state: PostProcessingBoundaryState = { hasError: false };

  static getDerivedStateFromError(): PostProcessingBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

interface CinematicPostProcessingProps {
  enableDof?: boolean;
  isNocturnal?: boolean;
  focusDistance?: number;
}

export const CinematicPostProcessing: React.FC<CinematicPostProcessingProps> = ({
  enableDof = true,
  isNocturnal = true,
}) => {
  if (!enableDof) return null;

  return (
    <PostProcessingBoundary>
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom
          mipmapBlur
          intensity={isNocturnal ? 0.34 : 0.28}
          luminanceThreshold={0.85}
          luminanceSmoothing={0.42}
        />
      </EffectComposer>
    </PostProcessingBoundary>
  );
};
