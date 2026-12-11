import { ApiError } from "@/lib/api/errors";
import { campoDoDetalhe, rotuloDoCampo } from "@/lib/pessoa-errors";

export const MENSAGEM_LINK_INVALIDO =
  "Este link não é mais válido. Peça um novo link à Chaves Imobiliária.";

export const MENSAGEM_MUITAS_TENTATIVAS = "Muitas tentativas. Aguarde um minuto.";

const GENERICA =
  "Não foi possível concluir agora. Verifique sua conexão e tente de novo.";

/**
 * Classificação dos erros da página pública. `tipo` decide a etapa:
 * `link_invalido` encerra o fluxo; `sessao_invalida` volta a consultar o link;
 * os demais ficam na etapa atual com a `mensagem`.
 */
export type AtualizacaoErro =
  | { tipo: "link_invalido"; mensagem: string }
  | { tipo: "sessao_invalida"; mensagem: string }
  | { tipo: "muitas_tentativas"; mensagem: string }
  | { tipo: "verificacao_falhou"; mensagem: string }
  | { tipo: "campo"; mensagem: string; campo?: string }
  | { tipo: "generico"; mensagem: string };

function tentativasRestantes(error: ApiError): number | null {
  const detalhe = error.details.find((d) => d.field === "tentativas_restantes");
  const n = detalhe ? Number(detalhe.message) : NaN;
  return Number.isInteger(n) && n >= 0 ? n : null;
}

export function describeAtualizacaoError(error: unknown): AtualizacaoErro {
  if (!(error instanceof ApiError)) return { tipo: "generico", mensagem: GENERICA };

  if (error.status === 429 || error.code === "rate_limited") {
    return { tipo: "muitas_tentativas", mensagem: MENSAGEM_MUITAS_TENTATIVAS };
  }
  if (error.code === "link_invalido") {
    return { tipo: "link_invalido", mensagem: MENSAGEM_LINK_INVALIDO };
  }
  if (error.code === "sessao_invalida" || error.status === 401) {
    return {
      tipo: "sessao_invalida",
      mensagem: "Sua sessão expirou. Confirme seus dados de novo para continuar.",
    };
  }
  if (error.code === "verificacao_falhou") {
    const n = tentativasRestantes(error);
    const resto =
      n === null ? "" : n === 1 ? " Resta 1 tentativa." : ` Restam ${n} tentativas.`;
    return { tipo: "verificacao_falhou", mensagem: `Os dados não conferem.${resto}` };
  }
  if (error.code === "cpf_invalido") {
    return {
      tipo: "campo",
      mensagem: "CPF do cônjuge inválido. Confira os números.",
      campo: campoDoDetalhe(error.details[0]?.field) ?? "conjuge.cpf",
    };
  }
  if (error.code === "validation_error") {
    const campo = campoDoDetalhe(error.details[0]?.field);
    const rotulo = campo ? rotuloDoCampo(campo) : undefined;
    if (campo === "data_nascimento") {
      return { tipo: "campo", mensagem: "Data inválida. Confira o dia, o mês e o ano.", campo };
    }
    if (campo === "cpf_prefixo") {
      return { tipo: "campo", mensagem: "Informe exatamente os 3 primeiros dígitos do CPF.", campo };
    }
    return rotulo
      ? { tipo: "campo", mensagem: `${rotulo}: confira o valor informado.`, campo }
      : {
          tipo: "campo",
          mensagem: "Algum valor informado foi recusado. Confira os campos e tente de novo.",
        };
  }
  return { tipo: "generico", mensagem: GENERICA };
}
