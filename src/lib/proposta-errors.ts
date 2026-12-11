import { ApiError, describeApiError } from "@/lib/api/errors";
import { rotuloCampoProposta } from "@/lib/proposta-labels";

const GENERICA_GERAR =
  "Não foi possível gerar o link agora. Tente novamente em instantes.";

/** Erro ao gerar o link de atualização cadastral de uma pessoa. */
export function describeGerarLinkError(error: unknown): string {
  if (!(error instanceof ApiError)) return GENERICA_GERAR;
  if (error.code === "pessoa_inativa") {
    return "Reative o cadastro antes de compartilhar.";
  }
  if (error.code === "sem_dado_de_verificacao") {
    return "Preencha a data de nascimento ou o CPF antes de compartilhar: é com eles que a pessoa confirma a identidade.";
  }
  if (error.status === 404) return "Cadastro não encontrado.";
  return describeApiError(error, GENERICA_GERAR);
}

const GENERICA_REVOGAR =
  "Não foi possível revogar o link agora. Tente novamente em instantes.";

export function describeRevogarLinkError(error: unknown): string {
  if (!(error instanceof ApiError)) return GENERICA_REVOGAR;
  if (error.code === "link_nao_encontrado") {
    return "Não há link ativo para revogar. A situação foi atualizada.";
  }
  return describeApiError(error, GENERICA_REVOGAR);
}

const GENERICA_DECIDIR =
  "Não foi possível registrar a decisão agora. Tente novamente em instantes.";

/** Erro ao aprovar ou recusar uma proposta. */
export function describeDecidirPropostaError(error: unknown): string {
  if (!(error instanceof ApiError)) return GENERICA_DECIDIR;
  if (error.code === "proposta_ja_decidida") {
    return "Outra pessoa da equipe já decidiu esta proposta. Os dados foram atualizados.";
  }
  if (error.code === "campo_fora_da_proposta") {
    return "Um dos campos escolhidos não faz parte da proposta. Recarregue a página e tente de novo.";
  }
  if (error.code === "proposta_invalida") {
    const campos = [
      ...new Set(
        error.details
          .map((detalhe) => detalhe.field.split(".").filter((p) => p !== "body")[0])
          .filter((campo): campo is string => Boolean(campo))
          .map(rotuloCampoProposta),
      ),
    ];
    return campos.length > 0
      ? `Nada foi aplicado: estes valores não passam mais na validação: ${campos.join(", ")}. Desmarque-os ou recuse a proposta.`
      : "Nada foi aplicado: algum valor proposto não passa mais na validação. Desmarque o campo ou recuse a proposta.";
  }
  if (error.status === 404) return "Proposta não encontrada.";
  if (error.code === "validation_error") {
    return "O motivo pode ter no máximo 500 caracteres.";
  }
  return describeApiError(error, GENERICA_DECIDIR);
}
