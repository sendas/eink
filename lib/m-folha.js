"use strict";
const { createHash } = require("node:crypto");
const { lerLivro } = require("./xlsx-ler");

// O ensaio corre os mesmos cálculos e validações da gravação, incluindo grelhas e fecho.
// O SAVEPOINT também desfaz os registos de auditoria produzidos durante o ensaio.
module.exports = ({ rota, db, erro, existe, periodoDe, abertoOuErro, dadosPauta, criarAvaliacao, gravarNotas, gravarNivel, auditar }) => {
  rota("POST", "/api/periodos/:id/livro", (c) => {
    const per = existe(periodoDe(c.p, c.id[0]));
    abertoOuErro(per.id);
    try {
      return lerLivro(Buffer.from(c.b.base64, "base64"), c.b.folha ?? 0);
    } catch (e) {
      throw erro(400, e.publico ? e.message : "Não foi possível ler a folha. Usa um livro .xlsx mais pequeno e sem proteção.");
    }
  });

  rota("POST", "/api/periodos/:id/folha", (c) => {
    const per = existe(periodoDe(c.p, c.id[0]));
    abertoOuErro(per.id);
    const { colunas, simular, confirmar } = c.b;
    if (!Array.isArray(colunas) || !colunas.length || colunas.length > 100) throw erro(400, "Escolhe entre 1 e 100 colunas.");
    db.exec("SAVEPOINT folha");
    try {
      const d = dadosPauta(per);
      const revisao = createHash("sha256").update(JSON.stringify([d, c.p.comp_escala, colunas])).digest("hex");
      if (confirmar !== undefined && confirmar !== revisao) throw erro(409, "A pauta mudou. Revê os resultados antes de confirmar.");
      const alunos = new Set(d.alunos.map((a) => a.id));
      const usadas = new Set(), novas = new Map();
      for (const col of colunas) {
        if (!Array.isArray(col?.linhas) || !col.linhas.length || col.linhas.length > 200) throw erro(400, "Cada coluna deve ter de 1 a 200 notas.");
        const vistos = new Set();
        for (const l of col.linhas) {
          if (!alunos.has(l?.aluno) || vistos.has(l.aluno) || !["string", "number"].includes(typeof l.nota)) throw erro(400, "Aluno inválido, repetido ou sem nota.");
          vistos.add(l.aluno);
        }
        let id = col.id;
        if (col.nova) {
          if (!simular && !confirmar) throw erro(400, "Revê o livro antes de importar.");
          const { criterio, titulo, maximo, percentagem } = col.nova;
          if (!d.criterios.some((k) => k.id === criterio && k.tipo === "testes") ||
              !Number.isFinite(percentagem) || percentagem <= 0 || percentagem > 100) throw erro(400, "Confirma o critério e a percentagem de cada nova avaliação.");
          if (typeof titulo !== "string" || !titulo.trim() || titulo.length > 80 || !(maximo > 0 && maximo <= 1000)) throw erro(400, "Confirma o título e o máximo da nova avaliação.");
          if (!novas.has(criterio)) novas.set(criterio, []);
          id = criarAvaliacao({ ...c, b: { criterio, titulo, maximo, peso: percentagem } }).id;
          novas.get(criterio).push(percentagem);
        } else if (!col.nivel && !d.avaliacoes.some((a) => a.id === id)) throw erro(400, "Avaliação fora deste período.");
        const chave = (col.nivel ? "n" : "a") + id;
        if (usadas.has(chave)) throw erro(400, "Há duas colunas para a mesma avaliação.");
        usadas.add(chave);
        if (col.nivel) {
          for (const l of col.linhas) gravarNivel({ ...c, b: { criterio: id, aluno: l.aluno, valor: l.nota } });
        } else gravarNotas({ ...c, id: [id], b: { linhas: col.linhas } });
      }
      // A parte restante mantém a proporção entre as avaliações anteriores.
      for (const [k, pesos] of novas) {
        const antigas = d.avaliacoes.filter((a) => a.criterio_id === k);
        const total = antigas.reduce((s, a) => s + a.peso, 0);
        const resto = Math.round((100 - pesos.reduce((s, p) => s + p, 0)) * 100) / 100;
        if (total ? resto <= 0 : resto !== 0) throw erro(400, total ? "Deixa uma percentagem para as avaliações existentes." : "As novas avaliações de cada critério sem notas anteriores devem somar 100 %.");
        for (const a of antigas) {
          const peso = total ? a.peso * resto / total : 0;
          db.prepare("UPDATE avaliacoes SET peso = ? WHERE id = ?").run(peso, a.id);
          if (a.peso) auditar(c, per.id, "", "Percentagem alterada", a.titulo, (100 * a.peso / total).toFixed(2) + " %", peso.toFixed(2) + " %");
        }
      }
      const pauta = dadosPauta(per);
      if (simular) db.exec("ROLLBACK TO folha");
      db.exec("RELEASE folha");
      return simular ? { revisao, pauta, antes: d } : { revisao, pauta };
    } catch (e) {
      db.exec("ROLLBACK TO folha; RELEASE folha");
      throw e;
    }
  });
};
