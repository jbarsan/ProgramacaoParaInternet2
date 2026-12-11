import type { ReactNode } from "react";

/*
 * Layout do segmento /[usuario].
 * Recebe o slot paralelo {modal} (de @modal) para sobrepor o modal de
 * compartilhamento sobre a página atual sem perder o contexto da rota.
 */
export default function UsuarioLayout({
  children,
  modal,
}: {
  children: ReactNode;
  modal: ReactNode;
}) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
