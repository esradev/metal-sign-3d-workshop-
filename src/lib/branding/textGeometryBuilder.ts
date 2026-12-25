import * as THREE from 'three';
import { applyWorldBoxUVsAndTangents } from '@/src/lib/geometry/geometryUtils';
import { LoadedBrandingFont } from '@/src/lib/branding/fontRegistry';
import {
  BrandingExecutionStyle,
  BrandingTextAlign,
} from '@/src/types/branding';

export interface BuiltTextGeometryResult {
  frontGeometry: THREE.BufferGeometry;
  haloGeometry?: THREE.BufferGeometry;
  sizeCm: {
    width: number;
    height: number;
  };
}

function buildLineShapes(
  font: LoadedBrandingFont,
  lineText: string,
  fontSizeM: number,
  letterSpacing: number,
  cursorX: number,
  baselineY: number
): THREE.Shape[] {
  const otFont = font.opentypeFont;
  const unitsPerEm = otFont.unitsPerEm || 1000;
  const scale = fontSizeM / unitsPerEm;
  const extraSpaceM = letterSpacing * fontSizeM;
  const glyphs = otFont.stringToGlyphs(lineText);

  const allShapes: THREE.Shape[] = [];
  let penX = cursorX;

  for (let i = 0; i < glyphs.length; i++) {
    const glyph = glyphs[i];
    if (i > 0) {
      const kern = otFont.getKerningValue(glyphs[i - 1], glyph);
      penX += kern * scale;
    }

    const path = glyph.getPath(0, 0, fontSizeM);
    if (path.commands.length > 0) {
      const shapePath = new THREE.ShapePath();
      for (const cmd of path.commands) {
        // opentype glyph.getPath(0, 0, size) outputs Y-down coordinates above baseline (negative Y).
        // Flip Y and apply synthetic italic slant if needed for 3D Y-up space.
        const mapPt = (rawX: number, rawY: number) => {
          const yUp = -rawY;
          const slant = font.syntheticItalic ? yUp * 0.21 : 0;
          return {
            x: penX + rawX + slant,
            y: baselineY + yUp,
          };
        };

        if (cmd.type === 'M') {
          const p = mapPt(cmd.x, cmd.y);
          shapePath.moveTo(p.x, p.y);
        } else if (cmd.type === 'L') {
          const p = mapPt(cmd.x, cmd.y);
          shapePath.lineTo(p.x, p.y);
        } else if (cmd.type === 'Q') {
          const c = mapPt(cmd.x1, cmd.y1);
          const p = mapPt(cmd.x, cmd.y);
          shapePath.quadraticCurveTo(c.x, c.y, p.x, p.y);
        } else if (cmd.type === 'C') {
          const c1 = mapPt(cmd.x1, cmd.y1);
          const c2 = mapPt(cmd.x2, cmd.y2);
          const p = mapPt(cmd.x, cmd.y);
          shapePath.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p.x, p.y);
        } else if (cmd.type === 'Z') {
          shapePath.currentPath?.closePath();
        }
      }

      const glyphShapes = shapePath.toShapes();
      for (const s of glyphShapes) {
        allShapes.push(s);
      }
    }

    const advance = (glyph.advanceWidth ?? unitsPerEm * 0.5) * scale;
    penX += advance + (i < glyphs.length - 1 ? extraSpaceM : 0);
  }

  return allShapes;
}

function measureLineWidthM(
  font: LoadedBrandingFont,
  lineText: string,
  fontSizeM: number,
  letterSpacing: number
): number {
  const otFont = font.opentypeFont;
  const unitsPerEm = otFont.unitsPerEm || 1000;
  const scale = fontSizeM / unitsPerEm;
  const extraSpaceM = letterSpacing * fontSizeM;
  const glyphs = otFont.stringToGlyphs(lineText);

  let width = 0;
  for (let i = 0; i < glyphs.length; i++) {
    if (i > 0) {
      width += otFont.getKerningValue(glyphs[i - 1], glyphs[i]) * scale;
    }
    width += (glyphs[i].advanceWidth ?? unitsPerEm * 0.5) * scale;
    if (i < glyphs.length - 1) {
      width += extraSpaceM;
    }
  }
  return Math.max(0.01, width);
}

