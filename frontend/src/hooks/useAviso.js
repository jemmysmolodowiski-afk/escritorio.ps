import { useRef, useState } from "react";

// Aviso flutuante que some sozinho depois de alguns segundos.
export function useAviso() {
  const [aviso, setAviso] = useState({ tipo: "", texto: "", visivel: false });
  const timer = useRef(null);

  function notificar(tipo, texto) {
    clearTimeout(timer.current);
    setAviso({ tipo, texto, visivel: true });
    timer.current = setTimeout(() => setAviso((a) => ({ ...a, visivel: false })), 3500);
  }

  return { aviso, notificar };
}
