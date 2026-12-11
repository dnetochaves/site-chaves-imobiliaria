import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { toApiError } from "@/lib/api/errors";

/**
 * Gera um link novo (o anterior deixa de valer). A resposta, com a URL, fica
 * só com quem chamou: não vai para o cache, porque não pode ser exibida de
 * novo depois de recarregar a página.
 */
export function useGerarLinkAtualizacao(pessoaId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { data, error, response } = await apiClient.POST(
        "/admin/pessoas/{pessoa_id}/link-atualizacao",
        { params: { path: { pessoa_id: pessoaId } } },
      );
      if (error) throw toApiError(error, response);
      return data;
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["link-atualizacao", pessoaId] });
    },
  });
}
