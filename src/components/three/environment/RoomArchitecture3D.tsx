import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Grid } from '@react-three/drei';
import {
  getFloorTextureBundle,
  getWallTextureBundle,
} from '@/src/lib/environment/architecturalTextures';
import {
  ArchitecturalOpening,
  EnvironmentConfig,
  WallSide,
} from '@/src/types/environment';

interface RoomArchitecture3DProps {
  environment: EnvironmentConfig;
  showShadows: boolean;
  isSoftwareGl: boolean;
  globalShowGrid: boolean;
}

function cloneWithRepeat(
  tex: THREE.CanvasTexture | undefined,
  rx: number,
  ry: number
): THREE.CanvasTexture | undefined {
  if (!tex) return undefined;
  const cloned = tex.clone();
  cloned.wrapS = THREE.RepeatWrapping;
  cloned.wrapT = THREE.RepeatWrapping;
  cloned.repeat.set(Math.max(0.25, rx), Math.max(0.25, ry));
  cloned.needsUpdate = true;
  return cloned;
}

interface WallPanelProps {
  side: WallSide;
  widthM: number;
  heightM: number;
  thicknessM: number;
  position: [number, number, number];
  rotationY: number;
  materialId: EnvironmentConfig['walls']['material'];
  color: string;
  skirtingColor: string;
  openings: ArchitecturalOpening[];
  castShadow: boolean;
  receiveShadow: boolean;
}

