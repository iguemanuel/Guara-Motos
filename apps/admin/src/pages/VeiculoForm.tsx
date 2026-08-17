import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { InputText } from 'primereact/inputtext'
import { InputTextarea } from 'primereact/inputtextarea'
import { InputNumber, type InputNumberValueChangeEvent } from 'primereact/inputnumber'
import { Dropdown, type DropdownChangeEvent } from 'primereact/dropdown'
import { AutoComplete, type AutoCompleteCompleteEvent } from 'primereact/autocomplete'
import { ToggleButton } from 'primereact/togglebutton'
import { Button } from 'primereact/button'
import { Tag } from 'primereact/tag'
import { confirmDialog } from 'primereact/confirmdialog'
import type { VehicleStatus, VehicleType } from '@web-motors/shared/types'
import { generateSlug } from '@web-motors/shared/lib'
import { useVehicle } from '../hooks/useVehicle'
import { useVehicleImages } from '../hooks/useVehicleImages'
import { useVehicleMutations, type VehicleInput } from '../hooks/useVehicleMutations'
import { VehiclePhotos } from '../components/VehiclePhotos'
import { statusLabel } from '../lib/statusLabel'
import {
  COLOR_OPTIONS,
  DISPLACEMENT_OPTIONS,
  GEARBOX_OPTIONS,
  KNOWN_SPEC_KEYS,
  MOTORCYCLE_BRANDS,
  filterSuggestions,
  yearOptions,
} from '../data/vehicleOptions'

const typeOptions: { label: string; value: VehicleType }[] = [
  { label: 'Moto', value: 'motorcycle' },
  { label: 'Carro', value: 'car' },
  { label: 'Caminhão', value: 'truck' },
  { label: 'Outro', value: 'other' },
]

const yearSelectOptions = yearOptions()

interface SpecRow {
  key: string
  value: string
}

function splitSpecs(specs: Record<string, string | number | null>): {
  displacement: string
  color: string
  gearbox: string
  extras: SpecRow[]
} {
  const extras: SpecRow[] = []
  let displacement = ''
  let color = ''
  let gearbox = ''

  for (const [key, raw] of Object.entries(specs)) {
    const value = raw === null ? '' : String(raw)
    if (key === 'Cilindrada') displacement = value
    else if (key === 'Cor') color = value
    else if (key === 'Câmbio') gearbox = value
    else extras.push({ key, value })
  }

  return { displacement, color, gearbox, extras }
}

function mergeSpecs(
  extras: SpecRow[],
  displacement: string,
  color: string,
  gearbox: string,
): Record<string, string | number | null> {
  const specs: Record<string, string | number | null> = {}
  for (const row of extras) {
    const key = row.key.trim()
    if (key && !KNOWN_SPEC_KEYS.includes(key as (typeof KNOWN_SPEC_KEYS)[number])) {
      specs[key] = row.value
    }
  }
  if (displacement.trim()) specs.Cilindrada = displacement.trim()
  if (color.trim()) specs.Cor = color.trim()
  if (gearbox.trim()) specs.Câmbio = gearbox.trim()
  return specs
}

