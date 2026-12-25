import { useMemo } from 'react';
import * as THREE from 'three';
import {
  GeneratedFrontPanel,
  resolveStructureStyle,
} from '@/src/lib/geometry/polygonGenerator';
import { getRadialGlowTexture } from '@/src/lib/materials/proceduralTextures';
import { FurnitureConfig } from '@/src/types/furniture';

interface LEDLightingProps {
  config: FurnitureConfig;
  panels: GeneratedFrontPanel[];
  isSoftwareGl: boolean;
}

export function LEDLighting({ config, panels, isSoftwareGl }: LEDLightingProps) {
  const { led, dimensions, geometry } = config;
  const glowTex = useMemo(() => getRadialGlowTexture(), []);

  if (!led.enabled) return null;

  const W = dimensions.width / 100;
  const H = dimensions.height / 100;
  const D = dimensions.depth / 100;
  const baseH = dimensions.baseHeight / 100;
  const topT = dimensions.countertopThickness / 100;
  const overhang = dimensions.countertopOverhang / 100;
  const stripThick = Math.max(0.008, led.stripWidthMm / 1000);
  const structureStyle = resolveStructureStyle(config);

  const showBaseLed =
    led.position === 'under-base' || led.position === 'base-and-counter';
  const showCounterLed =
    led.position === 'under-counter' || led.position === 'base-and-counter';
  const showSeamLed = led.position === 'panel-seams';

  const zFront = D / 2 - Math.min(overhang * 0.55, D * 0.16) + 0.015;
  const emissiveMult = Math.max(0.4, led.intensity * 1.45);
  const lightIntensity = led.intensity * 1.1;

  const seamGlowPanels = panels.filter((p) => p.isAccent);

  return (
    <group name="integrated-led-lighting">
      {/* Under-Base Toe-Kick Plinth Lighting (Counters) */}
      {showBaseLed && structureStyle === 'counter' && (
        <group>
          <mesh position={[0, baseH - 0.01, D / 2 - 0.055]}>
            <boxGeometry args={[W - 0.12, stripThick * 0.55, stripThick]} />
            <meshStandardMaterial
              color={led.color}
              emissive={led.color}
              emissiveIntensity={emissiveMult}
              toneMapped={false}
              roughness={0.2}
            />
          </mesh>

          {[-1, 1].map((sign) => (
            <mesh
              key={sign}
              position={[sign * (W / 2 - 0.055), baseH - 0.01, 0]}
            >
              <boxGeometry args={[stripThick, stripThick * 0.55, D - 0.16]} />
              <meshStandardMaterial
                color={led.color}
                emissive={led.color}
                emissiveIntensity={emissiveMult * 0.9}
                toneMapped={false}
                roughness={0.2}
              />
            </mesh>
          ))}

          <pointLight
            position={[-W * 0.25, Math.max(0.05, baseH * 0.65), D / 2 + 0.08]}
            color={led.color}
            intensity={lightIntensity}
            distance={2.2}
            decay={2}
          />
          <pointLight
            position={[W * 0.25, Math.max(0.05, baseH * 0.65), D / 2 + 0.08]}
            color={led.color}
            intensity={lightIntensity}
            distance={2.2}
            decay={2}
          />

          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.003, D / 2 + 0.04]}
          >
            <planeGeometry args={[W * 1.18, 0.72]} />
            <meshBasicMaterial
              map={glowTex}
              color={led.color}
              transparent
              opacity={Math.min(0.45, led.intensity * 0.18)}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {/* Under-Countertop / Desk Rear & Underside LED Strip */}
      {(showCounterLed || (showBaseLed && structureStyle !== 'counter')) && (
        <group>
          <mesh
            position={[
              0,
              H - topT - 0.008,
              structureStyle === 'desk-open'
                ? -D * 0.42
                : zFront + Math.min(overhang * 0.45, 0.08),
            ]}
          >
            <boxGeometry
              args={[
                W * 0.92 + overhang * 0.3,
                stripThick * 0.5,
                stripThick * 0.85,
              ]}
            />
            <meshStandardMaterial
              color={led.color}
              emissive={led.color}
              emissiveIntensity={emissiveMult}
              toneMapped={false}
              roughness={0.2}
            />
          </mesh>
          <pointLight
            position={[
              0,
              H - topT - 0.05,
              structureStyle === 'desk-open'
                ? 0
                : zFront + (geometry.panelDepthCm / 100) * 0.6 + 0.12,
            ]}
            color={led.color}
            intensity={lightIntensity * 1.1}
            distance={2.4}
            decay={2}
          />
          {!isSoftwareGl && structureStyle === 'table-pedestal' && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
              <planeGeometry args={[W * 1.1, D * 1.25]} />
              <meshBasicMaterial
                map={glowTex}
                color={led.color}
                transparent
                opacity={Math.min(0.28, led.intensity * 0.12)}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>
      )}

      {/* Architectural Panel-Seam Accent Glow */}
      {showSeamLed &&
        seamGlowPanels.map((p) => (
          <group
            key={p.index}
            position={[p.centroid.x, p.centroid.y, p.centroid.z - 0.012]}
          >
            <mesh>
              <boxGeometry
                args={[
                  Math.max(0.04, (p.widthCm / 100) * 0.7),
                  Math.max(0.04, (p.heightCm / 100) * 0.7),
                  stripThick * 0.7,
                ]}
              />
              <meshStandardMaterial
                color={led.color}
                emissive={led.color}
                emissiveIntensity={emissiveMult * 0.85}
                toneMapped={false}
              />
            </mesh>
            <pointLight
              position={[0, 0, 0.18]}
              color={led.color}
              intensity={lightIntensity * 0.65}
              distance={1.6}
              decay={2}
            />
          </group>
        ))}
    </group>
  );
}
