import { ApiError, describeApiError } from "@/lib/api/errors";

const GENERICA_CADASTRO =
  "Não foi possível salvar a pessoa agora. Tente novamente em instantes.";

/** Rótulo pt-BR de cada campo do formulário, pela chave enviada à API. */
export const ROTULO_CAMPO: Record<string, string> = {
  nome: "Nome",
  perfis: "Perfis",
  referencia: "Referência",
  codigo_externo: "Código externo",
  corretor_id: "Corretor responsável",
  origem_captacao: "Origem da captação",
  cpf: "CPF",
  email: "E-mail",
  celular: "Celular",
  cep: "CEP",
  logradouro: "Logradouro",
  numero: "Número",
  complemento: "Complemento",
  bairro: "Bairro",
  cidade: "Cidade",
  estado: "UF",
  data_nascimento: "Data de nascimento",
  profissao: "Profissão",
  rg: "RG",
  estado_civil: "Estado civil",
  escolaridade: "Escolaridade",
  renda: "Renda",
  nacionalidade: "Nacionalidade",
  naturalidade: "Naturalidade",
  cliente_desde: "Cliente desde",
};

/**
 * `body.conjuge.cpf` → `conjuge.cpf`; `body.cpf` → `cpf`. É a chave usada pelo
 * formulário para marcar o campo com erro.
 */
export function campoDoDetalhe(field: string | undefined): string | undefined {
  if (!field) return undefined;
  const partes = field.split(".").filter((parte) => parte !== "body");
  return partes.length > 0 ? partes.join(".") : undefined;
}

export function rotuloDoCampo(campo: string): string | undefined {
  if (campo.startsWith("conjuge.")) {
    const rotulo = ROTULO_CAMPO[campo.slice("conjuge.".length)];
    return rotulo ? `${rotulo} do cônjuge` : undefined;
  }
  return ROTULO_CAMPO[campo];
}

export type PessoaErro = {
  mensagem: string;
  /** Chave do campo com problema (ex.: `cpf`, `conjuge.cpf`). */
  campo?: string;
  /** Id da pessoa que já tem o CPF, quando a API recusa por duplicidade. */
  pessoaExistenteId?: number;
};

/** Erro do formulário de cadastrar/editar pessoa. Nunca repassa texto em inglês. */
export function describePessoaError(error: unknown): PessoaErro {
  if (!(error instanceof ApiError)) return { mensagem: GENERICA_CADASTRO };

  if (error.code === "cpf_invalido") {
    const campo = campoDoDetalhe(error.details[0]?.field) ?? "cpf";
    return {
      mensagem: campo.startsWith("conjuge.")
        ? "CPF do cônjuge inválido. Confira os números."
        : "CPF inválido. Confira os números.",
      campo,
    };
  }

  if (error.code === "cpf_ja_cadastrado") {
    const detalhe = error.details.find((d) => d.field === "pessoa_id");
    const id = detalhe ? Number(detalhe.message) : NaN;
    return {
      mensagem: "Este CPF já está cadastrado para outra pessoa.",
      campo: "cpf",
      pessoaExistenteId: Number.isInteger(id) && id > 0 ? id : undefined,
    };
  }

  if (error.code === "broker_not_found") {
    return {
      mensagem: "O corretor escolhido não existe mais. Escolha outro.",
      campo: "corretor_id",
    };
  }

  if (error.status === 404) return { mensagem: "Pessoa não encontrada." };

  if (error.code === "validation_error") {
    const campo = campoDoDetalhe(error.details[0]?.field);
    const rotulo = campo ? rotuloDoCampo(campo) : undefined;
    return rotulo
      ? { mensagem: `${rotulo}: confira o valor informado.`, campo }
      : {
          mensagem:
            "Algum valor informado foi recusado. Confira os campos e tente de novo.",
        };
  }

  return { mensagem: describeApiError(error, GENERICA_CADASTRO) };
}

const GENERICA_ATIVO =
  "Não foi possível alterar o status da pessoa agora. Tente novamente em instantes.";

export function describePessoaAtivoError(error: unknown): string {
  if (!(error instanceof ApiError)) return GENERICA_ATIVO;
  if (error.code === "transicao_invalida") {
    return "A situação desta pessoa mudou. Os dados foram atualizados.";
  }
  if (error.status === 404) return "Pessoa não encontrada.";
  return describeApiError(error, GENERICA_ATIVO);
}

const GENERICA_ANOTACAO =
  "Não foi possível salvar a anotação agora. Tente novamente em instantes.";

export function describeAnotacaoError(error: unknown): string {
  if (!(error instanceof ApiError)) return GENERICA_ANOTACAO;
  if (error.status === 404) return "Pessoa não encontrada.";
  if (error.code === "validation_error") {
    return "A anotação não pode ficar vazia nem passar de 10.000 caracteres.";
  }
  return describeApiError(error, GENERICA_ANOTACAO);
}
