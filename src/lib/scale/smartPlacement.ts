import { resolveStructureStyle } from '@/src/lib/geometry/polygonGenerator';
import {
  ChairTypeId,
  HumanModelId,
  HumanPose,
  HumanPositionPreset,
  ScaleOffset2D,
} from '@/src/types/configurator';
import { FurnitureConfig } from '@/src/types/furniture';

export interface ChairSpec {
  id: ChairTypeId;
  widthM: number;
  depthM: number;
  seatHeightM: number;
  overallHeightM: number;
}

export const CHAIR_SPECS: Record<ChairTypeId, ChairSpec> = {
  'modern-office-chair': {
    id: 'modern-office-chair',
    widthM: 0.62,
    depthM: 0.60,
    seatHeightM: 0.46,
    overallHeightM: 1.02,
  },
  'minimalist-visitor-chair': {
    id: 'minimalist-visitor-chair',
    widthM: 0.54,
    depthM: 0.54,
    seatHeightM: 0.45,
    overallHeightM: 0.81,
  },
  'executive-office-chair': {
    id: 'executive-office-chair',
    widthM: 0.66,
    depthM: 0.64,
    seatHeightM: 0.47,
    overallHeightM: 1.18,
  },
  'bar-stool': {
    id: 'bar-stool',
    widthM: 0.44,
    depthM: 0.44,
    seatHeightM: 0.75,
    overallHeightM: 0.98,
  },
  'dining-chair': {
    id: 'dining-chair',
    widthM: 0.50,
    depthM: 0.54,
    seatHeightM: 0.45,
    overallHeightM: 0.84,
  },
  'modern-counter-stool': {
    id: 'modern-counter-stool',
    widthM: 0.46,
    depthM: 0.48,
    seatHeightM: 0.65,
    overallHeightM: 0.93,
  },
};

export interface FurnitureEnvelopeM {
  widthM: number;
  heightM: number;
  depthM: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  countertopTopY: number;
  staffSurfaceY: number;
}

export function getFurnitureEnvelopeM(config: FurnitureConfig): FurnitureEnvelopeM {
  const { dimensions, geometry, materials, accessories } = config;
  const W = dimensions.width / 100;
  const H = dimensions.height / 100;
  const D = dimensions.depth / 100;
  const topT = dimensions.countertopThickness / 100;
  const overhang = dimensions.countertopOverhang / 100;
  const structureStyle = resolveStructureStyle(config);

  const depthScale = structureStyle === 'counter' ? 1 : 0.45;
  const complexMult = geometry.foldComplexity >= 2 ? 1.18 : 0.92;
  const facadeProj = (geometry.panelDepthCm / 100) * depthScale * complexMult;

  let maxOverrideDepthM = 0;
  for (const key of Object.keys(materials.panelOverrides)) {
    const ov = materials.panelOverrides[Number(key)];
    if (ov?.depthOffsetCm && ov.depthOffsetCm > 0) {
      maxOverrideDepthM = Math.max(maxOverrideDepthM, ov.depthOffsetCm / 100);
    }
  }

  const sideWingExtra =
    geometry.sidePanelShape === 'faceted' ? (geometry.panelDepthCm / 100) * 0.34 : 0.02;
  const halfWidth = W / 2 + overhang * 0.35 + sideWingExtra;

  const topFrontZ =
    D / 2 +
    overhang * (geometry.countertopProfile === 'polygonal' ? 0.95 : 0.55) +
    (geometry.countertopProfile === 'polygonal' ? 0.12 : 0);

  const facadeFrontZ =
    D / 2 -
    Math.min(overhang * 0.55, D * 0.16) +
    facadeProj +
    maxOverrideDepthM +
    (accessories.bagShelf ? 0.16 : 0);

  const maxZ = Math.max(topFrontZ, facadeFrontZ);
  const minZ = -D / 2 - (geometry.countertopProfile === 'hexagonal' ? overhang * 0.35 : 0);

  const riserExtraH =
    structureStyle === 'counter' && accessories.transactionRiser
      ? accessories.riserHeightCm / 100
      : 0;

  const facadeTop = H - topT;
  const staffSurfaceY =
    structureStyle === 'counter' && H >= 0.88
      ? Math.min(0.75, facadeTop - 0.14)
      : H;

  return {
    widthM: halfWidth * 2,
    heightM: H + riserExtraH,
    depthM: maxZ - minZ,
    minX: -halfWidth,
    maxX: halfWidth,
    minZ,
    maxZ,
    countertopTopY: H,
    staffSurfaceY,
  };
}

