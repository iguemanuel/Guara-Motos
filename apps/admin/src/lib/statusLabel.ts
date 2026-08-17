import type { VehicleStatus } from '@web-motors/shared/types'

// Tradução de exibição do status — o valor no banco/domínio continua em
// inglês (draft/published/sold), só o texto mostrado ao usuário muda.
export const statusLabel: Record<VehicleStatus, string> = {
  draft: 'Rascunho',
  published: 'Publicado',
  sold: 'Vendido',
}
