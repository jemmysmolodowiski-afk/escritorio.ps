import db from "../banco/conexao.js";

export const usuarioRepository = {
  // Única consulta que devolve senhaHash: usada só no login e na checagem de e-mail.
  buscarPorEmail(email) {
    return db.prepare("SELECT * FROM usuarios WHERE email = ?").get(email);
  },

  buscarPorId(id) {
    return db
      .prepare(
        `SELECT id, nome, email, perfil, ativo, podeCriar, podeEditar, podeExcluir, podeVerTodas, criadoEm
         FROM usuarios WHERE id = ?`,
      )
      .get(id);
  },

  listar() {
    return db
      .prepare(
        `SELECT id, nome, email, perfil, ativo, podeCriar, podeEditar, podeExcluir, podeVerTodas, criadoEm
         FROM usuarios WHERE ativo = 1
         ORDER BY perfil = 'GERENTE' DESC, id ASC`,
      )
      .all();
  },

  reativar(id, { nome, senhaHash, podeCriar, podeEditar, podeExcluir, podeVerTodas }) {
    db.prepare(
      `UPDATE usuarios
       SET nome = ?, senhaHash = ?, ativo = 1, podeCriar = ?, podeEditar = ?, podeExcluir = ?, podeVerTodas = ?
       WHERE id = ?`,
    ).run(nome, senhaHash, podeCriar, podeEditar, podeExcluir, podeVerTodas, id);
    return this.buscarPorId(id);
  },

  remover(id) {
    return db.prepare("UPDATE usuarios SET ativo = 0 WHERE id = ?").run(id);
  },

  contarAtivos() {
    return db.prepare("SELECT COUNT(*) AS total FROM usuarios WHERE ativo = 1").get().total;
  },

  criar({
    nome,
    email,
    senhaHash,
    perfil,
    podeCriar,
    podeEditar,
    podeExcluir,
    podeVerTodas,
    criadoEm,
  }) {
    const res = db
      .prepare(
        `INSERT INTO usuarios
        (nome, email, senhaHash, perfil, ativo, podeCriar, podeEditar, podeExcluir, podeVerTodas, criadoEm)
        VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, ?)`,
      )
      .run(
        nome,
        email,
        senhaHash,
        perfil,
        podeCriar,
        podeEditar,
        podeExcluir,
        podeVerTodas,
        criadoEm,
      );
    return this.buscarPorId(Number(res.lastInsertRowid));
  },

  atualizar(id, { nome, email }) {
    db.prepare("UPDATE usuarios SET nome = ?, email = ? WHERE id = ?").run(nome, email, id);
    return this.buscarPorId(id);
  },

  atualizarPermissoes(id, { podeCriar, podeEditar, podeExcluir, podeVerTodas, ativo }) {
    db.prepare(
      `UPDATE usuarios
       SET podeCriar = ?, podeEditar = ?, podeExcluir = ?, podeVerTodas = ?, ativo = ?
       WHERE id = ?`,
    ).run(podeCriar, podeEditar, podeExcluir, podeVerTodas, ativo, id);
    return this.buscarPorId(id);
  },
};
