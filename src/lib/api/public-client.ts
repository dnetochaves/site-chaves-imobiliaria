import createClient from "openapi-fetch";
import type { paths } from "@/lib/api/generated/schema";
import { env } from "@/config/env";

/**
 * Cliente da API **sem** o middleware que anexa o token de login do site.
 * Usado só pela página pública de atualização cadastral
 * (`/atualizar-cadastro/[token]`), que manda a própria `sessao` no header
 * `Authorization` de cada chamada. Com o `apiClient`, o token de quem também
 * estivesse logado no site sobrescreveria a sessão. Ver design.md do change
 * add-person-self-update (decisão 1).
 */
export const publicApiClient = createClient<paths>({
  baseUrl: env.apiBaseUrl,
});
