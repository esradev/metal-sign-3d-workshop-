import React, { useCallback, useRef, useState } from 'react';
import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import { SheetLayoutPlan, SheetViewPlacement } from '@/src/lib/drawings/drawingEngine';
import { formatDrawingDimensionMm } from '@/src/lib/drawings/drawingUnits';
import {
  CadDimensionEntity,
  DrawingTitleBlockConfig,
  DrawingUnit,
  ProjectedDrawingView,
} from '@/src/types/technicalDrawing';

export type AnnotationPickTarget = 'front' | 'side' | 'top';

export interface PickedModelPoint {
  viewId: AnnotationPickTarget;
  xMm: number;
  yMm: number;
}

interface CadSheetSvgRendererProps {
  paperWidthMm: number;
  paperHeightMm: number;
  marginMm: number;
  titleBlock: DrawingTitleBlockConfig;
  scaleLabel: string;
  unit: DrawingUnit;
  pageNumber: number;
  totalPages: number;
  sheetSubtitle?: string;
  placements: SheetViewPlacement[];
  showDimensions: boolean;
  overallSummaryText?: string;
  /** Interactive manual annotation placement mode */
  pickMode?: {
    active: boolean;
    targetView: AnnotationPickTarget;
    firstPoint: PickedModelPoint | null;
  };
  onPickPointMm?: (pt: PickedModelPoint) => void;
  /** Optional click callback when user selects a component/callout in exploded/sheet view */
  highlightedComponentId?: string | null;
  onSelectComponentId?: (id: string) => void;
  zoomInLabel?: string;
  zoomOutLabel?: string;
  fitViewLabel?: string;
}

function buildArrowPoints(
  tipX: number,
  tipY: number,
  dirX: number,
  dirY: number,
  sizeMm = 2.0
): string {
  const len = Math.hypot(dirX, dirY) || 1;
  const ux = dirX / len;
  const uy = dirY / len;
  const px = -uy;
  const py = ux;
  const bx = tipX - ux * sizeMm;
  const by = tipY - uy * sizeMm;
  const hw = sizeMm * 0.3;
  return `${tipX.toFixed(2)},${tipY.toFixed(2)} ${(bx + px * hw).toFixed(2)},${(by + py * hw).toFixed(2)} ${(bx - px * hw).toFixed(2)},${(by - py * hw).toFixed(2)}`;
}

