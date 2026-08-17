# SDD-005 — Geração do modelo visual pelo Claude Design

Status: Em implementação
Versão: 0.2
Atualizado: 2026-08-16
Depende de: SDD-000, SDD-004

## 1. Contexto e objetivo

Antes de escrever telas, o projeto precisa de um **modelo visual aprovado pelo cliente**. Este SDD
especifica como gerar esse modelo usando o **Claude Design**, o que exatamente deve ser produzido e
como o resultado vira tema do PrimeReact (SDD-004).

Sem esse passo, a implementação vira retrabalho: o cliente só percebe o que quer quando vê.

**Divergência registrada** (AGENTS.md §1): 5 das 8 telas (itens 1–5 da tabela abaixo) foram
entregues prontas pelo usuário como exports HTML interativos, em vez de geradas pelo loop de
prompt-por-tela do §5/§8 deste documento. Os tokens de design foram extraídos direto do CSS desses
arquivos para `docs/design/tokens.json` — o resultado final (tokens + tema) é o mesmo que o
processo original produziria, só o caminho até lá que foi diferente. As 3 telas do painel
(itens 6–8) ainda não existem. Detalhes em `docs/design/DECISOES.md`.

## 2. Escopo

### Dentro
- Briefing de marca e conteúdo de exemplo a fornecer ao Claude Design.
- Prompts versionados para cada tela.
- Entregáveis: telas em imagem/HTML de referência e arquivo de tokens.
- Processo de revisão e aprovação com o cliente.
- Tradução do modelo para o preset PrimeReact.

### Fora
- Implementação das telas em React (SDD-006 e SDD-007).
- Criação de logotipo definitivo e material impresso.
- Uso do Figma como fonte de verdade (o Claude Design é o caminho escolhido).

## 3. Entradas necessárias

Antes de gerar, reunir:

- Nome da loja e logotipo (arquivo ou, na ausência, wordmark simples).
- Duas ou três referências de sites que o cliente gosta.
- Cores de preferência da marca, se houver.
- Conteúdo real de exemplo: 6 motos com marca, modelo, ano, km, preço e uma descrição verdadeira.
- 5 fotos reais de uma moto (para a galeria não parecer irreal).
- Número de WhatsApp e cidade de atuação.

Se o cliente não fornecer cores, o padrão adotado é: fundo escuro grafite, primária laranja-âmbar
para CTA, preço em destaque claro. Essa é a decisão default, revisável na aprovação.

## 4. Telas a gerar

| # | Tela | Estados obrigatórios |
|---|------|----------------------|
| 1 | Home / catálogo (desktop) | grid com 6 veículos, barra de filtros, cabeçalho, rodapé |
| 2 | Home / catálogo (mobile 390 px) | 1 coluna, filtros colapsados |
| 3 | Página do veículo (desktop) | galeria, preço, ficha técnica, CTA WhatsApp |
| 4 | Página do veículo (mobile) | galeria em carrossel, CTA fixo no rodapé |
| 5 | Catálogo vazio / sem resultado de filtro | mensagem e ação de limpar filtros |
| 6 | Painel — lista de veículos | tabela com status `draft`, `published`, `sold` |
| 7 | Painel — formulário de veículo | campos, área de upload com 5 fotos e reordenação |
| 8 | Painel — login | e-mail, senha, erro de credencial inválida |

## 5. Prompt base

Guardar em `docs/design/prompts/` um arquivo por tela, todos derivados deste prompt base:

```
Você é designer de produto. Crie a tela {TELA} de um site de catálogo de motos usadas
de uma loja em {CIDADE}.

Contexto:
- Público: comprador local, majoritariamente mobile, chega pelo Instagram e WhatsApp.
- Objetivo da tela: {OBJETIVO}.
- A implementação será feita em React com a biblioteca PrimeReact (tema customizado sobre a base
  `lara-*`), então use padrões de componente compatíveis: cards, data table, galleria, dropdown,
  tag, button.
- Tema escuro no site público; tema claro no painel administrativo.

Requisitos:
- Mobile-first, largura de referência {LARGURA}.
- Hierarquia: foto do veículo > preço > modelo/ano/km > CTA de WhatsApp.
- Contraste mínimo WCAG AA.
- Use este conteúdo real, sem inventar dados: {CONTEUDO}.
- Nada de texto lorem ipsum.

Entregue:
1. A tela renderizada.
2. A lista de tokens usados: cores em hex, famílias e tamanhos de fonte, raio, espaçamentos, sombras.
```

Regras de uso:

- Um arquivo de prompt por tela, versionado junto com o resultado.
- Ao pedir ajuste, editar o prompt e regenerar — não acumular correções só no chat.

## 6. Entregáveis

