# person-self-update Specification

## Purpose

Página pública em que uma pessoa do cadastro da imobiliária, pelo link privado que recebeu da equipe, confirma a identidade e propõe a atualização dos próprios dados, sem criar conta. Nada muda no cadastro antes de a equipe aprovar.

## Requirements

### Requirement: Página pública abre o link de atualização cadastral
O site SHALL oferecer a página `/atualizar-cadastro/{token}`, acessível sem login, que lê o token do endereço e consulta a API para saber se o link vale. Com um link válido, a página SHALL cumprimentar a pessoa pelo primeiro nome e informar até quando o link vale. Com um link inexistente, expirado, revogado, bloqueado ou já usado, a página SHALL exibir uma única mensagem, sem distinguir o motivo: "Este link não é mais válido. Peça um novo link à Chaves Imobiliária." A página SHALL funcionar da mesma forma com ou sem um usuário logado no site.

#### Scenario: Link válido
- **WHEN** uma pessoa abre o endereço de um link válido
- **THEN** a página exibe "Olá, {primeiro nome}!", a validade do link e a etapa de confirmação de identidade

#### Scenario: Link que não vale mais
- **WHEN** uma pessoa abre o endereço de um link expirado, revogado, bloqueado, já usado ou inexistente
- **THEN** a página exibe "Este link não é mais válido. Peça um novo link à Chaves Imobiliária." e nenhuma etapa do formulário

#### Scenario: Visitante logado no site
- **WHEN** uma pessoa que também está logada no site abre um link válido e segue as etapas
- **THEN** a confirmação, o formulário e o envio funcionam como para quem não está logado

### Requirement: Pessoa confirma a identidade antes de ver os dados
Antes de exibir qualquer dado pessoal, a página SHALL pedir a confirmação de identidade só pelos métodos que o link aceita: a data de nascimento e/ou os 3 primeiros dígitos do CPF. Quando o link aceita os dois, a página SHALL deixar a pessoa escolher o método. A página SHALL validar o formato antes de enviar (data válida; exatamente 3 dígitos). Quando a resposta não confere, a página SHALL informar quantas tentativas restam. Quando o link é bloqueado pelas tentativas, a página SHALL exibir a mensagem de link inválido.

#### Scenario: Confirmar pela data de nascimento
- **WHEN** a pessoa informa a data de nascimento correta
- **THEN** a página carrega o formulário com os dados atuais

#### Scenario: Escolher o método
- **WHEN** o link aceita data de nascimento e prefixo do CPF
- **THEN** a página oferece as duas opções e mostra só o campo do método escolhido

#### Scenario: Só um método disponível
- **WHEN** o link aceita só um dos métodos
- **THEN** a página pede apenas aquele método, sem oferecer escolha

#### Scenario: Dados que não conferem
- **WHEN** a pessoa informa um valor que não confere
- **THEN** a página informa "Os dados não conferem. Restam N tentativas." e mantém a etapa de confirmação

#### Scenario: Formato inválido
- **WHEN** a pessoa informa um prefixo de CPF que não tem exatamente 3 dígitos
- **THEN** a página indica o erro no campo e não envia a confirmação

#### Scenario: Bloqueio pelas tentativas
- **WHEN** a quinta confirmação errada bloqueia o link
- **THEN** a página exibe a mensagem de link que não vale mais

### Requirement: Pessoa revisa e propõe a atualização dos próprios dados
Depois da confirmação, a página SHALL exibir os dados atuais da pessoa. O nome e o CPF mascarado SHALL aparecer só para leitura, com a orientação de falar com a imobiliária para corrigi-los. SHALL ser editáveis:
- contato: e-mail e celular;
- endereço: CEP, logradouro, número, complemento, bairro, cidade e UF;
- dados pessoais: data de nascimento, profissão, RG, estado civil, escolaridade, renda, nacionalidade e naturalidade;
- cônjuge: incluir, editar ou remover, com nome obrigatório quando incluído.

