import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { toApiError } from "@/lib/api/errors";

export function useRevogarLinkAtualizacao(pessoaId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { data, error, response } = await apiClient.POST(
        "/admin/pessoas/{pessoa_id}/link-atualizacao/revogar",
        { params: { path: { pessoa_id: pessoaId } } },
      );
      if (error) throw toApiError(error, response);
      return data;
    },
    onSuccess: (link) => {
      queryClient.setQueryData(["link-atualizacao", pessoaId], link);
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: ["link-atualizacao", pessoaId] });
    },
  });
}
