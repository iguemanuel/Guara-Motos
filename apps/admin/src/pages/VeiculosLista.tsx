import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Dropdown, type DropdownChangeEvent } from 'primereact/dropdown'
import { InputText } from 'primereact/inputtext'
import { Tag } from 'primereact/tag'
import { Button } from 'primereact/button'
import { Message } from 'primereact/message'
import { confirmDialog } from 'primereact/confirmdialog'
import { createStorageAdapter } from '@web-motors/shared/storage'
import type { Vehicle, VehicleStatus } from '@web-motors/shared/types'
import { formatPrice } from '@web-motors/shared/lib'
import { useVehicles } from '../hooks/useVehicles'
import { useVehicleMutations } from '../hooks/useVehicleMutations'
import { statusLabel } from '../lib/statusLabel'

const statusOptions: { label: string; value: VehicleStatus | undefined }[] = [
  { label: 'Todos', value: undefined },
  ...(Object.entries(statusLabel) as [VehicleStatus, string][]).map(([value, label]) => ({
    label,
    value,
  })),
]

const statusSeverity: Record<VehicleStatus, 'secondary' | 'success' | 'danger'> = {
  draft: 'secondary',
  published: 'success',
  sold: 'danger',
}

function CoverThumb({ vehicle }: { vehicle: Vehicle }) {
  const url = vehicle.coverImageKey ? createStorageAdapter().getPublicUrl(vehicle.coverImageKey) : null
  return url ? (
    <img src={url} alt="" className="admin-thumb" />
  ) : (
    <div className="admin-thumb admin-thumb--placeholder">
      <i className="pi pi-image" />
    </div>
  )
}

export function VeiculosLista() {
  const [status, setStatus] = useState<VehicleStatus | undefined>(undefined)
  const [search, setSearch] = useState('')
  const { data: vehicles, isLoading } = useVehicles({ status, search: search || undefined })
  const { changeStatus, deleteVehicle } = useVehicleMutations()

  const hasDrafts = useMemo(() => (vehicles ?? []).some((v) => v.status === 'draft'), [vehicles])

  function confirmDelete(vehicle: Vehicle) {
    confirmDialog({
      message: `Excluir "${vehicle.title}"? As fotos também serão removidas.`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Excluir',
      rejectLabel: 'Cancelar',
      accept: () => {
        deleteVehicle.mutate(vehicle)
      },
    })
  }

  function togglePublish(vehicle: Vehicle) {
    changeStatus.mutate({ vehicle, status: vehicle.status === 'published' ? 'draft' : 'published' })
  }

  function markSold(vehicle: Vehicle) {
    changeStatus.mutate({ vehicle, status: 'sold' })
  }

  function renderActions(vehicle: Vehicle) {
    return (
      <div className="admin-row-actions">
        <Link to={`/veiculos/${vehicle.id}`}>
          <Button
            icon="pi pi-pencil"
            text
            aria-label="Editar"
            tooltip="Editar dados e fotos deste veículo"
            tooltipOptions={{ position: 'top' }}
          />
        </Link>
        <Button
          icon={vehicle.status === 'published' ? 'pi pi-eye-slash' : 'pi pi-eye'}
          text
          aria-label="Publicar ou ocultar publicação"
          tooltip={
            vehicle.status === 'published'
              ? 'Ocultar publicação — some do catálogo do site, continua salvo como rascunho'
              : 'Publicar — exige título, marca, modelo, ano, preço e pelo menos 4 fotos'
          }
          tooltipOptions={{ position: 'top' }}
          onClick={() => {
            togglePublish(vehicle)
          }}
        />
        {vehicle.status !== 'sold' && (
          <Button
            icon="pi pi-ban"
            text
            aria-label="Marcar como vendido"
            tooltip="Marcar como vendido — some da listagem, o link continua acessível com selo"
            tooltipOptions={{ position: 'top' }}
            onClick={() => {
              markSold(vehicle)
            }}
          />
        )}
        <Button
          icon="pi pi-trash"
          text
          severity="danger"
          aria-label="Excluir"
          tooltip="Excluir — remove o veículo e as fotos do bucket, sem confirmação além do diálogo"
          tooltipOptions={{ position: 'top' }}
          onClick={() => {
            confirmDelete(vehicle)
          }}
        />
      </div>
    )
  }

  return (
    <div>
      <div className="admin-toolbar">
        <h1>Veículos</h1>
        <Link to="/veiculos/novo">
          <Button
            label="Novo veículo"
            icon="pi pi-plus"
            tooltip="Abre o formulário de cadastro de um veículo novo"
            tooltipOptions={{ position: 'bottom' }}
          />
        </Link>
      </div>

      {hasDrafts && <Message severity="warn" text="Há veículos em rascunho, ainda não visíveis no site." />}

      <div className="admin-filters">
        <Dropdown
          value={status}
          options={statusOptions}
          onChange={(e: DropdownChangeEvent) => {
            setStatus(e.value as VehicleStatus | undefined)
          }}
          placeholder="Status"
        />
        <InputText
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
          }}
          placeholder="Buscar por título, marca ou modelo"
        />
      </div>

      <div className="admin-table-wrap">
        <DataTable value={vehicles ?? []} loading={isLoading} dataKey="id" emptyMessage="Nenhum veículo encontrado.">
          <Column header="Capa" body={(vehicle: Vehicle) => <CoverThumb vehicle={vehicle} />} />
          <Column field="title" header="Título" />
          <Column header="Marca/Modelo" body={(v: Vehicle) => `${v.brand ?? '—'} / ${v.model ?? '—'}`} />
          <Column field="year" header="Ano" />
          <Column header="Preço" body={(v: Vehicle) => formatPrice(v.price)} />
          <Column
            header="Status"
            body={(v: Vehicle) => <Tag value={statusLabel[v.status]} severity={statusSeverity[v.status]} />}
          />
          <Column header="Ações" body={renderActions} />
        </DataTable>
      </div>

      <div className="admin-cards">
        {(vehicles ?? []).map((vehicle) => (
          <div key={vehicle.id} className="admin-card">
            <CoverThumb vehicle={vehicle} />
            <div className="admin-card__info">
              <strong>{vehicle.title}</strong>
              <span>
                {vehicle.brand ?? '—'} / {vehicle.model ?? '—'} · {vehicle.year ?? '—'}
              </span>
              <span>{formatPrice(vehicle.price)}</span>
              <Tag value={statusLabel[vehicle.status]} severity={statusSeverity[vehicle.status]} />
            </div>
            {renderActions(vehicle)}
          </div>
        ))}
      </div>
    </div>
  )
}
