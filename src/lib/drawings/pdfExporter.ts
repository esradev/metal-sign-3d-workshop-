import { jsPDF } from 'jspdf';
import {
  buildSingleComponentViews,
  computeMainSheetLayout,
  generateTechnicalDrawingBundle,
  MainDrawingBundle,
  SheetViewPlacement,
} from './drawingEngine';
import {
  formatDrawingDimensionMm,
  getOrientedPaperDimensionsMm,
} from './drawingUnits';
import {
  generateBillOfMaterials,
  generateManufacturingDocumentation,
} from './manufacturingDocs';
import { FurnitureConfig } from '@/src/types/furniture';
import {
  CadDimensionEntity,
  DrawingTitleBlockConfig,
  DrawingUnit,
  ProjectedDrawingView,
  TechnicalDrawingSettings,
} from '@/src/types/technicalDrawing';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (clean.length === 6) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return [17, 19, 21];
}

function drawArrowhead(
  doc: jsPDF,
  tipX: number,
  tipY: number,
  dirX: number,
  dirY: number,
  sizeMm = 2.2
) {
  const len = Math.hypot(dirX, dirY) || 1;
  const ux = dirX / len;
  const uy = dirY / len;
  const px = -uy;
  const py = ux;

  const baseX = tipX - ux * sizeMm;
  const baseY = tipY - uy * sizeMm;
  const halfW = sizeMm * 0.3;

  doc.triangle(
    tipX,
    tipY,
    baseX + px * halfW,
    baseY + py * halfW,
    baseX - px * halfW,
    baseY - py * halfW,
    'F'
  );
}

function renderProjectedViewToPdf(
  doc: jsPDF,
  placement: SheetViewPlacement,
  unit: DrawingUnit,
  showDimensions: boolean
) {
  const { view, sheetOriginXMm, sheetOriginYMm, scale, boxMm } = placement;

  const toSheetX = (mx: number) => sheetOriginXMm + mx * scale;
  const toSheetY = (my: number) => sheetOriginYMm - my * scale;

  // View label above/below box
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 41, 59);
  doc.text(view.title, boxMm.x + 2, boxMm.y + 4);

  // 1. Entities (fills -> hidden -> outlines -> centerlines -> text)
  for (const e of view.entities) {
    if (e.type === 'POLYLINE') {
      if (e.points.length < 2) continue;
      if (e.fillHex) {
        const [r, g, b] = hexToRgb(e.fillHex);
        doc.setFillColor(r, g, b);
      }
      if (e.strokeWidthMm && e.strokeWidthMm > 0) {
        const [sr, sg, sb] = hexToRgb(e.strokeHex ?? '#111315');
        doc.setDrawColor(sr, sg, sb);
        doc.setLineWidth(e.strokeWidthMm);
      } else if (e.fillHex) {
        const [r, g, b] = hexToRgb(e.fillHex);
        doc.setDrawColor(r, g, b);
        doc.setLineWidth(0.05);
      }
      if (e.points.length === 3 && e.closed && e.fillHex) {
        doc.triangle(
          toSheetX(e.points[0].x),
          toSheetY(e.points[0].y),
          toSheetX(e.points[1].x),
          toSheetY(e.points[1].y),
          toSheetX(e.points[2].x),
          toSheetY(e.points[2].y),
          e.strokeWidthMm && e.strokeWidthMm > 0 ? 'FD' : 'F'
        );
      } else {
        const segs: number[][] = [];
        for (let i = 1; i < e.points.length; i++) {
          segs.push([
            toSheetX(e.points[i].x) - toSheetX(e.points[i - 1].x),
            toSheetY(e.points[i].y) - toSheetY(e.points[i - 1].y),
          ]);
        }
        doc.lines(
          segs,
          toSheetX(e.points[0].x),
          toSheetY(e.points[0].y),
          [1, 1],
          e.fillHex ? (e.strokeWidthMm && e.strokeWidthMm > 0 ? 'FD' : 'F') : 'S',
          e.closed
        );
      }
    }
  }

  for (const e of view.entities) {
    if (e.type === 'LINE') {
      const [r, g, b] = hexToRgb(e.colorHex ?? '#111315');
      doc.setDrawColor(r, g, b);
      doc.setLineWidth(e.strokeWidthMm ?? 0.32);
      if (e.dashed) {
        doc.setLineDashPattern(
          e.layer === 'CENTERLINE' ? [3, 1.2, 0.8, 1.2] : [1.8, 1.2],
          0
        );
      } else {
        doc.setLineDashPattern([], 0);
      }
      doc.line(toSheetX(e.x1), toSheetY(e.y1), toSheetX(e.x2), toSheetY(e.y2));
      doc.setLineDashPattern([], 0);
    } else if (e.type === 'CIRCLE') {
      const [r, g, b] = hexToRgb(e.colorHex ?? '#111315');
      doc.setDrawColor(r, g, b);
      doc.setLineWidth(e.strokeWidthMm ?? 0.3);
      doc.circle(toSheetX(e.cx), toSheetY(e.cy), e.r * scale, 'S');
    } else if (e.type === 'TEXT') {
      const [r, g, b] = hexToRgb(e.colorHex ?? '#111315');
      doc.setTextColor(r, g, b);
      doc.setFont('helvetica', e.bold ? 'bold' : 'normal');
      doc.setFontSize(Math.max(5.5, e.fontSizeMm * 2.2));
      doc.text(e.text, toSheetX(e.x), toSheetY(e.y), { align: e.align });
    }
  }

  // 2. Dimensions
  if (showDimensions) {
    for (const dim of view.dimensions) {
      renderDimensionToPdf(doc, dim, toSheetX, toSheetY, scale, unit);
    }
  }

  // 3. Callouts (Exploded View)
  for (const c of view.callouts) {
    const ax = toSheetX(c.anchorMm.x);
    const ay = toSheetY(c.anchorMm.y);
    const bx = toSheetX(c.bubbleMm.x);
    const by = toSheetY(c.bubbleMm.y);

    doc.setDrawColor(30, 41, 59);
    doc.setLineWidth(0.24);
    doc.line(ax, ay, bx, by);
    doc.setFillColor(30, 41, 59);
    doc.circle(ax, ay, 0.7, 'F');

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(17, 19, 21);
    doc.setLineWidth(0.35);
    doc.circle(bx, by, 3.1, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(17, 19, 21);
    doc.text(String(c.number), bx, by + 1, { align: 'center' });
  }
}

