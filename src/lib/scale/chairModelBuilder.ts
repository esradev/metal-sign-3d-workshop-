import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ChairTypeId } from '@/src/types/configurator';
import { CHAIR_SPECS } from './smartPlacement';

export interface ChairMeshPart {
  geometry: THREE.BufferGeometry;
  material: THREE.MeshStandardMaterial;
}

const chairAssetCache = new Map<ChairTypeId, ChairMeshPart[]>();

function normalizeToMergeable(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const nonIndexed = geo.index ? geo.toNonIndexed() : geo.clone();
  if (!nonIndexed.attributes.normal) nonIndexed.computeVertexNormals();
  // Remove attributes other than position/normal so mergeGeometries never fails
  for (const attr of Object.keys(nonIndexed.attributes)) {
    if (attr !== 'position' && attr !== 'normal') {
      nonIndexed.deleteAttribute(attr);
    }
  }
  return nonIndexed;
}

function mergeGroup(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const normalized = geos.map(normalizeToMergeable);
  const merged = mergeGeometries(normalized, false);
  normalized.forEach((g) => g.dispose());
  geos.forEach((g) => g.dispose());
  if (!merged) {
    return new THREE.BoxGeometry(0.1, 0.1, 0.1);
  }
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
}

function makeTransformed(
  geo: THREE.BufferGeometry,
  tx = 0,
  ty = 0,
  tz = 0,
  rx = 0,
  ry = 0,
  rz = 0
): THREE.BufferGeometry {
  if (rx !== 0) geo.rotateX(rx);
  if (ry !== 0) geo.rotateY(ry);
  if (rz !== 0) geo.rotateZ(rz);
  if (tx !== 0 || ty !== 0 || tz !== 0) geo.translate(tx, ty, tz);
  return geo;
}

function makeRoundedSeatGeo(
  width: number,
  depth: number,
  thickness: number,
  radius: number
): THREE.BufferGeometry {
  const hw = width * 0.5;
  const hd = depth * 0.5;
  const r = Math.min(radius, hw * 0.45, hd * 0.45);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  shape.closePath();

  const bevel = Math.min(thickness * 0.35, 0.016);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, thickness - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
  });
  geo.rotateX(Math.PI / 2);
  geo.computeBoundingBox();
  if (geo.boundingBox) {
    // Shift so top face sits at y = 0
    geo.translate(0, -geo.boundingBox.max.y, 0);
  }
  return geo;
}

function makeCurvedBackrestGeo(
  width: number,
  height: number,
  thickness: number,
  curveDepth = 0.045
): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(width, height, thickness, 12, 8, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = x / (width * 0.5);
    const ny = y / (height * 0.5);
    // Subtle wraparound lumbar curve + top rounded corner softness
    const wrapZ = nx * nx * curveDepth;
    const lumbarZ = (1 - ny * ny) * 0.014;
    const taperX = ny > 0.4 ? 1 - (ny - 0.4) * 0.14 : 1;
    pos.setXYZ(i, x * taperX, y, z + wrapZ + lumbarZ);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function buildFiveStarCasterBase(
  radius: number,
  stemTopY: number
): { metalGeos: THREE.BufferGeometry[]; darkGeos: THREE.BufferGeometry[] } {
  const metalGeos: THREE.BufferGeometry[] = [];
  const darkGeos: THREE.BufferGeometry[] = [];

  const casterH = 0.042;
  const hubY = casterH + 0.025;

  // Pneumatic center column
  darkGeos.push(
    makeTransformed(
      new THREE.CylinderGeometry(0.024, 0.026, stemTopY - hubY, 16),
      0,
      hubY + (stemTopY - hubY) * 0.5,
      0
    )
  );
  // Under-seat tilt mechanism plate
  darkGeos.push(
    makeTransformed(new THREE.BoxGeometry(0.18, 0.036, 0.2), 0, stemTopY - 0.018, -0.01)
  );

  // Center spider hub
  metalGeos.push(
    makeTransformed(new THREE.CylinderGeometry(0.046, 0.052, 0.04, 16), 0, hubY + 0.015, 0)
  );

  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const dx = Math.sin(angle);
    const dz = Math.cos(angle);
    const armLen = radius - 0.03;

    // Tapered spider leg angled downward to caster socket
    const legGeo = new THREE.BoxGeometry(0.032, 0.022, armLen);
    legGeo.rotateX(0.12);
    legGeo.translate(0, hubY - 0.004, armLen * 0.5);
    legGeo.rotateY(angle);
    metalGeos.push(legGeo);

    // Dual wheel caster at tip
    const tipX = dx * (radius - 0.02);
    const tipZ = dz * (radius - 0.02);
    darkGeos.push(
      makeTransformed(
        new THREE.CylinderGeometry(0.021, 0.021, 0.034, 14),
        tipX,
        0.021,
        tipZ,
        0,
        angle,
        Math.PI / 2
      )
    );
    metalGeos.push(
      makeTransformed(
        new THREE.CylinderGeometry(0.01, 0.012, 0.022, 10),
        tipX,
        casterH,
        tipZ
      )
    );
  }

  return { metalGeos, darkGeos };
}

