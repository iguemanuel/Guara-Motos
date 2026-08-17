import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { InputText } from 'primereact/inputtext'
import { InputTextarea } from 'primereact/inputtextarea'
import { InputNumber, type InputNumberValueChangeEvent } from 'primereact/inputnumber'
import { Dropdown, type DropdownChangeEvent } from 'primereact/dropdown'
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

const typeOptions: { label: string; value: VehicleType }[] = [
  { label: 'Moto', value: 'motorcycle' },
  { label: 'Carro', value: 'car' },
  { label: 'Caminhão', value: 'truck' },
  { label: 'Outro', value: 'other' },
]

interface SpecRow {
  key: string
  value: string
}

function specsToRows(specs: Record<string, string | number | null>): SpecRow[] {
  return Object.entries(specs).map(([key, value]) => ({ key, value: value === null ? '' : String(value) }))
}

function rowsToSpecs(rows: SpecRow[]): Record<string, string | number | null> {
  const specs: Record<string, string | number | null> = {}
  for (const row of rows) {
    if (row.key.trim()) {
      specs[row.key.trim()] = row.value
    }
  }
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
  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const [year, setYear] = useState<number | null>(null)
  const [mileage, setMileage] = useState<number | null>(null)
  const [price, setPrice] = useState<number | null>(null)
  const [description, setDescription] = useState('')
  const [specRows, setSpecRows] = useState<SpecRow[]>([])
  const [featured, setFeatured] = useState(false)
  const [status, setStatus] = useState<VehicleStatus>('draft')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)

  useEffect(() => {
    if (existingVehicle) {
      setType(existingVehicle.type)
      setTitle(existingVehicle.title)
      setBrand(existingVehicle.brand ?? '')
      setModel(existingVehicle.model ?? '')
      setYear(existingVehicle.year)
      setMileage(existingVehicle.mileage)
      setPrice(existingVehicle.price)
      setDescription(existingVehicle.description ?? '')
      setSpecRows(specsToRows(existingVehicle.specs))
      setFeatured(existingVehicle.featured)
      setStatus(existingVehicle.status)
      setSlug(existingVehicle.slug)
      setSlugTouched(true)
    }
  }, [existingVehicle])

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
      specs: rowsToSpecs(specRows),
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
        <label htmlFor="v-titulo">Título</label>
        <InputText
          id="v-titulo"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
          }}
        />
      </div>

      <div className="field">
        <label htmlFor="v-marca">Marca</label>
        <InputText
          id="v-marca"
          value={brand}
          onChange={(e) => {
            setBrand(e.target.value)
          }}
        />
      </div>

      <div className="field">
        <label htmlFor="v-modelo">Modelo</label>
        <InputText
          id="v-modelo"
          value={model}
          onChange={(e) => {
            setModel(e.target.value)
          }}
        />
      </div>

      <div className="field">
        <label htmlFor="v-ano">Ano</label>
        <InputNumber
          inputId="v-ano"
          value={year}
          onValueChange={(e: InputNumberValueChangeEvent) => {
            setYear(e.value ?? null)
          }}
          useGrouping={false}
        />
      </div>

      <div className="field">
        <label htmlFor="v-km">Km</label>
        <InputNumber
          inputId="v-km"
          value={mileage}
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
          onValueChange={(e: InputNumberValueChangeEvent) => {
            setPrice(e.value ?? null)
          }}
          mode="currency"
          currency="BRL"
          locale="pt-BR"
        />
      </div>

      <div className="field">
        <label htmlFor="v-desc">Descrição</label>
        <InputTextarea
          id="v-desc"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value)
          }}
          rows={4}
          maxLength={4000}
        />
      </div>

      <div className="field">
        <label>Ficha técnica</label>
        {specRows.map((row, index) => (
          <div key={index} className="spec-row">
            <InputText
              placeholder="Campo (ex.: cilindrada)"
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
          label="Adicionar campo"
          icon="pi pi-plus"
          text
          tooltip="Adiciona uma linha na ficha técnica (ex.: cilindrada, cor, câmbio)"
          tooltipOptions={{ position: 'top' }}
          onClick={() => {
            setSpecRows([...specRows, { key: '', value: '' }])
          }}
        />
      </div>

      <div className="field">
        <label htmlFor="v-slug">Slug</label>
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
