-- Bucket de imagens dos veículos e políticas de acesso.
-- Ver docs/sdd/SDD-003-storage-de-imagens.md.

begin;

insert into storage.buckets (id, name, public)
values ('vehicles', 'vehicles', true)
on conflict (id) do nothing;

drop policy if exists "vehicles_public_read" on storage.objects;
create policy "vehicles_public_read" on storage.objects
  for select to anon using (bucket_id = 'vehicles');

drop policy if exists "vehicles_auth_write" on storage.objects;
create policy "vehicles_auth_write" on storage.objects
  for all to authenticated
  using (bucket_id = 'vehicles')
  with check (bucket_id = 'vehicles');

commit;