function buildModernOfficeChair(): ChairMeshPart[] {
  const spec = CHAIR_SPECS['modern-office-chair'];
  const seatTopY = spec.seatHeightM;
  const seatThick = 0.062;
  const seatBotY = seatTopY - seatThick;

  const { metalGeos, darkGeos } = buildFiveStarCasterBase(0.30, seatBotY);
  const fabricGeos: THREE.BufferGeometry[] = [];

  // Seat cushion
  fabricGeos.push(
    makeTransformed(makeRoundedSeatGeo(0.49, 0.47, seatThick, 0.05), 0, seatTopY, 0.02)
  );

  // Curved backrest + lumbar spine
  const backH = 0.48;
  const backCenterY = seatTopY + 0.07 + backH * 0.5;
  fabricGeos.push(
    makeTransformed(
      makeCurvedBackrestGeo(0.45, backH, 0.042, 0.048),
      0,
      backCenterY,
      -0.23,
      -0.08,
      0,
      0
    )
  );
  // Spine bar connecting seat mechanism to backrest
  const spineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, seatBotY, -0.05),
    new THREE.Vector3(0, seatBotY, -0.22),
    new THREE.Vector3(0, seatTopY + 0.16, -0.255),
    new THREE.Vector3(0, seatTopY + 0.32, -0.265),
  ]);
  darkGeos.push(new THREE.TubeGeometry(spineCurve, 16, 0.016, 10, false));

  // T-Armrests
  for (const side of [-1, 1]) {
    const ax = side * 0.275;
    const armTopY = seatTopY + 0.21;
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.16, seatBotY + 0.01, 0),
      new THREE.Vector3(ax, seatBotY + 0.03, 0),
      new THREE.Vector3(ax, armTopY - 0.015, 0.01),
    ]);
    metalGeos.push(new THREE.TubeGeometry(armCurve, 12, 0.012, 10, false));
    darkGeos.push(
      makeTransformed(
        makeRoundedSeatGeo(0.052, 0.23, 0.024, 0.016),
        ax,
        armTopY,
        0.02
      )
    );
  }

  return [
    {
      geometry: mergeGroup(fabricGeos),
      material: new THREE.MeshStandardMaterial({
        color: '#2F343B',
        roughness: 0.84,
        metalness: 0.04,
      }),
    },
    {
      geometry: mergeGroup(metalGeos),
      material: new THREE.MeshStandardMaterial({
        color: '#B8BEC6',
        roughness: 0.28,
        metalness: 0.88,
      }),
    },
    {
      geometry: mergeGroup(darkGeos),
      material: new THREE.MeshStandardMaterial({
        color: '#191C20',
        roughness: 0.54,
        metalness: 0.22,
      }),
    },
  ];
}

