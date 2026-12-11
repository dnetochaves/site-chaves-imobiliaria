import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { toApiError } from "@/lib/api/errors";
import type { components } from "@/lib/api/generated/schema";

export type PessoaCreate = components["schemas"]["PessoaCreate"];

export function useCriarPessoa() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: PessoaCreate) => {
      const { data, error, response } = await apiClient.POST("/admin/pessoas", {
        body: payload,
      });
      if (error) throw toApiError(error, response);
      return data;
    },
    onSuccess: (pessoa) => {
      queryClient.setQueryData(["pessoa", pessoa.id], pessoa);
      queryClient.invalidateQueries({ queryKey: ["pessoas"] });
    },
  });
}
