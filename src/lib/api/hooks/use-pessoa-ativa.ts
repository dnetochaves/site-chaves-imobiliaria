import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { ApiError, toApiError } from "@/lib/api/errors";

function enviar(rota: "desativar" | "reativar", pessoaId: number) {
  const init = { params: { path: { pessoa_id: pessoaId } } };
  return rota === "desativar"
    ? apiClient.POST("/admin/pessoas/{pessoa_id}/desativar", init)
    : apiClient.POST("/admin/pessoas/{pessoa_id}/reativar", init);
}

function useAlterarPessoaAtiva(rota: "desativar" | "reativar") {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (pessoaId: number) => {
      const { data, error, response } = await enviar(rota, pessoaId);
      if (error) throw toApiError(error, response);
      return data;
    },
    onSuccess: (pessoa) => {
      queryClient.setQueryData(["pessoa", pessoa.id], pessoa);
      queryClient.invalidateQueries({ queryKey: ["pessoas"] });
    },
    onError: (error, pessoaId) => {
      // A situação mudou por outro caminho: recarrega o detalhe e a lista.
      if (error instanceof ApiError && error.code === "transicao_invalida") {
        queryClient.invalidateQueries({ queryKey: ["pessoa", pessoaId] });
        queryClient.invalidateQueries({ queryKey: ["pessoas"] });
      }
    },
  });
}

export function useDesativarPessoa() {
  return useAlterarPessoaAtiva("desativar");
}

export function useReativarPessoa() {
  return useAlterarPessoaAtiva("reativar");
}
