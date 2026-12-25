import { useMemo } from 'react';
import { getMaterialPreviewDataUrl } from '@/src/lib/materials/materialPreviewRenderer';
import { MaterialSpec } from '@/src/types/furniture';

interface MaterialSwatchProps {
  material: MaterialSpec;
  subtitle?: string;
  active: boolean;
  onClick: () => void;
}

export function MaterialSwatch({
  material,
  subtitle,
  active,
  onClick,
}: MaterialSwatchProps) {
  const previewUrl = useMemo(
    () => getMaterialPreviewDataUrl(material),
    [
      material.color,
      material.metalness,
      material.roughness,
      material.reflectivity,
      material.clearcoat,
      material.clearcoatRoughness,
      material.anisotropy,
      material.texture,
      material.textureScale,
      material.textureIntensity,
      material.opacity,
      material.transparent,
    ]
  );

  // Fallback gradient only when offscreen WebGL is unavailable
  const fallbackBg =
    material.metalness > 0.6
      ? `radial-gradient(circle at 32% 28%, #ffffff55 0%, ${material.color} 52%, #00000055 100%)`
      : `radial-gradient(circle at 32% 28%, #ffffff28 0%, ${material.color} 68%, #00000038 100%)`;

  return (
    <button
      type="button"
      onClick={onClick}
      title={material.name}
      className={`group flex items-center gap-2.5 p-2 rounded border text-start transition-colors ${
        active
          ? 'border-[var(--accent-border)] bg-[var(--bg-active)] text-[var(--text-primary)]'
          : 'border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]'
      }`}
    >
      <span className="w-8 h-8 rounded bg-[var(--bg-secondary)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0 overflow-hidden">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={material.name}
            className="w-7 h-7 object-contain drop-shadow-sm"
            draggable={false}
          />
        ) : (
          <span
            className="w-6 h-6 rounded-full"
            style={{ background: fallbackBg }}
          />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-medium leading-tight line-clamp-2 text-[var(--text-primary)]">
          {material.name}
        </span>
        {subtitle && (
          <span className="block text-[9.5px] leading-tight text-[var(--text-secondary)] truncate mt-0.5">
            {subtitle}
          </span>
        )}
      </span>
    </button>
  );
}
