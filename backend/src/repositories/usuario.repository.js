import db from "../banco/conexao.js";

const CAMPOS_PUBLICOS =
  "id, nome, email, perfil, ativo, podeCriar, podeEditar, podeExcluir, podeVerTodas, criadoEm";

export const usuarioRepository = {
  buscarPorEmail(email) {
    return db.prepare("SELECT * FROM usuarios WHERE email = ?").get(email);
  },

  buscarPorId(id) {
    return db
      .prepare(`SELECT ${CAMPOS_PUBLICOS} FROM usuarios WHERE id = ?`)
      .get(id);
  },

  listarTodos() {
    return db
      .prepare(`SELECT ${CAMPOS_PUBLICOS} FROM usuarios ORDER BY id ASC`)
      .all();
  },

  contarAtivos() {
    return db
      .prepare("SELECT COUNT(*) AS total FROM usuarios WHERE ativo = 1")
      .get().total;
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

  atualizarPermissoes(
    id,
    { podeCriar, podeEditar, podeExcluir, podeVerTodas, ativo },
  ) {
    db.prepare(
      `UPDATE usuarios
       SET podeCriar = ?, podeEditar = ?, podeExcluir = ?, podeVerTodas = ?, ativo = ?
       WHERE id = ?`,
    ).run(podeCriar, podeEditar, podeExcluir, podeVerTodas, ativo, id);
    return this.buscarPorId(id);
  },
};