export function VeiculoForm() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const { data: existingVehicle } = useVehicle(id)
  const { data: images } = useVehicleImages(id)
  const { createVehicle, updateVehicle, changeStatus, deleteVehicle } = useVehicleMutations()

  const [type, setType] = useState<VehicleType>('motorcycle')
  const [title, setTitle] = useState('')
  const [titleTouched, setTitleTouched] = useState(false)
  const [brand, setBrand] = useState('')
  const [brandSuggestions, setBrandSuggestions] = useState<string[]>([...MOTORCYCLE_BRANDS])
  const [model, setModel] = useState('')
  const [year, setYear] = useState<number | null>(null)
  const [mileage, setMileage] = useState<number | null>(null)
  const [price, setPrice] = useState<number | null>(null)
  const [description, setDescription] = useState('')
  const [displacement, setDisplacement] = useState('')
  const [displacementSuggestions, setDisplacementSuggestions] = useState<string[]>([...DISPLACEMENT_OPTIONS])
  const [color, setColor] = useState('')
  const [colorSuggestions, setColorSuggestions] = useState<string[]>([...COLOR_OPTIONS])
  const [gearbox, setGearbox] = useState('')
  const [specRows, setSpecRows] = useState<SpecRow[]>([])
  const [featured, setFeatured] = useState(false)
  const [status, setStatus] = useState<VehicleStatus>('draft')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)

  useEffect(() => {
    if (existingVehicle) {
      const known = splitSpecs(existingVehicle.specs)
      setType(existingVehicle.type)
      setTitle(existingVehicle.title)
      setTitleTouched(true)
      setBrand(existingVehicle.brand ?? '')
      setModel(existingVehicle.model ?? '')
      setYear(existingVehicle.year)
      setMileage(existingVehicle.mileage)
      setPrice(existingVehicle.price)
      setDescription(existingVehicle.description ?? '')
      setDisplacement(known.displacement)
      setColor(known.color)
      setGearbox(known.gearbox)
      setSpecRows(known.extras)
      setFeatured(existingVehicle.featured)
      setStatus(existingVehicle.status)
      setSlug(existingVehicle.slug)
      setSlugTouched(true)
    }
  }, [existingVehicle])

  useEffect(() => {
    if (!titleTouched) {
      setTitle([brand, model, year].filter(Boolean).join(' '))
    }
  }, [brand, model, year, titleTouched])

  useEffect(() => {
    if (!slugTouched) {
      setSlug(generateSlug(brand, model, year))
    }
  }, [brand, model, year, slugTouched])

  function buildInput(): VehicleInput {
    return {
      type,
      title,
      brand: brand || null,
      model: model || null,
      year,
      mileage,
      price,
      description: description || null,
      specs: mergeSpecs(specRows, displacement, color, gearbox),
      featured,
      slug,
    }
  }

  async function handleSave() {
    if (!isEditing) {
      const created = await createVehicle.mutateAsync(buildInput())
      void navigate(`/veiculos/${created.id}`, { replace: true })
      return
    }

    if (!id) return

    const doSave = async () => {
      await updateVehicle.mutateAsync({ id, patch: buildInput() })
      if (existingVehicle && status !== existingVehicle.status) {
        await changeStatus.mutateAsync({ vehicle: { ...existingVehicle, ...buildInput(), id }, status })
      }
    }

    const slugChanged = existingVehicle && slug !== existingVehicle.slug
    if (slugChanged && existingVehicle.status === 'published') {
      confirmDialog({
        message: 'Alterar o slug de um veículo publicado quebra links já compartilhados. Continuar?',
        header: 'Confirmar alteração de slug',
        icon: 'pi pi-exclamation-triangle',
        accept: () => {
          void doSave()
        },
      })
      return
    }

    await doSave()
  }

  function confirmDelete() {
    if (!existingVehicle) return
    confirmDialog({
      message: `Excluir "${existingVehicle.title}"? As fotos também serão removidas.`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Excluir',
      rejectLabel: 'Cancelar',
      accept: () => {
        deleteVehicle.mutate(existingVehicle, { onSuccess: () => void navigate('/') })
      },
    })
  }

  const saving = createVehicle.isPending || updateVehicle.isPending || changeStatus.isPending

  return (
    <div className="vehicle-form">
      <div className="admin-toolbar">
        <h1>{isEditing ? 'Editar veículo' : 'Novo veículo'}</h1>
        {isEditing && existingVehicle && <Tag value={statusLabel[existingVehicle.status]} />}
      </div>

      <section className="vehicle-form__section">
        <h2>Identificação</h2>
        <div className="vehicle-form__grid">
          <div className="field">
            <label htmlFor="v-tipo">Tipo</label>
            <Dropdown
              inputId="v-tipo"
              value={type}
              options={typeOptions}
              onChange={(e: DropdownChangeEvent) => {
                setType(e.value as VehicleType)
              }}
            />
          </div>

          <div className="field">
            <label htmlFor="v-marca">Marca</label>
            <AutoComplete
              inputId="v-marca"
              value={brand}
              suggestions={brandSuggestions}
              completeMethod={(event: AutoCompleteCompleteEvent) => {
                setBrandSuggestions(filterSuggestions(MOTORCYCLE_BRANDS, event))
              }}
              dropdown
              forceSelection={false}
              placeholder="Ex.: Honda"
              onChange={(e) => {
                setBrand(String(e.value ?? ''))
              }}
            />
          </div>

          <div className="field">
            <label htmlFor="v-modelo">Modelo</label>
            <InputText
              id="v-modelo"
              value={model}
              placeholder="Ex.: CB 500F"
              onChange={(e) => {
                setModel(e.target.value)
              }}
            />
          </div>

          <div className="field">
            <label htmlFor="v-ano">Ano</label>
            <Dropdown
              inputId="v-ano"
              value={year}
              options={yearSelectOptions}
              placeholder="Selecione o ano"
              filter
              showClear
              onChange={(e: DropdownChangeEvent) => {
                setYear((e.value as number | null) ?? null)
              }}
            />
          </div>

          <div className="field vehicle-form__full">
            <label htmlFor="v-titulo">Título no anúncio</label>
            <InputText
              id="v-titulo"
              value={title}
              onChange={(e) => {
                setTitleTouched(true)
                setTitle(e.target.value)
              }}
            />
            <small className="vehicle-form__hint">Montado automaticamente com marca, modelo e ano — pode editar.</small>
          </div>
        </div>
      </section>

      <section className="vehicle-form__section">
        <h2>Negociação</h2>
        <div className="vehicle-form__grid">
          <div className="field">
            <label htmlFor="v-km">Quilometragem</label>
            <InputNumber
              inputId="v-km"
              value={mileage}
              placeholder="Km rodados"
              suffix=" km"
              onValueChange={(e: InputNumberValueChangeEvent) => {
                setMileage(e.value ?? null)
              }}
            />
          </div>

          <div className="field">
            <label htmlFor="v-preco">Preço</label>
            <InputNumber
              inputId="v-preco"
              value={price}
              placeholder="R$ 0"
              onValueChange={(e: InputNumberValueChangeEvent) => {
                setPrice(e.value ?? null)
              }}
              mode="currency"
              currency="BRL"
              locale="pt-BR"
            />
          </div>

          <div className="field vehicle-form__full">
            <label htmlFor="v-desc">Descrição</label>
            <InputTextarea
              id="v-desc"
              value={description}
              placeholder="Diferenciais, procedência, opcionais..."
              onChange={(e) => {
                setDescription(e.target.value)
              }}
              rows={4}
              maxLength={4000}
            />
          </div>
        </div>
      </section>

      <section className="vehicle-form__section">
        <h2>Ficha técnica</h2>
        <div className="vehicle-form__grid">
          <div className="field">
            <label htmlFor="v-cilindrada">Cilindrada</label>
            <AutoComplete
              inputId="v-cilindrada"
              value={displacement}
              suggestions={displacementSuggestions}
              completeMethod={(event: AutoCompleteCompleteEvent) => {
                setDisplacementSuggestions(filterSuggestions(DISPLACEMENT_OPTIONS, event))
              }}
              dropdown
              forceSelection={false}
              placeholder="Ex.: 500 cc"
              onChange={(e) => {
                setDisplacement(String(e.value ?? ''))
              }}
            />
          </div>

          <div className="field">
            <label htmlFor="v-cor">Cor</label>
            <AutoComplete
              inputId="v-cor"
              value={color}
              suggestions={colorSuggestions}
              completeMethod={(event: AutoCompleteCompleteEvent) => {
                setColorSuggestions(filterSuggestions(COLOR_OPTIONS, event))
              }}
              dropdown
              forceSelection={false}
              placeholder="Ex.: Preta"
              onChange={(e) => {
                setColor(String(e.value ?? ''))
              }}
            />
          </div>

          <div className="field">
            <label htmlFor="v-cambio">Câmbio</label>
            <Dropdown
              inputId="v-cambio"
              value={gearbox || null}
              options={[...GEARBOX_OPTIONS]}
              placeholder="Selecione"
              showClear
              onChange={(e: DropdownChangeEvent) => {
                setGearbox((e.value as string | null) ?? '')
              }}
            />
          </div>
        </div>

        {specRows.map((row, index) => (
          <div key={index} className="spec-row">
            <InputText
              placeholder="Campo (ex.: alimentação)"
              value={row.key}
              onChange={(e) => {
                const next = [...specRows]
                next[index] = { ...row, key: e.target.value }
                setSpecRows(next)
              }}
            />
            <InputText
              placeholder="Valor"
              value={row.value}
              onChange={(e) => {
                const next = [...specRows]
                next[index] = { ...row, value: e.target.value }
                setSpecRows(next)
              }}
            />
            <Button
              icon="pi pi-trash"
              text
              severity="danger"
              aria-label="Remover campo"
              tooltip="Remover este campo da ficha técnica"
              tooltipOptions={{ position: 'top' }}
              onClick={() => {
                setSpecRows(specRows.filter((_, i) => i !== index))
              }}
            />
          </div>
        ))}
        <Button
          label="Outro campo"
          icon="pi pi-plus"
          text
          tooltip="Adiciona uma linha livre na ficha técnica"
          tooltipOptions={{ position: 'top' }}
          onClick={() => {
            setSpecRows([...specRows, { key: '', value: '' }])
          }}
        />
      </section>

      <section className="vehicle-form__section">
        <h2>Publicação</h2>
        <div className="vehicle-form__grid">
          <div className="field vehicle-form__full">
            <label htmlFor="v-slug">Link (slug)</label>
            <InputText
              id="v-slug"
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value)
                setSlugTouched(true)
              }}
            />
          </div>

          <div className="field">
            <ToggleButton
              checked={featured}
              onChange={(e) => {
                setFeatured(e.value)
              }}
              onLabel="Destaque ativado"
              offLabel="Sem destaque"
            />
          </div>

          {isEditing && (
            <div className="field">
              <label htmlFor="v-status">Status</label>
              <Dropdown
                inputId="v-status"
                value={status}
                options={Object.entries(statusLabel).map(([value, label]) => ({ label, value }))}
                onChange={(e: DropdownChangeEvent) => {
                  setStatus(e.value as VehicleStatus)
                }}
              />
            </div>
          )}
        </div>
      </section>

      <div className="admin-toolbar">
        <Button
          label="Salvar"
          icon="pi pi-check"
          loading={saving}
          tooltip={isEditing ? 'Salva as alterações neste veículo' : 'Cria o veículo como rascunho e libera o envio de fotos'}
          tooltipOptions={{ position: 'top' }}
          onClick={() => void handleSave()}
        />
        {isEditing && (
          <Button
            label="Excluir"
            icon="pi pi-trash"
            severity="danger"
            text
            tooltip="Remove o veículo e todas as fotos do bucket — não dá pra desfazer"
            tooltipOptions={{ position: 'top' }}
            onClick={confirmDelete}
          />
        )}
      </div>

      {isEditing && id ? (
        <VehiclePhotos vehicleId={id} images={images ?? []} coverImageKey={existingVehicle?.coverImageKey ?? null} />
      ) : (
        <p className="vehicle-form__photos-hint">Salve o veículo pra poder enviar fotos.</p>
      )}
    </div>
  )
}
