import { useQuery } from '@tanstack/react-query'
import { getSupabaseClient } from '@web-motors/shared/supabase'
import { mapVehicleFromRow, type Vehicle, type VehicleRow } from '@web-motors/shared/types'

export function useVehicle(id: string | undefined) {
  return useQuery({
    queryKey: ['admin', 'vehicle', id],
    enabled: Boolean(id),
    queryFn: async (): Promise<Vehicle | null> => {
      const { data, error } = await getSupabaseClient()
        .from('vehicles')
        .select('*')
        .eq('id', id)
        .maybeSingle<VehicleRow>()
      if (error) {
        throw error
      }
      return data ? mapVehicleFromRow(data) : null
    },
  })
}
