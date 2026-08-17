import { InputNumber, type InputNumberValueChangeEvent } from 'primereact/inputnumber'
import { Button } from 'primereact/button'
import type { VehicleFilters as VehicleFiltersState } from '../hooks/usePublishedVehicles'

// Faixas de "até X km" — single-select, mapeadas pra maxMileage no hook.
const mileageOptions: { label: string; sub: string; value: number }[] = [
  { label: 'Até 10.000 km', sub: 'Seminovas', value: 10000 },
  { label: 'Até 30.000 km', sub: 'Pouco rodadas', value: 30000 },
  { label: 'Até 50.000 km', sub: 'Uso moderado', value: 50000 },
  { label: 'Até 100.000 km', sub: 'Todas', value: 100000 },
]

interface VehicleFiltersProps {
  filters: VehicleFiltersState
  availableBrands: string[]
  hasActiveFilters: boolean
  onChange: (updates: Partial<VehicleFiltersState>) => void
  onClear: () => void
}

export function VehicleFilters({
  filters,
  availableBrands,
  hasActiveFilters,
  onChange,
  onClear,
}: VehicleFiltersProps) {
  return (
    <div className="catalog-filters">
      <div className="catalog-filters__header">
        <span className="catalog-filters__title">
          <i className="pi pi-sliders-h" aria-hidden="true" /> Filtros
        </span>
        {hasActiveFilters && (
          <button type="button" className="catalog-filters__clear" onClick={onClear}>
            Limpar tudo
          </button>
        )}
      </div>

      <div className="catalog-filters__section">
        <span className="catalog-filters__label">Faixa de preço</span>
        <div className="catalog-filters__price">
          <InputNumber
            inputId="filtro-preco-min"
            value={filters.minPrice ?? null}
            onValueChange={(e: InputNumberValueChangeEvent) => {
              onChange({ minPrice: e.value ?? undefined })
            }}
            mode="currency"
            currency="BRL"
            locale="pt-BR"
            placeholder="Mínimo"
          />
          <span className="catalog-filters__price-sep" aria-hidden="true">
            —
          </span>
          <InputNumber
            inputId="filtro-preco-max"
            value={filters.maxPrice ?? null}
            onValueChange={(e: InputNumberValueChangeEvent) => {
              onChange({ maxPrice: e.value ?? undefined })
            }}
            mode="currency"
            currency="BRL"
            locale="pt-BR"
            placeholder="Máximo"
          />
        </div>
      </div>

      {availableBrands.length > 0 && (
        <div className="catalog-filters__section">
          <span className="catalog-filters__label">Marca</span>
          <div className="catalog-filters__options">
            {availableBrands.map((brand) => {
              const active = filters.brand === brand
              return (
                <button
                  key={brand}
                  type="button"
                  className={`catalog-filters__opt${active ? ' catalog-filters__opt--active' : ''}`}
                  aria-pressed={active}
                  onClick={() => {
                    onChange({ brand: active ? undefined : brand })
                  }}
                >
                  <span className="catalog-filters__opt-check" aria-hidden="true" />
                  <span className="catalog-filters__opt-label">{brand}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      <div className="catalog-filters__section">
        <span className="catalog-filters__label">Ano a partir de</span>
        <InputNumber
          inputId="filtro-ano"
          value={filters.minYear ?? null}
          onValueChange={(e: InputNumberValueChangeEvent) => {
            onChange({ minYear: e.value ?? undefined })
          }}
          useGrouping={false}
          placeholder="Qualquer ano"
        />
      </div>

      <div className="catalog-filters__section">
        <span className="catalog-filters__label">Quilometragem</span>
        <div className="catalog-filters__options">
          {mileageOptions.map((option) => {
            const active = filters.maxMileage === option.value
            return (
              <button
                key={option.value}
                type="button"
                className={`catalog-filters__opt${active ? ' catalog-filters__opt--active' : ''}`}
                aria-pressed={active}
                onClick={() => {
                  onChange({ maxMileage: active ? undefined : option.value })
                }}
              >
                <span className="catalog-filters__opt-check" aria-hidden="true" />
                <span className="catalog-filters__opt-body">
                  <span className="catalog-filters__opt-label">{option.label}</span>
                  <span className="catalog-filters__opt-sub">{option.sub}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {hasActiveFilters && (
        <Button
          label="Limpar filtros"
          icon="pi pi-times"
          outlined
          className="catalog-filters__clear-btn"
          onClick={onClear}
        />
      )}
    </div>
  )
}
