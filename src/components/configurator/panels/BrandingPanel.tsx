import { ChangeEvent, useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  AlertTriangle,
  Copy,
  Crosshair,
  Eye,
  EyeOff,
  ImagePlus,
  Lock,
  Move,
  Trash2,
  Type,
  Unlock,
  Upload,
} from 'lucide-react';
import { ColorPicker } from '@/src/components/ui/ColorPicker';
import { NumberInput } from '@/src/components/ui/NumberInput';
import { Slider } from '@/src/components/ui/Slider';
import { useTranslation } from '@/src/i18n/useTranslation';
import {
  BRANDING_COLOR_SWATCHES,
  BRANDING_FINISH_PRESETS,
  getBrandingFinishById,
  getStyleIsManufacturingReady,
} from '@/src/lib/branding/brandingMaterials';
import {
  BRANDING_FONTS,
  parseCustomFontUpload,
  resolveCssFontFamily,
} from '@/src/lib/branding/fontRegistry';
import {
  buildBrandingSurfaces,
  BrandingSurfaceDescriptor,
  computeQuickAlignmentPosition,
  getDefaultSurfaceId,
} from '@/src/lib/branding/surfaceResolver';
import { processUploadedLogoFile } from '@/src/lib/branding/svgSanitizer';
import {
  generateCountertop,
  generateFrontPanels,
  generateSidePanels,
} from '@/src/lib/geometry/polygonGenerator';
import { cloneMaterial } from '@/src/lib/materials/materialPresets';
import { useConfiguratorStore } from '@/src/store/configuratorStore';
import {
  BrandingElement,
  BrandingExecutionStyle,
  BrandingFontCategory,
  BrandingFontWeight,
  BrandingQuickAlign,
  BrandingSurfaceId,
} from '@/src/types/branding';

const EXECUTION_STYLES: BrandingExecutionStyle[] = [
  'flat-vinyl',
  'engraved',
  'raised-3d',
  'metallic-3d',
  'backlit',
  'stencil',
];

const FONT_CATEGORIES: Array<'all' | BrandingFontCategory> = [
  'all',
  'geometric-sans',
  'modern-sans',
  'elegant-serif',
  'industrial',
  'minimal',
  'display',
  'custom',
];

const WEIGHT_OPTIONS: BrandingFontWeight[] = [300, 400, 500, 600, 700];

const QUICK_ALIGN_OPTIONS: BrandingQuickAlign[] = [
  'center',
  'top-center',
  'bottom-center',
  'left',
  'right',
];

const BACKLIT_SWATCHES = [
  '#FFF1D6',
  '#FFFFFF',
  '#CFE4FF',
  '#F5B971',
  '#6EE7B7',
  '#60A5FA',
];

