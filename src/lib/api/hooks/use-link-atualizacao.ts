import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { toApiError } from "@/lib/api/errors";

/**
 * Situação do link de atualização cadastral mais recente da pessoa. `null`
 * quando ela nunca teve link (404 `link_nao_encontrado`). Não traz a URL: ela
 * só aparece na resposta de quem gera o link.
 */
export function useLinkAtualizacao(pessoaId: number, enabled = true) {
  return useQuery({
    queryKey: ["link-atualizacao", pessoaId],
    queryFn: async () => {
      const { data, error, response } = await apiClient.GET(
        "/admin/pessoas/{pessoa_id}/link-atualizacao",
        { params: { path: { pessoa_id: pessoaId } } },
      );
      if (error) {
        const apiError = toApiError(error, response);
        if (apiError.code === "link_nao_encontrado") return null;
        throw apiError;
      }
      return data;
    },
    enabled: enabled && Number.isInteger(pessoaId) && pessoaId > 0,
  });
}
