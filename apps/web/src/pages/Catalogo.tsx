import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Dropdown, type DropdownChangeEvent } from 'primereact/dropdown'
import { Button } from 'primereact/button'
import { Sidebar } from 'primereact/sidebar'
import { usePublishedVehicles, type VehicleFilters as VehicleFiltersState, type VehicleSort } from '../hooks/usePublishedVehicles'
import { VehicleCard } from '../components/VehicleCard'
import { VehicleFilters } from '../components/VehicleFilters'
import { EmptyState } from '../components/EmptyState'

const SORT_VALUES: VehicleSort[] = ['recent', 'price_asc', 'price_desc', 'mileage_asc']

const sortOptions: { label: string; value: VehicleSort }[] = [
  { label: 'Mais recentes', value: 'recent' },
  { label: 'Menor preço', value: 'price_asc' },
  { label: 'Maior preço', value: 'price_desc' },
  { label: 'Menor quilometragem', value: 'mileage_asc' },
]

function filtersFromSearchParams(params: URLSearchParams): VehicleFiltersState {
  const brandParam = params.get('marca')
  const minPrice = params.get('preco_de')
  const maxPrice = params.get('preco_ate')
  const maxMileage = params.get('km_ate')
  const minYear = params.get('ano_de')
  const sortParam = params.get('ordenar')

  return {
    brand: brandParam ?? undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    maxMileage: maxMileage ? Number(maxMileage) : undefined,
    minYear: minYear ? Number(minYear) : undefined,
    sortBy: SORT_VALUES.includes(sortParam as VehicleSort) ? (sortParam as VehicleSort) : undefined,
  }
}

function searchParamsFromFilters(filters: VehicleFiltersState): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.brand) params.set('marca', filters.brand)
  if (filters.minPrice !== undefined) params.set('preco_de', String(filters.minPrice))
  if (filters.maxPrice !== undefined) params.set('preco_ate', String(filters.maxPrice))
  if (filters.maxMileage !== undefined) params.set('km_ate', String(filters.maxMileage))
  if (filters.minYear !== undefined) params.set('ano_de', String(filters.minYear))
  if (filters.sortBy) params.set('ordenar', filters.sortBy)
  return params
}

function countActiveFilters(filters: VehicleFiltersState): number {
  return [filters.brand, filters.minPrice, filters.maxPrice, filters.maxMileage, filters.minYear].filter(
    (value) => value !== undefined,
  ).length
}

export function Catalogo() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const filters = useMemo(() => filtersFromSearchParams(searchParams), [searchParams])

  const { data: vehicles, isLoading } = usePublishedVehicles(filters)
  const { data: allVehicles } = usePublishedVehicles({})
  const availableBrands = useMemo(() => {
    const brands = new Set((allVehicles ?? []).map((v) => v.brand).filter((b): b is string => Boolean(b)))
    return Array.from(brands).sort()
  }, [allVehicles])

  const activeCount = countActiveFilters(filters)
  const hasActiveFilters = activeCount > 0

  function handleChange(updates: Partial<VehicleFiltersState>) {
    setSearchParams(searchParamsFromFilters({ ...filters, ...updates }))
  }

  // Limpa só os filtros; a ordenação escolhida é preservada.
  function handleClear() {
    setSearchParams(searchParamsFromFilters({ sortBy: filters.sortBy }))
  }

  const filtersNode = (
    <VehicleFilters
      filters={filters}
      availableBrands={availableBrands}
      hasActiveFilters={hasActiveFilters}
      onChange={handleChange}
      onClear={handleClear}
    />
  )

  const count = vehicles?.length ?? 0

  return (
    <div>
      <section className="catalog-hero">
        <div className="catalog-hero__inner">
          <span className="section-tag">Estoque</span>
          <h1 className="catalog-hero__title">Nosso estoque</h1>
          <p>Motos novas e seminovas selecionadas em Guarapuava — procedência verificada e documentação em dia.</p>
        </div>
      </section>

      <div className="catalog-layout">
        <aside className="catalog-layout__sidebar">{filtersNode}</aside>

        <div className="catalog-layout__main">
          <div className="catalog-toolbar">
            <div className="catalog-toolbar__info">
              {isLoading ? (
                'Carregando…'
              ) : (
                <>
                  Mostrando <strong>{count}</strong> {count === 1 ? 'moto' : 'motos'}
                </>
              )}
            </div>
            <div className="catalog-toolbar__actions">
              <Button
                className="catalog-toolbar__filter-btn"
                label={hasActiveFilters ? `Filtros (${String(activeCount)})` : 'Filtros'}
                icon="pi pi-sliders-h"
                outlined
                onClick={() => {
                  setFiltersOpen(true)
                }}
              />
              <Dropdown
                className="catalog-toolbar__sort"
                value={filters.sortBy ?? 'recent'}
                options={sortOptions}
                onChange={(e: DropdownChangeEvent) => {
                  handleChange({ sortBy: e.value as VehicleSort })
                }}
              />
            </div>
          </div>

          {!isLoading && count === 0 && (
            <EmptyState
              title="Nenhuma moto combina com esses filtros."
              description="Tente ampliar a busca ou limpar os filtros aplicados."
              actionLabel={hasActiveFilters ? 'Limpar filtros' : undefined}
              onAction={hasActiveFilters ? handleClear : undefined}
            />
          )}

          {count > 0 && (
            <div className="vehicle-grid vehicle-grid--catalog">
              {vehicles?.map((vehicle) => (
                <VehicleCard key={vehicle.id} vehicle={vehicle} />
              ))}
            </div>
          )}
        </div>
      </div>

      <Sidebar
        visible={filtersOpen}
        onHide={() => {
          setFiltersOpen(false)
        }}
        position="left"
        className="catalog-filters-drawer"
        header="Filtros"
      >
        {filtersNode}
      </Sidebar>
    </div>
  )
}
