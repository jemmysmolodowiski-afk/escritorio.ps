# Escritório PS — Gestão Interna de Demandas

Sistema web para distribuir e acompanhar as demandas de um escritório com até 5 pessoas (1 gerente e até 4 membros da equipe). O gerente cria tarefas com prazo e responsável, controla as permissões de cada pessoa e consulta o histórico filtrando por responsável, status ou período, com destaque para o que foi entregue em atraso.

![Tela do painel de demandas](docs/painel.png)

## Tecnologias

- **Back-end:** Node.js, Express 5 e SQLite nativo do Node (`node:sqlite`), sem ORM
- **Front-end:** React 19 e Vite

## Como rodar

### 1. Pré-requisitos
- Node.js **v22.13 ou mais recente** (`node -v` para conferir)

### 2. Back-end (porta `3001`)
```bash
cd backend
npm install
cp .env.example .env
npm run popular
npm run dev
```
- `cp` funciona no Git Bash, no PowerShell, no Linux e no macOS. No Prompt de Comando (cmd), use `copy .env.example .env`.
- No `.env`, preencha `CHAVE_TOKEN` com qualquer texto longo e secreto. Se ficar vazia, a API gera uma chave aleatória a cada início, e os logins expiram quando o servidor reinicia.
- `npm run popular` cria as contas e demandas de exemplo. Pode ser rodado mais de uma vez sem duplicar nada.
- Para conferir: abra `http://localhost:3001/saude`, que deve responder com `"status": "ok"`.

### 3. Front-end (porta `5173`)
Em um **segundo terminal**, a partir da raiz do projeto:
```bash
cd frontend
npm install
npm run dev
```
Acesse **http://localhost:5173**.

### Contas de exemplo (criadas pelo `npm run popular`)
| Perfil | E-mail | Senha |
| :--- | :--- | :--- |
| Gerente | `paulo@escritoriops.com.br` | `123456` |
| Equipe (acesso amplo) | `ana@escritoriops.com.br` | `123456` |
| Equipe (restrita) | `beatriz@escritoriops.com.br` | `123456` |

## Como usar

**Gerente** (acesso total)
- **Painel de Demandas:** cria, edita, exclui e conclui qualquer demanda.
- **Histórico e Filtros:** vê todas as demandas, filtrando por responsável, status ou período.
- **Equipe e Permissões** (só o gerente vê esta aba):
  - cadastra pessoas (até 5 ativas no total, senha com no mínimo 8 caracteres);
  - ✏️ edita o nome e o e-mail de qualquer pessoa, inclusive o próprio;
  - marca o que cada pessoa pode fazer: **Criar**, **Editar**, **Excluir** e **Ver Todas**;
  - 🗑️ remove o acesso de alguém. A pessoa sai da lista, mas as demandas dela continuam no histórico.

**Equipe**
- Vê só as próprias demandas, a menos que o gerente marque **Ver Todas**.
- Cria, edita ou exclui demandas apenas se o gerente liberou a permissão correspondente.
- Pode sempre marcar como concluídas as demandas que estão com ela.

**Sessão:** o login vale por 7 dias. Se expirar, o sistema volta sozinho para a tela de login.

## Rotas da API

Todas as rotas, exceto `/saude` e `/auth/login`, exigem o cabeçalho `Authorization: Bearer <token>`. Erros sempre voltam como `{ "erro": "mensagem" }`.

| Método | Rota | Descrição | Sucesso | Permissão |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/saude` | Verifica se a API está no ar | 200 | Pública |
| `POST` | `/auth/login` | Autentica e devolve o token | 200 | Pública |
| `GET` | `/auth/eu` | Dados e permissões do usuário logado | 200 | Autenticado |
| `GET` | `/demandas` | Lista demandas (filtros: `responsavelId`, `status`, `dia`, `mes`, `ano`) | 200 | Autenticado |
| `GET` | `/demandas/:id` | Busca uma demanda | 200 | Autenticado |
| `POST` | `/demandas` | Cria uma demanda | 201 | Gerente ou `podeCriar` |
| `PATCH` | `/demandas/:id` | Altera título, descrição, cliente, prazo ou responsável | 200 | Gerente ou `podeEditar` |
| `PATCH` | `/demandas/:id/concluir` | Marca ou desmarca a conclusão | 200 | Autenticado |
| `DELETE` | `/demandas/:id` | Remove uma demanda | 204 | Gerente ou `podeExcluir` |
| `GET` | `/usuarios` | Lista os membros ativos, gerente primeiro. Quem não é gerente recebe só `id`, `nome` e `perfil` | 200 | Autenticado |
| `GET` | `/usuarios/:id` | Busca um membro com e-mail e permissões | 200 | Gerente |
| `POST` | `/usuarios` | Cadastra um membro (limite de 5 ativos, senha com 8+ caracteres) | 201 | Gerente |
| `PATCH` | `/usuarios/:id` | Altera nome e e-mail de um membro | 200 | Gerente |
| `PATCH` | `/usuarios/:id/permissoes` | Altera as permissões de um membro | 200 | Gerente |
| `DELETE` | `/usuarios/:id` | Remove o acesso de um membro | 204 | Gerente |

**Códigos de erro:** `400` dados inválidos · `401` sem login · `403` sem permissão · `404` não encontrado · `409` conflito (e-mail repetido ou limite de 5 atingido).

## Decisões técnicas

1. **Camadas no back-end (`routes → controller → service → repository`).** O controller só lida com `req`/`res`, o service concentra as validações e regras (limite de 5 pessoas, cálculo de atraso) e o repository só executa SQL, sempre com `?`. Assim cada regra fica em um único lugar.
2. **Ordem das validações no service:** campos obrigatórios → formato → regra de negócio → duplicidade. O usuário recebe primeiro o erro mais básico, e o banco só é consultado quando os dados já fazem sentido.
3. **Remover membro desativa em vez de apagar.** As demandas guardam quem foi o responsável. Apagar a pessoa quebraria o histórico (e a chave estrangeira), então ela só perde o acesso e sai da lista.
4. **SQLite nativo do Node.** Não precisa compilar nada (`node-gyp`) no Windows e os dados ficam num arquivo que sobrevive ao reinício do servidor.
5. **Front sem `fetch` espalhado.** Toda chamada passa por `src/services/api.js`, que anexa o token e traduz falhas de conexão numa mensagem clara. Os hooks `useDados` e `useAviso` separam a busca de dados e os avisos da tela, deixando os componentes só com a interface.
6. **Dados da equipe só para o gerente.** A lista de pessoas é usada por todos para escolher o responsável de uma demanda, mas quem não é gerente recebe apenas `id`, `nome` e `perfil`. E-mails e permissões dos colegas não saem da API para quem não precisa deles.
