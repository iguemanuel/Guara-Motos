-- Schema inicial: enums de veículo, tabelas vehicles/vehicle_images, índices,
-- trigger de updated_at e políticas RLS.
-- Ver docs/sdd/SDD-002-modelo-de-dados-e-rls.md.

begin;

do $$
begin
  create type vehicle_type as enum ('motorcycle', 'car', 'truck', 'other');
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  create type vehicle_status as enum ('draft', 'published', 'sold');
exception
  when duplicate_object then null;
end
$$;

create table if not exists vehicles (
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

create table if not exists vehicle_images (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references vehicles(id) on delete cascade,
  storage_key text not null,     -- caminho no provider, sem URL absoluta
  sort_order integer not null default 0,
  width integer,
  height integer,
  created_at timestamptz not null default now()
);

create index if not exists vehicles_status_created_idx on vehicles (status, created_at desc);
create index if not exists vehicles_type_idx on vehicles (type);
create index if not exists vehicle_images_vehicle_idx on vehicle_images (vehicle_id, sort_order);

-- trigger de updated_at

create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create or replace trigger vehicles_set_updated_at
  before update on vehicles
  for each row execute function set_updated_at();

-- RLS

alter table vehicles enable row level security;
alter table vehicle_images enable row level security;

-- leitura pública apenas de veículos publicados
drop policy if exists vehicles_public_read on vehicles;
create policy vehicles_public_read on vehicles
  for select to anon
  using (status = 'published');

-- admin autenticado enxerga tudo
drop policy if exists vehicles_auth_read on vehicles;
create policy vehicles_auth_read on vehicles
  for select to authenticated using (true);

drop policy if exists vehicles_auth_write on vehicles;
create policy vehicles_auth_write on vehicles
  for all to authenticated using (true) with check (true);

-- imagens seguem o status do veículo pai
drop policy if exists vehicle_images_public_read on vehicle_images;
create policy vehicle_images_public_read on vehicle_images
  for select to anon
  using (exists (
    select 1 from vehicles v
    where v.id = vehicle_images.vehicle_id and v.status = 'published'
  ));

drop policy if exists vehicle_images_auth_all on vehicle_images;
create policy vehicle_images_auth_all on vehicle_images
  for all to authenticated using (true) with check (true);

commit;
