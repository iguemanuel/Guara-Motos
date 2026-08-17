import type { ComponentProps } from 'react'
import { FileUpload } from 'primereact/fileupload'
import { Button } from 'primereact/button'
import { confirmDialog } from 'primereact/confirmdialog'
import { createStorageAdapter } from '@web-motors/shared/storage'
import type { VehicleImage } from '@web-motors/shared/types'
import { useVehicleImageMutations } from '../hooks/useVehicleImages'

// FileUploadHandlerEvent não é exportado pelo pacote — deriva o tipo a partir
// da própria prop `uploadHandler` do componente.
type UploadHandler = NonNullable<ComponentProps<typeof FileUpload>['uploadHandler']>
type FileUploadHandlerEvent = Parameters<UploadHandler>[0]

interface VehiclePhotosProps {
  vehicleId: string
  images: VehicleImage[]
  coverImageKey: string | null
}

export function VehiclePhotos({ vehicleId, images, coverImageKey }: VehiclePhotosProps) {
  const { uploadImage, removeImage, reorderImages, setCover } = useVehicleImageMutations(vehicleId)
  const storage = createStorageAdapter()

  function handleUpload(event: FileUploadHandlerEvent) {
    const nextOrder = images.length > 0 ? Math.max(...images.map((i) => i.sortOrder)) + 1 : 0
    event.files.forEach((file, index) => {
      uploadImage.mutate({ file, sortOrder: nextOrder + index })
    })
    event.options.clear()
  }

  function moveUp(image: VehicleImage) {
    const sorted = [...images].sort((a, b) => a.sortOrder - b.sortOrder)
    const index = sorted.findIndex((i) => i.id === image.id)
    const previous = sorted[index - 1]
    if (previous) {
      reorderImages.mutate({ a: image, b: previous })
    }
  }

  function moveDown(image: VehicleImage) {
    const sorted = [...images].sort((a, b) => a.sortOrder - b.sortOrder)
    const index = sorted.findIndex((i) => i.id === image.id)
    const next = sorted[index + 1]
    if (next) {
      reorderImages.mutate({ a: image, b: next })
    }
  }

  function confirmRemove(image: VehicleImage) {
    confirmDialog({
      message: 'Remover esta foto?',
      header: 'Confirmar remoção',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Remover',
      rejectLabel: 'Cancelar',
      accept: () => {
        removeImage.mutate(image)
      },
    })
  }

  const sorted = [...images].sort((a, b) => a.sortOrder - b.sortOrder)

  return (
    <div className="vehicle-photos">
      <FileUpload
        mode="advanced"
        multiple
        accept="image/*"
        customUpload
        uploadHandler={handleUpload}
        chooseLabel="Escolher fotos"
        uploadLabel="Enviar"
        cancelLabel="Cancelar"
        emptyTemplate={<p>Arraste fotos aqui ou clique em "Escolher fotos".</p>}
      />

      <div className="vehicle-photos__grid">
        {sorted.map((image, index) => (
          <div key={image.id} className="vehicle-photos__item">
            <img src={storage.getPublicUrl(image.storageKey)} alt="" />
            {image.storageKey === coverImageKey && <span className="vehicle-photos__cover-badge">Capa</span>}
            <div className="vehicle-photos__actions">
              <Button
                icon="pi pi-arrow-up"
                text
                disabled={index === 0}
                aria-label="Mover para cima"
                tooltip="Mover uma posição pra cima na galeria"
                tooltipOptions={{ position: 'top' }}
                onClick={() => {
                  moveUp(image)
                }}
              />
              <Button
                icon="pi pi-arrow-down"
                text
                disabled={index === sorted.length - 1}
                aria-label="Mover para baixo"
                tooltip="Mover uma posição pra baixo na galeria"
                tooltipOptions={{ position: 'top' }}
                onClick={() => {
                  moveDown(image)
                }}
              />
              <Button
                icon="pi pi-star"
                text
                disabled={image.storageKey === coverImageKey}
                aria-label="Definir como capa"
                tooltip="Definir como foto de capa — aparece na listagem do site"
                tooltipOptions={{ position: 'top' }}
                onClick={() => {
                  setCover.mutate(image)
                }}
              />
              <Button
                icon="pi pi-trash"
                text
                severity="danger"
                aria-label="Remover foto"
                tooltip="Remover esta foto do veículo e do bucket"
                tooltipOptions={{ position: 'top' }}
                onClick={() => {
                  confirmRemove(image)
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
