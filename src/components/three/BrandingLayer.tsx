import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useThree } from '@react-three/fiber';
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js';
import { cloneConfig } from '@/src/data/presets';
import {
  ensureBrandingFontLoaded,
  LoadedBrandingFont,
} from '@/src/lib/branding/fontRegistry';
import {
  buildRoundedPlaqueGeometry,
  buildSvgExtrudedGeometry,
  createEngravedBumpTexture,
  createLogoColorTexture,
  createLogoSilhouetteTexture,
} from '@/src/lib/branding/imageTextureBuilder';
import {
  BrandingSurfaceDescriptor,
  clampLogoPositionToSurface,
  getSurfaceMeshName,
} from '@/src/lib/branding/surfaceResolver';
import { buildTextBrandingGeometry } from '@/src/lib/branding/textGeometryBuilder';
import { createPhysicalMaterialFromSpec } from './usePhysicalMaterial';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import { BrandingElement, BrandingSurfaceId } from '@/src/types/branding';
import { FurnitureConfig } from '@/src/types/furniture';

interface BrandingLayerProps {
  config: FurnitureConfig;
  surfaces: Map<BrandingSurfaceId, BrandingSurfaceDescriptor>;
  rootRef: React.RefObject<THREE.Group | null>;
  isSoftwareGl: boolean;
}

function adjustHexContrast(
  panelHex: string,
  contrast: 'darker' | 'lighter'
): string {
  const col = new THREE.Color(panelHex);
  const lum = 0.2126 * col.r + 0.7152 * col.g + 0.0722 * col.b;
  if (contrast === 'darker') {
    const factor = lum > 0.45 ? 0.48 : 0.35;
    col.multiplyScalar(factor);
  } else {
    const target = new THREE.Color('#F2F0EA');
    col.lerp(target, lum < 0.35 ? 0.55 : 0.42);
  }
  return `#${col.getHexString()}`;
}

function computeMatrixRelativeToRoot(
  obj: THREE.Object3D,
  root: THREE.Object3D | null
): THREE.Matrix4 {
  const chain: THREE.Object3D[] = [];
  let cur: THREE.Object3D | null = obj;
  while (cur && cur !== root) {
    cur.updateMatrix();
    chain.push(cur);
    cur = cur.parent;
  }
  const mat = new THREE.Matrix4();
  for (let i = chain.length - 1; i >= 0; i--) {
    mat.multiply(chain[i].matrix);
  }
  return mat;
}

interface SelectionOutlineProps {
  widthM: number;
  heightM: number;
  zOffset?: number;
  onStartDrag: (e: ThreeEvent<PointerEvent>) => void;
}

