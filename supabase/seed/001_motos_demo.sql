-- Seed do estoque inicial — motos reais da Guará Motos Racing.
-- Rodar no SQL Editor do Supabase (roda como superuser, ignora RLS).
-- Idempotente: pode rodar de novo sem duplicar (on conflict / not exists).
--
-- Fotos: marketing da própria loja, em apps/web/public/motos/*.png (o
-- getPublicUrl deixa passar caminhos que começam com "/", sem prefixar o
-- bucket). Km zerado em todas, a pedido do cliente. Dados vindos das fotos
-- (modelo + preço); demais specs são aproximadas — ajustar quando confirmado.

begin;

-- Limpa o seed antigo de placeholders (caso tenha sido rodado antes).
delete from vehicles where slug in (
  'yamaha-mt-03-2022', 'honda-cb-650r-2021', 'kawasaki-z400-2023',
  'yamaha-mt-07-2020', 'honda-cb-500f-2022', 'kawasaki-ninja-400-2021'
);

insert into vehicles (type, slug, title, brand, model, year, mileage, price, description, specs, status, cover_image_key, featured)
values
  ('motorcycle', 'sherco-300-sef-2024', 'Sherco 300 SEF 2024', 'Sherco', '300 SEF Factory', 2024, 0, 67900.00,
   'Enduro de competição 4 tempos, com suspensão KYB e freios Brembo. Moto de trilha para pilotos exigentes.',
   '{"cilindrada":"300 cc","cor":"Azul","motor":"4 tempos","cambio":"Manual, 6 marchas","combustivel":"Gasolina","documentacao":"Em dia"}'::jsonb,
   'published', '/motos/sherco-300-sef-2024.png', true),

  ('motorcycle', 'honda-crf-450r-2020', 'Honda CRF-450R 2020', 'Honda', 'CRF 450R', 2020, 0, 42990.00,
   'Motocross Honda 450 4 tempos, referência de desempenho nas pistas. Pronta para competição.',
   '{"cilindrada":"449 cc","cor":"Vermelha","motor":"4 tempos","cambio":"Manual, 5 marchas","combustivel":"Gasolina","documentacao":"Em dia"}'::jsonb,
   'published', '/motos/honda-crf-450r-2020.png', false),

  ('motorcycle', 'mxf-300-tsxr', 'MXF 300 TSXR Zero', 'MXF', '300 TSXR', null, 0, 56490.00,
   'Nacional de alta performance, 2 tempos, leve e potente. Zero quilômetro.',
   '{"cilindrada":"300 cc","cor":"Vermelha","motor":"2 tempos","cambio":"Manual, 6 marchas","combustivel":"Gasolina","documentacao":"Em dia"}'::jsonb,
   'published', '/motos/mxf-300-tsxr.png', false),

  ('motorcycle', 'sherco-300-2t-2024', 'Sherco 300 2T 2024', 'Sherco', '300 2T', 2024, 0, 79900.00,
   'Enduro 2 tempos com torque forte em qualquer terreno. Suspensão KYB e freios Brembo.',
   '{"cilindrada":"300 cc","cor":"Azul","motor":"2 tempos","cambio":"Manual, 6 marchas","combustivel":"Gasolina","documentacao":"Em dia"}'::jsonb,
   'published', '/motos/sherco-300-2t-2024.png', true),

  ('motorcycle', 'honda-africa-twin-1100-2022', 'Honda Africa Twin 1100 2022', 'Honda', 'Africa Twin 1100', 2022, 0, 82000.00,
   'Big trail Honda para viagem e aventura, motor 1100 e porte imponente. Pronta para a estrada e o off-road.',
   '{"cilindrada":"1084 cc","cor":"Vermelha","motor":"4 tempos","cambio":"Manual, 6 marchas","combustivel":"Gasolina","documentacao":"Em dia"}'::jsonb,
   'published', '/motos/honda-africa-twin-1100-2022.png', true),

  ('motorcycle', 'scooter-duact-1000w', 'Scooter Duact 1.000W', 'Duact', 'Scooter 1.000W', null, 0, 10900.00,
   'Scooter elétrica urbana, prática e econômica. Ideal para o dia a dia na cidade, sem gastar com combustível.',
   '{"cor":"Marrom","motor":"Elétrico","potencia":"1.000 W","cambio":"Automático","combustivel":"Elétrico","documentacao":"Em dia"}'::jsonb,
   'published', '/motos/scooter-duact-1000w.png', false),

  ('other', 'e-biker-mxf-16', 'E-Biker MXF 16"', 'MXF', 'E-Biker 16"', null, 0, 5900.00,
   'Bicicleta elétrica infantil MXF aro 16 — diversão e primeiros passos no off-road elétrico.',
   '{"cor":"Verde","motor":"Elétrico","combustivel":"Elétrico","aro":"16 polegadas","documentacao":"Não se aplica"}'::jsonb,
   'published', '/motos/e-biker-mxf-16.png', false)
on conflict (slug) do nothing;

-- 1 foto por item (a capa). Não duplica se já existir.
insert into vehicle_images (vehicle_id, storage_key, sort_order, width, height)
select v.id, v.cover_image_key, 0, 640, 1138
from vehicles v
where v.slug in (
    'sherco-300-sef-2024', 'honda-crf-450r-2020', 'mxf-300-tsxr',
    'sherco-300-2t-2024', 'honda-africa-twin-1100-2022',
    'scooter-duact-1000w', 'e-biker-mxf-16'
  )
  and v.cover_image_key is not null
  and not exists (
    select 1 from vehicle_images vi where vi.vehicle_id = v.id
  );

commit;
