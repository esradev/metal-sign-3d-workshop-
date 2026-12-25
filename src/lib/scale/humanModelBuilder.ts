import * as THREE from 'three';
import { HumanModelId } from '@/src/types/configurator';

export interface HumanProportionProfile {
  shoulderHalfW: number;
  chestRadiusX: number;
  chestRadiusZ: number;
  waistRadiusX: number;
  waistRadiusZ: number;
  hipRadiusX: number;
  hipRadiusZ: number;
  thighRadius: number;
  calfRadius: number;
  upperArmRadius: number;
  forearmRadius: number;
  headRadiusX: number;
  headRadiusY: number;
  headRadiusZ: number;
  isSilhouette: boolean;
  skinColor: string;
  hairColor: string;
  topColor: string;
  bottomColor: string;
  shoeColor: string;
}

export const HUMAN_PROFILES: Record<HumanModelId, HumanProportionProfile> = {
  'standing-male': {
    shoulderHalfW: 0.215,
    chestRadiusX: 0.168,
    chestRadiusZ: 0.118,
    waistRadiusX: 0.142,
    waistRadiusZ: 0.104,
    hipRadiusX: 0.154,
    hipRadiusZ: 0.108,
    thighRadius: 0.082,
    calfRadius: 0.056,
    upperArmRadius: 0.049,
    forearmRadius: 0.039,
    headRadiusX: 0.086,
    headRadiusY: 0.108,
    headRadiusZ: 0.098,
    isSilhouette: false,
    skinColor: '#C99E82',
    hairColor: '#2B2420',
    topColor: '#3A434D',
    bottomColor: '#23282E',
    shoeColor: '#1B1D20',
  },
  'standing-female': {
    shoulderHalfW: 0.184,
    chestRadiusX: 0.146,
    chestRadiusZ: 0.108,
    waistRadiusX: 0.116,
    waistRadiusZ: 0.088,
    hipRadiusX: 0.158,
    hipRadiusZ: 0.112,
    thighRadius: 0.078,
    calfRadius: 0.051,
    upperArmRadius: 0.042,
    forearmRadius: 0.034,
    headRadiusX: 0.081,
    headRadiusY: 0.103,
    headRadiusZ: 0.093,
    isSilhouette: false,
    skinColor: '#D4AC92',
    hairColor: '#3B2820',
    topColor: '#9D8C7C',
    bottomColor: '#2B3038',
    shoeColor: '#1E1E22',
  },
  'seated-adult': {
    shoulderHalfW: 0.202,
    chestRadiusX: 0.158,
    chestRadiusZ: 0.114,
    waistRadiusX: 0.135,
    waistRadiusZ: 0.098,
    hipRadiusX: 0.156,
    hipRadiusZ: 0.110,
    thighRadius: 0.080,
    calfRadius: 0.054,
    upperArmRadius: 0.046,
    forearmRadius: 0.037,
    headRadiusX: 0.084,
    headRadiusY: 0.106,
    headRadiusZ: 0.096,
    isSilhouette: false,
    skinColor: '#CFA589',
    hairColor: '#302824',
    topColor: '#566368',
    bottomColor: '#282C33',
    shoeColor: '#202226',
  },
  'standing-silhouette': {
    shoulderHalfW: 0.202,
    chestRadiusX: 0.158,
    chestRadiusZ: 0.112,
    waistRadiusX: 0.132,
    waistRadiusZ: 0.096,
    hipRadiusX: 0.152,
    hipRadiusZ: 0.108,
    thighRadius: 0.078,
    calfRadius: 0.053,
    upperArmRadius: 0.045,
    forearmRadius: 0.036,
    headRadiusX: 0.084,
    headRadiusY: 0.106,
    headRadiusZ: 0.096,
    isSilhouette: true,
    skinColor: '#8B929B',
    hairColor: '#8B929B',
    topColor: '#8B929B',
    bottomColor: '#787F88',
    shoeColor: '#676E77',
  },
  'seated-silhouette': {
    shoulderHalfW: 0.200,
    chestRadiusX: 0.156,
    chestRadiusZ: 0.112,
    waistRadiusX: 0.132,
    waistRadiusZ: 0.096,
    hipRadiusX: 0.152,
    hipRadiusZ: 0.108,
    thighRadius: 0.078,
    calfRadius: 0.053,
    upperArmRadius: 0.045,
    forearmRadius: 0.036,
    headRadiusX: 0.084,
    headRadiusY: 0.106,
    headRadiusZ: 0.096,
    isSilhouette: true,
    skinColor: '#8B929B',
    hairColor: '#8B929B',
    topColor: '#8B929B',
    bottomColor: '#787F88',
    shoeColor: '#676E77',
  },
};

