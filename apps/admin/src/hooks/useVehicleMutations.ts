import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getSupabaseClient } from '@web-motors/shared/supabase'
import {
  mapVehicleFromRow,
  type Vehicle,
  type VehicleRow,
  type VehicleStatus,
  type VehicleType,
} from '@web-motors/shared/types'
import { canPublish, ensureUniqueSlug, generateSlug } from '@web-motors/shared/lib'
import { createStorageAdapter } from '@web-motors/shared/storage'
import { useToast } from '../context/ToastContext'

export interface VehicleInput {
  type: VehicleType
  title: string
  brand: string | null
  model: string | null
  year: number | null
  mileage: number | null
  price: number | null
  description: string | null
  specs: Record<string, string | number | null>
  featured: boolean
  slug?: string
}

async function slugExists(slug: string, excludeId?: string): Promise<boolean> {
  let query = getSupabaseClient().from('vehicles').select('id').eq('slug', slug)
  if (excludeId) {
    query = query.neq('id', excludeId)
  }
  const { data, error } = await query.maybeSingle()
  if (error) {
    throw error
  }
  return Boolean(data)
}

async function countImages(vehicleId: string): Promise<number> {
  const { count, error } = await getSupabaseClient()
    .from('vehicle_images')
    .select('id', { count: 'exact', head: true })
    .eq('vehicle_id', vehicleId)
  if (error) {
    throw error
  }
  return count ?? 0
}

export function useVehicleMutations() {
  const queryClient = useQueryClient()
  const { notify } = useToast()

  function invalidate(id?: string) {
    void queryClient.invalidateQueries({ queryKey: ['admin', 'vehicles'] })
    if (id) {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'vehicle', id] })
    }
    void queryClient.invalidateQueries({ queryKey: ['vehicles'] })
    void queryClient.invalidateQueries({ queryKey: ['vehicle'] })
  }

  const createVehicle = useMutation({
    mutationFn: async (input: VehicleInput): Promise<Vehicle> => {
      const base = input.slug ?? generateSlug(input.brand ?? '', input.model ?? '', input.year)
      const slug = await ensureUniqueSlug(base, (candidate) => slugExists(candidate))

      const { data, error } = await getSupabaseClient()
        .from('vehicles')
        .insert({ ...input, slug, status: 'draft' })
        .select('*')
        .single<VehicleRow>()
      if (error) {
        throw error
      }
      return mapVehicleFromRow(data)
    },
    onSuccess: () => {
      invalidate()
      notify({ severity: 'success', summary: 'Rascunho criado' })
    },
    onError: () => {
      notify({ severity: 'error', summary: 'Não foi possível criar o veículo' })
    },
  })

  const updateVehicle = useMutation({
    mutationFn: async ({
      id,
      patch,
    }: {
      id: string
      patch: Partial<VehicleInput> & { slug?: string }
    }): Promise<Vehicle> => {
      let slug = patch.slug
      if (slug) {
        const exists = await slugExists(slug, id)
        if (exists) {
          throw new Error('Já existe um veículo com esse slug.')
        }
      } else {
        slug = undefined
      }

      const { data, error } = await getSupabaseClient()
        .from('vehicles')
        .update({ ...patch, ...(slug ? { slug } : {}) })
        .eq('id', id)
        .select('*')
        .single<VehicleRow>()
      if (error) {
        throw error
      }
      return mapVehicleFromRow(data)
    },
    onSuccess: (vehicle) => {
      invalidate(vehicle.id)
      notify({ severity: 'success', summary: 'Alterações salvas' })
    },
    onError: (error: Error) => {
      notify({ severity: 'error', summary: 'Não foi possível salvar', detail: error.message })
    },
  })

  const changeStatus = useMutation({
    mutationFn: async ({ vehicle, status }: { vehicle: Vehicle; status: VehicleStatus }) => {
      if (status === 'published') {
        const photoCount = await countImages(vehicle.id)
        const result = canPublish(vehicle, photoCount)
        if (!result.ok) {
          throw new Error(result.errors.join(' '))
        }
      }

      const { data, error } = await getSupabaseClient()
        .from('vehicles')
        .update({ status })
        .eq('id', vehicle.id)
        .select('*')
        .single<VehicleRow>()
      if (error) {
        throw error
      }
      return mapVehicleFromRow(data)
    },
    onSuccess: (vehicle) => {
      invalidate(vehicle.id)
      notify({ severity: 'success', summary: 'Status atualizado' })
    },
    onError: (error: Error) => {
      notify({ severity: 'error', summary: 'Não foi possível mudar o status', detail: error.message })
    },
  })

  const deleteVehicle = useMutation({
    mutationFn: async (vehicle: Vehicle) => {
      const { data: images, error: imagesError } = await getSupabaseClient()
        .from('vehicle_images')
        .select('storage_key')
        .eq('vehicle_id', vehicle.id)
      if (imagesError) {
        throw imagesError
      }
      const keys = images.map((row: { storage_key: string }) => row.storage_key)
      if (keys.length > 0) {
        await createStorageAdapter().remove(keys)
      }

      const { error } = await getSupabaseClient().from('vehicles').delete().eq('id', vehicle.id)
      if (error) {
        throw error
      }
    },
    onSuccess: () => {
      invalidate()
      notify({ severity: 'success', summary: 'Veículo excluído' })
    },
    onError: () => {
      notify({ severity: 'error', summary: 'Não foi possível excluir o veículo' })
    },
  })

  return { createVehicle, updateVehicle, changeStatus, deleteVehicle }
}
