import { SceneBoundsM, getFurnitureEnvelopeM } from '@/src/lib/scale/smartPlacement';
import {
  EnvironmentConfig,
  InteriorObjectType,
  RoomFitCheckResult,
  RoomLightingConfig,
  RoomLightingPreset,
  WallSide,
} from '@/src/types/environment';
import { FurnitureConfig } from '@/src/types/furniture';

export const ROOM_LIGHTING_PRESETS: Record<
  RoomLightingPreset,
  Omit<RoomLightingConfig, 'preset'>
> = {
  'natural-daylight': {
    intensity: 1.15,
    colorTempK: 5600,
    sunIntensity: 1.85,
    sunAzimuthDeg: 38,
    sunElevationDeg: 52,
    ambientIntensity: 0.55,
    shadowSoftness: 2.2,
    exposure: 1.04,
    backgroundHex: '#DCE4EC',
  },
  'warm-interior': {
    intensity: 1.1,
    colorTempK: 3100,
    sunIntensity: 1.1,
    sunAzimuthDeg: 52,
    sunElevationDeg: 40,
    ambientIntensity: 0.5,
    shadowSoftness: 2.8,
    exposure: 1.02,
    backgroundHex: '#25211D',
  },
  'neutral-office': {
    intensity: 1.2,
    colorTempK: 4300,
    sunIntensity: 1.45,
    sunAzimuthDeg: 32,
    sunElevationDeg: 58,
    ambientIntensity: 0.62,
    shadowSoftness: 2.0,
    exposure: 1.04,
    backgroundHex: '#CFD6DD',
  },
  'cool-commercial': {
    intensity: 1.28,
    colorTempK: 6200,
    sunIntensity: 1.55,
    sunAzimuthDeg: -28,
    sunElevationDeg: 62,
    ambientIntensity: 0.68,
    shadowSoftness: 1.8,
    exposure: 1.05,
    backgroundHex: '#D4DCE4',
  },
  evening: {
    intensity: 0.92,
    colorTempK: 2700,
    sunIntensity: 0.45,
    sunAzimuthDeg: -45,
    sunElevationDeg: 22,
    ambientIntensity: 0.36,
    shadowSoftness: 3.4,
    exposure: 0.98,
    backgroundHex: '#13161C',
  },
  mixed: {
    intensity: 1.16,
    colorTempK: 4700,
    sunIntensity: 1.35,
    sunAzimuthDeg: 42,
    sunElevationDeg: 46,
    ambientIntensity: 0.54,
    shadowSoftness: 2.4,
    exposure: 1.04,
    backgroundHex: '#24272B',
  },
};

/** Approximate correlated color temperature (2200K–7500K) to sRGB hex */
export function kelvinToHex(kelvin: number): string {
  const k = Math.max(2000, Math.min(8000, kelvin)) / 100;
  let r: number;
  let g: number;
  let b: number;

  if (k <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(k) - 161.1195681661;
    b = k <= 19 ? 0 : 138.5177312231 * Math.log(k - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(k - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(k - 60, -0.0755148492);
    b = 255;
  }

  const clampByte = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, '0');

  return `#${clampByte(r)}${clampByte(g)}${clampByte(b)}`;
}

/** Computes axis-aligned footprint of rotated furniture in millimeters */
export function getRotatedFurnitureFootprintMm(
  furniture: FurnitureConfig,
  rotationYDeg: number
): { widthMm: number; depthMm: number; heightMm: number } {
  const env = getFurnitureEnvelopeM(furniture);
  const localW = env.widthM * 1000;
  const localD = env.depthM * 1000;
  const heightMm = env.heightM * 1000;

  const rad = (rotationYDeg * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad));
  const sin = Math.abs(Math.sin(rad));

  return {
    widthMm: Math.round(localW * cos + localD * sin),
    depthMm: Math.round(localW * sin + localD * cos),
    heightMm: Math.round(heightMm),
  };
}

export function checkFurnitureRoomFit(
  furniture: FurnitureConfig,
  environment: EnvironmentConfig
): RoomFitCheckResult {
  const { widthMm, lengthMm, ceilingHeightMm } = environment.dimensions;
  const { xMm, zMm, rotationYDeg } = environment.furniturePlacement;
  const footprint = getRotatedFurnitureFootprintMm(furniture, rotationYDeg);

  const halfRoomW = widthMm / 2;
  const halfRoomL = lengthMm / 2;
  const halfFurnW = footprint.widthMm / 2;
  const halfFurnD = footprint.depthMm / 2;

  const overflowWidthMm = Math.max(0, Math.round(footprint.widthMm - widthMm));
  const overflowLengthMm = Math.max(0, Math.round(footprint.depthMm - lengthMm));
  const overflowHeightMm = Math.max(
    0,
    Math.round(footprint.heightMm - ceilingHeightMm)
  );

  const left = Math.round(xMm - halfFurnW - -halfRoomW);
  const right = Math.round(halfRoomW - (xMm + halfFurnW));
  const back = Math.round(zMm - halfFurnD - -halfRoomL);
  const front = Math.round(halfRoomL - (zMm + halfFurnD));

  const minWallClearanceMm = Math.min(left, right, back, front);
  const fits =
    overflowWidthMm === 0 &&
    overflowLengthMm === 0 &&
    overflowHeightMm === 0 &&
    minWallClearanceMm >= 0;

  return {
    fits,
    overflowWidthMm,
    overflowLengthMm,
    overflowHeightMm,
    footprintWidthMm: footprint.widthMm,
    footprintDepthMm: footprint.depthMm,
    furnitureHeightMm: footprint.heightMm,
    clearancesMm: { left, right, front, back },
    minWallClearanceMm,
  };
}

