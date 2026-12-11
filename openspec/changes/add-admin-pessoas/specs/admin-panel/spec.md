## MODIFIED Requirements

### Requirement: Painel oferece navegação entre suas seções
Toda página do painel administrativo SHALL exibir uma navegação que permita ir para a seção de imóveis, para a seção de leads, para a seção de visitas, para a seção de corretores e para a seção de pessoas, indicando qual seção está ativa.

#### Scenario: Navegar do painel de imóveis para os leads
- **WHEN** um usuário staff, em qualquer página do painel, aciona o link "Leads"
- **THEN** o sistema exibe a página de leads do painel

#### Scenario: Voltar para imóveis
- **WHEN** um usuário staff, na página de leads, aciona o link "Imóveis"
- **THEN** o sistema exibe a página inicial do painel (imóveis)

#### Scenario: Navegar para as visitas
- **WHEN** um usuário staff, em qualquer página do painel, aciona o link "Visitas"
- **THEN** o sistema exibe a página de visitas do painel, com a seção de visitas indicada como ativa

#### Scenario: Navegar para os corretores
- **WHEN** um usuário staff, em qualquer página do painel, aciona o link "Corretores"
- **THEN** o sistema exibe a página de corretores do painel, com a seção de corretores indicada como ativa

#### Scenario: Navegar para as pessoas
- **WHEN** um usuário staff, em qualquer página do painel, aciona o link "Pessoas"
- **THEN** o sistema exibe a lista de pessoas do painel, com a seção de pessoas indicada como ativa, e ela continua ativa no cadastro e no detalhe de uma pessoa

## ADDED Requirements

### Requirement: Painel lista as pessoas com busca e filtros
A página de pessoas SHALL exibir a lista paginada das pessoas cadastradas, em ordem de nome, mostrando para cada uma: nome, perfis (Locatário, Proprietário, Fiador, Comprador), CPF e celular formatados (quando houver), e-mail (quando houver), corretor responsável (quando houver) e se está ativa, além do total de pessoas que atendem à busca e aos filtros. A página SHALL oferecer uma busca livre, feita pela API, que encontra a pessoa por parte do nome (sem diferenciar maiúsculas nem acentos), pelo e-mail ou pelo CPF ou celular com ou sem pontuação; e filtros de perfil, de status (ativas por padrão, inativas ou todas) e de corretor responsável. Busca e filtros SHALL NOT ser gravados na URL da página, porque podem conter dados pessoais. Cada pessoa SHALL levar ao seu detalhe.

#### Scenario: Lista de pessoas ativas por padrão
- **WHEN** um usuário staff acessa a página de pessoas
- **THEN** o painel exibe as pessoas ativas em ordem de nome, cada uma com nome, perfis, CPF, celular, e-mail, corretor e status, e o total

#### Scenario: Buscar por nome sem acento
- **WHEN** um usuário staff digita parte de um nome, em outra caixa ou sem acentos
- **THEN** a lista exibe as pessoas cujo nome contém aquele trecho

#### Scenario: Buscar por CPF ou celular com pontuação
- **WHEN** um usuário staff digita um CPF ou um celular com ou sem pontuação
- **THEN** a lista exibe a pessoa que tem aquele CPF ou celular

#### Scenario: Filtrar por perfil, status e corretor
- **WHEN** um usuário staff escolhe um perfil, um status ou um corretor
- **THEN** a lista exibe só as pessoas que atendem a todos os filtros escolhidos, voltando à primeira página

#### Scenario: Busca não vai para a URL
- **WHEN** um usuário staff busca ou filtra pessoas
- **THEN** o endereço da página continua `/admin/pessoas`, sem o texto buscado nem os filtros

#### Scenario: Navegar entre páginas
- **WHEN** há mais pessoas do que cabem em uma página
- **THEN** o painel permite ir para a página seguinte e voltar para a anterior, mantendo a busca e os filtros

