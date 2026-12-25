import { useEffect } from 'react';
import { Edges } from '@react-three/drei';
import { getSurfaceMeshName } from '@/src/lib/branding/surfaceResolver';
import {
  GeneratedCountertop,
  resolveStructureStyle,
} from '@/src/lib/geometry/polygonGenerator';
import { SelectedPart } from '@/src/types/configurator';
import { FurnitureConfig } from '@/src/types/furniture';
import { usePhysicalMaterial } from './usePhysicalMaterial';

interface CountertopProps {
  generated: GeneratedCountertop;
  config: FurnitureConfig;
  selectedPart: SelectedPart;
  hoveredPart: SelectedPart;
  isPickMode?: boolean;
  explodedView: number;
  onSelect: (id: 'countertop') => void;
  onHover: (id: 'countertop' | null) => void;
}

export function Countertop({
  generated,
  config,
  selectedPart,
  hoveredPart,
  isPickMode = false,
  explodedView,
  onSelect,
  onHover,
}: CountertopProps) {
  const material = usePhysicalMaterial(config.materials.countertop);
  const accentMetal = usePhysicalMaterial(config.materials.accentFacade);
  const baseMetal = usePhysicalMaterial(config.materials.base);
  const isSelected = selectedPart === 'countertop';
  const isHovered = hoveredPart === 'countertop';

  useEffect(() => {
    return () => {
      generated.geometry.dispose();
    };
  }, [generated.geometry]);

  const W = config.dimensions.width / 100;
  const D = config.dimensions.depth / 100;
  const riserH = config.accessories.riserHeightCm / 100;
  const liftY = explodedView * 0.28;
  const structureStyle = resolveStructureStyle(config);

  return (
    <group name="countertop-assembly" position={[0, liftY, 0]}>
      <mesh
        name={getSurfaceMeshName('countertop')}
        geometry={generated.geometry}
        material={material}
        castShadow={!config.materials.countertop.transparent}
        receiveShadow
        renderOrder={config.materials.countertop.transparent ? 2 : 0}
        onClick={(e) => {
          if (e.delta > 6) return;
          e.stopPropagation();
          onSelect('countertop');
        }}
        onPointerOver={(e) => {
          if (e.pointerType === 'touch') return;
          e.stopPropagation();
          document.body.style.cursor = isPickMode ? 'crosshair' : 'pointer';
          onHover('countertop');
        }}
        onPointerOut={(e) => {
          if (e.pointerType === 'touch') return;
          e.stopPropagation();
          document.body.style.cursor = 'auto';
          onHover(null);
        }}
      >
        {(isSelected || isHovered || isPickMode || config.materials.countertop.transparent) && (
          <Edges
            threshold={15}
            scale={1.002}
            color={
              isPickMode
                ? isHovered
                  ? '#38BDF8'
                  : '#7DD3FC'
                : isSelected
                ? '#D9A66C'
                : isHovered
                ? '#F5F5F5'
                : '#7EA0B4'
            }
          />
        )}
      </mesh>

      {/* Open perimeter metal bezel frame when transparent glass top is active */}
      {config.materials.countertop.transparent && (() => {
        const bezelW = generated.widthM * 0.96;
        const bezelD = generated.depthM * 0.94;
        const bar = 0.026;
        const yPos = generated.topY - generated.thicknessM - 0.008;
        return (
          <group position={[0, yPos, 0]}>
            <mesh position={[0, 0, bezelD / 2 - bar / 2]} material={baseMetal} receiveShadow>
              <boxGeometry args={[bezelW, 0.016, bar]} />
            </mesh>
            <mesh position={[0, 0, -bezelD / 2 + bar / 2]} material={baseMetal} receiveShadow>
              <boxGeometry args={[bezelW, 0.016, bar]} />
            </mesh>
            <mesh position={[-bezelW / 2 + bar / 2, 0, 0]} material={baseMetal} receiveShadow>
              <boxGeometry args={[bar, 0.016, Math.max(0.05, bezelD - bar * 2)]} />
            </mesh>
            <mesh position={[bezelW / 2 - bar / 2, 0, 0]} material={baseMetal} receiveShadow>
              <boxGeometry args={[bar, 0.016, Math.max(0.05, bezelD - bar * 2)]} />
            </mesh>
          </group>
        );
      })()}

      {/* Optional Architectural Transaction Riser Shelf */}
      {config.accessories.transactionRiser && structureStyle === 'counter' && (
        <group position={[0, generated.topY, D * 0.22]}>
          <mesh
            position={[-(W * 0.34), riserH / 2, 0]}
            material={accentMetal}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.024, riserH, 0.24]} />
          </mesh>
          <mesh
            position={[W * 0.34, riserH / 2, 0]}
            material={accentMetal}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.024, riserH, 0.24]} />
          </mesh>
          <mesh
            position={[0, riserH + 0.015, 0.02]}
            material={material}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[W * 0.78, 0.03, 0.32]} />
          </mesh>
        </group>
      )}

      {/* Optional Machined Cable Grommet */}
      {config.accessories.cableGrommet && (
        <group position={[W * 0.28, generated.topY + 0.002, -D * 0.22]}>
          <mesh material={accentMetal} receiveShadow>
            <cylinderGeometry args={[0.038, 0.04, 0.006, 24]} />
          </mesh>
          <mesh position={[0, 0.002, 0]}>
            <cylinderGeometry args={[0.026, 0.026, 0.005, 24]} />
            <meshStandardMaterial color="#0D0E10" roughness={0.8} metalness={0.2} />
          </mesh>
        </group>
      )}
    </group>
  );
}
