## 1. Tipos e cliente da API

- [x] 1.1 Rodar `npm run api:types` e conferir em `src/lib/api/generated/schema.ts`:
  - as rotas `/admin/pessoas/{pessoa_id}/link-atualizacao*`, `/admin/propostas-atualizacao*` e `/atualizacao-cadastral/*`;
  - os schemas `LinkGerado`, `LinkEstado`, `PropostaResumo`, `PropostaDetail`, `PropostaListResults`, `AprovarIn`, `RecusarIn`, `LinkStatus`, `VerificarIn`, `Sessao`, `SelfUpdateDados`, `SelfUpdateIn` e `PropostaEnviada`.

  O diff tem 17 linhas removidas, que são só realinhamento: `SindicoAssign`, `StatusFiltro` e `TokenPair` continuam no arquivo.
- [x] 1.2 Criar `src/lib/api/public-client.ts` (`publicApiClient`, sem middleware de autenticação). Verificar com `grep` que nenhum outro arquivo além dos hooks públicos o importa.

## 2. Utilitários

- [x] 2.1 Criar `src/lib/proposta-labels.ts`:
  - rótulos em pt-BR de cada campo editável e do status da proposta e do link;
  - `formatValorProposta(campo, valor)`, com datas, renda, celular, CEP, CPF, opções, vazio e cônjuge;
  - fallback para campo desconhecido.

  Verificar com o type check e no navegador, na tela de revisão.
- [x] 2.2 Criar `src/lib/proposta-errors.ts`:
  - gerar o link: `pessoa_inativa` e `sem_dado_de_verificacao`;
  - revogar: `link_nao_encontrado`;
  - decidir: `proposta_ja_decidida`, `campo_fora_da_proposta`, `proposta_invalida` (com os campos de `details`) e 404.
- [x] 2.3 Criar `src/lib/atualizacao-cadastral-errors.ts`:
  - `link_invalido`;
  - `verificacao_falhou`, com as tentativas restantes;
  - `validation_error` e `cpf_invalido`, por campo e com rótulo em pt-BR;
  - `sessao_invalida` e `rate_limited`.

## 3. Hooks

- [x] 3.1 Criar `use-link-atualizacao.ts` (404 `link_nao_encontrado` vira `null`), `use-gerar-link-atualizacao.ts` e `use-revogar-link-atualizacao.ts`; os dois últimos invalidam o estado do link.
- [x] 3.2 Criar `use-propostas-atualizacao.ts` (`status`, `pessoa_id`, `limit`, `offset`, com `keepPreviousData`) e `use-proposta-atualizacao.ts`.
- [x] 3.3 Criar `use-decidir-proposta.ts` (aprovar com `campos` e recusar com `motivo`). Em sucesso, grava o detalhe e invalida a lista e o contador, a pessoa, a lista de pessoas e o estado do link. Em `proposta_ja_decidida`, recarrega.
- [x] 3.4 Criar os hooks públicos em `use-atualizacao-cadastral.ts`, todos usando só `publicApiClient`, com `retry: false`:
  - `useConsultarLink` (POST `/link`);
  - `useVerificarIdentidade` (POST `/verificar`);
  - `useCarregarDadosAtualizacao` (GET `/dados` com a sessão no header, como mutação, sem cache);
  - `useEnviarAtualizacao` (POST `/proposta`).

## 4. Compartilhar o link no detalhe da pessoa

- [x] 4.1 Mover `CampoTexto`, `CampoSelect` e `Bloco` de `PessoaFormulario.tsx` para `src/components/pessoa/campos.tsx`, sem mudar as props. Verificar que o type check passa e que o cadastro e a edição de pessoa continuam iguais no navegador.
- [x] 4.2 Criar `src/app/admin/pessoas/_components/LinkAtualizacao.tsx`:
  - estado do link: selo, criação, validade, tentativas falhas e aviso de proposta pendente com link;
  - "Gerar link" ou "Gerar novo link" (com confirmação), mostrando o resultado só no estado do componente;
  - WhatsApp, e-mail, copiar mensagem (com confirmação e textarea somente leitura) e "Revogar link" (com confirmação);
  - erros em pt-BR.
