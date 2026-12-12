"use client";

import { useEffect, useRef } from "react";

/*
 * Componente silencioso que registra uma visualização via POST /api/wrapped/[usuario]/view
 * assim que a capa do usuário é montada no navegador.
 */
export function ViewTracker({ username }: { username: string }) {
  const sentRef = useRef(false);

  useEffect(() => {
    if (sentRef.current || !username) return;
    sentRef.current = true;

    fetch(`/api/wrapped/${encodeURIComponent(username)}/view`, {
      method: "POST",
    }).catch(() => {
      // Falha silenciosa para não interromper a experiência do visitante
    });
  }, [username]);

  return null;
}
