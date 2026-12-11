import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { toApiError } from "@/lib/api/errors";

export function useAnotarPessoa(pessoaId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (texto: string) => {
      const { data, error, response } = await apiClient.POST(
        "/admin/pessoas/{pessoa_id}/anotacoes",
        {
          params: { path: { pessoa_id: pessoaId } },
          body: { texto },
        },
      );
      if (error) throw toApiError(error, response);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pessoa", pessoaId] });
    },
  });
}
