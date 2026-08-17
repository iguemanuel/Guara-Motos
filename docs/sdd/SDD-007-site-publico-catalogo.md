# SDD-007 — Site público (catálogo e página do veículo)

Status: Em implementação
Versão: 0.4
Atualizado: 2026-08-17
Depende de: SDD-002, SDD-003, SDD-004, SDD-005

**Divergência registrada** (AGENTS.md §1): esta fase entrega o núcleo (home/catálogo com filtros,
página do veículo, contato, 404). Fora desta fase: script de pré-renderização de SEO/Open Graph e
`sitemap.xml`/`robots.txt` (§6) — infraestrutura de build separada da UI, sem utilidade enquanto
não há veículo publicado de verdade. A linha de financiamento que aparecia no mockup da página do
veículo não foi implementada — está fora do escopo do produto (SDD-000 §2).

**Divergência registrada (2026-08-17)**: a versão original deste documento definia `/` como o
próprio catálogo (hero curto + filtros + grid). A pedido do cliente, `/` passou a ser uma página de
apresentação da loja (hero de marca, blocos de confiança, teaser "Motos em destaque"), com um CTA
"Ver estoque" levando ao catálogo, que foi movido para `/estoque`. Todos os links internos que
assumiam catálogo em `/` (nav, 404, "Ver outras motos" no veículo vendido, "Ver todo o estoque" em
"Veja também") foram atualizados. §3 e §4 abaixo refletem o estado atual.

**Divergência registrada (2026-08-17, 2)**: SDD-000 §2 não previa oferta de serviços de
manutenção/oficina (fora do escopo original, que é só compra e venda de motos). A pedido do
cliente — que também presta esse serviço, confirmado pelo Instagram da loja — a home (`/`) ganhou
uma seção "Serviços de manutenção e reparos especializados" com 6 cards (ícone, título, descrição)
e CTA de WhatsApp com mensagem própria (não reaproveita `whatsappUrl`, que é específica de
veículo — ver `whatsappMessageUrl` em `packages/shared/src/lib/format.ts`). É conteúdo estático de
apresentação, sem agendamento real nem novo modelo de dados; não abre uma nova fase SDD.

Ao implementar, encontramos uma inconsistência entre este documento e o SDD-002: a RLS original só
liberava `status = 'published'` para `anon`, o que faria a página de um veículo `sold` (§5 deste
documento) dar 404 mesmo existindo. Corrigido na migration `003_rls_sold_publico.sql` — ver
SDD-002 §5.

## 1. Contexto e objetivo

Aplicativo `apps/web`, publicado em `dominio.com`. Vitrine do catálogo, otimizada para visitante
mobile que vem do Instagram e do WhatsApp e decide pela foto e pelo preço.

## 2. Escopo

### Dentro
- Home com apresentação curta da loja e catálogo.
- Filtros de marca, tipo, ano e faixa de preço, além de busca textual.
- Página individual do veículo com galeria e ficha técnica.
- CTA de WhatsApp com mensagem pré-preenchida.
- Metadados de compartilhamento (Open Graph) por veículo.
- Página de contato e página 404.

### Fora
- Carrinho, reserva online, cadastro de visitante, favoritos.
- Blog e área de conteúdo editorial.
- Renderização no servidor (o site é estático; ver seção 6 sobre pré-visualização de link).

## 3. Rotas

| Rota | Conteúdo |
|------|----------|
| `/` | Página de apresentação da loja (hero de marca, blocos de confiança, destaques) |
| `/estoque` | Catálogo com filtros |
| `/veiculos/:slug` | Detalhe do veículo |
| `/contato` | Endereço, horário e WhatsApp |
| `*` | 404 com link para o catálogo (`/estoque`) |

## 4. Home e catálogo

- **Home (`/`)**: hero full-bleed com apresentação da marca e CTA "Ver estoque" para `/estoque`;
  seção de 3 blocos de confiança (procedência verificada, documentação em dia, negociação direta
  pelo WhatsApp); seção "Motos em destaque" reaproveitando `usePublishedVehicles({})` (até 3
  veículos, mesma ordenação featured-primeiro) com CTA "Ver estoque completo" — some quando não há
  veículo publicado.
- **Catálogo (`/estoque`)**: hero compacto + layout de duas colunas — **sidebar de filtros** à
  esquerda (fixa/sticky no desktop; vira drawer aberto por um botão "Filtros" no mobile) e coluna
  principal com **toolbar** (contagem "Mostrando N motos" + ordenação) e o grid. Modelo visual
  inspirado em standmotos.com.br/estoque (registrado na divergência do SDD-004).
