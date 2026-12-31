import type { BookStyleConfig, TypographyPreset } from '../types/book';

export interface PresetExportEnvelope {
  schema: 'publab-preset/v1';
  exportedAt: string;
  preset: TypographyPreset;
}

/**
 * Serializes a TypographyPreset into a portable `.publab-preset.json` Blob.
 */
export function buildPresetJsonBlob(preset: TypographyPreset): Blob {
  const envelope: PresetExportEnvelope = {
    schema: 'publab-preset/v1',
    exportedAt: new Date().toISOString(),
    preset,
  };
  return new Blob([JSON.stringify(envelope, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
}

/**
 * Parses and validates an uploaded `.publab-preset.json` (or raw BookStyleConfig JSON).
 */
export function parsePresetJson(rawText: string, fallbackName: string): TypographyPreset {
  const parsed = JSON.parse(rawText) as Partial<PresetExportEnvelope> & {
    config?: BookStyleConfig;
    page?: BookStyleConfig['page'];
    fonts?: BookStyleConfig['fonts'];
    body?: BookStyleConfig['body'];
    headings?: BookStyleConfig['headings'];
    localizedName?: string;
    name?: string;
    description?: string;
    category?: 'book' | 'academic';
  };

  if (parsed.schema !== undefined && parsed.schema !== 'publab-preset/v1') {
    throw new Error('نسخهٔ فایل پریست PubLab پشتیبانی نمی‌شود.');
  }

  const candidatePreset = parsed.preset ?? (parsed.config ? parsed : null);
  const config =
    candidatePreset?.config ??
    (parsed.page && parsed.fonts ? (parsed as unknown as BookStyleConfig) : null);

  if (!config || !config.page || !config.fonts || !config.body || !config.headings) {
    throw new Error('فایل JSON ساختار معتبر پریست PubLab را ندارد.');
  }

  const cleanName = (
    candidatePreset?.localizedName ||
    candidatePreset?.name ||
    fallbackName.replace(/(?:\.publab-preset)?\.json$/i, '')
  ).trim();

  return {
    id: `imported-${Date.now()}`,
    name: cleanName,
    localizedName: cleanName,
    category:
      candidatePreset?.category ?? (config.editorial?.autoNumberHeadings ? 'academic' : 'book'),
    description:
      candidatePreset?.description ||
      `پریست واردشده (${config.page.widthMm}×${config.page.heightMm}mm، ${config.fonts.body} ${config.body.fontSizePt}pt)`,
    config: structuredClone(config),
  };
}
