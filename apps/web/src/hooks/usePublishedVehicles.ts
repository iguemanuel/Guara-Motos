import { useQuery } from '@tanstack/react-query'
import { getSupabaseClient } from '@web-motors/shared/supabase'
import {
  mapVehicleFromRow,
  mapVehicleImageFromRow,
  type VehicleImageRow,
  type VehicleRow,
} from '@web-motors/shared/types'
import type { VehicleWithImages } from './useVehicleBySlug'

export type VehicleSort = 'recent' | 'price_asc' | 'price_desc' | 'mileage_asc'

export interface VehicleFilters {
  brand?: string
  minPrice?: number
  maxPrice?: number
  maxMileage?: number
  minYear?: number
  sortBy?: VehicleSort
}

type VehicleRowWithImages = VehicleRow & { vehicle_images: VehicleImageRow[] }

export function usePublishedVehicles(filters: VehicleFilters) {
  return useQuery({
    queryKey: ['vehicles', 'published', filters],
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<VehicleWithImages[]> => {
      // Traz as fotos de cada veículo na mesma consulta (embed do PostgREST),
      // evitando uma query por card pra montar o mini-carrossel do grid.
      let query = getSupabaseClient()
        .from('vehicles')
        .select('*, vehicle_images(*)')
        .eq('status', 'published')

      if (filters.brand) {
        query = query.eq('brand', filters.brand)
      }
      if (filters.minPrice !== undefined) {
        query = query.gte('price', filters.minPrice)
      }
      if (filters.maxPrice !== undefined) {
        query = query.lte('price', filters.maxPrice)
      }
      if (filters.maxMileage !== undefined) {
        query = query.lte('mileage', filters.maxMileage)
      }
      if (filters.minYear !== undefined) {
        query = query.gte('year', filters.minYear)
      }

      query = query.order('sort_order', { referencedTable: 'vehicle_images', ascending: true })

      switch (filters.sortBy) {
        case 'price_asc':
          query = query.order('price', { ascending: true, nullsFirst: false })
          break
        case 'price_desc':
          query = query.order('price', { ascending: false, nullsFirst: false })
          break
        case 'mileage_asc':
          query = query.order('mileage', { ascending: true, nullsFirst: false })
          break
        default:
          query = query
            .order('featured', { ascending: false })
            .order('created_at', { ascending: false })
      }

      const { data, error } = await query.overrideTypes<VehicleRowWithImages[], { merge: false }>()
      if (error) {
        throw error
      }
      return data.map((row) => ({
        ...mapVehicleFromRow(row),
        images: row.vehicle_images.map(mapVehicleImageFromRow),
      }))
    },
  })
}