function WallSegmentWithOpenings({
  side,
  widthM,
  heightM,
  thicknessM,
  position,
  rotationY,
  materialId,
  color,
  skirtingColor,
  openings,
  castShadow,
  receiveShadow,
}: WallPanelProps) {
  const isGlassWall = materialId === 'glass-partition-wall';

  const wallOpenings = useMemo(
    () => openings.filter((op) => op.wall === side),
    [openings, side]
  );

  // Build wall ExtrudeGeometry with rectangular holes for openings
  const wallGeometry = useMemo(() => {
    if (isGlassWall) return null;
    const hw = widthM / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-hw, 0);
    shape.lineTo(hw, 0);
    shape.lineTo(hw, heightM);
    shape.lineTo(-hw, heightM);
    shape.closePath();

    for (const op of wallOpenings) {
      const opW = Math.min(widthM - 0.16, Math.max(0.3, op.widthMm / 1000));
      const sillY =
        op.type === 'door' || op.type === 'glass-partition' || op.type === 'storefront-glass'
          ? 0
          : Math.max(0, Math.min(heightM - 0.35, op.sillHeightMm / 1000));
      const opH = Math.min(heightM - sillY - 0.08, Math.max(0.3, op.heightMm / 1000));
      const cx = Math.max(
        -hw + opW / 2 + 0.08,
        Math.min(hw - opW / 2 - 0.08, op.offsetMm / 1000)
      );

      if (opW <= 0.1 || opH <= 0.1) continue;

      const hole = new THREE.Path();
      hole.moveTo(cx - opW / 2, sillY);
      hole.lineTo(cx + opW / 2, sillY);
      hole.lineTo(cx + opW / 2, sillY + opH);
      hole.lineTo(cx - opW / 2, sillY + opH);
      hole.closePath();
      shape.holes.push(hole);
    }

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: thicknessM,
      bevelEnabled: false,
      curveSegments: 1,
    });
    // Center along Z thickness and normalize UVs to meters so textures tile seamlessly
    geo.translate(0, 0, -thicknessM / 2);

    const posAttr = geo.attributes.position;
    const normAttr = geo.attributes.normal;
    const uvAttr = geo.attributes.uv;
    if (posAttr && normAttr && uvAttr) {
      for (let i = 0; i < posAttr.count; i++) {
        const nx = Math.abs(normAttr.getX(i));
        const px = posAttr.getX(i);
        const py = posAttr.getY(i);
        const pz = posAttr.getZ(i);
        if (nx > 0.7) {
          uvAttr.setXY(i, pz, py);
        } else {
          uvAttr.setXY(i, px + hw, py);
        }
      }
      uvAttr.needsUpdate = true;
    }

    return geo;
  }, [isGlassWall, widthM, heightM, thicknessM, wallOpenings]);

  useEffect(() => {
    return () => {
      wallGeometry?.dispose();
    };
  }, [wallGeometry]);

  const texBundle = useMemo(
    () => getWallTextureBundle(materialId, color),
    [materialId, color]
  );

  const scaledTextures = useMemo(() => {
    const scaleFactor =
      materialId === 'wood-slats'
        ? 1.15
        : materialId === 'exposed-brick'
        ? 0.9
        : materialId === 'decorative-panels'
        ? 0.55
        : 0.55;
    return {
      map: cloneWithRepeat(texBundle.map, scaleFactor, scaleFactor),
      roughnessMap: cloneWithRepeat(texBundle.roughnessMap, scaleFactor, scaleFactor),
      bumpMap: cloneWithRepeat(texBundle.bumpMap, scaleFactor, scaleFactor),
    };
  }, [texBundle, materialId]);

  useEffect(() => {
    return () => {
      scaledTextures.map?.dispose();
      scaledTextures.roughnessMap?.dispose();
      scaledTextures.bumpMap?.dispose();
    };
  }, [scaledTextures]);

  const wallRoughness =
    materialId === 'marble-stone'
      ? 0.28
      : materialId === 'decorative-panels'
      ? 0.58
      : materialId === 'wood-slats'
      ? 0.62
      : materialId === 'exposed-brick'
      ? 0.88
      : materialId === 'architectural-concrete'
      ? 0.72
      : 0.82;

  const floorLevelBreaks = useMemo(() => {
    if (isGlassWall) return [];
    const spans: Array<{ start: number; end: number }> = [];
    const cuts = wallOpenings
      .filter((op) => op.sillHeightMm <= 60 || op.type !== 'window')
      .map((op) => {
        const opW = Math.min(widthM - 0.16, Math.max(0.3, op.widthMm / 1000));
        const cx = Math.max(
          -widthM / 2 + opW / 2 + 0.08,
          Math.min(widthM / 2 - opW / 2 - 0.08, op.offsetMm / 1000)
        );
        return { min: cx - opW / 2, max: cx + opW / 2 };
      })
      .sort((a, b) => a.min - b.min);

    let cursor = -widthM / 2;
    for (const c of cuts) {
      if (c.min - cursor > 0.06) {
        spans.push({ start: cursor, end: c.min });
      }
      cursor = Math.max(cursor, c.max);
    }
    if (widthM / 2 - cursor > 0.06) {
      spans.push({ start: cursor, end: widthM / 2 });
    }
    return spans;
  }, [isGlassWall, wallOpenings, widthM]);

  return (
    <group position={position} rotation={[0, rotationY, 0]} name={`wall-${side}`}>
      {isGlassWall ? (
        <group>
          {/* Full glass wall */}
          <mesh position={[0, heightM / 2, 0]} receiveShadow={receiveShadow}>
            <boxGeometry args={[widthM, heightM - 0.08, 0.024]} />
            <meshStandardMaterial
              color="#CFE3EE"
              transparent
              opacity={0.28}
              roughness={0.08}
              metalness={0.12}
            />
          </mesh>
          {/* Top & bottom track + vertical mullions */}
          <mesh position={[0, 0.025, 0]} castShadow={castShadow}>
            <boxGeometry args={[widthM, 0.05, 0.055]} />
            <meshStandardMaterial color={skirtingColor} roughness={0.4} metalness={0.75} />
          </mesh>
          <mesh position={[0, heightM - 0.025, 0]} castShadow={castShadow}>
            <boxGeometry args={[widthM, 0.05, 0.055]} />
            <meshStandardMaterial color={skirtingColor} roughness={0.4} metalness={0.75} />
          </mesh>
          {Array.from({ length: Math.max(2, Math.floor(widthM / 1.2)) + 1 }).map(
            (_, idx, arr) => {
              const t = idx / (arr.length - 1);
              const mx = -widthM / 2 + t * widthM;
              return (
                <mesh key={idx} position={[mx, heightM / 2, 0]} castShadow={castShadow}>
                  <boxGeometry args={[0.04, heightM, 0.05]} />
                  <meshStandardMaterial
                    color={skirtingColor}
                    roughness={0.38}
                    metalness={0.75}
                  />
                </mesh>
              );
            }
          )}
        </group>
      ) : (
        wallGeometry && (
          <>
            <mesh
              geometry={wallGeometry}
              castShadow={castShadow}
              receiveShadow={receiveShadow}
            >
              <meshStandardMaterial
                color={texBundle.bakeBaseColor ? '#FFFFFF' : color}
                map={scaledTextures.map}
                roughnessMap={scaledTextures.roughnessMap}
                bumpMap={scaledTextures.bumpMap}
                bumpScale={materialId === 'exposed-brick' ? 0.018 : 0.008}
                roughness={wallRoughness}
                metalness={0.04}
              />
            </mesh>

            {/* Architectural Baseboard / Skirting Trim */}
            {floorLevelBreaks.map((span, idx) => {
              const len = span.end - span.start;
              const cx = (span.start + span.end) / 2;
              return (
                <mesh
                  key={idx}
                  position={[cx, 0.045, thicknessM / 2 + 0.008]}
                  receiveShadow={receiveShadow}
                >
                  <boxGeometry args={[len, 0.09, 0.016]} />
                  <meshStandardMaterial
                    color={skirtingColor}
                    roughness={0.48}
                    metalness={0.28}
                  />
                </mesh>
              );
            })}
          </>
        )
      )}

      {/* Render Framed Architectural Openings (Doors, Windows, Partitions, Storefronts) */}
      {wallOpenings.map((op) => {
        const opW = Math.min(widthM - 0.16, Math.max(0.3, op.widthMm / 1000));
        const sillY =
          op.type === 'door' || op.type === 'glass-partition' || op.type === 'storefront-glass'
            ? 0
            : Math.max(0, Math.min(heightM - 0.35, op.sillHeightMm / 1000));
        const opH = Math.min(heightM - sillY - 0.08, Math.max(0.3, op.heightMm / 1000));
        const cx = Math.max(
          -widthM / 2 + opW / 2 + 0.08,
          Math.min(widthM / 2 - opW / 2 - 0.08, op.offsetMm / 1000)
        );
        const frameCol = op.frameColor ?? '#25282D';
        const frameDepth = thicknessM + 0.025;
        const bar = 0.045;

        return (
          <group
            key={op.id}
            position={[cx, sillY, 0]}
            name={`opening-${op.type}-${op.id}`}
          >
            {/* Perimeter Jambs */}
            <mesh position={[-opW / 2 + bar / 2, opH / 2, 0]} castShadow={castShadow}>
              <boxGeometry args={[bar, opH, frameDepth]} />
              <meshStandardMaterial color={frameCol} roughness={0.42} metalness={0.55} />
            </mesh>
            <mesh position={[opW / 2 - bar / 2, opH / 2, 0]} castShadow={castShadow}>
              <boxGeometry args={[bar, opH, frameDepth]} />
              <meshStandardMaterial color={frameCol} roughness={0.42} metalness={0.55} />
            </mesh>
            <mesh position={[0, opH - bar / 2, 0]} castShadow={castShadow}>
              <boxGeometry args={[opW, bar, frameDepth]} />
              <meshStandardMaterial color={frameCol} roughness={0.42} metalness={0.55} />
            </mesh>

            {op.type === 'window' && (
              <>
                <mesh position={[0, bar / 2, 0]} castShadow={castShadow}>
                  <boxGeometry args={[opW + 0.06, bar * 1.1, frameDepth + 0.04]} />
                  <meshStandardMaterial color={frameCol} roughness={0.42} metalness={0.55} />
                </mesh>
                {opW > 1.4 && (
                  <mesh position={[0, opH / 2, 0]}>
                    <boxGeometry args={[0.032, opH - bar * 2, frameDepth * 0.7]} />
                    <meshStandardMaterial color={frameCol} roughness={0.42} metalness={0.55} />
                  </mesh>
                )}
                <mesh position={[0, opH / 2, 0]}>
                  <boxGeometry args={[opW - bar * 2, opH - bar * 2, 0.016]} />
                  <meshStandardMaterial
                    color="#BFD9EB"
                    transparent
                    opacity={0.28}
                    roughness={0.08}
                    metalness={0.1}
                  />
                </mesh>
              </>
            )}

            {op.type === 'door' && (
              <>
                {/* Door leaf */}
                <mesh
                  position={[0, (opH - bar) / 2, 0]}
                  castShadow={castShadow}
                  receiveShadow={receiveShadow}
                >
                  <boxGeometry args={[opW - bar * 2, opH - bar, 0.046]} />
                  <meshStandardMaterial color="#4A3B30" roughness={0.56} metalness={0.08} />
                </mesh>
                {/* Brushed metal handle on interior & exterior sides */}
                <mesh position={[opW * 0.34, 1.02, 0.045]}>
                  <boxGeometry args={[0.13, 0.022, 0.035]} />
                  <meshStandardMaterial color="#C8CDD4" roughness={0.26} metalness={0.88} />
                </mesh>
                <mesh position={[opW * 0.34, 1.02, -0.045]}>
                  <boxGeometry args={[0.13, 0.022, 0.035]} />
                  <meshStandardMaterial color="#C8CDD4" roughness={0.26} metalness={0.88} />
                </mesh>
              </>
            )}

            {(op.type === 'glass-partition' || op.type === 'storefront-glass') && (
              <>
                <mesh position={[0, 0.02, 0]}>
                  <boxGeometry args={[opW, 0.04, frameDepth]} />
                  <meshStandardMaterial color={frameCol} roughness={0.38} metalness={0.65} />
                </mesh>
                {/* Vertical mullions every ~1.1m */}
                {Array.from({
                  length: Math.max(1, Math.floor(opW / 1.15) - 1),
                }).map((_, mIdx, mArr) => {
                  const mx =
                    -opW / 2 + ((mIdx + 1) / (mArr.length + 1)) * opW;
                  return (
                    <mesh key={mIdx} position={[mx, opH / 2, 0]}>
                      <boxGeometry args={[0.034, opH - bar, frameDepth * 0.72]} />
                      <meshStandardMaterial
                        color={frameCol}
                        roughness={0.38}
                        metalness={0.65}
                      />
                    </mesh>
                  );
                })}
                {op.type === 'storefront-glass' && opH > 2.3 && (
                  <mesh position={[0, opH * 0.74, 0]}>
                    <boxGeometry args={[opW - bar * 2, 0.036, frameDepth * 0.72]} />
                    <meshStandardMaterial
                      color={frameCol}
                      roughness={0.38}
                      metalness={0.65}
                    />
                  </mesh>
                )}
                <mesh position={[0, opH / 2, 0]}>
                  <boxGeometry args={[opW - bar * 2, opH - bar, 0.018]} />
                  <meshStandardMaterial
                    color={op.type === 'glass-partition' ? '#DCE8EE' : '#C8DEEC'}
                    transparent
                    opacity={op.type === 'glass-partition' ? 0.32 : 0.25}
                    roughness={0.08}
                    metalness={0.1}
                  />
                </mesh>
              </>
            )}
          </group>
        );
      })}
    </group>
  );
}

