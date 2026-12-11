import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { toApiError } from "@/lib/api/errors";
import type { operations } from "@/lib/api/generated/schema";

export type PessoasParams = NonNullable<
  operations["list_all_pessoas_admin_pessoas_get"]["parameters"]["query"]
>;

export function usePessoas(params: PessoasParams) {
  return useQuery({
    queryKey: ["pessoas", params],
    queryFn: async () => {
      const { data, error, response } = await apiClient.GET("/admin/pessoas", {
        params: { query: params },
      });
      if (error) throw toApiError(error, response);
      return data;
    },
    placeholderData: keepPreviousData,
  });
}
