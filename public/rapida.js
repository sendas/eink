"use strict";
(() => {
  const { api, $, $$, esc, mostrar } = EINK;
  const n = (v) => v == null ? "—" : v.toLocaleString("pt-PT", { maximumFractionDigits: 3 });

  EINK.modo = () => {
    const simples = EINK.eu.modo === "simples";
    $$("[data-modo]").forEach((bt) => {
      bt.textContent = simples ? "⚙ Modo completo" : "Modo simples";
      bt.onclick = async () => {
        await EINK.esperarNotas?.();
        await api("PUT", "/api/eu/modo", { modo: simples ? "completo" : "simples" });
        location.reload();
      };
    });
  };
  EINK.janelaPauta = (titulo, html) => {
    const dlg = document.createElement("dialog");
    dlg.className = "pq-dlg";
    dlg.innerHTML = `<h2>${esc(titulo)}</h2>${html}<p class="linha"><button class="sec" data-fechar>Fechar</button></p>`;
    $("#vista").append(dlg);
    $("[data-fechar]", dlg).onclick = () => dlg.close();
    dlg.addEventListener("close", () => dlg.remove(), { once: true });
    dlg.showModal();
    return dlg;
  };
  const explicar = (d, al) => {
    const usados = d.criterios.filter((k) => al.criterios[k.id] != null && k.peso);
    const total = usados.reduce((s, k) => s + k.peso, 0);
    const detalhe = d.criterios.map((k) => {
      const lista = d.avaliacoes.filter((a) => a.criterio_id === k.id);
      const soma = lista.reduce((s, a) => s + (al.pcts[a.id] == null ? 0 : a.peso), 0);
      return `<h3>${esc(k.nome)} · ${k.peso} %</h3>${lista.map((a) =>
        `<p>${esc(a.titulo)} · ${al.pcts[a.id] == null ? "Sem nota" :
          `${n(d.notas[a.id + ":" + al.id])} / ${a.maximo} = ${n(al.pcts[a.id])} % · peso efetivo ${n(soma ? a.peso * 100 / soma : 0)} %`}</p>`).join("")}
        <b>${k.tipo === "nivel" && al.niveis[k.id] ? "Nível " + al.niveis[k.id] + " · " : ""}${n(al.criterios[k.id])} %</b>`;
    }).join("");
    const conta = usados.map((k) => n(al.criterios[k.id]) + " × " + k.peso).join(" + ");
    EINK.janelaPauta("Cálculo · " + al.nome, `${detalhe}<hr><p>${total ?
      `(${conta}) ÷ ${n(total)} ≈ <strong>${n(al.final)} %</strong> · ${d.escala === "valores" ? al.valores + " valores" : "Nível " + al.nivel}` : "Ainda sem notas."}</p>
      <p class="pequeno">Os valores apresentados estão arredondados. As notas em falta ficam fora da média. O peso distribui-se proporcionalmente pelas notas disponíveis.</p>`);
  };
  function rever(lista) {
    return new Promise((resolve) => {
      const substitui = lista.filter((x) => x.el.value !== "").length;
      const dlg = EINK.janelaPauta("Rever colagem", `<p>Confirma a ordem dos alunos. ${substitui} substituições. As células vazias mantêm as notas anteriores.</p>
        <div class="pq-revisao">${lista.map(({ el, valor }) => `<p>${esc(el.getAttribute("aria-label"))} · ${esc(el.value || "—")} → <b>${esc(valor)}</b></p>`).join("")}</div>
        <button id="pq-aplicar">Aplicar ${lista.length} alterações</button>`);
      $("#pq-aplicar", dlg).onclick = () => dlg.close("sim");
      dlg.onclose = () => resolve(dlg.returnValue === "sim");
    });
  }

  EINK.rapida = (d, recarregar, pintar, valor) => {
    const id = d.periodo.id, barra = $("#pq-barra"), tabela = $(".pq > .tabela-rolagem table");
    EINK.modo();
    $("#pq-ajuda").onclick = () => EINK.janelaPauta("Atalhos da pauta", `<p>Enter ↓ · Shift+Enter ↑ · Tab → · Shift+Tab ←</p>
      <p>Ctrl+C copia. Ctrl+V permite rever antes de colar. Delete limpa a seleção. Ctrl+Z desfaz e Ctrl+Y refaz nesta folha até sair.</p>
      <p>Clica numa letra para selecionar uma coluna. Arrasta a margem direita da letra para ajustar a largura. O botão direito permite ocultar a coluna.</p>
      <p>Arrasta o canto verde de uma célula para baixo ou usa Ctrl+D para repetir a primeira nota da seleção.</p>
      <p>As notas são guardadas quando sais da célula. Para corrigir por questão ou mudar percentagens, usa o modo completo.</p>`);
    function calculos() {
      for (const td of $$("td[data-c]", tabela)) {
        if (td.dataset.c === "mencao") continue;
        const al = d.alunos.find((a) => a.id === +td.parentElement.dataset.aluno);
        td.tabIndex = 0; td.setAttribute("role", "button");
        td.title = "Ver cálculo de " + al.nome;
        td.onclick = () => explicar(d, al);
        td.onkeydown = (ev) => { if (["Enter", " "].includes(ev.key)) { ev.preventDefault(); td.click(); } };
      }
    }
    calculos();
    if (d.periodo.fechado) return;
    let falhou = false;
    const estado = (pendentes) => {
      if (!barra.isConnected) return;
      $("#pq-estado").textContent = pendentes ? "A guardar…" : falhou ? "Alteração recusada" : "✓ Guardado";
      $("#pq-livro").disabled = !!pendentes;
    };
    const campos = $$("input.nota:not(:disabled)", tabela).filter((el) => !d.avaliacoes.some((a) => a.id === +el.dataset.aval && (a.trazida || !a.peso)));
    function contar() {
      const faltam = campos.filter((el) => !el.value);
      for (const el of campos) {
        el.closest("td").classList.toggle("pq-vazio", !el.value);
        el.placeholder = "Em falta";
      }
      $("#pq-conta").textContent = `${campos.length - faltam.length} de ${campos.length} editáveis`;
      $("#pq-falta").textContent = faltam.length ? `Próxima em falta (${faltam.length}) ↓` : "Sem notas editáveis em falta";
      $("#pq-falta").disabled = !faltam.length;
    }
    contar();
    const folha = EINK.folha(tabela, { individual: true, rever, estado, falhou: () => { falhou = true; contar(); },
      aplicar: async (lista) => {
        const colunas = new Map();
        for (const { el, valor } of lista) {
          const nivel = !!el.dataset.nivel, id = +(el.dataset.nivel || el.dataset.aval);
          const chave = (nivel ? "n" : "a") + id;
          if (!colunas.has(chave)) colunas.set(chave, { id, nivel, linhas: [] });
          colunas.get(chave).linhas.push({ aluno: +el.dataset.aluno, nota: valor });
        }
        const res = await api("POST", `/api/periodos/${id}/folha`, { colunas: [...colunas.values()] });
        if (!barra.isConnected) return;
        d = res.pauta; falhou = false;
        for (const x of lista) if (x.antes === undefined || x.el.value === x.valor) valor(x.el, x.valor);
        pintar(d); calculos(); contar();
      }
    });
    EINK.esperarNotas = folha?.pronto;
    if ($("#cartoes-final").hidden === false && $(".folha-barra")) $(".folha-barra").hidden = true;
    $("#pq-falta").onclick = () => {
      if (!$("#cartoes-final").hidden) $('[data-vista="tabela"]').click();
      const i = campos.indexOf($("td.fo-ativa input", tabela));
      const proximo = campos.slice(i + 1).concat(campos.slice(0, i + 1)).find((el) => !el.value);
      if (proximo) folha.ir(proximo);
    };
    $("#pq-novo").onclick = () => {
      const form = $(".nova-aval");
      form.open = true; form.scrollIntoView({ block: "center" }); $("#f-aval [name=titulo]").focus();
    };
    $("#pq-livro").onclick = () => EINK.livro(d, recarregar);
    const alvo = $(".pq");
    alvo.ondragover = (e) => { if (e.dataTransfer.types.includes("Files")) e.preventDefault(); };
    alvo.ondrop = async (e) => {
      const f = e.dataTransfer.files[0]; if (!f) return;
      e.preventDefault(); await folha?.pronto(); EINK.livro(d, recarregar, f);
    };
  };

  EINK.rotas.push([/^\/relatorios$/, async () => {
    const turmas = await api("GET", "/api/atalhos");
    mostrar(`<h1>Relatórios</h1>${turmas.length ? `<label>Turma <select id="rel-turma">${turmas.map((t, i) => `<option value="${i}">${esc(t.nome)} · ${esc(t.ano_letivo)}</option>`).join("")}</select></label>
      <div id="pq-rel"></div>` : '<a href="#/turmas">Criar turma</a>'}`);
    const sel = $("#rel-turma"); if (!sel) return;
    sel.onchange = async () => {
      const i = sel.value, alvo = $("#pq-rel"); alvo.textContent = "A calcular…";
      const ps = await Promise.all(turmas[i].periodos.map((p) => api("GET", `/api/periodos/${p.id}/pauta`)));
      if (i !== sel.value) return;
      alvo.innerHTML = `<h2>Evolução da turma</h2><p>Média em percentagem dos alunos com nota, incluindo resultados provisórios.</p>${ps.map((p) => {
        const a = p.alunos.filter((x) => x.final != null), m = a.length ? a.reduce((s, x) => s + x.final, 0) / a.length : null;
        const url = "/api/periodos/" + p.periodo.id + "/pauta.";
        return `<div class="linha painel"><a href="#/pauta/${p.periodo.id}">${esc(p.periodo.nome)}</a>
          <meter max="100" value="${m ?? 0}"></meter><b>${n(m)} %</b> · ${a.length} de ${p.alunos.length} alunos
          <a href="${url}xlsx">Excel</a> <a href="${url}csv">CSV</a></div>`;
      }).join("")}<div class="tabela-rolagem"><table><thead><tr><th>Aluno</th>${ps.map((p) => `<th>${esc(p.periodo.nome)}</th>`).join("")}</tr></thead>
      <tbody>${(ps[0]?.alunos || []).map((a) => `<tr><th>${esc(a.nome)}</th>${ps.map((p) => {
        const x = p.alunos.find((y) => y.id === a.id);
        return `<td>${x?.final == null ? "—" : n(x.final) + " %" + (x.parcial || x.em_falta ? " *" : "")}</td>`;
      }).join("")}</tr>`).join("")}</tbody></table></div><p>* Resultado provisório</p>`;
    };
    await sel.onchange();
  }]);
})();
