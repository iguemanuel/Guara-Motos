# SDD-004 — Design system e tema PrimeReact

Status: Em implementação
Versão: 0.3
Atualizado: 2026-08-17
Depende de: SDD-000

**Divergência registrada (2026-08-17, 2)**: a pedido do cliente, o painel administrativo
(`apps/admin`) passou a usar o mesmo tema escuro do site público (`lara-dark-indigo` + `dark.css`),
incluindo a logo da Guará no login e no cabeçalho. O `light.css` deixa de ser carga do admin.

**Divergência registrada (2026-08-17)**: a pedido do cliente, o site público abandonou o miolo em
tema claro (seções brancas entre header/footer escuros) e adotou **tema escuro integral "premium"**,
usando standmotos.com.br como referência visual: fundos quase-pretos neutros (`#0f0f10` ground,
`#121214` section, `#1e1e21` card), bordas em branco translúcido (`rgba(255,255,255,.08)`), títulos
grandes em caixa alta, rótulos de seção vermelhos com traço (`.section-tag`), botões em caixa alta
com gradiente vermelho e brilho, e cards com raio 12px e hover com borda avermelhada. Tokens
atualizados em `packages/shared/src/theme/dark.css`. O re-escopo de
variáveis claras que existia em `.layout__main` (apps/web) foi removido.

## 1. Contexto e objetivo

Padronizar a interface dos dois apps sobre o [PrimeReact](https://primereact.dev/), com um tema
único compartilhado (variáveis CSS sobre a base `lara-*`). O site público carrega a identidade da
loja; o painel prioriza clareza e velocidade de cadastro.

## 2. Escopo

### Dentro
- Preset de tema compartilhado (cores, tipografia, raio, espaçamento).
- Lista de componentes PrimeReact adotados por tela.
- Regras de responsividade e acessibilidade.

### Fora
- Criação de ilustrações e logotipo (fornecidos pelo cliente ou definidos no SDD-005).
- Biblioteca de componentes própria concorrente ao PrimeReact.

## 3. Decisões

| Tema | Decisão |
|------|---------|
| Biblioteca | **PrimeReact 10.9.8** (pinado), camada **Styled**, tema base `lara-*` |
| Base | Variáveis CSS do tema `lara-dark-indigo`/`lara-light-indigo`, sobrescritas em `packages/shared/src/theme/{dark,light}.css` |
| Ícones | PrimeIcons |
| CSS extra | CSS Modules pontual; sem Tailwind, para não duplicar sistema de estilo |
| Modo escuro | Site público e painel: tema escuro |

Justificativa do tema escuro: catálogo ganha destaque com fundo escuro e fotos em evidência; o
painel segue a mesma identidade da loja, a pedido do cliente.

**Por que não `definePreset(Aura, ...)`**: esse sistema de tokens só existe no PrimeReact 11
(`@primeuix/themes`). Confirmado direto no npm/GitHub: a partir da v11 o pacote deixou de ser MIT —
passou a licença "PrimeUI", com tier gratuito "Community" limitado por receita/tamanho de equipe e
que **exige renovação anual manual** (o app passa a mostrar aviso de licença se a chave expirar).
O setup oficial da v11 também exige Tailwind, o que contradiria a linha "sem Tailwind" acima. Isso
não combina com o objetivo do projeto de o cliente operar sem depender do desenvolvedor (SDD-000).
Por isso ficamos no v10.9.8 (MIT, sem preset Aura) e replicamos a marca sobrescrevendo as variáveis
CSS que os temas `lara-*` já expõem (`--primary-color`, `--surface-*`, `--text-color`,
`--border-radius`, `--font-family`, `--focus-ring`, `--highlight-bg` etc.).

## 4. Tokens

Os valores finais vêm dos mockups em `docs/design/screens/`, extraídos para
`docs/design/tokens.json` e replicados em dois lugares:

- `packages/shared/src/theme/{dark,light}.css` — sobrescreve as variáveis CSS do PrimeReact
  (consumidas automaticamente por todos os componentes `Styled`). Importar **depois** do
  `theme.css` base do PrimeReact para vencer a cascata.
- `packages/shared/src/theme/tokens.ts` — as mesmas cores/espaçamento/raio como constantes TS,
  para uso fora do CSS do PrimeReact (`<meta name="theme-color">`, SVG, estilo inline pontual).

Tokens definidos:

- Cor primária (marca): `#ec3013`, com rampa 100–900 para variações de destaque/hover.
- Escala neutra de superfícies (fundo, card, borda): rampa 100–900 no tema escuro (site e painel).
- Cores de status (`draft`/`published`/`sold`): **sem token de marca dedicado** — os mockups não
  definem cor de status (paleta é vermelho/laranja/neutro, sem verde). Usar a prop `severity` do
  componente `Tag` do PrimeReact (`secondary`/`success`/`danger`, já vêm no tema base). Cuidado:
  nosso `primary` (vermelho) fica perto do `danger` padrão — `sold` não deve depender só da cor,
  combinar com ícone (ex. `pi-ban`).
- Tipografia: `"Archivo", system-ui, sans-serif` para título e texto (título em peso 800), via
  `@fontsource/archivo`.
- Raio: `0px` em tudo — identidade "racing", sem cantos arredondados.
- Espaçamento: 4/8/12/16/24/32 px.

## 5. Componentes por contexto

**Site público**
- `DataView` ou grid próprio de `Card` para a listagem.
- `Galleria` para as fotos do veículo.
- `Tag` para status e destaques, `Chip` para filtros ativos.
- `Dropdown`, `InputText`, `Slider` para filtros de marca, busca e preço.
- `Button` com ícone do WhatsApp para o CTA.
- `Skeleton` durante carregamento.

**Painel**
- `DataTable` com paginação para a lista de veículos.
- `InputText`, `InputNumber`, `InputTextarea`, `Dropdown`, `ToggleButton` no formulário.
- `FileUpload` customizado (modo `advanced`) para as fotos, com reordenação.
- `ConfirmDialog` para exclusões, `Toast` para feedback.
- `Password` e `InputText` no login.

## 6. Responsividade

| Breakpoint | Largura | Layout do catálogo |
|------------|---------|--------------------|
| Mobile | ≥ 360 px | 1 coluna |
| Tablet | ≥ 768 px | 2 colunas |
| Desktop | ≥ 1200 px | 3 colunas |

O painel em mobile usa cartões empilhados no lugar da tabela larga.

## 7. Acessibilidade

- Contraste mínimo AA (4.5:1) para texto sobre fundo.
- Todos os campos de formulário com `label` associado.
- Foco visível preservado (não remover outline sem substituto).
- Imagens com `alt` derivado do título do veículo.

## 8. Critérios de aceite

1. Os dois apps importam os mesmos arquivos de tema de `packages/shared`; nenhuma cor de marca é
   escrita diretamente em componentes.
2. Trocar um valor em `dark.css`/`light.css` altera visualmente o app correspondente.
3. Nenhum componente de UI é criado do zero quando existe equivalente no PrimeReact.
4. As telas principais passam em verificação de contraste AA.
5. A listagem renderiza corretamente a 360 px sem rolagem horizontal.

## 9. Tarefas

- [x] Consolidar tokens vindos do SDD-005 em `packages/shared/src/theme/` (`tokens.ts`,
  `dark.css`, `light.css`).
- [x] Configurar `PrimeReactProvider` com o tema nos dois apps.
- [x] Documentar no README quais componentes usar por caso de uso.
