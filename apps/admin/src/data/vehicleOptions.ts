import type { AutoCompleteCompleteEvent } from 'primereact/autocomplete'

export const MOTORCYCLE_BRANDS = [
  'Honda',
  'Yamaha',
  'Suzuki',
  'Kawasaki',
  'BMW',
  'Harley-Davidson',
  'Triumph',
  'Ducati',
  'KTM',
  'Royal Enfield',
  'Bajaj',
  'Haojue',
  'Dafra',
  'Shineray',
  'Benelli',
  'CFMoto',
  'Aprilia',
  'Husqvarna',
  'MV Agusta',
  'Indian',
  'Avelloz',
  'Voltz',
] as const

export const COLOR_OPTIONS = [
  'Preta',
  'Branca',
  'Vermelha',
  'Azul',
  'Prata',
  'Cinza',
  'Verde',
  'Amarela',
  'Laranja',
  'Marrom',
] as const

export const GEARBOX_OPTIONS = [
  { label: 'Manual', value: 'Manual' },
  { label: 'Automático', value: 'Automático' },
  { label: 'DCT / dupla embreagem', value: 'DCT' },
  { label: 'CVT', value: 'CVT' },
] as const

export const DISPLACEMENT_OPTIONS = [
  '110 cc',
  '125 cc',
  '150 cc',
  '160 cc',
  '250 cc',
  '300 cc',
  '500 cc',
  '600 cc',
  '650 cc',
  '750 cc',
  '1000 cc',
  '1200 cc',
] as const

const MIN_YEAR = 1950

export function yearOptions(): { label: string; value: number }[] {
  const maxYear = new Date().getFullYear() + 1
  const years: { label: string; value: number }[] = []
  for (let year = maxYear; year >= MIN_YEAR; year -= 1) {
    years.push({ label: String(year), value: year })
  }
  return years
}

export function filterSuggestions(items: readonly string[], event: AutoCompleteCompleteEvent): string[] {
  const query = event.query.trim().toLowerCase()
  if (!query) {
    return [...items]
  }
  return items.filter((item) => item.toLowerCase().includes(query))
}

export const KNOWN_SPEC_KEYS = ['Cilindrada', 'Cor', 'Câmbio'] as const