function buildExecutiveOfficeChair(): ChairMeshPart[] {
  const spec = CHAIR_SPECS['executive-office-chair'];
  const seatTopY = spec.seatHeightM;
  const seatThick = 0.075;
  const seatBotY = seatTopY - seatThick;

  const { metalGeos, darkGeos } = buildFiveStarCasterBase(0.32, seatBotY);
  const leatherGeos: THREE.BufferGeometry[] = [];

  // Plush wide leather seat
  leatherGeos.push(
    makeTransformed(makeRoundedSeatGeo(0.52, 0.50, seatThick, 0.055), 0, seatTopY, 0.02)
  );

  // High-back ribbed executive backrest + headrest pillow
  const backH = 0.68;
  const backCenterY = seatTopY + 0.03 + backH * 0.5;
  leatherGeos.push(
    makeTransformed(
      makeCurvedBackrestGeo(0.49, backH, 0.058, 0.052),
      0,
      backCenterY,
      -0.235,
      -0.09,
      0,
      0
    )
  );
  // Subtle lumbar & headrest bolsters
  leatherGeos.push(
    makeTransformed(
      makeRoundedSeatGeo(0.40, 0.14, 0.05, 0.04),
      0,
      seatTopY + backH - 0.04,
      -0.23,
      Math.PI / 2 - 0.09,
      0,
      0
    )
  );

  // Swept aluminum loop armrests
  for (const side of [-1, 1]) {
    const ax = side * 0.285;
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.23, seatTopY - 0.02, -0.18),
      new THREE.Vector3(ax, seatTopY + 0.19, -0.10),
      new THREE.Vector3(ax, seatTopY + 0.20, 0.13),
      new THREE.Vector3(side * 0.24, seatTopY - 0.02, 0.12),
    ]);
    metalGeos.push(new THREE.TubeGeometry(armCurve, 20, 0.015, 10, false));
    leatherGeos.push(
      makeTransformed(
        makeRoundedSeatGeo(0.056, 0.21, 0.022, 0.018),
        ax,
        seatTopY + 0.215,
        0.015
      )
    );
  }

  return [
    {
      geometry: mergeGroup(leatherGeos),
      material: new THREE.MeshStandardMaterial({
        color: '#22201E',
        roughness: 0.48,
        metalness: 0.05,
      }),
    },
    {
      geometry: mergeGroup(metalGeos),
      material: new THREE.MeshStandardMaterial({
        color: '#D5DAE0',
        roughness: 0.18,
        metalness: 0.94,
      }),
    },
    {
      geometry: mergeGroup(darkGeos),
      material: new THREE.MeshStandardMaterial({
        color: '#17191D',
        roughness: 0.56,
        metalness: 0.24,
      }),
    },
  ];
}

