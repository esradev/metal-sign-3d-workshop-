import assert from 'node:assert/strict';
import { FURNITURE_PRESETS, cloneConfig } from '@/src/data/presets';
import { TRANSLATIONS } from '@/src/i18n/translations';
import { buildComponentRegistrySnapshot } from '@/src/lib/drawings/componentRegistry';
import {
  buildSingleComponentViews,
  computeMainSheetLayout,
  createDefaultTechnicalDrawingSettings,
  generateTechnicalDrawingBundle,
} from '@/src/lib/drawings/drawingEngine';
import {
  convertMmToUnit,
  formatDrawingDimensionMm,
  getOrientedPaperDimensionsMm,
} from '@/src/lib/drawings/drawingUnits';
import {
  generateBillOfMaterials,
  generateManufacturingDocumentation,
} from '@/src/lib/drawings/manufacturingDocs';
import { generateTechnicalDrawingPdf } from '@/src/lib/drawings/pdfExporter';
import { SavedDesign } from '@/src/types/configurator';
import { PaperOrientation, PaperSize } from '@/src/types/technicalDrawing';

function runTest(name: string, fn: () => void) {
  try {
    fn();
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.error(`FAIL: ${name}`);
    throw err;
  }
}

function collectKeys(obj: unknown, prefix = ''): string[] {
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) {
    return [prefix];
  }
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const nextPrefix = prefix ? `${prefix}.${k}` : k;
    keys.push(...collectKeys(v, nextPrefix));
  }
  return keys.sort();
}

// 1. Overall Dimensions across Counter, Desk-Open, Table-Pedestal
runTest('Overall dimensions match across counter, desk-open, and table-pedestal presets', () => {
  const counter = cloneConfig(FURNITURE_PRESETS[0].config);
  const desk = cloneConfig(
    FURNITURE_PRESETS.find((p) => p.config.category === 'office-desk')!.config
  );
  const table = cloneConfig(
    FURNITURE_PRESETS.find((p) => p.config.category === 'polygonal-table')!.config
  );

  for (const cfg of [counter, desk, table]) {
    const snap = buildComponentRegistrySnapshot(cfg);
    assert.equal(snap.overallDimensionsMm.widthMm, cfg.dimensions.width * 10);
    assert.equal(snap.overallDimensionsMm.heightMm, cfg.dimensions.height * 10);
    assert.equal(snap.overallDimensionsMm.depthMm, cfg.dimensions.depth * 10);
    assert.ok(snap.overallDimensionsMm.actualBoundingWidthMm >= cfg.dimensions.width * 10 - 2);
    assert.ok(snap.overallDimensionsMm.actualBoundingHeightMm >= cfg.dimensions.height * 10 - 2);
  }
});

// 2. Component Registry ID uniqueness, completeness, and non-duplication
runTest('Component registry IDs and partCodes are unique and non-empty', () => {
  for (const preset of FURNITURE_PRESETS.slice(0, 6)) {
    const snap = buildComponentRegistrySnapshot(preset.config);
    assert.ok(snap.components.length >= 3, `Preset ${preset.id} must yield >=3 components`);
    const ids = new Set(snap.components.map((c) => c.id));
    const codes = new Set(snap.components.map((c) => c.partCode));
    assert.equal(ids.size, snap.components.length, `Duplicate component IDs in ${preset.id}`);
    assert.equal(codes.size, snap.components.length, `Duplicate partCodes in ${preset.id}`);
  }
});

// 3. Known vs Unknown (null) thickness honesty
runTest('Known plate thicknesses (22mm/16mm/26mm) and unknown hollow envelopes (null) are accurately marked', () => {
  const counter = cloneConfig(FURNITURE_PRESETS[0].config);
  const snapCounter = buildComponentRegistrySnapshot(counter);

  const fp0 = snapCounter.components.find((c) => c.id === 'front-panel-0');
  assert.ok(fp0);
  assert.equal(fp0.thicknessKnown, true);
  assert.equal(fp0.thicknessMm, 22);

  const sideLeft = snapCounter.components.find((c) => c.id === 'side-left');
  if (sideLeft) {
    assert.equal(sideLeft.thicknessKnown, true);
    assert.equal(sideLeft.thicknessMm, 26);
  }

  const base = snapCounter.components.find((c) => c.id === 'base');
  assert.ok(base);
  assert.equal(base.thicknessKnown, false);
  assert.equal(base.thicknessMm, null);

  const desk = cloneConfig(
    FURNITURE_PRESETS.find((p) => p.config.category === 'office-desk')!.config
  );
  const snapDesk = buildComponentRegistrySnapshot(desk);
  const deskPanel0 = snapDesk.components.find((c) => c.id === 'front-panel-0');
  if (deskPanel0) {
    assert.equal(deskPanel0.thicknessKnown, true);
    assert.equal(deskPanel0.thicknessMm, 16);
  }
});