- [x] 4.3 Incluir o quadro em `src/app/admin/pessoas/[pessoaId]/page.tsx`. Verificar no navegador cada estado: sem link, ativo, revogado, pessoa inativa, sem dado de verificação, proposta pendente; e verificar que a URL some ao recarregar.

## 5. Revisão das propostas no painel

- [x] 5.1 Adicionar a aba "Atualizações" em `src/app/admin/layout.tsx`, ativa em `/admin/atualizacoes` e nas subrotas, com o selo de pendentes, que fica oculto quando é zero.
- [x] 5.2 Criar `src/app/admin/atualizacoes/page.tsx`:
  - filtro de status (pendentes por padrão), total e paginação de 20;
  - estados de carregando, vazio e erro;
  - linhas com nome, status, campos em pt-BR e datas, levando ao detalhe.
- [x] 5.3 Criar `src/app/admin/atualizacoes/[propostaId]/page.tsx`:
  - tabela Campo / Atual / Proposto, com uma caixa de seleção por linha, todas marcadas;
  - "Aprovar selecionados", indisponível sem campo marcado;
  - "Recusar", com motivo opcional de até 500 caracteres;
  - resultado da decisão (quem, quando, campos aplicados e motivo);
  - estados de "não encontrada" e de erro.

  Verificar no navegador a aprovação total, a aprovação parcial, a recusa e os erros `proposta_ja_decidida` e `proposta_invalida`.

## 6. Página pública de atualização cadastral

- [x] 6.1 Criar `src/app/atualizar-cadastro/[token]/layout.tsx` (server) com `robots` noindex/nofollow, `referrer: "no-referrer"` e título. Verificar no HTML servido que as duas meta tags estão presentes.
- [x] 6.2 Criar `src/app/atualizar-cadastro/[token]/page.tsx` com as etapas carregando, inválido, verificar, formulário, enviado e confirmado:
  - sessão e rascunho só em `useState`;
  - re-consulta do link em `sessao_invalida`, mantendo o rascunho;
  - mensagem de muitas tentativas no 429.
- [x] 6.3 Criar `_components/VerificarIdentidade.tsx`:
  - escolha do método quando há dois;
  - data de nascimento, ou 3 dígitos com validação local;
  - tentativas restantes.
- [x] 6.4 Criar `_components/AtualizacaoFormulario.tsx`:
  - nome e CPF mascarado somente leitura, com a orientação de falar com a imobiliária;
  - blocos Contato, Endereço, Dados pessoais e Cônjuge (incluir, editar, remover);
  - payload completo com vazio→`null`;
  - erros por campo.
- [x] 6.5 Verificar no navegador:
  - link inválido;
  - confirmação errada, com contagem de tentativas, até o bloqueio;
  - envio com alterações e envio sem alterações;
  - sessão expirada, preservando o rascunho;
  - 429;
  - nenhum token na URL das chamadas à API (pela aba de rede);
  - nada em `localStorage`, `sessionStorage` ou console;
  - funcionamento também com um usuário logado no site.

## 7. Verificação final

- [x] 7.1 Rodar `npx tsc --noEmit` e `npm run lint`, sem erros.
- [x] 7.2 Rodar `openspec validate add-person-self-update --strict`, sem erros.
- [x] 7.3 Em 375px e 320px, conferir nas páginas novas e no quadro do link: sem rolagem horizontal, e ações e caixas de seleção com pelo menos 44px de altura. O filtro de status da lista ganhou `data-[size=sm]:h-11` no celular. Os selects do formulário público seguem a altura dos campos de texto, como no formulário do painel.
- [x] 7.4 Conferir com `grep` que não há `console.` nos arquivos novos, nem uso de `localStorage`, `sessionStorage` ou `document.cookie` na página pública.