export interface SmartChairDefaults {
  chairType: ChairTypeId;
  chairCount: number;
}

export function getSmartChairDefaults(config: FurnitureConfig): SmartChairDefaults {
  const structureStyle = resolveStructureStyle(config);
  const tableBase = config.geometry.tableBaseStyle;
  const presetId = config.presetId;

  if (structureStyle === 'desk-open') {
    return {
      chairType:
        presetId === 'executive-blade'
          ? 'executive-office-chair'
          : 'modern-office-chair',
      chairCount: 1,
    };
  }

  if (structureStyle === 'table-pedestal') {
    if (tableBase === 'central-prism' || tableBase === 'hexa-column') {
      return {
        chairType: 'minimalist-visitor-chair',
        chairCount: 1,
      };
    }
    if (tableBase === 'folded-ribbon') {
      return {
        chairType: 'minimalist-visitor-chair',
        chairCount: 1,
      };
    }
    if (tableBase === 'split-trestle' || presetId === 'polygon-dining') {
      const count = config.dimensions.width >= 180 ? 6 : 4;
      return {
        chairType: 'dining-chair',
        chairCount: count,
      };
    }
    // Conference / wide pedestal table
    const confCount =
      config.dimensions.width >= 260 ? 6 : config.dimensions.width >= 160 ? 4 : 2;
    return {
      chairType: 'executive-office-chair',
      chairCount: confCount,
    };
  }

  // Counter archetype (Reception / Office Counter / Retail)
  if (config.category === 'retail-counter') {
    return {
      chairType:
        presetId === 'cafe-geometry' ? 'bar-stool' : 'modern-counter-stool',
      chairCount: config.dimensions.width >= 210 ? 2 : 1,
    };
  }

  return {
    chairType: 'modern-office-chair',
    chairCount: config.dimensions.width >= 280 ? 2 : 1,
  };
}

export interface ChairPlacement {
  index: number;
  position: [number, number, number];
  rotationY: number;
  side: 'front' | 'back' | 'left' | 'right' | 'lounge';
}

