import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { toApiError } from "@/lib/api/errors";
import type { operations } from "@/lib/api/generated/schema";

export type PropostasParams = NonNullable<
  operations["list_all_proposals_admin_propostas_atualizacao_get"]["parameters"]["query"]
>;

/** Lista das propostas; com `{ status: "pendente", limit: 1 }` vira o contador da aba. */
export function usePropostasAtualizacao(params: PropostasParams) {
  return useQuery({
    queryKey: ["propostas-atualizacao", params],
    queryFn: async () => {
      const { data, error, response } = await apiClient.GET(
        "/admin/propostas-atualizacao",
        { params: { query: params } },
      );
      if (error) throw toApiError(error, response);
      return data;
    },
    placeholderData: keepPreviousData,
  });
}