function renderDimensionSvg(
  dim: CadDimensionEntity,
  toSheetX: (mx: number) => number,
  toSheetY: (my: number) => number,
  scale: number,
  unit: DrawingUnit
): React.ReactNode {
  const color = dim.isManual ? '#b45309' : '#1d4ed8';
  const sx1 = toSheetX(dim.x1);
  const sy1 = toSheetY(dim.y1);
  const sx2 = toSheetX(dim.x2);
  const sy2 = toSheetY(dim.y2);

  const labelText =
    dim.labelOverride ??
    (dim.kind === 'angular'
      ? `${dim.prefix ?? ''}${(dim.angleDeg ?? dim.valueMm).toFixed(1)}°`
      : `${dim.prefix ?? ''}${formatDrawingDimensionMm(dim.valueMm, unit)}${dim.suffix ?? ''}`);

  if (dim.kind === 'horizontal') {
    const dimY = sy1 - dim.offsetMm * scale;
    const extDir = dimY > sy1 ? 1 : -1;
    const leftX = Math.min(sx1, sx2);
    const rightX = Math.max(sx1, sx2);
    const midX = (sx1 + sx2) * 0.5;
    const approxLabelW = Math.max(8, labelText.length * 1.45 + 2.4);

    return (
      <g key={dim.id} className="select-none">
        <line
          x1={sx1}
          y1={sy1 + extDir * 0.8}
          x2={sx1}
          y2={dimY + extDir * 1.6}
          stroke={color}
          strokeWidth={0.22}
          strokeOpacity={0.85}
        />
        <line
          x1={sx2}
          y1={sy2 + extDir * 0.8}
          x2={sx2}
          y2={dimY + extDir * 1.6}
          stroke={color}
          strokeWidth={0.22}
          strokeOpacity={0.85}
        />
        <line x1={leftX} y1={dimY} x2={rightX} y2={dimY} stroke={color} strokeWidth={0.26} />
        <polygon points={buildArrowPoints(leftX, dimY, -1, 0, 1.8)} fill={color} />
        <polygon points={buildArrowPoints(rightX, dimY, 1, 0, 1.8)} fill={color} />
        <rect
          x={midX - approxLabelW / 2}
          y={dimY - 2.3}
          width={approxLabelW}
          height={2.8}
          fill="#ffffff"
          fillOpacity={0.92}
        />
        <text
          x={midX}
          y={dimY - 0.35}
          fill={color}
          fontSize={2.45}
          fontFamily="JetBrains Mono, monospace"
          fontWeight={600}
          textAnchor="middle"
        >
          {labelText}
        </text>
      </g>
    );
  }

  if (dim.kind === 'vertical') {
    const dimX = sx1 + dim.offsetMm * scale;
    const extDir = dimX > sx1 ? 1 : -1;
    const topY = Math.min(sy1, sy2);
    const botY = Math.max(sy1, sy2);
    const midY = (sy1 + sy2) * 0.5;

    return (
      <g key={dim.id} className="select-none">
        <line
          x1={sx1 + extDir * 0.8}
          y1={sy1}
          x2={dimX + extDir * 1.6}
          y2={sy1}
          stroke={color}
          strokeWidth={0.22}
          strokeOpacity={0.85}
        />
        <line
          x1={sx2 + extDir * 0.8}
          y1={sy2}
          x2={dimX + extDir * 1.6}
          y2={sy2}
          stroke={color}
          strokeWidth={0.22}
          strokeOpacity={0.85}
        />
        <line x1={dimX} y1={topY} x2={dimX} y2={botY} stroke={color} strokeWidth={0.26} />
        <polygon points={buildArrowPoints(dimX, topY, 0, -1, 1.8)} fill={color} />
        <polygon points={buildArrowPoints(dimX, botY, 0, 1, 1.8)} fill={color} />
        <text
          x={dimX + (extDir > 0 ? 1.5 : -1.5)}
          y={midY + 0.8}
          fill={color}
          fontSize={2.4}
          fontFamily="JetBrains Mono, monospace"
          fontWeight={600}
          textAnchor={extDir > 0 ? 'start' : 'end'}
        >
          {labelText}
        </text>
      </g>
    );
  }

  if (dim.kind === 'elevation') {
    return (
      <g key={dim.id} className="select-none">
        <line
          x1={sx1}
          y1={sy1}
          x2={sx2}
          y2={sy2}
          stroke={color}
          strokeWidth={0.22}
          strokeDasharray="1.2,0.8"
        />
        <polygon
          points={`${(sx2 - 2.6).toFixed(2)},${sy2.toFixed(2)} ${(sx2 - 4).toFixed(2)},${(sy2 - 1.6).toFixed(2)} ${(sx2 - 1.2).toFixed(2)},${(sy2 - 1.6).toFixed(2)}`}
          fill="none"
          stroke={color}
          strokeWidth={0.22}
        />
        <text
          x={sx2 + 1.2}
          y={sy2 + 0.75}
          fill={color}
          fontSize={2.2}
          fontFamily="JetBrains Mono, monospace"
          fontWeight={600}
          textAnchor="start"
        >
          {labelText}
        </text>
      </g>
    );
  }

  if (dim.kind === 'leader' || dim.kind === 'diameter') {
    const tailDir = sx2 >= sx1 ? 1 : -1;
    const tailEndX = sx2 + tailDir * 5.5;
    return (
      <g key={dim.id} className="select-none">
        <line x1={sx1} y1={sy1} x2={sx2} y2={sy2} stroke={color} strokeWidth={0.24} />
        <line x1={sx2} y1={sy2} x2={tailEndX} y2={sy2} stroke={color} strokeWidth={0.24} />
        <polygon points={buildArrowPoints(sx1, sy1, sx1 - sx2, sy1 - sy2, 1.8)} fill={color} />
        <text
          x={tailEndX + tailDir * 1.2}
          y={sy2 + 0.8}
          fill={color}
          fontSize={2.3}
          fontFamily="JetBrains Mono, monospace"
          fontWeight={600}
          textAnchor={tailDir > 0 ? 'start' : 'end'}
        >
          {labelText}
        </text>
      </g>
    );
  }

  if (dim.kind === 'angular') {
    const vx = toSheetX(dim.vertex?.x ?? dim.x1);
    const vy = toSheetY(dim.vertex?.y ?? dim.y1);
    const rMm = Math.max(5.5, Math.min(20, (dim.arcRadiusMm ?? 140) * scale));
    const ang = Math.atan2(sy2 - vy, sx2 - vx);
    const startA = -Math.PI / 2;
    const xStart = vx + Math.cos(startA) * rMm;
    const yStart = vy + Math.sin(startA) * rMm;
    const xEnd = vx + Math.cos(ang) * rMm;
    const yEnd = vy + Math.sin(ang) * rMm;
    const sweepFlag = ang > startA ? 1 : 0;
    const midA = (startA + ang) * 0.5;

    return (
      <g key={dim.id} className="select-none">
        <line
          x1={vx}
          y1={vy}
          x2={vx}
          y2={vy - rMm - 3}
          stroke={color}
          strokeWidth={0.22}
          strokeDasharray="1.2,0.8"
        />
        <line x1={vx} y1={vy} x2={sx2} y2={sy2} stroke={color} strokeWidth={0.22} />
        <path
          d={`M ${xStart.toFixed(2)} ${yStart.toFixed(2)} A ${rMm.toFixed(2)} ${rMm.toFixed(2)} 0 0 ${sweepFlag} ${xEnd.toFixed(2)} ${yEnd.toFixed(2)}`}
          fill="none"
          stroke={color}
          strokeWidth={0.26}
        />
        <text
          x={vx + Math.cos(midA) * (rMm + 3)}
          y={vy + Math.sin(midA) * (rMm + 3)}
          fill={color}
          fontSize={2.3}
          fontFamily="JetBrains Mono, monospace"
          fontWeight={600}
          textAnchor="middle"
        >
          {labelText}
        </text>
      </g>
    );
  }

  // Aligned dimension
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
  return (
    <g key={dim.id} className="select-none">
      <line x1={sx1} y1={sy1} x2={ax1} y2={ay1} stroke={color} strokeWidth={0.22} />
      <line x1={sx2} y1={sy2} x2={ax2} y2={ay2} stroke={color} strokeWidth={0.22} />
      <line x1={ax1} y1={ay1} x2={ax2} y2={ay2} stroke={color} strokeWidth={0.26} />
      <polygon points={buildArrowPoints(ax1, ay1, -dx, -dy, 1.8)} fill={color} />
      <polygon points={buildArrowPoints(ax2, ay2, dx, dy, 1.8)} fill={color} />
      <text
        x={(ax1 + ax2) * 0.5}
        y={(ay1 + ay2) * 0.5 - 1.2}
        fill={color}
        fontSize={2.4}
        fontFamily="JetBrains Mono, monospace"
        fontWeight={600}
        textAnchor="middle"
      >
        {labelText}
      </text>
    </g>
  );
}

