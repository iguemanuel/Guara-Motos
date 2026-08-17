import { useQuery } from '@tanstack/react-query'
import { getSupabaseClient } from '@web-motors/shared/supabase'
import {
  mapVehicleFromRow,
  mapVehicleImageFromRow,
  type Vehicle,
  type VehicleImage,
  type VehicleImageRow,
  type VehicleRow,
} from '@web-motors/shared/types'

export interface VehicleWithImages extends Vehicle {
  images: VehicleImage[]
}

// Não filtra status na query: a RLS de `vehicles` já restringe o que o anon
// enxerga a `published`/`sold` (draft nunca chega aqui). `sold` continua
// acessível pela própria página (com selo), só some da listagem do catálogo.
export function useVehicleBySlug(slug: string | undefined) {
  return useQuery({
    queryKey: ['vehicle', slug],
    enabled: Boolean(slug),
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<VehicleWithImages | null> => {
      const { data: vehicleRow, error: vehicleError } = await getSupabaseClient()
        .from('vehicles')
        .select('*')
        .eq('slug', slug)
        .maybeSingle<VehicleRow>()
      if (vehicleError) {
        throw vehicleError
      }
      if (!vehicleRow) {
        return null
      }

      const { data: imageRows, error: imagesError } = await getSupabaseClient()
        .from('vehicle_images')
        .select('*')
        .eq('vehicle_id', vehicleRow.id)
        .order('sort_order', { ascending: true })
        .overrideTypes<VehicleImageRow[], { merge: false }>()
      if (imagesError) {
        throw imagesError
      }

      return { ...mapVehicleFromRow(vehicleRow), images: imageRows.map(mapVehicleImageFromRow) }
    },
  })
}