```
docs/design/
  screens/            # 01-home-desktop.html, 02-home-mobile.html, ... (5/8 telas — ver §1)
  tokens.json         # cores, tipografia, raio, espaçamento, sombras
  DECISOES.md         # o que o cliente aprovou e o que rejeitou, com data
```

Sem `prompts/` por enquanto — as 5 telas existentes não passaram pelo loop de prompt-por-tela
(§1). Se as telas do painel forem geradas por esse processo, `prompts/` volta a fazer sentido.

Formato real de `tokens.json` (adaptado do exemplo original — nossa rampa de cor tem 9 degraus,
100–900, em vez de 50–950; ver o arquivo completo para os valores):

```json
{
  "brand": { "name": "Nome", "instagram": "@handle" },
  "font": { "heading": "Nome", "body": "Nome", "headingWeight": 800 },
  "radius": { "sm": "0px", "md": "0px", "lg": "0px" },
  "spacing": { "1": "4px", "2": "8px", "3": "12px", "4": "16px", "6": "24px", "8": "32px" },
  "colorScheme": {
    "light": { "bg": "#RRGGBB", "surface": "#RRGGBB", "text": "#RRGGBB", "divider": "...", "shadow": { "sm": "...", "md": "...", "lg": "..." } },
    "dark": { "bg": "#RRGGBB", "surface": "#RRGGBB", "text": "#RRGGBB", "divider": "...", "shadow": { "sm": "...", "md": "...", "lg": "..." } }
  },
  "color": {
    "accent": { "base": "#RRGGBB", "100": "#RRGGBB", "...": "...", "900": "#RRGGBB" },
    "accent2": { "base": "#RRGGBB", "...": "..." },
    "neutral": { "100": "#RRGGBB", "...": "...", "900": "#RRGGBB" }
  }
}
```

## 7. Da imagem para o código

1. Extrair os tokens do modelo aprovado para `docs/design/tokens.json`.
2. Traduzir `tokens.json` em `packages/shared/src/theme/tokens.ts` (constantes TS) e
   `dark.css`/`light.css` (variáveis CSS do PrimeReact) — ver SDD-004 §3/§4 para o porquê de não
   usar `definePreset`.
3. Implementar as telas com componentes PrimeReact, **sem** copiar HTML/CSS gerado pelo Claude Design
   diretamente para dentro dos apps — o modelo é referência visual, não código de produção.
4. Comparar a tela implementada com a imagem aprovada e registrar divergências aceitas em `DECISOES.md`.

## 8. Processo de aprovação

```mermaid
flowchart LR
  brief[Briefing coletado] --> gen[Gerar telas no Claude Design]
  gen --> review[Revisao interna]
  review --> client[Envio ao cliente]
  client -->|ajustes| gen
  client -->|aprovado| tokens[Extrair tokens.json]
  tokens --> preset[theme/ PrimeReact]
```

O orçamento prevê **até 2 revisões simples**. Cada rodada de ajuste com o cliente conta como uma
revisão e deve ser registrada em `DECISOES.md` com data.

## 9. Critérios de aceite

1. ⚠️ Parcial — 5 das 8 telas existem em `docs/design/screens/` (faltam as 3 do painel); não têm
   prompt versionado (vieram prontas, ver §1).
2. As telas usam conteúdo de exemplo do próprio gerador do template, não conteúdo real do cliente
   ainda — os mockups trazem o aviso "conteúdo de exemplo (rascunho)" neles mesmos.
3. `docs/design/tokens.json` está preenchido, com origem nas 5 telas existentes.
4. ⚠️ Pendente — `DECISOES.md` registra a origem dos mockups, mas não há aprovação formal do
   cliente ainda (ver `docs/design/DECISOES.md`).
5. O tema PrimeReact (`packages/shared/src/theme/`) reproduz os tokens sem cor escrita fora dele.
6. Pendente — avaliação de contraste AA nas telas mobile ainda não feita.

## 10. Riscos

| Risco | Mitigação |
|-------|-----------|
| Modelo bonito porém inviável no PrimeReact | Prompt exige padrões compatíveis com os componentes da lib |
| Ciclos infinitos de ajuste | Limite contratual de 2 revisões, registrado em `DECISOES.md` |
| Cliente não enviar fotos e conteúdo reais | Bloquear geração até receber; modelo com dado falso engana a aprovação |

## 11. Tarefas

- [ ] Coletar briefing e conteúdo real com o cliente.
- [ ] Gerar as 3 telas do painel (lista, formulário, login) que ainda faltam.
- [ ] Aprovar com o cliente e registrar em `DECISOES.md`.
- [x] Extrair `tokens.json` e gerar `packages/shared/src/theme/` (`tokens.ts`, `dark.css`,
  `light.css`).
