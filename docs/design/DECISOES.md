# Decisões de design — Guará Motors Racing

Registro pedido pelo SDD-005 §6/§8. Datas no formato `AAAA-MM-DD`.

## 2026-08-17 — Estoque inicial no banco (motos reais)

7 motos reais da loja (fornecidas pelo cliente em fotos com modelo + preço) ficam no **banco**, via
`supabase/seed/001_motos_demo.sql` — rodado pelo cliente no SQL Editor. As fotos são o material de
marketing da própria loja, em `apps/web/public/motos/*.png` (o `getPublicUrl`, SDD-003, deixa passar
chaves que já são URL absoluta ou caminho a partir da raiz `/…`, sem prefixar o bucket). Assim os
hooks (`usePublishedVehicles`, `useVehicleBySlug`) leem tudo do Supabase normalmente, sem fallback
no código. **Km zerado em todas**, a pedido do cliente; specs além de modelo/preço são aproximadas.
Quando o cliente recadastrar pelo painel (fotos no bucket, dados confirmados), este seed e os PNGs
locais podem ser removidos.

Descartada a alternativa de mock client-side (array em `data/mockVehicles.ts` com fallback nos
hooks) a pedido do cliente — ele quis o dado no banco de verdade.

## 2026-08-16 — Origem dos mockups

O usuário forneceu 5 mockups prontos (`docs/design/screens/01-home-desktop.html` até
`05-catalogo-vazio.html`), exportados de uma ferramenta de design externa como páginas HTML
autocontidas ("Bundled Page"). Cobrem os itens 1–5 da tabela de telas do SDD-005 §4: home
desktop/mobile, página de veículo desktop/mobile, catálogo vazio/sem resultado.

Isso diverge do processo original do SDD-005 (loop de prompt-por-tela no Claude Design, §5/§8) —
as telas não passaram por esse loop, vieram prontas. O resultado final (tokens de design
consistentes, reproduzíveis num tema PrimeReact) é equivalente ao que o processo original
produziria; só o caminho até aqui foi diferente. Ver SDD-005 §1 para o registro formal da
divergência.

**Ainda faltam** as 3 telas do painel administrativo (lista de veículos, formulário de veículo,
login — itens 6–8 do SDD-005 §4). Não bloqueiam o restante do design system, mas o SDD-005 não
pode ser marcado `Concluído` até existirem.

**Conteúdo de exemplo, não aprovado pelo cliente**: os próprios mockups trazem o aviso "Modelo
visual — conteúdo de exemplo (rascunho)" — ou seja, não é um modelo com dado real do cliente nem
passou por aprovação formal (critérios de aceite 2 e 4 do SDD-005 §9 continuam pendentes).

## 2026-08-16 — Marca confirmada

Nome da marca: **Guará Motors Racing**. Instagram: `@guaramotorsracing`. Confirmado pelo usuário
como marca real do cliente (não placeholder do template). Resolve o item pendente do SDD-000 §9.

O número de WhatsApp de exemplo nos mockups (`(41) 99999-0000`) **não** é real — o usuário ainda
não forneceu o número do cliente. `VITE_WHATSAPP_NUMBER` continua como placeholder em
`.env.example` até então.

## 2026-08-16 — PrimeReact: v10 em vez de v11/Aura

O SDD-004 originalmente previa `definePreset(Aura, ...)` (`@primeuix/themes`), sistema que só
existe no PrimeReact v11. Verificação direta no npm/GitHub mostrou que a v11 não é mais MIT —
usa licença "PrimeUI" com tier gratuito "Community" limitado por receita/tamanho de equipe e que
exige renovação anual manual (risco de aviso de licença em produção se expirar), além de exigir
Tailwind no setup oficial (contradiz SDD-004 §3 "sem Tailwind").

Apresentado ao usuário, que optou por manter **PrimeReact 10.9.8 (MIT, pinado)**, sem o sistema
Aura. Tokens de marca aplicados via override de variáveis CSS que os temas `lara-*` do v10 já
expõem (`--primary-color`, `--surface-*`, `--text-color`, `--border-radius`, `--font-family`
etc.), em `packages/shared/src/theme/{dark,light}.css`. Detalhes técnicos em SDD-004 §3/§4.

## 2026-08-17 — Site público migrou pra tema escuro integral "premium"

A pedido do cliente, o miolo claro do site público (seções brancas entre header/footer escuros)
foi substituído por tema escuro integral, usando **standmotos.com.br** como referência visual:
fundos quase-pretos neutros (`#0f0f10`/`#121214`/`#1e1e21`), bordas em branco translúcido,
títulos grandes em caixa alta, rótulos de seção vermelhos com traço (`.section-tag`), botões em
caixa alta com gradiente vermelho e cards com raio 12px + hover com borda avermelhada. O vermelho
de marca (`#ec3013`) foi mantido — não adotamos o vermelho da referência. Tokens em
`packages/shared/src/theme/dark.css`; admin (light.css) intacto. Detalhes na nota de divergência
do SDD-004. O mapa do Google (embed sempre claro) recebeu `filter: invert(90%) hue-rotate(180deg)`
pra não estourar um bloco branco no meio do tema escuro.

## 2026-08-16 — Núcleo do site público (SDD-003 + SDD-007) implementado

Implementado `StorageAdapter`/`SupabaseStorageAdapter` (SDD-003) e as telas reais do site público
(SDD-007): home/catálogo com filtros sincronizados à URL, página do veículo, contato, 404 —
traduzindo os 5 mockups pra componentes PrimeReact (não copiando HTML/CSS deles, conforme SDD-005
§7). Roteamento via `react-router`, dados via `@tanstack/react-query` + Supabase real.

**Bug de RLS encontrado**: a policy de leitura pública de `vehicles` (migration 001) só liberava
`status = 'published'`, o que faria a página de um veículo `sold` dar 404 mesmo existindo —
contradiz o próprio SDD-007 §5. Migration de correção escrita em `003_rls_sold_publico.sql`
(`anon` passaria a ler `published` e `sold`; a listagem do catálogo continua filtrando `published`
na query da aplicação). Ver SDD-002 §5. **Atualização 2026-08-16**: reverificado durante o SDD-009
e a policy ativa no projeto real ainda só libera `published` — a migration 003 não pegou (rodada
incompleta ou sobre uma sessão do SQL Editor desatualizada). Pedido pro usuário rodar de novo;
segue pendente até confirmação.

**Fora desta fase**: script de pré-renderização de Open Graph/sitemap/robots.txt (SDD-007 §6) —
infraestrutura de build separada, sem utilidade enquanto não há veículo publicado de verdade.
Utilitário de compressão de imagem (SDD-003 §7) — sem chamador ainda, isso é SDD-006 (painel).
Linha de financiamento do mockup da página de veículo **não** foi implementada — fora do escopo
do produto (SDD-000 §2).

**Dado de teste**: 3 veículos com slug `teste-*` inseridos no projeto Supabase real (sem fotos,
não há pipeline de upload ainda) só pra validar visualmente grid/card/página — não é conteúdo do
cliente, remover quando houver dado real ou o painel admin existir.

## Tarefas em aberto

- [ ] Gerar as 3 telas do painel (lista, formulário, login).
- [ ] Coletar conteúdo real do cliente (motos, fotos, WhatsApp) e regenerar/validar os mockups
  com esse conteúdo.
- [ ] Aprovação formal do cliente sobre o modelo visual.
- [ ] Remover os veículos de teste (`teste-*`) quando houver dado real ou painel admin.
- [ ] Script de pré-renderização de SEO/sitemap (SDD-007 §6).