function centerGeometryXY(geo: THREE.BufferGeometry): {
  widthM: number;
  heightM: number;
} {
  geo.computeBoundingBox();
  const box = geo.boundingBox;
  if (!box || box.isEmpty()) {
    return { widthM: 0.1, heightM: 0.05 };
  }
  const cx = (box.min.x + box.max.x) * 0.5;
  const cy = (box.min.y + box.max.y) * 0.5;
  geo.translate(-cx, -cy, 0);
  geo.computeBoundingBox();
  const size = new THREE.Vector3();
  geo.boundingBox!.getSize(size);
  return {
    widthM: Math.max(0.02, size.x),
    heightM: Math.max(0.015, size.y),
  };
}

export function buildTextBrandingGeometry(params: {
  text: string;
  font: LoadedBrandingFont;
  fontSizeCm: number;
  letterSpacing: number;
  lineHeight: number;
  textAlign: BrandingTextAlign;
  style: BrandingExecutionStyle;
  extrusionDepthMm: number;
  bevelMm: number;
  haloSpread?: number;
}): BuiltTextGeometryResult {
  const {
    text,
    font,
    fontSizeCm,
    letterSpacing,
    lineHeight,
    textAlign,
    style,
    extrusionDepthMm,
    bevelMm,
    haloSpread = 1.0,
  } = params;

  const cleanText = text.trim().length > 0 ? text : 'LOGO';
  const lines = cleanText.split(/\r?\n/).slice(0, 6);
  const fontSizeM = THREE.MathUtils.clamp(fontSizeCm / 100, 0.02, 0.45);
  const lineStepM = fontSizeM * THREE.MathUtils.clamp(lineHeight, 0.85, 2.0);

  const lineWidths = lines.map((ln) =>
    measureLineWidthM(font, ln, fontSizeM, letterSpacing)
  );
  const maxWidth = Math.max(...lineWidths, 0.04);

  const shapes: THREE.Shape[] = [];
  for (let i = 0; i < lines.length; i++) {
    const lw = lineWidths[i];
    let startX = -lw * 0.5;
    if (textAlign === 'left') {
      startX = -maxWidth * 0.5;
    } else if (textAlign === 'right') {
      startX = maxWidth * 0.5 - lw;
    }
    const baselineY = -i * lineStepM;
    const lineShapes = buildLineShapes(
      font,
      lines[i],
      fontSizeM,
      letterSpacing,
      startX,
      baselineY
    );
    shapes.push(...lineShapes);
  }

  if (shapes.length === 0) {
    const fallback = new THREE.BoxGeometry(0.16, 0.04, 0.004);
    return {
      frontGeometry: applyWorldBoxUVsAndTangents(fallback),
      sizeCm: { width: 16, height: 4 },
    };
  }

  // Flat-vinyl / Engraved / Stencil vs Raised / Metallic / Backlit
  if (style === 'flat-vinyl') {
    const flatGeo = new THREE.ShapeGeometry(shapes, 10);
    const { widthM, heightM } = centerGeometryXY(flatGeo);
    flatGeo.translate(0, 0, 0.0012);
    const mapped = applyWorldBoxUVsAndTangents(flatGeo);
    return {
      frontGeometry: mapped,
      sizeCm: {
        width: Math.round(widthM * 1000) / 10,
        height: Math.round(heightM * 1000) / 10,
      },
    };
  }

  if (style === 'engraved') {
    const engravedGeo = new THREE.ExtrudeGeometry(shapes, {
      depth: 0.0018,
      bevelEnabled: true,
      bevelThickness: 0.0007,
      bevelSize: 0.0005,
      bevelSegments: 2,
      curveSegments: 8,
    });
    const { widthM, heightM } = centerGeometryXY(engravedGeo);
    engravedGeo.translate(0, 0, -0.0005);
    const mapped = applyWorldBoxUVsAndTangents(engravedGeo);
    return {
      frontGeometry: mapped,
      sizeCm: {
        width: Math.round(widthM * 1000) / 10,
        height: Math.round(heightM * 1000) / 10,
      },
    };
  }

  if (style === 'stencil') {
    const stencilGeo = new THREE.ShapeGeometry(shapes, 10);
    const { widthM, heightM } = centerGeometryXY(stencilGeo);
    stencilGeo.translate(0, 0, 0.001);
    const mappedFront = applyWorldBoxUVsAndTangents(stencilGeo);

    // Subtle precision laser-cut backing lip outline border
    const padX = Math.max(0.015, fontSizeM * 0.32);
    const padY = Math.max(0.012, fontSizeM * 0.25);
    const outerW = widthM + padX * 2;
    const outerH = heightM + padY * 2;
    const borderT = 0.0022;
    const borderShape = new THREE.Shape();
    borderShape.moveTo(-outerW / 2, -outerH / 2);
    borderShape.lineTo(outerW / 2, -outerH / 2);
    borderShape.lineTo(outerW / 2, outerH / 2);
    borderShape.lineTo(-outerW / 2, outerH / 2);
    borderShape.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-outerW / 2 + borderT, -outerH / 2 + borderT);
    hole.lineTo(outerW / 2 - borderT, -outerH / 2 + borderT);
    hole.lineTo(outerW / 2 - borderT, outerH / 2 - borderT);
    hole.lineTo(-outerW / 2 + borderT, outerH / 2 - borderT);
    hole.closePath();
    borderShape.holes.push(hole);

    const frameGeo = new THREE.ShapeGeometry(borderShape, 2);
    frameGeo.translate(0, 0, 0.0014);
    const mappedFrame = applyWorldBoxUVsAndTangents(frameGeo);

    return {
      frontGeometry: mappedFront,
      haloGeometry: mappedFrame,
      sizeCm: {
        width: Math.round(widthM * 1000) / 10,
        height: Math.round(heightM * 1000) / 10,
      },
    };
  }

  // Raised 3D, Metallic 3D, and Backlit extruded solid letters
  const depthM = THREE.MathUtils.clamp(extrusionDepthMm / 1000, 0.003, 0.045);
  const bevelM = THREE.MathUtils.clamp(
    bevelMm / 1000,
    0,
    Math.min(depthM * 0.35, 0.004)
  );
  const isBacklit = style === 'backlit';
  const standoffM = isBacklit ? 0.0045 : 0.0005;

  const frontRaw = new THREE.ExtrudeGeometry(shapes, {
    depth: depthM,
    bevelEnabled: bevelM > 0.0002,
    bevelThickness: bevelM,
    bevelSize: bevelM * 0.85,
    bevelSegments: 2,
    curveSegments: 8,
  });

  // Shift front geometry cleanly to (0,0) XY center while preserving identical XY center for halo
  frontRaw.computeBoundingBox();
  const rawBox = frontRaw.boundingBox!;
  const cx = (rawBox.min.x + rawBox.max.x) * 0.5;
  const cy = (rawBox.min.y + rawBox.max.y) * 0.5;
  const size = new THREE.Vector3();
  rawBox.getSize(size);

  frontRaw.translate(-cx, -cy, standoffM);
  const frontGeometry = applyWorldBoxUVsAndTangents(frontRaw);

  let haloGeometry: THREE.BufferGeometry | undefined;
  if (isBacklit) {
    const spreadM = THREE.MathUtils.clamp(0.0028 * haloSpread, 0.0012, 0.008);
    const haloRaw = new THREE.ExtrudeGeometry(shapes, {
      depth: 0.0032,
      bevelEnabled: true,
      bevelThickness: 0.0016,
      bevelSize: spreadM,
      bevelSegments: 2,
      curveSegments: 8,
    });
    haloRaw.translate(-cx, -cy, 0.0008);
    haloGeometry = applyWorldBoxUVsAndTangents(haloRaw);
  }

  return {
    frontGeometry,
    haloGeometry,
    sizeCm: {
      width: Math.round(Math.max(0.02, size.x) * 1000) / 10,
      height: Math.round(Math.max(0.015, size.y) * 1000) / 10,
    },
  };
}
