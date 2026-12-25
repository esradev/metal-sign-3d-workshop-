import { useMemo, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { ColorPicker } from '@/src/components/ui/ColorPicker';
import { MaterialSwatch } from '@/src/components/ui/MaterialSwatch';
import { SegmentedControl } from '@/src/components/ui/SegmentedControl';
import { Slider } from '@/src/components/ui/Slider';
import { useTranslation } from '@/src/i18n/useTranslation';
import {
  calculateFurnitureMetrics,
  resolvePanelMaterial,
} from '@/src/lib/geometry/polygonGenerator';
import { MATERIAL_PRESET_LIST, cloneMaterial } from '@/src/lib/materials/materialPresets';
import { formatCmValue } from '@/src/lib/units';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import { MaterialCategory, MaterialSpec } from '@/src/types/furniture';

const PROP_MAT_FILTERS: Array<'all' | MaterialCategory> = [
  'all',
  'metal',
  'painted-metal',
  'wood',
  'stone',
];

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2 py-1.5 border-b border-[var(--border-subtle)] last:border-b-0 text-xs">
      <span className="text-[var(--text-secondary)]">{label}</span>
      <span className="font-mono-tabular dir-ltr text-[var(--text-primary)]">
        {value}
      </span>
    </div>
  );
}

export function PropertiesSidebar() {
  const [matFilter, setMatFilter] = useState<'all' | MaterialCategory>('all');
  const config = useConfiguratorStore((s) => s.config);
  const unit = useConfiguratorStore((s) => s.unit);
  const selectedPart = useConfiguratorStore((s) => s.selectedPart);
  const setUnit = useConfiguratorStore((s) => s.setUnit);
  const setSelectedPart = useConfiguratorStore((s) => s.setSelectedPart);
  const setPanelOverride = useConfiguratorStore((s) => s.setPanelOverride);
  const clearPanelOverride = useConfiguratorStore((s) => s.clearPanelOverride);
  const setComponentMaterial = useConfiguratorStore((s) => s.setComponentMaterial);
  const { t, getMaterialName, getPartLabel } = useTranslation();

  const metrics = useMemo(() => calculateFurnitureMetrics(config), [config]);

  const filteredMaterials = useMemo(
    () =>
      matFilter === 'all'
        ? MATERIAL_PRESET_LIST
        : MATERIAL_PRESET_LIST.filter((m) => m.category === matFilter),
    [matFilter]
  );

  const fmt = (cm: number) => formatCmValue(cm, unit, t.units);

  const selectedPanelIndex =
    selectedPart && selectedPart.startsWith('front-panel-')
      ? Number(selectedPart.replace('front-panel-', ''))
      : null;

  const getSelectedPartInfo = (): {
    title: string;
    material: MaterialSpec;
    onApplyMaterial: (mat: MaterialSpec) => void;
  } | null => {
    if (!selectedPart) return null;

    if (selectedPanelIndex !== null) {
      return {
        title: getPartLabel(selectedPart),
        material: resolvePanelMaterial(selectedPanelIndex, config),
        onApplyMaterial: (mat) =>
          setPanelOverride(selectedPanelIndex, { material: cloneMaterial(mat) }),
      };
    }

    if (selectedPart === 'countertop') {
      return {
        title: getPartLabel('countertop'),
        material: config.materials.countertop,
        onApplyMaterial: (mat) => setComponentMaterial('countertop', cloneMaterial(mat)),
      };
    }

    if (selectedPart === 'side-left' || selectedPart === 'side-right') {
      return {
        title: getPartLabel(selectedPart),
        material: config.materials.sidePanels,
        onApplyMaterial: (mat) => setComponentMaterial('sidePanels', cloneMaterial(mat)),
      };
    }

    if (selectedPart === 'base') {
      return {
        title: getPartLabel('base'),
        material: config.materials.base,
        onApplyMaterial: (mat) => setComponentMaterial('base', cloneMaterial(mat)),
      };
    }

    if (selectedPart === 'core') {
      return {
        title: getPartLabel('core'),
        material: config.materials.core,
        onApplyMaterial: (mat) => setComponentMaterial('core', cloneMaterial(mat)),
      };
    }

    return null;
  };

  const selectedInfo = getSelectedPartInfo();
  const panelOverride =
    selectedPanelIndex !== null
      ? config.materials.panelOverrides[selectedPanelIndex]
      : undefined;

  return (
    <div className="md:h-full md:overflow-y-auto bg-[var(--bg-sidebar)] text-[var(--text-primary)] select-none">
      {/* Header + Unit Toggle */}
      <div className="px-4 py-3 border-b border-[var(--border-default)] flex items-center justify-between gap-2">
        <span className="text-xs font-semibold tracking-wider uppercase text-[var(--text-secondary)]">
          {t.propertiesSidebar.title}
        </span>
        <div className="w-36">
          <SegmentedControl
            value={unit}
            options={[
              { value: 'mm', label: t.units.mm },
              { value: 'cm', label: t.units.cm },
              { value: 'm', label: t.units.m },
            ]}
            onChange={setUnit}
          />
        </div>
      </div>

      {/* Contextual Selected Part Inspector */}
      {selectedInfo ? (
        <div className="p-4 border-b border-[var(--border-default)] bg-[var(--bg-secondary)] space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
                {t.propertiesSidebar.selectedComponent}
              </span>
              <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                {selectedInfo.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPart(null)}
              aria-label={t.propertiesSidebar.clearSelection}
              className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded hover:bg-[var(--bg-card-hover)]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {selectedPanelIndex !== null && (
            <div className="space-y-3 pt-1 border-t border-[var(--border-default)]">
              <Slider
                label={t.propertiesSidebar.panelZOffset}
                value={panelOverride?.depthOffsetCm ?? 0}
                min={-8}
                max={12}
                step={0.5}
                unit={t.units.cm}
                onChange={(v) =>
                  setPanelOverride(selectedPanelIndex, { depthOffsetCm: v })
                }
              />
              <Slider
                label={t.propertiesSidebar.panelPitchTilt}
                value={panelOverride?.angleOffsetDeg ?? 0}
                min={-15}
                max={15}
                step={1}
                unit={t.units.deg}
                onChange={(v) =>
                  setPanelOverride(selectedPanelIndex, { angleOffsetDeg: v })
                }
              />
              {panelOverride && (
                <button
                  type="button"
                  onClick={() => clearPanelOverride(selectedPanelIndex)}
                  className="inline-flex items-center gap-1.5 text-[11px] text-[var(--accent)] hover:underline"
                >
                  <RotateCcw className="w-3 h-3" />
                  {t.propertiesSidebar.resetPanelOverride}
                </button>
              )}
            </div>
          )}

          <div className="space-y-2 pt-1 border-t border-[var(--border-default)]">
            <span className="block text-xs text-[var(--text-secondary)]">
              {t.propertiesSidebar.assignSurfaceMaterial}
            </span>
            <div className="flex md:flex-wrap gap-1 overflow-x-auto no-scrollbar pb-0.5 md:pb-0">
              {PROP_MAT_FILTERS.map((cat) => {
                const active = matFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setMatFilter(cat)}
                    className={`shrink-0 px-2 py-1 md:px-1.5 md:py-0.5 text-[11px] md:text-[10px] font-medium rounded border transition-colors ${
                      active
                        ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)]'
                        : 'border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]'
                    }`}
                  >
                    {t.materialsPanel.categories[cat]}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-2 gap-1.5 md:max-h-60 md:overflow-y-auto pe-0.5">
              {filteredMaterials.map((mat) => (
                <MaterialSwatch
                  key={mat.id}
                  material={{ ...mat, name: getMaterialName(mat) }}
                  active={selectedInfo.material.id === mat.id}
                  onClick={() => selectedInfo.onApplyMaterial(mat)}
                />
              ))}
            </div>
            <ColorPicker
              label={t.propertiesSidebar.customTint}
              value={selectedInfo.material.color}
              onChange={(hex) =>
                selectedInfo.onApplyMaterial({
                  ...selectedInfo.material,
                  id: 'custom',
                  name: t.propertiesSidebar.customFinish,
                  color: hex,
                })
              }
            />
          </div>
        </div>
      ) : (
        <div className="px-4 py-3 border-b border-[var(--border-default)] bg-[var(--bg-secondary)]">
          <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
            {t.propertiesSidebar.emptySelectionHint}
          </p>
        </div>
      )}

      {/* Live Overall Measurements */}
      <div className="p-4 border-b border-[var(--border-default)] space-y-2">
        <h4 className="font-display text-xs font-semibold tracking-wide text-[var(--text-primary)]">
          {t.propertiesSidebar.overallEnvelope}
        </h4>
        <div>
          <SpecRow label={t.propertiesSidebar.width} value={fmt(metrics.widthCm)} />
          <SpecRow label={t.propertiesSidebar.height} value={fmt(metrics.heightCm)} />
          <SpecRow label={t.propertiesSidebar.depth} value={fmt(metrics.depthCm)} />
          <SpecRow
            label={t.propertiesSidebar.facadeClearHeight}
            value={fmt(metrics.facadeHeightCm)}
          />
          <SpecRow
            label={t.propertiesSidebar.estWeight}
            value={`${metrics.estimatedWeightKg} ${t.units.kg}`}
          />
        </div>
      </div>

      {/* Sub-Assembly Dimensions */}
      <div className="p-4 border-b border-[var(--border-default)] space-y-2">
        <h4 className="font-display text-xs font-semibold tracking-wide text-[var(--text-primary)]">
          {t.propertiesSidebar.countertopAndBase}
        </h4>
        <div>
          <SpecRow
            label={t.propertiesSidebar.countertopSpan}
            value={`${fmt(metrics.countertopWidthCm)} × ${fmt(metrics.countertopDepthCm)}`}
          />
          <SpecRow
            label={t.propertiesSidebar.slabThickness}
            value={fmt(metrics.countertopThicknessCm)}
          />
          <SpecRow
            label={t.propertiesSidebar.basePlinth}
            value={`${fmt(metrics.baseWidthCm)} × ${fmt(metrics.baseDepthCm)}`}
          />
          <SpecRow
            label={t.propertiesSidebar.plinthHeight}
            value={fmt(metrics.baseHeightCm)}
          />
          <SpecRow
            label={t.propertiesSidebar.totalFacetArea}
            value={`${metrics.totalFacadeAreaM2} ${t.units.m2}`}
          />
        </div>
      </div>

      {/* Material Schedule */}
      <div className="p-4 border-b border-[var(--border-default)] space-y-2">
        <h4 className="font-display text-xs font-semibold tracking-wide text-[var(--text-primary)]">
          {t.propertiesSidebar.materialSchedule}
        </h4>
        <div className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[var(--text-secondary)]">
              {t.propertiesSidebar.primary}
            </span>
            <span className="text-[var(--text-primary)] truncate max-w-[165px]">
              {getMaterialName(config.materials.primaryFacade)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[var(--text-secondary)]">
              {t.propertiesSidebar.accent}
            </span>
            <span className="text-[var(--accent)] truncate max-w-[165px]">
              {getMaterialName(config.materials.accentFacade)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[var(--text-secondary)]">
              {t.propertiesSidebar.countertop}
            </span>
            <span className="text-[var(--text-primary)] truncate max-w-[165px]">
              {getMaterialName(config.materials.countertop)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[var(--text-secondary)]">
              {t.propertiesSidebar.ledStrip}
            </span>
            <span className="font-mono-tabular text-[var(--text-primary)]">
              {config.led.enabled
                ? t.lightingPanel.positions[config.led.position]
                : t.propertiesSidebar.disabled}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Panel Dimensions Schedule */}
      <div className="p-4 space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="font-display text-xs font-semibold tracking-wide text-[var(--text-primary)]">
            {t.propertiesSidebar.panelSchedule}
          </h4>
          <span className="text-[11px] font-mono-tabular text-[var(--text-secondary)]">
            {metrics.frontPanelCount} {t.propertiesSidebar.pcs}
          </span>
        </div>

        <div className="space-y-1">
          {metrics.panelDetails.map((p) => {
            const id: `front-panel-${number}` = `front-panel-${p.index}`;
            const active = selectedPart === id;
            const mat = resolvePanelMaterial(p.index, config);
            return (
              <button
                key={p.index}
                type="button"
                onClick={() => setSelectedPart(active ? null : id)}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded border text-start transition-colors ${
                  active
                    ? 'border-[var(--accent-border)] bg-[var(--bg-active)]'
                    : 'border-[var(--border-card)] bg-[var(--bg-card)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-card-hover)]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono-tabular text-[11px] font-semibold text-[var(--text-primary)]">
                      {p.name}
                    </span>
                    {p.isAccent && (
                      <span className="text-[10px] text-[var(--accent)]">
                        {t.propertiesSidebar.accentBadge}
                      </span>
                    )}
                  </div>
                  <span className="block text-[10px] text-[var(--text-secondary)] truncate">
                    {getMaterialName(mat)}
                  </span>
                </div>
                <div className="text-end shrink-0">
                  <span className="block font-mono-tabular dir-ltr text-[11px] text-[var(--text-primary)]">
                    {fmt(p.widthCm)} × {fmt(p.heightCm)}
                  </span>
                  <span className="block font-mono-tabular text-[10px] text-[var(--text-secondary)]">
                    {p.areaM2} {t.units.m2}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
