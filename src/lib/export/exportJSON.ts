import { FurnitureConfig } from '@/src/types/furniture';

export function exportConfigurationJSON(config: FurnitureConfig): void {
  const payload = {
    schema: 'metal-sign-furniture-config-v1',
    exportedAt: new Date().toISOString(),
    config,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const slug =
    config.projectName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'furniture-design';

  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseImportedJSON(rawText: string): FurnitureConfig | null {
  try {
    const parsed = JSON.parse(rawText);
    const candidate = parsed?.config ?? parsed;
    if (
      candidate &&
      typeof candidate === 'object' &&
      candidate.dimensions &&
      candidate.geometry &&
      candidate.materials &&
      candidate.led
    ) {
      return candidate as FurnitureConfig;
    }
    return null;
  } catch {
    return null;
  }
}
