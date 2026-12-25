import { formatDrawingDimensionMm } from './drawingUnits';
import { FurnitureConfig } from '@/src/types/furniture';
import {
  BomLineItem,
  ComponentRegistrySnapshot,
  ManufacturingDocumentationReport,
  TechnicalDrawingSettings,
} from '@/src/types/technicalDrawing';

export function generateBillOfMaterials(
  registry: ComponentRegistrySnapshot
): BomLineItem[] {
  return registry.components.map((c) => ({
    partId: c.id,
    partCode: c.partCode,
    calloutNumber: c.calloutNumber,
    partName: c.name,
    category: c.category,
    quantity: c.quantity,
    widthMm: c.widthMm,
    heightMm: c.heightMm,
    depthMm: c.depthMm,
    thicknessMm: c.thicknessKnown ? c.thicknessMm : null,
    materialId: c.materialId,
    materialName: c.materialName,
    finish: c.finish,
    areaM2: c.areaM2,
    notes: c.manufacturingNotes,
  }));
}

export function generateManufacturingDocumentation(
  config: FurnitureConfig,
  registry: ComponentRegistrySnapshot,
  settings: TechnicalDrawingSettings
): ManufacturingDocumentationReport {
  const unit = settings.unit;
  const bom = generateBillOfMaterials(registry);

  // Material schedule
  const matMap = new Map<
    string,
    {
      materialId: string;
      materialName: string;
      finish: string;
      componentCount: number;
      totalQuantity: number;
      totalAreaM2: number;
      hasArea: boolean;
      thicknesses: Set<number>;
    }
  >();

  for (const item of bom) {
    const key = `${item.materialId}|${item.materialName}`;
    const existing = matMap.get(key) ?? {
      materialId: item.materialId,
      materialName: item.materialName,
      finish: item.finish,
      componentCount: 0,
      totalQuantity: 0,
      totalAreaM2: 0,
      hasArea: false,
      thicknesses: new Set<number>(),
    };
    existing.componentCount += 1;
    existing.totalQuantity += item.quantity;
    if (item.areaM2 !== null) {
      existing.totalAreaM2 += item.areaM2 * item.quantity;
      existing.hasArea = true;
    }
    if (item.thicknessMm !== null) {
      existing.thicknesses.add(item.thicknessMm);
    }
    matMap.set(key, existing);
  }

  const materialSchedule = [...matMap.values()].map((m) => ({
    materialId: m.materialId,
    materialName: m.materialName,
    finish: m.finish,
    componentCount: m.componentCount,
    totalQuantity: m.totalQuantity,
    totalAreaM2: m.hasArea ? Math.round(m.totalAreaM2 * 100) / 100 : null,
    thicknessesMm: [...m.thicknesses].sort((a, b) => a - b),
  }));

  // Thickness schedule
  const thkMap = new Map<string, { thicknessMm: number | null; codes: string[]; count: number; verified: boolean }>();
  for (const item of bom) {
    const key = item.thicknessMm !== null ? `${item.thicknessMm}` : 'UNSPECIFIED';
    const cur = thkMap.get(key) ?? {
      thicknessMm: item.thicknessMm,
      codes: [],
      count: 0,
      verified: item.thicknessMm !== null,
    };
    cur.codes.push(item.partCode);
    cur.count += item.quantity;
    thkMap.set(key, cur);
  }

  const thicknessSchedule = [...thkMap.values()]
    .sort((a, b) => {
      if (a.thicknessMm === null) return 1;
      if (b.thicknessMm === null) return -1;
      return b.thicknessMm - a.thicknessMm;
    })
    .map((t) => ({
      thicknessLabel:
        t.thicknessMm !== null
          ? formatDrawingDimensionMm(t.thicknessMm, unit, true)
          : 'Unspecified (Envelope / Solid)',
      thicknessMm: t.thicknessMm,
      partCodes: t.codes,
      totalParts: t.count,
      verified: t.verified,
    }));

  // Branding specifications
  const brandingSpecs = (config.branding ?? [])
    .filter((b) => b.visible)
    .map((b) => ({
      id: b.id,
      name: b.type === 'text' ? `"${b.text.trim()}"` : b.name,
      type: b.type,
      surfaceId: b.surfaceId,
      style: b.style,
      positionText: `X ${formatDrawingDimensionMm(b.position.xCm * 10, unit, true)}, Y ${formatDrawingDimensionMm(b.position.yCm * 10, unit, true)}, Offset ${b.position.offsetMm} mm, Rot ${b.rotationDeg}°`,
      sizeText: `Font/Scale ${formatDrawingDimensionMm(b.fontSizeCm * 10, unit, true)} (${b.scale.widthScale}×${b.scale.heightScale})`,
      extrusionDepthMm:
        b.style === 'raised-3d' || b.style === 'metallic-3d' || b.style === 'backlit'
          ? b.extrusionDepthMm
          : null,
      materialName: b.material.name,
    }));

  // Lighting specs
  const ledComp = registry.components.find((c) => c.id === 'led-channel');
  const lightingSpecs = {
    enabled: config.led.enabled,
    position: config.led.enabled ? config.led.position : null,
    colorHex: config.led.enabled ? config.led.color : null,
    stripWidthMm: config.led.enabled ? config.led.stripWidthMm : null,
    estimatedTotalLengthMm:
      ledComp && ledComp.trueShapeEdges[0]
        ? Math.round(ledComp.trueShapeEdges[0].lengthMm)
        : null,
    electricalSpecsAvailable: false,
  };

  // Overall specs
  const overallSpecs = [
    { label: 'Nominal Width', valueMm: registry.overallDimensionsMm.widthMm },
    { label: 'Nominal Height', valueMm: registry.overallDimensionsMm.heightMm },
    { label: 'Nominal Depth', valueMm: registry.overallDimensionsMm.depthMm },
    {
      label: 'Actual Envelope Width',
      valueMm: registry.overallDimensionsMm.actualBoundingWidthMm,
    },
    {
      label: 'Actual Envelope Height',
      valueMm: registry.overallDimensionsMm.actualBoundingHeightMm,
    },
    {
      label: 'Actual Envelope Depth',
      valueMm: registry.overallDimensionsMm.actualBoundingDepthMm,
    },
    {
      label: 'Countertop Thickness',
      valueMm: config.dimensions.countertopThickness * 10,
    },
    {
      label: 'Countertop Overhang',
      valueMm: config.dimensions.countertopOverhang * 10,
    },
    { label: 'Base Height', valueMm: config.dimensions.baseHeight * 10 },
    { label: 'Panel Reveal Gap', valueMm: config.finishing.panelGapMm },
    { label: 'Corner Edge Bevel', valueMm: config.geometry.cornerBevelMm },
  ];

  // Three explicit provenance classifications
  const verifiedDataList: Array<{ key: string; value: string }> = [
    {
      key: 'Overall Nominal Dimensions (W × H × D)',
      value: `${formatDrawingDimensionMm(registry.overallDimensionsMm.widthMm, unit)} × ${formatDrawingDimensionMm(registry.overallDimensionsMm.heightMm, unit)} × ${formatDrawingDimensionMm(registry.overallDimensionsMm.depthMm, unit)} ${unit}`,
    },
    {
      key: 'Actual Outer Envelope (with overhangs/facets)',
      value: `${formatDrawingDimensionMm(registry.overallDimensionsMm.actualBoundingWidthMm, unit)} × ${formatDrawingDimensionMm(registry.overallDimensionsMm.actualBoundingHeightMm, unit)} × ${formatDrawingDimensionMm(registry.overallDimensionsMm.actualBoundingDepthMm, unit)} ${unit}`,
    },
    {
      key: 'Component Count & Part Registry',
      value: `${registry.components.length} components (${bom.reduce((a, b) => a + b.quantity, 0)} total parts)`,
    },
    {
      key: 'Countertop Profile & Thickness',
      value: `${config.geometry.countertopProfile}, ${formatDrawingDimensionMm(config.dimensions.countertopThickness * 10, unit, true)}`,
    },
    {
      key: 'Front Facade Plate Thickness & Reveal Gap',
      value: `${registry.components.find((c) => c.category === 'FRONT_DECORATIVE_PANEL')?.thicknessMm ?? 'N/A'} mm envelope, ${config.finishing.panelGapMm} mm gap`,
    },
    {
      key: 'Surface Materials & Finishes',
      value: materialSchedule.map((m) => m.materialName).join(', '),
    },
  ];

  const userDefinedDataList: Array<{ key: string; value: string }> = [
    { key: 'Company / Studio', value: settings.titleBlock.companyName || 'Not entered' },
    { key: 'Product / Project Name', value: settings.titleBlock.productName || config.projectName },
    { key: 'Drawing Number & Revision', value: `${settings.titleBlock.drawingNumber} / Rev ${settings.titleBlock.revision}` },
    { key: 'Author / Drafter', value: settings.titleBlock.drawnBy || 'Not entered' },
    { key: 'Manual Annotations', value: `${settings.manualAnnotations.length} user annotation(s)` },
    {
      key: 'Manufacturing Notes',
      value: settings.manufacturingNotes.trim() || 'No user manufacturing notes entered',
    },
  ];

  const unavailableDataList: Array<{ item: string; reason: string }> = [
    {
      item: 'Sheet Metal Gauge & Hollow Core Wall Thickness',
      reason: 'Procedural 3D geometry defines outer plate envelopes (e.g. 22 mm folded facade depth, 36 mm core), not sheet-metal material gauge.',
    },
    {
      item: 'Bend Radius, K-Factor & Bend Allowance / Deduction',
      reason: 'Polygonal folds use chamfered geometric surfaces without sheet-metal forming parameters.',
    },
    {
      item: 'Welds, Fasteners, Brackets & Drawer Slide Hardware',
      reason: 'Mechanical joinery and hardware SKUs are not represented in the parametric configuration.',
    },
    {
      item: 'Dimensional Fabrication Tolerances (e.g. ISO 2768)',
      reason: 'No tolerance class or +/- deviation values exist in the model; specify explicitly in user notes if required.',
    },
    {
      item: 'LED Electrical Specifications (Voltage, Wattage, Driver)',
      reason: 'Only strip routing, width (mm), and color are configured; power supply and thermal specs are absent.',
    },
    {
      item: 'Stock Sheet Utilization & Cutting Nesting Waste',
      reason: 'Raw sheet stock dimensions and nesting rules are not configured, so waste percentages are intentionally omitted.',
    },
  ];

  return {
    overallSpecs,
    materialSchedule,
    thicknessSchedule,
    brandingSpecs,
    lightingSpecs,
    verifiedDataList,
    userDefinedDataList,
    unavailableDataList,
  };
}