function BrandingSelectionGizmo({
  widthM,
  heightM,
  zOffset = 0.012,
  onStartDrag,
}: SelectionOutlineProps) {
  const padX = Math.max(0.015, widthM * 0.08);
  const padY = Math.max(0.012, heightM * 0.1);
  const hw = widthM * 0.5 + padX;
  const hh = heightM * 0.5 + padY;

  const borderGeo = useMemo(() => {
    const pts = [
      new THREE.Vector3(-hw, -hh, 0),
      new THREE.Vector3(hw, -hh, 0),
      new THREE.Vector3(hw, -hh, 0),
      new THREE.Vector3(hw, hh, 0),
      new THREE.Vector3(hw, hh, 0),
      new THREE.Vector3(-hw, hh, 0),
      new THREE.Vector3(-hw, hh, 0),
      new THREE.Vector3(-hw, -hh, 0),
    ];
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [hw, hh]);

  useEffect(() => {
    return () => {
      borderGeo.dispose();
    };
  }, [borderGeo]);

  const corners: Array<[number, number]> = [
    [-hw, -hh],
    [hw, -hh],
    [hw, hh],
    [-hw, hh],
  ];

  return (
    <group position={[0, 0, zOffset]} name="branding-selection-gizmo-ephemeral">
      <lineSegments geometry={borderGeo}>
        <lineBasicMaterial color="#D9A66C" depthTest={false} transparent opacity={0.95} />
      </lineSegments>

      {corners.map(([cx, cy], idx) => (
        <mesh key={idx} position={[cx, cy, 0.001]} renderOrder={10}>
          <planeGeometry args={[0.016, 0.016]} />
          <meshBasicMaterial color="#D9A66C" depthTest={false} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* Invisible wide hit-area for effortless mouse & touch dragging */}
      <mesh
        position={[0, 0, 0.001]}
        onPointerDown={onStartDrag}
        onPointerOver={(e) => {
          if (e.pointerType === 'touch') return;
          e.stopPropagation();
          document.body.style.cursor = 'grab';
        }}
        onPointerOut={(e) => {
          if (e.pointerType === 'touch') return;
          e.stopPropagation();
          document.body.style.cursor = 'auto';
        }}
      >
        <planeGeometry args={[hw * 2.1, hh * 2.1]} />
        <meshBasicMaterial
          transparent
          opacity={0}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

interface TextBrandingMeshProps {
  element: BrandingElement;
  surface: BrandingSurfaceDescriptor;
  customFonts: FurnitureConfig['customFonts'];
  isSelected: boolean;
  brandingEditMode: boolean;
  isSoftwareGl: boolean;
  onSelect: () => void;
  onStartDrag: (e: ThreeEvent<PointerEvent>) => void;
}

function TextBrandingMesh({
  element,
  surface,
  customFonts,
  isSelected,
  brandingEditMode,
  isSoftwareGl,
  onSelect,
  onStartDrag,
}: TextBrandingMeshProps) {
  const [loadedFont, setLoadedFont] = useState<LoadedBrandingFont | null>(null);

  useEffect(() => {
    let cancelled = false;
    ensureBrandingFontLoaded(
      element.fontId,
      element.fontWeight,
      element.fontStyle,
      element.text,
      customFonts ?? []
    )
      .then((font) => {
        if (!cancelled) setLoadedFont(font);
      })
      .catch(() => {
        // Fallback to default Montserrat if custom font asset failed
        ensureBrandingFontLoaded('montserrat', 600, 'normal').then((fallback) => {
          if (!cancelled) setLoadedFont(fallback);
        });
      });

    return () => {
      cancelled = true;
    };
  }, [
    element.fontId,
    element.fontWeight,
    element.fontStyle,
    element.text,
    customFonts,
  ]);

  const builtGeo = useMemo(() => {
    if (!loadedFont) return null;
    return buildTextBrandingGeometry({
      text: element.text,
      font: loadedFont,
      fontSizeCm: element.fontSizeCm,
      letterSpacing: element.letterSpacing,
      lineHeight: element.lineHeight,
      textAlign: element.textAlign,
      style: element.style,
      extrusionDepthMm: element.extrusionDepthMm,
      bevelMm: element.bevelMm,
      haloSpread: element.backlit.haloSpread,
    });
  }, [
    loadedFont,
    element.text,
    element.fontSizeCm,
    element.letterSpacing,
    element.lineHeight,
    element.textAlign,
    element.style,
    element.extrusionDepthMm,
    element.bevelMm,
    element.backlit.haloSpread,
  ]);

  useEffect(() => {
    return () => {
      builtGeo?.frontGeometry.dispose();
      builtGeo?.haloGeometry?.dispose();
    };
  }, [builtGeo]);

  const frontMatBundle = useMemo(() => {
    if (element.style === 'engraved') {
      const mat = new THREE.MeshStandardMaterial({
        color: adjustHexContrast(surface.panelColorHex, element.engravingContrast),
        roughness: 0.9,
        metalness: 0.08,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      return { material: mat, clonedTextures: [] as THREE.Texture[] };
    }

    if (element.style === 'stencil') {
      const mat = new THREE.MeshStandardMaterial({
        color: '#07080A',
        roughness: 0.96,
        metalness: 0.04,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      return { material: mat, clonedTextures: [] as THREE.Texture[] };
    }

    if (element.style === 'flat-vinyl') {
      const bundle = createPhysicalMaterialFromSpec({
        ...element.material,
        metalness: Math.min(0.18, element.material.metalness),
        roughness: Math.max(0.32, element.material.roughness),
        clearcoat: 0.15,
      });
      bundle.material.polygonOffset = true;
      bundle.material.polygonOffsetFactor = -2;
      bundle.material.polygonOffsetUnits = -2;
      return bundle;
    }

    return createPhysicalMaterialFromSpec(element.material);
  }, [
    element.style,
    element.material,
    element.engravingContrast,
    surface.panelColorHex,
  ]);

  useEffect(() => {
    return () => {
      frontMatBundle.material.dispose();
      frontMatBundle.clonedTextures.forEach((t) => t.dispose());
    };
  }, [frontMatBundle]);

  const haloMat = useMemo(() => {
    if (element.style === 'backlit') {
      return new THREE.MeshStandardMaterial({
        color: element.backlit.color,
        emissive: element.backlit.color,
        emissiveIntensity: element.backlit.intensity * 1.45,
        roughness: 0.35,
        metalness: 0.0,
        transparent: true,
        opacity: 0.92,
        toneMapped: false,
      });
    }
    if (element.style === 'stencil') {
      return new THREE.MeshStandardMaterial({
        color: adjustHexContrast(surface.panelColorHex, 'darker'),
        roughness: 0.72,
        metalness: 0.2,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      });
    }
    return null;
  }, [
    element.style,
    element.backlit.color,
    element.backlit.intensity,
    surface.panelColorHex,
  ]);

  useEffect(() => {
    return () => {
      haloMat?.dispose();
    };
  }, [haloMat]);

  if (!builtGeo) return null;

  const isExtruded3D =
    element.style === 'raised-3d' ||
    element.style === 'metallic-3d' ||
    element.style === 'backlit';
  const widthM = builtGeo.sizeCm.width / 100;
  const heightM = builtGeo.sizeCm.height / 100;

  return (
    <group>
      <mesh
        geometry={builtGeo.frontGeometry}
        material={frontMatBundle.material}
        castShadow={isExtruded3D}
        receiveShadow={isExtruded3D}
        onClick={(e) => {
          if (e.delta > 6) return;
          e.stopPropagation();
          onSelect();
        }}
        onPointerDown={(e) => {
          if (brandingEditMode) {
            onStartDrag(e);
          }
        }}
        onPointerOver={(e) => {
          if (e.pointerType === 'touch') return;
          e.stopPropagation();
          document.body.style.cursor = brandingEditMode ? 'grab' : 'pointer';
        }}
        onPointerOut={(e) => {
          if (e.pointerType === 'touch') return;
          e.stopPropagation();
          document.body.style.cursor = 'auto';
        }}
      />

      {builtGeo.haloGeometry && haloMat && (
        <mesh geometry={builtGeo.haloGeometry} material={haloMat} />
      )}

      {element.style === 'backlit' && !isSoftwareGl && (
        <pointLight
          position={[0, 0, 0.032]}
          color={element.backlit.color}
          intensity={Math.min(1.8, element.backlit.intensity * 0.45)}
          distance={0.65}
          decay={2}
        />
      )}

      {isSelected && brandingEditMode && (
        <BrandingSelectionGizmo
          widthM={widthM}
          heightM={heightM}
          zOffset={isExtruded3D ? element.extrusionDepthMm / 1000 + 0.01 : 0.008}
          onStartDrag={onStartDrag}
        />
      )}
    </group>
  );
}

interface ImageBrandingMeshProps {
  element: BrandingElement;
  surface: BrandingSurfaceDescriptor;
  rootRef: React.RefObject<THREE.Group | null>;
  isSelected: boolean;
  brandingEditMode: boolean;
  isSoftwareGl: boolean;
  onSelect: () => void;
  onStartDrag: (e: ThreeEvent<PointerEvent>) => void;
}

function ImageBrandingMesh({
  element,
  surface,
  rootRef,
  isSelected,
  brandingEditMode,
  isSoftwareGl,
  onSelect,
  onStartDrag,
}: ImageBrandingMeshProps) {
  const [colorTex, setColorTex] = useState<THREE.CanvasTexture | null>(null);
  const [auxTex, setAuxTex] = useState<THREE.CanvasTexture | null>(null);
  const [bumpTex, setBumpTex] = useState<THREE.CanvasTexture | null>(null);

  const aspect = Math.max(0.15, Math.min(8, element.imageAspectRatio ?? 1));
  const baseWidthM = THREE.MathUtils.clamp(
    (element.fontSizeCm / 100) * 2.4,
    0.1,
    Math.max(0.28, surface.safeWidthM * 0.92)
  );
  const baseHeightM = baseWidthM / aspect;

  useEffect(() => {
    if (!element.imageDataUrl) return;
    let cancelled = false;
    let ownedColor: THREE.CanvasTexture | null = null;
    let ownedAux: THREE.CanvasTexture | null = null;
    let ownedBump: THREE.CanvasTexture | null = null;

    createLogoColorTexture(element.imageDataUrl).then((tex) => {
      if (cancelled) {
        tex.dispose();
        return;
      }
      ownedColor = tex;
      setColorTex(tex);
    });

    if (element.style === 'engraved') {
      const etchColor = adjustHexContrast(
        surface.panelColorHex,
        element.engravingContrast
      );
      Promise.all([
        createLogoSilhouetteTexture(element.imageDataUrl, etchColor, 0),
        createEngravedBumpTexture(element.imageDataUrl),
      ]).then(([sil, bmp]) => {
        if (cancelled) {
          sil.dispose();
          bmp.dispose();
          return;
        }
        ownedAux = sil;
        ownedBump = bmp;
        setAuxTex(sil);
        setBumpTex(bmp);
      });
    } else if (element.style === 'stencil') {
      createLogoSilhouetteTexture(element.imageDataUrl, '#07080A', 0).then((sil) => {
        if (cancelled) {
          sil.dispose();
          return;
        }
        ownedAux = sil;
        setAuxTex(sil);
      });
    } else if (element.style === 'backlit') {
      createLogoSilhouetteTexture(
        element.imageDataUrl,
        element.backlit.color,
        14
      ).then((halo) => {
        if (cancelled) {
          halo.dispose();
          return;
        }
        ownedAux = halo;
        setAuxTex(halo);
      });
    } else {
      setAuxTex(null);
      setBumpTex(null);
    }

    return () => {
      cancelled = true;
      ownedColor?.dispose();
      ownedAux?.dispose();
      ownedBump?.dispose();
    };
  }, [
    element.imageDataUrl,
    element.style,
    element.engravingContrast,
    element.backlit.color,
    surface.panelColorHex,
  ]);

  const isSvg3D =
    Boolean(element.imageSanitizedSvg) &&
    (element.style === 'raised-3d' ||
      element.style === 'metallic-3d' ||
      element.style === 'backlit');

  const svgExtrudedGeo = useMemo(() => {
    if (!isSvg3D || !element.imageSanitizedSvg) return null;
    return buildSvgExtrudedGeometry(
      element.imageSanitizedSvg,
      baseWidthM,
      baseHeightM,
      element.extrusionDepthMm,
      element.bevelMm,
      element.style === 'backlit' ? 0.0045 : 0.0005
    );
  }, [
    isSvg3D,
    element.imageSanitizedSvg,
    baseWidthM,
    baseHeightM,
    element.extrusionDepthMm,
    element.bevelMm,
    element.style,
  ]);

  const rasterPlaqueGeo = useMemo(() => {
    if (
      isSvg3D ||
      (element.style !== 'raised-3d' &&
        element.style !== 'metallic-3d' &&
        element.style !== 'backlit')
    ) {
      return null;
    }
    if (svgExtrudedGeo) return null;
    return buildRoundedPlaqueGeometry(
      baseWidthM,
      baseHeightM,
      element.extrusionDepthMm,
      element.bevelMm,
      element.style === 'backlit' ? 0.0045 : 0.0005
    );
  }, [
    isSvg3D,
    svgExtrudedGeo,
    element.style,
    baseWidthM,
    baseHeightM,
    element.extrusionDepthMm,
    element.bevelMm,
  ]);

  useEffect(() => {
    return () => {
      svgExtrudedGeo?.dispose();
      rasterPlaqueGeo?.dispose();
    };
  }, [svgExtrudedGeo, rasterPlaqueGeo]);

  const metalBundle = useMemo(
    () => createPhysicalMaterialFromSpec(element.material),
    [element.material]
  );

  useEffect(() => {
    return () => {
      metalBundle.material.dispose();
      metalBundle.clonedTextures.forEach((t) => t.dispose());
    };
  }, [metalBundle]);

  // Optional DecalGeometry projection for flat/engraved/stencil raster & SVG overlays
  const canUseDecal =
    element.imageRenderMode === 'decal-projection' &&
    (element.style === 'flat-vinyl' ||
      element.style === 'engraved' ||
      element.style === 'stencil');

  const decalGeometry = useMemo(() => {
    if (!canUseDecal || !rootRef.current) return null;
    const targetObj = rootRef.current.getObjectByName(
      getSurfaceMeshName(surface.id)
    ) as THREE.Mesh | undefined;
    if (!targetObj || !targetObj.geometry) return null;

    const proxy = new THREE.Mesh(targetObj.geometry);
    const matInRoot = computeMatrixRelativeToRoot(targetObj, rootRef.current);
    proxy.matrixAutoUpdate = false;
    proxy.matrix.copy(matInRoot);
    proxy.matrixWorld.copy(matInRoot);

    const pos = surface.center
      .clone()
      .addScaledVector(surface.tangentU, element.position.xCm / 100)
      .addScaledVector(surface.tangentV, element.position.yCm / 100);
    const q = surface.quaternion
      .clone()
      .multiply(
        new THREE.Quaternion().setFromAxisAngle(
          new THREE.Vector3(0, 0, 1),
          THREE.MathUtils.degToRad(element.rotationDeg)
        )
      );
    const euler = new THREE.Euler().setFromQuaternion(q);
    const size = new THREE.Vector3(
      baseWidthM * element.scale.widthScale,
      baseHeightM * element.scale.heightScale,
      0.08
    );

    try {
      const geo = new DecalGeometry(proxy, pos, euler, size);
      if (geo.attributes.position.count === 0) {
        geo.dispose();
        return null;
      }
      return geo;
    } catch {
      return null;
    }
  }, [
    canUseDecal,
    rootRef,
    surface,
    element.position.xCm,
    element.position.yCm,
    element.rotationDeg,
    element.scale.widthScale,
    element.scale.heightScale,
    baseWidthM,
    baseHeightM,
  ]);

  useEffect(() => {
    return () => {
      decalGeometry?.dispose();
    };
  }, [decalGeometry]);

  const activeMap =
    element.style === 'engraved' || element.style === 'stencil'
      ? auxTex ?? colorTex
      : colorTex;

  if (decalGeometry && activeMap) {
    // Decal geometry is already in rootRef local space, so we render a sibling mesh inside root space
    // while keeping selection gizmo in local surface space.
    return (
      <group>
        {/* Gizmo stays in local logo plane */}
        {isSelected && brandingEditMode && (
          <BrandingSelectionGizmo
            widthM={baseWidthM}
            heightM={baseHeightM}
            zOffset={0.01}
            onStartDrag={onStartDrag}
          />
        )}
        <mesh
          geometry={decalGeometry}
          onClick={(e) => {
            if (e.delta > 6) return;
            e.stopPropagation();
            onSelect();
          }}
          onPointerDown={(e) => {
            if (brandingEditMode) onStartDrag(e);
          }}
        >
          <meshStandardMaterial
            map={activeMap}
            bumpMap={element.style === 'engraved' ? bumpTex : null}
            bumpScale={element.style === 'engraved' ? 0.004 : 0}
            transparent
            opacity={element.imageOpacity}
            roughness={element.style === 'engraved' ? 0.9 : 0.48}
            metalness={0.06}
            polygonOffset
            polygonOffsetFactor={-4}
            depthWrite={false}
          />
        </mesh>
      </group>
    );
  }

  const isRaised =
    element.style === 'raised-3d' ||
    element.style === 'metallic-3d' ||
    element.style === 'backlit';
  const depthM = THREE.MathUtils.clamp(element.extrusionDepthMm / 1000, 0.003, 0.04);
  const bevelM = THREE.MathUtils.clamp(element.bevelMm / 1000, 0, depthM * 0.35);
  const frontPlaneZ =
    isRaised && !svgExtrudedGeo
      ? (element.style === 'backlit' ? 0.0045 : 0.0005) + depthM + bevelM + 0.0008
      : 0.0018;

  return (
    <group>
      {/* 3D Extruded SVG paths or Rounded 3D Emblem Plaque */}
      {svgExtrudedGeo && (
        <mesh
          geometry={svgExtrudedGeo}
          material={metalBundle.material}
          castShadow
          receiveShadow
          onClick={(e) => {
            if (e.delta > 6) return;
            e.stopPropagation();
            onSelect();
          }}
          onPointerDown={(e) => {
            if (brandingEditMode) onStartDrag(e);
          }}
        />
      )}

      {rasterPlaqueGeo && (
        <mesh
          geometry={rasterPlaqueGeo}
          material={metalBundle.material}
          castShadow
          receiveShadow
          onClick={(e) => {
            if (e.delta > 6) return;
            e.stopPropagation();
            onSelect();
          }}
          onPointerDown={(e) => {
            if (brandingEditMode) onStartDrag(e);
          }}
        />
      )}

      {/* Full-color or etched/stencil graphic plane */}
      {activeMap && !svgExtrudedGeo && (
        <mesh
          position={[0, 0, frontPlaneZ]}
          onClick={(e) => {
            if (e.delta > 6) return;
            e.stopPropagation();
            onSelect();
          }}
          onPointerDown={(e) => {
            if (brandingEditMode) onStartDrag(e);
          }}
          onPointerOver={(e) => {
            if (e.pointerType === 'touch') return;
            e.stopPropagation();
            document.body.style.cursor = brandingEditMode ? 'grab' : 'pointer';
          }}
          onPointerOut={(e) => {
            if (e.pointerType === 'touch') return;
            e.stopPropagation();
            document.body.style.cursor = 'auto';
          }}
        >
          <planeGeometry
            args={[
              rasterPlaqueGeo ? baseWidthM * 0.86 : baseWidthM,
              rasterPlaqueGeo ? baseHeightM * 0.86 : baseHeightM,
            ]}
          />
          <meshStandardMaterial
            map={activeMap}
            bumpMap={element.style === 'engraved' ? bumpTex : null}
            bumpScale={element.style === 'engraved' ? 0.004 : 0}
            transparent
            opacity={element.imageOpacity}
            alphaTest={0.04}
            roughness={element.style === 'engraved' ? 0.92 : 0.45}
            metalness={0.05}
            polygonOffset
            polygonOffsetFactor={-2}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Backlit LED soft halo plane behind raised emblem */}
      {element.style === 'backlit' && auxTex && (
        <mesh position={[0, 0, 0.0014]}>
          <planeGeometry
            args={[
              baseWidthM * (1.06 + 0.1 * element.backlit.haloSpread),
              baseHeightM * (1.06 + 0.1 * element.backlit.haloSpread),
            ]}
          />
          <meshBasicMaterial
            map={auxTex}
            color={element.backlit.color}
            transparent
            opacity={Math.min(1, element.backlit.intensity * 0.78)}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}

      {element.style === 'backlit' && !isSoftwareGl && (
        <pointLight
          position={[0, 0, 0.032]}
          color={element.backlit.color}
          intensity={Math.min(1.6, element.backlit.intensity * 0.4)}
          distance={0.6}
          decay={2}
        />
      )}

      {isSelected && brandingEditMode && (
        <BrandingSelectionGizmo
          widthM={baseWidthM}
          heightM={baseHeightM}
          zOffset={isRaised ? depthM + 0.01 : 0.008}
          onStartDrag={onStartDrag}
        />
      )}
    </group>
  );
}

interface AttachedBrandingItemProps {
  element: BrandingElement;
  surface: BrandingSurfaceDescriptor;
  customFonts: FurnitureConfig['customFonts'];
  rootRef: React.RefObject<THREE.Group | null>;
  isSoftwareGl: boolean;
}

function AttachedBrandingItem({
  element,
  surface,
  customFonts,
  rootRef,
  isSoftwareGl,
}: AttachedBrandingItemProps) {
  const surfaceGroupRef = useRef<THREE.Group | null>(null);
  const { camera, gl } = useThree();

  const selectedBrandingId = useConfiguratorStore((s) => s.selectedBrandingId);
  const brandingEditMode = useConfiguratorStore((s) => s.brandingEditMode);
  const setSelectedBrandingId = useConfiguratorStore((s) => s.setSelectedBrandingId);
  const setIsDraggingBranding = useConfiguratorStore((s) => s.setIsDraggingBranding);
  const updateBrandingElement = useConfiguratorStore((s) => s.updateBrandingElement);
  const commitBrandingSnapshot = useConfiguratorStore((s) => s.commitBrandingSnapshot);

  const isSelected = selectedBrandingId === element.id;

  // Check if decal-projection renders in root space (then wrap gizmo locally and decal outside transform)
  const isDecalMode =
    element.type === 'image' &&
    element.imageRenderMode === 'decal-projection' &&
    (element.style === 'flat-vinyl' ||
      element.style === 'engraved' ||
      element.style === 'stencil');

  const handleStartDrag = (e: ThreeEvent<PointerEvent>) => {
    if (!brandingEditMode) return;
    e.stopPropagation();

    const surfaceObj = surfaceGroupRef.current;
    if (!surfaceObj) return;

    setSelectedBrandingId(element.id);
    setIsDraggingBranding(true);
    document.body.style.cursor = 'grabbing';

    const beforeSnapshot = cloneConfig(useConfiguratorStore.getState().config);
    const startXCm = element.position.xCm;
    const startYCm = element.position.yCm;

    // Build exact world-space plane matching this surface
    surfaceObj.updateWorldMatrix(true, false);
    const worldOrigin = new THREE.Vector3();
    const worldQuat = new THREE.Quaternion();
    surfaceObj.getWorldPosition(worldOrigin);
    surfaceObj.getWorldQuaternion(worldQuat);
    const worldNormal = new THREE.Vector3(0, 0, 1).applyQuaternion(worldQuat).normalize();
    const worldPlane = new THREE.Plane().setFromNormalAndCoplanarPoint(
      worldNormal,
      worldOrigin
    );

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const hitWorld = new THREE.Vector3();

    const projectPointerToLocal = (clientX: number, clientY: number) => {
      const rect = gl.domElement.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.ray.intersectPlane(worldPlane, hitWorld);
      if (!hit) return null;
      return surfaceObj.worldToLocal(hit.clone());
    };

    const initialLocal = projectPointerToLocal(e.nativeEvent.clientX, e.nativeEvent.clientY);
    const grabOffsetXM = initialLocal ? startXCm / 100 - initialLocal.x : 0;
    const grabOffsetYM = initialLocal ? startYCm / 100 - initialLocal.y : 0;

    let lastXCm = startXCm;
    let lastYCm = startYCm;

    const onPointerMove = (moveEvt: PointerEvent) => {
      const localPt = projectPointerToLocal(moveEvt.clientX, moveEvt.clientY);
      if (!localPt) return;

      const rawXCm = (localPt.x + grabOffsetXM) * 100;
      const rawYCm = (localPt.y + grabOffsetYM) * 100;
      const clamped = clampLogoPositionToSurface(surface, rawXCm, rawYCm);

      lastXCm = clamped.xCm;
      lastYCm = clamped.yCm;

      updateBrandingElement(
        element.id,
        {
          position: {
            ...element.position,
            xCm: clamped.xCm,
            yCm: clamped.yCm,
          },
        },
        false
      );
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      setIsDraggingBranding(false);
      document.body.style.cursor = 'auto';
      if (Math.abs(lastXCm - startXCm) > 0.05 || Math.abs(lastYCm - startYCm) > 0.05) {
        commitBrandingSnapshot(beforeSnapshot);
      }
    };

    const onPointerUp = () => {
      cleanup();
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  };

  if (isDecalMode) {
    // DecalGeometry constructs vertices in rootRef space directly, while surfaceGroupRef anchors the gizmo
    return (
      <group>
        <group
          ref={surfaceGroupRef}
          position={surface.center.toArray()}
          quaternion={surface.quaternion}
        >
          <group
            position={[
              element.position.xCm / 100,
              element.position.yCm / 100,
              element.position.offsetMm / 1000,
            ]}
            rotation={[0, 0, THREE.MathUtils.degToRad(element.rotationDeg)]}
            scale={[element.scale.widthScale, element.scale.heightScale, 1]}
          >
            {isSelected && brandingEditMode && (
              <BrandingSelectionGizmo
                widthM={THREE.MathUtils.clamp((element.fontSizeCm / 100) * 2.4, 0.1, surface.safeWidthM)}
                heightM={
                  THREE.MathUtils.clamp((element.fontSizeCm / 100) * 2.4, 0.1, surface.safeWidthM) /
                  Math.max(0.15, element.imageAspectRatio ?? 1)
                }
                zOffset={0.01}
                onStartDrag={handleStartDrag}
              />
            )}
          </group>
        </group>

        <ImageBrandingMesh
          element={element}
          surface={surface}
          rootRef={rootRef}
          isSelected={isSelected}
          brandingEditMode={brandingEditMode}
          isSoftwareGl={isSoftwareGl}
          onSelect={() => setSelectedBrandingId(element.id)}
          onStartDrag={handleStartDrag}
        />
      </group>
    );
  }

  return (
    <group
      ref={surfaceGroupRef}
      position={surface.center.toArray()}
      quaternion={surface.quaternion}
    >
      <group
        position={[
          element.position.xCm / 100,
          element.position.yCm / 100,
          element.position.offsetMm / 1000,
        ]}
        rotation={[0, 0, THREE.MathUtils.degToRad(element.rotationDeg)]}
        scale={[element.scale.widthScale, element.scale.heightScale, 1]}
      >
        {element.type === 'text' ? (
          <TextBrandingMesh
            element={element}
            surface={surface}
            customFonts={customFonts}
            isSelected={isSelected}
            brandingEditMode={brandingEditMode}
            isSoftwareGl={isSoftwareGl}
            onSelect={() => setSelectedBrandingId(element.id)}
            onStartDrag={handleStartDrag}
          />
        ) : (
          <ImageBrandingMesh
            element={element}
            surface={surface}
            rootRef={rootRef}
            isSelected={isSelected}
            brandingEditMode={brandingEditMode}
            isSoftwareGl={isSoftwareGl}
            onSelect={() => setSelectedBrandingId(element.id)}
            onStartDrag={handleStartDrag}
          />
        )}
      </group>
    </group>
  );
}

export function BrandingLayer({
  config,
  surfaces,
  rootRef,
  isSoftwareGl,
}: BrandingLayerProps) {
  const brandingList = config.branding ?? [];
  if (brandingList.length === 0) return null;

  return (
    <group name="furniture-branding-layer">
      {brandingList.map((el) => {
        if (!el.visible) return null;
        const surface = surfaces.get(el.surfaceId);
        if (!surface) return null;

        return (
          <AttachedBrandingItem
            key={el.id}
            element={el}
            surface={surface}
            customFonts={config.customFonts}
            rootRef={rootRef}
            isSoftwareGl={isSoftwareGl}
          />
        );
      })}
    </group>
  );
}