interface CeilingStructureProps {
  widthM: number;
  lengthM: number;
  ceilingHeightM: number;
  style: EnvironmentConfig['ceiling']['style'];
  color: string;
  accentColor: string;
  receiveShadow: boolean;
}

function CeilingStructure({
  widthM,
  lengthM,
  ceilingHeightM,
  style,
  color,
  accentColor,
  receiveShadow,
}: CeilingStructureProps) {
  const beamInstRef = useRef<THREE.InstancedMesh | null>(null);
  const fixtureInstRef = useRef<THREE.InstancedMesh | null>(null);
  const bulbInstRef = useRef<THREE.InstancedMesh | null>(null);

  const beamCount = useMemo(() => {
    if (style === 'exposed-industrial') {
      return Math.max(2, Math.floor(lengthM / 1.35));
    }
    if (style === 'decorative-panels') {
      return Math.max(4, Math.floor(lengthM / 0.42));
    }
    return 0;
  }, [style, lengthM]);

  const fixturePositions = useMemo(() => {
    const pts: Array<[number, number, number]> = [];
    if (style === 'recessed-lighting') {
      const cols = Math.max(2, Math.min(5, Math.round(widthM / 2.1)));
      const rows = Math.max(2, Math.min(4, Math.round(lengthM / 2.1)));
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const x = ((c + 0.5) / cols - 0.5) * (widthM - 0.9);
          const z = ((r + 0.5) / rows - 0.5) * (lengthM - 0.9);
          pts.push([x, ceilingHeightM - 0.025, z]);
        }
      }
    } else if (style === 'track-lighting') {
      const tracks = [-lengthM * 0.22, lengthM * 0.22];
      const headsPerTrack = Math.max(3, Math.min(6, Math.round(widthM / 1.5)));
      for (const tz of tracks) {
        for (let i = 0; i < headsPerTrack; i++) {
          const x = ((i + 0.5) / headsPerTrack - 0.5) * (widthM - 1.2);
          pts.push([x, ceilingHeightM - 0.12, tz]);
        }
      }
    }
    return pts;
  }, [style, widthM, lengthM, ceilingHeightM]);

  useEffect(() => {
    const mesh = beamInstRef.current;
    if (!mesh || beamCount === 0) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < beamCount; i++) {
      const t = beamCount === 1 ? 0.5 : i / (beamCount - 1);
      const z = -lengthM / 2 + 0.35 + t * Math.max(0.2, lengthM - 0.7);
      const dropY = style === 'exposed-industrial' ? ceilingHeightM - 0.13 : ceilingHeightM - 0.09;
      dummy.position.set(0, dropY, z);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [beamCount, lengthM, ceilingHeightM, style]);

  useEffect(() => {
    const bodyMesh = fixtureInstRef.current;
    const bulbMesh = bulbInstRef.current;
    if (!bodyMesh || fixturePositions.length === 0) return;
    const dummy = new THREE.Object3D();
    fixturePositions.forEach(([x, y, z], idx) => {
      dummy.position.set(x, y, z);
      if (style === 'track-lighting') {
        dummy.rotation.set(z > 0 ? -0.36 : 0.36, 0, 0);
      } else {
        dummy.rotation.set(0, 0, 0);
      }
      dummy.updateMatrix();
      bodyMesh.setMatrixAt(idx, dummy.matrix);
      if (bulbMesh) {
        dummy.position.set(x, y - (style === 'track-lighting' ? 0.04 : 0.015), z);
        dummy.updateMatrix();
        bulbMesh.setMatrixAt(idx, dummy.matrix);
      }
    });
    bodyMesh.instanceMatrix.needsUpdate = true;
    if (bulbMesh) bulbMesh.instanceMatrix.needsUpdate = true;
  }, [fixturePositions, style]);

  return (
    <group name="room-ceiling">
      {/* Main Ceiling Slab */}
      <mesh
        position={[0, ceilingHeightM + 0.04, 0]}
        receiveShadow={receiveShadow}
      >
        <boxGeometry args={[widthM + 0.04, 0.08, lengthM + 0.04]} />
        <meshStandardMaterial color={color} roughness={0.85} metalness={0.04} />
      </mesh>

      {/* False Ceiling Drop Soffit + Cove Strip */}
      {style === 'false-ceiling' && (
        <group>
          <mesh position={[0, ceilingHeightM - 0.06, 0]}>
            <boxGeometry
              args={[Math.max(0.5, widthM - 0.72), 0.06, Math.max(0.5, lengthM - 0.72)]}
            />
            <meshStandardMaterial color={color} roughness={0.82} metalness={0.04} />
          </mesh>
          <mesh position={[0, ceilingHeightM - 0.035, 0]}>
            <boxGeometry
              args={[Math.max(0.54, widthM - 0.66), 0.018, Math.max(0.54, lengthM - 0.66)]}
            />
            <meshStandardMaterial
              color="#FFF4DF"
              emissive="#FFE4BA"
              emissiveIntensity={1.25}
              roughness={0.3}
            />
          </mesh>
        </group>
      )}

      {/* Exposed Industrial Steel I-Beams & Overhead Duct */}
      {style === 'exposed-industrial' && beamCount > 0 && (
        <group>
          <instancedMesh ref={beamInstRef} args={[undefined, undefined, beamCount]}>
            <boxGeometry args={[widthM - 0.08, 0.22, 0.11]} />
            <meshStandardMaterial color={accentColor} roughness={0.48} metalness={0.78} />
          </instancedMesh>
          <mesh
            position={[0, ceilingHeightM - 0.24, -lengthM * 0.2]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.14, 0.14, widthM - 0.12, 16]} />
            <meshStandardMaterial color="#8F969E" roughness={0.36} metalness={0.82} />
          </mesh>
        </group>
      )}

      {/* Decorative Timber / Acoustic Ceiling Baffles */}
      {style === 'decorative-panels' && beamCount > 0 && (
        <instancedMesh ref={beamInstRef} args={[undefined, undefined, beamCount]}>
          <boxGeometry args={[widthM - 0.2, 0.14, 0.05]} />
          <meshStandardMaterial color={accentColor} roughness={0.58} metalness={0.08} />
        </instancedMesh>
      )}

      {/* Recessed Ceiling Downlights */}
      {style === 'recessed-lighting' && fixturePositions.length > 0 && (
        <group>
          <instancedMesh
            ref={fixtureInstRef}
            args={[undefined, undefined, fixturePositions.length]}
          >
            <cylinderGeometry args={[0.085, 0.085, 0.024, 16]} />
            <meshStandardMaterial color={accentColor} roughness={0.4} metalness={0.65} />
          </instancedMesh>
          <instancedMesh
            ref={bulbInstRef}
            args={[undefined, undefined, fixturePositions.length]}
          >
            <cylinderGeometry args={[0.062, 0.062, 0.012, 16]} />
            <meshStandardMaterial
              color="#FFF9EC"
              emissive="#FFE8BF"
              emissiveIntensity={1.6}
            />
          </instancedMesh>
        </group>
      )}

      {/* Suspended Commercial Track Lighting */}
      {style === 'track-lighting' && fixturePositions.length > 0 && (
        <group>
          {[-lengthM * 0.22, lengthM * 0.22].map((tz, i) => (
            <mesh key={i} position={[0, ceilingHeightM - 0.04, tz]}>
              <boxGeometry args={[Math.max(1, widthM - 0.9), 0.035, 0.045]} />
              <meshStandardMaterial color={accentColor} roughness={0.42} metalness={0.78} />
            </mesh>
          ))}
          <instancedMesh
            ref={fixtureInstRef}
            args={[undefined, undefined, fixturePositions.length]}
          >
            <cylinderGeometry args={[0.045, 0.052, 0.13, 14]} />
            <meshStandardMaterial color={accentColor} roughness={0.36} metalness={0.76} />
          </instancedMesh>
          <instancedMesh
            ref={bulbInstRef}
            args={[undefined, undefined, fixturePositions.length]}
          >
            <cylinderGeometry args={[0.038, 0.038, 0.014, 14]} />
            <meshStandardMaterial
              color="#FFF9EE"
              emissive="#FFE7C2"
              emissiveIntensity={1.8}
            />
          </instancedMesh>
        </group>
      )}
    </group>
  );
}

