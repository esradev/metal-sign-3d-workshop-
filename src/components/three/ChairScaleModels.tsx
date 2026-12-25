import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ChairMeshPart, getChairMeshParts } from '@/src/lib/scale/chairModelBuilder';
import { ChairPlacement } from '@/src/lib/scale/smartPlacement';
import { ChairTypeId } from '@/src/types/configurator';

interface ChairScaleModelsProps {
  chairType: ChairTypeId;
  placements: ChairPlacement[];
  castShadow: boolean;
}

function InstancedChairPart({
  part,
  placements,
  castShadow,
}: {
  part: ChairMeshPart;
  placements: ChairPlacement[];
  castShadow: boolean;
}) {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const count = placements.length;

  useEffect(() => {
    const inst = meshRef.current;
    if (!inst) return;
    const dummy = new THREE.Object3D();

    for (let i = 0; i < count; i++) {
      const p = placements[i];
      dummy.position.set(p.position[0], p.position[1], p.position[2]);
      dummy.rotation.set(0, p.rotationY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
  }, [placements, count]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[part.geometry, part.material, count]}
      castShadow={castShadow}
      receiveShadow
      frustumCulled={false}
    />
  );
}

export function ChairScaleModels({
  chairType,
  placements,
  castShadow,
}: ChairScaleModelsProps) {
  const parts = useMemo(() => getChairMeshParts(chairType), [chairType]);

  if (placements.length === 0) return null;

  if (placements.length === 1) {
    const only = placements[0];
    return (
      <group
        name="scale-reference-chairs"
        position={only.position}
        rotation={[0, only.rotationY, 0]}
      >
        {parts.map((part, idx) => (
          <mesh
            key={idx}
            geometry={part.geometry}
            material={part.material}
            castShadow={castShadow}
            receiveShadow
          />
        ))}
      </group>
    );
  }

  return (
    <group name="scale-reference-chairs-instanced">
      {parts.map((part, idx) => (
        <InstancedChairPart
          key={`${chairType}-${idx}-${placements.length}`}
          part={part}
          placements={placements}
          castShadow={castShadow}
        />
      ))}
    </group>
  );
}