#### Scenario: Nenhuma pessoa encontrada
- **WHEN** não há pessoas cadastradas, ou nenhuma atende à busca e aos filtros
- **THEN** o painel exibe uma mensagem informando que nenhuma pessoa foi encontrada, em vez de uma área em branco

#### Scenario: Erro ao carregar a lista
- **WHEN** a busca das pessoas falha
- **THEN** o painel exibe uma mensagem de erro em português, sem quebrar o restante da página

### Requirement: Staff pode cadastrar uma pessoa
A página de pessoas SHALL oferecer a ação "Nova pessoa", que abre um formulário com os blocos da ficha de pessoa: identificação (nome, perfis, referência, código externo, corretor responsável, origem da captação, cliente desde), documentos e contato (CPF, RG, e-mail, celular), endereço (CEP, logradouro, número, complemento, bairro, cidade, UF), dados pessoais (data de nascimento, profissão, estado civil, escolaridade, renda, nacionalidade, naturalidade) e cônjuge opcional (nome, data de nascimento, CPF, profissão, escolaridade, renda, celular, e-mail). Nome e pelo menos um perfil SHALL ser obrigatórios; todos os demais campos SHALL ser opcionais, e o nome do cônjuge SHALL ser obrigatório só quando o bloco de cônjuge for incluído. CPF, celular e CEP SHALL poder ser digitados com ou sem pontuação. Ao cadastrar com sucesso, o sistema SHALL abrir o detalhe da pessoa criada.

#### Scenario: Cadastrar com o mínimo
- **WHEN** um usuário staff informa só o nome e um perfil e confirma
- **THEN** o sistema cria a pessoa, ativa, e abre o seu detalhe

#### Scenario: Cadastrar com a ficha completa e cônjuge
- **WHEN** um usuário staff preenche todos os blocos, inclui o cônjuge e confirma
- **THEN** o sistema cria a pessoa com todos esses dados e o detalhe os exibe

#### Scenario: Nome ou perfil não informados
- **WHEN** um usuário staff tenta cadastrar sem nome ou sem nenhum perfil marcado
- **THEN** o sistema impede o envio e indica os campos obrigatórios

#### Scenario: CPF inválido
- **WHEN** a API recusa o cadastro porque o CPF da pessoa ou do cônjuge é inválido
- **THEN** o sistema exibe uma mensagem de CPF inválido, sem descartar os demais dados preenchidos

#### Scenario: CPF já cadastrado
- **WHEN** a API recusa o cadastro porque o CPF já pertence a outra pessoa
- **THEN** o sistema informa que o CPF já está cadastrado e oferece um link para o detalhe da pessoa que já o tem, sem descartar os dados preenchidos

#### Scenario: Valor recusado pela API
- **WHEN** a API recusa o cadastro por um valor inválido (por exemplo, data de nascimento no futuro, renda negativa ou corretor inexistente)
- **THEN** o sistema exibe uma mensagem em português sobre o problema, sem descartar os dados preenchidos

#### Scenario: Envio em andamento
- **WHEN** o cadastro está sendo enviado
- **THEN** a ação de salvar fica indisponível até a resposta chegar, evitando envios duplicados

### Requirement: Staff pode ver e editar uma pessoa
O detalhe de uma pessoa (`/admin/pessoas/{id}`) SHALL exibir todos os campos da ficha, os perfis, o cônjuge, o status e as datas de cadastro e de última atualização, num formulário editável igual ao do cadastro. Ao salvar, o sistema SHALL enviar só os campos alterados; um campo que estava preenchido e foi apagado SHALL ser limpo. Nome e perfis SHALL NOT poder ficar vazios. Remover o cônjuge SHALL ser uma ação explícita. Após salvar, o detalhe e a lista SHALL refletir os novos dados. Os mesmos erros do cadastro (CPF inválido, CPF já cadastrado, valor recusado) SHALL ser tratados da mesma forma.

#### Scenario: Ver uma pessoa
- **WHEN** um usuário staff abre o detalhe de uma pessoa
- **THEN** o painel exibe todos os campos da ficha preenchidos, os perfis, o cônjuge, o status e as datas de cadastro e de atualização

