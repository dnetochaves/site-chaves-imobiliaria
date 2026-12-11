import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { toApiError } from "@/lib/api/errors";

export class PessoaNaoEncontradaError extends Error {}

export function usePessoa(pessoaId: number) {
  const idValido = Number.isInteger(pessoaId) && pessoaId > 0;

  return useQuery({
    queryKey: ["pessoa", pessoaId],
    queryFn: async () => {
      const { data, error, response } = await apiClient.GET(
        "/admin/pessoas/{pessoa_id}",
        { params: { path: { pessoa_id: pessoaId } } },
      );
      if (error) {
        if (response.status === 404) throw new PessoaNaoEncontradaError();
        throw toApiError(error, response);
      }
      return data;
    },
    enabled: idValido,
    retry: (failureCount, error) =>
      error instanceof PessoaNaoEncontradaError ? false : failureCount < 3,
  });
}