export function CadSheetSvgRenderer({
  paperWidthMm,
  paperHeightMm,
  marginMm,
  titleBlock,
  scaleLabel,
  unit,
  pageNumber,
  totalPages,
  sheetSubtitle,
  placements,
  showDimensions,
  overallSummaryText,
  pickMode,
  onPickPointMm,
  highlightedComponentId,
  onSelectComponentId,
  zoomInLabel = 'Zoom in',
  zoomOutLabel = 'Zoom out',
  fitViewLabel = 'Fit sheet',
}: CadSheetSvgRendererProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; x: number; y: number; moved: boolean }>({
    active: false,
    x: 0,
    y: 0,
    moved: false,
  });
  const svgRef = useRef<SVGSVGElement | null>(null);

  const tbW = paperWidthMm <= 297 ? 122 : 148;
  const tbH = paperWidthMm <= 297 ? 32 : 36;
  const tbX = paperWidthMm - marginMm - 1.5 - tbW;
  const tbY = paperHeightMm - marginMm - 1.5 - tbH;
  const r1 = tbY + 9;
  const r2 = tbY + 20;
  const r3 = tbY + 27;
  const c1 = tbX + tbW * 0.52;
  const c2 = tbX + tbW * 0.76;

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    setZoom((z) => Math.max(0.55, Math.min(4.5, Number((z * factor).toFixed(3)))));
  }, []);

  const handleSvgClick = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (dragRef.current.moved) return;
      if (!pickMode?.active || !onPickPointMm || !svgRef.current) return;
      const placement = placements.find((p) => p.view.viewId === pickMode.targetView);
      if (!placement) return;

      const svg = svgRef.current;
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const ctm = svg.getScreenCTM();
      if (!ctm) return;
      const svgCoord = pt.matrixTransform(ctm.inverse());

      const modelX = (svgCoord.x - placement.sheetOriginXMm) / placement.scale;
      const modelY = (placement.sheetOriginYMm - svgCoord.y) / placement.scale;

      onPickPointMm({
        viewId: pickMode.targetView,
        xMm: Math.round(modelX * 10) / 10,
        yMm: Math.round(modelY * 10) / 10,
      });
    },
    [pickMode, onPickPointMm, placements]
  );

  return (
    <div
      dir="ltr"
      className="relative w-full h-full flex items-center justify-center overflow-hidden bg-[var(--bg-workspace)] p-2 sm:p-4 select-none"
      onWheel={handleWheel}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        dragRef.current = { active: true, x: e.clientX, y: e.clientY, moved: false };
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.x;
        const dy = e.clientY - dragRef.current.y;
        if (Math.hypot(dx, dy) > 4) dragRef.current.moved = true;
        if (dragRef.current.moved) {
          dragRef.current.x = e.clientX;
          dragRef.current.y = e.clientY;
          setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
        }
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
    >
      {/* Floating Sheet Zoom Controls */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-1 bg-[var(--bg-sidebar)] border border-[var(--border-default)] rounded p-1 shadow-md">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.55, Number((z * 0.85).toFixed(2))))}
          title={zoomOutLabel}
          aria-label={zoomOutLabel}
          className="p-1.5 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <span className="font-mono-tabular text-[11px] px-1.5 text-[var(--text-primary)] min-w-[44px] text-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(4.5, Number((z * 1.18).toFixed(2))))}
          title={zoomInLabel}
          aria-label={zoomInLabel}
          className="p-1.5 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
          title={fitViewLabel}
          aria-label={fitViewLabel}
          className="p-1.5 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Crisp White Engineering Drawing Paper */}
      <div
        className="w-full h-full flex items-center justify-center transition-transform duration-75"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: 'center center',
        }}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${paperWidthMm} ${paperHeightMm}`}
          onClick={handleSvgClick}
          className={`max-w-full max-h-full bg-white shadow-2xl border border-[#CBD5E1] ${
            pickMode?.active ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'
          }`}
          style={{
            aspectRatio: `${paperWidthMm} / ${paperHeightMm}`,
          }}
        >
          {/* Paper Background */}
          <rect x={0} y={0} width={paperWidthMm} height={paperHeightMm} fill="#ffffff" />

          {/* Outer + Inner Drawing Borders */}
          <rect
            x={marginMm}
            y={marginMm}
            width={paperWidthMm - marginMm * 2}
            height={paperHeightMm - marginMm * 2}
            fill="none"
            stroke="#111315"
            strokeWidth={0.5}
          />
          <rect
            x={marginMm + 1.5}
            y={marginMm + 1.5}
            width={paperWidthMm - marginMm * 2 - 3}
            height={paperHeightMm - marginMm * 2 - 3}
            fill="none"
            stroke="#111315"
            strokeWidth={0.22}
          />

          {/* Projected Views */}
          {placements.map((placement) => {
            const { view, sheetOriginXMm, sheetOriginYMm, scale, boxMm } = placement;
            const toSheetX = (mx: number) => sheetOriginXMm + mx * scale;
            const toSheetY = (my: number) => sheetOriginYMm - my * scale;
            const isPickTarget =
              pickMode?.active && pickMode.targetView === view.viewId;

            return (
              <g key={view.viewId}>
                {isPickTarget && (
                  <rect
                    x={boxMm.x}
                    y={boxMm.y}
                    width={boxMm.width}
                    height={boxMm.height}
                    fill="#eff6ff"
                    fillOpacity={0.35}
                    stroke="#2563eb"
                    strokeWidth={0.35}
                    strokeDasharray="2,1.2"
                  />
                )}

                <text
                  x={boxMm.x + 2}
                  y={boxMm.y + 4.2}
                  fill="#1e293b"
                  fontSize={2.8}
                  fontWeight={700}
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  letterSpacing={0.2}
                >
                  {view.title}
                </text>

                {/* Polygons / Fills */}
                {view.entities.map((ent, idx) => {
                  if (ent.type !== 'POLYLINE' || ent.points.length < 2) return null;
                  const ptsStr = ent.points
                    .map((p) => `${toSheetX(p.x).toFixed(2)},${toSheetY(p.y).toFixed(2)}`)
                    .join(' ');
                  const isHighlighted =
                    highlightedComponentId && ent.componentId === highlightedComponentId;
                  return ent.closed ? (
                    <polygon
                      key={`poly-${idx}`}
                      points={ptsStr}
                      fill={isHighlighted ? '#fef3c7' : ent.fillHex ?? 'none'}
                      fillOpacity={ent.fillOpacity ?? 1}
                      stroke={
                        isHighlighted
                          ? '#d97706'
                          : ent.strokeWidthMm && ent.strokeWidthMm > 0
                          ? ent.strokeHex ?? '#111315'
                          : ent.fillHex ?? 'none'
                      }
                      strokeWidth={
                        isHighlighted
                          ? 0.45
                          : ent.strokeWidthMm && ent.strokeWidthMm > 0
                          ? ent.strokeWidthMm
                          : 0.08
                      }
                      strokeDasharray={ent.dashed ? '1.6,1.1' : undefined}
                      onClick={() => {
                        if (ent.componentId && onSelectComponentId && !pickMode?.active) {
                          onSelectComponentId(ent.componentId);
                        }
                      }}
                    />
                  ) : (
                    <polyline
                      key={`poly-${idx}`}
                      points={ptsStr}
                      fill="none"
                      stroke={ent.strokeHex ?? '#111315'}
                      strokeWidth={ent.strokeWidthMm ?? 0.3}
                      strokeDasharray={ent.dashed ? '1.6,1.1' : undefined}
                    />
                  );
                })}

                {/* Lines, Circles, Arcs, Texts */}
                {view.entities.map((ent, idx) => {
                  if (ent.type === 'LINE') {
                    const isHighlighted =
                      highlightedComponentId && ent.componentId === highlightedComponentId;
                    return (
                      <line
                        key={`line-${idx}`}
                        x1={toSheetX(ent.x1)}
                        y1={toSheetY(ent.y1)}
                        x2={toSheetX(ent.x2)}
                        y2={toSheetY(ent.y2)}
                        stroke={isHighlighted ? '#d97706' : ent.colorHex ?? '#111315'}
                        strokeWidth={isHighlighted ? 0.5 : ent.strokeWidthMm ?? 0.32}
                        strokeDasharray={
                          ent.dashed
                            ? ent.layer === 'CENTERLINE'
                              ? '3,1.2,0.8,1.2'
                              : '1.8,1.1'
                            : undefined
                        }
                        strokeLinecap="round"
                        onClick={() => {
                          if (ent.componentId && onSelectComponentId && !pickMode?.active) {
                            onSelectComponentId(ent.componentId);
                          }
                        }}
                      />
                    );
                  }
                  if (ent.type === 'CIRCLE') {
                    return (
                      <circle
                        key={`circ-${idx}`}
                        cx={toSheetX(ent.cx)}
                        cy={toSheetY(ent.cy)}
                        r={ent.r * scale}
                        fill={ent.fillHex ?? 'none'}
                        stroke={ent.colorHex ?? '#111315'}
                        strokeWidth={ent.strokeWidthMm ?? 0.28}
                      />
                    );
                  }
                  if (ent.type === 'TEXT') {
                    return (
                      <text
                        key={`txt-${idx}`}
                        x={toSheetX(ent.x)}
                        y={toSheetY(ent.y)}
                        fill={ent.colorHex ?? '#111315'}
                        fontSize={Math.max(2.1, ent.fontSizeMm * 0.88)}
                        fontWeight={ent.bold ? 700 : 500}
                        fontFamily="JetBrains Mono, monospace"
                        textAnchor={
                          ent.align === 'center'
                            ? 'middle'
                            : ent.align === 'right'
                            ? 'end'
                            : 'start'
                        }
                      >
                        {ent.text}
                      </text>
                    );
                  }
                  return null;
                })}

                {/* Dimensions */}
                {showDimensions &&
                  view.dimensions.map((dim) =>
                    renderDimensionSvg(dim, toSheetX, toSheetY, scale, unit)
                  )}

                {/* Exploded Assembly Callouts */}
                {view.callouts.map((c) => {
                  const ax = toSheetX(c.anchorMm.x);
                  const ay = toSheetY(c.anchorMm.y);
                  const bx = toSheetX(c.bubbleMm.x);
                  const by = toSheetY(c.bubbleMm.y);
                  const isHighlighted = highlightedComponentId === c.componentId;
                  return (
                    <g
                      key={`callout-${c.componentId}`}
                      className={onSelectComponentId ? 'cursor-pointer' : undefined}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        if (onSelectComponentId && !pickMode?.active) {
                          onSelectComponentId(c.componentId);
                        }
                      }}
                    >
                      <line
                        x1={ax}
                        y1={ay}
                        x2={bx}
                        y2={by}
                        stroke={isHighlighted ? '#d97706' : '#1e293b'}
                        strokeWidth={isHighlighted ? 0.38 : 0.24}
                      />
                      <circle
                        cx={ax}
                        cy={ay}
                        r={0.65}
                        fill={isHighlighted ? '#d97706' : '#1e293b'}
                      />
                      <circle
                        cx={bx}
                        cy={by}
                        r={3.0}
                        fill={isHighlighted ? '#fef3c7' : '#ffffff'}
                        stroke={isHighlighted ? '#d97706' : '#111315'}
                        strokeWidth={isHighlighted ? 0.45 : 0.32}
                      />
                      <text
                        x={bx}
                        y={by + 0.95}
                        fill="#111315"
                        fontSize={2.4}
                        fontWeight={700}
                        fontFamily="JetBrains Mono, monospace"
                        textAnchor="middle"
                      >
                        {c.number}
                      </text>
                    </g>
                  );
                })}

                {/* First Picked Point Marker during Manual Annotation */}
                {isPickTarget && pickMode?.firstPoint && (
                  <g>
                    <circle
                      cx={toSheetX(pickMode.firstPoint.xMm)}
                      cy={toSheetY(pickMode.firstPoint.yMm)}
                      r={1.6}
                      fill="#b45309"
                    />
                    <circle
                      cx={toSheetX(pickMode.firstPoint.xMm)}
                      cy={toSheetY(pickMode.firstPoint.yMm)}
                      r={3.2}
                      fill="none"
                      stroke="#b45309"
                      strokeWidth={0.3}
                    />
                  </g>
                )}
              </g>
            );
          })}

          {/* Bottom-Left Product Identification & General Notes */}
          <g>
            {overallSummaryText && (
              <text
                x={marginMm + 4}
                y={paperHeightMm - marginMm - 26}
                fill="#111315"
                fontSize={2.6}
                fontWeight={700}
                fontFamily="JetBrains Mono, monospace"
              >
                {overallSummaryText}
              </text>
            )}
            <text
              x={marginMm + 4}
              y={paperHeightMm - marginMm - 21.5}
              fill="#475569"
              fontSize={2.1}
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              {titleBlock.generalNotes.slice(0, 118)}
            </text>
          </g>

          {/* ISO/ANSI Projection Symbol (Bottom-Left) */}
          <g transform={`translate(${marginMm + 11}, ${tbY + tbH - 6.5})`}>
            <circle cx={0} cy={0} r={2.2} fill="none" stroke="#64748b" strokeWidth={0.22} />
            <circle cx={0} cy={0} r={1.1} fill="none" stroke="#64748b" strokeWidth={0.22} />
            {titleBlock.projectionStandard === 'third-angle' ? (
              <polygon
                points="4,-1.2 9,-2.1 9,2.1 4,1.2"
                fill="none"
                stroke="#64748b"
                strokeWidth={0.22}
              />
            ) : (
              <polygon
                points="4,-2.1 9,-1.2 9,1.2 4,2.1"
                fill="none"
                stroke="#64748b"
                strokeWidth={0.22}
              />
            )}
          </g>

          {/* Engineering Title Block (Bottom-Right) */}
          <g>
            <rect
              x={tbX}
              y={tbY}
              width={tbW}
              height={tbH}
              fill="#ffffff"
              stroke="#111315"
              strokeWidth={0.38}
            />
            <line x1={tbX} y1={r1} x2={tbX + tbW} y2={r1} stroke="#111315" strokeWidth={0.22} />
            <line x1={tbX} y1={r2} x2={tbX + tbW} y2={r2} stroke="#111315" strokeWidth={0.22} />
            <line x1={tbX} y1={r3} x2={tbX + tbW} y2={r3} stroke="#111315" strokeWidth={0.22} />
            <line x1={c1} y1={r2} x2={c1} y2={tbY + tbH} stroke="#111315" strokeWidth={0.22} />
            <line x1={c2} y1={r2} x2={c2} y2={tbY + tbH} stroke="#111315" strokeWidth={0.22} />

            <text
              x={tbX + 3}
              y={tbY + 6}
              fill="#111315"
              fontSize={3.1}
              fontWeight={700}
              fontFamily="Outfit, sans-serif"
            >
              {titleBlock.companyName || 'Metal Sign Architectural Studio'}
            </text>

            <text
              x={tbX + 3}
              y={r1 + 4}
              fill="#475569"
              fontSize={2.2}
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              PRODUCT: {titleBlock.productName}
            </text>
            <text
              x={tbX + 3}
              y={r1 + 8.4}
              fill="#111315"
              fontSize={2.6}
              fontWeight={700}
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              {(sheetSubtitle ?? titleBlock.drawingTitle).slice(0, 52)}
            </text>

            <text
              x={tbX + 3}
              y={r2 + 4.4}
              fill="#111315"
              fontSize={2.15}
              fontFamily="JetBrains Mono, monospace"
            >
              DWG NO: {titleBlock.drawingNumber}
            </text>
            <text
              x={c1 + 2.5}
              y={r2 + 4.4}
              fill="#111315"
              fontSize={2.15}
              fontFamily="JetBrains Mono, monospace"
            >
              REV: {titleBlock.revision}
            </text>
            <text
              x={c2 + 2.5}
              y={r2 + 4.4}
              fill="#111315"
              fontSize={2.15}
              fontFamily="JetBrains Mono, monospace"
            >
              {titleBlock.dateIso}
            </text>

            <text
              x={tbX + 3}
              y={r3 + 4.2}
              fill="#111315"
              fontSize={2.15}
              fontFamily="JetBrains Mono, monospace"
            >
              SCALE: {scaleLabel} | UNITS: {unit.toUpperCase()}
            </text>
            <text
              x={c1 + 2.5}
              y={r3 + 4.2}
              fill="#111315"
              fontSize={2.15}
              fontFamily="JetBrains Mono, monospace"
            >
              {titleBlock.projectionStandard === 'third-angle' ? '3RD ANGLE' : '1ST ANGLE'}
            </text>
            <text
              x={c2 + 2.5}
              y={r3 + 4.2}
              fill="#111315"
              fontSize={2.15}
              fontWeight={700}
              fontFamily="JetBrains Mono, monospace"
            >
              SHEET {pageNumber}/{totalPages}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}

/**
 * Helper to compute single-component sheet placements (Front, Side, Top, optional True-Shape Face)
 * using the shared CadSheetSvgRenderer coordinate system.
 */
export function buildComponentSheetPlacements(
  paperW: number,
  paperH: number,
  marginMm: number,
  views: {
    front: ProjectedDrawingView;
    side: ProjectedDrawingView;
    top: ProjectedDrawingView;
    trueShape: ProjectedDrawingView | null;
  }
): SheetViewPlacement[] {
  const innerW = paperW - marginMm * 2 - 12;
  const innerH = paperH - marginMm * 2 - 44;

  const cellW = innerW / 2 - 4;
  const cellH = innerH / 2 - 4;

  const placeInBox = (
    view: ProjectedDrawingView,
    bx: number,
    by: number,
    bw: number,
    bh: number
  ): SheetViewPlacement => {
    const pad = Math.max(view.boundsMm.width, view.boundsMm.height, 120) * 0.48;
    const sc = Math.min(
      (bw * 0.72) / Math.max(60, view.boundsMm.width + pad),
      (bh * 0.72) / Math.max(60, view.boundsMm.height + pad)
    );
    const midX = (view.boundsMm.minX + view.boundsMm.maxX) * 0.5;
    const midY = (view.boundsMm.minY + view.boundsMm.maxY) * 0.5;
    return {
      view,
      sheetOriginXMm: bx + bw * 0.5 - midX * sc,
      sheetOriginYMm: by + bh * 0.52 + midY * sc,
      scale: sc,
      boxMm: { x: bx, y: by, width: bw, height: bh },
    };
  };

  const placements: SheetViewPlacement[] = [
    placeInBox(views.front, marginMm + 6, marginMm + 6, cellW, cellH),
    placeInBox(views.side, marginMm + 10 + cellW, marginMm + 6, cellW, cellH),
    placeInBox(views.top, marginMm + 6, marginMm + 10 + cellH, cellW, cellH),
  ];

  if (views.trueShape) {
    placements.push(
      placeInBox(views.trueShape, marginMm + 10 + cellW, marginMm + 10 + cellH, cellW, cellH)
    );
  }

  return placements;
}

export function buildExplodedSheetPlacement(
  paperW: number,
  paperH: number,
  marginMm: number,
  exploded: ProjectedDrawingView
): SheetViewPlacement {
  const bw = paperW - marginMm * 2 - 12;
  const bh = paperH - marginMm * 2 - 46;
  const sc = Math.min(
    (bw * 0.74) / Math.max(200, exploded.boundsMm.width),
    (bh * 0.74) / Math.max(200, exploded.boundsMm.height)
  );
  const midX = (exploded.boundsMm.minX + exploded.boundsMm.maxX) * 0.5;
  const midY = (exploded.boundsMm.minY + exploded.boundsMm.maxY) * 0.5;
  return {
    view: exploded,
    sheetOriginXMm: marginMm + 6 + bw * 0.5 - midX * sc,
    sheetOriginYMm: marginMm + 6 + bh * 0.5 + midY * sc,
    scale: sc,
    boxMm: { x: marginMm + 6, y: marginMm + 6, width: bw, height: bh },
  };
}

export type { SheetLayoutPlan };
