"use strict";
// O livro nunca é executado. Só se usam os valores de células guardados no .xlsx.
(() => {
  const { $, $$, esc, api } = EINK;
  const norm = (v) => String(v ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase().replace(/\s+/g, " ");
  const fmt = (v) => v == null ? "—" : v.toLocaleString("pt-PT", { maximumFractionDigits: 3 });
  const op = (v, s) => `<option value="${v}">${esc(s)}</option>`;
  const pesos = (d, a) => {
    const soma = d.avaliacoes.filter((v) => v.criterio_id === a.criterio_id).reduce((s, v) => s + v.peso, 0);
    return fmt(soma ? a.peso * 100 / soma : 0) + " %";
  };
  EINK.livro = (d, recarregar, ficheiro) => {
    const dlg = EINK.janelaPauta("Importar Excel · " + d.periodo.turma_nome + " · " + d.periodo.nome,
      `<div id="liv-config"><label>Livro .xlsx até 700 KB <input type="file" id="liv-f" accept=".xlsx"></label>
      <p class="pequeno">Usa uma linha de cabeçalho com nomes ou números de aluno e uma coluna por avaliação. Guarda o Excel após recalcular. As fórmulas não são executadas.</p>
      <div id="liv-op" hidden><div class="linha"><label>Folha <select id="liv-s"></select></label>
      <label>Linha do cabeçalho <input type="number" min="1" id="liv-h" value="1"></label></div>
      <div id="liv-campos"></div><button id="liv-ver">Comparar resultados</button></div></div>
      <div id="liv-prev" hidden></div><p role="alert" id="liv-erro"></p>`);
    const q = (s) => $(s, dlg);
    const url = "/api/periodos/" + d.periodo.id;
    let base64, linhas, cab, leitura = 0;
    const avals = d.avaliacoes.filter((a) => !a.n_itens && !a.trazida);
    const criterios = d.criterios.filter((k) => k.tipo === "testes");
    const erro = (msg) => { q("#liv-erro").textContent = msg; q("#liv-erro").scrollIntoView({ block: "nearest" }); };
    async function ler(f, folha = 0) {
      const vez = ++leitura;
      q("#liv-op").hidden = true; erro("A ler…");
      try {
        if (f) {
          if (f.size > 700000 || !/\.xlsx$/i.test(f.name)) return erro("Escolhe um .xlsx até 700 KB.");
          const bytes = new Uint8Array(await f.arrayBuffer());
          let bin = "";
          for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
          if (vez !== leitura) return;
          base64 = btoa(bin);
        }
        const livro = await api("POST", url + "/livro", { base64, folha });
        if (vez !== leitura) return;
        linhas = livro.linhas;
        q("#liv-s").innerHTML = livro.folhas.map((v, i) => op(i, v)).join("");
        q("#liv-s").value = folha;
        q("#liv-h").max = linhas.length;
        q("#liv-h").value = Math.max(1, linhas.findIndex((l) => l.some((x) => /^(nome|aluno|numero|n[.º° ]+)$/.test(norm(x)))) + 1);
        q("#liv-op").hidden = false; configurar();
      } catch (e) { erro(e.message); }
    }
    function configurar() {
      erro(""); cab = +q("#liv-h").value - 1;
      const tit = linhas[cab] || [];
      q("#liv-ver").disabled = !tit.some(Boolean);
      if (q("#liv-ver").disabled) { q("#liv-campos").textContent = "Escolhe uma linha com títulos."; return; }
      const colunas = tit.map((s, i) => s ? op(i, s) : "").join("");
      const destino = avals.map((a) => op(a.id, a.titulo + " · " + d.criterios.find((c) => c.id === a.criterio_id)?.nome + " · máx. " + a.maximo + " · " + pesos(d, a))).join("");
      q("#liv-campos").innerHTML = `<p class="linha"><label>Número <select id="liv-num"><option value="-1">Sem número</option>${colunas}</select></label>
        <label>Nome <select id="liv-nome"><option value="-1">Sem nome</option>${colunas}</select></label>
        <label>Final do Excel <select id="liv-final"><option value="-1">Sem comparação</option>${colunas}</select></label>
        <label>Escala do final <select id="liv-esc"><option value="100">0 a 100</option><option value="20">0 a 20</option><option value="1">Fração de 1</option></select></label></p>
        <h3>Avaliações</h3><p>As colunas começam em «Ignorar» se o título não coincidir. Para novas avaliações indica o máximo e a percentagem dentro do critério. O peso restante distribui-se pelas anteriores.</p>
        ${tit.map((s, i) => s ? `<div class="linha liv-col" data-i="${i}"><strong>${esc(s)}</strong><select aria-label="Destino de ${esc(s)}" class="liv-dest"><option value="">Ignorar</option>${destino}${op("nova", "+ Nova avaliação")}</select>
          <select class="liv-escala" aria-label="Escala de origem de ${esc(s)}"><option value="">Pontos do teste</option><option value="1">Percentagem do Excel (0 a 1)</option><option value="100">0 a 100</option><option value="20">0 a 20</option></select>
          <div class="linha liv-nova" hidden><select aria-label="Critério">${criterios.map((k) => op(k.id, k.nome)).join("")}</select>
          <label>Máximo <input type="number" min="0.01" max="1000" step="any" value="${d.escala === "valores" ? 20 : 100}"></label>
          <label>% <input type="number" min="0.01" max="100" step="0.01"></label></div></div>` : "").join("")}
        <p>Se o Excel mostra 85 % mas guarda 0,85, escolhe «Percentagem do Excel». As células vazias mantêm as notas anteriores. O comportamento e as grelhas por questão mantêm-se na pauta.</p>`;
      q("#liv-num").value = tit.findIndex((s) => /^(n[. º°o]*|numero)$/.test(norm(s)));
      q("#liv-nome").value = tit.findIndex((s) => /^(nome|aluno|nome do aluno)$/.test(norm(s)));
      q("#liv-final").value = tit.findIndex((s) => /^(final|media|media final|final %)$/.test(norm(s)));
      function sincronizar() {
        for (const div of $$(".liv-col", dlg)) div.hidden = ["#liv-num", "#liv-nome", "#liv-final"].some((k) => q(k).value === div.dataset.i);
      }
      for (const k of ["#liv-num", "#liv-nome", "#liv-final"]) q(k).onchange = sincronizar;
      sincronizar();
      for (const div of $$(".liv-col", dlg)) {
        const s = $(".liv-dest", div), comp = avals.filter((a) => norm(a.titulo) === norm(tit[div.dataset.i]));
        if (comp.length === 1) s.value = comp[0].id;
        s.onchange = () => {
          $(".liv-nova", div).hidden = s.value !== "nova";
          $(".liv-escala", div).hidden = !s.value;
        };
        s.onchange();
      }
    }
    async function comparar() {
      const [num, nome, final] = ["#liv-num", "#liv-nome", "#liv-final"].map((k) => +q(k).value);
      const chaves = [num, nome, final].filter((i) => i >= 0);
      if (num < 0 && nome < 0 || new Set(chaves).size !== chaves.length) return erro("Escolhe colunas distintas e pelo menos o nome ou o número.");
      const mapa = new Map(), ignoradas = [];
      const colunas = $$(".liv-col", dlg).filter((div) => !div.hidden && $(".liv-dest", div).value).map((div) => {
        const i = +div.dataset.i, v = $(".liv-dest", div).value;
        const col = { i, escala: $(".liv-escala", div).value, linhas: [] };
        if (v === "nova") {
          const [maximo, pc] = $$("input", div);
          col.nova = { titulo: linhas[cab][i], maximo: +maximo.value, criterio: +$(".liv-nova select", div).value, percentagem: +pc.value };
        } else col.id = +v;
        return col;
      });
      if (!colunas.length) return erro("Escolhe pelo menos uma avaliação.");
      for (let r = cab + 1; r < linhas.length; r++) {
        const l = linhas[r];
        if (!l.some(Boolean)) continue;
        const candidatos = d.alunos.filter((a) =>
          (num < 0 || (/^\d+$/.test(l[num]) && a.numero === +l[num])) &&
          (nome < 0 || (norm(l[nome]) && norm(a.nome) === norm(l[nome]))));
        if (candidatos.length !== 1) { ignoradas.push(r + 1); continue; }
        const aluno = candidatos[0].id;
        if (mapa.has(aluno)) return erro("Aluno repetido na linha " + (r + 1) + ". Corrige o livro.");
        mapa.set(aluno, l);
        for (const col of colunas) {
          const v = l[col.i];
          if (v) col.linhas.push({ aluno, nota: col.escala ? v + "/" + col.escala : v });
        }
      }
      if (!mapa.size) return erro("Nenhuma correspondência inequívoca. Verifica as colunas de número e nome.");
      if (colunas.some((c) => !c.linhas.length)) return erro("Há colunas sem notas válidas para os alunos identificados. Escolhe Ignorar.");
      const escala = +q("#liv-esc").value;
      const { revisao, pauta, antes } = await api("POST", url + "/folha", { colunas, simular: true });
      if (JSON.stringify(antes) !== JSON.stringify(d)) return erro("A turma ou a pauta mudou. Volta a abrir a pauta e repete a leitura.");
      const novas = pauta.avaliacoes.filter((a) => !d.avaliacoes.some((v) => v.id === a.id));
      const ids = colunas.map((c) => c.id || novas.shift().id);
      let substituidas = 0;
      const corpo = pauta.alunos.map((al) => {
        const original = d.alunos.find((a) => a.id === al.id), l = mapa.get(al.id);
        const excel = l?.[final] ? Number(l[final].replace(",", ".")) * 100 / escala : NaN;
        const valido = Number.isFinite(excel) && excel >= 0 && excel <= 100;
        const cel = ids.map((id) => {
          const k = id + ":" + al.id, antes = d.notas[k], depois = pauta.notas[k];
          if (antes !== depois && antes != null) substituidas++;
          return `<td>${antes === depois ? fmt(antes) : `${fmt(antes)} → <b>${fmt(depois)}</b>`}</td>`;
        }).join("");
        return `<tr><th>${al.numero ?? ""} ${esc(al.nome)}${l ? "" : " (sem linha)"}</th>${cel}<td>${fmt(original?.final)} → ${fmt(al.final)}</td>
          <td>${valido ? fmt(excel) : l?.[final] ? "Verificar" : "—"}</td><td>${valido && al.final != null ? fmt(al.final - excel) : "—"}</td></tr>`;
      }).join("");
      q("#liv-prev").innerHTML = `<h3>${mapa.size} alunos identificados · ${substituidas} notas substituídas</h3>
        <p>${ignoradas.length ? "Linhas ignoradas por falta de correspondência única ou conflito de dados — " + ignoradas.join(", ") : "Todas as linhas com dados foram identificadas."}</p>
        <p>Percentagens após importação · ${pauta.avaliacoes.map((a) => esc(a.titulo) + " " + pesos(pauta, a)).join(" · ")}</p>
        <div class="pq-revisao"><table><thead><tr><th>Aluno</th>${ids.map((id) => "<th>" + esc(pauta.avaliacoes.find((a) => a.id === id).titulo) + "</th>").join("")}
        <th>Final (%)</th><th>Excel (%)</th><th>Diferença (p.p.)</th></tr></thead><tbody>${corpo}</tbody></table></div>
        <p>Confirma a escala, os alunos e os pesos antes de gravar. A diferença é o resultado da pauta menos o do Excel.</p>
        <button class="sec" id="liv-voltar">Voltar</button> <button id="liv-ok">Confirmar importação</button>`;
      q("#liv-config").hidden = true; q("#liv-prev").hidden = false; dlg.scrollTop = 0;
      q("#liv-voltar").onclick = () => { q("#liv-config").hidden = false; q("#liv-prev").hidden = true; erro(""); };
      q("#liv-ok").onclick = async () => {
        q("#liv-ok").disabled = q("#liv-voltar").disabled = true;
        try {
          await api("POST", url + "/folha", { colunas, confirmar: revisao });
          dlg.close(); EINK.aviso("Importação concluída."); await recarregar();
        } catch (e) { erro(e.message); q("#liv-voltar").disabled = false; }
      };
    }
    q("#liv-ver").onclick = async () => {
      erro(""); q("#liv-ver").disabled = true;
      try { await comparar(); } catch (e) { erro(e.message); } finally { q("#liv-ver").disabled = false; }
    };
    q("#liv-f").onchange = (e) => { if (e.target.files[0]) ler(e.target.files[0]); };
    q("#liv-s").onchange = (e) => ler(null, +e.target.value);
    q("#liv-h").onchange = configurar;
    if (ficheiro) ler(ficheiro);
  };
})();
