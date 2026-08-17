# SDD — Web-Motors (Opção B)

Conjunto de documentos de especificação (Spec-Driven Development) que guiam a implementação
do site de catálogo de motos com painel autoadministrável.

Regra do projeto: **nenhum código é escrito sem um SDD aprovado**. Se a implementação divergir
do SDD, o SDD é atualizado no mesmo commit.

## Índice

| Doc | Título | Depende de |
|-----|--------|-----------|
| [SDD-000](SDD-000-visao-geral.md) | Visão geral do produto e escopo | — |
| [SDD-001](SDD-001-arquitetura-e-infra.md) | Arquitetura, monorepo, Docker e ambientes | 000 |
| [SDD-002](SDD-002-modelo-de-dados-e-rls.md) | Modelo de dados, migrations e RLS | 001 |
| [SDD-003](SDD-003-storage-de-imagens.md) | Storage de imagens e adapter de provider | 001, 002 |
| [SDD-004](SDD-004-design-system-primereact.md) | Design system e tema PrimeReact | 000 |
| [SDD-005](SDD-005-claude-design-mockups.md) | Geração do modelo visual pelo Claude Design | 000, 004 |
| [SDD-006](SDD-006-painel-admin-crud.md) | Painel administrativo (CRUD + upload) | 002, 003, 004 |
| [SDD-007](SDD-007-site-publico-catalogo.md) | Site público (catálogo + página do veículo) | 002, 003, 004, 005 |
| [SDD-008](SDD-008-deploy-e-operacao.md) | Deploy, domínio, custos e operação | 001..007 |
| [SDD-009](SDD-009-qualidade-e-testes.md) | Qualidade, testes e critérios de entrega | 001..008 |

Boas práticas obrigatórias para agentes de IA: [`AGENTS.md`](../../AGENTS.md) na raiz.

## Ciclo de trabalho

```mermaid
flowchart LR
  spec[SDD aprovado] --> impl[Implementacao]
  impl --> check[Criterios de aceite]
  check -->|falhou| impl
  check -->|passou| done[Status Concluido no SDD]
  impl -->|divergencia| spec
```

## Status dos documentos

Cada SDD começa com um bloco de metadados:

```
Status: Rascunho | Aprovado | Em implementação | Concluído
Versão: 0.1
Atualizado: AAAA-MM-DD
```

Estado atual: todos em **Rascunho**, aguardando aprovação para iniciar a implementação.

## Template para novos SDDs

```markdown
# SDD-0XX — Título

Status: Rascunho
Versão: 0.1
Atualizado: AAAA-MM-DD
Depende de: SDD-0YY

## 1. Contexto e objetivo
## 2. Escopo (dentro / fora)
## 3. Requisitos funcionais
## 4. Requisitos não funcionais
## 5. Design técnico
## 6. Contratos e interfaces
## 7. Critérios de aceite (verificáveis)
## 8. Riscos e mitigação
## 9. Tarefas
```

## Convenções

- Idioma dos documentos e do código de domínio: português (identificadores técnicos em inglês).
- Termos de domínio em inglês no código: `vehicle`, `vehicle_images`, `status`, `slug`.
- Datas no formato `AAAA-MM-DD`.
- Critérios de aceite devem ser verificáveis manualmente por quem revisa (sem ambiguidade).
