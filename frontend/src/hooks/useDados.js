import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api";

// Busca demandas e equipe na API e guarda os estados de carregando e erro.
export function useDados(usuario, aba, filtros) {
  const [demandas, setDemandas] = useState([]);
  const [equipe, setEquipe] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    if (!usuario) return;
    const params = new URLSearchParams();
    if (aba === "historico") {
      if (filtros.responsavelId) params.append("responsavelId", filtros.responsavelId);
      if (filtros.status) params.append("status", filtros.status);
      if (filtros.valorData) params.append(filtros.tipoData, filtros.valorData);
    }
    try {
      const [listaDemandas, listaEquipe] = await Promise.all([
        api.listarDemandas(params.toString()),
        api.listarUsuarios(),
      ]);
      setDemandas(listaDemandas);
      setEquipe(listaEquipe);
      setErro("");
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }, [usuario, aba, filtros]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  function tentarDeNovo() {
    setErro("");
    setCarregando(true);
    carregar();
  }

  return { demandas, equipe, carregando, erro, carregar, tentarDeNovo };
}
