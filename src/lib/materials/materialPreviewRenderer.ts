import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createPhysicalMaterialFromSpec } from '@/src/components/three/usePhysicalMaterial';
import { MaterialSpec } from '@/src/types/furniture';

interface PreviewRendererContext {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  sphereGeo: THREE.SphereGeometry;
  envRT: THREE.WebGLRenderTarget;
}

const PREVIEW_SIZE = 112;
const MAX_CACHE = 96;
const previewCache = new Map<string, string>();
let ctx: PreviewRendererContext | null = null;
let webglUnavailable = false;

function getPreviewContext(): PreviewRendererContext | null {
  if (webglUnavailable || typeof document === 'undefined') return null;
  if (ctx) return ctx;

  try {
    const canvas = document.createElement('canvas');
    canvas.width = PREVIEW_SIZE;
    canvas.height = PREVIEW_SIZE;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'low-power',
    });
    renderer.setSize(PREVIEW_SIZE, PREVIEW_SIZE, false);
    renderer.setPixelRatio(1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.setClearColor(0x000000, 0);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    pmrem.dispose();

    const scene = new THREE.Scene();
    scene.environment = envRT.texture;

    const hemi = new THREE.HemisphereLight('#EEF2F6', '#191C20', 0.65);
    const key = new THREE.DirectionalLight('#FFFDF8', 2.05);
    key.position.set(2.8, 3.4, 3.6);
    const fill = new THREE.DirectionalLight('#DCE6F2', 0.85);
    fill.position.set(-3.2, 1.5, 2.2);
    const rim = new THREE.DirectionalLight('#F8F3EB', 1.3);
    rim.position.set(-1.2, 2.6, -3.2);
    scene.add(hemi, key, fill, rim);

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20);
    camera.position.set(0, 0.12, 3.45);
    camera.lookAt(0, 0, 0);

    const sphereGeo = new THREE.SphereGeometry(0.95, 48, 36);
    sphereGeo.computeTangents();

    ctx = { renderer, scene, camera, sphereGeo, envRT };
    return ctx;
  } catch {
    webglUnavailable = true;
    return null;
  }
}

function getCacheKey(spec: MaterialSpec): string {
  return [
    spec.color.toLowerCase(),
    spec.metalness.toFixed(2),
    spec.roughness.toFixed(2),
    spec.reflectivity.toFixed(2),
    spec.clearcoat.toFixed(2),
    (spec.clearcoatRoughness ?? 0.2).toFixed(2),
    spec.anisotropy.toFixed(2),
    spec.texture,
    (spec.textureScale ?? 1).toFixed(2),
    (spec.textureIntensity ?? 1).toFixed(2),
    (spec.opacity ?? 1).toFixed(2),
  ].join('|');
}

/**
 * Renders a 3D PBR sphere thumbnail using the exact scene lighting & material shaders.
 * Uses a single shared offscreen WebGLRenderer and caches results by material spec.
 */
export function getMaterialPreviewDataUrl(spec: MaterialSpec): string | null {
  const key = getCacheKey(spec);
  const cached = previewCache.get(key);
  if (cached) return cached;

  const context = getPreviewContext();
  if (!context) return null;

  const { renderer, scene, camera, sphereGeo } = context;
  const { material, clonedTextures } = createPhysicalMaterialFromSpec(spec);

  const mesh = new THREE.Mesh(sphereGeo, material);
  mesh.rotation.set(0.2, -0.55, 0);
  scene.add(mesh);

  let dataUrl: string | null = null;
  try {
    renderer.render(scene, camera);
    dataUrl = renderer.domElement.toDataURL('image/png');
  } catch {
    dataUrl = null;
  } finally {
    scene.remove(mesh);
    material.dispose();
    for (const tex of clonedTextures) {
      tex.dispose();
    }
  }

  if (dataUrl) {
    if (previewCache.size >= MAX_CACHE) {
      const oldest = previewCache.keys().next().value;
      if (oldest) previewCache.delete(oldest);
    }
    previewCache.set(key, dataUrl);
  }

  return dataUrl;
}
