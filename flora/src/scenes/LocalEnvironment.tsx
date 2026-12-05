"use client";

import React from "react";
import { Environment, Lightformer } from "@react-three/drei";

export const LocalEnvironment: React.FC = () => {
  return (
    <Environment resolution={64} frames={1}>
      <group rotation={[-Math.PI / 3, 0, 0]}>
        <Lightformer
          form="circle"
          intensity={2.6}
          color="#FFF5E4"
          position={[0, 4, -2]}
          scale={5}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#D4AE5E"
          position={[4, 1, 2]}
          scale={[4, 2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#A85F67"
          position={[-4, -1, 1]}
          scale={[4, 2, 1]}
        />
        <Lightformer
          form="ring"
          intensity={0.7}
          color="#596B45"
          position={[0, -3, 0]}
          scale={6}
        />
      </group>
    </Environment>
  );
};