- Lista somente veículos com status `published`.
- Card: foto de capa, título, ano, km, preço em destaque, selo de destaque quando `featured`.
- Veículos `featured` aparecem primeiro; depois, mais recentes primeiro.
- Filtros: marca (lista single-select), faixa de preço (mínimo/máximo), ano a partir de,
  quilometragem (faixas "até X"), ordenação. Todos refletidos na query string
  (`marca`, `preco_de`, `preco_ate`, `km_ate`, `ano_de`, `ordenar`) para permitir compartilhar a
  busca. A ordenação é preservada ao limpar filtros.
- Estado vazio com mensagem e botão de limpar filtros (só quando há filtro ativo).
- Skeletons durante carregamento; nunca layout saltando.

## 5. Página do veículo

- Galeria com 4 a 6 fotos (`Galleria`), navegação por toque no mobile e miniaturas no desktop.
- Bloco de preço, título, marca/modelo/ano/km.
- Ficha técnica renderizada a partir de `specs` (chave/valor), omitindo campos vazios.
- Descrição em texto livre com quebras de linha preservadas.
- CTA de WhatsApp:
  `https://wa.me/{VITE_WHATSAPP_NUMBER}?text=Olá! Tenho interesse na {título} — {url do veículo}`.
- No mobile, CTA fixo no rodapé da tela.
- Veículo `sold`: página continua acessível com selo "Vendido" e CTA alterado para
  "Ver outras motos", sem preço em destaque.
- Slug inexistente ou veículo em `draft` renderiza a página 404.
- Seção "Veja também" com até 3 outros veículos publicados.

## 6. Compartilhamento e SEO

- Título e descrição por página (`document.title` e meta description atualizados na navegação).
- Open Graph por veículo: `og:title`, `og:description`, `og:image` (URL pública da capa), `og:url`.
- Como o app é estático (SPA), gerar no build uma página HTML por veículo publicado não é viável
  sem etapa extra; a decisão adotada é usar **pré-renderização no build** dos meta tags via script
  que consulta o Supabase e emite um HTML por slug em `dist/veiculos/{slug}/index.html`.
  O deploy é disparado novamente quando o cliente publica um veículo novo (webhook — SDD-008).
- `sitemap.xml` e `robots.txt` gerados no mesmo script.
- URLs canônicas com `VITE_SITE_URL`.

## 7. Design técnico

- Dados via TanStack Query com `staleTime` de 5 minutos.
- Hooks `usePublishedVehicles(filtros)` e `useVehicleBySlug(slug)`.
- Imagens com `loading="lazy"`, `width`/`height` definidos e `alt` com o título do veículo.
- URLs de imagem sempre via `storageAdapter.getPublicUrl(key)`.
- Nenhuma chamada de escrita no app público.

## 8. Critérios de aceite

1. Somente veículos `published` aparecem na listagem.
2. Acessar o slug de um veículo `draft` retorna 404.
3. ⚠️ Pendente — depende do script de pré-renderização de Open Graph (§6, adiado).
4. O botão de WhatsApp abre a conversa com a mensagem contendo o título e a URL do veículo.
5. A listagem funciona a 360 px sem rolagem horizontal (grid 1/2/3 colunas por breakpoint,
   SDD-004 §6).
6. Filtros aplicados aparecem na URL e a URL compartilhada reproduz o mesmo resultado.
7. Veículo marcado como vendido exibe o selo e não exibe CTA de compra.
8. ⚠️ Pendente — depende do script de sitemap (§6, adiado).

## 9. Riscos

| Risco | Mitigação |
|-------|-----------|
| Pré-visualização de link sem imagem | Pré-renderização de meta tags no build (seção 6) |
| Egress alto por fotos grandes | Compressão no upload (SDD-003) e cache do Cloudflare |
| Catálogo desatualizado após publicação | Redeploy automático por webhook (SDD-008) |

## 10. Tarefas

- [x] Layout base, cabeçalho e rodapé com dados da loja.
- [x] Catálogo com filtros sincronizados à query string.
- [x] Página do veículo com galeria e CTA.
- [ ] Script de pré-renderização de meta tags, sitemap e robots — adiado (ver nota no topo).
- [x] Página 404 e página de contato.
