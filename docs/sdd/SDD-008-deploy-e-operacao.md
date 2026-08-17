# SDD-008 — Deploy, domínio, custos e operação

Status: Rascunho
Versão: 0.1
Atualizado: 2026-08-02
Depende de: SDD-001 a SDD-007

## 1. Contexto e objetivo

Colocar site e painel no ar no domínio do cliente com custo recorrente próximo de zero, e deixar
documentado como operar, monitorar consumo e migrar de plano quando necessário.

## 2. Escopo

### Dentro
- Provisionamento do Supabase e do Cloudflare Pages.
- Configuração de domínio e subdomínio.
- Redeploy automático quando o catálogo muda.
- Monitoramento de limites gratuitos e plano de upgrade.
- Entrega e treinamento do cliente.

### Fora
- Servidor próprio, CDN paga, observabilidade com ferramenta externa.
- Migração efetiva para bucket externo (apenas o procedimento fica documentado).

## 3. Provisionamento

1. Criar organização e projeto no Supabase (região South America quando disponível).
2. Rodar as migrations (`supabase/migrations`) no projeto.
3. Criar o bucket `vehicles` e aplicar as policies (SDD-003).
4. Criar o usuário admin do cliente no Supabase Auth (e-mail e senha inicial), com troca de senha
   orientada na entrega. O cadastro público de usuários fica desabilitado.
5. Anotar `URL` e `anon key` para as variáveis dos apps.

## 4. Hospedagem

Dois projetos no Cloudflare Pages, ambos ligados ao mesmo repositório:

| Projeto | Diretório raiz | Build | Saída | Domínio |
|---------|----------------|-------|-------|---------|
| `web-motors-site` | `apps/web` | `pnpm install && pnpm --filter web build` | `apps/web/dist` | `dominio.com` e `www` |
| `web-motors-admin` | `apps/admin` | `pnpm install && pnpm --filter admin build` | `apps/admin/dist` | `admin.dominio.com` |

- Variáveis de ambiente configuradas em cada projeto (mesmas do `.env.example`).
- Regra de SPA: fallback para `index.html` nas rotas do painel; no site, as rotas de veículo têm
  HTML pré-renderizado (SDD-007) e o fallback cobre o restante.
- HTTPS e certificado gerenciados pelo Cloudflare.

## 5. Domínio e DNS

- O domínio é comprado e pago pelo cliente, em nome dele.
- Nameservers apontados para o Cloudflare; DNS gerenciado lá.
- Registros criados pelo próprio Pages ao vincular os domínios personalizados.
- Documentar no README quem é o titular do domínio e onde está registrado.

## 6. Redeploy quando o catálogo muda

O site é estático, então publicar um veículo novo exige rebuild para atualizar meta tags e sitemap.

Decisão: usar **Deploy Hook** do Cloudflare Pages, chamado por um trigger/função do Supabase sempre
que um `vehicle` é inserido, atualizado ou removido com status `published`.

- A URL do deploy hook fica em uma variável de ambiente do lado do Supabase (nunca no front).
- Debounce: se houver várias alterações seguidas, o build mais recente prevalece.
- Fallback manual: botão "Publicar alterações no site" no painel, chamando o mesmo hook, para o caso
  de o trigger falhar.

## 7. Custos e limites

| Item | Plano | Limite relevante | Quem paga |
|------|-------|------------------|-----------|
| Supabase | Free | 500 MB banco, 1 GB storage, 5 GB egress, pausa após 1 semana inativo | — |
| Cloudflare Pages | Free | 500 builds/mês, banda ilimitada | — |
| Domínio | anual | — | cliente |
| Supabase Pro (se necessário) | ~US$ 25/mês | 8 GB banco, 100 GB storage, 250 GB egress, sem pausa | cliente |

Gatilhos de upgrade:

- Storage acima de ~800 MB.
- Egress mensal acima de ~4 GB.
- Necessidade de backup automático ou de evitar a pausa por inatividade.

Procedimento de migração futura para bucket externo (R2/S3), quando o gatilho for storage/egress:

1. Implementar o adapter novo em `packages/shared/src/storage`.
2. Copiar os objetos preservando as keys (`vehicles/{id}/...`).
3. Trocar `VITE_STORAGE_PROVIDER` e a base pública nas variáveis dos dois projetos.
4. Redeploy e verificação; só então remover os objetos antigos.

Como as keys são idênticas entre providers, o banco não precisa de migração.

## 8. Operação e monitoramento

- Verificar mensalmente o painel de uso do Supabase (storage, egress, tamanho do banco).
- O projeto Free pausa após uma semana sem atividade: com o site publicado e acessado, isso não
  costuma ocorrer; ainda assim, checar após períodos de baixo movimento.
- Backup: exportar o schema e os dados (`pg_dump` via CLI do Supabase) trimestralmente e guardar
  fora da plataforma, já que o plano Free não tem backup automático.

## 9. Entrega ao cliente

- Vídeo curto (5 a 10 minutos) mostrando: login, cadastrar moto, subir fotos, publicar, marcar vendido.
- Documento de uma página com endereço do painel, usuário e passo a passo resumido.
- Combinar limites do escopo: 2 revisões simples inclusas; ajustes fora do escopo são orçados à parte.

## 10. Critérios de aceite

1. `dominio.com` serve o catálogo por HTTPS e `admin.dominio.com` serve o painel.
2. Publicar um veículo no painel dispara build e o item aparece no site sem intervenção do dev.
3. O painel do Supabase mostra o bucket `vehicles` com as policies aplicadas.
4. O cliente consegue logar com a conta criada e trocar a senha.
5. O README documenta variáveis, deploy, limites e procedimento de upgrade.

## 11. Tarefas

- [ ] Criar projeto Supabase e rodar migrations.
- [ ] Criar os dois projetos no Cloudflare Pages com variáveis.
- [ ] Vincular domínio e subdomínio.
- [ ] Configurar deploy hook e trigger de publicação.
- [ ] Criar conta do cliente e gravar o vídeo de treinamento.