#### Scenario: Editar um campo
- **WHEN** um usuário staff altera só o celular e salva
- **THEN** o sistema envia só o celular, os outros campos ficam como estavam e a data de atualização muda

#### Scenario: Apagar um campo
- **WHEN** um usuário staff apaga o RG de uma pessoa e salva
- **THEN** a pessoa deixa de ter RG

#### Scenario: Remover o cônjuge
- **WHEN** um usuário staff remove o cônjuge e salva
- **THEN** a pessoa deixa de ter cônjuge

#### Scenario: Salvar sem alterações
- **WHEN** um usuário staff não alterou nenhum campo
- **THEN** a ação de salvar fica indisponível

#### Scenario: Pessoa inexistente
- **WHEN** um usuário staff abre o detalhe de um id que não existe ou não é um número
- **THEN** o painel informa que a pessoa não foi encontrada e oferece voltar para a lista

### Requirement: Staff pode desativar ou reativar uma pessoa
O detalhe de uma pessoa SHALL oferecer a ação "Desativar" (se ativa) ou "Reativar" (se inativa), sem confirmação destrutiva, já que nada é apagado. O painel SHALL NOT oferecer exclusão de pessoa. Se a API recusar porque a situação da pessoa já mudou, o sistema SHALL informar isso e recarregar o detalhe.

#### Scenario: Desativar uma pessoa ativa
- **WHEN** um usuário staff aciona "Desativar" no detalhe de uma pessoa ativa
- **THEN** a pessoa passa a aparecer como inativa, mantém todos os dados e some da lista padrão (de ativas)

#### Scenario: Reativar uma pessoa inativa
- **WHEN** um usuário staff aciona "Reativar" no detalhe de uma pessoa inativa
- **THEN** a pessoa volta a aparecer como ativa

#### Scenario: Situação já mudou
- **WHEN** a API recusa a ação porque a pessoa já está no status pedido
- **THEN** o sistema informa que a situação da pessoa mudou e recarrega o detalhe, sem mensagem em inglês

#### Scenario: Ação em andamento
- **WHEN** a desativação ou a reativação está sendo enviada
- **THEN** a ação fica indisponível até a resposta chegar

### Requirement: Staff pode anotar uma pessoa
O detalhe de uma pessoa SHALL exibir as anotações da mais nova para a mais antiga, cada uma com o texto, a data e hora em horário de Salvador e o autor (indicado como "você" quando for o usuário logado), e SHALL oferecer um campo para acrescentar uma anotação. Anotações SHALL NOT ser editadas nem removidas pelo painel.

#### Scenario: Acrescentar uma anotação
- **WHEN** um usuário staff escreve um texto e aciona "Adicionar anotação"
- **THEN** a anotação aparece em primeiro lugar na lista, com a data e "você" como autor, e o campo é limpo

#### Scenario: Anotação vazia
- **WHEN** o campo de anotação está vazio ou só com espaços
- **THEN** a ação de adicionar fica indisponível

#### Scenario: Pessoa sem anotações
- **WHEN** a pessoa não tem anotações
- **THEN** o detalhe informa que ainda não há anotações

#### Scenario: Anotação recusada pela API
- **WHEN** a API recusa a anotação
- **THEN** o sistema exibe uma mensagem de erro em português e mantém o texto digitado

### Requirement: Dados pessoais não saem do painel
O painel SHALL NOT colocar dados pessoais de uma pessoa (nome, CPF, RG, e-mail, celular, endereço, renda, data de nascimento, anotações) na URL de nenhuma página nem em mensagens do console do navegador. A URL do detalhe SHALL usar só o id numérico.

#### Scenario: URL do detalhe
- **WHEN** um usuário staff abre o detalhe de uma pessoa
- **THEN** o endereço da página é `/admin/pessoas/{id}`, sem nenhum outro dado da pessoa
