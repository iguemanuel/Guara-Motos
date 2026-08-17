import { describe, expect, it } from 'vitest';
import { mapVehicleFromRow, mapVehicleImageFromRow, type VehicleImageRow, type VehicleRow } from './mappers';

describe('mapVehicleFromRow', () => {
  it('converte colunas snake_case para os campos camelCase da aplicação', () => {
    const row: VehicleRow = {
      id: 'v1',
      type: 'motorcycle',
      slug: 'honda-cb-650r-2021',
      title: 'CB 650R 2021',
      brand: 'Honda',
      model: 'CB 650R',
      year: 2021,
      mileage: 12400,
      price: 39900,
      description: 'Moto revisada.',
      specs: { cilindrada: '649 cc' },
      status: 'published',
      cover_image_key: 'vehicles/v1/0-abc12345.webp',
      featured: true,
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-02T00:00:00Z',
    };

    expect(mapVehicleFromRow(row)).toEqual({
      id: 'v1',
      type: 'motorcycle',
      slug: 'honda-cb-650r-2021',
      title: 'CB 650R 2021',
      brand: 'Honda',
      model: 'CB 650R',
      year: 2021,
      mileage: 12400,
      price: 39900,
      description: 'Moto revisada.',
      specs: { cilindrada: '649 cc' },
      status: 'published',
      coverImageKey: 'vehicles/v1/0-abc12345.webp',
      featured: true,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-02T00:00:00Z',
    });
  });
});

describe('mapVehicleImageFromRow', () => {
  it('converte colunas snake_case da imagem para camelCase', () => {
    const row: VehicleImageRow = {
      id: 'img1',
      vehicle_id: 'v1',
      storage_key: 'vehicles/v1/0-abc12345.webp',
      sort_order: 0,
      width: 1600,
      height: 1200,
      created_at: '2026-01-01T00:00:00Z',
    };

    expect(mapVehicleImageFromRow(row)).toEqual({
      id: 'img1',
      vehicleId: 'v1',
      storageKey: 'vehicles/v1/0-abc12345.webp',
      sortOrder: 0,
      width: 1600,
      height: 1200,
    });
  });
});
