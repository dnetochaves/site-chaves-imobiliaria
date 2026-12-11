import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { toApiError } from "@/lib/api/errors";
import type { components } from "@/lib/api/generated/schema";

export type PessoaUpdate = components["schemas"]["PessoaUpdate"];

export function useAtualizarPessoa(pessoaId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: PessoaUpdate) => {
      const { data, error, response } = await apiClient.PATCH(
        "/admin/pessoas/{pessoa_id}",
        {
          params: { path: { pessoa_id: pessoaId } },
          body: payload,
        },
      );
      if (error) throw toApiError(error, response);
      return data;
    },
    onSuccess: (pessoa) => {
      queryClient.setQueryData(["pessoa", pessoaId], pessoa);
      queryClient.invalidateQueries({ queryKey: ["pessoas"] });
    },
  });
}
