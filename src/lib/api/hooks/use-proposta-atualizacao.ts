import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { toApiError } from "@/lib/api/errors";

export class PropostaNaoEncontradaError extends Error {}

export function usePropostaAtualizacao(propostaId: number) {
  const idValido = Number.isInteger(propostaId) && propostaId > 0;

  return useQuery({
    queryKey: ["proposta-atualizacao", propostaId],
    queryFn: async () => {
      const { data, error, response } = await apiClient.GET(
        "/admin/propostas-atualizacao/{proposta_id}",
        { params: { path: { proposta_id: propostaId } } },
      );
      if (error) {
        if (response.status === 404) throw new PropostaNaoEncontradaError();
        throw toApiError(error, response);
      }
      return data;
    },
    enabled: idValido,
    retry: (failureCount, error) =>
      error instanceof PropostaNaoEncontradaError ? false : failureCount < 3,
  });
}