Estado civil e escolaridade SHALL ser escolhidos entre as opções em português. A página SHALL enviar o formulário como proposta e exibir o resultado:
- com alterações: "Recebemos suas atualizações. A equipe vai conferir e atualizar seu cadastro.", deixando claro que o cadastro ainda não mudou;
- sem alterações: "Obrigado! Seus dados estão confirmados."

Erros de validação SHALL aparecer em português, junto do campo correspondente.

#### Scenario: Dados atuais preenchidos
- **WHEN** a pessoa confirma a identidade
- **THEN** o formulário mostra os dados atuais, com nome e CPF mascarado sem campo editável

#### Scenario: Enviar alterações
- **WHEN** a pessoa altera o celular e o bairro e envia
- **THEN** a página informa que as atualizações foram recebidas e serão conferidas pela equipe

#### Scenario: Confirmar sem alterar
- **WHEN** a pessoa envia o formulário sem mudar nada
- **THEN** a página exibe "Obrigado! Seus dados estão confirmados."

#### Scenario: Apagar um valor
- **WHEN** a pessoa esvazia um campo que tinha valor e envia
- **THEN** a proposta pede para apagar aquele valor

#### Scenario: Valor inválido
- **WHEN** a API recusa um valor, como um CEP inválido ou o CPF do cônjuge com dígito errado
- **THEN** a página mostra a mensagem em português junto do campo e mantém o que a pessoa digitou

#### Scenario: Reenviar enquanto a proposta está pendente
- **WHEN** a pessoa, depois de enviar alterações, volta ao formulário pelo mesmo link e envia de novo
- **THEN** o novo envio substitui o anterior

### Requirement: Sessão de atualização expira com segurança
A confirmação de identidade abre uma sessão de 30 minutos. A página SHALL guardar essa sessão só enquanto estiver aberta: ao recarregar ou reabrir o link, a pessoa SHALL confirmar a identidade de novo. Quando a sessão expira ou o link é encerrado durante o preenchimento, a página SHALL voltar a consultar o link e informar se é preciso confirmar de novo ou se o link não vale mais, sem perder silenciosamente o que foi digitado.

#### Scenario: Recarregar a página
- **WHEN** a pessoa recarrega a página depois de confirmar a identidade
- **THEN** a página pede a confirmação de novo

#### Scenario: Sessão expirada no envio
- **WHEN** a pessoa envia o formulário depois que a sessão expirou, com o link ainda válido
- **THEN** a página avisa que a sessão expirou e pede a confirmação de novo; depois de confirmar, o que foi digitado continua no formulário

#### Scenario: Link revogado durante o preenchimento
- **WHEN** a equipe revoga o link enquanto a pessoa preenche o formulário, e ela envia
- **THEN** a página exibe a mensagem de link que não vale mais

### Requirement: Página de atualização cadastral protege o link e os dados
A página SHALL pedir aos buscadores que não a indexem e SHALL usar a política de referrer `no-referrer`, para que o endereço com o token não vá para outros sites. O token SHALL NOT aparecer no endereço de nenhuma chamada à API, só no corpo. Nem o token, nem a sessão, nem dados pessoais SHALL ser gravados no armazenamento do navegador ou no console. Quando a API recusa por excesso de requisições, a página SHALL exibir "Muitas tentativas. Aguarde um minuto." e SHALL NOT tentar de novo sozinha.

#### Scenario: Página fora dos buscadores
- **WHEN** um buscador ou um visitante lê a página
- **THEN** a página declara `noindex` e a política de referrer `no-referrer`

#### Scenario: Token só no corpo
- **WHEN** a página consulta o link ou confirma a identidade
- **THEN** o token vai no corpo da requisição, e nenhuma URL chamada na API contém o token

#### Scenario: Nada guardado no navegador
- **WHEN** a pessoa conclui ou abandona a atualização
- **THEN** não há token, sessão nem dado pessoal gravado no armazenamento local, em cookies ou no console

#### Scenario: Muitas tentativas
- **WHEN** a API responde que houve requisições demais
- **THEN** a página exibe "Muitas tentativas. Aguarde um minuto." e só tenta de novo quando a pessoa aciona a ação outra vez