/**
 * Creates a sculpted anatomical profile using LatheGeometry stretched elliptically along X/Z.
 */
function createSculptedTorsoGeometry(
  profile: HumanProportionProfile,
  torsoHeight: number
): THREE.BufferGeometry {
  // Normalized vertical slices from pelvis bottom (0) to shoulder/collar top (1)
  const slices: Array<{ y: number; rx: number; rz: number; zShift: number }> = [
    { y: 0.0, rx: profile.hipRadiusX * 0.72, rz: profile.hipRadiusZ * 0.78, zShift: 0.0 },
    { y: 0.12, rx: profile.hipRadiusX, rz: profile.hipRadiusZ, zShift: -0.006 },
    { y: 0.26, rx: profile.hipRadiusX * 0.94, rz: profile.hipRadiusZ * 0.95, zShift: -0.002 },
    { y: 0.44, rx: profile.waistRadiusX, rz: profile.waistRadiusZ, zShift: 0.006 },
    { y: 0.68, rx: profile.chestRadiusX * 0.96, rz: profile.chestRadiusZ * 0.98, zShift: 0.012 },
    { y: 0.84, rx: profile.chestRadiusX, rz: profile.chestRadiusZ, zShift: 0.006 },
    { y: 0.95, rx: profile.shoulderHalfW * 0.88, rz: profile.chestRadiusZ * 0.72, zShift: -0.004 },
    { y: 1.0, rx: 0.068, rz: 0.062, zShift: -0.002 },
  ];

  const radialSegments = 22;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let s = 0; s < slices.length; s++) {
    const sl = slices[s];
    const py = sl.y * torsoHeight;
    for (let r = 0; r <= radialSegments; r++) {
      const theta = (r / radialSegments) * Math.PI * 2;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);
      // Slight anterior chest & posterior spine contour
      const backFlatten = sin < 0 ? 0.9 : 1.04;
      const x = cos * sl.rx;
      const z = sin * sl.rz * backFlatten + sl.zShift;
      positions.push(x, py, z);
    }
  }

  const stride = radialSegments + 1;
  for (let s = 0; s < slices.length - 1; s++) {
    for (let r = 0; r < radialSegments; r++) {
      const a = s * stride + r;
      const b = a + 1;
      const c = (s + 1) * stride + r;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a tapered anatomical limb segment extending downward from (0, 0, 0) to (0, -length, 0).
 */
function createTaperedLimbGeometry(
  topRadius: number,
  midRadius: number,
  botRadius: number,
  length: number,
  zBulgeOffset = 0
): THREE.BufferGeometry {
  const slices = [
    { y: 0.0, r: topRadius * 0.92, z: 0 },
    { y: -length * 0.25, r: midRadius, z: zBulgeOffset },
    { y: -length * 0.65, r: (midRadius + botRadius) * 0.52, z: zBulgeOffset * 0.4 },
    { y: -length, r: botRadius, z: 0 },
  ];
  const radialSegments = 16;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let s = 0; s < slices.length; s++) {
    const sl = slices[s];
    for (let r = 0; r <= radialSegments; r++) {
      const theta = (r / radialSegments) * Math.PI * 2;
      positions.push(
        Math.cos(theta) * sl.r,
        sl.y,
        Math.sin(theta) * sl.r + sl.z
      );
    }
  }

  const stride = radialSegments + 1;
  for (let s = 0; s < slices.length - 1; s++) {
    for (let r = 0; r < radialSegments; r++) {
      const a = s * stride + r;
      const b = a + 1;
      const c = (s + 1) * stride + r;
      const d = c + 1;
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a contoured head + cranium/jaw geometry centered horizontally, bottom at neck top.
 */
function createSculptedHeadGeometry(profile: HumanProportionProfile): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 22, 18);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Taper chin/jaw at lower front and broaden cranium slightly at upper back
    if (y < 0) {
      const t = Math.abs(y);
      x *= 1 - t * 0.28;
      if (z > 0) z *= 1 - t * 0.14;
      else z *= 1 - t * 0.34;
    } else {
      z -= y * 0.04;
    }

    pos.setXYZ(
      i,
      x * profile.headRadiusX,
      (y + 0.95) * profile.headRadiusY,
      z * profile.headRadiusZ
    );
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a clean architectural shoe whose flat sole sits strictly at y = 0.
 */
function createContouredShoeGeometry(shoeHeight: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.044, -0.055);
  shape.lineTo(0.044, -0.055);
  shape.quadraticCurveTo(0.050, 0.06, 0.036, 0.165);
  shape.quadraticCurveTo(0.0, 0.19, -0.036, 0.165);
  shape.quadraticCurveTo(-0.050, 0.06, -0.044, -0.055);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: shoeHeight * 0.72,
    bevelEnabled: true,
    bevelThickness: shoeHeight * 0.14,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  geo.rotateX(Math.PI / 2);
  geo.computeBoundingBox();
  if (geo.boundingBox) {
    geo.translate(0, -geo.boundingBox.min.y, 0);
  }
  geo.computeVertexNormals();
  return geo;
}

export interface HumanGeometryKit {
  torsoGeo: THREE.BufferGeometry;
  pelvisCapGeo: THREE.BufferGeometry;
  neckGeo: THREE.BufferGeometry;
  headGeo: THREE.BufferGeometry;
  hairCapGeo: THREE.BufferGeometry;
  upperArmGeo: THREE.BufferGeometry;
  forearmGeo: THREE.BufferGeometry;
  handGeo: THREE.BufferGeometry;
  thighGeo: THREE.BufferGeometry;
  calfGeo: THREE.BufferGeometry;
  jointSphereGeo: THREE.BufferGeometry;
  shoeGeo: THREE.BufferGeometry;
  // Anatomical reference metrics at unit stature = 1.75 m (scaled uniformly by statureM / 1.75)
  refStatureM: number;
  hipY: number;
  thighLen: number;
  shinLen: number;
  shoeH: number;
  torsoLen: number;
  neckLen: number;
  headH: number;
  upperArmLen: number;
  forearmLen: number;
  hipOffsetX: number;
  shoulderOffsetX: number;
}

export interface HumanMaterialKit {
  skinMat: THREE.MeshStandardMaterial;
  hairMat: THREE.MeshStandardMaterial;
  topMat: THREE.MeshStandardMaterial;
  bottomMat: THREE.MeshStandardMaterial;
  shoeMat: THREE.MeshStandardMaterial;
}

const geometryCache = new Map<HumanModelId, HumanGeometryKit>();
const materialCache = new Map<HumanModelId, HumanMaterialKit>();

export function getHumanGeometryKit(modelId: HumanModelId): HumanGeometryKit {
  const cached = geometryCache.get(modelId);
  if (cached) return cached;

  const profile = HUMAN_PROFILES[modelId];
  // Canonical 1.75 m anthropometric proportions (scaled uniformly at render time)
  const refStatureM = 1.75;
  const shoeH = 0.045;
  const shinLen = 0.425;
  const thighLen = 0.435;
  const hipY = shoeH + shinLen + thighLen; // 0.905 m
  const torsoLen = 0.545;
  const neckLen = 0.088;
  const headH = profile.headRadiusY * 2;
  const upperArmLen = 0.305;
  const forearmLen = 0.255;

  const torsoGeo = createSculptedTorsoGeometry(profile, torsoLen);
  const pelvisCapGeo = new THREE.SphereGeometry(profile.hipRadiusX * 0.92, 16, 12);
  pelvisCapGeo.scale(1, 0.58, profile.hipRadiusZ / profile.hipRadiusX);

  const neckGeo = new THREE.CylinderGeometry(0.052, 0.059, neckLen + 0.025, 16);
  const headGeo = createSculptedHeadGeometry(profile);

  const hairCapGeo = new THREE.SphereGeometry(1, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58);
  hairCapGeo.scale(
    profile.headRadiusX * 1.05,
    profile.headRadiusY * 0.95,
    profile.headRadiusZ * 1.06
  );

  const upperArmGeo = createTaperedLimbGeometry(
    profile.upperArmRadius,
    profile.upperArmRadius * 0.92,
    profile.forearmRadius * 1.04,
    upperArmLen
  );
  const forearmGeo = createTaperedLimbGeometry(
    profile.forearmRadius * 1.02,
    profile.forearmRadius * 0.88,
    profile.forearmRadius * 0.66,
    forearmLen
  );
  const handGeo = new THREE.SphereGeometry(profile.forearmRadius * 0.72, 12, 10);
  handGeo.scale(0.65, 1.85, 1.05);

  const thighGeo = createTaperedLimbGeometry(
    profile.thighRadius,
    profile.thighRadius * 0.88,
    profile.calfRadius * 1.08,
    thighLen,
    0.008
  );
  const calfGeo = createTaperedLimbGeometry(
    profile.calfRadius * 1.05,
    profile.calfRadius * 0.98,
    profile.calfRadius * 0.68,
    shinLen,
    -0.012
  );
  const jointSphereGeo = new THREE.SphereGeometry(1, 14, 12);
  const shoeGeo = createContouredShoeGeometry(shoeH);

  const kit: HumanGeometryKit = {
    torsoGeo,
    pelvisCapGeo,
    neckGeo,
    headGeo,
    hairCapGeo,
    upperArmGeo,
    forearmGeo,
    handGeo,
    thighGeo,
    calfGeo,
    jointSphereGeo,
    shoeGeo,
    refStatureM,
    hipY,
    thighLen,
    shinLen,
    shoeH,
    torsoLen,
    neckLen,
    headH,
    upperArmLen,
    forearmLen,
    hipOffsetX: profile.hipRadiusX * 0.56,
    shoulderOffsetX: profile.shoulderHalfW,
  };

  geometryCache.set(modelId, kit);
  return kit;
}

export function getHumanMaterialKit(modelId: HumanModelId): HumanMaterialKit {
  const cached = materialCache.get(modelId);
  if (cached) return cached;

  const p = HUMAN_PROFILES[modelId];
  const isSil = p.isSilhouette;

  const skinMat = new THREE.MeshStandardMaterial({
    color: p.skinColor,
    roughness: isSil ? 0.52 : 0.62,
    metalness: isSil ? 0.08 : 0.02,
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: p.hairColor,
    roughness: isSil ? 0.52 : 0.78,
    metalness: isSil ? 0.08 : 0.02,
  });

  const topMat = new THREE.MeshStandardMaterial({
    color: p.topColor,
    roughness: isSil ? 0.50 : 0.84,
    metalness: isSil ? 0.10 : 0.03,
  });

  const bottomMat = new THREE.MeshStandardMaterial({
    color: p.bottomColor,
    roughness: isSil ? 0.54 : 0.86,
    metalness: isSil ? 0.10 : 0.02,
  });

  const shoeMat = new THREE.MeshStandardMaterial({
    color: p.shoeColor,
    roughness: isSil ? 0.54 : 0.42,
    metalness: isSil ? 0.10 : 0.08,
  });

  const mats: HumanMaterialKit = { skinMat, hairMat, topMat, bottomMat, shoeMat };
  materialCache.set(modelId, mats);
  return mats;
}
