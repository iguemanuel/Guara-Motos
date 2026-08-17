# SDD-009 — Qualidade, testes e critérios de entrega

Status: Em implementação
Versão: 0.2
Atualizado: 2026-08-16
Depende de: SDD-001 a SDD-008

**Nota**: SDD-008 (deploy) ainda não existe — depende de contas reais (Cloudflare, domínio) que só
o cliente/dono do projeto pode provisionar. Por isso os itens deste documento que dependem de
deploy (HTTPS, sitemap acessível, conta do cliente, vídeo de treinamento) continuam pendentes; o
resto (testes unitários, roteiro de RLS, base do roteiro de aceitação) já está coberto.

## 1. Contexto e objetivo

Definir o mínimo de verificação que dá confiança sem inflar o custo de um projeto pequeno.
A estratégia é: tipos fortes, lint, testes unitários no que tem regra de negócio, e um roteiro
manual de aceitação executado antes da entrega.

## 2. Escopo

### Dentro
- Lint, formatação e checagem de tipos.
- Testes unitários das regras críticas.
- Roteiro de teste manual de ponta a ponta.
- Checklist de segurança e desempenho antes do go-live.

### Fora
- Testes end-to-end automatizados (Playwright/Cypress).
- Cobertura mínima obrigatória e testes de carga.

## 3. Ferramentas

| Camada | Ferramenta |
|--------|-----------|
| Tipos | TypeScript em modo estrito (`strict: true`) |
| Lint | ESLint (flat config), decidido no SDD-001 — o `create-vite` mais recente vem com oxlint por padrão, mas o projeto centraliza lint com ESLint na raiz |
| Testes unitários | Vitest |
| Verificação de build | `pnpm build` nos dois apps |

## 4. O que tem teste unitário

Somente lógica pura em `packages/shared`:

- Geração e normalização de slug, incluindo acentos e colisão com sufixo numérico.
- Formatação de preço em BRL e de quilometragem.
- Validação de publicação (campos obrigatórios e mínimo de 4 fotos).
- Montagem da key de storage e da mensagem de WhatsApp.
- Mapeamento `snake_case` do banco para os tipos da aplicação.

Componentes de UI não têm teste automatizado nesta entrega.

## 5. Teste manual de RLS

Executado com a chave `anon` (via console ou script), obrigatório antes do go-live:

1. `select` em `vehicles` retorna `published` e `sold`, nunca `draft` (migration
   `003_rls_sold_publico.sql` — corrige a policy original do SDD-002, que só liberava
   `published` e quebrava a página de veículo vendido, ver SDD-007 §1).
2. `insert`, `update` e `delete` em `vehicles` falham.
3. `select` em `vehicle_images` de um veículo `draft` retorna vazio.
4. Upload no bucket `vehicles` sem sessão falha.

## 6. Roteiro de aceitação (executar antes da entrega)

Nenhum destes 12 passos foi executado — dependem de navegador, senha real e (passos 3–5, 9–11)
de comportamento visual que não dá pra confirmar sem interface. A lógica que sustenta cada um já
está implementada (SDD-006/007) e coberta por teste unitário onde é lógica pura (§4); falta a
execução manual em si, a cargo de quem revisar antes da entrega ao cliente.

| # | Passo | Resultado esperado |
|---|-------|--------------------|
| 1 | Acessar o painel sem login | Redireciona para `/login` |
| 2 | Login com credenciais válidas | Entra na lista de veículos |
| 3 | Criar veículo com 5 fotos e publicar | Aparece no site em até 1 minuto após o build |
| 4 | Abrir o link do veículo no celular | Galeria funciona, CTA fixo visível |
| 5 | Colar o link no WhatsApp | Pré-visualização com título e foto |
| 6 | Tentar publicar com 3 fotos | Bloqueado com mensagem clara |
| 7 | Reordenar fotos e trocar a capa | Ordem e capa refletem no site |
| 8 | Marcar como vendido | Selo "Vendido", sem CTA de compra |
| 9 | Excluir veículo | Some do site; objetos removidos do bucket |
| 10 | Filtrar por marca e compartilhar a URL | A URL reproduz o mesmo resultado |
| 11 | Navegar em 360 px | Sem rolagem horizontal em nenhuma tela |
| 12 | Abrir slug inexistente | Página 404 |

## 7. Checklist de go-live

- [x] Nenhuma chave `service_role` no repositório ou no bundle (conferido por grep).
- [x] `.env` fora do git; `.env.example` atualizado.
- [ ] RLS testado com chave `anon` (seção 5) — critério 1 (published+sold) achou divergência real
  entre a policy documentada e a policy ativa no projeto; ver nota no topo deste documento e
  `docs/design/DECISOES.md`. Critérios 2–4 conferidos.
- [ ] Imagens comprimidas: nenhuma foto acima de ~500 KB no bucket — sem foto real enviada ainda.
- [ ] Contraste AA verificado nas telas principais — pendente de revisão visual.
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passando.
- [ ] HTTPS ativo nos dois domínios — depende do SDD-008 (deploy).
- [ ] `sitemap.xml` e `robots.txt` acessíveis — depende do script adiado no SDD-007 §6.
- [ ] Conta do cliente criada e testada — depende do SDD-008.
- [ ] Vídeo de treinamento entregue — depende do SDD-008.

## 8. Definição de pronto (por SDD)

Um SDD só é marcado como **Concluído** quando:

1. Todos os seus critérios de aceite foram verificados manualmente.
2. Lint, tipos e testes passam.
3. Divergências entre o implementado e o especificado foram refletidas no próprio documento.

## 9. Tarefas

- [x] Configurar Vitest no monorepo (`packages/shared`, `pnpm test` na raiz).
- [x] Escrever os testes das regras listadas na seção 4 (20 testes, 5 arquivos).
- [x] Documentar o script de teste de RLS (README.md).
- [ ] Executar o roteiro de aceitação e registrar o resultado — pendente, depende de navegador.
