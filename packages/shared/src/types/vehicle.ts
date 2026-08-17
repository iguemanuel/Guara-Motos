export type VehicleType = 'motorcycle' | 'car' | 'truck' | 'other';
export type VehicleStatus = 'draft' | 'published' | 'sold';

export interface Vehicle {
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
  coverImageKey: string | null;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VehicleImage {
  id: string;
  vehicleId: string;
  storageKey: string;
  sortOrder: number;
  width: number | null;
  height: number | null;
}
