# SDD-006 — Painel administrativo (CRUD + upload)

Status: Em implementação
Versão: 0.3
Atualizado: 2026-08-17
Depende de: SDD-002, SDD-003, SDD-004

**Divergências registradas** (AGENTS.md §1):
- **Formulário de inclusão mais guiado (2026-08-17)** — marca, cilindrada e cor viram AutoComplete
  com lista pronta (ainda aceita valor livre); ano, câmbio e tipo em Dropdown. Título é preenchido
  sozinho com marca + modelo + ano. Cilindrada/cor/câmbio vão em `specs` com chaves fixas; linhas
  extras continuam livres. Não muda o schema.
- **Reordenar fotos por botões ↑/↓, não arrastar** (§4.4) — evita puxar uma biblioteca de
  drag-and-drop nova só pra isso (AGENTS.md §9). Muda o `sort_order` do mesmo jeito, refletido no
  site público.
- **Aviso de "alterações não salvas" ao sair do formulário** (§8, mitigação de risco, não regra
  obrigatória do §5) — adiado pra outra rodada.
- **Não há página 404 dedicada** — fora das 4 rotas listadas no §3; rota desconhecida cai em `/`,
  que já redireciona sozinho se não houver sessão.

## 1. Contexto e objetivo

Aplicativo `apps/admin`, publicado em `admin.dominio.com`. É o diferencial da Proposta B: o cliente
gerencia o catálogo sozinho. Precisa ser simples o bastante para uso no celular, com poucos passos
entre "tirei as fotos" e "está no site".

## 2. Escopo

### Dentro
- Login por e-mail e senha (Supabase Auth) e proteção de rotas.
- Listagem com busca e filtro por status.
- Criação, edição e exclusão de veículos.
- Upload, reordenação, definição de capa e remoção de fotos.
- Mudança de status: `draft`, `published`, `sold`.

### Fora
- Cadastro público de novos usuários e recuperação de senha self-service (contas criadas pelo dev).
- Relatórios, dashboard com métricas, exportação.
- Edição em massa.

## 3. Rotas

| Rota | Tela | Proteção |
|------|------|----------|
| `/login` | Login | pública |
| `/` | Lista de veículos | autenticada |
| `/veiculos/novo` | Formulário de criação | autenticada |
| `/veiculos/:id` | Formulário de edição | autenticada |

Rota autenticada sem sessão redireciona para `/login`; após login, volta para a rota pretendida.

## 4. Telas

### 4.1 Login
- Campos e-mail e senha, botão entrar, mensagem de erro genérica em falha.
- Sessão persistida pelo Supabase; refresh automático de token.

### 4.2 Lista de veículos
- `DataTable` com colunas: foto de capa, título, marca/modelo, ano, preço, status, ações.
- Filtro por status e busca por texto (título, marca, modelo).
- Ordenação padrão: mais recentes primeiro.
- Ações por linha: editar, publicar/despublicar, marcar vendido, excluir (com confirmação).
- Em mobile, cartões empilhados no lugar da tabela.
- Aviso destacado quando existem veículos em `draft`.

### 4.3 Formulário de veículo

| Campo | Tipo | Obrigatório | Regra |
|-------|------|-------------|-------|
| Tipo | Dropdown | sim | default `motorcycle` |
| Título | Texto | sim | 3 a 120 caracteres |
| Marca | AutoComplete com marcas cadastradas (editável) | sim | lista em `apps/admin/src/data/vehicleOptions.ts` |
| Modelo | Texto | sim | placeholder de exemplo |
| Ano | Dropdown (1950 até ano atual + 1) | sim | mais recente primeiro |
| Km | Número | não | ≥ 0 |
| Preço | Número (moeda BRL) | sim para publicar | ≥ 0 |
| Descrição | Textarea | não | até 4000 caracteres |
| Ficha técnica (`specs`) | Cilindrada, cor e câmbio guiados + linhas extras | não | chaves `Cilindrada`/`Cor`/`Câmbio` + livres |
| Destaque | Toggle | não | default falso |
| Status | Dropdown | sim | default `draft` |
| Fotos | Upload | sim para publicar | 4 a 6 fotos |

Slug: gerado automaticamente de marca + modelo + ano, editável manualmente, validado como único
antes de salvar. Ao editar um veículo já publicado, alterar o slug exige confirmação (quebra links
compartilhados).

### 4.4 Gestão de fotos
- Upload múltiplo com pré-visualização, usando o `StorageAdapter` (SDD-003).
- Compressão automática antes do envio, com indicador de progresso.
- Reordenação por arrastar; a primeira foto vira a capa por padrão, com opção de definir outra.
- Remover foto pede confirmação e apaga o objeto no storage.
- Bloqueio de publicação com menos de 4 fotos, com mensagem explicando o motivo.

## 5. Regras de negócio

1. Publicar exige: título, marca, modelo, ano, preço e ao menos 4 fotos.
2. `sold` mantém o registro e o link acessível, conforme SDD-007.
3. Excluir veículo remove as fotos do storage antes de apagar o registro.
4. Toda operação de escrita mostra feedback via `Toast` (sucesso ou erro legível).
5. Erro de rede não pode deixar o formulário em estado ambíguo: o botão volta a ficar habilitado.

## 6. Design técnico

- Dados via TanStack Query, com hooks `useVehicles`, `useVehicle`, `useVehicleMutations`,
  `useVehicleImages` em `apps/admin/src/hooks`.
- Invalidação de cache após cada mutação.
- Cliente Supabase e adapter vindos de `packages/shared`.
- Validação de formulário centralizada em um schema compartilhado com o site quando aplicável.
- Estado de autenticação em contexto próprio (`AuthContext`) com `onAuthStateChange`.

## 7. Critérios de aceite

Implementado e verificado via `typecheck`/`lint`/`build`; a verificação manual em navegador
(login real, upload de foto, publicação) fica a cargo de quem revisar, sem acesso a browser aqui.

1. Sem sessão, acessar `/` redireciona para `/login` (`ProtectedRoute`).
2. Criar um veículo com 5 fotos, publicar e ver o item aparecer no site público — pendente de
   teste manual.
3. Tentar publicar com 3 fotos é bloqueado com mensagem clara (`canPublish` em
   `packages/shared/src/lib/validation.ts`, chamado por `changeStatus`).
4. Reordenar fotos altera a ordem exibida no site após recarregar — pendente de teste manual.
5. Definir outra foto como capa altera a imagem na listagem pública — pendente de teste manual.
6. Excluir um veículo remove registro e objetos do bucket (`deleteVehicle` remove o storage antes
   do registro).
7. Editar o slug de um veículo publicado exige confirmação explícita (`confirmDialog` em
   `VeiculoForm`).
8. Pendente de teste manual a 390px.

## 8. Riscos

| Risco | Mitigação |
|-------|-----------|
| Upload demorado em 4G | Compressão no cliente e progresso visível por foto |
| Cliente publicar sem preço | Validação de publicação e mensagem objetiva |
| Perda de dados por navegação acidental | Aviso ao sair do formulário com alterações não salvas |

## 9. Tarefas

- [x] `AuthContext` e rota protegida.
- [x] Lista com filtros e ações.
- [x] Formulário completo com validação e slug automático.
- [x] Componente de fotos com upload, ordenação (botões, ver nota no topo) e capa.
- [x] Feedback (`Toast`/`ConfirmDialog`) padronizado.
