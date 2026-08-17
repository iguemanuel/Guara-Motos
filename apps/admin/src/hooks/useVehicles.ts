import { useQuery } from '@tanstack/react-query'
import { getSupabaseClient } from '@web-motors/shared/supabase'
import { mapVehicleFromRow, type Vehicle, type VehicleRow, type VehicleStatus } from '@web-motors/shared/types'

export interface AdminVehicleFilters {
  status?: VehicleStatus
  search?: string
}

export function useVehicles(filters: AdminVehicleFilters) {
  return useQuery({
    queryKey: ['admin', 'vehicles', filters],
    queryFn: async (): Promise<Vehicle[]> => {
      let query = getSupabaseClient().from('vehicles').select('*').order('created_at', { ascending: false })

      if (filters.status) {
        query = query.eq('status', filters.status)
      }
      if (filters.search) {
        const term = `%${filters.search}%`
        query = query.or(`title.ilike.${term},brand.ilike.${term},model.ilike.${term}`)
      }

      const { data, error } = await query.overrideTypes<VehicleRow[], { merge: false }>()
      if (error) {
        throw error
      }
      return data.map(mapVehicleFromRow)
    },
  })
}
