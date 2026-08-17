import { useMemo } from 'react'
import { Link, useParams } from 'react-router'
import { Galleria } from 'primereact/galleria'
import { Tag } from 'primereact/tag'
import { Button } from 'primereact/button'
import { useVehicleBySlug } from '../hooks/useVehicleBySlug'
import { usePublishedVehicles } from '../hooks/usePublishedVehicles'
import { VehicleCard } from '../components/VehicleCard'
import { NotFound } from './NotFound'
import { createStorageAdapter } from '@web-motors/shared/storage'
import type { VehicleImage } from '@web-motors/shared/types'
import { formatMileage, formatPrice, whatsappUrl } from '@web-motors/shared/lib'

function specLabel(key: string): string {
  const labels: Record<string, string> = {
    cilindrada: 'Cilindrada',
    cor: 'Cor',
    cambio: 'Câmbio',
    combustivel: 'Combustível',
    potencia: 'Potência',
    documentacao: 'Documentação',
  }
  return labels[key] ?? key.charAt(0).toUpperCase() + key.slice(1)
}

export function VeiculoDetalhe() {
  const { slug } = useParams<{ slug: string }>()
  const { data: vehicle, isLoading } = useVehicleBySlug(slug)
  const { data: allVehicles } = usePublishedVehicles({})

  const related = useMemo(() => {
    if (!vehicle || !allVehicles) return []
    return allVehicles.filter((v) => v.id !== vehicle.id).slice(0, 3)
  }, [vehicle, allVehicles])

  if (isLoading) {
    return null
  }

  if (!vehicle) {
    return <NotFound />
  }

  const storage = createStorageAdapter()
  const images = vehicle.images.length > 0 ? vehicle.images : []
  const specEntries = Object.entries(vehicle.specs).filter(([, value]) => value !== null && value !== '')
  const vehicleUrl = `${import.meta.env.VITE_SITE_URL}/veiculos/${vehicle.slug}`
  const sold = vehicle.status === 'sold'

  return (
    <div>
      <div className="vehicle-detail">
        <div>
          {images.length > 0 ? (
            <Galleria
              value={images}
              numVisible={5}
              showThumbnails={images.length > 1}
              showIndicators={images.length > 1}
              item={(image: VehicleImage) => (
                <img src={storage.getPublicUrl(image.storageKey)} alt={vehicle.title} style={{ width: '100%' }} />
              )}
              thumbnail={(image: VehicleImage) => (
                <img src={storage.getPublicUrl(image.storageKey)} alt="" style={{ width: '100%' }} />
              )}
            />
          ) : (
            <div className="vehicle-card__image vehicle-card__image--placeholder">
              <i className="pi pi-image" />
            </div>
          )}
        </div>

        <div>
          <div className="vehicle-detail__tags">
            {vehicle.featured && !sold && <Tag value="Destaque" severity="secondary" />}
            {sold && <Tag value="Vendido" severity="danger" icon="pi pi-ban" />}
          </div>

          <h1>{vehicle.title}</h1>
          <p>
            {vehicle.brand} · {vehicle.model} · {vehicle.year ?? '—'} · {formatMileage(vehicle.mileage)}
          </p>

          {!sold && <p className="vehicle-detail__price">{formatPrice(vehicle.price)}</p>}

          {sold ? (
            <Link to="/estoque">
              <Button label="Ver outras motos" icon="pi pi-arrow-left" />
            </Link>
          ) : (
            <a
              href={whatsappUrl(vehicle.title, vehicleUrl)}
              target="_blank"
              rel="noreferrer"
              className="cta-whatsapp cta-whatsapp--sticky"
            >
              <Button label="Chamar no WhatsApp" icon="pi pi-whatsapp" />
            </a>
          )}

          {vehicle.description && (
            <>
              <h2>Descrição</h2>
              <p style={{ whiteSpace: 'pre-line' }}>{vehicle.description}</p>
            </>
          )}

          {specEntries.length > 0 && (
            <>
              <h2>Ficha técnica</h2>
              <table className="spec-table">
                <tbody>
                  {specEntries.map(([key, value]) => (
                    <tr key={key}>
                      <td>{specLabel(key)}</td>
                      <td>{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <div className="related-vehicles">
          <h2 className="vehicle-grid__title">Veja também</h2>
          <div className="vehicle-grid">
            {related.map((v) => (
              <VehicleCard key={v.id} vehicle={v} />
            ))}
          </div>
          <div className="related-vehicles__more">
            <Link to="/estoque">
              <Button label="Ver todo o estoque" icon="pi pi-arrow-right" iconPos="right" outlined />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
