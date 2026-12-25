import { useMemo } from 'react';
import {
  isPanelAccent,
  resolveStructureStyle,
} from '@/src/lib/geometry/polygonGenerator';
import { FurnitureConfig } from '@/src/types/furniture';

interface PresetThumbnailProps {
  config: FurnitureConfig;
}

function adjustHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `rgb(${r},${g},${b})`;
}

export function PresetThumbnail({ config }: PresetThumbnailProps) {
  const svgData = useMemo(() => {
    const W = config.dimensions.width;
    const H = config.dimensions.height;
    const D = config.dimensions.depth;
    const maxDim = Math.max(W, H * 1.4, D * 1.3, 140);

    // Normalized architectural proportions
    const w = (W / maxDim) * 76;
    const h = (H / maxDim) * 76;
    const d = (D / maxDim) * 62;

    const structureStyle = resolveStructureStyle(config);
    const tableBaseStyle = config.geometry.tableBaseStyle ?? 'twin-prism';
    const deskLegStyle = config.geometry.deskLegStyle ?? 'blade';

    // Isometric 3D -> 2D projection centered in 160x96 viewBox
    const cx = 80;
    const cy = 72;
    const iso = (x: number, y: number, z: number): [number, number] => {
      const px = cx + (x - z * 0.72) * 0.88;
      const py = cy - y + (x * 0.24 + z * 0.42);
      return [px, py];
    };

    const toPts = (pts: Array<[number, number]>) =>
      pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

    const topT = Math.max(3.2, (config.dimensions.countertopThickness / H) * h);
    const baseH =
      structureStyle === 'counter'
        ? Math.max(3.5, (config.dimensions.baseHeight / H) * h)
        : 0;
    const yTop = h;
    const yUnderTop = h - topT;
    const yFacadeBot =
      structureStyle === 'desk-open'
        ? yUnderTop - Math.min(12, h * 0.28)
        : structureStyle === 'table-pedestal'
        ? tableBaseStyle === 'central-prism'
          ? 2
          : yUnderTop - 5
        : baseH;

    const primary = config.materials.primaryFacade.color;
    const accent = config.materials.accentFacade.color;
    const topCol = config.materials.countertop.color;
    const isGlass = Boolean(config.materials.countertop.transparent);

    // Top slab polygon
    let topPolygon: Array<[number, number]>;
    if (config.geometry.countertopProfile === 'hexagonal') {
      const rx = w * 0.54;
      const rz = d * 0.54;
      topPolygon = Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return iso(Math.cos(a) * rx, yTop, Math.sin(a) * rz);
      });
    } else if (config.geometry.countertopProfile === 'octagonal') {
      const cw = w * 0.14;
      const cd = d * 0.18;
      topPolygon = [
        iso(-w / 2 + cw, yTop, -d / 2),
        iso(w / 2 - cw, yTop, -d / 2),
        iso(w / 2, yTop, -d / 2 + cd),
        iso(w / 2, yTop, d / 2 - cd),
        iso(w / 2 - cw, yTop, d / 2),
        iso(-w / 2 + cw, yTop, d / 2),
        iso(-w / 2, yTop, d / 2 - cd),
        iso(-w / 2, yTop, -d / 2 + cd),
      ];
    } else {
      const peakOut =
        config.geometry.countertopProfile === 'polygonal' ? d * 0.14 : 0;
      topPolygon = [
        iso(-w / 2, yTop, -d / 2),
        iso(w / 2, yTop, -d / 2),
        iso(w / 2, yTop, d / 2),
        iso(0, yTop, d / 2 + peakOut),
        iso(-w / 2, yTop, d / 2),
      ];
    }

    // Top edge rim
    const topEdge =
      config.geometry.countertopProfile === 'hexagonal'
        ? [
            iso(Math.cos(0) * w * 0.54, yTop, Math.sin(0) * d * 0.54),
            iso(Math.cos(Math.PI / 3) * w * 0.54, yTop, Math.sin(Math.PI / 3) * d * 0.54),
            iso(Math.cos((2 * Math.PI) / 3) * w * 0.54, yTop, Math.sin((2 * Math.PI) / 3) * d * 0.54),
            iso(Math.cos((2 * Math.PI) / 3) * w * 0.54, yUnderTop, Math.sin((2 * Math.PI) / 3) * d * 0.54),
            iso(Math.cos(Math.PI / 3) * w * 0.54, yUnderTop, Math.sin(Math.PI / 3) * d * 0.54),
            iso(Math.cos(0) * w * 0.54, yUnderTop, Math.sin(0) * d * 0.54),
          ]
        : [
            iso(-w / 2, yTop, d / 2),
            iso(w / 2, yTop, d / 2),
            iso(w / 2, yUnderTop, d / 2),
            iso(-w / 2, yUnderTop, d / 2),
          ];

    // Right side wing
    const sideWing =
      structureStyle === 'counter'
        ? [
            iso(w / 2, yFacadeBot, -d / 2),
            iso(w / 2, yFacadeBot, d / 2),
            iso(w / 2, yUnderTop, d / 2),
            iso(w / 2, yUnderTop, -d / 2),
          ]
        : null;

    // Front polygonal facade triangles
    const N = Math.max(2, Math.min(12, config.geometry.frontPanelCount));
    const bSteps = Math.ceil(N / 2);
    const tSteps = Math.floor(N / 2);
    const relief = Math.min(7, (config.geometry.panelDepthCm / 26) * 7);
    const zPlane =
      structureStyle === 'table-pedestal' && tableBaseStyle === 'central-prism'
        ? d * 0.34
        : d / 2;
    const xSpan =
      structureStyle === 'table-pedestal' && tableBaseStyle === 'central-prism'
        ? w * 0.72
        : w;

    const botPts = Array.from({ length: bSteps + 1 }).map((_, i) => {
      const t = i / bSteps;
      const zOff = i % 2 === 1 ? relief : 0;
      return iso(-xSpan / 2 + t * xSpan, yFacadeBot, zPlane + zOff);
    });
    const topPts = Array.from({ length: tSteps + 1 }).map((_, i) => {
      const t = i / Math.max(1, tSteps);
      const zOff = i % 2 === 0 ? relief * 0.85 : 0;
      return iso(-xSpan / 2 + t * xSpan, yUnderTop, zPlane + zOff);
    });

    const facets: Array<{ pts: string; fill: string }> = [];
    let bIdx = 0;
    let tIdx = 0;
    let preferTop = true;
    for (let s = 0; s < N; s++) {
      const canTop = tIdx < tSteps;
      const canBot = bIdx < bSteps;
      let tri: Array<[number, number]>;
      if ((preferTop && canTop) || !canBot) {
        tri = [botPts[bIdx], topPts[tIdx + 1], topPts[tIdx]];
        tIdx++;
      } else {
        tri = [botPts[bIdx], botPts[bIdx + 1], topPts[tIdx]];
        bIdx++;
      }
      preferTop = !preferTop;

      const isAcc = isPanelAccent(s, config);
      const baseCol = isAcc ? accent : primary;
      const shade = s % 2 === 0 ? 1.12 : 0.86;
      facets.push({ pts: toPts(tri), fill: adjustHex(baseCol, shade) });
    }

    // Desk / Table structural supports
    const supports: Array<{ pts: string; fill: string }> = [];
    if (structureStyle === 'desk-open') {
      const legCol = adjustHex(config.materials.sidePanels.color, 0.95);
      [-w * 0.44, w * 0.44].forEach((lx) => {
        if (deskLegStyle === 'truss') {
          supports.push({
            pts: toPts([
              iso(lx, 0, -d * 0.34),
              iso(lx, 0, -d * 0.24),
              iso(lx, yUnderTop, d * 0.35),
              iso(lx, yUnderTop, d * 0.24),
            ]),
            fill: legCol,
          });
          supports.push({
            pts: toPts([
              iso(lx, 0, d * 0.24),
              iso(lx, 0, d * 0.34),
              iso(lx, yUnderTop, -d * 0.24),
              iso(lx, yUnderTop, -d * 0.35),
            ]),
            fill: adjustHex(legCol, 1.15),
          });
        } else {
          supports.push({
            pts: toPts([
              iso(lx, 0, -d * 0.2),
              iso(lx, 0, d * 0.2),
              iso(lx, yUnderTop, d * 0.42),
              iso(lx, yUnderTop, -d * 0.42),
            ]),
            fill: legCol,
          });
        }
      });
    } else if (structureStyle === 'table-pedestal') {
      const baseCol = adjustHex(config.materials.base.color, 1.05);
      if (tableBaseStyle === 'twin-prism' || tableBaseStyle === 'split-trestle') {
        [-w * 0.28, w * 0.28].forEach((lx) => {
          supports.push({
            pts: toPts([
              iso(lx - 6, 0, d * 0.22),
              iso(lx + 6, 0, d * 0.22),
              iso(lx + 4, yUnderTop, -d * 0.16),
              iso(lx - 4, yUnderTop, -d * 0.16),
            ]),
            fill: baseCol,
          });
        });
      } else if (tableBaseStyle === 'hexa-column') {
        supports.push({
          pts: toPts([
            iso(-6, 0, 5),
            iso(6, 0, 5),
            iso(8, yUnderTop, -4),
            iso(-8, yUnderTop, -4),
          ]),
          fill: baseCol,
        });
      } else if (tableBaseStyle === 'folded-ribbon') {
        supports.push({
          pts: toPts([
            iso(-w * 0.35, 0, d * 0.3),
            iso(-w * 0.2, 0, -d * 0.25),
            iso(w * 0.05, yUnderTop, d * 0.25),
            iso(-w * 0.12, yUnderTop, -d * 0.25),
          ]),
          fill: baseCol,
        });
        supports.push({
          pts: toPts([
            iso(w * 0.05, 0, -d * 0.25),
            iso(w * 0.2, 0, d * 0.25),
            iso(w * 0.36, yUnderTop, d * 0.25),
            iso(w * 0.22, yUnderTop, -d * 0.25),
          ]),
          fill: adjustHex(baseCol, 1.2),
        });
      }
    }

    const ledLine =
      config.led.enabled
        ? {
            x1: iso(-w * 0.45, baseH || yUnderTop, d * 0.46)[0],
            y1: iso(-w * 0.45, baseH || yUnderTop, d * 0.46)[1],
            x2: iso(w * 0.45, baseH || yUnderTop, d * 0.46)[0],
            y2: iso(w * 0.45, baseH || yUnderTop, d * 0.46)[1],
          }
        : null;

    return {
      topPts: toPts(topPolygon),
      topEdgePts: toPts(topEdge),
      topFill: isGlass ? 'rgba(156,180,196,0.38)' : adjustHex(topCol, 1.08),
      sidePts: sideWing ? toPts(sideWing) : null,
      sideFill: adjustHex(config.materials.sidePanels.color, 0.78),
      facets,
      supports,
      ledLine,
      ledColor: config.led.color,
      isGlass,
    };
  }, [config]);

  return (
    <svg
      viewBox="0 0 160 96"
      className="w-full h-24 bg-[var(--bg-secondary)] rounded-sm border border-[var(--border-subtle)]"
      aria-hidden="true"
    >
      {/* Subtle studio floor ellipse */}
      <ellipse cx="80" cy="78" rx="56" ry="12" fill="var(--border-subtle)" />

      {/* LED floor/plinth glow */}
      {svgData.ledLine && (
        <line
          x1={svgData.ledLine.x1}
          y1={svgData.ledLine.y1}
          x2={svgData.ledLine.x2}
          y2={svgData.ledLine.y2}
          stroke={svgData.ledColor}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeOpacity="0.65"
        />
      )}

      {/* Desk/Table structural legs/pedestals */}
      {svgData.supports.map((s, i) => (
        <polygon
          key={i}
          points={s.pts}
          fill={s.fill}
          stroke="#0D0F12"
          strokeWidth="0.6"
        />
      ))}

      {/* Side Wing */}
      {svgData.sidePts && (
        <polygon
          points={svgData.sidePts}
          fill={svgData.sideFill}
          stroke="#0D0F12"
          strokeWidth="0.6"
        />
      )}

      {/* Front Polygonal Facets */}
      {svgData.facets.map((f, idx) => (
        <polygon
          key={idx}
          points={f.pts}
          fill={f.fill}
          stroke="#0F1114"
          strokeWidth="0.55"
        />
      ))}

      {/* Top Slab Edge & Surface */}
      <polygon
        points={svgData.topEdgePts}
        fill={svgData.topFill}
        stroke="#0F1114"
        strokeWidth="0.5"
      />
      <polygon
        points={svgData.topPts}
        fill={svgData.topFill}
        stroke={svgData.isGlass ? '#8CB4CC' : '#181B20'}
        strokeWidth="0.7"
      />
    </svg>
  );
}