// 4. Orthographic Projection Mathematical Consistency (zero perspective distortion)
runTest('Orthographic Front/Side/Top projections share exact aligned bounding spans', () => {
  const cfg = cloneConfig(FURNITURE_PRESETS[2].config); // royal-facet
  const td = createDefaultTechnicalDrawingSettings(cfg.projectName);
  const bundle = generateTechnicalDrawingBundle(cfg, {
    showHiddenLines: true,
    isometricWireframe: false,
    explodeSpacing: 1,
    hiddenExplodedIds: [],
    manualAnnotations: [],
  });

  // Front X span === Top X span
  assert.ok(
    Math.abs(bundle.front.boundsMm.width - bundle.top.boundsMm.width) < 1.5,
    `Front width ${bundle.front.boundsMm.width} vs Top width ${bundle.top.boundsMm.width}`
  );
  // Front Y span === Side Y span
  assert.ok(
    Math.abs(bundle.front.boundsMm.height - bundle.side.boundsMm.height) < 1.5,
    `Front height ${bundle.front.boundsMm.height} vs Side height ${bundle.side.boundsMm.height}`
  );
  // Top height (Z) === Side width (Z)
  assert.ok(
    Math.abs(bundle.top.boundsMm.height - bundle.side.boundsMm.width) < 1.5,
    `Top depth ${bundle.top.boundsMm.height} vs Side depth ${bundle.side.boundsMm.width}`
  );

  const layout = computeMainSheetLayout(bundle, td);
  const frontPl = layout.placements.find((p) => p.view.viewId === 'front')!;
  const topPl = layout.placements.find((p) => p.view.viewId === 'top')!;
  const sidePl = layout.placements.find((p) => p.view.viewId === 'side')!;

  // Sheet X of model X=0 must match between Front and Top!
  assert.ok(Math.abs(frontPl.sheetOriginXMm - topPl.sheetOriginXMm) < 0.05);
  // Sheet Y of model Y=0 must match between Front and Side!
  assert.ok(Math.abs(frontPl.sheetOriginYMm - sidePl.sheetOriginYMm) < 0.05);
});

// 5. Inclined panels, per-panel overrides, and True-Shape edge metrics
runTest('Inclined panels and per-panel overrides propagate into registry, true-shape edges, and dimensions', () => {
  const cfg = cloneConfig(FURNITURE_PRESETS[0].config);
  cfg.geometry.panelAngleDeg = 18;
  cfg.materials.panelOverrides[1] = {
    depthOffsetCm: 4,
    angleOffsetDeg: 6,
  };

  const snap = buildComponentRegistrySnapshot(cfg);
  const fp1 = snap.components.find((c) => c.id === 'front-panel-1');
  assert.ok(fp1);
  assert.ok(fp1.trueShapeOutlineMm.length >= 3);
  assert.equal(fp1.trueShapeEdges.length, fp1.trueShapeOutlineMm.length);

  const angleSum = fp1.trueShapeEdges.reduce((acc, e) => acc + e.internalAngleDeg, 0);
  const expectedSum = (fp1.trueShapeEdges.length - 2) * 180;
  assert.ok(
    Math.abs(angleSum - expectedSum) < 1.5,
    `Polygon internal angles sum ${angleSum} expected ~${expectedSum}`
  );

  const views = buildSingleComponentViews(fp1, true);
  assert.ok(views.trueShape !== null, 'Angled/polygonal front panel must generate trueShape view');
});

// 6. Unit conversion accuracy without mutating model data
runTest('Unit conversions (mm, cm, m, in) preserve canonical mm model without mutation', () => {
  const cfg = cloneConfig(FURNITURE_PRESETS[0].config);
  const beforeJson = JSON.stringify(cfg);

  assert.equal(convertMmToUnit(2400, 'mm'), 2400);
  assert.equal(convertMmToUnit(2400, 'cm'), 240);
  assert.equal(convertMmToUnit(2400, 'm'), 2.4);
  assert.ok(Math.abs(convertMmToUnit(254, 'in') - 10) < 0.001);

  assert.equal(formatDrawingDimensionMm(2400, 'mm', true), '2400 mm');
  assert.equal(formatDrawingDimensionMm(2400, 'cm', true), '240 cm');
  assert.equal(formatDrawingDimensionMm(2400, 'm', true), '2.400 m');
  assert.equal(formatDrawingDimensionMm(254, 'in', true), '10.00 in');

  buildComponentRegistrySnapshot(cfg);
  assert.equal(JSON.stringify(cfg), beforeJson);
});

