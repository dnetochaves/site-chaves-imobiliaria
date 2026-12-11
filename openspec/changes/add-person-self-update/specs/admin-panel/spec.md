## MODIFIED Requirements

### Requirement: Painel oferece navegação entre suas seções
Toda página do painel administrativo SHALL exibir uma navegação que permita ir para a seção de imóveis, para a seção de leads, para a seção de visitas, para a seção de corretores, para a seção de pessoas e para a seção de atualizações cadastrais, indicando qual seção está ativa. A aba de atualizações SHALL exibir a quantidade de propostas pendentes quando houver alguma.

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

#### Scenario: Navegar para as atualizações cadastrais
- **WHEN** um usuário staff, em qualquer página do painel, aciona o link "Atualizações"
- **THEN** o sistema exibe a lista de propostas de atualização cadastral, com a seção indicada como ativa, e ela continua ativa no detalhe de uma proposta

#### Scenario: Contador de propostas pendentes
- **WHEN** existem propostas de atualização cadastral pendentes
- **THEN** a aba "Atualizações" exibe a quantidade de pendentes, e o número diminui depois que a equipe aprova ou recusa uma delas

#### Scenario: Nenhuma proposta pendente
- **WHEN** não há proposta pendente
- **THEN** a aba "Atualizações" aparece sem contador

## ADDED Requirements

### Requirement: Staff compartilha o link de atualização cadastral de uma pessoa
O detalhe de uma pessoa no painel SHALL exibir um quadro "Atualização cadastral" com a situação do link mais recente da pessoa: o estado (ativo, expirado, revogado, bloqueado ou concluído), a data de criação, a validade, as tentativas falhas de confirmação e, quando houver, um aviso de proposta aguardando revisão com link para ela. Quando a pessoa nunca teve um link, o quadro SHALL oferecer só o botão "Gerar link". O botão de gerar SHALL criar um novo link; quando já existir um link ativo, o botão SHALL se chamar "Gerar novo link" e avisar que o link anterior deixa de valer. Depois de gerar, o painel SHALL exibir a mensagem pronta e as ações "WhatsApp" (quando a pessoa tem celular), "E-mail" (quando a pessoa tem e-mail) e "Copiar mensagem". A URL do link SHALL aparecer só nesse momento: ao sair da página ou recarregá-la, ela não pode ser exibida de novo. O painel SHALL NOT enviar a mensagem sozinho; quem envia é o usuário staff, pelo próprio WhatsApp ou e-mail. Com um link ativo, o quadro SHALL oferecer "Revogar link".

#### Scenario: Pessoa sem link
- **WHEN** um usuário staff abre o detalhe de uma pessoa que nunca teve link de atualização
- **THEN** o quadro "Atualização cadastral" exibe só o botão "Gerar link"

#### Scenario: Gerar e compartilhar o link
- **WHEN** um usuário staff aciona "Gerar link" para uma pessoa ativa com celular e e-mail
- **THEN** o painel exibe a mensagem pronta, a validade e os botões "WhatsApp", "E-mail" e "Copiar mensagem", e o estado do link passa a ser ativo

#### Scenario: Abrir o WhatsApp com a mensagem
- **WHEN** o usuário staff aciona "WhatsApp" depois de gerar o link
- **THEN** o WhatsApp abre em nova aba, com a conversa da pessoa e a mensagem já preenchida

#### Scenario: Copiar a mensagem
- **WHEN** o usuário staff aciona "Copiar mensagem"
- **THEN** a mensagem com o link vai para a área de transferência e o painel confirma a cópia

#### Scenario: Pessoa sem celular ou sem e-mail
- **WHEN** o link é gerado para uma pessoa sem celular utilizável ou sem e-mail
- **THEN** o botão do canal ausente não aparece, e "Copiar mensagem" continua disponível

#### Scenario: URL não pode ser recuperada
- **WHEN** o usuário staff recarrega o detalhe da pessoa depois de gerar o link
- **THEN** o quadro exibe o estado e a validade do link, mas não a URL nem a mensagem, e oferece "Gerar novo link"

#### Scenario: Gerar novo link substitui o anterior
- **WHEN** um usuário staff aciona "Gerar novo link" e confirma o aviso de que o link anterior deixa de valer
- **THEN** um novo link é gerado, e o anterior passa a ser revogado

#### Scenario: Revogar o link
- **WHEN** um usuário staff aciona "Revogar link" em um link ativo e confirma
- **THEN** o estado do link passa a ser revogado e o quadro volta a oferecer "Gerar novo link"

#### Scenario: Pessoa inativa
- **WHEN** um usuário staff tenta gerar o link de uma pessoa desativada
- **THEN** o painel informa "Reative o cadastro antes de compartilhar." e não gera link

#### Scenario: Pessoa sem dado para confirmar a identidade
- **WHEN** um usuário staff tenta gerar o link de uma pessoa sem data de nascimento e sem CPF
- **THEN** o painel informa que é preciso preencher a data de nascimento ou o CPF antes de compartilhar, porque é com eles que a pessoa confirma a identidade