function buildMinimalistVisitorChair(): ChairMeshPart[] {
  const spec = CHAIR_SPECS['minimalist-visitor-chair'];
  const seatTopY = spec.seatHeightM;
  const seatThick = 0.048;
  const seatBotY = seatTopY - seatThick;

  const frameGeos: THREE.BufferGeometry[] = [];
  const fabricGeos: THREE.BufferGeometry[] = [];

  // Continuous tubular sled-base frame grounded at y = 0.011 (tube radius 0.011)
  const r = 0.011;
  const xW = 0.235;
  const zF = 0.22;
  const zB = -0.23;

  const b = 0.032;
  const sledPath = new THREE.CurvePath<THREE.Vector3>();
  sledPath.add(new THREE.LineCurve3(new THREE.Vector3(-xW, seatBotY, zF * 0.72), new THREE.Vector3(-xW, seatBotY, zF - b)));
  sledPath.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-xW, seatBotY, zF - b), new THREE.Vector3(-xW, seatBotY, zF), new THREE.Vector3(-xW, seatBotY - b, zF)));
  sledPath.add(new THREE.LineCurve3(new THREE.Vector3(-xW, seatBotY - b, zF), new THREE.Vector3(-xW, r + b, zF)));
  sledPath.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-xW, r + b, zF), new THREE.Vector3(-xW, r, zF), new THREE.Vector3(-xW, r, zF - b)));
  sledPath.add(new THREE.LineCurve3(new THREE.Vector3(-xW, r, zF - b), new THREE.Vector3(-xW, r, zB + b)));
  sledPath.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-xW, r, zB + b), new THREE.Vector3(-xW, r, zB), new THREE.Vector3(-xW + b, r, zB)));
  sledPath.add(new THREE.LineCurve3(new THREE.Vector3(-xW + b, r, zB), new THREE.Vector3(xW - b, r, zB)));
  sledPath.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(xW - b, r, zB), new THREE.Vector3(xW, r, zB), new THREE.Vector3(xW, r, zB + b)));
  sledPath.add(new THREE.LineCurve3(new THREE.Vector3(xW, r, zB + b), new THREE.Vector3(xW, r, zF - b)));
  sledPath.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(xW, r, zF - b), new THREE.Vector3(xW, r, zF), new THREE.Vector3(xW, r + b, zF)));
  sledPath.add(new THREE.LineCurve3(new THREE.Vector3(xW, r + b, zF), new THREE.Vector3(xW, seatBotY - b, zF)));
  sledPath.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(xW, seatBotY - b, zF), new THREE.Vector3(xW, seatBotY, zF), new THREE.Vector3(xW, seatBotY, zF - b)));
  sledPath.add(new THREE.LineCurve3(new THREE.Vector3(xW, seatBotY, zF - b), new THREE.Vector3(xW, seatBotY, zF * 0.72)));
  frameGeos.push(new THREE.TubeGeometry(sledPath, 64, r, 10, false));

  // Cross-ties under seat + upright back frame posts
  frameGeos.push(
    makeTransformed(
      new THREE.CylinderGeometry(0.01, 0.01, xW * 2, 10),
      0,
      seatBotY - 0.005,
      -0.06,
      0,
      0,
      Math.PI / 2
    )
  );
  for (const side of [-1, 1]) {
    const postCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * xW, seatBotY, zF * 0.8),
      new THREE.Vector3(side * xW, seatBotY, -0.18),
      new THREE.Vector3(side * xW * 0.92, seatTopY + 0.31, -0.22),
    ]);
    frameGeos.push(new THREE.TubeGeometry(postCurve, 18, r, 10, false));
  }

  // Sculpted seat & floating backrest shell
  fabricGeos.push(
    makeTransformed(makeRoundedSeatGeo(0.45, 0.43, seatThick, 0.045), 0, seatTopY, 0.01)
  );
  fabricGeos.push(
    makeTransformed(
      makeCurvedBackrestGeo(0.44, 0.28, 0.036, 0.042),
      0,
      seatTopY + 0.22,
      -0.21,
      -0.1,
      0,
      0
    )
  );

  return [
    {
      geometry: mergeGroup(fabricGeos),
      material: new THREE.MeshStandardMaterial({
        color: '#5B6168',
        roughness: 0.86,
        metalness: 0.02,
      }),
    },
    {
      geometry: mergeGroup(frameGeos),
      material: new THREE.MeshStandardMaterial({
        color: '#202327',
        roughness: 0.34,
        metalness: 0.82,
      }),
    },
  ];
}

function buildDiningChair(): ChairMeshPart[] {
  const spec = CHAIR_SPECS['dining-chair'];
  const seatTopY = spec.seatHeightM;
  const seatThick = 0.052;
  const seatBotY = seatTopY - seatThick;

  const legGeos: THREE.BufferGeometry[] = [];
  const fabricGeos: THREE.BufferGeometry[] = [];

  // Four angled architectural tapered legs grounded cleanly at y = 0
  const corners = [
    { x: -0.19, z: 0.19, tx: -0.17, tz: 0.16 },
    { x: 0.19, z: 0.19, tx: 0.17, tz: 0.16 },
    { x: -0.20, z: -0.21, tx: -0.17, tz: -0.17 },
    { x: 0.20, z: -0.21, tx: 0.17, tz: -0.17 },
  ];
  for (const c of corners) {
    const legCurve = new THREE.LineCurve3(
      new THREE.Vector3(c.x, 0.008, c.z),
      new THREE.Vector3(c.tx, seatBotY + 0.01, c.tz)
    );
    legGeos.push(new THREE.TubeGeometry(legCurve, 4, 0.015, 10, false));
  }
  // Under-seat cross rails
  legGeos.push(
    makeTransformed(
      new THREE.BoxGeometry(0.36, 0.024, 0.34),
      0,
      seatBotY - 0.006,
      -0.01
    )
  );

  // Upholstered seat & curved wraparound half-backrest
  fabricGeos.push(
    makeTransformed(makeRoundedSeatGeo(0.45, 0.44, seatThick, 0.06), 0, seatTopY, 0.01)
  );
  fabricGeos.push(
    makeTransformed(
      makeCurvedBackrestGeo(0.46, 0.29, 0.044, 0.085),
      0,
      seatTopY + 0.24,
      -0.21,
      -0.08,
      0,
      0
    )
  );
  // Rear back support posts
  for (const side of [-1, 1]) {
    legGeos.push(
      makeTransformed(
        new THREE.CylinderGeometry(0.012, 0.014, 0.24, 10),
        side * 0.15,
        seatTopY + 0.08,
        -0.19,
        -0.1,
        0,
        0
      )
    );
  }

  return [
    {
      geometry: mergeGroup(fabricGeos),
      material: new THREE.MeshStandardMaterial({
        color: '#8D8478',
        roughness: 0.88,
        metalness: 0.02,
      }),
    },
    {
      geometry: mergeGroup(legGeos),
      material: new THREE.MeshStandardMaterial({
        color: '#252321',
        roughness: 0.44,
        metalness: 0.72,
      }),
    },
  ];
}