export function clampFurniturePlacement(
  furniture: FurnitureConfig,
  environment: EnvironmentConfig,
  targetXMm: number,
  targetZMm: number
): { xMm: number; zMm: number } {
  const { widthMm, lengthMm } = environment.dimensions;
  const footprint = getRotatedFurnitureFootprintMm(
    furniture,
    environment.furniturePlacement.rotationYDeg
  );

  const maxOffsetX = Math.max(0, Math.floor((widthMm - footprint.widthMm) / 2));
  const maxOffsetZ = Math.max(0, Math.floor((lengthMm - footprint.depthMm) / 2));

  return {
    xMm: Math.round(Math.max(-maxOffsetX, Math.min(maxOffsetX, targetXMm))),
    zMm: Math.round(Math.max(-maxOffsetZ, Math.min(maxOffsetZ, targetZMm))),
  };
}

export function snapFurnitureToWall(
  furniture: FurnitureConfig,
  environment: EnvironmentConfig,
  wall: WallSide,
  clearanceMm = 650
): { xMm: number; zMm: number } {
  const { widthMm, lengthMm } = environment.dimensions;
  const footprint = getRotatedFurnitureFootprintMm(
    furniture,
    environment.furniturePlacement.rotationYDeg
  );

  const currentX = environment.furniturePlacement.xMm;
  const currentZ = environment.furniturePlacement.zMm;

  let nextX = currentX;
  let nextZ = currentZ;

  switch (wall) {
    case 'back':
      nextZ = -lengthMm / 2 + footprint.depthMm / 2 + clearanceMm;
      break;
    case 'front':
      nextZ = lengthMm / 2 - footprint.depthMm / 2 - clearanceMm;
      break;
    case 'left':
      nextX = -widthMm / 2 + footprint.widthMm / 2 + clearanceMm;
      break;
    case 'right':
      nextX = widthMm / 2 - footprint.widthMm / 2 - clearanceMm;
      break;
  }

  return clampFurniturePlacement(furniture, environment, nextX, nextZ);
}

export function computeEnvironmentSceneBounds(
  environment: EnvironmentConfig
): SceneBoundsM {
  const halfW = (environment.dimensions.syncFloorToRoom
    ? environment.dimensions.widthMm
    : Math.max(environment.dimensions.widthMm, environment.dimensions.floorWidthMm)) / 2000;
  const halfL = (environment.dimensions.syncFloorToRoom
    ? environment.dimensions.lengthMm
    : Math.max(environment.dimensions.lengthMm, environment.dimensions.floorLengthMm)) / 2000;
  const h = environment.dimensions.ceilingHeightMm / 1000;

  return {
    minX: -halfW,
    maxX: halfW,
    minY: 0,
    maxY: h,
    minZ: -halfL,
    maxZ: halfL,
    centerX: 0,
    centerY: h * 0.42,
    centerZ: 0,
    span: Math.max(halfW * 2, halfL * 2 * 1.12, h * 1.35),
  };
}

export function offsetBoundsM(
  bounds: SceneBoundsM,
  offsetXM: number,
  offsetZM: number
): SceneBoundsM {
  return {
    ...bounds,
    minX: bounds.minX + offsetXM,
    maxX: bounds.maxX + offsetXM,
    minZ: bounds.minZ + offsetZM,
    maxZ: bounds.maxZ + offsetZM,
    centerX: bounds.centerX + offsetXM,
    centerZ: bounds.centerZ + offsetZM,
  };
}

export const INTERIOR_OBJECT_DEFAULTS: Record<
  InteriorObjectType,
  { defaultColor: string; defaultScale: number }
> = {
  'office-chair': { defaultColor: '#2B3036', defaultScale: 1 },
  sofa: { defaultColor: '#8B857D', defaultScale: 1 },
  'coffee-table': { defaultColor: '#4A3C31', defaultScale: 1 },
  shelf: { defaultColor: '#564738', defaultScale: 1 },
  cabinet: { defaultColor: '#363A3F', defaultScale: 1 },
  'display-stand': { defaultColor: '#D6D4CF', defaultScale: 1 },
  'retail-shelving': { defaultColor: '#2B2F34', defaultScale: 1 },
  plant: { defaultColor: '#3E6B47', defaultScale: 1 },
  'decor-object': { defaultColor: '#C9B190', defaultScale: 1 },
  'pendant-light': { defaultColor: '#2A2D32', defaultScale: 1 },
  'floor-lamp': { defaultColor: '#2B2E33', defaultScale: 1 },
  'wall-light': { defaultColor: '#32353B', defaultScale: 1 },
  rug: { defaultColor: '#9E978D', defaultScale: 1 },
  'reception-accessory': { defaultColor: '#23272D', defaultScale: 1 },
};
