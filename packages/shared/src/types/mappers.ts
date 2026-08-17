import type { Vehicle, VehicleImage, VehicleStatus, VehicleType } from './vehicle';

// Formato bruto retornado pelo Supabase (colunas snake_case de `vehicles`).
export interface VehicleRow {
  id: string;
  type: VehicleType;
  slug: string;
  title: string;
  brand: string | null;
  model: string | null;
  year: number | null;
  mileage: number | null;
  price: number | null;
  description: string | null;
  specs: Record<string, string | number | null>;
  status: VehicleStatus;
  cover_image_key: string | null;
  featured: boolean;
  created_at: string;
  updated_at: string;
}

// Formato bruto retornado pelo Supabase (colunas snake_case de `vehicle_images`).
export interface VehicleImageRow {
  id: string;
  vehicle_id: string;
  storage_key: string;
  sort_order: number;
  width: number | null;
  height: number | null;
  created_at: string;
}

export function mapVehicleFromRow(row: VehicleRow): Vehicle {
  return {
    id: row.id,
    type: row.type,
    slug: row.slug,
    title: row.title,
    brand: row.brand,
    model: row.model,
    year: row.year,
    mileage: row.mileage,
    price: row.price,
    description: row.description,
    specs: row.specs,
    status: row.status,
    coverImageKey: row.cover_image_key,
    featured: row.featured,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapVehicleImageFromRow(row: VehicleImageRow): VehicleImage {
  return {
    id: row.id,
    vehicleId: row.vehicle_id,
    storageKey: row.storage_key,
    sortOrder: row.sort_order,
    width: row.width,
    height: row.height,
  };
}
