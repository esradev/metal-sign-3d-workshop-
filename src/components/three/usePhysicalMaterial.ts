import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getTextureBundle } from '@/src/lib/materials/proceduralTextures';
import { MaterialSpec, TexturePattern } from '@/src/types/furniture';

const BASE_BUMP_SCALE: Record<TexturePattern, number> = {
  none: 0,
  'brushed-metal': 0.0008,
  'powder-coat': 0.0009,
  'wood-grain': 0.0014,
  'marble-vein': 0.0004,
  'granite-speckle': 0.0009,
  'travertine-pores': 0.0022,
  'concrete-mineral': 0.0016,
};

export function createPhysicalMaterialFromSpec(spec: MaterialSpec): {
  material: THREE.MeshPhysicalMaterial;
  clonedTextures: THREE.Texture[];
} {
  const bundle = getTextureBundle(spec.texture, spec.color);
  const isTransparent =
    Boolean(spec.transparent) || (spec.opacity !== undefined && spec.opacity < 1);
  const scale = THREE.MathUtils.clamp(spec.textureScale ?? 1.0, 0.25, 4.0);
  const intensity = THREE.MathUtils.clamp(spec.textureIntensity ?? 1.0, 0.0, 2.0);
  const clonedTextures: THREE.Texture[] = [];

  const scaleTexture = (tex?: THREE.CanvasTexture): THREE.CanvasTexture | null => {
    if (!tex || intensity <= 0.01) return null;
    if (Math.abs(scale - 1.0) < 0.01) return tex;
    const cloned = tex.clone();
    cloned.repeat.copy(tex.repeat).divideScalar(scale);
    cloned.needsUpdate = true;
    clonedTextures.push(cloned);
    return cloned;
  };

  const mapTex = scaleTexture(bundle.map);
  const roughTex = scaleTexture(bundle.roughnessMap);
  const bumpTex = scaleTexture(bundle.bumpMap);

  const isBareMetal = spec.metalness >= 0.72;
  const envIntensity = isTransparent ? 1.45 : isBareMetal ? 1.2 : 0.95;

  const material = new THREE.MeshPhysicalMaterial({
    color: bundle.bakeBaseColor && mapTex ? new THREE.Color('#ffffff') : new THREE.Color(spec.color),
    metalness: spec.metalness,
    roughness: THREE.MathUtils.clamp(spec.roughness, 0.04, 1.0),
    reflectivity: spec.reflectivity,
    clearcoat: spec.clearcoat,
    clearcoatRoughness:
      spec.clearcoatRoughness ?? Math.max(0.06, spec.roughness * 0.4),
    anisotropy: spec.anisotropy,
    map: mapTex,
    roughnessMap: roughTex,
    bumpMap: bumpTex,
    bumpScale: bumpTex ? BASE_BUMP_SCALE[spec.texture] * intensity : 0,
    envMapIntensity: envIntensity,
    transparent: isTransparent,
    opacity: spec.opacity ?? 1,
    ior: isTransparent ? 1.52 : 1.5,
    depthWrite: !isTransparent,
  });

  return { material, clonedTextures };
}

export function usePhysicalMaterial(spec: MaterialSpec): THREE.MeshPhysicalMaterial {
  const { material, clonedTextures } = useMemo(
    () => createPhysicalMaterialFromSpec(spec),
    [
      spec.color,
      spec.metalness,
      spec.roughness,
      spec.reflectivity,
      spec.clearcoat,
      spec.clearcoatRoughness,
      spec.anisotropy,
      spec.texture,
      spec.textureScale,
      spec.textureIntensity,
      spec.opacity,
      spec.transparent,
    ]
  );

  useEffect(() => {
    return () => {
      material.dispose();
      for (const tex of clonedTextures) {
        tex.dispose();
      }
    };
  }, [material, clonedTextures]);

  return material;
}
