import { Link } from 'react-router'
import { Button } from 'primereact/button'
import { Galleria } from 'primereact/galleria'
import { createStorageAdapter } from '@web-motors/shared/storage'
import type { VehicleImage } from '@web-motors/shared/types'
import { formatMileage, formatPrice } from '@web-motors/shared/lib'
import type { VehicleWithImages } from '../hooks/useVehicleBySlug'

interface VehicleCardProps {
  vehicle: VehicleWithImages
}

export function VehicleCard({ vehicle }: VehicleCardProps) {
  const storage = createStorageAdapter()
  const hasMultiplePhotos = vehicle.images.length > 1

  return (
    <article className="vehicle-card">
      {vehicle.images.length > 0 ? (
        <Galleria
          value={vehicle.images}
          numVisible={1}
          circular
          showThumbnails={false}
          showIndicators={hasMultiplePhotos}
          showItemNavigators={hasMultiplePhotos}
          className="vehicle-card__gallery"
          item={(image: VehicleImage) => (
            <Link to={`/veiculos/${vehicle.slug}`} className="vehicle-card__image-link">
              <img
                src={storage.getPublicUrl(image.storageKey)}
                alt={vehicle.title}
                loading="lazy"
                className="vehicle-card__image"
              />
            </Link>
          )}
        />
      ) : (
        <Link to={`/veiculos/${vehicle.slug}`} className="vehicle-card__image-link">
          <div className="vehicle-card__image vehicle-card__image--placeholder" aria-hidden="true">
            <i className="pi pi-image" />
          </div>
        </Link>
      )}
      <div className="vehicle-card__body">
        <p className="vehicle-card__price">{formatPrice(vehicle.price)}</p>
        <Link to={`/veiculos/${vehicle.slug}`} className="vehicle-card__title">
          {vehicle.title}
        </Link>
        <p className="vehicle-card__meta">
          {vehicle.year ?? '—'} · {formatMileage(vehicle.mileage)}
        </p>
        <Link to={`/veiculos/${vehicle.slug}`} className="vehicle-card__cta">
          <Button label="Ver detalhes" icon="pi pi-arrow-right" iconPos="right" size="small" />
        </Link>
      </div>
    </article>
  )
}
