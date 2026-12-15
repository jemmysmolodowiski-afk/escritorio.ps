const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";
const CHAVE_TOKEN = "escritorio_ps_token";

export const obterToken = () => localStorage.getItem(CHAVE_TOKEN);
export const salvarToken = (token) => localStorage.setItem(CHAVE_TOKEN, token);
export const removerToken = () => localStorage.removeItem(CHAVE_TOKEN);

async function request(endpoint, options = {}) {
  const token = obterToken();

  const config = {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  };

  let response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, config);
  } catch {
    throw new Error("Não foi possível conectar ao servidor. Verifique se a API está rodando.");
  }

  // Token vencido ou inválido: limpa a sessão e avisa o App para voltar ao login.
  if (response.status === 401 && token) {
    removerToken();
    window.dispatchEvent(new Event("sessao-expirada"));
    throw new Error("Sua sessão expirou. Entre novamente.");
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.erro || errorData.message || "Erro na requisição");
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  // Autenticação
  login: (credenciais) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(credenciais) }),
  perfilAtual: () => request("/auth/eu"),

  // Usuários e Permissões (Gerente)
  listarUsuarios: () => request("/usuarios"),
  criarUsuario: (dados) => request("/usuarios", { method: "POST", body: JSON.stringify(dados) }),
  atualizarUsuario: (id, dados) =>
    request(`/usuarios/${id}`, { method: "PATCH", body: JSON.stringify(dados) }),
  atualizarPermissoes: (id, permissoes) =>
    request(`/usuarios/${id}/permissoes`, { method: "PATCH", body: JSON.stringify(permissoes) }),

  removerUsuario: (id) => request(`/usuarios/${id}`, { method: "DELETE" }),

  // Demandas
  listarDemandas: (filtros = "") => request(`/demandas${filtros ? `?${filtros}` : ""}`),
  criarDemanda: (dados) => request("/demandas", { method: "POST", body: JSON.stringify(dados) }),
  editarDemanda: (id, dados) =>
    request(`/demandas/${id}`, { method: "PATCH", body: JSON.stringify(dados) }),
  alternarConclusao: (id) => request(`/demandas/${id}/concluir`, { method: "PATCH" }),
  excluirDemanda: (id) => request(`/demandas/${id}`, { method: "DELETE" }),
};