export function computeChairPlacements(
  config: FurnitureConfig,
  chairType: ChairTypeId,
  chairCount: number,
  manualOffset: ScaleOffset2D,
  manualRotationDeg: number
): ChairPlacement[] {
  const count = Math.max(1, Math.min(12, Math.round(chairCount)));
  const spec = CHAIR_SPECS[chairType];
  const env = getFurnitureEnvelopeM(config);
  const structureStyle = resolveStructureStyle(config);
  const W = config.dimensions.width / 100;
  const H = config.dimensions.height / 100;
  const D = config.dimensions.depth / 100;
  const tableBase = config.geometry.tableBaseStyle ?? 'twin-prism';

  const rotOffsetRad = (manualRotationDeg * Math.PI) / 180;
  const basePlacements: ChairPlacement[] = [];

  if (structureStyle === 'counter') {
    // Staff side is -Z, facing +Z (rotationY = 0)
    const isCompact = W < 1.1 || D < 0.58;
    const rearClearance = isCompact ? 0.16 : 0.08;
    const zStaff = env.minZ - spec.depthM * 0.5 - rearClearance;

    const minSpacing = spec.widthM + 0.12;
    const usableSpan = Math.max(0.1, W - 0.45);
    const hasLeftPedestal = config.accessories.storagePedestal && H >= 0.88;

    if (count === 1) {
      const xPos = hasLeftPedestal ? Math.min(0.24, W * 0.12) : 0;
      basePlacements.push({
        index: 0,
        position: [xPos, 0, zStaff],
        rotationY: 0,
        side: 'back',
      });
    } else {
      const span = Math.max(usableSpan, (count - 1) * minSpacing);
      for (let i = 0; i < count; i++) {
        const t = count === 1 ? 0.5 : i / (count - 1);
        const x = -span * 0.42 + t * (span * 0.84);
        basePlacements.push({
          index: i,
          position: [x, 0, zStaff],
          rotationY: 0,
          side: 'back',
        });
      }
    }
  } else if (structureStyle === 'desk-open') {
    // Primary user sits behind desk (-Z side, facing +Z)
    const zUser = env.minZ - spec.depthM * 0.34 - 0.04;
    const hasLeftPedestal = config.accessories.storagePedestal;
    const userX = hasLeftPedestal ? Math.min(0.24, W * 0.12) : 0;

    basePlacements.push({
      index: 0,
      position: [userX, 0, zUser],
      rotationY: 0,
      side: 'back',
    });

    // Extra chairs placed as guest/visitor chairs on front side (+Z, facing -Z)
    const extraCount = count - 1;
    if (extraCount > 0) {
      const minSpacing = spec.widthM + 0.12;
      const guestZ = env.maxZ + spec.depthM * 0.5 + 0.22;
      const span = Math.max(W * 0.72, (extraCount - 1) * minSpacing);
      for (let i = 0; i < extraCount; i++) {
        const t = extraCount === 1 ? 0.5 : i / (extraCount - 1);
        const x = extraCount === 1 ? 0 : -span / 2 + t * span;
        basePlacements.push({
          index: i + 1,
          position: [x, 0, guestZ],
          rotationY: Math.PI,
          side: 'front',
        });
      }
    }
  } else {
    // Polygonal Table archetypes
    const isLowTable =
      H <= 0.6 || tableBase === 'central-prism' || tableBase === 'hexa-column';
    const isNarrowConsole = D <= 0.52 || tableBase === 'folded-ribbon';

    if (isLowTable) {
      // Lounge / coffee / side table: chairs sit comfortably nearby angled toward table
      const radiusZ = env.depthM * 0.5 + spec.depthM * 0.5 + 0.42;
      const radiusX = env.widthM * 0.5 + spec.depthM * 0.5 + 0.42;
      for (let i = 0; i < count; i++) {
        if (count === 1) {
          basePlacements.push({
            index: 0,
            position: [0, 0, radiusZ],
            rotationY: Math.PI,
            side: 'lounge',
          });
        } else {
          const angle = (i / count) * Math.PI * 2 + Math.PI * 0.25;
          const px = Math.sin(angle) * Math.max(radiusX, 0.85);
          const pz = Math.cos(angle) * Math.max(radiusZ, 0.85);
          basePlacements.push({
            index: i,
            position: [px, 0, pz],
            rotationY: Math.atan2(-px, -pz),
            side: 'lounge',
          });
        }
      }
    } else if (isNarrowConsole) {
      // Console table: place chairs at ends or front with clearance
      const minSpacing = spec.widthM + 0.14;
      const frontZ = env.maxZ + spec.depthM * 0.5 + 0.32;
      const span = Math.max(W * 0.75, (count - 1) * minSpacing);
      for (let i = 0; i < count; i++) {
        const x = count === 1 ? 0 : -span / 2 + (i / (count - 1)) * span;
        basePlacements.push({
          index: i,
          position: [x, 0, frontZ],
          rotationY: Math.PI,
          side: 'front',
        });
      }
    } else {
      // Dining / Conference table: clean perimeter seating avoiding overlaps
      const overhangClear = Math.min(0.14, config.dimensions.countertopOverhang / 100);
      const zFront = env.maxZ - overhangClear + spec.depthM * 0.42 + 0.08;
      const zBack = env.minZ + overhangClear - spec.depthM * 0.42 - 0.08;
      const xLeft = env.minX - spec.depthM * 0.45 - 0.1;
      const xRight = env.maxX + spec.depthM * 0.45 + 0.1;

      const useEnds =
        count >= 4 &&
        D >= 0.88 &&
        W >= 1.55 &&
        (tableBase === 'split-trestle' || count % 2 === 0 && count >= 6 && W < 2.5);

      let remaining = count;
      let idx = 0;

      if (useEnds && remaining >= 4) {
        basePlacements.push({
          index: idx++,
          position: [xLeft, 0, 0],
          rotationY: Math.PI / 2,
          side: 'left',
        });
        basePlacements.push({
          index: idx++,
          position: [xRight, 0, 0],
          rotationY: -Math.PI / 2,
          side: 'right',
        });
        remaining -= 2;
      }

      const frontCount = Math.ceil(remaining / 2);
      const backCount = Math.floor(remaining / 2);
      const minSpacing = spec.widthM + 0.12;

      const placeRow = (
        rowCount: number,
        zPos: number,
        rotY: number,
        side: 'front' | 'back'
      ) => {
        if (rowCount <= 0) return;
        const maxSafeSpan = Math.max(W * 0.76, (rowCount - 1) * minSpacing);
        for (let i = 0; i < rowCount; i++) {
          const x =
            rowCount === 1
              ? 0
              : -maxSafeSpan / 2 + (i / (rowCount - 1)) * maxSafeSpan;
          basePlacements.push({
            index: idx++,
            position: [x, 0, zPos],
            rotationY: rotY,
            side,
          });
        }
      };

      placeRow(frontCount, zFront, Math.PI, 'front');
      placeRow(backCount, zBack, 0, 'back');
    }
  }

  return basePlacements.map((p) => ({
    ...p,
    position: [
      p.position[0] + manualOffset.x,
      p.position[1],
      p.position[2] + manualOffset.z,
    ],
    rotationY: p.rotationY + rotOffsetRad,
  }));
}

