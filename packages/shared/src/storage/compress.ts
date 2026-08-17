// Compressão de imagem no navegador antes do upload — SDD-003 §7.
// WebP (fallback JPEG se o navegador não suportar), maior dimensão 1600px,
// qualidade ajustada até caber no alvo de ~400KB.

const MAX_INPUT_BYTES = 15 * 1024 * 1024;
const DEFAULT_MAX_DIMENSION = 1600;
const DEFAULT_TARGET_BYTES = 400 * 1024;
const MIN_QUALITY = 0.4;
const HEIC_TYPES = new Set(['image/heic', 'image/heif']);

export interface CompressImageOptions {
  maxDimension?: number;
  targetSizeBytes?: number;
  quality?: number;
}

export interface CompressedImage {
  file: File;
  width: number;
  height: number;
  metTarget: boolean;
}

export async function compressImage(
  file: File,
  options: CompressImageOptions = {},
): Promise<CompressedImage> {
  if (HEIC_TYPES.has(file.type) || /\.hei[cf]$/i.test(file.name)) {
    throw new Error(
      'Foto em formato HEIC não é suportada neste navegador. Exporte como JPEG antes de enviar.',
    );
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('Foto maior que 15 MB. Escolha uma foto menor.');
  }

  const maxDimension = options.maxDimension ?? DEFAULT_MAX_DIMENSION;
  const targetSizeBytes = options.targetSizeBytes ?? DEFAULT_TARGET_BYTES;

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    throw new Error('Não foi possível processar a imagem neste navegador.');
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  let quality = options.quality ?? 0.8;
  let blob = await canvas.convertToBlob({ type: 'image/webp', quality });
  // Navegador sem suporte a codificação WebP cai para PNG por padrão — troca
  // pro fallback JPEG do SDD-003 (PNG estouraria o alvo de tamanho em fotos).
  const mimeType = blob.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
  if (blob.type !== mimeType) {
    blob = await canvas.convertToBlob({ type: mimeType, quality });
  }

  while (blob.size > targetSizeBytes && quality > MIN_QUALITY) {
    quality -= 0.1;
    blob = await canvas.convertToBlob({ type: mimeType, quality });
  }

  const extension = mimeType === 'image/webp' ? 'webp' : 'jpg';
  const baseName = file.name.replace(/\.[^./]+$/, '');
  const compressedFile = new File([blob], `${baseName}.${extension}`, { type: mimeType });

  return { file: compressedFile, width, height, metTarget: blob.size <= targetSizeBytes };
}
