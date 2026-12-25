import { useEffect } from 'react';
import { Edges } from '@react-three/drei';
import { getSurfaceMeshName } from '@/src/lib/branding/surfaceResolver';
import { GeneratedSidePanel } from '@/src/lib/geometry/polygonGenerator';
import { SelectedPart } from '@/src/types/configurator';
import { MaterialSpec } from '@/src/types/furniture';
import { usePhysicalMaterial } from './usePhysicalMaterial';

interface SidePanelsProps {
  sidePanels: GeneratedSidePanel[];
  materialSpec: MaterialSpec;
  selectedPart: SelectedPart;
  hoveredPart: SelectedPart;
  isPickMode?: boolean;
  explodedView: number;
  onSelect: (id: 'side-left' | 'side-right') => void;
  onHover: (id: 'side-left' | 'side-right' | null) => void;
}

function SingleSideWing({
  panel,
  materialSpec,
  isSelected,
  isHovered,
  isPickMode = false,
  explodedView,
  onSelect,
  onHover,
}: {
  panel: GeneratedSidePanel;
  materialSpec: MaterialSpec;
  isSelected: boolean;
  isHovered: boolean;
  isPickMode?: boolean;
  explodedView: number;
  onSelect: (id: 'side-left' | 'side-right') => void;
  onHover: (id: 'side-left' | 'side-right' | null) => void;
}) {
  const material = usePhysicalMaterial(materialSpec);
  const partId = panel.side === 'left' ? 'side-left' : 'side-right';

  useEffect(() => {
    return () => {
      panel.geometry.dispose();
    };
  }, [panel.geometry]);

  const xOffset =
    explodedView * 0.28 * (panel.side === 'left' ? -1 : 1);

  const pickHighlight = isPickMode && panel.supportsBranding;

  return (
    <mesh
      name={panel.supportsBranding ? getSurfaceMeshName(partId) : undefined}
      geometry={panel.geometry}
      material={material}
      position={[xOffset, 0, 0]}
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
        document.body.style.cursor = pickHighlight ? 'crosshair' : 'pointer';
        onHover(partId);
      }}
      onPointerOut={(e) => {
        if (e.pointerType === 'touch') return;
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        onHover(null);
      }}
    >
      {(isSelected || isHovered || pickHighlight) && (
        <Edges
          threshold={18}
          scale={1.003}
          color={
            pickHighlight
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

export function SidePanels({
  sidePanels,
  materialSpec,
  selectedPart,
  hoveredPart,
  isPickMode = false,
  explodedView,
  onSelect,
  onHover,
}: SidePanelsProps) {
  return (
    <group name="side-panels">
      {sidePanels.map((panel) => {
        const partId = panel.side === 'left' ? 'side-left' : 'side-right';
        return (
          <SingleSideWing
            key={partId}
            panel={panel}
            materialSpec={materialSpec}
            isSelected={selectedPart === partId}
            isHovered={hoveredPart === partId}
            isPickMode={isPickMode}
            explodedView={explodedView}
            onSelect={onSelect}
            onHover={onHover}
          />
        );
      })}
    </group>
  );
}
