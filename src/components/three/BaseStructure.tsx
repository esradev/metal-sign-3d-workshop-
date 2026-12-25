import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Edges } from '@react-three/drei';
import {
  buildThickPolygonalPlate,
  mergeFlatGeometries,
} from '@/src/lib/geometry/geometryUtils';
import { getSurfaceMeshName } from '@/src/lib/branding/surfaceResolver';
import { resolveStructureStyle } from '@/src/lib/geometry/polygonGenerator';
import { SelectedPart } from '@/src/types/configurator';
import { FurnitureConfig } from '@/src/types/furniture';
import { usePhysicalMaterial } from './usePhysicalMaterial';

interface BaseStructureProps {
  config: FurnitureConfig;
  selectedPart: SelectedPart;
  hoveredPart: SelectedPart;
  isPickMode?: boolean;
  explodedView: number;
  onSelect: (id: 'base' | 'core') => void;
  onHover: (id: 'base' | 'core' | null) => void;
}

export function BaseStructure({
  config,
  selectedPart,
  hoveredPart,
  isPickMode = false,
  explodedView,
  onSelect,
  onHover,
}: BaseStructureProps) {
  const baseMat = usePhysicalMaterial(config.materials.base);
  const coreMat = usePhysicalMaterial(config.materials.core);
  const accentMat = usePhysicalMaterial(config.materials.accentFacade);

  const W = config.dimensions.width / 100;
  const H = config.dimensions.height / 100;
  const D = config.dimensions.depth / 100;
  const baseH = config.dimensions.baseHeight / 100;
  const topT = config.dimensions.countertopThickness / 100;
  const overhang = config.dimensions.countertopOverhang / 100;
  const bevelM = config.geometry.cornerBevelMm / 1000;

  const structureStyle = resolveStructureStyle(config);
  const tableBaseStyle = config.geometry.tableBaseStyle ?? 'twin-prism';
  const deskLegStyle = config.geometry.deskLegStyle ?? 'blade';

  const facadeTop = H - topT;
  const coreFrontZ = D / 2 - Math.min(overhang * 0.55, D * 0.16) - 0.025;
  const coreBackZ = -D / 2 + 0.02;
  const coreDepth = Math.max(0.22, coreFrontZ - coreBackZ);
  const coreCenterZ = (coreFrontZ + coreBackZ) / 2;

  const baseW = Math.max(0.4, W - 0.14);
  const baseD = Math.max(0.25, D - 0.14);

  const feetPositions = useMemo(() => {
    const xEdge = baseW / 2 - 0.06;
    const zEdge = baseD / 2 - 0.05;
    return [
      [-xEdge, 0.008, -zEdge],
      [xEdge, 0.008, -zEdge],
      [-xEdge, 0.008, zEdge],
      [xEdge, 0.008, zEdge],
    ] as Array<[number, number, number]>;
  }, [baseW, baseD]);

  // Procedural polygonal pedestal geometry for table-pedestal archetypes
  const tablePedestalGeo = useMemo(() => {
    if (structureStyle !== 'table-pedestal') return null;

    const legH = Math.max(0.18, facadeTop - 0.01);

    if (tableBaseStyle === 'split-trestle') {
      // Dramatic V-folded intersecting steel trestle planes for Polygon Dining
      const plates: THREE.BufferGeometry[] = [];
      const xOuter = W * 0.36;
      const xInner = W * 0.14;
      const zSpan = D * 0.34;
      const thick = 0.032;

      // Four angled folded wing blades forming an architectural split-V trestle
      const wings = [
        [
          new THREE.Vector3(-xInner, 0, -zSpan * 0.4),
          new THREE.Vector3(-xInner, 0, zSpan * 0.4),
          new THREE.Vector3(-xOuter, legH, zSpan * 0.8),
          new THREE.Vector3(-xOuter, legH, -zSpan * 0.8),
        ],
        [
          new THREE.Vector3(-xOuter * 0.82, 0, zSpan * 0.65),
          new THREE.Vector3(-xOuter * 0.82, 0, -zSpan * 0.65),
          new THREE.Vector3(-xInner * 0.6, legH, -zSpan * 0.28),
          new THREE.Vector3(-xInner * 0.6, legH, zSpan * 0.28),
        ],
        [
          new THREE.Vector3(xInner, 0, zSpan * 0.4),
          new THREE.Vector3(xInner, 0, -zSpan * 0.4),
          new THREE.Vector3(xOuter, legH, -zSpan * 0.8),
          new THREE.Vector3(xOuter, legH, zSpan * 0.8),
        ],
        [
          new THREE.Vector3(xOuter * 0.82, 0, -zSpan * 0.65),
          new THREE.Vector3(xOuter * 0.82, 0, zSpan * 0.65),
          new THREE.Vector3(xInner * 0.6, legH, zSpan * 0.28),
          new THREE.Vector3(xInner * 0.6, legH, -zSpan * 0.28),
        ],
      ];
      for (const w of wings) {
        plates.push(buildThickPolygonalPlate(w, thick, bevelM, 0));
      }
      return mergeFlatGeometries(plates);
    }

    if (tableBaseStyle === 'folded-ribbon') {
      // Sculptural asymmetric folded-ribbon metal support for narrow Sculpt Console
      const plates: THREE.BufferGeometry[] = [];
      const xL = -W * 0.38;
      const xMid = -W * 0.04;
      const xR = W * 0.38;
      const zF = D * 0.36;
      const zB = -D * 0.36;
      const thick = 0.026;

      // Left swept ribbon fold
      plates.push(
        buildThickPolygonalPlate(
          [
            new THREE.Vector3(xL, 0, zF),
            new THREE.Vector3(xL + 0.14, 0, zB),
            new THREE.Vector3(xMid, legH, zB * 0.8),
            new THREE.Vector3(xMid - 0.12, legH, zF * 0.85),
          ],
          thick,
          bevelM,
          0
        )
      );
      // Center diagonal cross fold
      plates.push(
        buildThickPolygonalPlate(
          [
            new THREE.Vector3(xMid - 0.08, 0, zB * 0.85),
            new THREE.Vector3(xMid + 0.08, 0, zF * 0.85),
            new THREE.Vector3(xR - 0.12, legH, zF * 0.75),
            new THREE.Vector3(xR, legH, zB * 0.85),
          ],
          thick,
          bevelM,
          0
        )
      );
      // Right vertical stabilizing blade
      plates.push(
        buildThickPolygonalPlate(
          [
            new THREE.Vector3(xR - 0.05, 0, -zF * 0.7),
            new THREE.Vector3(xR + 0.02, 0, zF * 0.7),
            new THREE.Vector3(xR, legH, zF * 0.85),
            new THREE.Vector3(xR - 0.06, legH, -zF * 0.85),
          ],
          thick,
          bevelM,
          0
        )
      );
      return mergeFlatGeometries(plates);
    }

    return null;
  }, [structureStyle, tableBaseStyle, W, D, facadeTop, bevelM]);

  useEffect(() => {
    return () => {
      tablePedestalGeo?.dispose();
    };
  }, [tablePedestalGeo]);

  const isBaseSelected = selectedPart === 'base';
  const isBaseHovered = hoveredPart === 'base';
  const isCoreSelected = selectedPart === 'core';
  const isCoreHovered = hoveredPart === 'core';

  // ---------------------------------------------------------------------------
  // 1. TABLE-PEDESTAL ARCHETYPE (Vertex Conference, Prism Coffee, Hexa, Dining, Console)
  // ---------------------------------------------------------------------------
  if (structureStyle === 'table-pedestal') {
    const legH = Math.max(0.18, facadeTop - 0.015);

    if (tableBaseStyle === 'hexa-column') {
      // Sculptural hexagonal central column + chamfered hex foot plate
      const colRadiusTop = Math.min(W, D) * 0.24;
      const colRadiusBot = Math.min(W, D) * 0.17;
      return (
        <group name="table-hexa-column">
          <mesh
            position={[0, legH / 2 + 0.02, 0]}
            material={baseMat}
            castShadow
            receiveShadow
            onClick={(e) => {
              if (e.delta > 6) return;
              e.stopPropagation();
              onSelect('base');
            }}
            onPointerOver={(e) => {
              if (e.pointerType === 'touch') return;
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
              onHover('base');
            }}
            onPointerOut={(e) => {
              if (e.pointerType === 'touch') return;
              e.stopPropagation();
              document.body.style.cursor = 'auto';
              onHover(null);
            }}
          >
            <cylinderGeometry args={[colRadiusTop, colRadiusBot, legH - 0.02, 6]} />
            {(isBaseSelected || isBaseHovered) && (
              <Edges threshold={12} color={isBaseSelected ? '#D9A66C' : '#F5F5F5'} />
            )}
          </mesh>
          <mesh position={[0, 0.014, 0]} material={accentMat} castShadow receiveShadow>
            <cylinderGeometry args={[colRadiusTop * 1.45, colRadiusTop * 1.55, 0.028, 6]} />
          </mesh>
        </group>
      );
    }

    if (tableBaseStyle === 'central-prism') {
      // Prism Coffee Table: recessed tapered geometric base plinth supporting the faceted skirt
      return (
        <group name="table-central-prism">
          <mesh
            position={[0, 0.018, 0]}
            material={baseMat}
            castShadow
            receiveShadow
            onClick={(e) => {
              if (e.delta > 6) return;
              e.stopPropagation();
              onSelect('base');
            }}
          >
            <boxGeometry args={[W * 0.56, 0.036, D * 0.52]} />
            {(isBaseSelected || isBaseHovered) && (
              <Edges color={isBaseSelected ? '#D9A66C' : '#F5F5F5'} />
            )}
          </mesh>
          <mesh
            position={[0, legH * 0.5, 0]}
            material={coreMat}
            castShadow
            receiveShadow
            onClick={(e) => {
              if (e.delta > 6) return;
              e.stopPropagation();
              onSelect('core');
            }}
          >
            <boxGeometry args={[W * 0.68, legH * 0.92, D * 0.64]} />
          </mesh>
        </group>
      );
    }

    if (
      (tableBaseStyle === 'split-trestle' || tableBaseStyle === 'folded-ribbon') &&
      tablePedestalGeo
    ) {
      return (
        <group name="table-faceted-pedestal">
          <mesh
            geometry={tablePedestalGeo}
            material={baseMat}
            castShadow
            receiveShadow
            onClick={(e) => {
              if (e.delta > 6) return;
              e.stopPropagation();
              onSelect('base');
            }}
            onPointerOver={(e) => {
              if (e.pointerType === 'touch') return;
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
              onHover('base');
            }}
            onPointerOut={(e) => {
              if (e.pointerType === 'touch') return;
              e.stopPropagation();
              document.body.style.cursor = 'auto';
              onHover(null);
            }}
          >
            {(isBaseSelected || isBaseHovered) && (
              <Edges threshold={15} color={isBaseSelected ? '#D9A66C' : '#F5F5F5'} />
            )}
          </mesh>
          {/* Under-top structural spine */}
          <mesh
            position={[0, facadeTop - 0.04, 0]}
            material={coreMat}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[W * 0.78, 0.05, D * 0.24]} />
          </mesh>
        </group>
      );
    }

    // Default 'twin-prism' (Vertex Conference)
    const legSpanX = W * 0.3;
    return (
      <group name="table-twin-prism">
        <mesh
          position={[0, H * 0.56, 0]}
          material={coreMat}
          castShadow
          receiveShadow
          onClick={(e) => {
            if (e.delta > 6) return;
            e.stopPropagation();
            onSelect('core');
          }}
        >
          <boxGeometry args={[W * 0.68, 0.08, 0.18]} />
          {(isCoreSelected || isCoreHovered) && (
            <Edges color={isCoreSelected ? '#D9A66C' : '#F5F5F5'} />
          )}
        </mesh>

        {[-legSpanX, legSpanX].map((lx, idx) => (
          <group key={idx} position={[lx, 0, 0]}>
            <mesh
              position={[0, legH / 2, 0]}
              material={baseMat}
              castShadow
              receiveShadow
              onClick={(e) => {
                if (e.delta > 6) return;
                e.stopPropagation();
                onSelect('base');
              }}
              onPointerOver={(e) => {
                if (e.pointerType === 'touch') return;
                e.stopPropagation();
                document.body.style.cursor = 'pointer';
                onHover('base');
              }}
              onPointerOut={(e) => {
                if (e.pointerType === 'touch') return;
                e.stopPropagation();
                document.body.style.cursor = 'auto';
                onHover(null);
              }}
            >
              <cylinderGeometry args={[D * 0.16, D * 0.25, legH, 6]} />
              {(isBaseSelected || isBaseHovered) && (
                <Edges
                  threshold={15}
                  color={isBaseSelected ? '#D9A66C' : '#F5F5F5'}
                />
              )}
            </mesh>
            <mesh position={[0, 0.012, 0]} material={accentMat} receiveShadow>
              <cylinderGeometry args={[D * 0.27, D * 0.29, 0.024, 6]} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. DESK-OPEN ARCHETYPE (Executive Blade, Industrial Workstation, Cyber Desk)
  // ---------------------------------------------------------------------------
  if (structureStyle === 'desk-open') {
    const apronH = Math.min(0.22, Math.max(0.12, (facadeTop - baseH) * 0.28));
    const apronCenterY = facadeTop - apronH / 2;

    return (
      <group name="open-legroom-desk-chassis">
        {/* Recessed Structural Frame & Apron Backing */}
        <mesh
          name={getSurfaceMeshName('core')}
          position={[0, apronCenterY, D * 0.24]}
          material={coreMat}
          castShadow
          receiveShadow
          onClick={(e) => {
            if (e.delta > 6) return;
            e.stopPropagation();
            onSelect('core');
          }}
        >
          <boxGeometry args={[W * 0.9, apronH, 0.032]} />
          {(isCoreSelected || isCoreHovered || isPickMode) && (
            <Edges
              color={
                isPickMode
                  ? isCoreHovered
                    ? '#38BDF8'
                    : '#7DD3FC'
                  : isCoreSelected
                  ? '#D9A66C'
                  : '#F5F5F5'
              }
            />
          )}
        </mesh>

        {/* Cross-rail structural beam */}
        <mesh
          position={[0, facadeTop - 0.035, 0]}
          material={baseMat}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[W * 0.88, 0.045, 0.08]} />
        </mesh>

        {/* Industrial Workstation exposed rear cross-tie */}
        {deskLegStyle === 'truss' && (
          <mesh position={[0, H * 0.32, -D * 0.26]} material={accentMat} castShadow>
            <boxGeometry args={[W * 0.88, 0.036, 0.036]} />
          </mesh>
        )}

        {/* Optional under-desk drawer pedestal on right/left */}
        {config.accessories.storagePedestal && (
          <group position={[-W * 0.29, (facadeTop - 0.04) * 0.52, -0.04]}>
            <mesh material={baseMat} castShadow receiveShadow>
              <boxGeometry args={[Math.min(0.42, W * 0.26), facadeTop * 0.56, D * 0.68]} />
            </mesh>
            {[-0.1, 0, 0.1].map((dy, idx) => (
              <mesh
                key={idx}
                position={[0, dy, -(D * 0.68) / 2 - 0.004]}
                material={accentMat}
              >
                <boxGeometry args={[Math.min(0.24, W * 0.14), 0.008, 0.006]} />
              </mesh>
            ))}
          </group>
        )}
      </group>
    );
  }

  // ---------------------------------------------------------------------------
  // 3. COUNTER ARCHETYPE (Reception & Retail Counters 01..12)
  // ---------------------------------------------------------------------------
  const staffDeskY = Math.min(0.75, facadeTop - 0.14);
  const hasStaffRecess = H >= 0.88;
  const footClearance = config.finishing.levelingFeetVisible ? 0.016 : 0;
  const effectiveBaseH = Math.max(0.03, baseH - footClearance);

  return (
    <group name="desk-base-and-core">
      {/* Recessed Toe-Kick Plinth */}
      <group position={[0, -explodedView * 0.12, 0]}>
        <mesh
          position={[0, footClearance + effectiveBaseH / 2, -0.02]}
          material={baseMat}
          castShadow
          receiveShadow
          onClick={(e) => {
            if (e.delta > 6) return;
            e.stopPropagation();
            onSelect('base');
          }}
          onPointerOver={(e) => {
            if (e.pointerType === 'touch') return;
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
            onHover('base');
          }}
          onPointerOut={(e) => {
            if (e.pointerType === 'touch') return;
            e.stopPropagation();
            document.body.style.cursor = 'auto';
            onHover(null);
          }}
        >
          <boxGeometry args={[baseW, effectiveBaseH, baseD]} />
          {(isBaseSelected || isBaseHovered) && (
            <Edges color={isBaseSelected ? '#D9A66C' : '#F5F5F5'} />
          )}
        </mesh>

        {/* Optional Machined Leveling Feet */}
        {config.finishing.levelingFeetVisible &&
          feetPositions.map((pos, idx) => (
            <mesh key={idx} position={pos} material={accentMat} castShadow>
              <cylinderGeometry args={[0.022, 0.026, 0.016, 16]} />
            </mesh>
          ))}
      </group>

      {/* Inner Carcass / Structural Chassis */}
      <group
        position={[0, 0, -explodedView * 0.16]}
        onClick={(e) => {
          if (e.delta > 6) return;
          e.stopPropagation();
          onSelect('core');
        }}
        onPointerOver={(e) => {
          if (e.pointerType === 'touch') return;
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          onHover('core');
        }}
        onPointerOut={(e) => {
          if (e.pointerType === 'touch') return;
          e.stopPropagation();
          document.body.style.cursor = 'auto';
          onHover(null);
        }}
      >
        {/* Front Structural Backing Plate */}
        <mesh
          name={getSurfaceMeshName('core')}
          position={[0, baseH + (facadeTop - baseH) / 2, coreFrontZ]}
          material={coreMat}
          castShadow
          receiveShadow
        >
          <boxGeometry
            args={[
              W - 0.03,
              Math.max(0.15, facadeTop - baseH - 0.004),
              0.036,
            ]}
          />
          {(isCoreSelected || isCoreHovered || isPickMode) && (
            <Edges
              color={
                isPickMode
                  ? isCoreHovered
                    ? '#38BDF8'
                    : '#7DD3FC'
                  : isCoreSelected
                  ? '#D9A66C'
                  : '#F5F5F5'
              }
            />
          )}
        </mesh>

        {/* Seam Shadow Trim Backing */}
        {config.finishing.seamShadowTrim && (
          <mesh
            position={[0, baseH + (facadeTop - baseH) / 2, coreFrontZ + 0.02]}
            receiveShadow
          >
            <boxGeometry
              args={[
                W - 0.04,
                Math.max(0.14, facadeTop - baseH - 0.01),
                0.008,
              ]}
            />
            <meshStandardMaterial color="#0A0B0D" roughness={0.9} metalness={0.2} />
          </mesh>
        )}

        {/* Staff-Side Inner Work Surface */}
        {hasStaffRecess ? (
          <>
            <mesh
              position={[0, staffDeskY, coreCenterZ]}
              material={coreMat}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[W - 0.05, 0.032, coreDepth]} />
            </mesh>
            {[-W * 0.45, W * 0.45].map((px, i) => (
              <mesh
                key={i}
                position={[px, baseH + (facadeTop - baseH) / 2, coreCenterZ]}
                material={coreMat}
                castShadow
                receiveShadow
              >
                <boxGeometry
                  args={[0.028, facadeTop - baseH - 0.01, coreDepth * 0.92]}
                />
              </mesh>
            ))}
          </>
        ) : (
          <mesh
            position={[0, baseH + (facadeTop - baseH) / 2, coreCenterZ]}
            material={coreMat}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[W - 0.06, facadeTop - baseH - 0.01, coreDepth]} />
          </mesh>
        )}

        {/* Optional Under-Desk Storage Drawer Pedestal */}
        {config.accessories.storagePedestal && hasStaffRecess && (
          <group
            position={[
              -W * 0.28,
              baseH + (staffDeskY - baseH) / 2 - 0.01,
              coreCenterZ - coreDepth * 0.08,
            ]}
          >
            <mesh material={baseMat} castShadow receiveShadow>
              <boxGeometry
                args={[
                  Math.min(0.46, W * 0.28),
                  Math.max(0.28, staffDeskY - baseH - 0.04),
                  Math.min(0.48, coreDepth * 0.78),
                ]}
              />
            </mesh>
            {[-0.14, 0, 0.14].map((dy, idx) => (
              <mesh
                key={idx}
                position={[
                  0,
                  dy,
                  -Math.min(0.48, coreDepth * 0.78) / 2 - 0.004,
                ]}
                material={accentMat}
              >
                <boxGeometry args={[Math.min(0.28, W * 0.16), 0.01, 0.008]} />
              </mesh>
            ))}
          </group>
        )}

        {/* Optional Illuminated Vitrine Display Well (for Diamond Display) */}
        {config.accessories.displayVitrine && (
          <group position={[0, facadeTop - 0.08, coreCenterZ * 0.4]}>
            <mesh receiveShadow>
              <boxGeometry args={[W * 0.84, 0.12, D * 0.72]} />
              <meshStandardMaterial color="#121417" roughness={0.85} metalness={0.2} />
            </mesh>
            {/* Geometric display plinth risers inside vitrine */}
            {[-W * 0.22, 0, W * 0.22].map((dx, i) => (
              <mesh key={i} position={[dx, 0.04, 0]} material={accentMat} castShadow>
                <cylinderGeometry args={[0.07, 0.085, 0.04, 6]} />
              </mesh>
            ))}
          </group>
        )}
      </group>

      {/* Optional Front Visitor Bag Ledge */}
      {config.accessories.bagShelf && (
        <group
          position={[
            0,
            Math.max(baseH + 0.28, facadeTop * 0.62),
            D / 2 + (config.geometry.panelDepthCm / 100) * 0.65 + 0.07,
          ]}
        >
          <mesh material={accentMat} castShadow receiveShadow>
            <boxGeometry args={[W * 0.56, 0.022, 0.16]} />
          </mesh>
        </group>
      )}
    </group>
  );
}
