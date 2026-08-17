import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { usePublishedVehicles, type VehicleFilters as VehicleFiltersState, type VehicleSort } from '../hooks/usePublishedVehicles'
import { VehicleCard } from '../components/VehicleCard'
import { VehicleFilters } from '../components/VehicleFilters'
import { EmptyState } from '../components/EmptyState'

const SORT_VALUES: VehicleSort[] = ['recent', 'price_asc', 'price_desc', 'mileage_asc']

function filtersFromSearchParams(params: URLSearchParams): VehicleFiltersState {
  const brandParam = params.get('marca')
  const maxPrice = params.get('preco_ate')
  const maxMileage = params.get('km_ate')
  const minYear = params.get('ano_de')
  const sortParam = params.get('ordenar')

  return {
    brand: brandParam ?? undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    maxMileage: maxMileage ? Number(maxMileage) : undefined,
    minYear: minYear ? Number(minYear) : undefined,
    sortBy: SORT_VALUES.includes(sortParam as VehicleSort) ? (sortParam as VehicleSort) : undefined,
  }
}

function searchParamsFromFilters(filters: VehicleFiltersState): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.brand) params.set('marca', filters.brand)
  if (filters.maxPrice !== undefined) params.set('preco_ate', String(filters.maxPrice))
  if (filters.maxMileage !== undefined) params.set('km_ate', String(filters.maxMileage))
  if (filters.minYear !== undefined) params.set('ano_de', String(filters.minYear))
  if (filters.sortBy) params.set('ordenar', filters.sortBy)
  return params
}

export function Catalogo() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => filtersFromSearchParams(searchParams), [searchParams])

  const { data: vehicles, isLoading } = usePublishedVehicles(filters)
  const { data: allVehicles } = usePublishedVehicles({})
  const availableBrands = useMemo(() => {
    const brands = new Set((allVehicles ?? []).map((v) => v.brand).filter((b): b is string => Boolean(b)))
    return Array.from(brands).sort()
  }, [allVehicles])

  function handleChange(updates: Partial<VehicleFiltersState>) {
    setSearchParams(searchParamsFromFilters({ ...filters, ...updates }))
  }

  function handleClear() {
    setSearchParams(new URLSearchParams())
  }

  return (
    <div>
      <section className="hero">
        <div className="hero__inner">
          <h1>Motos usadas selecionadas em Guarapuava.</h1>
          <p>Procedência verificada, documentação em dia e negociação direta pelo WhatsApp.</p>
        </div>
      </section>

      <VehicleFilters
        filters={filters}
        availableBrands={availableBrands}
        onChange={handleChange}
        onClear={handleClear}
      />

      {!isLoading && vehicles && vehicles.length === 0 && (
        <EmptyState
          title="Nenhuma moto combina com esses filtros."
          description="Tente ampliar a busca ou limpar os filtros aplicados."
          actionLabel="Limpar filtros"
          onAction={handleClear}
        />
      )}

      {vehicles && vehicles.length > 0 && (
        <>
          <h2 className="vehicle-grid__title">
            {vehicles.length} {vehicles.length === 1 ? 'moto em estoque' : 'motos em estoque'}
          </h2>
          <div className="vehicle-grid">
            {vehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
