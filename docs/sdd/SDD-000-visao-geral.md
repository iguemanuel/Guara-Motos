# SDD-000 — Visão geral do produto e escopo

Status: Rascunho
Versão: 0.1
Atualizado: 2026-08-02
Depende de: —

## 1. Contexto e objetivo

Entrega da **Proposta B** do orçamento: site institucional com catálogo de motos alimentado por um
painel autoadministrável. O cliente cadastra, edita e remove veículos sozinho, sem depender do
desenvolvedor no dia a dia.

Objetivos de negócio:

- Dar credibilidade à marca com um site responsivo e rápido.
- Permitir que cada moto tenha um **link próprio** para compartilhar no WhatsApp e redes sociais.
- Custo recorrente próximo de zero (apenas domínio, pago pelo cliente).

## 2. Escopo

### Dentro

- Catálogo público com listagem e página individual por veículo (4 a 6 fotos).
- Painel administrativo com login, CRUD de veículos e upload de imagens.
- Publicação em domínio próprio do cliente (site e painel).
- Modelo de dados genérico para **veículos** (motos hoje; carros e outros tipos depois).

### Fora (nesta entrega)

- Pagamentos, financiamento, simulação de parcelas.
- Multiusuário com papéis/permissões avançadas (existe um único perfil admin).
- Migração efetiva para bucket externo (R2/S3) — apenas a abstração é entregue (SDD-003).
- Blog, newsletter, chat interno, integração com portais externos.
- App mobile nativo.

## 3. Personas

- **Visitante**: chega pelo Google/Instagram/WhatsApp, navega no catálogo pelo celular, vê fotos e
  chama no WhatsApp. Não faz login.
- **Cliente/Admin**: dono da loja. Baixa familiaridade técnica. Precisa cadastrar uma moto em poucos
  minutos, pelo celular ou desktop, com fotos tiradas no celular.

## 4. Requisitos funcionais (nível produto)

| ID | Requisito |
|----|-----------|
| RF-01 | Visitante vê a lista de veículos publicados, com foto de capa, título, preço e ano |
| RF-02 | Visitante filtra/busca por marca, tipo e faixa de preço |
| RF-03 | Cada veículo tem URL própria e estável (`/veiculos/:slug`) |
| RF-04 | A página do veículo mostra galeria de 4 a 6 fotos, descrição e ficha técnica |
| RF-05 | Botão de WhatsApp com mensagem pré-preenchida citando o veículo |
| RF-06 | Admin faz login com e-mail e senha |
| RF-07 | Admin cria, edita, publica, marca como vendido e remove veículos |
| RF-08 | Admin envia, reordena e remove fotos do veículo |
| RF-09 | Veículo só aparece no site público quando o status é `published` |
| RF-10 | Modelo suporta outros tipos de veículo sem migração de schema |

## 5. Requisitos não funcionais

- **Responsivo**: mobile-first, testado a partir de 360 px de largura.
- **Performance**: página de veículo abre com imagens otimizadas (WebP, ~300–400 KB por foto).
- **Custo**: operar dentro dos planos gratuitos (Supabase Free e Cloudflare Pages).
- **Segurança**: nenhuma chave secreta no front-end; acesso a escrita protegido por RLS.
- **Manutenibilidade**: dois apps e um pacote compartilhado, com tipos únicos de domínio.
- **Acessibilidade**: contraste mínimo WCAG AA e navegação por teclado nos formulários.

## 6. Glossário

- **Veículo (`vehicle`)**: item do catálogo. Hoje sempre `type = 'motorcycle'`.
- **Slug**: identificador legível na URL, ex.: `honda-cb-500f-2022`.
- **Status**: `draft` (rascunho), `published` (visível no site), `sold` (vendido).
- **Storage key**: caminho do arquivo no provider de imagens, sem URL absoluta.

## 7. Critérios de aceite (produto)

1. Cadastrar uma moto no painel com 5 fotos e publicá-la faz o item aparecer no site em até 1 minuto.
2. O link individual da moto abre corretamente quando colado no WhatsApp, com título e imagem de preview.
3. Marcar como `sold` remove o veículo da listagem principal (ou exibe selo de vendido, conforme SDD-007).
4. Nenhuma ação do painel é possível sem login.

## 8. Riscos

| Risco | Mitigação |
|-------|-----------|
| Cliente subir fotos gigantes e estourar 1 GB do Supabase Free | Compressão obrigatória no upload (SDD-003) |
| Projeto Supabase Free pausar por inatividade | Documentar em SDD-008 e monitorar; upgrade se necessário |
| Cliente esquecer de publicar (fica em `draft`) | Aviso visível no painel e badge de status na lista |

## 9. Tarefas

- [x] Confirmar com o cliente: nome da marca — **Guará Motors Racing** (`@guaramotorsracing`).
- [ ] Confirmar com o cliente: número de WhatsApp real, domínio desejado (`VITE_WHATSAPP_NUMBER`
  e `VITE_SITE_URL` continuam como placeholder em `.env.example` até então).
- [ ] Aprovar SDD-000 antes de iniciar SDD-001.