function buildBarStool(): ChairMeshPart[] {
  const spec = CHAIR_SPECS['bar-stool'];
  const seatTopY = spec.seatHeightM;
  const seatThick = 0.046;
  const seatBotY = seatTopY - seatThick;

  const metalGeos: THREE.BufferGeometry[] = [];
  const seatGeos: THREE.BufferGeometry[] = [];

  // Four splayed tapered steel legs grounded at y = 0
  const footR = 0.215;
  const topR = 0.14;
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const pBot = new THREE.Vector3(Math.sin(ang) * footR, 0.008, Math.cos(ang) * footR);
    const pTop = new THREE.Vector3(Math.sin(ang) * topR, seatBotY + 0.01, Math.cos(ang) * topR);
    metalGeos.push(new THREE.TubeGeometry(new THREE.LineCurve3(pBot, pTop), 4, 0.012, 10, false));
  }

  // Circular steel footrest ring at y = 0.30 m
  metalGeos.push(
    makeTransformed(
      new THREE.TorusGeometry(0.185, 0.01, 10, 28),
      0,
      0.30,
      0,
      Math.PI / 2,
      0,
      0
    )
  );
  // Under-seat spider ring
  metalGeos.push(
    makeTransformed(new THREE.CylinderGeometry(0.15, 0.15, 0.018, 20), 0, seatBotY, 0)
  );

  // Molded contoured saddle seat & low architectural back lip
  seatGeos.push(
    makeTransformed(makeRoundedSeatGeo(0.39, 0.37, seatThick, 0.06), 0, seatTopY, 0.01)
  );
  seatGeos.push(
    makeTransformed(
      makeCurvedBackrestGeo(0.38, 0.20, 0.036, 0.065),
      0,
      seatTopY + 0.12,
      -0.17,
      -0.1,
      0,
      0
    )
  );

  return [
    {
      geometry: mergeGroup(seatGeos),
      material: new THREE.MeshStandardMaterial({
        color: '#2B2F36',
        roughness: 0.62,
        metalness: 0.04,
      }),
    },
    {
      geometry: mergeGroup(metalGeos),
      material: new THREE.MeshStandardMaterial({
        color: '#1C1F24',
        roughness: 0.36,
        metalness: 0.85,
      }),
    },
  ];
}