export interface HumanPlacement {
  position: [number, number, number];
  rotationY: number;
  seatHeightM: number;
  seatedOnChair: boolean;
}

export function getDefaultHeightCmForModel(model: HumanModelId): number {
  switch (model) {
    case 'standing-male':
      return 175;
    case 'standing-female':
      return 165;
    case 'seated-adult':
      return 173; // ~90 cm seated body height above seat
    case 'standing-silhouette':
      return 172;
    case 'seated-silhouette':
      return 172;
  }
}

export function getDefaultPoseForModel(model: HumanModelId): HumanPose {
  if (model === 'seated-adult' || model === 'seated-silhouette') {
    return 'seated';
  }
  return 'standing';
}

export function computeHumanPlacement(
  config: FurnitureConfig,
  pose: HumanPose,
  preset: HumanPositionPreset,
  manualOffset: ScaleOffset2D,
  manualRotationDeg: number,
  showChairs: boolean,
  chairType: ChairTypeId,
  chairPlacements: ChairPlacement[]
): HumanPlacement {
  const env = getFurnitureEnvelopeM(config);
  const humanRadius = 0.25;
  const rotOffsetRad = (manualRotationDeg * Math.PI) / 180;
  const halfW = env.widthM * 0.5;

  // Seated pose placement
  if (pose === 'seated') {
    if (showChairs && chairPlacements.length > 0) {
      const chairSpec = CHAIR_SPECS[chairType];
      // Pick chair matching requested preset side when possible
      let targetChair = chairPlacements[0];
      if (preset === 'behind') {
        targetChair =
          chairPlacements.find((c) => c.side === 'back') ?? chairPlacements[0];
      } else if (
        preset === 'front-center' ||
        preset === 'front-left' ||
        preset === 'front-right'
      ) {
        targetChair =
          chairPlacements.find((c) => c.side === 'front' || c.side === 'lounge') ??
          chairPlacements[0];
      } else if (preset === 'left-side') {
        targetChair =
          chairPlacements.find((c) => c.side === 'left') ?? chairPlacements[0];
      } else if (preset === 'right-side') {
        targetChair =
          chairPlacements.find((c) => c.side === 'right') ?? chairPlacements[0];
      }

      // Slight forward offset along chair facing vector so pelvis sits on cushion center
      const forwardX = Math.sin(targetChair.rotationY) * 0.03;
      const forwardZ = Math.cos(targetChair.rotationY) * 0.03;

      return {
        position: [
          targetChair.position[0] + forwardX + manualOffset.x,
          0,
          targetChair.position[2] + forwardZ + manualOffset.z,
        ],
        rotationY: targetChair.rotationY + rotOffsetRad,
        seatHeightM: chairSpec.seatHeightM,
        seatedOnChair: true,
      };
    }

    // Standalone seated reference at standard 45 cm seat height
    const kneeClearance = 0.42;
    const fallbackSeatH = 0.45;
    let x = 0;
    let z = env.maxZ + kneeClearance;
    let rotY = Math.PI;

    switch (preset) {
      case 'front-left':
        x = -Math.min(halfW * 0.62, 0.75);
        z = env.maxZ + kneeClearance;
        rotY = Math.PI - 0.16;
        break;
      case 'front-right':
        x = Math.min(halfW * 0.62, 0.75);
        z = env.maxZ + kneeClearance;
        rotY = Math.PI + 0.16;
        break;
      case 'left-side':
        x = env.minX - kneeClearance;
        z = 0;
        rotY = Math.PI / 2;
        break;
      case 'right-side':
        x = env.maxX + kneeClearance;
        z = 0;
        rotY = -Math.PI / 2;
        break;
      case 'behind':
        x = 0;
        z = env.minZ - kneeClearance;
        rotY = 0;
        break;
      case 'front-center':
      default:
        x = 0;
        z = env.maxZ + kneeClearance;
        rotY = Math.PI;
        break;
    }

    return {
      position: [x + manualOffset.x, 0, z + manualOffset.z],
      rotationY: rotY + rotOffsetRad,
      seatHeightM: fallbackSeatH,
      seatedOnChair: false,
    };
  }

  // Standing pose placement with chair-aware collision avoidance
  const standClearance = 0.28 + humanRadius;
  const chairSpec = CHAIR_SPECS[chairType];

  let x = 0;
  let z = env.maxZ + standClearance;
  let rotY = Math.PI;

  switch (preset) {
    case 'front-left':
      x = -Math.min(halfW * 0.66, 0.8);
      z = env.maxZ + standClearance;
      rotY = Math.PI - 0.24;
      break;
    case 'front-right':
      x = Math.min(halfW * 0.66, 0.8);
      z = env.maxZ + standClearance;
      rotY = Math.PI + 0.24;
      break;
    case 'left-side':
      x = env.minX - standClearance;
      z = 0.04;
      rotY = Math.PI / 2;
      break;
    case 'right-side':
      x = env.maxX + standClearance;
      z = 0.04;
      rotY = -Math.PI / 2;
      break;
    case 'behind':
      x = 0;
      z = env.minZ - standClearance;
      rotY = 0;
      break;
    case 'front-center':
    default:
      x = 0;
      z = env.maxZ + standClearance;
      rotY = Math.PI - 0.08;
      break;
  }

  // Push standing human clear of any visible chair nearby
  if (showChairs && chairPlacements.length > 0) {
    const minDist = Math.max(chairSpec.widthM, chairSpec.depthM) * 0.5 + humanRadius + 0.16;
    for (const ch of chairPlacements) {
      const dx = x - ch.position[0];
      const dz = z - ch.position[2];
      const dist = Math.hypot(dx, dz);
      if (dist < minDist) {
        if (preset === 'behind') {
          z = ch.position[2] - minDist;
        } else if (preset === 'left-side') {
          x = ch.position[0] - minDist;
        } else if (preset === 'right-side') {
          x = ch.position[0] + minDist;
        } else {
          z = Math.max(z, ch.position[2] + minDist);
        }
      }
    }
  }

  return {
    position: [x + manualOffset.x, 0, z + manualOffset.z],
    rotationY: rotY + rotOffsetRad,
    seatHeightM: 0,
    seatedOnChair: false,
  };
}

