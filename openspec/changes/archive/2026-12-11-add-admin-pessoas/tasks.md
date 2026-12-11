## 1. Tipos da API

- [x] 1.1 Rodar `npm run api:types` e conferir em `src/lib/api/generated/schema.ts` as rotas `/admin/pessoas*` e os schemas `PessoaCreate`, `PessoaUpdate`, `PessoaDetail`, `PessoaResumo`, `PessoaListResults`, `ConjugeIn`, `AnotacaoCreate`, `AnotacaoRead`, `PerfilPessoa`, `EstadoCivil`, `Escolaridade`, `StatusFiltro`

## 2. Utilitários

- [x] 2.1 Criar `src/lib/pessoa-labels.ts`: opções/rótulos de perfil, estado civil, escolaridade e status; `formatCpf`, `formatCelular`, `formatCep`, `formatRenda` e conversão da renda (a data/hora de Salvador reusa `formatDataHoraSalvador` de `visita-labels.ts`)
- [x] 2.2 Criar `src/lib/pessoa-errors.ts`: `describePessoaError` (`cpf_invalido` com campo, `cpf_ja_cadastrado` com id da pessoa existente, `broker_not_found`, `validation_error` com nome do campo em pt-BR) e `describePessoaAtivoError` (`transicao_invalida`, 404)

## 3. Hooks

- [x] 3.1 `use-pessoas.ts` (lista com `q`, `perfil`, `status`, `corretor_id`, `limit`, `offset`; `placeholderData` para não piscar ao paginar)
- [x] 3.2 `use-pessoa.ts` (detalhe por id)
- [x] 3.3 `use-criar-pessoa.ts` e `use-atualizar-pessoa.ts` (invalida a lista; PATCH grava o detalhe no cache)
- [x] 3.4 `use-pessoa-ativa.ts` (desativar/reativar, no padrão de `use-corretor-ativo`)
- [x] 3.5 `use-anotar-pessoa.ts` (invalida o detalhe)

## 4. Navegação

- [x] 4.1 Adicionar a aba "Pessoas" em `src/app/admin/layout.tsx`, ativa em `/admin/pessoas` e subrotas; a navegação passa a quebrar linha (`flex-wrap`), porque as cinco abas não cabem em 320px

## 5. Lista

- [x] 5.1 `src/app/admin/pessoas/page.tsx`: busca (enviada por formulário), filtros de perfil, status e corretor em estado local, total, paginação de 20, carregando/vazio/erro, botão "Nova pessoa"
- [x] 5.2 `_components/PessoaLinha.tsx`: nome, perfis, CPF/celular formatados, e-mail, corretor, status; link para o detalhe

## 6. Formulário

- [x] 6.1 `_components/PessoaFormulario.tsx`: blocos identificação, documentos e contato, endereço, dados pessoais e cônjuge (incluir/remover); uma coluna no celular, duas no desktop
- [x] 6.2 Montar `PessoaCreate` (omitindo vazios) e `PessoaUpdate` (só campos alterados, `null` para apagados, cônjuge como bloco); comparar CPF/celular/CEP por dígitos; renda com vírgula ou ponto
- [x] 6.3 Validação no front (nome, ao menos um perfil, nome do cônjuge, renda numérica) e exibição dos erros da API no topo e no campo, com link "Ver cadastro" para CPF já cadastrado; "Salvar" desabilitado sem alterações e durante o envio

## 7. Páginas de cadastro e detalhe

- [x] 7.1 `src/app/admin/pessoas/nova/page.tsx`: formulário vazio, dica de buscar antes de cadastrar, redireciona ao detalhe após criar
- [x] 7.2 `src/app/admin/pessoas/[pessoaId]/page.tsx`: carregando, não encontrada (id inválido/404), barra de status com datas e Desativar/Reativar, formulário preenchido
- [x] 7.3 `_components/PessoaAnotacoes.tsx`: lista (mais nova primeiro, data/hora de Salvador, autor "você"/"outro membro da equipe"), estado vazio, campo + "Adicionar anotação" (desabilitado se vazio, mantém o texto em caso de erro)

## 8. Verificação

- [x] 8.1 Conferir que nenhum dado pessoal vai para URL ou `console` (grep por `console.` e `searchParams` nos arquivos novos)
- [x] 8.2 Botões com `h-11 md:h-8` (44px no celular) e nenhuma rolagem horizontal em 375px e 320px nas três páginas
- [x] 8.3 `npm run lint` e `npx tsc --noEmit` passando
- [x] 8.4 Verificar no navegador com o dev server (`nextjs-dev`): navegação, lista, filtros, cadastro, edição, desativar/reativar, anotação e erros (CPF inválido/duplicado), em desktop e em 375px