function buildModernCounterStool(): ChairMeshPart[] {
  const spec = CHAIR_SPECS['modern-counter-stool'];
  const seatTopY = spec.seatHeightM;
  const seatThick = 0.046;
  const seatBotY = seatTopY - seatThick;

  const frameGeos: THREE.BufferGeometry[] = [];
  const seatGeos: THREE.BufferGeometry[] = [];

  const r = 0.011;
  const xW = 0.195;
  const zF = 0.19;
  const zB = -0.20;

  // Cantilevered sled frame
  const b = 0.032;
  const sledPath = new THREE.CurvePath<THREE.Vector3>();
  sledPath.add(new THREE.LineCurve3(new THREE.Vector3(-xW, seatBotY, 0.14), new THREE.Vector3(-xW, seatBotY, zB + b)));
  sledPath.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-xW, seatBotY, zB + b), new THREE.Vector3(-xW, seatBotY, zB), new THREE.Vector3(-xW, seatBotY - b, zB)));
  sledPath.add(new THREE.LineCurve3(new THREE.Vector3(-xW, seatBotY - b, zB), new THREE.Vector3(-xW, r + b, zB)));
  sledPath.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-xW, r + b, zB), new THREE.Vector3(-xW, r, zB), new THREE.Vector3(-xW, r, zB + b)));
  sledPath.add(new THREE.LineCurve3(new THREE.Vector3(-xW, r, zB + b), new THREE.Vector3(-xW, r, zF - b)));
  sledPath.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-xW, r, zF - b), new THREE.Vector3(-xW, r, zF), new THREE.Vector3(-xW + b, r, zF)));
  sledPath.add(new THREE.LineCurve3(new THREE.Vector3(-xW + b, r, zF), new THREE.Vector3(xW - b, r, zF)));
  sledPath.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(xW - b, r, zF), new THREE.Vector3(xW, r, zF), new THREE.Vector3(xW, r, zF - b)));
  sledPath.add(new THREE.LineCurve3(new THREE.Vector3(xW, r, zF - b), new THREE.Vector3(xW, r, zB + b)));
  sledPath.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(xW, r, zB + b), new THREE.Vector3(xW, r, zB), new THREE.Vector3(xW, r + b, zB)));
  sledPath.add(new THREE.LineCurve3(new THREE.Vector3(xW, r + b, zB), new THREE.Vector3(xW, seatBotY - b, zB)));
  sledPath.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(xW, seatBotY - b, zB), new THREE.Vector3(xW, seatBotY, zB), new THREE.Vector3(xW, seatBotY, zB + b)));
  sledPath.add(new THREE.LineCurve3(new THREE.Vector3(xW, seatBotY, zB + b), new THREE.Vector3(xW, seatBotY, 0.14)));
  frameGeos.push(new THREE.TubeGeometry(sledPath, 64, r, 10, false));

  // Front footrest bar at y = 0.24 m
  frameGeos.push(
    makeTransformed(
      new THREE.CylinderGeometry(0.01, 0.01, xW * 2, 10),
      0,
      0.24,
      zF - 0.01,
      0,
      0,
      Math.PI / 2
    )
  );
  // Side footrest braces
  for (const side of [-1, 1]) {
    frameGeos.push(
      makeTransformed(
        new THREE.CylinderGeometry(0.009, 0.009, 0.36, 10),
        side * xW,
        0.24,
        -0.01,
        Math.PI / 2,
        0,
        0
      )
    );
  }

  // Contoured shell seat + supportive mid-low back
  seatGeos.push(
    makeTransformed(makeRoundedSeatGeo(0.42, 0.40, seatThick, 0.055), 0, seatTopY, 0.01)
  );
  seatGeos.push(
    makeTransformed(
      makeCurvedBackrestGeo(0.41, 0.25, 0.036, 0.06),
      0,
      seatTopY + 0.15,
      -0.18,
      -0.12,
      0,
      0
    )
  );

  return [
    {
      geometry: mergeGroup(seatGeos),
      material: new THREE.MeshStandardMaterial({
        color: '#6A5B4E',
        roughness: 0.72,
        metalness: 0.04,
      }),
    },
    {
      geometry: mergeGroup(frameGeos),
      material: new THREE.MeshStandardMaterial({
        color: '#22262B',
        roughness: 0.34,
        metalness: 0.86,
      }),
    },
  ];
}

export function getChairMeshParts(chairType: ChairTypeId): ChairMeshPart[] {
  const cached = chairAssetCache.get(chairType);
  if (cached) return cached;

  let parts: ChairMeshPart[];
  switch (chairType) {
    case 'executive-office-chair':
      parts = buildExecutiveOfficeChair();
      break;
    case 'minimalist-visitor-chair':
      parts = buildMinimalistVisitorChair();
      break;
    case 'bar-stool':
      parts = buildBarStool();
      break;
    case 'dining-chair':
      parts = buildDiningChair();
      break;
    case 'modern-counter-stool':
      parts = buildModernCounterStool();
      break;
    case 'modern-office-chair':
    default:
      parts = buildModernOfficeChair();
      break;
  }

  // Normalize vertical floor grounding so every chair rests cleanly on y = 0
  let minY = Infinity;
  for (const part of parts) {
    part.geometry.computeBoundingBox();
    if (part.geometry.boundingBox) {
      minY = Math.min(minY, part.geometry.boundingBox.min.y);
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-4) {
    for (const part of parts) {
      part.geometry.translate(0, -minY, 0);
      part.geometry.computeBoundingBox();
      part.geometry.computeBoundingSphere();
    }
  }

  chairAssetCache.set(chairType, parts);
  return parts;
}
