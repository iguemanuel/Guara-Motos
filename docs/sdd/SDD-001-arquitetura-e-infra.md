# SDD-001 — Arquitetura, monorepo, Docker e ambientes

Status: Em implementação
Versão: 0.1
Atualizado: 2026-08-02
Depende de: SDD-000

## 1. Contexto e objetivo

Definir a estrutura de código, as dependências e os ambientes de execução dos dois aplicativos
(site público e painel), garantindo custo mínimo e possibilidade de troca de provider de imagens.

## 2. Escopo

### Dentro
- Monorepo com dois apps React e um pacote compartilhado.
- Configuração de Vite, TypeScript, lint e Docker Compose para desenvolvimento.
- Definição de variáveis de ambiente.

### Fora
- Backend próprio em Node/Express (o acesso ao Supabase é feito direto do front).
- Kubernetes, VPS, CI/CD avançado com múltiplos ambientes de staging.

## 3. Decisões de arquitetura

| Tema | Decisão |
|------|---------|
| Runtime | Node 22 LTS |
| Gerenciador | pnpm workspaces |
| Framework | React 19 + Vite + TypeScript |
| UI | PrimeReact (preset Aura customizado — SDD-004) |
| Estado de servidor | TanStack Query |
| Rotas | React Router |
| Backend | Supabase (Postgres + Auth + Storage) |
| Hospedagem | Cloudflare Pages (dois projetos estáticos) |
| Containers | Docker Compose apenas para desenvolvimento local |

Justificativa: sem servidor próprio, o custo recorrente fica em zero e a superfície de operação
é mínima. O acoplamento ao Supabase é isolado em `packages/shared`.

## 4. Estrutura do monorepo

```
Web-Motors/
  apps/
    web/                 # site público (dominio.com)
      src/
        pages/           # Home, VeiculoDetalhe, Contato, NotFound
        components/
        hooks/
    admin/               # painel (admin.dominio.com)
      src/
        pages/           # Login, VeiculosLista, VeiculoForm
        components/
        hooks/
  packages/
    shared/
      src/
        types/           # Vehicle, VehicleImage, VehicleStatus, VehicleType
        storage/         # StorageAdapter + SupabaseStorageAdapter (SDD-003)
        supabase/        # criação do client
        lib/             # slug, formatação de preço, validações
  supabase/
    migrations/          # SQL versionado (SDD-002)
  docs/
    sdd/                 # esta pasta
    design/              # saídas do Claude Design (SDD-005)
  docker-compose.yml
  AGENTS.md
  README.md
```

## 5. Diagrama de execução

```mermaid
flowchart LR
  visitante --> web[apps/web]
  cliente --> admin[apps/admin]
  web --> shared[packages/shared]
  admin --> shared
  shared --> supabase[Supabase Postgres + Auth]
  shared --> storage[StorageAdapter]
  storage --> supaStorage[Supabase Storage]
  storage -.futuro.-> bucket[R2 ou S3]
```

## 6. Variáveis de ambiente

Arquivo `.env.example` na raiz e em cada app (valores reais em `.env`, fora do git):

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_STORAGE_PROVIDER=supabase
VITE_STORAGE_BUCKET=vehicles
VITE_WHATSAPP_NUMBER=55DDDNUMERO
VITE_SITE_URL=https://dominio.com
```

Regras:

- Somente variáveis com prefixo `VITE_` (públicas por natureza). A `service_role` do Supabase
  **nunca** entra no repositório nem no front-end.
- A proteção real dos dados vem do RLS (SDD-002).

## 7. Docker (desenvolvimento)

`docker-compose.yml` sobe os dois apps com hot reload:

- serviço `web`: Vite na porta `5173`
- serviço `admin`: Vite na porta `5174`
- volume do código montado; `node_modules` em volume nomeado
- variáveis carregadas de `.env`

O Supabase permanece na nuvem (plano free) também em desenvolvimento, com um projeto separado
de desenvolvimento quando possível.

## 8. Scripts

| Comando | Efeito |
|---------|--------|
| `pnpm dev` | sobe web e admin em paralelo |
| `pnpm --filter web dev` | sobe apenas o site |
| `pnpm --filter admin dev` | sobe apenas o painel |
| `pnpm build` | build de produção dos dois apps |
| `pnpm lint` | lint de todo o monorepo |
| `pnpm typecheck` | `tsc --noEmit` em todos os pacotes |
| `docker compose up` | ambiente containerizado equivalente ao `pnpm dev` |

## 9. Critérios de aceite

1. `pnpm install && pnpm dev` sobe os dois apps sem erros com `.env` preenchido.
2. `docker compose up` sobe os dois apps acessíveis em `localhost:5173` e `localhost:5174`.
3. `pnpm build` gera `dist/` em ambos os apps.
4. `pnpm typecheck` e `pnpm lint` passam sem erros.
5. Nenhum app importa `@supabase/supabase-js` diretamente em páginas — apenas via `packages/shared`.

## 10. Tarefas

- [x] Inicializar repositório git e workspace pnpm.
- [x] Criar `apps/web`, `apps/admin` e `packages/shared`.
- [x] Configurar TypeScript (tsconfig base + por pacote) e lint.
- [x] Criar `docker-compose.yml` e Dockerfiles de desenvolvimento.
- [x] Criar `.env.example` e documentar no README.