export function BrandingPanel() {
  const config = useConfiguratorStore((s) => s.config);
  const selectedBrandingId = useConfiguratorStore((s) => s.selectedBrandingId);
  const brandingEditMode = useConfiguratorStore((s) => s.brandingEditMode);
  const brandingSurfacePickMode = useConfiguratorStore((s) => s.brandingSurfacePickMode);

  const setSelectedBrandingId = useConfiguratorStore((s) => s.setSelectedBrandingId);
  const setBrandingEditMode = useConfiguratorStore((s) => s.setBrandingEditMode);
  const setBrandingSurfacePickMode = useConfiguratorStore((s) => s.setBrandingSurfacePickMode);
  const addBrandingElement = useConfiguratorStore((s) => s.addBrandingElement);
  const updateBrandingElement = useConfiguratorStore((s) => s.updateBrandingElement);
  const duplicateBrandingElement = useConfiguratorStore((s) => s.duplicateBrandingElement);
  const deleteBrandingElement = useConfiguratorStore((s) => s.deleteBrandingElement);
  const toggleBrandingVisibility = useConfiguratorStore((s) => s.toggleBrandingVisibility);
  const addCustomFont = useConfiguratorStore((s) => s.addCustomFont);

  const { t } = useTranslation();
  const bp = t.brandingPanel;

  const [fontCategoryFilter, setFontCategoryFilter] = useState<'all' | BrandingFontCategory>('all');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const replaceImageInputRef = useRef<HTMLInputElement | null>(null);
  const fontInputRef = useRef<HTMLInputElement | null>(null);

  const frontPanels = useMemo(() => generateFrontPanels(config), [config]);
  const countertop = useMemo(() => generateCountertop(config), [config]);
  const sidePanels = useMemo(() => generateSidePanels(config), [config]);
  const surfaces = useMemo(
    () => buildBrandingSurfaces(config, frontPanels, countertop, sidePanels, 0),
    [config, frontPanels, countertop, sidePanels]
  );

  const surfaceList = useMemo(
    () => Array.from(surfaces.values()),
    [surfaces]
  );

  const brandingList = config.branding ?? [];
  const selected =
    brandingList.find((el) => el.id === selectedBrandingId) ?? brandingList[0] ?? null;
  const customFonts = config.customFonts ?? [];

  const orphanedElements = useMemo(
    () => brandingList.filter((el) => !surfaces.has(el.surfaceId)),
    [brandingList, surfaces]
  );

  const formatSurfaceLabel = (surface: BrandingSurfaceDescriptor): string => {
    if (surface.kind === 'front-panel' && surface.panelIndex !== undefined) {
      return `${bp.surfaceFrontPanel} ${String(surface.panelIndex + 1).padStart(2, '0')}`;
    }
    if (surface.kind === 'side-left') return bp.surfaceSideLeft;
    if (surface.kind === 'side-right') return bp.surfaceSideRight;
    if (surface.kind === 'countertop') return bp.surfaceCountertop;
    return bp.surfaceCore;
  };

  const handleAddTextLogo = () => {
    setUploadError(null);
    const defaultSurfaceId = getDefaultSurfaceId(surfaces, frontPanels);
    const count = brandingList.filter((b) => b.type === 'text').length + 1;
    const newEl: BrandingElement = {
      id: `brand-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${bp.defaultTextName} ${count}`,
      type: 'text',
      visible: true,
      text: 'METAL SIGN',
      fontId: 'montserrat',
      fontCategory: 'geometric-sans',
      fontWeight: 600,
      fontStyle: 'normal',
      textAlign: 'center',
      fontSizeCm: 9,
      letterSpacing: 0.06,
      lineHeight: 1.15,
      imageOpacity: 1,
      imageRenderMode: 'flat-texture',
      surfaceId: defaultSurfaceId,
      position: { xCm: 0, yCm: 0, offsetMm: 0 },
      rotationDeg: 0,
      scale: { widthScale: 1, heightScale: 1, uniform: true },
      style: 'metallic-3d',
      extrusionDepthMm: 10,
      bevelMm: 1.2,
      engravingContrast: 'darker',
      material: getBrandingFinishById('champagne-gold'),
      backlit: { color: '#FFF1D6', intensity: 1.5, haloSpread: 1.1 },
    };
    addBrandingElement(newEl);
    setBrandingEditMode(true);
  };

  const handleUploadImage = async (
    e: ChangeEvent<HTMLInputElement>,
    replaceElementId?: string
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);

    try {
      const processed = await processUploadedLogoFile(file);
      if (replaceElementId) {
        updateBrandingElement(replaceElementId, {
          imageDataUrl: processed.dataUrl,
          imageFilename: processed.filename,
          imageMimeType: processed.mimeType,
          imageAspectRatio: processed.aspectRatio,
          imageSanitizedSvg: processed.sanitizedSvg,
        });
        return;
      }

      const defaultSurfaceId = getDefaultSurfaceId(surfaces, frontPanels);
      const cleanTitle =
        processed.filename.replace(/\.[^.]+$/, '').slice(0, 24) || bp.defaultImageName;

      const newEl: BrandingElement = {
        id: `brand-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: cleanTitle,
        type: 'image',
        visible: true,
        text: '',
        fontId: 'montserrat',
        fontCategory: 'geometric-sans',
        fontWeight: 600,
        fontStyle: 'normal',
        textAlign: 'center',
        fontSizeCm: 10,
        letterSpacing: 0.04,
        lineHeight: 1.15,
        imageDataUrl: processed.dataUrl,
        imageFilename: processed.filename,
        imageMimeType: processed.mimeType,
        imageAspectRatio: processed.aspectRatio,
        imageOpacity: 1,
        imageRenderMode: 'flat-texture',
        imageSanitizedSvg: processed.sanitizedSvg,
        surfaceId: defaultSurfaceId,
        position: { xCm: 0, yCm: 0, offsetMm: 0 },
        rotationDeg: 0,
        scale: { widthScale: 1, heightScale: 1, uniform: true },
        style: processed.sanitizedSvg ? 'metallic-3d' : 'flat-vinyl',
        extrusionDepthMm: 8,
        bevelMm: 1.0,
        engravingContrast: 'darker',
        material: getBrandingFinishById('champagne-gold'),
        backlit: { color: '#FFF1D6', intensity: 1.4, haloSpread: 1.1 },
      };
      addBrandingElement(newEl);
      setBrandingEditMode(true);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : bp.uploadFailed);
    }
  };

  const handleUploadCustomFont = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);

    try {
      const asset = await parseCustomFontUpload(file);
      addCustomFont(asset);
      if (selected) {
        updateBrandingElement(selected.id, {
          fontId: asset.id,
          fontCategory: 'custom',
        });
      }
      setFontCategoryFilter('custom');
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : bp.fontUploadFailed);
    }
  };

  const handleReattachOrphans = () => {
    const fallbackSurface = getDefaultSurfaceId(surfaces, frontPanels);
    for (const orphan of orphanedElements) {
      updateBrandingElement(orphan.id, {
        surfaceId: fallbackSurface,
        position: { xCm: 0, yCm: 0, offsetMm: orphan.position.offsetMm },
      });
    }
  };

  const filteredBuiltinFonts = useMemo(() => {
    if (fontCategoryFilter === 'custom') return [];
    if (fontCategoryFilter === 'all') return BRANDING_FONTS;
    return BRANDING_FONTS.filter((f) => f.category === fontCategoryFilter);
  }, [fontCategoryFilter]);

  const activeSurface = selected ? surfaces.get(selected.surfaceId) : undefined;
  const manufacturingBadge = selected
    ? getStyleIsManufacturingReady(selected.style, selected.type)
    : null;

  return (
    <div className="space-y-4">
      {/* Hidden File Inputs */}
      <input
        ref={imageInputRef}
        type="file"
        accept=".png,.svg,.webp,.jpg,.jpeg,image/png,image/svg+xml,image/webp,image/jpeg"
        className="hidden"
        onChange={(e) => handleUploadImage(e)}
      />
      <input
        ref={replaceImageInputRef}
        type="file"
        accept=".png,.svg,.webp,.jpg,.jpeg,image/png,image/svg+xml,image/webp,image/jpeg"
        className="hidden"
        onChange={(e) => handleUploadImage(e, selected?.id)}
      />
      <input
        ref={fontInputRef}
        type="file"
        accept=".ttf,.otf,.woff"
        className="hidden"
        onChange={handleUploadCustomFont}
      />

      {/* Primary Creation Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleAddTextLogo}
          className="flex items-center justify-center gap-1.5 py-2.5 px-2.5 text-xs font-semibold rounded border border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] transition-colors min-h-[42px]"
        >
          <Type className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{bp.addTextLogo}</span>
        </button>

        <button
          type="button"
          onClick={() => imageInputRef.current?.click()}
          className="flex items-center justify-center gap-1.5 py-2.5 px-2.5 text-xs font-medium rounded border border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors min-h-[42px]"
        >
          <ImagePlus className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
          <span className="truncate">{bp.uploadLogoImage}</span>
        </button>
      </div>

      {/* Viewport Edit / Surface Pick Mode Bar */}
      {brandingList.length > 0 && (
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setBrandingEditMode(!brandingEditMode)}
            aria-pressed={brandingEditMode}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 text-[11px] font-medium rounded border transition-colors min-h-[38px] ${
              brandingEditMode
                ? 'border-[var(--accent)] bg-[var(--bg-active)] text-[var(--accent)]'
                : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Move className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{bp.dragIn3D}</span>
          </button>

          <button
            type="button"
            onClick={() => setBrandingSurfacePickMode(!brandingSurfacePickMode)}
            aria-pressed={brandingSurfacePickMode}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 text-[11px] font-medium rounded border transition-colors min-h-[38px] ${
              brandingSurfacePickMode
                ? 'border-sky-400 bg-sky-500/15 text-sky-400'
                : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{bp.pickSurfaceOnModel}</span>
          </button>
        </div>
      )}

      {/* Upload / Parse Error Feedback */}
      {uploadError && (
        <div className="p-2.5 rounded border border-red-500/40 bg-red-500/10 text-[11px] text-red-400">
          {uploadError}
        </div>
      )}

      {/* Missing Surface Reattachment Warning */}
      {orphanedElements.length > 0 && (
        <div className="p-2.5 rounded border border-amber-500/40 bg-amber-500/10 space-y-2">
          <div className="flex items-start gap-2 text-[11px] text-amber-300">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{bp.missingSurfaceWarning}</span>
          </div>
          <button
            type="button"
            onClick={handleReattachOrphans}
            className="w-full py-1.5 px-2 text-[11px] font-semibold rounded bg-amber-500/20 text-amber-200 border border-amber-500/40 hover:bg-amber-500/30 transition-colors"
          >
            {bp.reattachAll}
          </button>
        </div>
      )}

      {/* Empty State */}
      {brandingList.length === 0 && (
        <div className="p-3.5 rounded border border-dashed border-[var(--border-strong)] bg-[var(--bg-secondary)] text-center space-y-1">
          <p className="text-xs font-medium text-[var(--text-primary)]">
            {bp.emptyTitle}
          </p>
          <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
            {bp.emptySubtitle}
          </p>
        </div>
      )}

      {/* Existing Branding Elements List */}
      {brandingList.length > 0 && (
        <div className="space-y-1.5">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            {bp.elementsList} ({brandingList.length})
          </span>
          <div className="space-y-1.5">
            {brandingList.map((el) => {
              const isSel = selected?.id === el.id;
              const surf = surfaces.get(el.surfaceId);
              return (
                <div
                  key={el.id}
                  onClick={() => setSelectedBrandingId(el.id)}
                  className={`flex items-center gap-2 p-2 rounded border cursor-pointer transition-colors ${
                    isSel
                      ? 'border-[var(--accent-border)] bg-[var(--bg-active)]'
                      : 'border-[var(--border-default)] bg-[var(--bg-secondary)] hover:bg-[var(--bg-card-hover)]'
                  }`}
                >
                  {/* Thumbnail Preview */}
                  <div className="w-9 h-9 rounded border border-[var(--border-default)] bg-[var(--bg-card)] flex items-center justify-center shrink-0 overflow-hidden">
                    {el.type === 'image' && el.imageDataUrl ? (
                      <img
                        src={el.imageDataUrl}
                        alt={el.name}
                        className="w-7 h-7 object-contain"
                      />
                    ) : (
                      <span
                        className="text-[11px] font-bold truncate px-1"
                        style={{
                          fontFamily: resolveCssFontFamily(el.fontId, customFonts),
                          color: el.material.color,
                        }}
                      >
                        {(el.text || 'Aa').slice(0, 3)}
                      </span>
                    )}
                  </div>

                  {/* Name & Surface Metadata */}
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                      {el.name}
                    </div>
                    <div className="text-[10px] text-[var(--text-secondary)] truncate">
                      {bp.styles[el.style]} ·{' '}
                      {surf ? formatSurfaceLabel(surf) : bp.surfaceMissingTag}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div
                    className="flex items-center gap-0.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => toggleBrandingVisibility(el.id)}
                      title={el.visible ? bp.hideElement : bp.showElement}
                      aria-label={el.visible ? bp.hideElement : bp.showElement}
                      className="p-1.5 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]"
                    >
                      {el.visible ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 opacity-50" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateBrandingElement(el.id)}
                      title={bp.duplicate}
                      aria-label={bp.duplicate}
                      className="p-1.5 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBrandingElement(el.id)}
                      title={bp.delete}
                      aria-label={bp.delete}
                      className="p-1.5 rounded text-[var(--text-secondary)] hover:text-red-400 hover:bg-[var(--bg-card)]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Selected Element Detailed Inspector */}
      {selected && (
        <div className="pt-2 border-t border-[var(--border-default)] space-y-4">
          {/* Element Name */}
          <div className="space-y-1">
            <label className="block text-[11px] text-[var(--text-secondary)]">
              {bp.elementName}
            </label>
            <input
              type="text"
              value={selected.name}
              maxLength={48}
              onChange={(e) =>
                updateBrandingElement(selected.id, { name: e.target.value })
              }
              className="w-full px-2.5 py-1.5 text-xs rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          {/* 1. Content Settings (Text or Image) */}
          {selected.type === 'text' ? (
            <div className="space-y-3">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                {bp.textContentGroup}
              </span>

              <textarea
                rows={2}
                value={selected.text}
                maxLength={120}
                placeholder={bp.textPlaceholder}
                onChange={(e) =>
                  updateBrandingElement(selected.id, { text: e.target.value })
                }
                className="w-full px-2.5 py-2 text-xs rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] resize-y"
              />

              {/* Multi-line alignment */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[var(--text-secondary)]">
                  {bp.textAlignment}
                </span>
                <div className="grid grid-cols-3 gap-1 w-32">
                  {(
                    [
                      { id: 'left', Icon: AlignLeft },
                      { id: 'center', Icon: AlignCenter },
                      { id: 'right', Icon: AlignRight },
                    ] as const
                  ).map(({ id, Icon }) => {
                    const active = selected.textAlign === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() =>
                          updateBrandingElement(selected.id, { textAlign: id })
                        }
                        className={`flex items-center justify-center py-1.5 rounded border transition-colors ${
                          active
                            ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--accent)]'
                            : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <Slider
                label={bp.fontSize}
                value={selected.fontSizeCm}
                min={3}
                max={34}
                step={0.5}
                unit={t.units.cm}
                onChange={(v) =>
                  updateBrandingElement(selected.id, { fontSizeCm: v })
                }
              />

              <Slider
                label={bp.letterSpacing}
                value={selected.letterSpacing}
                min={-0.04}
                max={0.35}
                step={0.01}
                displayValue={`${selected.letterSpacing.toFixed(2)} em`}
                onChange={(v) =>
                  updateBrandingElement(selected.id, { letterSpacing: v })
                }
              />

              <Slider
                label={bp.lineSpacing}
                value={selected.lineHeight}
                min={0.85}
                max={1.85}
                step={0.05}
                displayValue={`${selected.lineHeight.toFixed(2)}×`}
                onChange={(v) =>
                  updateBrandingElement(selected.id, { lineHeight: v })
                }
              />
            </div>
          ) : (
            <div className="space-y-3">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                {bp.imageContentGroup}
              </span>

              <div className="flex items-center gap-2.5 p-2 rounded border border-[var(--border-default)] bg-[var(--bg-secondary)]">
                <div className="w-12 h-12 rounded border border-[var(--border-default)] bg-[var(--bg-card)] flex items-center justify-center shrink-0 overflow-hidden">
                  {selected.imageDataUrl && (
                    <img
                      src={selected.imageDataUrl}
                      alt={selected.name}
                      className="w-10 h-10 object-contain"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="text-[11px] font-medium text-[var(--text-primary)] truncate">
                    {selected.imageFilename || selected.name}
                  </div>
                  <button
                    type="button"
                    onClick={() => replaceImageInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-medium rounded border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent)]"
                  >
                    <Upload className="w-3 h-3 text-[var(--accent)]" />
                    <span>{bp.replaceImage}</span>
                  </button>
                </div>
              </div>

              <Slider
                label={bp.baseSize}
                value={selected.fontSizeCm}
                min={4}
                max={42}
                step={0.5}
                unit={t.units.cm}
                onChange={(v) =>
                  updateBrandingElement(selected.id, { fontSizeCm: v })
                }
              />

              <Slider
                label={bp.imageOpacity}
                value={selected.imageOpacity}
                min={0.15}
                max={1}
                step={0.05}
                displayValue={`${Math.round(selected.imageOpacity * 100)}%`}
                onChange={(v) =>
                  updateBrandingElement(selected.id, { imageOpacity: v })
                }
              />

              {(selected.style === 'flat-vinyl' ||
                selected.style === 'engraved' ||
                selected.style === 'stencil') && (
                <div className="space-y-1">
                  <span className="block text-xs text-[var(--text-secondary)]">
                    {bp.imageRenderMode}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['flat-texture', 'decal-projection'] as const).map((mode) => {
                      const active = selected.imageRenderMode === mode;
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() =>
                            updateBrandingElement(selected.id, {
                              imageRenderMode: mode,
                            })
                          }
                          className={`py-1.5 px-2 text-[11px] font-medium rounded border transition-colors ${
                            active
                              ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)]'
                              : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {mode === 'flat-texture' ? bp.flatTexture : bp.decalProjection}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 2. Typography Selector (Text only) */}
          {selected.type === 'text' && (
            <div className="pt-2 border-t border-[var(--border-default)] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  {bp.typographyGroup}
                </span>
                <button
                  type="button"
                  onClick={() => fontInputRef.current?.click()}
                  className="inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-medium rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:border-[var(--accent)]"
                >
                  <Upload className="w-3 h-3 text-[var(--accent)]" />
                  <span>{bp.uploadFont}</span>
                </button>
              </div>

              {/* Font Categories */}
              <div className="flex flex-wrap gap-1">
                {FONT_CATEGORIES.map((cat) => {
                  const active = fontCategoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFontCategoryFilter(cat)}
                      className={`px-2 py-1 text-[10.5px] rounded border transition-colors ${
                        active
                          ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)] font-medium'
                          : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {bp.fontCategories[cat]}
                    </button>
                  );
                })}
              </div>

              {/* Font Families */}
              <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pe-0.5">
                {filteredBuiltinFonts.map((font) => {
                  const active = selected.fontId === font.id;
                  return (
                    <button
                      key={font.id}
                      type="button"
                      onClick={() =>
                        updateBrandingElement(selected.id, {
                          fontId: font.id,
                          fontCategory: font.category,
                          fontWeight: font.weights.includes(selected.fontWeight)
                            ? selected.fontWeight
                            : font.weights[font.weights.length - 1],
                        })
                      }
                      className={`px-2.5 py-2 text-start rounded border transition-colors ${
                        active
                          ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)]'
                          : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <div
                        className="text-xs font-medium truncate"
                        style={{ fontFamily: font.cssFamily }}
                      >
                        {font.label}
                      </div>
                    </button>
                  );
                })}

                {(fontCategoryFilter === 'all' || fontCategoryFilter === 'custom') &&
                  customFonts.map((cf) => {
                    const active = selected.fontId === cf.id;
                    return (
                      <button
                        key={cf.id}
                        type="button"
                        onClick={() =>
                          updateBrandingElement(selected.id, {
                            fontId: cf.id,
                            fontCategory: 'custom',
                          })
                        }
                        className={`px-2.5 py-2 text-start rounded border transition-colors ${
                          active
                            ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)]'
                            : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                        }`}
                      >
                        <div className="text-xs font-medium truncate">
                          {cf.name}
                        </div>
                      </button>
                    );
                  })}
              </div>

              {/* Font Weight + Italic */}
              <div className="flex items-center gap-1.5">
                <div className="grid grid-cols-5 gap-1 flex-1">
                  {WEIGHT_OPTIONS.map((w) => {
                    const active = selected.fontWeight === w;
                    return (
                      <button
                        key={w}
                        type="button"
                        onClick={() =>
                          updateBrandingElement(selected.id, { fontWeight: w })
                        }
                        className={`py-1 text-[10.5px] font-mono-tabular rounded border transition-colors ${
                          active
                            ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--accent)] font-semibold'
                            : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {w}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateBrandingElement(selected.id, {
                      fontStyle: selected.fontStyle === 'italic' ? 'normal' : 'italic',
                    })
                  }
                  className={`px-2.5 py-1 text-xs italic font-serif rounded border transition-colors ${
                    selected.fontStyle === 'italic'
                      ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--accent)] font-semibold'
                      : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                  }`}
                >
                  I
                </button>
              </div>
            </div>
          )}

          {/* 3. Execution Style & PBR Finish */}
          <div className="pt-2 border-t border-[var(--border-default)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                {bp.executionStyleGroup}
              </span>
              {manufacturingBadge && (
                <span
                  className={`px-1.5 py-0.5 rounded text-[9.5px] font-medium ${
                    manufacturingBadge.ready
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border-default)]'
                  }`}
                >
                  {manufacturingBadge.ready
                    ? bp.fabricationReadyBadge
                    : bp.visualPreviewBadge}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {EXECUTION_STYLES.map((st) => {
                const active = selected.style === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() =>
                      updateBrandingElement(selected.id, { style: st })
                    }
                    className={`py-2 px-2 text-[11px] font-medium rounded border text-start transition-colors truncate ${
                      active
                        ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)]'
                        : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {bp.styles[st]}
                  </button>
                );
              })}
            </div>

            {/* Extrusion Depth & Bevel for 3D styles */}
            {(selected.style === 'raised-3d' ||
              selected.style === 'metallic-3d' ||
              selected.style === 'backlit') && (
              <div className="space-y-2.5">
                <Slider
                  label={bp.extrusionDepth}
                  value={selected.extrusionDepthMm}
                  min={3}
                  max={35}
                  step={1}
                  unit={t.units.mm}
                  onChange={(v) =>
                    updateBrandingElement(selected.id, { extrusionDepthMm: v })
                  }
                />
                <Slider
                  label={bp.edgeBevel}
                  value={selected.bevelMm}
                  min={0}
                  max={3.5}
                  step={0.25}
                  unit={t.units.mm}
                  onChange={(v) =>
                    updateBrandingElement(selected.id, { bevelMm: v })
                  }
                />
              </div>
            )}

            {/* Engraved Contrast */}
            {selected.style === 'engraved' && (
              <div className="grid grid-cols-2 gap-1.5">
                {(['darker', 'lighter'] as const).map((contrast) => {
                  const active = selected.engravingContrast === contrast;
                  return (
                    <button
                      key={contrast}
                      type="button"
                      onClick={() =>
                        updateBrandingElement(selected.id, {
                          engravingContrast: contrast,
                        })
                      }
                      className={`py-1.5 px-2 text-[11px] font-medium rounded border transition-colors ${
                        active
                          ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)]'
                          : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {contrast === 'darker' ? bp.darkerEtch : bp.lighterEtch}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Backlit LED Controls */}
            {selected.style === 'backlit' && (
              <div className="p-2.5 rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] space-y-2.5">
                <ColorPicker
                  label={bp.ledColor}
                  value={selected.backlit.color}
                  swatches={BACKLIT_SWATCHES}
                  onChange={(hex) =>
                    updateBrandingElement(selected.id, {
                      backlit: { ...selected.backlit, color: hex },
                    })
                  }
                />
                <Slider
                  label={bp.ledIntensity}
                  value={selected.backlit.intensity}
                  min={0.3}
                  max={3.0}
                  step={0.1}
                  displayValue={`${Math.round(selected.backlit.intensity * 100)}%`}
                  onChange={(v) =>
                    updateBrandingElement(selected.id, {
                      backlit: { ...selected.backlit, intensity: v },
                    })
                  }
                />
                <Slider
                  label={bp.haloSpread}
                  value={selected.backlit.haloSpread}
                  min={0.6}
                  max={2.0}
                  step={0.1}
                  displayValue={`${selected.backlit.haloSpread.toFixed(1)}×`}
                  onChange={(v) =>
                    updateBrandingElement(selected.id, {
                      backlit: { ...selected.backlit, haloSpread: v },
                    })
                  }
                />
              </div>
            )}

            {/* Finish Material Presets & Color */}
            {selected.style !== 'engraved' && selected.style !== 'stencil' && (
              <div className="space-y-2.5">
                <span className="block text-xs text-[var(--text-secondary)]">
                  {bp.finishMaterial}
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {BRANDING_FINISH_PRESETS.map((preset) => {
                    const active = selected.material.id === preset.spec.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          updateBrandingElement(selected.id, {
                            material: cloneMaterial(preset.spec),
                          })
                        }
                        title={bp.finishes[preset.id]}
                        className={`flex flex-col items-center gap-1 p-1.5 rounded border transition-colors ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--bg-active)]'
                            : 'border-[var(--border-default)] bg-[var(--bg-secondary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-full border border-white/20 shadow-inner"
                          style={{ backgroundColor: preset.spec.color }}
                        />
                        <span className="text-[9.5px] text-[var(--text-secondary)] truncate max-w-full">
                          {bp.finishes[preset.id]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <ColorPicker
                  label={bp.customColor}
                  value={selected.material.color}
                  swatches={BRANDING_COLOR_SWATCHES}
                  onChange={(hex) =>
                    updateBrandingElement(selected.id, {
                      material: {
                        ...selected.material,
                        id: 'custom',
                        name: t.propertiesSidebar.customFinish,
                        color: hex,
                      },
                    })
                  }
                />

                {selected.style !== 'flat-vinyl' && (
                  <div className="grid grid-cols-2 gap-2">
                    <Slider
                      label={t.materialsPanel.metallic}
                      value={selected.material.metalness}
                      min={0}
                      max={1}
                      step={0.05}
                      displayValue={`${Math.round(selected.material.metalness * 100)}%`}
                      onChange={(v) =>
                        updateBrandingElement(selected.id, {
                          material: {
                            ...selected.material,
                            id: 'custom',
                            metalness: v,
                          },
                        })
                      }
                    />
                    <Slider
                      label={t.materialsPanel.roughness}
                      value={selected.material.roughness}
                      min={0.05}
                      max={0.95}
                      step={0.05}
                      displayValue={`${Math.round(selected.material.roughness * 100)}%`}
                      onChange={(v) =>
                        updateBrandingElement(selected.id, {
                          material: {
                            ...selected.material,
                            id: 'custom',
                            roughness: v,
                          },
                        })
                      }
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 4. Surface Attachment & Transform */}
          <div className="pt-2 border-t border-[var(--border-default)] space-y-3">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {bp.placementGroup}
            </span>

            {/* Surface Dropdown */}
            <div className="space-y-1">
              <label className="block text-xs text-[var(--text-secondary)]">
                {bp.targetSurface}
              </label>
              <select
                value={selected.surfaceId}
                onChange={(e) =>
                  updateBrandingElement(selected.id, {
                    surfaceId: e.target.value as BrandingSurfaceId,
                    position: {
                      xCm: 0,
                      yCm: 0,
                      offsetMm: selected.position.offsetMm,
                    },
                  })
                }
                className="w-full px-2.5 py-2 text-xs rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              >
                {surfaceList.map((surf) => (
                  <option key={surf.id} value={surf.id}>
                    {formatSurfaceLabel(surf)}
                  </option>
                ))}
              </select>
            </div>

            {/* Quick Alignment Buttons */}
            {activeSurface && (
              <div className="space-y-1">
                <span className="block text-xs text-[var(--text-secondary)]">
                  {bp.quickAlign}
                </span>
                <div className="grid grid-cols-5 gap-1">
                  {QUICK_ALIGN_OPTIONS.map((align) => (
                    <button
                      key={align}
                      type="button"
                      onClick={() => {
                        const pos = computeQuickAlignmentPosition(
                          activeSurface,
                          align,
                          selected.fontSizeCm * 3,
                          selected.fontSizeCm
                        );
                        updateBrandingElement(selected.id, {
                          position: {
                            ...selected.position,
                            xCm: pos.xCm,
                            yCm: pos.yCm,
                          },
                        });
                      }}
                      className="py-1.5 px-1 text-[10px] font-medium rounded border border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] truncate"
                    >
                      {bp.aligns[align]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Numeric Position X / Y / Offset */}
            <div className="grid grid-cols-3 gap-2">
              <NumberInput
                label={bp.posX}
                value={selected.position.xCm}
                min={-150}
                max={150}
                step={0.5}
                unit={t.units.cm}
                onChange={(v) =>
                  updateBrandingElement(selected.id, {
                    position: { ...selected.position, xCm: v },
                  })
                }
              />
              <NumberInput
                label={bp.posY}
                value={selected.position.yCm}
                min={-100}
                max={100}
                step={0.5}
                unit={t.units.cm}
                onChange={(v) =>
                  updateBrandingElement(selected.id, {
                    position: { ...selected.position, yCm: v },
                  })
                }
              />
              <NumberInput
                label={bp.surfaceOffset}
                value={selected.position.offsetMm}
                min={-2}
                max={25}
                step={0.5}
                unit={t.units.mm}
                onChange={(v) =>
                  updateBrandingElement(selected.id, {
                    position: { ...selected.position, offsetMm: v },
                  })
                }
              />
            </div>

            {/* Rotation */}
            <Slider
              label={bp.rotation}
              value={selected.rotationDeg}
              min={-180}
              max={180}
              step={1}
              unit={t.units.deg}
              onChange={(v) =>
                updateBrandingElement(selected.id, { rotationDeg: v })
              }
            />

            {/* Width & Height Scale + Uniform Lock */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--text-secondary)]">
                  {bp.scaleGroup}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateBrandingElement(selected.id, {
                      scale: {
                        ...selected.scale,
                        uniform: !selected.scale.uniform,
                        heightScale: !selected.scale.uniform
                          ? selected.scale.widthScale
                          : selected.scale.heightScale,
                      },
                    })
                  }
                  className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] rounded border transition-colors ${
                    selected.scale.uniform
                      ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--accent)]'
                      : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                  }`}
                >
                  {selected.scale.uniform ? (
                    <Lock className="w-3 h-3" />
                  ) : (
                    <Unlock className="w-3 h-3" />
                  )}
                  <span>{bp.lockAspect}</span>
                </button>
              </div>

              <Slider
                label={selected.scale.uniform ? bp.uniformScale : bp.widthScale}
                value={selected.scale.widthScale}
                min={0.25}
                max={2.5}
                step={0.05}
                displayValue={`${Math.round(selected.scale.widthScale * 100)}%`}
                onChange={(v) =>
                  updateBrandingElement(selected.id, {
                    scale: {
                      ...selected.scale,
                      widthScale: v,
                      heightScale: selected.scale.uniform
                        ? v
                        : selected.scale.heightScale,
                    },
                  })
                }
              />

              {!selected.scale.uniform && (
                <Slider
                  label={bp.heightScale}
                  value={selected.scale.heightScale}
                  min={0.25}
                  max={2.5}
                  step={0.05}
                  displayValue={`${Math.round(selected.scale.heightScale * 100)}%`}
                  onChange={(v) =>
                    updateBrandingElement(selected.id, {
                      scale: {
                        ...selected.scale,
                        heightScale: v,
                      },
                    })
                  }
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
