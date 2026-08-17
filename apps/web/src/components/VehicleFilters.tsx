import { Dropdown, type DropdownChangeEvent } from 'primereact/dropdown'
import { InputNumber, type InputNumberValueChangeEvent } from 'primereact/inputnumber'
import { Button } from 'primereact/button'
import type { VehicleFilters as VehicleFiltersState, VehicleSort } from '../hooks/usePublishedVehicles'

const sortOptions: { label: string; value: VehicleSort }[] = [
  { label: 'Mais recente', value: 'recent' },
  { label: 'Menor preço', value: 'price_asc' },
  { label: 'Maior preço', value: 'price_desc' },
  { label: 'Menor km', value: 'mileage_asc' },
]

interface VehicleFiltersProps {
  filters: VehicleFiltersState
  availableBrands: string[]
  onChange: (updates: Partial<VehicleFiltersState>) => void
  onClear: () => void
}

export function VehicleFilters({ filters, availableBrands, onChange, onClear }: VehicleFiltersProps) {
  const brandOptions = availableBrands.map((brand) => ({ label: brand, value: brand }))

  return (
    <div className="vehicle-filters">
      <div className="field">
        <label htmlFor="filtro-marca">Marca</label>
        <Dropdown
          inputId="filtro-marca"
          value={filters.brand ?? null}
          options={brandOptions}
          onChange={(e: DropdownChangeEvent) => {
            onChange({ brand: (e.value as string | null) ?? undefined })
          }}
          placeholder="Qualquer"
          showClear
        />
      </div>
      <div className="field">
        <label htmlFor="filtro-preco">Preço até</label>
        <InputNumber
          inputId="filtro-preco"
          value={filters.maxPrice ?? null}
          onValueChange={(e: InputNumberValueChangeEvent) => {
            onChange({ maxPrice: e.value ?? undefined })
          }}
          mode="currency"
          currency="BRL"
          locale="pt-BR"
          placeholder="Sem limite"
        />
      </div>
      <div className="field">
        <label htmlFor="filtro-km">Km até</label>
        <InputNumber
          inputId="filtro-km"
          value={filters.maxMileage ?? null}
          onValueChange={(e: InputNumberValueChangeEvent) => {
            onChange({ maxMileage: e.value ?? undefined })
          }}
          suffix=" km"
          placeholder="Sem limite"
        />
      </div>
      <div className="field">
        <label htmlFor="filtro-ano">Ano a partir de</label>
        <InputNumber
          inputId="filtro-ano"
          value={filters.minYear ?? null}
          onValueChange={(e: InputNumberValueChangeEvent) => {
            onChange({ minYear: e.value ?? undefined })
          }}
          useGrouping={false}
          placeholder="Qualquer"
        />
      </div>
      <div className="field">
        <label htmlFor="filtro-ordenar">Ordenar por</label>
        <Dropdown
          inputId="filtro-ordenar"
          value={filters.sortBy ?? 'recent'}
          options={sortOptions}
          onChange={(e: DropdownChangeEvent) => {
            onChange({ sortBy: e.value as VehicleSort })
          }}
        />
      </div>
      <Button label="Limpar" text onClick={onClear} />
    </div>
  )
}