export interface SceneBoundsM {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  span: number;
}

export function computeSceneFramingBounds(
  config: FurnitureConfig,
  options: {
    includeHuman: boolean;
    humanHeightCm: number;
    humanPose: HumanPose;
    humanPlacement: HumanPlacement;
    includeChairs: boolean;
    chairType: ChairTypeId;
    chairPlacements: ChairPlacement[];
  }
): SceneBoundsM {
  const env = getFurnitureEnvelopeM(config);
  let minX = env.minX;
  let maxX = env.maxX;
  let minY = 0;
  let maxY = env.heightM;
  let minZ = env.minZ;
  let maxZ = env.maxZ;

  if (options.includeHuman) {
    const [hx, , hz] = options.humanPlacement.position;
    const r = 0.3;
    const hM =
      options.humanPose === 'seated'
        ? options.humanPlacement.seatHeightM + (options.humanHeightCm / 100) * 0.52
        : options.humanHeightCm / 100;
    minX = Math.min(minX, hx - r);
    maxX = Math.max(maxX, hx + r);
    maxY = Math.max(maxY, hM);
    minZ = Math.min(minZ, hz - r);
    maxZ = Math.max(maxZ, hz + r);
  }

  if (options.includeChairs && options.chairPlacements.length > 0) {
    const spec = CHAIR_SPECS[options.chairType];
    const r = Math.max(spec.widthM, spec.depthM) * 0.55;
    for (const ch of options.chairPlacements) {
      const [cx, , cz] = ch.position;
      minX = Math.min(minX, cx - r);
      maxX = Math.max(maxX, cx + r);
      maxY = Math.max(maxY, spec.overallHeightM);
      minZ = Math.min(minZ, cz - r);
      maxZ = Math.max(maxZ, cz + r);
    }
  }

  const sizeX = maxX - minX;
  const sizeY = maxY - minY;
  const sizeZ = maxZ - minZ;

  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    centerX: (minX + maxX) * 0.5,
    centerY: sizeY * 0.46,
    centerZ: (minZ + maxZ) * 0.5,
    span: Math.max(sizeX, sizeZ * 1.35, sizeY * 1.4),
  };
}
