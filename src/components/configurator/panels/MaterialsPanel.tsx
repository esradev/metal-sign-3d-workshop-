import { useMemo, useState } from 'react';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { ColorPicker } from '@/src/components/ui/ColorPicker';
import { MaterialSwatch } from '@/src/components/ui/MaterialSwatch';
import { NumberInput } from '@/src/components/ui/NumberInput';
import { SegmentedControl } from '@/src/components/ui/SegmentedControl';
import { Slider } from '@/src/components/ui/Slider';
import { useTranslation } from '@/src/i18n/useTranslation';
import { MATERIAL_PRESET_LIST, cloneMaterial } from '@/src/lib/materials/materialPresets';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import {
  MaterialBrowserFilter,
  MaterialSpec,
  TexturePattern,
} from '@/src/types/furniture';

type TargetComponent =
  | 'primaryFacade'
  | 'accentFacade'
  | 'countertop'
  | 'sidePanels'
  | 'base'
  | 'core';

const TARGET_IDS: TargetComponent[] = [
  'primaryFacade',
  'accentFacade',
  'countertop',
  'sidePanels',
  'base',
  'core',
];

const TEXTURE_IDS: TexturePattern[] = [
  'none',
  'brushed-metal',
  'powder-coat',
  'wood-grain',
  'marble-vein',
  'granite-speckle',
  'travertine-pores',
  'concrete-mineral',
];

const CATEGORY_TABS: MaterialBrowserFilter[] = [
  'all',
  'metal',
  'painted-metal',
  'wood',
  'stone',
  'custom',
];

const CUSTOM_BASE_COLORS = [
  '#252729',
  '#373A3C',
  '#E7E5DE',
  '#D9D0BE',
  '#B9A78E',
  '#263D35',
  '#26364A',
  '#A65F48',
  '#C5A46D',
  '#8B6348',
  '#B87350',
  '#50382A',
];

