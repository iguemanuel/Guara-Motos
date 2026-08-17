import type { Vehicle } from '../types';

const MIN_PHOTOS_TO_PUBLISH = 4;

export function canPublish(
  vehicle: Pick<Vehicle, 'title' | 'brand' | 'model' | 'year' | 'price'>,
  photoCount: number,
): { ok: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!vehicle.title) {
    errors.push('Título é obrigatório.');
  }
  if (!vehicle.brand) {
    errors.push('Marca é obrigatória.');
  }
  if (!vehicle.model) {
    errors.push('Modelo é obrigatório.');
  }
  if (vehicle.year === null) {
    errors.push('Ano é obrigatório.');
  }
  if (vehicle.price === null) {
    errors.push('Preço é obrigatório.');
  }
  if (photoCount < MIN_PHOTOS_TO_PUBLISH) {
    errors.push(`São necessárias pelo menos ${String(MIN_PHOTOS_TO_PUBLISH)} fotos.`);
  }

  return { ok: errors.length === 0, errors };
}
