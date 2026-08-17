import { getSupabaseClient } from '../supabase';

export * from './compress';

export interface UploadResult {
  key: string;
  width: number;
  height: number;
  sizeBytes: number;
}

export interface StorageAdapter {
  upload(file: File, key: string): Promise<UploadResult>;
  remove(keys: string[]): Promise<void>;
  getPublicUrl(key: string): string;
}

const BUCKET = 'vehicles';

async function readImageDimensions(file: File): Promise<{ width: number; height: number }> {
  const bitmap = await createImageBitmap(file);
  const { width, height } = bitmap;
  bitmap.close();
  return { width, height };
}

export class SupabaseStorageAdapter implements StorageAdapter {
  async upload(file: File, key: string): Promise<UploadResult> {
    const { width, height } = await readImageDimensions(file);
    const { data, error } = await getSupabaseClient()
      .storage.from(BUCKET)
      .upload(key, file, { contentType: file.type, upsert: false });
    if (error) {
      throw error;
    }
    return { key: data.path, width, height, sizeBytes: file.size };
  }

  async remove(keys: string[]): Promise<void> {
    const { error } = await getSupabaseClient().storage.from(BUCKET).remove(keys);
    if (error) {
      throw error;
    }
  }

  getPublicUrl(key: string): string {
    // Chaves que já são URL absoluta ou caminho a partir da raiz (ex.: fotos
    // mockadas em apps/web/public/) passam direto, sem prefixar o bucket.
    if (/^(https?:)?\/\//.test(key) || key.startsWith('/')) {
      return key;
    }
    const {
      data: { publicUrl },
    } = getSupabaseClient().storage.from(BUCKET).getPublicUrl(key);
    return publicUrl;
  }
}

export function createStorageAdapter(): StorageAdapter {
  switch (import.meta.env.VITE_STORAGE_PROVIDER) {
    case 'supabase':
      return new SupabaseStorageAdapter();
    default:
      throw new Error('Provider de storage não suportado.');
  }
}
