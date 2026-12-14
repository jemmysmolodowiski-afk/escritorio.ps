const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('escritorio_ps_token');

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(`${API_URL}${endpoint}`, config);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.erro || errorData.message || 'Erro na requisição');
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  // Autenticação
  login: (credenciais) => request('/auth/login', { method: 'POST', body: JSON.stringify(credenciais) }),
  perfilAtual: () => request('/auth/eu'),

  // Usuários e Permissões (Gerente)
  listarUsuarios: () => request('/usuarios'),
  criarUsuario: (dados) => request('/usuarios', { method: 'POST', body: JSON.stringify(dados) }),
  atualizarPermissoes: (id, permissoes) =>
    request(`/usuarios/${id}/permissoes`, { method: 'PATCH', body: JSON.stringify(permissoes) }),

  // Demandas
  listarDemandas: (filtros = '') => request(`/demandas${filtros ? `?${filtros}` : ''}`),
  criarDemanda: (dados) => request('/demandas', { method: 'POST', body: JSON.stringify(dados) }),
  editarDemanda: (id, dados) => request(`/demandas/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),
  alternarConclusao: (id) => request(`/demandas/${id}/concluir`, { method: 'PATCH' }),
  excluirDemanda: (id) => request(`/demandas/${id}`, { method: 'DELETE' }),
};
