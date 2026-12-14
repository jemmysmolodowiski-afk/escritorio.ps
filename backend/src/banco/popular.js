import crypto from "node:crypto";
import db from "./conexao.js";

function gerarHashSenha(senha) {
  return crypto.createHash("sha256").update(senha).digest("hex");
}

function dataRelativa(diasOffset) {
  const data = new Date();
  data.setDate(data.getDate() + diasOffset);
  return data.toISOString().slice(0, 10);
}

const agora = new Date().toISOString();

const usuariosIniciais = [
  {
    nome: "Paulo Setúbal (Gerente)",
    email: "paulo@escritoriops.com.br",
    senhaHash: gerarHashSenha("123456"),
    perfil: "GERENTE",
    podeCriar: 1,
    podeEditar: 1,
    podeExcluir: 1,
    podeVerTodas: 1,
  },
  {
    nome: "Ana Clara",
    email: "ana@escritoriops.com.br",
    senhaHash: gerarHashSenha("123456"),
    perfil: "FUNCIONARIA",
    podeCriar: 1,
    podeEditar: 1,
    podeExcluir: 0,
    podeVerTodas: 1,
  },
  {
    nome: "Beatriz Souza",
    email: "beatriz@escritoriops.com.br",
    senhaHash: gerarHashSenha("123456"),
    perfil: "FUNCIONARIA",
    podeCriar: 1,
    podeEditar: 0,
    podeExcluir: 0,
    podeVerTodas: 0,
  },
  {
    nome: "Camila Lima",
    email: "camila@escritoriops.com.br",
    senhaHash: gerarHashSenha("123456"),
    perfil: "FUNCIONARIA",
    podeCriar: 0,
    podeEditar: 0,
    podeExcluir: 0,
    podeVerTodas: 0,
  },
];

const inserirUsuario = db.prepare(`
  INSERT OR IGNORE INTO usuarios
  (nome, email, senhaHash, perfil, ativo, podeCriar, podeEditar, podeExcluir, podeVerTodas, criadoEm)
  VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, ?)
`);

for (const u of usuariosIniciais) {
  inserirUsuario.run(
    u.nome,
    u.email,
    u.senhaHash,
    u.perfil,
    u.podeCriar,
    u.podeEditar,
    u.podeExcluir,
    u.podeVerTodas,
    agora,
  );
}

const totalDemandas = db
  .prepare("SELECT COUNT(*) AS total FROM demandas")
  .get().total;

if (totalDemandas === 0) {
  const paulo = db
    .prepare("SELECT id FROM usuarios WHERE email = ?")
    .get("paulo@escritoriops.com.br");
  const ana = db
    .prepare("SELECT id FROM usuarios WHERE email = ?")
    .get("ana@escritoriops.com.br");
  const beatriz = db
    .prepare("SELECT id FROM usuarios WHERE email = ?")
    .get("beatriz@escritoriops.com.br");
  const camila = db
    .prepare("SELECT id FROM usuarios WHERE email = ?")
    .get("camila@escritoriops.com.br");

  const inserirDemanda = db.prepare(`
    INSERT INTO demandas
    (titulo, descricao, clienteNome, prazo, responsavelId, criadoPorId, concluida, concluidaEm, feitaEmAtraso, criadoEm)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  inserirDemanda.run(
    "Protocolar petição inicial de cobrança",
    "Conferir procuração assinada e anexar comprovantes fiscais.",
    "Comércio Alfa Ltda",
    dataRelativa(-2),
    ana.id,
    paulo.id,
    0,
    null,
    0,
    agora,
  );

  inserirDemanda.run(
    "Revisar contrato de prestação de serviços",
    "Ajustar cláusula de multa rescisória conforme solicitado.",
    "Construtora Horizonte",
    dataRelativa(0),
    beatriz.id,
    paulo.id,
    0,
    null,
    0,
    agora,
  );

  inserirDemanda.run(
    "Emitir guias de custas processuais",
    "Enviar guia PDF para o financeiro do cliente.",
    "Transportadora Sul",
    dataRelativa(2),
    camila.id,
    paulo.id,
    0,
    null,
    0,
    agora,
  );

  inserirDemanda.run(
    "Atualizar cadastro de processos no sistema",
    "Lançar movimentações da semana.",
    "Uso Interno",
    dataRelativa(-3),
    ana.id,
    paulo.id,
    1,
    agora,
    1,
    agora,
  );
}

console.log("Banco populado com sucesso (execução idempotente).");