#### Scenario: Proposta aguardando revisão
- **WHEN** a pessoa já enviou uma proposta que ainda não foi decidida
- **THEN** o quadro exibe "Proposta aguardando revisão" com um link para a revisão da proposta

### Requirement: Painel lista as propostas de atualização cadastral
A página de atualizações cadastrais SHALL exibir a lista paginada das propostas enviadas pelas próprias pessoas, da mais recente para a mais antiga, mostrando para cada uma: o nome da pessoa, o status (pendente, aprovada ou recusada), os nomes dos campos alterados em português, a data de envio e, quando decidida, a data da decisão. A página SHALL oferecer um filtro de status (pendentes por padrão, aprovadas, recusadas ou todas) e exibir o total de propostas do filtro. Cada proposta SHALL levar ao seu detalhe. O filtro SHALL NOT incluir dados pessoais na URL.

#### Scenario: Pendentes por padrão
- **WHEN** um usuário staff abre a página de atualizações
- **THEN** o painel exibe as propostas pendentes, da mais recente para a mais antiga, com o nome da pessoa, os campos alterados e a data de envio

#### Scenario: Filtrar por status
- **WHEN** um usuário staff escolhe outro status no filtro
- **THEN** a lista exibe só as propostas daquele status, voltando à primeira página

#### Scenario: Nenhuma proposta
- **WHEN** o filtro escolhido não tem propostas
- **THEN** a página informa que não há propostas, em vez de uma lista vazia sem explicação

### Requirement: Staff revisa uma proposta campo a campo
O detalhe de uma proposta SHALL exibir o nome da pessoa (com link para o cadastro), o status, a data de envio e, para cada campo alterado, o nome do campo em português, o valor atual do cadastro e o valor proposto, formatados para leitura (datas no formato brasileiro, renda em reais, CPF, celular e CEP com pontuação, opções com o rótulo em português, valor vazio indicado como "vazio" e cônjuge mostrado com seus dados ou como "remover cônjuge"). Enquanto a proposta estiver pendente, cada campo SHALL ter uma caixa de seleção, todas marcadas no início. Depois da decisão, o detalhe SHALL exibir o resultado: quem decidiu (o próprio usuário como "você"), quando, os campos aplicados e, na recusa, o motivo; e SHALL informar que os valores propostos não são mais guardados.

#### Scenario: Comparar valores
- **WHEN** um usuário staff abre uma proposta pendente que altera o celular e o bairro
- **THEN** o painel exibe uma linha para cada campo, com o valor atual e o proposto formatados, e as duas caixas de seleção marcadas

#### Scenario: Proposta de remover o valor
- **WHEN** a proposta apaga um campo que tinha valor no cadastro
- **THEN** o valor proposto aparece como "vazio"

#### Scenario: Proposta já decidida
- **WHEN** um usuário staff abre uma proposta aprovada ou recusada
- **THEN** o painel exibe o resultado, sem caixas de seleção nem botões de decisão

#### Scenario: Proposta inexistente
- **WHEN** um usuário staff abre o detalhe de uma proposta que não existe
- **THEN** o painel informa que a proposta não foi encontrada e oferece voltar à lista

### Requirement: Staff aprova ou recusa uma proposta
No detalhe de uma proposta pendente, o painel SHALL oferecer "Aprovar selecionados", que aplica ao cadastro só os campos marcados, e "Recusar", que pede um motivo opcional de até 500 caracteres e não aplica nada. Aprovar SHALL exigir pelo menos um campo marcado. Depois da decisão, o painel SHALL atualizar o detalhe, a lista e o contador de pendentes, e o cadastro da pessoa SHALL refletir os campos aplicados. Erros da API SHALL aparecer em português.

#### Scenario: Aprovar todos os campos
- **WHEN** um usuário staff aciona "Aprovar selecionados" com todos os campos marcados
- **THEN** a proposta passa a aprovada com todos os campos aplicados, e o cadastro da pessoa passa a ter os valores propostos

#### Scenario: Aprovar só alguns campos
- **WHEN** um usuário staff desmarca o celular e aprova
- **THEN** só os campos marcados são aplicados ao cadastro, e o detalhe mostra os campos aplicados

#### Scenario: Nenhum campo marcado
- **WHEN** um usuário staff desmarca todos os campos
- **THEN** o botão "Aprovar selecionados" fica indisponível e o painel indica que é preciso marcar pelo menos um campo ou recusar

#### Scenario: Recusar com motivo
- **WHEN** um usuário staff aciona "Recusar", escreve um motivo e confirma
- **THEN** a proposta passa a recusada com o motivo registrado, e o cadastro não muda

#### Scenario: Outra pessoa decidiu antes
- **WHEN** a API responde que a proposta já foi decidida
- **THEN** o painel informa que outra pessoa da equipe já decidiu essa proposta e recarrega o detalhe

#### Scenario: Valor que não passa mais na validação
- **WHEN** a API recusa a aprovação porque um valor proposto ficou inválido
- **THEN** o painel informa quais campos têm problema, nada é aplicado e a proposta continua pendente
