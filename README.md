# Escritório PS — Gestão Interna de Demandas

Sistema web administrativo para controle e distribuição de demandas entre uma equipe de até 5 colaboradores (1 gerente e até 4 funcionárias). Permite criar, atribuir prazos, acompanhar entregas em tempo real, registrar tarefas concluídas em atraso e filtrar todo o histórico por responsável, status ou período.

## Tecnologias Utilizadas

- **Back-end:** Node.js, Express 5 e SQLite nativo (`node:sqlite`)
- **Front-end:** React 19 e Vite
- **Identidade Visual:** Paleta de cores **Arara** (`#0B38A8`, `#1A1D24`, `#63A615`, `#E30613`, `#F2F4F7`)

## Como Rodar o Projeto Localmente

### 1. Pré-requisitos
- Node.js v22.13+ instalado

### 2. Configurar e iniciar o Back-end (Porta `3001`)
```bash
cd backend
cp .env.example .env
npm install
npm run popular
npm run dev
```

### 3. Configurar e iniciar o Front-end (Porta `5173`)
Em um segundo terminal, a partir da raiz do projeto:
```bash
cd frontend
npm install
npm run dev
```
Acesse **`http://localhost:5173`** no navegador.

### Contas de Teste (criadas pelo `npm run popular`)
- **Gerente:** `paulo@escritoriops.com.br` | Senha: `123456`
- **Funcionária (acesso amplo):** `ana@escritoriops.com.br` | Senha: `123456`
- **Funcionária (restrita):** `beatriz@escritoriops.com.br` | Senha: `123456`

## Rotas da API

| Método | Rota | Descrição | Permissão |
| :--- | :--- | :--- | :--- |
| `GET` | `/saude` | Verifica se a API está ativa | Pública |
| `POST` | `/auth/login` | Autentica usuário e retorna token | Pública |
| `GET` | `/auth/eu` | Retorna dados e permissões do usuário logado | Autenticado |
| `GET` | `/demandas` | Lista demandas (aceita `?responsavelId=`, `status=`, `dia=`, `mes=`, `ano=`) | Autenticado |
| `POST` | `/demandas` | Cria nova demanda com prazo e responsável | Gerente ou `podeCriar` |
| `PATCH` | `/demandas/:id` | Edita título, descrição, prazo ou responsável | Gerente ou `podeEditar` |
| `PATCH` | `/demandas/:id/concluir` | Marca/desmarca conclusão e calcula tag `Feita em atraso` | Autenticado |
| `DELETE` | `/demandas/:id` | Remove uma demanda | Gerente ou `podeExcluir` |
| `GET` | `/usuarios` | Lista membros ativos da equipe | Autenticado |
| `POST` | `/usuarios` | Cadastra nova funcionária (limite máximo de 5 usuários) | Apenas Gerente |
| `PATCH` | `/usuarios/:id/permissoes` | Atualiza permissões granulares de cada funcionária | Apenas Gerente |

## Decisões Técnicas

1. **Separação estrita em camadas no Back-end (`routes -> controller -> service -> repository`):** Isola regras de negócio (como limite de 5 usuários e cálculo de atraso) nos *services*, deixando queries parametrizadas (`?`) apenas nos *repositories*.
2. **SQLite nativo do Node.js:** Elimina problemas de compilação nativa (`node-gyp`) em ambientes Windows e mantém persistência em arquivo local sem depender de serviços externos.
3. **Permissões granulares por funcionária:** O gerente controla individualmente quem pode criar, editar, excluir ou visualizar demandas de toda a equipe.
4. **Centralização de chamadas HTTP no Front-end (`src/services/api.js`):** Nenhum componente realiza `fetch` diretamente; toda comunicação e envio de token passam por um único serviço.
