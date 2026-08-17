-- Corrige as policies de leitura pública: veículos `sold` continuam acessíveis
-- individualmente (com selo "Vendido"), só somem da listagem do catálogo — a
-- policy original (001) só liberava `published`, o que faria a página de um
-- veículo vendido dar 404 mesmo existindo. A listagem em si continua
-- filtrando `status = 'published'` na query da aplicação (SDD-007 §4).
-- Ver docs/sdd/SDD-002-modelo-de-dados-e-rls.md §5 e docs/sdd/SDD-007-site-publico-catalogo.md §5.

begin;

drop policy if exists vehicles_public_read on vehicles;
create policy vehicles_public_read on vehicles
  for select to anon
  using (status in ('published', 'sold'));

drop policy if exists vehicle_images_public_read on vehicle_images;
create policy vehicle_images_public_read on vehicle_images
  for select to anon
  using (exists (
    select 1 from vehicles v
    where v.id = vehicle_images.vehicle_id and v.status in ('published', 'sold')
  ));

commit;
