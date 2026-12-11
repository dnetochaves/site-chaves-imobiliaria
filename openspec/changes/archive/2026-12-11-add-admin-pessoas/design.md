## Context

O back-end ([#23](https://github.com/dnetochaves/back-end-chaves-imobiliaria/pull/23), em produção) expõe, todas só para staff:

| Rota | Uso no front |
|---|---|
| `GET /admin/pessoas` (`q`, `perfil`, `status` = `ativo`/`inativo`/`todos`, `corretor_id`, `limit` ≤ 100, `offset`) → `PessoaListResults` (`items: PessoaResumo[]`, `total`, `limit`, `offset`) | lista |
| `POST /admin/pessoas` (`PessoaCreate`) → 201 `PessoaDetail` | cadastro |
| `GET /admin/pessoas/{id}` → `PessoaDetail` (com `conjuge`, `perfis`, `anotacoes` da mais nova para a mais antiga) | detalhe |
| `PATCH /admin/pessoas/{id}` (`PessoaUpdate`, parcial: campo não enviado fica igual, `null` limpa; `nome`/`perfis` não podem ser `null`; `conjuge: null` remove) | edição |
| `POST /admin/pessoas/{id}/desativar` / `reativar` → `PessoaDetail` | status |
| `POST /admin/pessoas/{id}/anotacoes` (`{ texto }`) → 201 `AnotacaoRead` | anotar |

Erros: `cpf_invalido` (422, `details[0].field` = `body.cpf` ou `body.conjuge.cpf`), `cpf_ja_cadastrado` (409, `details: [{ field: "pessoa_id", message: "<id>" }]`), `broker_not_found` (422), `validation_error` (422, `details` com campo e mensagem em inglês), `transicao_invalida` (400), 404.

O back-end guarda CPF, celular e CEP só com dígitos e aceita com ou sem pontuação; `renda` volta como string decimal (`"3500.00"`) e é aceita como número ou string; datas são `YYYY-MM-DD`; `""` é tratado como "não informado".

Padrões do front a seguir: seção Corretores (`CorretorFormulario`, `use-corretor-ativo`, `corretor-errors.ts`), lista de imóveis (`ImoveisAdminLista`: filtros em `useState`, busca enviada por formulário, paginação por `offset`), `describeApiError` (nunca mostra o `message` em inglês), `visita-labels.ts` (fuso `America/Bahia`).

## Goals / Non-Goals

**Goals:** lista com busca e filtros; cadastro, detalhe e edição com todos os campos da ficha; desativar/reativar; anotações; erros em pt-BR; dados pessoais fora da URL e do console.

**Non-Goals:** contrato, faturas, importação do ImobiBrasil, CNPJ, exclusão (nada disso existe no back-end); vincular pessoa a imóvel/unidade; mostrar o nome do autor de uma anotação feita por outra pessoa (a API só manda `autor_id`, e não há rota para listar usuários).

## Decisions

### 1. Rotas e telas
- `/admin/pessoas`: lista. Filtros e busca em `useState` (não em `searchParams`), para que nenhum dado pessoal fique na URL, no histórico ou em logs de acesso do servidor do front. A busca é enviada ao submeter o formulário (botão "Buscar" ou Enter), como na lista de imóveis, e não a cada tecla. 20 por página.
- `/admin/pessoas/nova`: cadastro em página própria, não em diálogo como corretores: a ficha tem mais de 30 campos em 5 blocos, e um diálogo longo fica ruim no celular. Após o 201, `router.replace` para `/admin/pessoas/{id}`.
- `/admin/pessoas/[pessoaId]`: detalhe = formulário de edição + barra de status (ativo/inativo, desativar/reativar, datas) + anotações. Id não numérico ou 404 → mensagem "Pessoa não encontrada" com link para a lista (como `/admin/imoveis/[imovelId]`).
- `layout.tsx`: aba "Pessoas", `under: ["/admin/pessoas"]`.

### 2. Um formulário para cadastrar e editar
`PessoaFormulario` recebe `pessoa: PessoaDetail | null`. O estado é um objeto de strings (`valores`) com todos os campos (texto, datas no formato do `<input type="date">`, selects com `""` = não informado, renda como texto) + `perfis: PerfilPessoa[]` + `conjuge: valores do cônjuge | null`.
- **Cadastro:** monta `PessoaCreate` omitindo campos vazios.
- **Edição:** compara com os valores iniciais derivados da `PessoaDetail` e monta um `PessoaUpdate` só com o que mudou; o que foi apagado vai como `null`. O cônjuge é comparado como bloco: se mudou qualquer campo, vai o objeto inteiro (a API substitui o cônjuge); se foi removido, vai `conjuge: null`. "Salvar" fica desabilitado sem alterações.
- **Valores:** CPF/celular/CEP são enviados como digitados (a API normaliza); na tela, os valores carregados da API são mostrados formatados (`000.000.000-00`, `(71) 99999-9999`, `00000-000`) e a comparação de "mudou?" é feita só com dígitos, para não enviar um campo só porque a máscara mudou. UF em maiúsculas. Renda: aceita vírgula ou ponto como separador decimal e é enviada como string com ponto (`"3500.50"`); valor sem número válido é barrado no front com uma mensagem.
- Validação no front só para o que é barato e certo: nome e perfil obrigatórios, nome do cônjuge obrigatório quando o bloco existe, renda numérica. CPF, datas futuras etc. ficam com a API (fonte de verdade).
- Corretor responsável: `Select` com os corretores ativos (`useCorretores({ ativo: true })`) mais "Nenhum"; na edição, se o corretor atual estiver inativo, ele aparece como opção (vem em `pessoa.corretor`).

### 3. Hooks (TanStack Query)
Query keys: `["pessoas", filtros]` para a lista e `["pessoa", id]` para o detalhe. Toda mutação invalida `["pessoas"]`; as que devolvem `PessoaDetail` (`PATCH`, desativar, reativar) gravam a resposta direto em `["pessoa", id]` com `setQueryData`; a anotação invalida `["pessoa", id]`. `use-pessoa-ativa` segue `use-corretor-ativo`.

### 4. Erros (`src/lib/pessoa-errors.ts`)
`describePessoaError(error)` → `{ mensagem, campo?, pessoaExistenteId? }`:
- `cpf_invalido` → "CPF inválido. Confira os números." e `campo` = `cpf` ou `conjuge.cpf`, conforme o `details[0].field`;
- `cpf_ja_cadastrado` → "Este CPF já está cadastrado para outra pessoa." e `pessoaExistenteId` lido de `details` (`field === "pessoa_id"`), exibido como link "Ver cadastro";
- `broker_not_found` → "O corretor escolhido não existe mais. Escolha outro.";
- `validation_error` → mensagem genérica de "algum valor foi recusado", com o nome do campo traduzido quando `details[0].field` for conhecido (ex.: "Data de nascimento: confira o valor."). Não repassa a mensagem em inglês.
- `describePessoaAtivoError`: `transicao_invalida` → "A situação desta pessoa mudou. Os dados foram atualizados." e o detalhe é recarregado; 404 → "Pessoa não encontrada."
O erro aparece no topo do formulário e, quando há `campo`, também abaixo do campo (com `aria-invalid`).

### 5. Rótulos e formatação (`src/lib/pessoa-labels.ts`)
Opções e rótulos de perfil, estado civil e escolaridade; `formatCpf`, `formatCelular`, `formatCep`, `formatRenda` (`Intl.NumberFormat` BRL); `formatDataHoraSalvador` para anotações e datas de cadastro/atualização (reusa o fuso de `visita-labels`). Nenhuma dessas funções faz `console.log`.

### 6. Autor da anotação
`autor_id === user.id` → "você"; outro id → "outro membro da equipe"; `null` → "autor removido". Não há como resolver o nome hoje.

## Risks / Trade-offs

- **Busca sem estado na URL:** recarregar a página perde busca e filtros. É o preço de manter CPF/nome fora da URL; aceitável para uma tela interna.
- **Edição concorrente:** o PATCH parcial reduz o risco (só vão os campos alterados), mas dois usuários editando o mesmo campo: vence o último. Sem controle de versão no back-end.
- **Autor da anotação sem nome** (Decisão 6): melhora quando o back-end devolver o nome do autor.
- **Duplicidade sem CPF:** o back-end não detecta. O formulário de cadastro mostra uma dica para buscar antes de cadastrar.