export function RoomArchitecture3D({
  environment,
  showShadows,
  isSoftwareGl,
  globalShowGrid,
}: RoomArchitecture3DProps) {
  const {
    dimensions,
    openWalls,
    walls,
    floor,
    ceiling,
    openings,
    furniturePlacement,
  } = environment;

  const wM = dimensions.widthMm / 1000;
  const lM = dimensions.lengthMm / 1000;
  const hM = dimensions.ceilingHeightMm / 1000;
  const wallT = dimensions.wallThicknessMm / 1000;

  const floorW = dimensions.syncFloorToRoom
    ? wM + wallT * 2
    : Math.max(wM, dimensions.floorWidthMm / 1000);
  const floorL = dimensions.syncFloorToRoom
    ? lM + wallT * 2
    : Math.max(lM, dimensions.floorLengthMm / 1000);

  const floorBundle = useMemo(
    () => getFloorTextureBundle(floor.material, floor.color),
    [floor.material, floor.color]
  );

  const floorTextures = useMemo(() => {
    const tileM = Math.max(0.25, floor.tileSizeCm / 100);
    const rx = floorW / tileM;
    const ry = floorL / tileM;
    return {
      map: cloneWithRepeat(floorBundle.map, rx, ry),
      roughnessMap: cloneWithRepeat(floorBundle.roughnessMap, rx, ry),
      bumpMap: cloneWithRepeat(floorBundle.bumpMap, rx, ry),
    };
  }, [floorBundle, floorW, floorL, floor.tileSizeCm]);

  useEffect(() => {
    return () => {
      floorTextures.map?.dispose();
      floorTextures.roughnessMap?.dispose();
      floorTextures.bumpMap?.dispose();
    };
  }, [floorTextures]);

  const activeShadows = showShadows && !isSoftwareGl;

  const wallColorFor = (side: WallSide) =>
    walls.accentWall === side ? walls.accentWallColor : walls.color;

  return (
    <group name="room-architecture-3d">
      {/* Grounded Room Floor Slab (top surface at y = 0) */}
      <mesh
        position={[0, -0.04, 0]}
        receiveShadow={activeShadows}
        name="room-floor"
      >
        <boxGeometry args={[floorW, 0.08, floorL]} />
        <meshStandardMaterial
          color={floorBundle.bakeBaseColor ? '#FFFFFF' : floor.color}
          map={floorTextures.map}
          roughnessMap={floorTextures.roughnessMap}
          bumpMap={floorTextures.bumpMap}
          bumpScale={floor.material === 'woven-carpet' ? 0.01 : 0.006}
          roughness={floor.roughness}
          metalness={floor.material === 'dark-stone' ? 0.08 : 0.03}
        />
      </mesh>

      {/* Optional Room Floor Measurement Grid */}
      {(furniturePlacement.showFloorGrid || globalShowGrid) && (
        <Grid
          position={[0, 0.002, 0]}
          args={[wM, lM]}
          cellSize={0.5}
          cellThickness={0.55}
          cellColor="#68707A"
          sectionSize={1.0}
          sectionThickness={1.05}
          sectionColor="#D9A66C"
          fadeDistance={Math.max(wM, lM) * 1.6}
          fadeStrength={1.2}
          infiniteGrid={false}
        />
      )}

      {/* Back Wall (-Z) */}
      {!openWalls.back && (
        <WallSegmentWithOpenings
          side="back"
          widthM={wM + wallT * 2}
          heightM={hM}
          thicknessM={wallT}
          position={[0, 0, -lM / 2 - wallT / 2]}
          rotationY={0}
          materialId={walls.material}
          color={wallColorFor('back')}
          skirtingColor={walls.baseSkirtingColor}
          openings={openings}
          castShadow={activeShadows}
          receiveShadow={activeShadows}
        />
      )}

      {/* Front Wall (+Z) */}
      {!openWalls.front && (
        <WallSegmentWithOpenings
          side="front"
          widthM={wM + wallT * 2}
          heightM={hM}
          thicknessM={wallT}
          position={[0, 0, lM / 2 + wallT / 2]}
          rotationY={Math.PI}
          materialId={walls.material}
          color={wallColorFor('front')}
          skirtingColor={walls.baseSkirtingColor}
          openings={openings}
          castShadow={activeShadows}
          receiveShadow={activeShadows}
        />
      )}

      {/* Left Wall (-X) */}
      {!openWalls.left && (
        <WallSegmentWithOpenings
          side="left"
          widthM={lM}
          heightM={hM}
          thicknessM={wallT}
          position={[-wM / 2 - wallT / 2, 0, 0]}
          rotationY={Math.PI / 2}
          materialId={walls.material}
          color={wallColorFor('left')}
          skirtingColor={walls.baseSkirtingColor}
          openings={openings}
          castShadow={activeShadows}
          receiveShadow={activeShadows}
        />
      )}

      {/* Right Wall (+X) */}
      {!openWalls.right && (
        <WallSegmentWithOpenings
          side="right"
          widthM={lM}
          heightM={hM}
          thicknessM={wallT}
          position={[wM / 2 + wallT / 2, 0, 0]}
          rotationY={-Math.PI / 2}
          materialId={walls.material}
          color={wallColorFor('right')}
          skirtingColor={walls.baseSkirtingColor}
          openings={openings}
          castShadow={activeShadows}
          receiveShadow={activeShadows}
        />
      )}

      {/* Architectural Ceiling (optional cutaway toggle) */}
      {!openWalls.ceiling && (
        <CeilingStructure
          widthM={wM}
          lengthM={lM}
          ceilingHeightM={hM}
          style={ceiling.style}
          color={ceiling.color}
          accentColor={ceiling.accentColor}
          receiveShadow={activeShadows}
        />
      )}
    </group>
  );
}
