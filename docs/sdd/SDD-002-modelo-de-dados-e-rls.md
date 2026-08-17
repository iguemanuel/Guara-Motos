# SDD-002 — Modelo de dados, migrations e RLS

Status: Em implementação
Versão: 0.2
Atualizado: 2026-08-16
Depende de: SDD-001

## 1. Contexto e objetivo

Definir o schema Postgres no Supabase, as políticas de segurança em nível de linha (RLS) e o
versionamento das migrations. O modelo precisa ser genérico o suficiente para receber outros tipos
de veículo sem alteração estrutural.

## 2. Escopo

### Dentro
- Tabelas `vehicles` e `vehicle_images`.
- Enums de tipo e status, índices, trigger de `updated_at`.
- Políticas RLS para leitura pública e escrita autenticada.
- Migrations SQL versionadas em `supabase/migrations`.

### Fora
- Tabela de usuários própria (usa `auth.users` do Supabase).
- Histórico de auditoria e soft delete com retenção.

## 3. Schema

```sql
create type vehicle_type as enum ('motorcycle', 'car', 'truck', 'other');
create type vehicle_status as enum ('draft', 'published', 'sold');

create table vehicles (
  id uuid primary key default gen_random_uuid(),
  type vehicle_type not null default 'motorcycle',
  slug text not null unique,
  title text not null,
  brand text,
  model text,
  year integer,
  mileage integer,                          -- km rodados
  price numeric(12,2),
  description text,
  specs jsonb not null default '{}'::jsonb, -- cilindrada, cor, câmbio, etc.
  status vehicle_status not null default 'draft',
  cover_image_key text,                     -- key da foto de capa
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table vehicle_images (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references vehicles(id) on delete cascade,
  storage_key text not null,     -- caminho no provider, sem URL absoluta
  sort_order integer not null default 0,
  width integer,
  height integer,
  created_at timestamptz not null default now()
);

create index vehicles_status_created_idx on vehicles (status, created_at desc);
create index vehicles_type_idx on vehicles (type);
create index vehicle_images_vehicle_idx on vehicle_images (vehicle_id, sort_order);
```

Regras de domínio:

- `slug` é gerado a partir de marca + modelo + ano e deve ser único; em colisão, sufixo numérico.
- `specs` guarda campos livres da ficha técnica (chave/valor), permitindo tipos diferentes de veículo.
- `cover_image_key` referencia uma das keys presentes em `vehicle_images`.
- A quantidade recomendada de imagens é 4 a 6; a validação é feita na aplicação (SDD-006), não no banco.

## 4. Trigger de atualização

```sql
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger vehicles_set_updated_at
  before update on vehicles
  for each row execute function set_updated_at();
```

## 5. RLS

```sql
alter table vehicles enable row level security;
alter table vehicle_images enable row level security;

-- leitura pública: published (catálogo) e sold (link direto continua acessível
-- com selo "Vendido", conforme SDD-007 §5) — draft nunca é exposto ao anon.
create policy vehicles_public_read on vehicles
  for select to anon
  using (status in ('published', 'sold'));

-- admin autenticado enxerga tudo
create policy vehicles_auth_read on vehicles
  for select to authenticated using (true);

create policy vehicles_auth_write on vehicles
  for all to authenticated using (true) with check (true);

-- imagens seguem o status do veículo pai
create policy vehicle_images_public_read on vehicle_images
  for select to anon
  using (exists (
    select 1 from vehicles v
    where v.id = vehicle_images.vehicle_id and v.status in ('published', 'sold')
  ));

create policy vehicle_images_auth_all on vehicle_images
  for all to authenticated using (true) with check (true);
```

Decisão: qualquer usuário autenticado é admin. Não há papéis adicionais nesta entrega — o acesso é
controlado pela criação manual de contas no Supabase Auth (SDD-008).

**Correção pós-implementação** (migration `003_rls_sold_publico.sql`): a policy original só
liberava `published` para `anon`, o que faria a página de um veículo `sold` retornar 404 mesmo
existindo — contradiz o SDD-007 §5 ("veículo sold: página continua acessível com selo Vendido").
A listagem do catálogo continua filtrando `status = 'published'` na query da aplicação (SDD-007
§4); só o acesso individual por slug ficou mais permissivo.

## 6. Migrations

- Arquivos em `supabase/migrations`, nomeados `NNN_descricao.sql` em ordem crescente.
- Cada migration é idempotente na medida do possível (`if not exists` onde couber).
- Migration inicial: `001_schema_inicial.sql` (tipos, tabelas, índices, trigger, RLS).
- Migration seguinte: `002_storage_bucket.sql` (bucket e policies — detalhado no SDD-003).
- Nenhuma alteração de schema é feita pelo painel do Supabase sem migration equivalente no repositório.

## 7. Contratos consumidos pela aplicação

Tipos em `packages/shared/src/types`:

```ts
export type VehicleType = 'motorcycle' | 'car' | 'truck' | 'other';
export type VehicleStatus = 'draft' | 'published' | 'sold';

export interface Vehicle {
  id: string;
  type: VehicleType;
  slug: string;
  title: string;
  brand: string | null;
  model: string | null;
  year: number | null;
  mileage: number | null;
  price: number | null;
  description: string | null;
  specs: Record<string, string | number | null>;
  status: VehicleStatus;
  coverImageKey: string | null;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VehicleImage {
  id: string;
  vehicleId: string;
  storageKey: string;
  sortOrder: number;
  width: number | null;
  height: number | null;
}
```

Conversão entre `snake_case` do banco e `camelCase` da aplicação fica em mappers no `shared`.

## 8. Critérios de aceite

1. Rodar as migrations em um projeto Supabase limpo cria o schema sem erros.
2. Com a chave `anon`, um `select` em `vehicles` retorna somente registros `published` ou `sold`
   (nunca `draft`); a listagem do catálogo (SDD-007) filtra `published` na query da aplicação.
3. Com a chave `anon`, `insert`, `update` e `delete` em `vehicles` falham.
4. Autenticado, o admin lê e grava todos os registros, inclusive `draft` e `sold`.
5. Apagar um veículo apaga suas linhas em `vehicle_images` (cascade).
6. Inserir dois veículos com o mesmo `slug` falha por violação de unicidade.

## 9. Riscos

| Risco | Mitigação |
|-------|-----------|
| Divergência entre painel do Supabase e migrations | Proibido alterar schema pela UI sem migration |
| Vazamento de rascunhos | Teste explícito de RLS com chave `anon` antes do deploy |

## 10. Tarefas

- [x] Escrever `001_schema_inicial.sql`.
- [x] Escrever teste manual de RLS documentado no README.
- [x] Criar mappers e tipos no `packages/shared`.
