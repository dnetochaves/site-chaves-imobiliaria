## Why

O back-end passou a permitir que a equipe envie a uma pessoa do cadastro um link privado para ela mesma conferir e atualizar os próprios dados, sem criar conta. Nada entra no cadastro antes de a equipe aprovar ([back-end#27](https://github.com/dnetochaves/back-end-chaves-imobiliaria/pull/27), já em produção). Sem as telas no site, a equipe não consegue gerar nem enviar o link, a pessoa não tem onde abri-lo, e as propostas ficam sem revisão.

## What Changes

- **Compartilhar o link no detalhe da pessoa** (`/admin/pessoas/{id}`), só para staff:
  - um quadro "Atualização cadastral" mostra a situação do link atual (ativo, expirado, revogado, bloqueado ou concluído), a validade, as tentativas falhas e um aviso quando há proposta aguardando revisão, com link para ela;
  - o botão "Gerar link" (ou "Gerar novo link", que invalida o anterior) cria o link e mostra, só daquela vez, as ações "WhatsApp", "E-mail" e "Copiar mensagem";
  - o botão "Revogar link" encerra o link ativo;
  - mensagens em português para pessoa inativa e para pessoa sem data de nascimento nem CPF.
- **Página pública `/atualizar-cadastro/{token}`**, sem login:
  1. confere se o link vale e cumprimenta a pessoa pelo primeiro nome;
  2. pede a confirmação de identidade pela data de nascimento ou pelos 3 primeiros dígitos do CPF, conforme os métodos que o link aceita, e informa as tentativas restantes;
  3. mostra o formulário com os dados atuais: nome e CPF mascarado só para leitura; contato, endereço, dados pessoais e cônjuge editáveis;
  4. envia a proposta e mostra se ela foi recebida para revisão ou se os dados foram confirmados sem alterações.
  - Proteções da página: `noindex`, `Referrer-Policy: no-referrer`, token só no corpo das requisições, sessão guardada só em memória, nenhum dado pessoal ou token em log ou URL de API, mensagem única para link inválido e aviso de "muitas tentativas" sem nova tentativa automática.
- **Nova seção "Atualizações" no painel** (aba com contador de propostas pendentes):
  - lista das propostas, da mais recente para a mais antiga, com filtro de status (pendentes por padrão, aprovadas, recusadas, todas) e paginação;
  - detalhe da proposta com uma tabela Campo / Atual / Proposto e uma caixa de seleção por campo, todas marcadas;
  - aprovar os campos marcados (todos ou só alguns) ou recusar com motivo opcional;
  - mensagens para proposta já decidida por outra pessoa e para valor que não passa mais na validação.
- Tipos da API regenerados com as 10 rotas novas.

## Capabilities

### New Capabilities
- `person-self-update`: a página pública em que a pessoa confirma a identidade e propõe a atualização dos próprios dados pelo link recebido.

### Modified Capabilities
- `admin-panel`: navegação ganha a seção Atualizações; o detalhe da pessoa ganha o compartilhamento do link; novos requisitos de lista, revisão, aprovação e recusa de propostas.
- `mobile-access`: as páginas novas entram nos requisitos de tela estreita e de área de toque.

## Impact

- **Rotas novas no front:** `/atualizar-cadastro/[token]`, `/admin/atualizacoes` e `/admin/atualizacoes/[propostaId]`.
- **Alterados:** `src/app/admin/layout.tsx` (aba e contador) e `src/app/admin/pessoas/[pessoaId]/page.tsx` (quadro do link).
- **Cliente da API:** um segundo cliente openapi-fetch, sem o middleware que anexa o token de acesso, usado só pela página pública. Assim a `sessao` não é sobrescrita quando a pessoa também estiver logada no site.
- **Rotas da API usadas:**
  - `/admin/pessoas/{id}/link-atualizacao` (POST e GET) e `/admin/pessoas/{id}/link-atualizacao/revogar`;
  - `/admin/propostas-atualizacao`, `/admin/propostas-atualizacao/{id}`, `/admin/propostas-atualizacao/{id}/aprovar` e `/admin/propostas-atualizacao/{id}/recusar`;
  - `/atualizacao-cadastral/link`, `/atualizacao-cadastral/verificar`, `/atualizacao-cadastral/dados` e `/atualizacao-cadastral/proposta`.
- **Dependência externa:** o back-end precisa definir `SELF_UPDATE_BASE_URL` no Railway com `https://<site>/atualizar-cadastro`. Até lá, os links gerados apontam para `localhost`. Isso não bloqueia o front.
