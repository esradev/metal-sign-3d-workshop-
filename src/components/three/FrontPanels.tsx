import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Edges } from '@react-three/drei';
import { getSurfaceMeshName } from '@/src/lib/branding/surfaceResolver';
import { GeneratedFrontPanel } from '@/src/lib/geometry/polygonGenerator';
import { SelectedPart } from '@/src/types/configurator';
import { usePhysicalMaterial } from './usePhysicalMaterial';

interface SinglePanelProps {
  panel: GeneratedFrontPanel;
  isSelected: boolean;
  isHovered: boolean;
  isPickMode?: boolean;
  explodedView: number;
  edgeChamferPolish: boolean;
  onSelect: (id: `front-panel-${number}`) => void;
  onHover: (id: `front-panel-${number}` | null) => void;
}

function SingleFrontPanel({
  panel,
  isSelected,
  isHovered,
  isPickMode = false,
  explodedView,
  edgeChamferPolish,
  onSelect,
  onHover,
}: SinglePanelProps) {
  const effectiveSpec = useMemo(() => {
    if (!edgeChamferPolish) return panel.material;
    return {
      ...panel.material,
      clearcoat: Math.max(panel.material.clearcoat, 0.24),
    };
  }, [panel.material, edgeChamferPolish]);

  const material = usePhysicalMaterial(effectiveSpec);
  const partId: `front-panel-${number}` = `front-panel-${panel.index}`;

  useEffect(() => {
    return () => {
      panel.geometry.dispose();
    };
  }, [panel.geometry]);

  const offset = useMemo<[number, number, number]>(() => {
    if (explodedView <= 0.001) return [0, 0, 0];
    const dist = explodedView * 0.34;
    return [
      panel.normal.x * dist * 0.35,
      panel.normal.y * dist * 0.2,
      Math.max(0.18, panel.normal.z) * dist,
    ];
  }, [explodedView, panel.normal]);

  return (
    <mesh
      name={getSurfaceMeshName(partId)}
      geometry={panel.geometry}
      material={material}
      position={offset}
      castShadow
      receiveShadow
      onClick={(e) => {
        if (e.delta > 6) return;
        e.stopPropagation();
        onSelect(partId);
      }}
      onPointerOver={(e) => {
        if (e.pointerType === 'touch') return;
        e.stopPropagation();
        document.body.style.cursor = isPickMode ? 'crosshair' : 'pointer';
        onHover(partId);
      }}
      onPointerOut={(e) => {
        if (e.pointerType === 'touch') return;
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        onHover(null);
      }}
    >
      {(isSelected || isHovered || isPickMode) && (
        <Edges
          threshold={18}
          scale={1.003}
          color={
            isPickMode
              ? isHovered
                ? '#38BDF8'
                : '#7DD3FC'
              : isSelected
              ? '#D9A66C'
              : '#F5F5F5'
          }
        />
      )}
    </mesh>
  );
}

interface FrontPanelsProps {
  panels: GeneratedFrontPanel[];
  selectedPart: SelectedPart;
  hoveredPart: SelectedPart;
  isPickMode?: boolean;
  explodedView: number;
  edgeChamferPolish: boolean;
  onSelect: (id: `front-panel-${number}`) => void;
  onHover: (id: `front-panel-${number}` | null) => void;
}

export function FrontPanels({
  panels,
  selectedPart,
  hoveredPart,
  isPickMode = false,
  explodedView,
  edgeChamferPolish,
  onSelect,
  onHover,
}: FrontPanelsProps) {
  return (
    <group name="front-polygonal-facade">
      {panels.map((panel) => {
        const partId: `front-panel-${number}` = `front-panel-${panel.index}`;
        return (
          <SingleFrontPanel
            key={`${panel.index}-${panels.length}`}
            panel={panel}
            isSelected={selectedPart === partId}
            isHovered={hoveredPart === partId}
            isPickMode={isPickMode}
            explodedView={explodedView}
            edgeChamferPolish={edgeChamferPolish}
            onSelect={onSelect}
            onHover={onHover}
          />
        );
      })}
    </group>
  );
}
