import { Fragment, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  ClipboardList,
  Crosshair,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  Layers,
  PenLine,
  RotateCcw,
  Ruler,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { useTranslation } from '@/src/i18n/useTranslation';
import {
  buildSingleComponentViews,
  computeMainSheetLayout,
  generateTechnicalDrawingBundle,
} from '@/src/lib/drawings/drawingEngine';
import {
  formatDrawingDimensionMm,
  getOrientedPaperDimensionsMm,
} from '@/src/lib/drawings/drawingUnits';
import {
  generateBillOfMaterials,
  generateManufacturingDocumentation,
} from '@/src/lib/drawings/manufacturingDocs';
import { downloadTechnicalDrawingPdf } from '@/src/lib/drawings/pdfExporter';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import {
  DrawingViewTab,
  DrawingUnit,
  ManualAnnotationItem,
  PaperOrientation,
  PaperSize,
} from '@/src/types/technicalDrawing';
import {
  AnnotationPickTarget,
  CadSheetSvgRenderer,
  PickedModelPoint,
  buildComponentSheetPlacements,
  buildExplodedSheetPlacement,
} from './CadSheetSvgRenderer';

const UNITS: DrawingUnit[] = ['mm', 'cm', 'm', 'in'];
const PAPER_SIZES: PaperSize[] = ['A4', 'A3', 'A2', 'A1'];
const SCALE_DENOMS = [5, 10, 15, 20, 25, 30, 50];

export function TechnicalDrawingsWorkspace() {
  const config = useConfiguratorStore((s) => s.config);
  const td = useConfiguratorStore((s) => s.technicalDrawing);
  const updateTechnicalDrawing = useConfiguratorStore((s) => s.updateTechnicalDrawing);
  const updateDrawingTitleBlock = useConfiguratorStore((s) => s.updateDrawingTitleBlock);
  const toggleExplodedComponentVisibility = useConfiguratorStore(
    (s) => s.toggleExplodedComponentVisibility
  );
  const addManualAnnotation = useConfiguratorStore((s) => s.addManualAnnotation);
  const updateManualAnnotation = useConfiguratorStore((s) => s.updateManualAnnotation);
  const removeManualAnnotation = useConfiguratorStore((s) => s.removeManualAnnotation);
  const resetTechnicalDrawingSettings = useConfiguratorStore(
    (s) => s.resetTechnicalDrawingSettings
  );

  const { t, isRtl } = useTranslation();
  const tdText = t.technicalDrawings;

  const [controlsOpenMobile, setControlsOpenMobile] = useState(false);
  const [sidebarSection, setSidebarSection] = useState<
    'sheet' | 'annotations' | 'titleblock' | 'export'
  >('sheet');
  const [pickActive, setPickActive] = useState(false);
  const [pickTargetView, setPickTargetView] = useState<AnnotationPickTarget>('front');
  const [pickKind, setPickKind] = useState<ManualAnnotationItem['kind']>('horizontal');
  const [pickLabel, setPickLabel] = useState('');
  const [firstPickedPoint, setFirstPickedPoint] = useState<PickedModelPoint | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const bundle = useMemo(
    () =>
      generateTechnicalDrawingBundle(config, {
        showHiddenLines: td.showHiddenLines,
        isometricWireframe: td.isometricWireframe,
        explodeSpacing: td.explodeSpacing,
        hiddenExplodedIds: td.hiddenExplodedIds,
        manualAnnotations: td.manualAnnotations,
      }),
    [
      config,
      td.showHiddenLines,
      td.isometricWireframe,
      td.explodeSpacing,
      td.hiddenExplodedIds,
      td.manualAnnotations,
    ]
  );

  const mainSheetLayout = useMemo(
    () => computeMainSheetLayout(bundle, td),
    [bundle, td]
  );

  const paperDims = useMemo(
    () => getOrientedPaperDimensionsMm(td.paperSize, td.orientation),
    [td.paperSize, td.orientation]
  );

  const selectedComponent = useMemo(() => {
    const found = bundle.registry.components.find((c) => c.id === td.selectedComponentId);
    return found ?? bundle.registry.components[0] ?? null;
  }, [bundle.registry.components, td.selectedComponentId]);

  const componentViews = useMemo(() => {
    if (!selectedComponent) return null;
    return buildSingleComponentViews(selectedComponent, td.showHiddenLines);
  }, [selectedComponent, td.showHiddenLines]);

  const componentPlacements = useMemo(() => {
    if (!componentViews) return [];
    return buildComponentSheetPlacements(
      paperDims.widthMm,
      paperDims.heightMm,
      mainSheetLayout.marginMm,
      componentViews
    );
  }, [paperDims, mainSheetLayout.marginMm, componentViews]);

  const explodedPlacement = useMemo(
    () =>
      buildExplodedSheetPlacement(
        paperDims.widthMm,
        paperDims.heightMm,
        mainSheetLayout.marginMm,
        bundle.exploded
      ),
    [paperDims, mainSheetLayout.marginMm, bundle.exploded]
  );

  const bomItems = useMemo(() => generateBillOfMaterials(bundle.registry), [bundle.registry]);

  const docsReport = useMemo(
    () => generateManufacturingDocumentation(config, bundle.registry, td),
    [config, bundle.registry, td]
  );

  const groupedBom = useMemo(() => {
    if (td.bomGroupBy === 'none') {
      return [{ groupTitle: null as string | null, items: bomItems }];
    }
    const map = new Map<string, typeof bomItems>();
    for (const item of bomItems) {
      const key =
        td.bomGroupBy === 'category'
          ? tdText.componentCategories[item.category] ?? item.category
          : `${item.materialName} (${item.finish})`;
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }
    return Array.from(map.entries()).map(([groupTitle, items]) => ({ groupTitle, items }));
  }, [bomItems, td.bomGroupBy, tdText.componentCategories]);

  const handlePickPointMm = (pt: PickedModelPoint) => {
    if (!firstPickedPoint) {
      setFirstPickedPoint(pt);
      return;
    }
    const defaultOffset = pickKind === 'leader' ? 0 : 110;
    addManualAnnotation({
      viewId: pt.viewId,
      kind: pickKind,
      x1Mm: firstPickedPoint.xMm,
      y1Mm: firstPickedPoint.yMm,
      x2Mm: pt.xMm,
      y2Mm: pt.yMm,
      offsetMm: defaultOffset,
      label: pickLabel.trim(),
    });
    setFirstPickedPoint(null);
    setPickLabel('');
    setPickActive(false);
  };

  const handleExportPdf = () => {
    setIsExportingPdf(true);
    try {
      downloadTechnicalDrawingPdf(config, td);
    } finally {
      setTimeout(() => setIsExportingPdf(false), 300);
    }
  };

  const TABS: Array<{ id: DrawingViewTab; label: string; Icon: typeof Ruler }> = [
    { id: 'orthographic', label: tdText.tabs.orthographic, Icon: Ruler },
    { id: 'component', label: tdText.tabs.component, Icon: Box },
    { id: 'exploded', label: tdText.tabs.exploded, Icon: Layers },
    { id: 'bom', label: tdText.tabs.bom, Icon: FileSpreadsheet },
    { id: 'documentation', label: tdText.tabs.documentation, Icon: ClipboardList },
  ];

  const overallNominalSummary = `OVERALL NOMINAL: ${formatDrawingDimensionMm(
    bundle.registry.overallDimensionsMm.widthMm,
    td.unit
  )} × ${formatDrawingDimensionMm(
    bundle.registry.overallDimensionsMm.heightMm,
    td.unit
  )} × ${formatDrawingDimensionMm(
    bundle.registry.overallDimensionsMm.depthMm,
    td.unit
  )} ${td.unit.toUpperCase()}  |  SCALE ${mainSheetLayout.scaleLabel}`;

  const renderControlsSidebarContent = () => (
    <div className="flex flex-col h-full min-h-0">
      {/* Sidebar Sub-Section Selector */}
      <div className="grid grid-cols-4 border-b border-[var(--border-default)] bg-[var(--bg-secondary)] shrink-0">
        {(
          [
            { id: 'sheet', label: tdText.sidebarTabs.sheet },
            { id: 'annotations', label: tdText.sidebarTabs.annotations },
            { id: 'titleblock', label: tdText.sidebarTabs.titleBlock },
            { id: 'export', label: tdText.sidebarTabs.export },
          ] as const
        ).map((sec) => {
          const active = sidebarSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => setSidebarSection(sec.id)}
              className={`py-2.5 px-1 text-[11px] font-medium border-b-2 transition-colors truncate ${
                active
                  ? 'border-[var(--accent)] text-[var(--text-primary)] bg-[var(--bg-sidebar)] font-semibold'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {sec.label}
            </button>
          );
        })}
      </div>

      {/* Scrollable Controls */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-4">
        {sidebarSection === 'sheet' && (
          <>
            {/* Drawing Units */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                {tdText.controls.units}
              </label>
              <div className="grid grid-cols-4 gap-1 p-1 rounded border border-[var(--border-default)] bg-[var(--bg-secondary)]">
                {UNITS.map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() =>
                      updateTechnicalDrawing((d) => ({ ...d, unit: u }))
                    }
                    className={`py-1.5 text-xs font-mono-tabular rounded-sm transition-colors ${
                      td.unit === u
                        ? 'bg-[var(--bg-active)] text-[var(--accent)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            {/* Paper Size & Orientation */}
            <div className="space-y-2">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                {tdText.controls.paperFormat}
              </label>
              <div className="grid grid-cols-4 gap-1">
                {PAPER_SIZES.map((ps) => (
                  <button
                    key={ps}
                    type="button"
                    onClick={() =>
                      updateTechnicalDrawing((d) => ({ ...d, paperSize: ps }))
                    }
                    className={`py-1.5 text-xs font-mono-tabular rounded border transition-colors ${
                      td.paperSize === ps
                        ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)] font-semibold'
                        : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {ps}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1">
                {(['landscape', 'portrait'] as PaperOrientation[]).map((ori) => (
                  <button
                    key={ori}
                    type="button"
                    onClick={() =>
                      updateTechnicalDrawing((d) => ({ ...d, orientation: ori }))
                    }
                    className={`py-1.5 text-xs rounded border transition-colors ${
                      td.orientation === ori
                        ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)] font-semibold'
                        : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {ori === 'landscape'
                      ? tdText.controls.landscape
                      : tdText.controls.portrait}
                  </button>
                ))}
              </div>
            </div>

            {/* Engineering Scale */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  {tdText.controls.scale}
                </label>
                <span className="font-mono-tabular text-xs font-semibold text-[var(--accent)]">
                  {mainSheetLayout.scaleLabel}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1">
                {(['auto', 'manual'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() =>
                      updateTechnicalDrawing((d) => ({ ...d, scaleMode: mode }))
                    }
                    className={`py-1.5 text-xs rounded border transition-colors ${
                      td.scaleMode === mode
                        ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)] font-semibold'
                        : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {mode === 'auto' ? tdText.controls.autoScale : tdText.controls.manualScale}
                  </button>
                ))}
              </div>
              {td.scaleMode === 'manual' && (
                <div className="grid grid-cols-4 gap-1">
                  {SCALE_DENOMS.map((den) => (
                    <button
                      key={den}
                      type="button"
                      onClick={() =>
                        updateTechnicalDrawing((d) => ({ ...d, manualScaleDenom: den }))
                      }
                      className={`py-1 text-[11px] font-mono-tabular rounded border ${
                        td.manualScaleDenom === den
                          ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)] font-semibold'
                          : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                      }`}
                    >
                      1:{den}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Projection Standard */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                {tdText.controls.projectionStandard}
              </label>
              <div className="grid grid-cols-2 gap-1">
                {(['third-angle', 'first-angle'] as const).map((std) => (
                  <button
                    key={std}
                    type="button"
                    onClick={() => updateDrawingTitleBlock({ projectionStandard: std })}
                    className={`py-1.5 px-2 text-[11px] rounded border transition-colors ${
                      td.titleBlock.projectionStandard === std
                        ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)] font-semibold'
                        : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {std === 'third-angle'
                      ? tdText.controls.thirdAngle
                      : tdText.controls.firstAngle}
                  </button>
                ))}
              </div>
            </div>

            {/* Display Toggles */}
            <div className="space-y-2 pt-2 border-t border-[var(--border-default)]">
              <label className="flex items-center justify-between gap-2 text-xs text-[var(--text-primary)] cursor-pointer">
                <span>{tdText.controls.showDimensions}</span>
                <input
                  type="checkbox"
                  checked={td.showDimensions}
                  onChange={(e) =>
                    updateTechnicalDrawing((d) => ({
                      ...d,
                      showDimensions: e.target.checked,
                    }))
                  }
                  className="accent-[var(--accent)] w-4 h-4"
                />
              </label>
              <label className="flex items-center justify-between gap-2 text-xs text-[var(--text-primary)] cursor-pointer">
                <span>{tdText.controls.showHiddenLines}</span>
                <input
                  type="checkbox"
                  checked={td.showHiddenLines}
                  onChange={(e) =>
                    updateTechnicalDrawing((d) => ({
                      ...d,
                      showHiddenLines: e.target.checked,
                    }))
                  }
                  className="accent-[var(--accent)] w-4 h-4"
                />
              </label>
              <label className="flex items-center justify-between gap-2 text-xs text-[var(--text-primary)] cursor-pointer">
                <span>{tdText.controls.isometricWireframe}</span>
                <input
                  type="checkbox"
                  checked={td.isometricWireframe}
                  onChange={(e) =>
                    updateTechnicalDrawing((d) => ({
                      ...d,
                      isometricWireframe: e.target.checked,
                    }))
                  }
                  className="accent-[var(--accent)] w-4 h-4"
                />
              </label>
            </div>

            {/* Overall Verified Envelope Summary */}
            <div className="p-3 rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] space-y-1.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                {tdText.controls.verifiedEnvelope}
              </div>
              <div className="font-mono-tabular dir-ltr text-xs font-semibold text-[var(--text-primary)]">
                {formatDrawingDimensionMm(bundle.registry.overallDimensionsMm.widthMm, td.unit)} ×{' '}
                {formatDrawingDimensionMm(bundle.registry.overallDimensionsMm.heightMm, td.unit)} ×{' '}
                {formatDrawingDimensionMm(bundle.registry.overallDimensionsMm.depthMm, td.unit)}{' '}
                {td.unit}
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                {bundle.registry.components.length} {tdText.controls.componentsCount}
              </div>
            </div>
          </>
        )}

        {sidebarSection === 'annotations' && (
          <div className="space-y-3">
            <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
              {tdText.annotations.description}
            </p>

            {/* Target View */}
            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
                {tdText.annotations.targetView}
              </label>
              <div className="grid grid-cols-3 gap-1">
                {(['front', 'side', 'top'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => {
                      setPickTargetView(v);
                      setFirstPickedPoint(null);
                    }}
                    className={`py-1.5 text-xs rounded border ${
                      pickTargetView === v
                        ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)] font-semibold'
                        : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {tdText.annotations.views[v]}
                  </button>
                ))}
              </div>
            </div>

            {/* Kind */}
            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
                {tdText.annotations.kind}
              </label>
              <div className="grid grid-cols-2 gap-1">
                {(['horizontal', 'vertical', 'aligned', 'leader'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setPickKind(k)}
                    className={`py-1.5 text-[11px] rounded border ${
                      pickKind === k
                        ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)] font-semibold'
                        : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {tdText.annotations.kinds[k]}
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Note Label */}
            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
                {tdText.annotations.customLabel}
              </label>
              <input
                type="text"
                value={pickLabel}
                onChange={(e) => setPickLabel(e.target.value)}
                placeholder={tdText.annotations.labelPlaceholder}
                className="w-full bg-[var(--bg-input)] border border-[var(--border-input)] rounded px-2.5 py-1.5 text-xs text-[var(--text-input)] focus:border-[var(--border-input-focus)] focus:outline-none"
              />
            </div>

            {/* Interactive Pick Mode Button */}
            <button
              type="button"
              onClick={() => {
                if (td.activeTab !== 'orthographic') {
                  updateTechnicalDrawing((d) => ({ ...d, activeTab: 'orthographic' }));
                }
                setFirstPickedPoint(null);
                setPickActive((prev) => !prev);
              }}
              className={`w-full flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded border transition-colors ${
                pickActive
                  ? 'bg-amber-600 text-white border-amber-700'
                  : 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)] hover:bg-[var(--accent-hover)]'
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>
                {pickActive
                  ? firstPickedPoint
                    ? tdText.annotations.clickSecondPoint
                    : tdText.annotations.clickFirstPoint
                  : tdText.annotations.pickPointsBtn}
              </span>
            </button>

            {pickActive && (
              <div className="flex items-center justify-between text-[11px] p-2 rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]">
                <span>
                  {firstPickedPoint
                    ? `P1: (${firstPickedPoint.xMm}, ${firstPickedPoint.yMm}) mm`
                    : tdText.annotations.pickHint}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPickActive(false);
                    setFirstPickedPoint(null);
                  }}
                  className="text-[var(--accent)] font-medium"
                >
                  {tdText.annotations.cancel}
                </button>
              </div>
            )}

            {/* Existing Manual Annotations List */}
            <div className="pt-2 border-t border-[var(--border-default)] space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                {tdText.annotations.listTitle} ({td.manualAnnotations.length})
              </div>
              {td.manualAnnotations.length === 0 ? (
                <div className="text-[11px] text-[var(--text-muted)] py-3 text-center border border-dashed border-[var(--border-default)] rounded">
                  {tdText.annotations.empty}
                </div>
              ) : (
                <div className="space-y-2">
                  {td.manualAnnotations.map((ann) => (
                    <div
                      key={ann.id}
                      className="p-2.5 rounded border border-[var(--border-default)] bg-[var(--bg-card)] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[var(--text-primary)]">
                          {tdText.annotations.views[ann.viewId]} ·{' '}
                          {tdText.annotations.kinds[ann.kind]}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeManualAnnotation(ann.id)}
                          aria-label={tdText.annotations.remove}
                          className="p-1 text-[var(--text-secondary)] hover:text-[var(--danger)]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={ann.label}
                        onChange={(e) =>
                          updateManualAnnotation(ann.id, { label: e.target.value })
                        }
                        placeholder={tdText.annotations.autoMeasuredPlaceholder}
                        className="w-full bg-[var(--bg-input)] border border-[var(--border-input)] rounded px-2 py-1 text-[11px] text-[var(--text-input)]"
                      />
                      <div className="flex items-center gap-2 text-[10px] text-[var(--text-secondary)]">
                        <span>{tdText.annotations.offset}:</span>
                        <input
                          type="range"
                          min={-280}
                          max={280}
                          step={10}
                          value={ann.offsetMm}
                          onChange={(e) =>
                            updateManualAnnotation(ann.id, {
                              offsetMm: Number(e.target.value),
                            })
                          }
                          className="studio-slider flex-1"
                        />
                        <span className="font-mono-tabular w-11 text-end">
                          {ann.offsetMm}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {sidebarSection === 'titleblock' && (
          <div className="space-y-2.5">
            {(
              [
                { key: 'companyName', label: tdText.titleBlock.company },
                { key: 'productName', label: tdText.titleBlock.product },
                { key: 'drawingTitle', label: tdText.titleBlock.drawingTitle },
                { key: 'drawingNumber', label: tdText.titleBlock.drawingNumber },
                { key: 'revision', label: tdText.titleBlock.revision },
                { key: 'dateIso', label: tdText.titleBlock.date },
                { key: 'drawnBy', label: tdText.titleBlock.drawnBy },
              ] as const
            ).map((field) => (
              <div key={field.key} className="space-y-1">
                <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
                  {field.label}
                </label>
                <input
                  type="text"
                  value={td.titleBlock[field.key]}
                  onChange={(e) =>
                    updateDrawingTitleBlock({ [field.key]: e.target.value })
                  }
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-input)] rounded px-2.5 py-1.5 text-xs text-[var(--text-input)] focus:border-[var(--border-input-focus)] focus:outline-none"
                />
              </div>
            ))}

            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
                {tdText.titleBlock.generalNotes}
              </label>
              <textarea
                rows={3}
                value={td.titleBlock.generalNotes}
                onChange={(e) =>
                  updateDrawingTitleBlock({ generalNotes: e.target.value })
                }
                className="w-full bg-[var(--bg-input)] border border-[var(--border-input)] rounded px-2.5 py-1.5 text-xs text-[var(--text-input)] focus:border-[var(--border-input-focus)] focus:outline-none resize-y"
              />
            </div>
          </div>
        )}

        {sidebarSection === 'export' && (
          <div className="space-y-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {tdText.export.sectionsTitle}
            </div>
            <div className="space-y-2">
              {(
                [
                  { key: 'includeMainSheet', label: tdText.export.secMain },
                  { key: 'includeComponentSheets', label: tdText.export.secComponents },
                  { key: 'includeExplodedSheet', label: tdText.export.secExploded },
                  { key: 'includeBomAndDocs', label: tdText.export.secBom },
                ] as const
              ).map((item) => (
                <label
                  key={item.key}
                  className="flex items-center justify-between gap-2 text-xs text-[var(--text-primary)] p-2 rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] cursor-pointer"
                >
                  <span>{item.label}</span>
                  <input
                    type="checkbox"
                    checked={td.pdfSections[item.key]}
                    onChange={(e) =>
                      updateTechnicalDrawing((d) => ({
                        ...d,
                        pdfSections: {
                          ...d.pdfSections,
                          [item.key]: e.target.checked,
                        },
                      }))
                    }
                    className="accent-[var(--accent)] w-4 h-4"
                  />
                </label>
              ))}
            </div>

            <div className="p-2.5 rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[11px] text-[var(--text-secondary)] leading-relaxed">
              {tdText.export.vectorNote}
            </div>

            <button
              type="button"
              onClick={resetTechnicalDrawingSettings}
              className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{tdText.export.resetSettings}</span>
            </button>
          </div>
        )}
      </div>

      {/* Primary Vector PDF Export Action */}
      <div className="p-3.5 border-t border-[var(--border-default)] bg-[var(--bg-secondary)] shrink-0">
        <button
          type="button"
          onClick={handleExportPdf}
          disabled={
            isExportingPdf ||
            (!td.pdfSections.includeMainSheet &&
              !td.pdfSections.includeComponentSheets &&
              !td.pdfSections.includeExplodedSheet &&
              !td.pdfSections.includeBomAndDocs)
          }
          className="w-full flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-semibold rounded bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-40 transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>
            {isExportingPdf
              ? tdText.export.exportingBtn
              : `${tdText.export.exportPdfBtn} (${td.paperSize})`}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-workspace)] overflow-hidden">
      {/* Top Engineering Tab Strip */}
      <div className="shrink-0 bg-[var(--bg-sidebar)] border-b border-[var(--border-default)] px-3 lg:px-5 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1">
          {TABS.map(({ id, label, Icon }) => {
            const active = td.activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() =>
                  updateTechnicalDrawing((d) => ({ ...d, activeTab: id }))
                }
                className={`inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border-b-2 whitespace-nowrap transition-colors ${
                  active
                    ? 'border-[var(--accent)] text-[var(--text-primary)] font-semibold'
                    : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    active ? 'text-[var(--accent)]' : ''
                  }`}
                />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Mobile/Tablet Controls Trigger + Quick PDF Button */}
        <div className="flex items-center gap-2 shrink-0 py-1.5">
          <button
            type="button"
            onClick={() => setControlsOpenMobile(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-primary)]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>{tdText.controls.settingsBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            className="hidden sm:inline-flex lg:hidden items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-[var(--accent)] text-[var(--accent-contrast)]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{tdText.export.exportPdfShort}</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 flex min-h-0 relative overflow-hidden">
        {/* Desktop Engineering Controls Sidebar */}
        <aside className="hidden lg:flex flex-col w-[320px] shrink-0 border-e border-[var(--border-default)] bg-[var(--bg-sidebar)] min-h-0">
          {renderControlsSidebarContent()}
        </aside>

        {/* Mobile/Tablet Controls Slide Drawer */}
        {controlsOpenMobile && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <button
              type="button"
              onClick={() => setControlsOpenMobile(false)}
              aria-label={t.workspace.closeDrawer}
              className="flex-1 bg-black/45"
            />
            <aside
              dir={isRtl ? 'rtl' : 'ltr'}
              className="w-[320px] max-w-[88vw] h-full bg-[var(--bg-sidebar)] border-s border-[var(--border-default)] shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-default)] bg-[var(--bg-secondary)]">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                  {tdText.controls.settingsBtn}
                </span>
                <button
                  type="button"
                  onClick={() => setControlsOpenMobile(false)}
                  className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0">{renderControlsSidebarContent()}</div>
            </aside>
          </div>
        )}

        {/* Active Engineering Tab Content */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
          {td.activeTab === 'orthographic' && (
            <div className="flex-1 min-h-0 relative">
              <CadSheetSvgRenderer
                paperWidthMm={mainSheetLayout.paperWidthMm}
                paperHeightMm={mainSheetLayout.paperHeightMm}
                marginMm={mainSheetLayout.marginMm}
                titleBlock={td.titleBlock}
                scaleLabel={mainSheetLayout.scaleLabel}
                unit={td.unit}
                pageNumber={1}
                totalPages={1}
                sheetSubtitle="ORTHOGRAPHIC & ISOMETRIC GENERAL ARRANGEMENT"
                placements={mainSheetLayout.placements}
                showDimensions={td.showDimensions}
                overallSummaryText={overallNominalSummary}
                pickMode={{
                  active: pickActive,
                  targetView: pickTargetView,
                  firstPoint: firstPickedPoint,
                }}
                onPickPointMm={handlePickPointMm}
                zoomInLabel={tdText.viewer.zoomIn}
                zoomOutLabel={tdText.viewer.zoomOut}
                fitViewLabel={tdText.viewer.fitSheet}
              />
            </div>
          )}

          {td.activeTab === 'component' && (
            <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
              {/* Component Registry Selector & Metadata Column */}
              <div className="w-full lg:w-[320px] shrink-0 border-b lg:border-b-0 lg:border-e border-[var(--border-default)] bg-[var(--bg-sidebar)] flex flex-col max-h-[42%] lg:max-h-none min-h-0">
                <div className="px-3.5 py-2.5 border-b border-[var(--border-default)] bg-[var(--bg-secondary)] flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {tdText.components.registryTitle}
                  </span>
                  <span className="font-mono-tabular text-[11px] text-[var(--text-secondary)]">
                    {bundle.registry.components.length}
                  </span>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[var(--border-default)]">
                  {bundle.registry.components.map((comp) => {
                    const active = selectedComponent?.id === comp.id;
                    return (
                      <button
                        key={comp.id}
                        type="button"
                        onClick={() =>
                          updateTechnicalDrawing((d) => ({
                            ...d,
                            selectedComponentId: comp.id,
                          }))
                        }
                        className={`w-full text-start px-3.5 py-2.5 transition-colors flex items-start justify-between gap-2 ${
                          active
                            ? 'bg-[var(--bg-active)]'
                            : 'hover:bg-[var(--bg-card-hover)]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-tabular text-[11px] font-semibold text-[var(--accent)]">
                              {comp.partCode}
                            </span>
                            <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                              {comp.name}
                            </span>
                          </div>
                          <div className="font-mono-tabular dir-ltr text-[11px] text-[var(--text-secondary)] mt-0.5">
                            {formatDrawingDimensionMm(comp.widthMm, td.unit)} ×{' '}
                            {formatDrawingDimensionMm(comp.heightMm, td.unit)} ×{' '}
                            {formatDrawingDimensionMm(comp.depthMm, td.unit)} {td.unit}
                          </div>
                        </div>
                        <span className="font-mono-tabular text-[11px] text-[var(--text-secondary)] shrink-0">
                          ×{comp.quantity}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Component Engineering Metadata Card */}
                {selectedComponent && (
                  <div className="border-t border-[var(--border-default)] bg-[var(--bg-secondary)] p-3.5 space-y-2 max-h-[250px] overflow-y-auto shrink-0">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tabular text-xs font-semibold text-[var(--accent)]">
                        {selectedComponent.partCode}
                      </span>
                      <span className="text-[11px] text-[var(--text-secondary)]">
                        {tdText.componentCategories[selectedComponent.category]}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
                      <div>
                        <span className="text-[var(--text-secondary)] block">
                          {tdText.components.thickness}
                        </span>
                        <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                          {selectedComponent.thicknessKnown &&
                          selectedComponent.thicknessMm !== null
                            ? formatDrawingDimensionMm(
                                selectedComponent.thicknessMm,
                                td.unit,
                                true
                              )
                            : tdText.components.unspecified}
                        </span>
                      </div>
                      <div>
                        <span className="text-[var(--text-secondary)] block">
                          {tdText.components.material}
                        </span>
                        <span className="font-medium text-[var(--text-primary)] truncate block">
                          {selectedComponent.materialName}
                        </span>
                      </div>
                      <div>
                        <span className="text-[var(--text-secondary)] block">
                          {tdText.components.finish}
                        </span>
                        <span className="text-[var(--text-primary)]">
                          {selectedComponent.finish}
                        </span>
                      </div>
                      <div>
                        <span className="text-[var(--text-secondary)] block">
                          {tdText.components.area}
                        </span>
                        <span className="font-mono-tabular text-[var(--text-primary)]">
                          {selectedComponent.areaM2 !== null
                            ? `${selectedComponent.areaM2} m²`
                            : tdText.components.unspecified}
                        </span>
                      </div>
                    </div>

                    <div className="text-[11px] text-[var(--text-secondary)] pt-1 border-t border-[var(--border-default)]">
                      <span className="font-semibold text-[var(--text-primary)]">
                        {tdText.components.bendsLabel}:{' '}
                      </span>
                      {selectedComponent.bendInfo.note}
                    </div>

                    {selectedComponent.trueShapeEdges.length > 0 && (
                      <div className="text-[10px] font-mono-tabular dir-ltr text-[var(--text-secondary)] pt-1 border-t border-[var(--border-default)]">
                        {selectedComponent.trueShapeEdges.map((edge) => (
                          <div key={edge.index} className="flex justify-between">
                            <span>Edge {edge.index + 1}</span>
                            <span>
                              {formatDrawingDimensionMm(edge.lengthMm, td.unit, true)} ·{' '}
                              {edge.internalAngleDeg}°
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="text-[11px] text-[var(--text-secondary)]">
                      {selectedComponent.manufacturingNotes}
                    </div>
                  </div>
                )}
              </div>

              {/* Single Component Multi-View CAD Sheet */}
              <div className="flex-1 min-w-0 min-h-0">
                {selectedComponent && (
                  <CadSheetSvgRenderer
                    paperWidthMm={paperDims.widthMm}
                    paperHeightMm={paperDims.heightMm}
                    marginMm={mainSheetLayout.marginMm}
                    titleBlock={{
                      ...td.titleBlock,
                      drawingTitle: `${selectedComponent.partCode} — ${selectedComponent.name}`,
                    }}
                    scaleLabel="VAR / NTS"
                    unit={td.unit}
                    pageNumber={1}
                    totalPages={1}
                    sheetSubtitle={`COMPONENT DETAIL: ${selectedComponent.partCode} · ${selectedComponent.name.toUpperCase()}`}
                    placements={componentPlacements}
                    showDimensions={td.showDimensions}
                    overallSummaryText={`${selectedComponent.partCode}  |  QTY ${selectedComponent.quantity}  |  ${
                      selectedComponent.thicknessKnown &&
                      selectedComponent.thicknessMm !== null
                        ? `THK ${formatDrawingDimensionMm(
                            selectedComponent.thicknessMm,
                            td.unit,
                            true
                          )}`
                        : 'THK UNSPECIFIED'
                    }`}
                    zoomInLabel={tdText.viewer.zoomIn}
                    zoomOutLabel={tdText.viewer.zoomOut}
                    fitViewLabel={tdText.viewer.fitSheet}
                  />
                )}
              </div>
            </div>
          )}

          {td.activeTab === 'exploded' && (
            <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
              {/* Exploded Controls + Callout Parts List */}
              <div className="w-full lg:w-[320px] shrink-0 border-b lg:border-b-0 lg:border-e border-[var(--border-default)] bg-[var(--bg-sidebar)] flex flex-col max-h-[42%] lg:max-h-none min-h-0">
                <div className="p-3.5 border-b border-[var(--border-default)] bg-[var(--bg-secondary)] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {tdText.exploded.spacingLabel}
                    </span>
                    <span className="font-mono-tabular text-[var(--accent)] font-semibold">
                      {td.explodeSpacing.toFixed(2)}×
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.3}
                    max={2.0}
                    step={0.05}
                    value={td.explodeSpacing}
                    onChange={(e) =>
                      updateTechnicalDrawing((d) => ({
                        ...d,
                        explodeSpacing: Number(e.target.value),
                      }))
                    }
                    className="studio-slider w-full"
                  />
                </div>

                {/* Assembly Limitation Disclosure */}
                <div className="px-3.5 py-2.5 border-b border-[var(--border-default)] bg-[var(--bg-card)] text-[11px] text-[var(--text-secondary)] flex items-start gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                  <span>{tdText.exploded.limitationNotice}</span>
                </div>

                {/* Callout Parts List with Visibility Toggles */}
                <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[var(--border-default)]">
                  {bundle.registry.components.map((comp) => {
                    const hidden = td.hiddenExplodedIds.includes(comp.id);
                    const selected = td.selectedComponentId === comp.id;
                    return (
                      <div
                        key={comp.id}
                        className={`px-3.5 py-2 flex items-start justify-between gap-2 transition-colors ${
                          selected
                            ? 'bg-[var(--bg-active)]'
                            : 'hover:bg-[var(--bg-card-hover)]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            updateTechnicalDrawing((d) => ({
                              ...d,
                              selectedComponentId: comp.id,
                            }))
                          }
                          className="text-start min-w-0 flex-1"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-mono-tabular text-[11px] font-bold text-[var(--accent)]">
                              #{comp.calloutNumber}
                            </span>
                            <span className="font-mono-tabular text-[10px] text-[var(--text-secondary)]">
                              {comp.partCode}
                            </span>
                            <span
                              className={`text-xs font-medium truncate ${
                                hidden
                                  ? 'line-through text-[var(--text-muted)]'
                                  : 'text-[var(--text-primary)]'
                              }`}
                            >
                              {comp.name}
                            </span>
                          </div>
                          <div className="text-[10.5px] text-[var(--text-secondary)] mt-0.5 truncate">
                            {comp.assemblyRelationshipNote}
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleExplodedComponentVisibility(comp.id)}
                          title={hidden ? tdText.exploded.showPart : tdText.exploded.hidePart}
                          aria-label={
                            hidden ? tdText.exploded.showPart : tdText.exploded.hidePart
                          }
                          className="p-1.5 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] shrink-0"
                        >
                          {hidden ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Exploded Isometric Sheet */}
              <div className="flex-1 min-w-0 min-h-0">
                <CadSheetSvgRenderer
                  paperWidthMm={paperDims.widthMm}
                  paperHeightMm={paperDims.heightMm}
                  marginMm={mainSheetLayout.marginMm}
                  titleBlock={td.titleBlock}
                  scaleLabel="EXPLODED"
                  unit={td.unit}
                  pageNumber={1}
                  totalPages={1}
                  sheetSubtitle="EXPLODED ASSEMBLY & CALLOUT SCHEDULE"
                  placements={[explodedPlacement]}
                  showDimensions={false}
                  highlightedComponentId={td.selectedComponentId}
                  onSelectComponentId={(id) =>
                    updateTechnicalDrawing((d) => ({ ...d, selectedComponentId: id }))
                  }
                  zoomInLabel={tdText.viewer.zoomIn}
                  zoomOutLabel={tdText.viewer.zoomOut}
                  fitViewLabel={tdText.viewer.fitSheet}
                />
              </div>
            </div>
          )}

          {td.activeTab === 'bom' && (
            <div className="flex-1 min-h-0 overflow-y-auto p-4 lg:p-6 space-y-6">
              {/* BOM Header + Grouping Filter */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                    {tdText.bom.title}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {tdText.bom.subtitle}
                  </p>
                </div>

                <div className="flex items-center gap-1 p-1 rounded border border-[var(--border-default)] bg-[var(--bg-sidebar)]">
                  {(
                    [
                      { id: 'none', label: tdText.bom.groupAll },
                      { id: 'category', label: tdText.bom.groupCategory },
                      { id: 'material', label: tdText.bom.groupMaterial },
                    ] as const
                  ).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() =>
                        updateTechnicalDrawing((d) => ({ ...d, bomGroupBy: g.id }))
                      }
                      className={`px-2.5 py-1 text-xs rounded-sm transition-colors ${
                        td.bomGroupBy === g.id
                          ? 'bg-[var(--bg-active)] text-[var(--accent)] font-semibold'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* BOM Table */}
              <div className="rounded border border-[var(--border-default)] bg-[var(--bg-sidebar)] overflow-x-auto">
                <table className="w-full text-start border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-default)] bg-[var(--bg-secondary)] text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                      <th className="py-2.5 px-3 text-start">#</th>
                      <th className="py-2.5 px-3 text-start">{tdText.bom.colId}</th>
                      <th className="py-2.5 px-3 text-start">{tdText.bom.colName}</th>
                      <th className="py-2.5 px-3 text-start">{tdText.bom.colCategory}</th>
                      <th className="py-2.5 px-3 text-end">{tdText.bom.colQty}</th>
                      <th className="py-2.5 px-3 text-start">
                        {tdText.bom.colDims} ({td.unit})
                      </th>
                      <th className="py-2.5 px-3 text-start">{tdText.bom.colThickness}</th>
                      <th className="py-2.5 px-3 text-start">{tdText.bom.colMaterial}</th>
                      <th className="py-2.5 px-3 text-start">{tdText.bom.colArea}</th>
                      <th className="py-2.5 px-3 text-start">{tdText.bom.colNotes}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupedBom.map((group) => (
                      <Fragment key={group.groupTitle ?? 'all'}>
                        {group.groupTitle && (
                          <tr
                            key={`grp-${group.groupTitle}`}
                            className="bg-[var(--bg-card)] border-b border-[var(--border-default)]"
                          >
                            <td
                              colSpan={10}
                              className="py-2 px-3 text-xs font-semibold text-[var(--accent)]"
                            >
                              {group.groupTitle} ({group.items.length})
                            </td>
                          </tr>
                        )}
                        {group.items.map((row) => (
                          <tr
                            key={row.partId}
                            className="border-b border-[var(--border-default)] hover:bg-[var(--bg-card-hover)] transition-colors"
                          >
                            <td className="py-2.5 px-3 font-mono-tabular text-[var(--text-secondary)]">
                              {row.calloutNumber}
                            </td>
                            <td className="py-2.5 px-3 font-mono-tabular font-semibold text-[var(--accent)]">
                              {row.partCode}
                            </td>
                            <td className="py-2.5 px-3 font-medium text-[var(--text-primary)]">
                              {row.partName}
                            </td>
                            <td className="py-2.5 px-3 text-[var(--text-secondary)]">
                              {tdText.componentCategories[row.category]}
                            </td>
                            <td className="py-2.5 px-3 font-mono-tabular text-end font-semibold text-[var(--text-primary)]">
                              {row.quantity}
                            </td>
                            <td className="py-2.5 px-3 font-mono-tabular dir-ltr text-[var(--text-primary)] whitespace-nowrap">
                              {formatDrawingDimensionMm(row.widthMm, td.unit)} ×{' '}
                              {formatDrawingDimensionMm(row.heightMm, td.unit)} ×{' '}
                              {formatDrawingDimensionMm(row.depthMm, td.unit)}
                            </td>
                            <td className="py-2.5 px-3 font-mono-tabular whitespace-nowrap">
                              {row.thicknessMm !== null ? (
                                <span className="text-[var(--text-primary)]">
                                  {formatDrawingDimensionMm(row.thicknessMm, td.unit, true)}
                                </span>
                              ) : (
                                <span className="text-[var(--text-muted)]">
                                  {tdText.components.unspecified}
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-[var(--text-primary)]">
                              <div>{row.materialName}</div>
                              <div className="text-[10.5px] text-[var(--text-secondary)]">
                                {row.finish}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 font-mono-tabular text-[var(--text-primary)]">
                              {row.areaM2 !== null ? `${row.areaM2} m²` : '—'}
                            </td>
                            <td className="py-2.5 px-3 text-[11px] text-[var(--text-secondary)] max-w-[260px]">
                              {row.notes}
                            </td>
                          </tr>
                        ))}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Material Schedule & Thickness Schedule */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <div className="rounded border border-[var(--border-default)] bg-[var(--bg-sidebar)] p-4 space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    {tdText.bom.materialScheduleTitle}
                  </h3>
                  <div className="space-y-2">
                    {docsReport.materialSchedule.map((m) => (
                      <div
                        key={`${m.materialId}-${m.finish}`}
                        className="flex items-center justify-between gap-3 p-2.5 rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-xs"
                      >
                        <div>
                          <div className="font-semibold text-[var(--text-primary)]">
                            {m.materialName}
                          </div>
                          <div className="text-[11px] text-[var(--text-secondary)]">
                            {m.finish}
                            {m.thicknessesMm.length > 0 &&
                              ` · ${m.thicknessesMm
                                .map((th) => formatDrawingDimensionMm(th, td.unit, true))
                                .join(', ')}`}
                          </div>
                        </div>
                        <div className="text-end font-mono-tabular">
                          <div className="font-semibold text-[var(--text-primary)]">
                            {m.totalQuantity} {tdText.bom.pcs}
                          </div>
                          <div className="text-[11px] text-[var(--text-secondary)]">
                            {m.totalAreaM2 !== null ? `${m.totalAreaM2} m²` : '—'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded border border-[var(--border-default)] bg-[var(--bg-sidebar)] p-4 space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    {tdText.bom.thicknessScheduleTitle}
                  </h3>
                  <div className="space-y-2">
                    {docsReport.thicknessSchedule.map((ts) => (
                      <div
                        key={ts.thicknessLabel}
                        className="flex items-center justify-between gap-3 p-2.5 rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-xs"
                      >
                        <div>
                          <div className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                            {ts.verified && ts.thicknessMm !== null
                              ? formatDrawingDimensionMm(ts.thicknessMm, td.unit, true)
                              : tdText.components.unspecified}
                          </div>
                          <div className="font-mono-tabular text-[11px] text-[var(--text-secondary)]">
                            {ts.partCodes.join(', ')}
                          </div>
                        </div>
                        <span className="font-mono-tabular text-xs font-semibold text-[var(--text-primary)]">
                          {ts.totalParts} {tdText.bom.pcs}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {td.activeTab === 'documentation' && (
            <div className="flex-1 min-h-0 overflow-y-auto p-4 lg:p-6 space-y-5 max-w-5xl">
              {/* Editable User Manufacturing Notes */}
              <section className="rounded border border-[var(--border-default)] bg-[var(--bg-sidebar)] p-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  <PenLine className="w-4 h-4 text-[var(--accent)]" />
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    {tdText.docs.userNotesTitle}
                  </h2>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  {tdText.docs.userNotesHint}
                </p>
                <textarea
                  rows={4}
                  value={td.manufacturingNotes}
                  onChange={(e) =>
                    updateTechnicalDrawing((d) => ({
                      ...d,
                      manufacturingNotes: e.target.value,
                    }))
                  }
                  placeholder={tdText.docs.userNotesPlaceholder}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-input)] rounded px-3 py-2 text-xs text-[var(--text-input)] focus:border-[var(--border-input-focus)] focus:outline-none resize-y"
                />
              </section>

              {/* 3-Column Separation: Verified vs User-Defined vs Unavailable */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* 1. Verified Model Data */}
                <section className="rounded border border-[var(--border-default)] bg-[var(--bg-sidebar)] p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                      {tdText.docs.verifiedTitle}
                    </h3>
                  </div>
                  <div className="space-y-2 text-xs">
                    {docsReport.verifiedDataList.map((item) => (
                      <div
                        key={item.key}
                        className="p-2 rounded border border-[var(--border-default)] bg-[var(--bg-card)]"
                      >
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          {item.key}
                        </div>
                        <div className="font-mono-tabular font-medium text-[var(--text-primary)] mt-0.5">
                          {item.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* 2. User-Defined Manufacturing Data */}
                <section className="rounded border border-[var(--border-default)] bg-[var(--bg-sidebar)] p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[var(--accent)] shrink-0" />
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                      {tdText.docs.userDefinedTitle}
                    </h3>
                  </div>
                  <div className="space-y-2 text-xs">
                    {docsReport.userDefinedDataList.map((item) => (
                      <div
                        key={item.key}
                        className="p-2 rounded border border-[var(--border-default)] bg-[var(--bg-card)]"
                      >
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          {item.key}
                        </div>
                        <div className="font-medium text-[var(--text-primary)] mt-0.5 break-words">
                          {item.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* 3. Unavailable Manufacturing Data */}
                <section className="rounded border border-[var(--border-default)] bg-[var(--bg-sidebar)] p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                      {tdText.docs.unavailableTitle}
                    </h3>
                  </div>
                  <div className="space-y-2 text-xs">
                    {docsReport.unavailableDataList.map((item) => (
                      <div
                        key={item.item}
                        className="p-2 rounded border border-[var(--border-default)] bg-[var(--bg-card)]"
                      >
                        <div className="font-semibold text-[var(--text-primary)]">
                          {item.item}
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                          {item.reason}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Branding & LED Channel Specifications */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <section className="rounded border border-[var(--border-default)] bg-[var(--bg-sidebar)] p-4 space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    {tdText.docs.ledTitle}
                  </h3>
                  {docsReport.lightingSpecs.enabled ? (
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 rounded bg-[var(--bg-card)] border border-[var(--border-default)]">
                        <span className="text-[11px] text-[var(--text-secondary)] block">
                          {tdText.docs.ledPlacement}
                        </span>
                        <span className="font-medium text-[var(--text-primary)]">
                          {docsReport.lightingSpecs.position}
                        </span>
                      </div>
                      <div className="p-2 rounded bg-[var(--bg-card)] border border-[var(--border-default)]">
                        <span className="text-[11px] text-[var(--text-secondary)] block">
                          {tdText.docs.ledStripWidth}
                        </span>
                        <span className="font-mono-tabular font-medium text-[var(--text-primary)]">
                          {formatDrawingDimensionMm(
                            docsReport.lightingSpecs.stripWidthMm ?? 0,
                            td.unit,
                            true
                          )}
                        </span>
                      </div>
                      <div className="p-2 rounded bg-[var(--bg-card)] border border-[var(--border-default)]">
                        <span className="text-[11px] text-[var(--text-secondary)] block">
                          {tdText.docs.ledEstLength}
                        </span>
                        <span className="font-mono-tabular font-medium text-[var(--text-primary)]">
                          {formatDrawingDimensionMm(
                            docsReport.lightingSpecs.estimatedTotalLengthMm ?? 0,
                            td.unit,
                            true
                          )}
                        </span>
                      </div>
                      <div className="p-2 rounded bg-[var(--bg-card)] border border-[var(--border-default)]">
                        <span className="text-[11px] text-[var(--text-secondary)] block">
                          {tdText.docs.ledElectrical}
                        </span>
                        <span className="text-amber-500 font-medium">
                          {tdText.components.unspecified}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-[var(--text-secondary)]">
                      {tdText.docs.ledDisabled}
                    </div>
                  )}
                </section>

                <section className="rounded border border-[var(--border-default)] bg-[var(--bg-sidebar)] p-4 space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    {tdText.docs.brandingTitle} ({docsReport.brandingSpecs.length})
                  </h3>
                  {docsReport.brandingSpecs.length === 0 ? (
                    <div className="text-xs text-[var(--text-secondary)]">
                      {tdText.docs.noBranding}
                    </div>
                  ) : (
                    <div className="space-y-2 text-xs">
                      {docsReport.brandingSpecs.map((b) => (
                        <div
                          key={b.id}
                          className="p-2 rounded border border-[var(--border-default)] bg-[var(--bg-card)] flex items-center justify-between gap-2"
                        >
                          <div>
                            <div className="font-semibold text-[var(--text-primary)]">
                              {b.name} ({b.style})
                            </div>
                            <div className="text-[11px] text-[var(--text-secondary)]">
                              {b.surfaceId} · {b.materialName}
                            </div>
                          </div>
                          <div className="text-end font-mono-tabular text-[11px] text-[var(--text-primary)]">
                            <div>{b.sizeText}</div>
                            {b.extrusionDepthMm !== null && (
                              <div className="text-[var(--text-secondary)]">
                                +{b.extrusionDepthMm} mm
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