// 7. Exploded assembly offsets & component hiding
runTest('Exploded assembly scales separation and omits hidden components cleanly', () => {
  const cfg = cloneConfig(FURNITURE_PRESETS[0].config);
  const full = generateTechnicalDrawingBundle(cfg, {
    showHiddenLines: false,
    isometricWireframe: false,
    explodeSpacing: 1.0,
    hiddenExplodedIds: [],
    manualAnnotations: [],
  });
  const wide = generateTechnicalDrawingBundle(cfg, {
    showHiddenLines: false,
    isometricWireframe: false,
    explodeSpacing: 1.8,
    hiddenExplodedIds: ['countertop'],
    manualAnnotations: [],
  });

  assert.ok(wide.exploded.boundsMm.height > full.exploded.boundsMm.height * 0.9);
  assert.ok(!wide.exploded.callouts.some((c) => c.componentId === 'countertop'));
  assert.equal(
    wide.exploded.callouts.length,
    full.exploded.callouts.length - 1
  );
});

// 8. Pure-vector multi-page PDF generation across A4/A3/A2/A1 and Portrait/Landscape
runTest('Pure-vector PDF exporter produces valid multi-page PDFs across A4/A3/A2/A1', () => {
  const cfg = cloneConfig(FURNITURE_PRESETS[0].config);
  const sizes: PaperSize[] = ['A4', 'A3', 'A2', 'A1'];
  const orientations: PaperOrientation[] = ['landscape', 'portrait'];

  for (const paperSize of sizes) {
    for (const orientation of orientations) {
      const td = createDefaultTechnicalDrawingSettings(cfg.projectName);
      td.paperSize = paperSize;
      td.orientation = orientation;
      const doc = generateTechnicalDrawingPdf(cfg, td);

      const expectedDim = getOrientedPaperDimensionsMm(paperSize, orientation);
      const pageSize = doc.internal.pageSize;
      assert.ok(Math.abs(pageSize.getWidth() - expectedDim.widthMm) < 0.6);
      assert.ok(Math.abs(pageSize.getHeight() - expectedDim.heightMm) < 0.6);

      const pageCount = doc.getNumberOfPages();
      assert.ok(pageCount >= 4, `Expected >=4 PDF pages for ${paperSize}, got ${pageCount}`);

      const pdfStr = doc.output('datauristring');
      assert.ok(pdfStr.startsWith('data:application/pdf'));
      const rawAscii = doc.output();
      assert.ok(rawAscii.startsWith('%PDF-'));
    }
  }
});

// 9. SavedDesign & TechnicalDrawingSettings JSON serialization round-trip + Unavailable Data Honesty
runTest('SavedDesign + TechnicalDrawingSettings survive JSON round-trip and BOM/Docs preserve honest data separation', () => {
  const cfg = cloneConfig(FURNITURE_PRESETS[7].config);
  const td = createDefaultTechnicalDrawingSettings(cfg.projectName);
  td.unit = 'in';
  td.manufacturingNotes = 'TIG weld interior corners; grind exterior flush.';
  td.manualAnnotations.push({
    id: 'ann-test-1',
    viewId: 'front',
    kind: 'horizontal',
    x1Mm: -500,
    y1Mm: 100,
    x2Mm: 500,
    y2Mm: 100,
    offsetMm: 120,
    label: '',
  });

  const saved: SavedDesign = {
    id: 'design-test',
    name: cfg.projectName,
    updatedAt: new Date().toISOString(),
    category: cfg.category,
    config: cfg,
    technicalDrawing: td,
  };

  const reloaded = JSON.parse(JSON.stringify(saved)) as SavedDesign;
  assert.equal(reloaded.technicalDrawing?.unit, 'in');
  assert.equal(reloaded.technicalDrawing?.manualAnnotations.length, 1);

  const bundle = generateTechnicalDrawingBundle(reloaded.config, {
    showHiddenLines: td.showHiddenLines,
    isometricWireframe: td.isometricWireframe,
    explodeSpacing: td.explodeSpacing,
    hiddenExplodedIds: td.hiddenExplodedIds,
    manualAnnotations: td.manualAnnotations,
  });

  // Manual horizontal annotation between -500 and +500 must measure 1000 mm
  const manualDim = bundle.front.dimensions.find((d) => d.id === 'ann-test-1');
  assert.ok(manualDim);
  assert.equal(manualDim.valueMm, 1000);

  const bom = generateBillOfMaterials(bundle.registry);
  assert.ok(bom.length >= 4);

  const docs = generateManufacturingDocumentation(reloaded.config, bundle.registry, td);
  assert.ok(docs.verifiedDataList.length >= 4);
  assert.ok(docs.userDefinedDataList.length >= 3);
  assert.ok(docs.unavailableDataList.length >= 5);
});

// 10. Recursive EN / FA / AR Translation Parity Check
runTest('EN, FA, and AR translation schemas have 100% recursive key parity', () => {
  const enKeys = collectKeys(TRANSLATIONS.en);
  const faKeys = collectKeys(TRANSLATIONS.fa);
  const arKeys = collectKeys(TRANSLATIONS.ar);

  assert.deepEqual(faKeys, enKeys, 'FA translation keys diverged from EN');
  assert.deepEqual(arKeys, enKeys, 'AR translation keys diverged from EN');
});

console.log('ALL 10 TECHNICAL DRAWING VERIFICATION TESTS PASSED.');
