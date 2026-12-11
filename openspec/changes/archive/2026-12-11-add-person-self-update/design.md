## Context

O contrato vem do PR [back-end#27](https://github.com/dnetochaves/back-end-chaves-imobiliaria/pull/27) e do documento `docs/contexto-front-end-atualizacao-cadastral.md` do back-end. As 10 rotas já estão no OpenAPI de produção.

Pontos do front que moldam a solução:
- `apiClient` (`src/lib/api/client.ts`) tem um middleware que coloca `Authorization: Bearer <access_token>` em toda chamada quando há sessão do site. Nas rotas `/atualizacao-cadastral/dados` e `/proposta`, o `Authorization` precisa levar a `sessao` de atualização. O middleware sobrescreveria esse valor.
- O root layout é um server component com `metadata`, e não carrega analytics nem scripts de terceiros. As fontes são servidas pelo próprio site via `next/font`.
- A seção Pessoas (change `add-admin-pessoas`) já tem rótulos e formatadores em `src/lib/pessoa-labels.ts`, e o formulário em `PessoaFormulario.tsx` tem os componentes `CampoTexto`, `CampoSelect` e `Bloco`. Esses componentes são locais ao arquivo hoje.
- Os erros da API seguem `{error:{code,message,details[{field,message}]}}`, e os hooks transformam a resposta em mensagens em português.

## Goals / Non-Goals

**Goals:**
- A página pública funciona sem login e não vaza o token: nem em URL de API, nem no referrer, nem no armazenamento, nem no console.
- Reaproveitar rótulos, formatadores e campos de formulário da seção Pessoas, sem duplicar a lista de opções.
- O cache do painel fica coerente depois de cada decisão: proposta, lista, contador, estado do link e cadastro da pessoa.

**Non-Goals:**
- Enviar o WhatsApp ou o e-mail pelo servidor. O staff envia pelo próprio aparelho.
- Mostrar o histórico de links de uma pessoa. A API só expõe o link mais recente.
- Corrigir nome ou CPF pela página pública. Esses campos são somente leitura no contrato.
- Configurar `SELF_UPDATE_BASE_URL` no Railway, que é tarefa do back-end.

## Decisions

### 1. Cliente da API separado para a página pública
Criar `publicApiClient` em `src/lib/api/public-client.ts`: o mesmo `createClient<paths>` com a mesma `baseUrl`, mas **sem** middleware. Os hooks da página pública usam só esse cliente e passam a sessão no header de cada chamada (`headers: { Authorization: \`Bearer ${sessao}\` }`).
- **Alternativa descartada:** mudar o middleware para não sobrescrever um `Authorization` já presente. Funcionaria em `/dados` e `/proposta`, mas `/link` e `/verificar` ainda levariam o access token do site sem necessidade, e qualquer descuido futuro misturaria as duas credenciais.

### 2. Metadados de privacidade num layout de servidor do segmento
Criar `src/app/atualizar-cadastro/[token]/layout.tsx` (server) com:
```ts
export const metadata: Metadata = {
  title: "Atualização cadastral | Chaves Imobiliária",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
```
A página em si (`page.tsx`) é client component e lê o token com `useParams`. O Next gera `<meta name="robots" content="noindex, nofollow">` e `<meta name="referrer" content="no-referrer">`.
- **Alternativa descartada:** header HTTP em `next.config.ts` (`headers()`). Também funciona, mas exige um arquivo de configuração global para algo que só esta rota usa. A meta tag basta, porque a página é aberta direto pelo link.
- A página mantém o header e o footer do site, para que a pessoa reconheça a imobiliária. Todos os links deles são internos.

### 3. Máquina de etapas em estado local, com a sessão só em memória
`page.tsx` guarda `etapa: "carregando" | "invalido" | "verificar" | "formulario" | "enviado" | "confirmado"`, mais `sessao` e `rascunho` do formulário, tudo em `useState`. Nada vai para `localStorage`, `sessionStorage`, cookie ou query da URL.
- As quatro rotas usam `useMutation`. `/link` e `/verificar` são POST com o token no corpo. `/dados` é lido uma vez, logo depois da confirmação, e o resultado fica em `useState`, sem passar pelo cache do React Query. Assim o tratamento de sessão expirada fica todo em callbacks de evento, sem `setState` dentro de efeitos.
- **Sessão expirada ou link encerrado:** quando `/dados` ou `/proposta` retorna 401 `sessao_invalida`, a página chama `/link` de novo. Com 200, volta para `verificar` com um aviso de sessão expirada e **mantém o `rascunho`**; depois de confirmar, o formulário reabre com o que foi digitado. Com 404, vai para `invalido`.
- **429 `rate_limited`:** exibe "Muitas tentativas. Aguarde um minuto." na etapa atual. As mutações e a query usam `retry: false`.

### 4. Formulário público próprio, com os campos extraídos de `PessoaFormulario`
Mover `CampoTexto`, `CampoSelect` e `Bloco` para `src/components/pessoa/campos.tsx` e importá-los em `PessoaFormulario.tsx` e no novo `src/app/atualizar-cadastro/[token]/_components/AtualizacaoFormulario.tsx`. As opções de estado civil e escolaridade vêm de `pessoa-labels.ts`.
- **Payload:** envia o formulário inteiro, que o contrato aceita. Campo vazio vira `null`, `renda` passa por `campoParaRenda` e segue o tipo gerado, e o cônjuge é enviado como objeto ou `null`. O servidor calcula a diferença.
- **Alternativa descartada:** reaproveitar `PessoaFormulario` com props condicionais. Ele carrega perfis, corretor, nome e CPF editáveis e a lógica de "só os campos alterados", e as condições deixariam os dois fluxos frágeis.

### 5. Seção "Atualizações" no painel
Rotas `/admin/atualizacoes` (lista) e `/admin/atualizacoes/[propostaId]` (detalhe). A aba fica depois de "Pessoas" em `src/app/admin/layout.tsx`, com um selo de pendentes lido por `usePropostasAtualizacao({ status: "pendente", limit: 1 })` (o `total`). O nome da rota segue o rótulo da aba, e não o nome da rota da API (`propostas-atualizacao`).

Hooks em `src/lib/api/hooks/`:
- `use-link-atualizacao.ts`: chave `["link-atualizacao", pessoaId]`; 404 `link_nao_encontrado` vira `null`, não erro;
- `use-gerar-link-atualizacao.ts` e `use-revogar-link-atualizacao.ts`: invalidam `["link-atualizacao", pessoaId]`;
- `use-propostas-atualizacao.ts`: chave `["propostas-atualizacao", params]` com `keepPreviousData`;
- `use-proposta-atualizacao.ts`: chave `["proposta-atualizacao", id]`;
- `use-decidir-proposta.ts`: aprovar e recusar; em sucesso grava o detalhe e invalida `["propostas-atualizacao"]` (lista e contador), `["pessoa", pessoaId]`, `["pessoas"]` e `["link-atualizacao", pessoaId]`. Em `proposta_ja_decidida`, invalida o detalhe e a lista.

### 6. Resultado do "Gerar link" só no estado do componente
A resposta do POST (`url`, `mensagem`, `whatsapp_url`, `mailto_url`) fica em `useState` do quadro `LinkAtualizacao.tsx`, nunca no cache do React Query. Assim, ao recarregar ou sair, ela some, como o contrato exige.
- **WhatsApp:** `window.open(url, "_blank", "noopener")`.
- **E-mail:** `window.location.href = mailto_url`.
- **Copiar:** `navigator.clipboard.writeText(mensagem)`. A mensagem também aparece num `<textarea readOnly>`, para cópia manual quando a área de transferência não estiver disponível.
- "Gerar novo link" e "Revogar link" pedem confirmação com `window.confirm`, como as outras ações destrutivas do painel.

### 7. Formatação dos valores da proposta
`src/lib/proposta-labels.ts` traz o rótulo em português de cada campo e `formatValorProposta(campo, valor)`:
- datas → `dd/mm/aaaa`;
- `renda` → BRL;
- `celular`, `cep` e CPF do cônjuge → com pontuação;
- `estado_civil` e `escolaridade` → rótulo;
- `null` ou `""` → "vazio";
- `conjuge` → linhas "Nome / CPF / …", ou "remover cônjuge" quando `null`.

Campo desconhecido mostra a chave e o valor em texto, para não quebrar se o back-end acrescentar um campo editável.

### 8. Erros
- `src/lib/atualizacao-cadastral-errors.ts`, para a página pública: `link_invalido`, `verificacao_falhou` (lê `tentativas_restantes` de `details`), `validation_error` e `cpf_invalido` por campo (reusa o mapa de rótulos), `sessao_invalida` e `rate_limited`.
- `src/lib/proposta-errors.ts`, para o painel:
  - `pessoa_inativa` e `sem_dado_de_verificacao` (gerar link);
  - `link_nao_encontrado` (revogar);
  - `proposta_ja_decidida`, `campo_fora_da_proposta` e `proposta_invalida` (lista os campos de `details`);
  - 404.

## Risks / Trade-offs

- **`SELF_UPDATE_BASE_URL` ainda não configurado em produção** → os links gerados apontariam para `localhost`. Mitigação: o quadro mostra a mensagem como veio, e o relatório final e o PR avisam que o back-end precisa configurar a variável. O front não reescreve a URL.
- **Sem conta de teste com login Google**, o painel não pode ser testado contra a API real. Mitigação: um mock local, como na change anterior, com os mesmos códigos de erro do contrato. O roteiro manual do back-end (seção 5 do documento) fica para depois do deploy.
- **A meta de referrer só vale para a página carregada.** Se a pessoa navegar a partir do header, o token sai do endereço e não há mais o que vazar. Aceitável.
- **O formulário inteiro é enviado.** O cadastro pode mudar entre `/dados` e `/proposta`, e então o servidor registraria como "proposto" um valor que a pessoa não tocou. Isso é raro e fica visível para a equipe na coluna Atual × Proposto. Aceitável.
- **Extrair os campos de `PessoaFormulario`** mexe num arquivo recém-entregue. Mitigação: mover sem mudar a API dos componentes, e verificar de novo o cadastro e a edição de pessoa no navegador.