function renderDimensionToPdf(
  doc: jsPDF,
  dim: CadDimensionEntity,
  toSheetX: (mx: number) => number,
  toSheetY: (my: number) => number,
  scale: number,
  unit: DrawingUnit
) {
  const color: [number, number, number] = dim.isManual
    ? [180, 83, 9]
    : [29, 78, 216];
  doc.setDrawColor(color[0], color[1], color[2]);
  doc.setFillColor(color[0], color[1], color[2]);
  doc.setTextColor(color[0], color[1], color[2]);
  doc.setLineWidth(0.2);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);

  const labelText =
    dim.labelOverride ??
    (dim.kind === 'angular'
      ? `${dim.prefix ?? ''}${(dim.angleDeg ?? dim.valueMm).toFixed(1)}°`
      : `${dim.prefix ?? ''}${formatDrawingDimensionMm(dim.valueMm, unit)}${dim.suffix ?? ''}`);

  const sx1 = toSheetX(dim.x1);
  const sy1 = toSheetY(dim.y1);
  const sx2 = toSheetX(dim.x2);
  const sy2 = toSheetY(dim.y2);

  if (dim.kind === 'horizontal') {
    const dimY = sy1 - dim.offsetMm * scale;
    const extDir = dimY > sy1 ? 1 : -1;
    doc.line(sx1, sy1 + extDir * 1.2, sx1, dimY + extDir * 1.8);
    doc.line(sx2, sy2 + extDir * 1.2, sx2, dimY + extDir * 1.8);
    doc.line(sx1, dimY, sx2, dimY);
    const leftX = Math.min(sx1, sx2);
    const rightX = Math.max(sx1, sx2);
    drawArrowhead(doc, leftX, dimY, -1, 0, 1.8);
    drawArrowhead(doc, rightX, dimY, 1, 0, 1.8);
    doc.setFillColor(255, 255, 255);
    const txtW = doc.getTextWidth(labelText) + 2;
    const midX = (sx1 + sx2) * 0.5;
    doc.rect(midX - txtW / 2, dimY - 2.6, txtW, 3.2, 'F');
    doc.text(labelText, midX, dimY - 0.5, { align: 'center' });
  } else if (dim.kind === 'vertical') {
    const dimX = sx1 + dim.offsetMm * scale;
    const extDir = dimX > sx1 ? 1 : -1;
    doc.line(sx1 + extDir * 1.2, sy1, dimX + extDir * 1.8, sy1);
    doc.line(sx2 + extDir * 1.2, sy2, dimX + extDir * 1.8, sy2);
    doc.line(dimX, sy1, dimX, sy2);
    const topY = Math.min(sy1, sy2);
    const botY = Math.max(sy1, sy2);
    drawArrowhead(doc, dimX, topY, 0, -1, 1.8);
    drawArrowhead(doc, dimX, botY, 0, 1, 1.8);
    const midY = (sy1 + sy2) * 0.5;
    doc.text(labelText, dimX + (extDir > 0 ? 1.8 : -1.8), midY + 0.8, {
      align: extDir > 0 ? 'left' : 'right',
    });
  } else if (dim.kind === 'elevation') {
    doc.line(sx1, sy1, sx2, sy2);
    doc.triangle(sx2 - 3, sy2, sx2 - 4.4, sy2 - 1.8, sx2 - 1.6, sy2 - 1.8, 'S');
    doc.text(labelText, sx2 + 1.2, sy2 + 0.8, { align: 'left' });
  } else if (dim.kind === 'leader' || dim.kind === 'diameter') {
    doc.line(sx1, sy1, sx2, sy2);
    const tailDir = sx2 >= sx1 ? 1 : -1;
    doc.line(sx2, sy2, sx2 + tailDir * 6, sy2);
    drawArrowhead(doc, sx1, sy1, sx1 - sx2, sy1 - sy2, 1.8);
    doc.text(labelText, sx2 + tailDir * 7, sy2 + 0.8, {
      align: tailDir > 0 ? 'left' : 'right',
    });
  } else if (dim.kind === 'angular') {
    const vx = toSheetX(dim.vertex?.x ?? dim.x1);
    const vy = toSheetY(dim.vertex?.y ?? dim.y1);
    const rMm = Math.max(6, Math.min(22, (dim.arcRadiusMm ?? 140) * scale));
    doc.line(vx, vy, vx, vy - rMm - 3);
    doc.line(vx, vy, sx2, sy2);
    const ang = Math.atan2(sy2 - vy, sx2 - vx);
    const arcSegs = 12;
    const startA = -Math.PI / 2;
    for (let i = 0; i < arcSegs; i++) {
      const a0 = startA + ((ang - startA) * i) / arcSegs;
      const a1 = startA + ((ang - startA) * (i + 1)) / arcSegs;
      doc.line(
        vx + Math.cos(a0) * rMm,
        vy + Math.sin(a0) * rMm,
        vx + Math.cos(a1) * rMm,
        vy + Math.sin(a1) * rMm
      );
    }
    const midA = (startA + ang) * 0.5;
    doc.text(
      labelText,
      vx + Math.cos(midA) * (rMm + 3.2),
      vy + Math.sin(midA) * (rMm + 3.2),
      { align: 'center' }
    );
  } else {
    // Aligned dimension with perpendicular offset
    const dx = sx2 - sx1;
    const dy = sy2 - sy1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const offSheet = dim.offsetMm * scale;
    const ax1 = sx1 + nx * offSheet;
    const ay1 = sy1 + ny * offSheet;
    const ax2 = sx2 + nx * offSheet;
    const ay2 = sy2 + ny * offSheet;
    doc.line(sx1, sy1, ax1, ay1);
    doc.line(sx2, sy2, ax2, ay2);
    doc.line(ax1, ay1, ax2, ay2);
    drawArrowhead(doc, ax1, ay1, -dx, -dy, 1.8);
    drawArrowhead(doc, ax2, ay2, dx, dy, 1.8);
    doc.text(labelText, (ax1 + ax2) * 0.5, (ay1 + ay2) * 0.5 - 1.2, {
      align: 'center',
    });
  }
}

