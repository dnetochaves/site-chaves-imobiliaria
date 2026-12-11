import type { Metadata } from "next";

/**
 * A URL desta página contém o token do link de atualização cadastral: nada de
 * indexação e nada de referrer para outros sites (design.md, decisão 2).
 */
export const metadata: Metadata = {
  title: "Atualização cadastral | Chaves Imobiliária",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function AtualizarCadastroLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
