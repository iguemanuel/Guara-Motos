import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getSupabaseClient } from '@web-motors/shared/supabase'
import {
  mapVehicleImageFromRow,
  type VehicleImage,
  type VehicleImageRow,
} from '@web-motors/shared/types'
import { buildImageKey } from '@web-motors/shared/lib'
import { compressImage, createStorageAdapter } from '@web-motors/shared/storage'
import { useToast } from '../context/ToastContext'

function imagesQueryKey(vehicleId: string) {
  return ['admin', 'vehicle-images', vehicleId]
}

export function useVehicleImages(vehicleId: string | undefined) {
  return useQuery({
    queryKey: imagesQueryKey(vehicleId ?? ''),
    enabled: Boolean(vehicleId),
    queryFn: async (): Promise<VehicleImage[]> => {
      const { data, error } = await getSupabaseClient()
        .from('vehicle_images')
        .select('*')
        .eq('vehicle_id', vehicleId)
        .order('sort_order', { ascending: true })
        .overrideTypes<VehicleImageRow[], { merge: false }>()
      if (error) {
        throw error
      }
      return data.map(mapVehicleImageFromRow)
    },
  })
}

async function setCoverIfMissing(vehicleId: string, imageKey: string) {
  const { data, error } = await getSupabaseClient()
    .from('vehicles')
    .select('cover_image_key')
    .eq('id', vehicleId)
    .single<{ cover_image_key: string | null }>()
  if (error) {
    throw error
  }
  if (!data.cover_image_key) {
    await getSupabaseClient().from('vehicles').update({ cover_image_key: imageKey }).eq('id', vehicleId)
  }
}

export function useVehicleImageMutations(vehicleId: string) {
  const queryClient = useQueryClient()
  const { notify } = useToast()

  function invalidate() {
    void queryClient.invalidateQueries({ queryKey: imagesQueryKey(vehicleId) })
    void queryClient.invalidateQueries({ queryKey: ['admin', 'vehicle', vehicleId] })
    void queryClient.invalidateQueries({ queryKey: ['vehicle'] })
  }

  const uploadImage = useMutation({
    mutationFn: async ({ file, sortOrder }: { file: File; sortOrder: number }) => {
      const { file: compressed, width, height, metTarget } = await compressImage(file)
      const key = buildImageKey(vehicleId, sortOrder)
      const result = await createStorageAdapter().upload(compressed, key)

      const { error } = await getSupabaseClient().from('vehicle_images').insert({
        vehicle_id: vehicleId,
        storage_key: result.key,
        sort_order: sortOrder,
        width,
        height,
      })
      if (error) {
        throw error
      }

      await setCoverIfMissing(vehicleId, result.key)
      return { metTarget }
    },
    onSuccess: ({ metTarget }) => {
      invalidate()
      if (!metTarget) {
        notify({
          severity: 'warn',
          summary: 'Foto enviada, mas ficou pesada',
          detail: 'Não foi possível comprimir abaixo de ~400KB.',
        })
      } else {
        notify({ severity: 'success', summary: 'Foto enviada' })
      }
    },
    onError: (error: Error) => {
      notify({ severity: 'error', summary: 'Não foi possível enviar a foto', detail: error.message })
    },
  })

  const removeImage = useMutation({
    mutationFn: async (image: VehicleImage) => {
      await createStorageAdapter().remove([image.storageKey])
      const { error } = await getSupabaseClient().from('vehicle_images').delete().eq('id', image.id)
      if (error) {
        throw error
      }

      const { data: vehicle, error: vehicleError } = await getSupabaseClient()
        .from('vehicles')
        .select('cover_image_key')
        .eq('id', vehicleId)
        .single<{ cover_image_key: string | null }>()
      if (vehicleError) {
        throw vehicleError
      }
      if (vehicle.cover_image_key === image.storageKey) {
        const { data: remaining } = await getSupabaseClient()
          .from('vehicle_images')
          .select('storage_key')
          .eq('vehicle_id', vehicleId)
          .order('sort_order', { ascending: true })
          .limit(1)
          .maybeSingle<{ storage_key: string }>()
        await getSupabaseClient()
          .from('vehicles')
          .update({ cover_image_key: remaining?.storage_key ?? null })
          .eq('id', vehicleId)
      }
    },
    onSuccess: () => {
      invalidate()
      notify({ severity: 'success', summary: 'Foto removida' })
    },
    onError: () => {
      notify({ severity: 'error', summary: 'Não foi possível remover a foto' })
    },
  })

  const reorderImages = useMutation({
    mutationFn: async ({ a, b }: { a: VehicleImage; b: VehicleImage }) => {
      const supabase = getSupabaseClient()
      const { error: errorA } = await supabase
        .from('vehicle_images')
        .update({ sort_order: b.sortOrder })
        .eq('id', a.id)
      if (errorA) {
        throw errorA
      }
      const { error: errorB } = await supabase
        .from('vehicle_images')
        .update({ sort_order: a.sortOrder })
        .eq('id', b.id)
      if (errorB) {
        throw errorB
      }
    },
    onSuccess: () => {
      invalidate()
    },
    onError: () => {
      notify({ severity: 'error', summary: 'Não foi possível reordenar as fotos' })
    },
  })

  const setCover = useMutation({
    mutationFn: async (image: VehicleImage) => {
      const { error } = await getSupabaseClient()
        .from('vehicles')
        .update({ cover_image_key: image.storageKey })
        .eq('id', vehicleId)
      if (error) {
        throw error
      }
    },
    onSuccess: () => {
      invalidate()
      notify({ severity: 'success', summary: 'Capa atualizada' })
    },
    onError: () => {
      notify({ severity: 'error', summary: 'Não foi possível definir a capa' })
    },
  })

  return { uploadImage, removeImage, reorderImages, setCover }
}
