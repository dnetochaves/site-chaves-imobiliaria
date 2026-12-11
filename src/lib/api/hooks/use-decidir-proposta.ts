import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { ApiError, toApiError } from "@/lib/api/errors";

export type DecisaoProposta =
  | { acao: "aprovar"; campos: string[] }
  | { acao: "recusar"; motivo: string | null };

function enviar(propostaId: number, decisao: DecisaoProposta) {
  const path = { proposta_id: propostaId };
  return decisao.acao === "aprovar"
    ? apiClient.POST("/admin/propostas-atualizacao/{proposta_id}/aprovar", {
        params: { path },
        body: { campos: decisao.campos },
      })
    : apiClient.POST("/admin/propostas-atualizacao/{proposta_id}/recusar", {
        params: { path },
        body: { motivo: decisao.motivo },
      });
}

/** Aprova os campos escolhidos ou recusa a proposta. */
export function useDecidirProposta(propostaId: number, pessoaId: number) {
  const queryClient = useQueryClient();

  const atualizarRelacionados = () => {
    queryClient.invalidateQueries({ queryKey: ["propostas-atualizacao"] });
    queryClient.invalidateQueries({ queryKey: ["pessoa", pessoaId] });
    queryClient.invalidateQueries({ queryKey: ["pessoas"] });
    queryClient.invalidateQueries({ queryKey: ["link-atualizacao", pessoaId] });
  };

  return useMutation({
    mutationFn: async (decisao: DecisaoProposta) => {
      const { data, error, response } = await enviar(propostaId, decisao);
      if (error) throw toApiError(error, response);
      return data;
    },
    onSuccess: (proposta) => {
      queryClient.setQueryData(["proposta-atualizacao", propostaId], proposta);
      atualizarRelacionados();
    },
    onError: (error) => {
      if (error instanceof ApiError && error.code === "proposta_ja_decidida") {
        queryClient.invalidateQueries({
          queryKey: ["proposta-atualizacao", propostaId],
        });
        atualizarRelacionados();
      }
    },
  });
}
