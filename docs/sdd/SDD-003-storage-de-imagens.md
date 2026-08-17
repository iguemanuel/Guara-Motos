# SDD-003 — Storage de imagens e adapter de provider

Status: Em implementação
Versão: 0.3
Atualizado: 2026-08-16
Depende de: SDD-001, SDD-002

## 1. Contexto e objetivo

As fotos ficam **hoje no Supabase Storage** (plano gratuito), mas o projeto deve estar pronto para
migrar para um bucket externo (Cloudflare R2, S3 ou equivalente) sem reescrever o painel nem o site.
Este SDD define a abstração de storage, o formato das keys e as regras de otimização de imagem.

## 2. Escopo

### Dentro
- Interface `StorageAdapter` em `packages/shared`.
- Implementação `SupabaseStorageAdapter`.
- Bucket, políticas e convenção de keys.
- Compressão e redimensionamento no navegador antes do upload.

### Fora
- Implementação real de R2/S3 e migração dos arquivos existentes (entrega futura).
- Transformação de imagem no servidor e geração de múltiplos tamanhos (thumbnails).

## 3. Motivação da abstração

O plano gratuito do Supabase oferece 1 GB de storage e 5 GB de egress. Com fotos comprimidas, isso
cobre o catálogo inicial com folga, mas o crescimento pode exigir um bucket mais barato por GB.
Isolar o provider atrás de uma interface torna essa troca uma tarefa de configuração, não de reescrita.

## 4. Contrato

```ts
export interface UploadResult {
  key: string;
  width: number;
  height: number;
  sizeBytes: number;
}

export interface StorageAdapter {
  upload(file: File, key: string): Promise<UploadResult>;
  remove(keys: string[]): Promise<void>;
  getPublicUrl(key: string): string;
}
```

Seleção do provider em runtime:

```ts
// packages/shared/src/storage/index.ts
export function createStorageAdapter(): StorageAdapter {
  switch (import.meta.env.VITE_STORAGE_PROVIDER) {
    case 'supabase':
      return new SupabaseStorageAdapter();
    default:
      throw new Error('Provider de storage não suportado');
  }
}
```

Regras invioláveis:

- Páginas e componentes **nunca** chamam `supabase.storage` diretamente; usam o adapter.
- O banco guarda apenas `storage_key`. URLs absolutas são derivadas por `getPublicUrl`.
- Adicionar um provider novo significa criar uma classe nova e um `case` — nada mais.

## 5. Bucket e políticas (provider atual)

- Bucket: `vehicles`, com leitura pública (site estático precisa servir imagens sem sessão).
- Escrita, atualização e remoção: apenas usuários autenticados.

```sql
insert into storage.buckets (id, name, public)
values ('vehicles', 'vehicles', true)
on conflict (id) do nothing;

create policy "vehicles_public_read" on storage.objects
  for select to anon using (bucket_id = 'vehicles');

create policy "vehicles_auth_write" on storage.objects
  for all to authenticated
  using (bucket_id = 'vehicles')
  with check (bucket_id = 'vehicles');
```

## 6. Convenção de keys

```
vehicles/{vehicle_id}/{sort_order}-{uuid_curto}.webp
```

- Prefixo `vehicles/` mantém o mesmo caminho ao migrar para outro bucket.
- Nome inclui sufixo aleatório para evitar cache velho ao substituir uma foto.
- Remoção de veículo remove também os objetos: a aplicação chama `remove(keys)` antes de apagar o
  registro (não existe cascade entre banco e storage).

## 7. Otimização no upload

Feita no navegador, antes de enviar:

| Parâmetro | Valor |
|-----------|-------|
| Formato de saída | WebP (fallback JPEG se o navegador não suportar) |
| Maior dimensão | 1600 px |
| Qualidade | 0.8, ajustando até caber no limite |
| Tamanho alvo | até 400 KB por foto |
| Tamanho máximo aceito na entrada | 15 MB |
| Tipos aceitos | `image/jpeg`, `image/png`, `image/webp`, `image/heic` |

Se a compressão não atingir o alvo, o upload prossegue mas o painel exibe aviso de foto pesada.

Estimativa de consumo: 50 veículos × 6 fotos × 350 KB ≈ 105 MB, cerca de 10% do plano gratuito.

## 8. Critérios de aceite

1. Enviar uma foto de 5 MB pelo painel resulta em objeto WebP de até ~400 KB no bucket.
2. A key gravada em `vehicle_images.storage_key` segue exatamente a convenção definida.
3. Remover uma foto no painel remove o objeto do bucket e a linha do banco.
4. Remover um veículo remove todos os seus objetos do bucket.
5. Uma busca por `supabase.storage` fora de `packages/shared/src/storage` não retorna resultados.
6. Trocar `VITE_STORAGE_PROVIDER` para um valor desconhecido falha com erro claro na inicialização.

## 9. Riscos

| Risco | Mitigação |
|-------|-----------|
| Estourar 1 GB do plano gratuito | Compressão obrigatória e painel de uso monitorado (SDD-008) |
| Egress alto por muitas visitas | Cache do Cloudflare na frente do site e imagens leves |
| HEIC de iPhone não suportado na conversão | Detectar e orientar o usuário; aceitar JPEG como alternativa |

## 10. Tarefas

- [x] Implementar `StorageAdapter` e `SupabaseStorageAdapter`.
- [x] Escrever `002_storage_bucket.sql`.
- [x] Implementar utilitário de compressão de imagem no `shared` — `compressImage()` em
  `packages/shared/src/storage/compress.ts` (chamado pelo SDD-006, `useVehicleImages`). WebP com
  fallback JPEG, maior dimensão 1600px, qualidade ajustada até ~400KB, rejeita HEIC com mensagem
  clara orientando exportar como JPEG.
- [ ] Documentar o procedimento de migração futura para R2 no SDD-008.
