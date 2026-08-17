# Web-Motors

Site de catálogo de motos com painel autoadministrável. Monorepo pnpm com dois apps React
(site público e painel admin) e um pacote compartilhado. Especificação completa em
[`docs/sdd/`](docs/sdd/README.md); regras para quem mexe no código em [`AGENTS.md`](AGENTS.md).

## Quickstart

```bash
corepack enable
pnpm install
cp .env.example .env   # preencha com as credenciais do Supabase
pnpm dev                # sobe web (5173) e admin (5174)
```

## Scripts

| Comando | Efeito |
|---------|--------|
| `pnpm dev` | sobe `web` e `admin` em paralelo |
| `pnpm --filter web dev` | sobe apenas o site |
| `pnpm --filter admin dev` | sobe apenas o painel |
| `pnpm build` | build de produção dos dois apps |
| `pnpm lint` | lint de todo o monorepo |
| `pnpm typecheck` | `tsc` (via `tsc -b`/`--noEmit`) em todos os pacotes |
| `docker compose up` | ambiente containerizado equivalente ao `pnpm dev` |

## Docker (desenvolvimento)

`docker compose up --build` sobe os dois apps com hot reload, lendo variáveis do `.env` da raiz:

- `web` em `http://localhost:5173`
- `admin` em `http://localhost:5174`

O Supabase permanece na nuvem (plano free) mesmo em desenvolvimento — não há serviço de banco
no `docker-compose.yml`.

## Variáveis de ambiente

Definidas em `.env.example` na raiz (única fonte real; `apps/web/.env.example` e
`apps/admin/.env.example` só apontam para ela, já que `envDir` em cada `vite.config.ts` lê o
`.env` da raiz):

| Variável | Descrição |
|----------|-----------|
| `VITE_SUPABASE_URL` | URL do projeto Supabase |
| `VITE_SUPABASE_ANON_KEY` | Chave anônima (pública) do Supabase |
| `VITE_STORAGE_PROVIDER` | Provider de imagens usado pelo `StorageAdapter` |
| `VITE_STORAGE_BUCKET` | Bucket de imagens dos veículos |
| `VITE_WHATSAPP_NUMBER` | Número de WhatsApp do cliente (`55DDDNUMERO`) |
| `VITE_SITE_URL` | URL pública do site |

Somente variáveis `VITE_*` (públicas por natureza). A chave `service_role` do Supabase nunca
entra no repositório, no bundle ou em log — veja `AGENTS.md` §7.

## Testar RLS manualmente

Antes de qualquer deploy que toque `supabase/migrations`, rode este roteiro no SQL Editor do
projeto Supabase (ele executa como `postgres`, que ignora RLS por padrão; `set role` simula
exatamente o papel que o PostgREST assume para as chaves `anon`/`authenticated`).

1. Aplique as migrations pendentes (`supabase db push` ou colando o SQL no editor) — inclui
   `003_rls_sold_publico.sql`, que corrige a policy original (ver nota abaixo).
2. Crie dados de teste:
   ```sql
   insert into vehicles (slug, title, status) values
     ('teste-draft', 'Rascunho', 'draft'),
     ('teste-published', 'Publicada', 'published'),
     ('teste-sold', 'Vendida', 'sold');
   insert into vehicle_images (vehicle_id, storage_key)
     select id, 'foo.jpg' from vehicles where slug = 'teste-published';
   ```
3. Como `anon` (`set role anon;`):
   - `select slug, status from vehicles;` → as linhas `published` **e** `sold`, nunca `draft`
     (migration `003_rls_sold_publico.sql` — o link de um veículo vendido continua acessível
     individualmente, só some da listagem do catálogo, que filtra `published` na query da
     aplicação, não na RLS).
   - `select count(*) from vehicle_images;` → só a imagem do veículo publicado (o `teste-sold`
     não tem imagem cadastrada neste roteiro).
   - `insert into vehicles (slug, title) values ('x', 'x');` → erro de RLS.
   - `update vehicles set title = 'x' where status = 'published';` → **0 linhas afetadas**
     (RLS nega silenciosamente em `update`/`delete`, não lança erro — confira que o título não
     mudou).
   - `delete from vehicles where status = 'published';` → **0 linhas afetadas**.
   - `reset role;`
4. Como `authenticated` (`set role authenticated;`):
   - `select count(*) from vehicles;` → as 3 linhas, incluindo `draft` e `sold`.
   - `update`/`insert`/`delete` funcionam livremente.
   - `reset role;`
5. Cascade: `delete from vehicles where slug = 'teste-published';` e confira que
   `select count(*) from vehicle_images where vehicle_id = '<id>';` retorna 0.
6. Unicidade: inserir dois veículos com o mesmo `slug` deve falhar com violação de constraint.
7. Storage: tentar enviar um objeto no bucket `vehicles` sem sessão autenticada (ex.: `curl -X
   POST .../storage/v1/object/vehicles/teste.webp` só com a `anon key`) deve falhar — só
   `authenticated` pode escrever (`002_storage_bucket.sql`).
8. Apague os dados de teste ao final.

## Arquitetura

```
apps/web        # site público, somente leitura de dados
apps/admin      # painel, leitura e escrita
packages/shared # tipos, storage adapter, client Supabase, helpers, tema
supabase/       # migrations SQL versionadas
docs/sdd/       # especificações
docs/design/    # mockups, tokens.json e decisões de design (SDD-005)
```

Regra estrutural: nenhum app importa `@supabase/supabase-js` diretamente — apenas via
`packages/shared` (`no-restricted-imports` no `eslint.config.js` da raiz garante isso).

## Tema PrimeReact

PrimeReact **10.9.8** (pinado, MIT) — não atualizar para v11 sem discutir antes: a v11 exige
licença PrimeUI (renovação anual, mesmo no tier gratuito). Detalhes e motivo em
[SDD-004 §3](docs/sdd/SDD-004-design-system-primereact.md#3-decisões).

Cada app importa, nessa ordem, em `main.tsx`: CSS base do PrimeReact, `primeicons`, fonte
Archivo, o tema `lara-*` do PrimeReact (dark no `web`, light no `admin`) e por último o override
de `packages/shared/src/theme/{dark,light}.css` (precisa vir por último pra vencer a cascata).

Componentes por caso de uso (ver detalhe completo em
[SDD-004 §5](docs/sdd/SDD-004-design-system-primereact.md#5-componentes-por-contexto)):

| Uso | Componente PrimeReact |
|-----|------------------------|
| Listagem de veículos (site) | `DataView` ou grid de `Card` |
| Galeria de fotos | `Galleria` |
| Status/destaques | `Tag` (`severity="secondary"/"success"/"danger"` para `draft`/`published`/`sold` — sem token de cor de marca, ver SDD-004 §4) |
| Filtros | `Dropdown`, `InputText`, `Slider`, `Chip` |
| CTA WhatsApp | `Button` com ícone |
| Lista do painel | `DataTable` com paginação |
| Formulário de veículo | `InputText`, `InputNumber`, `InputTextarea`, `Dropdown`, `ToggleButton`, `FileUpload` (modo `advanced`) |
| Exclusão/feedback | `ConfirmDialog`, `Toast` |
| Login | `Password`, `InputText` |
