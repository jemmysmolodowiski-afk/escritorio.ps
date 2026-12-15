import db from "../banco/conexao.js";

export const demandaRepository = {
  buscarPorId(id) {
    return db
      .prepare(
        `SELECT d.*, u.nome AS responsavelNome, c.nome AS criadoPorNome
         FROM demandas d
         JOIN usuarios u ON u.id = d.responsavelId
         JOIN usuarios c ON c.id = d.criadoPorId
         WHERE d.id = ?`,
      )
      .get(id);
  },

  listar() {
    return db
      .prepare(
        `SELECT d.*, u.nome AS responsavelNome, c.nome AS criadoPorNome
         FROM demandas d
         JOIN usuarios u ON u.id = d.responsavelId
         JOIN usuarios c ON c.id = d.criadoPorId
         ORDER BY d.concluida ASC, d.prazo ASC, d.id DESC`,
      )
      .all();
  },

  listarPorResponsavel(responsavelId) {
    return db
      .prepare(
        `SELECT d.*, u.nome AS responsavelNome, c.nome AS criadoPorNome
         FROM demandas d
         JOIN usuarios u ON u.id = d.responsavelId
         JOIN usuarios c ON c.id = d.criadoPorId
         WHERE d.responsavelId = ?
         ORDER BY d.concluida ASC, d.prazo ASC, d.id DESC`,
      )
      .all(responsavelId);
  },

  criar({ titulo, descricao, clienteNome, prazo, responsavelId, criadoPorId, criadoEm }) {
    const resultado = db
      .prepare(
        `INSERT INTO demandas
         (titulo, descricao, clienteNome, prazo, responsavelId, criadoPorId, concluida, concluidaEm, feitaEmAtraso, criadoEm)
         VALUES (?, ?, ?, ?, ?, ?, 0, NULL, 0, ?)`,
      )
      .run(titulo, descricao, clienteNome, prazo, responsavelId, criadoPorId, criadoEm);
    return this.buscarPorId(Number(resultado.lastInsertRowid));
  },

  atualizar(
    id,
    { titulo, descricao, clienteNome, prazo, responsavelId, editadoPorNome, editadoEm },
  ) {
    db.prepare(
      `UPDATE demandas
       SET titulo = ?, descricao = ?, clienteNome = ?, prazo = ?, responsavelId = ?, editadoPorNome = ?, editadoEm = ?
       WHERE id = ?`,
    ).run(titulo, descricao, clienteNome, prazo, responsavelId, editadoPorNome, editadoEm, id);
    return this.buscarPorId(id);
  },

  atualizarConclusao(id, { concluida, concluidaEm, feitaEmAtraso }) {
    db.prepare(
      `UPDATE demandas
       SET concluida = ?, concluidaEm = ?, feitaEmAtraso = ?
       WHERE id = ?`,
    ).run(concluida, concluidaEm, feitaEmAtraso, id);
    return this.buscarPorId(id);
  },

  remover(id) {
    return db.prepare("DELETE FROM demandas WHERE id = ?").run(id);
  },
};