function renderSheetFrameAndTitleBlock(
  doc: jsPDF,
  paperW: number,
  paperH: number,
  marginMm: number,
  titleBlock: DrawingTitleBlockConfig,
  unit: DrawingUnit,
  scaleLabel: string,
  pageNumber: number,
  totalPages: number,
  sheetSubtitle?: string
) {
  // Outer border
  doc.setDrawColor(17, 19, 21);
  doc.setLineWidth(0.5);
  doc.rect(marginMm, marginMm, paperW - marginMm * 2, paperH - marginMm * 2);

  // Inner technical border
  doc.setLineWidth(0.2);
  doc.rect(
    marginMm + 1.5,
    marginMm + 1.5,
    paperW - marginMm * 2 - 3,
    paperH - marginMm * 2 - 3
  );

  // Title Block (bottom-right)
  const tbW = paperW <= 297 ? 122 : 148;
  const tbH = paperW <= 297 ? 32 : 36;
  const tbX = paperW - marginMm - 1.5 - tbW;
  const tbY = paperH - marginMm - 1.5 - tbH;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(17, 19, 21);
  doc.setLineWidth(0.35);
  doc.rect(tbX, tbY, tbW, tbH, 'FD');

  // Grid divisions inside title block
  const r1 = tbY + 9;
  const r2 = tbY + 20;
  const r3 = tbY + 27;
  doc.setLineWidth(0.2);
  doc.line(tbX, r1, tbX + tbW, r1);
  doc.line(tbX, r2, tbX + tbW, r2);
  doc.line(tbX, r3, tbX + tbW, r3);

  const c1 = tbX + tbW * 0.52;
  const c2 = tbX + tbW * 0.76;
  doc.line(c1, r2, c1, tbY + tbH);
  doc.line(c2, r2, c2, tbY + tbH);

  doc.setTextColor(17, 19, 21);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(titleBlock.companyName || 'Metal Sign Architectural Studio', tbX + 3, tbY + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.text(`PRODUCT: ${titleBlock.productName}`, tbX + 3, r1 + 4.2);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(
    sheetSubtitle ?? titleBlock.drawingTitle,
    tbX + 3,
    r1 + 8.5,
    { maxWidth: tbW - 6 }
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6);
  doc.text(`DWG NO: ${titleBlock.drawingNumber}`, tbX + 3, r2 + 4.5);
  doc.text(`REV: ${titleBlock.revision}`, c1 + 2.5, r2 + 4.5);
  doc.text(`DATE: ${titleBlock.dateIso}`, c2 + 2.5, r2 + 4.5);

  doc.text(`SCALE: ${scaleLabel}  |  UNITS: ${unit.toUpperCase()}`, tbX + 3, r3 + 4);
  doc.text(
    titleBlock.projectionStandard === 'third-angle' ? '3RD ANGLE' : '1ST ANGLE',
    c1 + 2.5,
    r3 + 4
  );
  doc.setFont('helvetica', 'bold');
  doc.text(`SHEET ${pageNumber} / ${totalPages}`, c2 + 2.5, r3 + 4);

  // Projection symbol icon near bottom-left of title block row
  const symX = marginMm + 12;
  const symY = tbY + tbH - 6;
  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.22);
  doc.circle(symX, symY, 2.2, 'S');
  doc.circle(symX, symY, 1.1, 'S');
  doc.line(symX + 4, symY - 2, symX + 9, symY - 1.1);
  doc.line(symX + 4, symY + 2, symX + 9, symY + 1.1);
  doc.line(symX + 4, symY - 2, symX + 4, symY + 2);
  doc.line(symX + 9, symY - 1.1, symX + 9, symY + 1.1);
}