export function MaterialsPanel() {
  const [target, setTarget] = useState<TargetComponent>('primaryFacade');
  const [categoryTab, setCategoryTab] = useState<MaterialBrowserFilter>('all');
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const materials = useConfiguratorStore((s) => s.config.materials);
  const panelCount = useConfiguratorStore((s) => s.config.geometry.frontPanelCount);
  const selectedPart = useConfiguratorStore((s) => s.selectedPart);
  const setComponentMaterial = useConfiguratorStore((s) => s.setComponentMaterial);
  const updateConfig = useConfiguratorStore((s) => s.updateConfig);
  const setPanelOverride = useConfiguratorStore((s) => s.setPanelOverride);
  const { t, getMaterialName } = useTranslation();

  const selectedPanelIdx =
    selectedPart && selectedPart.startsWith('front-panel-')
      ? Number(selectedPart.replace('front-panel-', ''))
      : null;

  const activeMaterial: MaterialSpec =
    selectedPanelIdx !== null && materials.panelOverrides[selectedPanelIdx]?.material
      ? materials.panelOverrides[selectedPanelIdx].material!
      : materials[target];

  const applyMaterial = (next: MaterialSpec) => {
    if (selectedPanelIdx !== null && target === 'primaryFacade') {
      setPanelOverride(selectedPanelIdx, { material: cloneMaterial(next) });
    } else {
      setComponentMaterial(target, cloneMaterial(next));
    }
  };

  const patchMaterial = (patch: Partial<MaterialSpec>) => {
    applyMaterial({
      ...activeMaterial,
      id: 'custom',
      name: t.propertiesSidebar.customFinish,
      ...patch,
    });
  };

  const filteredPresets = useMemo(() => {
    if (categoryTab === 'all') return MATERIAL_PRESET_LIST;
    if (categoryTab === 'custom') return [];
    return MATERIAL_PRESET_LIST.filter((m) => m.category === categoryTab);
  }, [categoryTab]);

  return (
    <div className="space-y-4">
      {/* Target Part Selector */}
      <div className="space-y-1.5">
        <span className="block text-xs text-[var(--text-secondary)]">
          {t.materialsPanel.targetComponent}
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {TARGET_IDS.map((id) => {
            const active = target === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTarget(id)}
                className={`py-1.5 px-2 text-[11px] font-medium rounded border text-start truncate transition-colors ${
                  active
                    ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.materialsPanel.targets[id]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Accent Pattern controls when editing Accent Facets */}
      {target === 'accentFacade' && (
        <div className="p-2.5 bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded space-y-2.5">
          <SegmentedControl
            label={t.materialsPanel.accentDistribution}
            value={materials.accentPattern}
            options={[
              { value: 'none', label: t.materialsPanel.accentNone },
              { value: 'single-hero', label: t.materialsPanel.accentHero },
              { value: 'alternating', label: t.materialsPanel.accentAlt },
              { value: 'asymmetric-cluster', label: t.materialsPanel.accentCluster },
            ]}
            onChange={(val) =>
              updateConfig((draft) => {
                draft.materials.accentPattern = val;
                return draft;
              })
            }
          />
          {(materials.accentPattern === 'single-hero' ||
            materials.accentPattern === 'asymmetric-cluster') && (
            <NumberInput
              label={t.materialsPanel.anchorPanel}
              value={materials.accentIndex + 1}
              min={1}
              max={panelCount}
              step={1}
              onChange={(v) =>
                updateConfig((draft) => {
                  draft.materials.accentIndex = v - 1;
                  return draft;
                })
              }
            />
          )}
        </div>
      )}

      {/* Material Category Tabs & 3D PBR Browser */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-[var(--text-secondary)]">
            {t.materialsPanel.materialLibrary}
          </span>
          <span className="text-[10px] font-mono-tabular text-[var(--text-secondary)]">
            {categoryTab === 'custom'
              ? t.materialsPanel.categories.custom
              : `${filteredPresets.length}`}
          </span>
        </div>

        {/* Category Filter Chips (horizontally scrollable on mobile/tablet) */}
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar lg:flex-wrap gap-1.5 lg:gap-1 pb-0.5">
          {CATEGORY_TABS.map((cat) => {
            const active = categoryTab === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategoryTab(cat);
                  if (cat === 'custom') setAdvancedOpen(true);
                }}
                className={`shrink-0 px-2.5 py-1.5 lg:px-2 lg:py-1 text-[11px] lg:text-[10.5px] font-medium rounded border transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.materialsPanel.categories[cat]}
              </button>
            );
          })}
        </div>

        {/* Custom Colors Quick Swatch Studio */}
        {categoryTab === 'custom' ? (
          <div className="p-2.5 rounded border border-[var(--border-default)] bg-[var(--bg-card)] space-y-3">
            <MaterialSwatch
              material={{
                ...activeMaterial,
                name: getMaterialName(activeMaterial),
              }}
              subtitle={t.materialsPanel.categories.custom}
              active
              onClick={() => setAdvancedOpen(true)}
            />
            <ColorPicker
              label={t.materialsPanel.surfaceColor}
              value={activeMaterial.color}
              onChange={(hex) => patchMaterial({ color: hex })}
              swatches={CUSTOM_BASE_COLORS}
            />
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-1.5 lg:max-h-80 lg:overflow-y-auto lg:pe-0.5">
            {filteredPresets.map((preset) => (
              <MaterialSwatch
                key={preset.id}
                material={{ ...preset, name: getMaterialName(preset) }}
                subtitle={
                  preset.category
                    ? t.materialsPanel.categories[preset.category]
                    : undefined
                }
                active={activeMaterial.id === preset.id}
                onClick={() => applyMaterial(preset)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Collapsible Advanced PBR Controls */}
      <div className="border-t border-[var(--border-default)] pt-2">
        <button
          type="button"
          onClick={() => setAdvancedOpen((v) => !v)}
          aria-expanded={advancedOpen}
          className="w-full flex items-center justify-between gap-2 py-1.5 px-1 text-start rounded hover:bg-[var(--bg-card-hover)] transition-colors"
        >
          <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--accent)]" />
            {t.materialsPanel.advancedControls}
          </span>
          <span className="flex items-center gap-2">
            <span className="text-[10px] font-mono-tabular text-[var(--text-secondary)]">
              {Math.round(activeMaterial.metalness * 100)}% /{' '}
              {Math.round(activeMaterial.roughness * 100)}%
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[var(--text-secondary)] transition-transform ${
                advancedOpen ? 'rotate-180' : ''
              }`}
            />
          </span>
        </button>

        {advancedOpen && (
          <div className="pt-2.5 space-y-3">
            <ColorPicker
              label={t.materialsPanel.surfaceColor}
              value={activeMaterial.color}
              onChange={(hex) => patchMaterial({ color: hex })}
              swatches={CUSTOM_BASE_COLORS}
            />

            <Slider
              label={t.materialsPanel.metallic}
              value={Math.round(activeMaterial.metalness * 100)}
              min={0}
              max={100}
              step={1}
              unit="%"
              onChange={(v) => patchMaterial({ metalness: v / 100 })}
            />

            <Slider
              label={t.materialsPanel.roughness}
              value={Math.round(activeMaterial.roughness * 100)}
              min={4}
              max={100}
              step={1}
              unit="%"
              onChange={(v) => patchMaterial({ roughness: v / 100 })}
            />

            <Slider
              label={t.materialsPanel.clearcoat}
              value={Math.round(activeMaterial.clearcoat * 100)}
              min={0}
              max={100}
              step={1}
              unit="%"
              onChange={(v) => patchMaterial({ clearcoat: v / 100 })}
            />

            <Slider
              label={t.materialsPanel.textureScale}
              value={Math.round((activeMaterial.textureScale ?? 1.0) * 100)}
              min={40}
              max={250}
              step={5}
              unit="%"
              onChange={(v) => patchMaterial({ textureScale: v / 100 })}
            />

            <Slider
              label={t.materialsPanel.textureIntensity}
              value={Math.round((activeMaterial.textureIntensity ?? 1.0) * 100)}
              min={0}
              max={200}
              step={5}
              unit="%"
              onChange={(v) => patchMaterial({ textureIntensity: v / 100 })}
            />

            <div className="space-y-1.5">
              <span className="block text-xs text-[var(--text-secondary)]">
                {t.materialsPanel.surfaceTexture}
              </span>
              <div className="grid grid-cols-2 gap-1">
                {TEXTURE_IDS.map((tex) => {
                  const active = activeMaterial.texture === tex;
                  return (
                    <button
                      key={tex}
                      type="button"
                      onClick={() => patchMaterial({ texture: tex })}
                      className={`py-1.5 px-2 text-[11px] rounded border transition-colors truncate ${
                        active
                          ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)]'
                          : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {t.materialsPanel.textures[tex]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
