# AGENTS.md — Regras para agentes de IA neste repositório

Projeto: site de catálogo de motos com painel autoadministrável (Proposta B do orçamento).
Leia sempre o SDD correspondente em [`docs/sdd/`](docs/sdd/README.md) **antes** de escrever código.

## 1. Regra número um: spec antes de código

- Nenhuma funcionalidade é implementada sem SDD aprovado.
- Se a implementação divergir do SDD, atualize o SDD no mesmo commit e explique o porquê.
- Se o SDD estiver ambíguo, pergunte. Não invente requisito.

## 2. Stack fixa

| Camada | Tecnologia | Observação |
|--------|-----------|------------|
| UI | React 19 + Vite + TypeScript | dois apps: `apps/web` e `apps/admin` |
| Componentes | PrimeReact 10.x (tema customizado via variáveis CSS, ver SDD-004) | não introduza outra biblioteca de UI; PrimeReact 11+ exige licença PrimeUI, não usar |
| Estado de servidor | TanStack Query | sem Redux/Zustand |
| Backend | Supabase (Postgres, Auth, Storage) | sem servidor Node próprio |
| Hospedagem | Cloudflare Pages | build estático |
| Pacotes | pnpm workspaces | `packages/shared` para código comum |

Não troque nenhuma dessas escolhas por conta própria. Proposta de mudança vira discussão, não commit.

## 3. Estrutura e limites

```
apps/web        # site público, somente leitura de dados
apps/admin      # painel, leitura e escrita
packages/shared # tipos, mappers, storage adapter, tema, helpers
supabase/       # migrations SQL versionadas
docs/sdd/       # especificações
docs/design/    # saídas do Claude Design (SDD-005)
```

Regras:

- `apps/web` **nunca** executa operação de escrita.
- Qualquer tipo de domínio (`Vehicle`, `VehicleImage`, status, tipo) vive em `packages/shared`.
  É proibido duplicar essas interfaces dentro dos apps.
- Nenhum app importa `@supabase/supabase-js` em página ou componente: use os helpers do `shared`.

## 4. Storage de imagens

- Todo upload, remoção e geração de URL passa pelo `StorageAdapter` (`packages/shared/src/storage`).
- Chamar `supabase.storage` fora dessa pasta é erro de revisão.
- O banco guarda apenas `storage_key`. Nunca grave URL absoluta.
- Comprima a imagem no navegador antes de enviar (WebP, máx. 1600 px, alvo de 400 KB).

Motivo: as fotos hoje ficam no Supabase Storage, mas o projeto deve migrar para um bucket externo
sem reescrever telas.

## 5. Domínio genérico de veículos

- A entidade é `vehicle`, não `moto`. O campo `type` distingue `motorcycle`, `car`, `truck`, `other`.
- Não crie coluna, rota ou componente com nome específico de moto (`bike`, `cilindrada` como coluna).
  Atributos variáveis vão em `specs` (jsonb).
- Textos de interface podem falar "moto"; o modelo de dados, não.

## 6. Banco de dados

- Toda alteração de schema entra como migration em `supabase/migrations/NNN_descricao.sql`.
- Proibido alterar schema pelo painel do Supabase sem a migration equivalente no repositório.
- RLS sempre ativo. Público (`anon`) só lê veículos `published`.
- Ao criar tabela nova, escreva as policies na mesma migration.

## 7. Segurança

- Só variáveis `VITE_*` no front. A chave `service_role` nunca entra no repositório, no bundle,
  em log ou em exemplo de código.
- `.env` fica fora do git; mantenha `.env.example` atualizado ao adicionar variável.
- Nunca desative RLS "temporariamente" para destravar desenvolvimento.
- Não registre dados pessoais de clientes em log.

## 8. Estilo de código

- TypeScript estrito: sem `any`, sem `@ts-ignore` sem justificativa escrita.
- Componentes funcionais, arquivos pequenos, uma responsabilidade por arquivo.
- Nomes de identificadores em inglês; textos de interface em português.
- Nada de cor, espaçamento ou fonte escritos direto no componente: use os tokens do preset
  (`packages/shared/src/theme`).
- Prefira componentes do PrimeReact a implementar do zero.
- Comentário só para explicar decisão não óbvia. Não narre o que o código já diz.

## 9. Alterações e escopo

- Faça o menor diff que resolve o problema. Não refatore o que não foi pedido.
- Não crie arquivos de documentação novos sem pedido explícito.
- Não adicione dependência sem necessidade clara; ao adicionar, justifique no PR/commit.
- Não gere commit sem pedido explícito do desenvolvedor.

## 10. Antes de considerar uma tarefa pronta

- [ ] Critérios de aceite do SDD correspondente verificados.
- [ ] `pnpm typecheck`, `pnpm lint` e `pnpm test` passando.
- [ ] Telas testadas a 360 px de largura.
- [ ] Contraste e rótulos de formulário conferidos.
- [ ] Nenhuma chave secreta ou URL absoluta de imagem introduzida.
- [ ] SDD atualizado se algo mudou em relação ao especificado.

## 11. Comunicação

- Responda em português.
- Diga o que mudou e por quê, em frases diretas, sem inflar o resumo.
- Ao encontrar um conflito entre este arquivo e um SDD, o SDD específico vence — e avise sobre o conflito.