/**
 * Generates a pure-vector multi-page engineering PDF document directly from the
 * intermediate CAD drawing model (no 3D canvas screenshots).
 */
export function generateTechnicalDrawingPdf(
  config: FurnitureConfig,
  settings: TechnicalDrawingSettings
): jsPDF {
  const bundle: MainDrawingBundle = generateTechnicalDrawingBundle(config, {
    showHiddenLines: settings.showHiddenLines,
    isometricWireframe: settings.isometricWireframe,
    explodeSpacing: settings.explodeSpacing,
    hiddenExplodedIds: settings.hiddenExplodedIds,
    manualAnnotations: settings.manualAnnotations,
  });

  const paper = getOrientedPaperDimensionsMm(
    settings.paperSize,
    settings.orientation
  );
  const layout = computeMainSheetLayout(bundle, settings);
  const unit = settings.unit;

  const doc = new jsPDF({
    orientation: settings.orientation,
    unit: 'mm',
    format: [paper.widthMm, paper.heightMm],
    compress: true,
  });

  // Compute included pages upfront for accurate "SHEET X / N"
  const compList = bundle.registry.components;
  const compsPerPage = settings.paperSize === 'A4' ? 2 : 4;
  const compPageCount = settings.pdfSections.includeComponentSheets
    ? Math.max(1, Math.ceil(compList.length / compsPerPage))
    : 0;
  const totalPages =
    (settings.pdfSections.includeMainSheet ? 1 : 0) +
    compPageCount +
    (settings.pdfSections.includeExplodedSheet ? 1 : 0) +
    (settings.pdfSections.includeBomAndDocs ? 1 : 0);

  let currentPage = 0;
  const nextPage = () => {
    currentPage += 1;
    if (currentPage > 1) {
      doc.addPage([paper.widthMm, paper.heightMm], settings.orientation);
    }
  };

  // PAGE 1: Orthographic Views + Isometric + Product Identification
  if (settings.pdfSections.includeMainSheet) {
    nextPage();
    renderSheetFrameAndTitleBlock(
      doc,
      paper.widthMm,
      paper.heightMm,
      layout.marginMm,
      settings.titleBlock,
      unit,
      layout.scaleLabel,
      currentPage,
      Math.max(1, totalPages),
      'ORTHOGRAPHIC & ISOMETRIC GENERAL ARRANGEMENT'
    );

    for (const p of layout.placements) {
      renderProjectedViewToPdf(doc, p, unit, settings.showDimensions);
    }

    // Overall Product Identification Summary Box (bottom-left)
    const noteX = layout.marginMm + 4;
    const noteY = paper.heightMm - layout.marginMm - 32;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(17, 19, 21);
    doc.text(
      `OVERALL NOMINAL: ${formatDrawingDimensionMm(bundle.registry.overallDimensionsMm.widthMm, unit)} × ${formatDrawingDimensionMm(bundle.registry.overallDimensionsMm.heightMm, unit)} × ${formatDrawingDimensionMm(bundle.registry.overallDimensionsMm.depthMm, unit)} ${unit.toUpperCase()}`,
      noteX,
      noteY
    );
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.2);
    doc.setTextColor(71, 85, 105);
    doc.text(settings.titleBlock.generalNotes, noteX, noteY + 4.5, {
      maxWidth: Math.max(60, paper.widthMm - layout.titleBlockWidthMm - 30),
    });
  }

  // PAGE 2+: Component Drawings
  if (settings.pdfSections.includeComponentSheets) {
    for (let i = 0; i < compList.length; i += compsPerPage) {
      nextPage();
      const slice = compList.slice(i, i + compsPerPage);
      renderSheetFrameAndTitleBlock(
        doc,
        paper.widthMm,
        paper.heightMm,
        layout.marginMm,
        settings.titleBlock,
        unit,
        'NTS / VAR',
        currentPage,
        Math.max(1, totalPages),
        `COMPONENT DETAILS (${slice[0]?.partCode} – ${slice[slice.length - 1]?.partCode})`
      );

      const cols = compsPerPage <= 2 ? 1 : 2;
      const rows = Math.ceil(slice.length / cols);
      const availW = paper.widthMm - layout.marginMm * 2 - 8;
      const availH = paper.heightMm - layout.marginMm * 2 - layout.titleBlockHeightMm - 10;
      const cellW = availW / cols;
      const cellH = availH / rows;

      slice.forEach((comp, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const cx = layout.marginMm + 4 + col * cellW;
        const cy = layout.marginMm + 4 + row * cellH;

        doc.setDrawColor(203, 213, 225);
        doc.setLineWidth(0.2);
        doc.rect(cx + 1.5, cy + 1.5, cellW - 3, cellH - 3);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(17, 19, 21);
        doc.text(`${comp.partCode} · ${comp.name}`, cx + 4, cy + 6.5);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.2);
        doc.setTextColor(71, 85, 105);
        const thkTxt =
          comp.thicknessKnown && comp.thicknessMm !== null
            ? `THK ${formatDrawingDimensionMm(comp.thicknessMm, unit, true)}`
            : 'THK Unspecified';
        doc.text(
          `QTY ${comp.quantity} · ${comp.materialName} (${comp.finish}) · ${thkTxt}`,
          cx + 4,
          cy + 10.5
        );

        const views = buildSingleComponentViews(comp, settings.showHiddenLines);
        const primaryView: ProjectedDrawingView = views.trueShape ?? views.front;
        const viewW = cellW - 14;
        const viewH = cellH - 22;
        const sc = Math.min(
          (viewW * 0.52) / Math.max(80, primaryView.boundsMm.width),
          (viewH * 0.65) / Math.max(80, primaryView.boundsMm.height)
        );
        const midX = (primaryView.boundsMm.minX + primaryView.boundsMm.maxX) * 0.5;
        const midY = (primaryView.boundsMm.minY + primaryView.boundsMm.maxY) * 0.5;

        renderProjectedViewToPdf(
          doc,
          {
            view: primaryView,
            sheetOriginXMm: cx + cellW * 0.38 - midX * sc,
            sheetOriginYMm: cy + 14 + viewH * 0.55 + midY * sc,
            scale: sc,
            boxMm: { x: cx + 4, y: cy + 12, width: viewW * 0.65, height: viewH },
          },
          unit,
          settings.showDimensions
        );

        // Side profile beside it
        const sideMidX = (views.side.boundsMm.minX + views.side.boundsMm.maxX) * 0.5;
        const sideMidY = (views.side.boundsMm.minY + views.side.boundsMm.maxY) * 0.5;
        const sideSc = Math.min(
          sc,
          (viewW * 0.25) / Math.max(30, views.side.boundsMm.width)
        );
        renderProjectedViewToPdf(
          doc,
          {
            view: views.side,
            sheetOriginXMm: cx + cellW * 0.8 - sideMidX * sideSc,
            sheetOriginYMm: cy + 14 + viewH * 0.55 + sideMidY * sideSc,
            scale: sideSc,
            boxMm: { x: cx + cellW * 0.68, y: cy + 12, width: viewW * 0.28, height: viewH },
          },
          unit,
          settings.showDimensions
        );
      });
    }
  }

  // PAGE 3: Exploded Assembly Drawing + Callout Parts List
  if (settings.pdfSections.includeExplodedSheet) {
    nextPage();
    renderSheetFrameAndTitleBlock(
      doc,
      paper.widthMm,
      paper.heightMm,
      layout.marginMm,
      settings.titleBlock,
      unit,
      'EXPLODED',
      currentPage,
      Math.max(1, totalPages),
      'EXPLODED ASSEMBLY & CALLOUT SCHEDULE'
    );

    const expAreaW = (paper.widthMm - layout.marginMm * 2) * 0.64;
    const expAreaH = paper.heightMm - layout.marginMm * 2 - layout.titleBlockHeightMm - 8;
    const expSc = Math.min(
      (expAreaW * 0.72) / Math.max(200, bundle.exploded.boundsMm.width),
      (expAreaH * 0.72) / Math.max(200, bundle.exploded.boundsMm.height)
    );
    const expMidX = (bundle.exploded.boundsMm.minX + bundle.exploded.boundsMm.maxX) * 0.5;
    const expMidY = (bundle.exploded.boundsMm.minY + bundle.exploded.boundsMm.maxY) * 0.5;

    renderProjectedViewToPdf(
      doc,
      {
        view: bundle.exploded,
        sheetOriginXMm: layout.marginMm + expAreaW * 0.5 - expMidX * expSc,
        sheetOriginYMm: layout.marginMm + 6 + expAreaH * 0.5 + expMidY * expSc,
        scale: expSc,
        boxMm: {
          x: layout.marginMm + 4,
          y: layout.marginMm + 4,
          width: expAreaW,
          height: expAreaH,
        },
      },
      unit,
      false
    );

    // Callout Legend Table on Right
    const listX = layout.marginMm + expAreaW + 6;
    const listW = paper.widthMm - layout.marginMm - 4 - listX;
    let ly = layout.marginMm + 8;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(17, 19, 21);
    doc.text('ASSEMBLY PARTS LIST', listX, ly);
    ly += 5;

    doc.setFontSize(6);
    doc.setTextColor(71, 85, 105);
    for (const c of bundle.registry.components) {
      if (settings.hiddenExplodedIds.includes(c.id)) continue;
      if (ly > paper.heightMm - layout.marginMm - layout.titleBlockHeightMm - 6) break;
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(17, 19, 21);
      doc.text(`${c.calloutNumber}. [${c.partCode}] ${c.name}`, listX, ly, {
        maxWidth: listW - 2,
      });
      ly += 3.2;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(
        `Qty ${c.quantity} · ${c.materialName} · ${c.assemblyRelationshipNote}`,
        listX + 3,
        ly,
        { maxWidth: listW - 5 }
      );
      ly += 4.2;
    }
  }

  // PAGE 4: Bill of Materials & Manufacturing Documentation
  if (settings.pdfSections.includeBomAndDocs) {
    nextPage();
    renderSheetFrameAndTitleBlock(
      doc,
      paper.widthMm,
      paper.heightMm,
      layout.marginMm,
      settings.titleBlock,
      unit,
      'SCHEDULE',
      currentPage,
      Math.max(1, totalPages),
      'BILL OF MATERIALS & MANUFACTURING SPECIFICATION'
    );

    const bom = generateBillOfMaterials(bundle.registry);
    const docs = generateManufacturingDocumentation(config, bundle.registry, settings);
    const startX = layout.marginMm + 4;
    const tableW = paper.widthMm - layout.marginMm * 2 - 8;
    let ty = layout.marginMm + 9;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(17, 19, 21);
    doc.text('BILL OF MATERIALS (BOM)', startX, ty);
    ty += 4;

    const cols = [
      { label: 'ID', w: 16 },
      { label: 'PART NAME', w: tableW * 0.23 },
      { label: 'QTY', w: 10 },
      { label: `DIMENSIONS (${unit})`, w: tableW * 0.2 },
      { label: 'THK', w: 15 },
      { label: 'MATERIAL / FINISH', w: tableW * 0.24 },
      { label: 'NOTES', w: tableW - (16 + tableW * 0.23 + 10 + tableW * 0.2 + 15 + tableW * 0.24) },
    ];

    doc.setFillColor(241, 245, 249);
    doc.rect(startX, ty, tableW, 5.5, 'F');
    doc.setFontSize(5.8);
    let cx = startX + 1.5;
    for (const col of cols) {
      doc.text(col.label, cx, ty + 3.8);
      cx += col.w;
    }
    ty += 5.5;

    doc.setFont('helvetica', 'normal');
    for (const row of bom) {
      if (ty > paper.heightMm - layout.marginMm - layout.titleBlockHeightMm - 34) break;
      cx = startX + 1.5;
      const dimsTxt = `${formatDrawingDimensionMm(row.widthMm, unit)}×${formatDrawingDimensionMm(row.heightMm, unit)}×${formatDrawingDimensionMm(row.depthMm, unit)}`;
      const thkTxt =
        row.thicknessMm !== null
          ? formatDrawingDimensionMm(row.thicknessMm, unit, true)
          : 'N/A';

      const vals = [
        row.partCode,
        row.partName.slice(0, 28),
        String(row.quantity),
        dimsTxt,
        thkTxt,
        `${row.materialName}`.slice(0, 28),
        row.notes.slice(0, 34),
      ];

      doc.setTextColor(17, 19, 21);
      vals.forEach((v, idx) => {
        doc.text(v, cx, ty + 3.6);
        cx += cols[idx].w;
      });
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.15);
      doc.line(startX, ty + 4.8, startX + tableW, ty + 4.8);
      ty += 5;
    }

    // Explicit Unavailable Data Disclosure Box
    ty += 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(180, 83, 9);
    doc.text('UNAVAILABLE MANUFACTURING DATA (NOT MODELED IN 3D SOURCE):', startX, ty);
    ty += 3.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(5.8);
    doc.setTextColor(71, 85, 105);
    for (const item of docs.unavailableDataList.slice(0, 4)) {
      if (ty > paper.heightMm - layout.marginMm - 6) break;
      doc.text(`• ${item.item}: ${item.reason}`, startX + 2, ty, {
        maxWidth: tableW - layout.titleBlockWidthMm - 8,
      });
      ty += 4;
    }
  }

  return doc;
}

export function downloadTechnicalDrawingPdf(
  config: FurnitureConfig,
  settings: TechnicalDrawingSettings
): void {
  const doc = generateTechnicalDrawingPdf(config, settings);
  const slug =
    config.projectName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'furniture-drawing';
  doc.save(`${slug}-technical-drawing-${settings.paperSize}.pdf`);
}
