## Why

O back-end passou a guardar o cadastro de pessoas da imobiliária (inquilinos, proprietários, fiadores e compradores), com os campos da "Ficha de pessoa" que a equipe usa hoje no ImobiBrasil ([back-end#23](https://github.com/dnetochaves/back-end-chaves-imobiliaria/pull/23)). Sem uma tela no painel, a equipe não tem como cadastrar, encontrar ou atualizar essas pessoas.

## What Changes

- Nova seção **Pessoas** no painel administrativo (aba ao lado de Corretores), só para staff, como o resto do painel.
- **Lista de pessoas** paginada e em ordem de nome, com busca livre (nome sem acento, CPF, e-mail ou celular, com ou sem pontuação) e filtros de perfil, status (ativas por padrão, inativas ou todas) e corretor responsável. Cada linha mostra nome, perfis, CPF e celular formatados, e-mail, corretor e status.
- **Cadastro de pessoa** em página própria (`/admin/pessoas/nova`), com todos os blocos da ficha: identificação (nome, perfis, referência, código externo, corretor, origem da captação, cliente desde), documentos e contato (CPF, RG, e-mail, celular), endereço, dados pessoais (nascimento, profissão, estado civil, escolaridade, renda, nacionalidade, naturalidade) e cônjuge opcional. Obrigatórios: nome e pelo menos um perfil.
- **Detalhe e edição** (`/admin/pessoas/{id}`): o mesmo formulário preenchido; ao salvar, envia só os campos alterados (PATCH parcial), e campo apagado é limpo. Remover o cônjuge é uma ação explícita.
- **Desativar / reativar** a pessoa no detalhe. Não existe exclusão.
- **Anotações** no detalhe: lista da mais nova para a mais antiga, com data e autor (indicando "você" quando foi o usuário logado), e um campo para acrescentar uma nova. Anotações não são editadas nem removidas.
- **Erros em pt-BR**: CPF inválido aparece no campo; CPF já cadastrado mostra um link para a pessoa que já tem o CPF; corretor inexistente, transição inválida (a lista/detalhe é recarregada) e pessoa não encontrada têm mensagens próprias.
- **Privacidade**: nenhum dado pessoal vai para a URL da página (busca e filtros ficam no estado da tela), nem para `console`/logs do front.

## Dependências do back-end

Nenhuma bloqueante: o PR #23 já foi mergeado em 10/12/2026 e as rotas `/admin/pessoas` já aparecem no OpenAPI de produção. Os tipos são regenerados com `npm run api:types`.

Fora desta entrega (também fora do back-end): contrato de locação, faturas, importação do ImobiBrasil, CNPJ e exclusão de pessoa.

## Capabilities

### New Capabilities
<!-- nenhuma: o cadastro de pessoas é mais uma seção do painel, como corretores -->

### Modified Capabilities
- `admin-panel`: nova aba Pessoas na navegação; requisitos de listar/buscar pessoas, cadastrar, ver e editar, desativar/reativar e anotar.
- `mobile-access`: a nova aba e as ações da seção Pessoas entram na regra de 44px e na regra de nenhuma rolagem horizontal.

## Impact

- Novas rotas: `src/app/admin/pessoas/page.tsx`, `src/app/admin/pessoas/nova/page.tsx`, `src/app/admin/pessoas/[pessoaId]/page.tsx` e componentes em `src/app/admin/pessoas/_components/`.
- `src/app/admin/layout.tsx`: aba Pessoas.
- Novos hooks em `src/lib/api/hooks/` (`use-pessoas`, `use-pessoa`, `use-criar-pessoa`, `use-atualizar-pessoa`, `use-pessoa-ativa`, `use-anotar-pessoa`).
- Novos utilitários `src/lib/pessoa-labels.ts` (rótulos, máscaras de CPF/celular/CEP) e `src/lib/pessoa-errors.ts`.
- `src/lib/api/generated/schema.ts` regenerado.
- Nenhuma mudança em telas públicas.
