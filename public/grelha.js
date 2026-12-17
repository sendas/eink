"use strict";
// Grelha de um teste: o docente define as questões (itens) com a sua cotação e lança a pontuação de cada aluno em cada uma.
// A nota do aluno no teste é a soma das pontuações, e o máximo do teste é a soma das cotações.
(() => {
  const { api, aviso, mostrar, esc, $, $$ } = EINK;
  const num = (v) => (v === null || v === undefined ? "" : String(Math.round(v * 100) / 100).replace(".", ","));
  const lerNum = (t) => Number(String(t).replace(",", "."));

  async function grelha(id) {
    let d = await api("GET", `/api/avaliacoes/${id}/grelha`);
    const a = d.avaliacao;

    // Altura do cabeçalho fixo (pode ter duas linhas), para o painel e a tabela ficarem logo por baixo dele.
    const medirTopo = () => { const t = document.querySelector(".topo"); document.documentElement.style.setProperty("--topo-h", (t && t.offsetParent !== null ? t.offsetHeight : 0) + "px"); };
    if (!EINK._medeTopo) { EINK._medeTopo = true; const t = document.querySelector(".topo"); if (t && window.ResizeObserver) new ResizeObserver(medirTopo).observe(t); window.addEventListener("resize", medirTopo); }

    function desenhar() {
      const itens = d.itens, soma = itens.reduce((z, i) => z + i.cotacao, 0), dif = Math.round((100 - soma) * 100) / 100;
      // Cabeçalho com os grupos (Grupo I, II...) quando existem
      const grupos = [];
      for (const i of itens) { const u = grupos[grupos.length - 1]; if (u && u.nome === i.grupo) u.n++; else grupos.push({ nome: i.grupo, n: 1 }); }
      const temGrupos = grupos.some((g) => g.nome);
      const medias = itens.map((i) => { const v = d.alunos.map((al) => al.marcas[i.id]).filter((x) => x !== undefined); return v.length ? (v.reduce((z, x) => z + x, 0) / v.length / i.cotacao) * 100 : null; });
      const corrigidos = d.alunos.filter((al) => al.total !== null).length, todos = d.alunos.length;
      document.body.classList.add("larga");
      const fechado = localStorage.getItem("eink.gLado") === "0";
      mostrar(`<div class="g-lay${fechado ? " sem-lado" : ""}" id="g-lay"><aside class="g-lado" id="g-lado" aria-label="Definições do teste">
        <p class="linha g-voltar"><a href="#/testes">← Testes</a><a href="#/pauta/${a.periodo_id}">Pauta deste período</a></p>
        ${EINK.testes.passos([
          { ico: "teste", tit: "1. Questões e cotações", txt: itens.length ? `${itens.length} ${itens.length === 1 ? "questão" : "questões"}, ${num(a.maximo)} pontos` : "Diz quantas questões tem o teste", feito: !!itens.length },
          { ico: "grelha", tit: "2. Corrigir", txt: itens.length ? `${corrigidos} de ${todos} alunos com pontuação` : "Pontuação de cada aluno em cada questão", feito: !!itens.length && todos > 0 && corrigidos === todos },
          { ico: "pauta", tit: "3. Pauta", txt: "A nota de cada aluno passa sozinha para a pauta", href: "#/pauta/" + a.periodo_id, feito: !!itens.length && todos > 0 && corrigidos === todos }],
          !itens.length ? 1 : corrigidos < todos ? 2 : 3, "ig-3 ig-grelha")}
        ${itens.length ? "" : `<section class="painel g-rapido" id="g-rapido"><h2>Começa por aqui: quantas questões tem o teste?</h2>
          <p class="pequeno">Crio a grelha com as questões numeradas e a mesma cotação em cada uma. Depois mudas os nomes e as cotações à vontade.</p>
          <form class="linha" id="f-rapido"><label>Número de questões<input name="n" type="number" min="1" max="60" value="10" required></label><label>Total do teste (pontos)<input name="total" type="number" min="1" max="1000" step="any" value="100" required></label><button class="grande">Criar a grelha</button></form>
          <p class="pequeno">Também podes escrever as questões uma a uma em «Questões e cotações», ou copiar a grelha de outro teste em «Reutilizar e partilhar».</p></section>`}
        <details class="painel" id="g-questoes"><summary><strong>Questões e cotações</strong> · máximo ${num(a.maximo)} pontos · <span class="pequeno">clica para editar</span></summary>
          <table><thead><tr><th>Grupo (opcional)</th><th>Questão</th><th>Cotação</th><th></th></tr></thead><tbody id="itens">${itens.map((i) => `<tr data-id="${i.id}"><td><input class="i-grupo" value="${esc(i.grupo)}" maxlength="60" placeholder="Grupo I"></td><td><input class="i-nome" value="${esc(i.nome)}" maxlength="80"></td><td><input class="i-cot nota" value="${num(i.cotacao)}" inputmode="decimal"></td><td class="linha"><button class="sec i-sobe" type="button" aria-label="Subir questão">↑</button><button class="sec i-desce" type="button" aria-label="Descer questão">↓</button><button class="perigo i-del" type="button" aria-label="Retirar questão">✕</button></td></tr>`).join("")}</tbody></table>
          <p class="linha"><button class="sec" id="i-add" type="button">+ Questão</button><button class="sec" id="i-varias" type="button">+ Várias de uma vez</button></p>
          <p id="i-total"></p>
          <p><button id="i-gravar" type="button">Guardar grelha</button> <button class="perigo" id="i-limpar" type="button">Remover a grelha</button></p></details>
        ${itens.length ? `<div class="cot-soma" id="cot-soma"><strong>Soma das cotações: ${num(soma)}</strong>${Math.abs(dif) < 0.005 ? '<span class="est ok">100 % ✓</span>' : dif > 0 ? `<span class="est falta">Faltam ${num(dif)} para 100</span>` : `<span class="est passa">Passa 100 em ${num(-dif)}</span>`}
            <button class="sec" id="cot-norm" type="button">Fazer somar 100</button><button class="sec" id="cot-igual" type="button">Dividir por igual</button>
            <span class="pequeno">Escreve a cotação por baixo de cada questão. Ao fazer somar 100, as pontuações já lançadas ajustam-se na mesma proporção.</span></div>` : ""}
        <section class="painel g-reuso" id="g-partilha"><h2 style="margin-top:0">Reutilizar e partilhar</h2>
          <p class="pequeno">Copia só as questões, os grupos, as cotações e a ordem. As pontuações dos alunos não se copiam.</p>
          <div class="g-reuso-grid">
            <div><h3>Copiar de outro teste</h3><label>Teste de origem<select id="i-origem"><option value="">A carregar…</option></select></label><p><button class="sec" id="i-copiar" type="button">Copiar grelha</button></p></div>
            <div><h3>Os meus modelos</h3><label>Modelo<select id="i-modelo"><option value="">A carregar…</option></select></label><p class="linha"><button class="sec" id="i-usar-modelo" type="button">Usar este modelo</button><button class="sec" id="i-guardar-modelo" type="button">Guardar esta grelha como modelo</button></p><p><a href="#/modelos">Gerir modelos</a></p></div>
            <div><h3>Partilhar</h3><p class="pequeno">Com os colegas do teu grupo disciplinar ou com colegas à tua escolha.</p><p class="linha"><button class="sec" id="i-partilhar" type="button">Partilhar esta grelha com o meu grupo</button><button class="sec" id="i-enviar-colegas" type="button">Enviar a colegas</button></p></div>
          </div></section></aside>
        <div class="g-centro"><div class="g-barra"><button class="sec g-bt-lado" id="g-bt-lado" type="button" aria-expanded="${!fechado}" aria-controls="g-lado">${fechado ? "Mostrar o painel" : "Esconder o painel"}</button><h1>Grelha: ${esc(a.titulo)}</h1><span class="g-barra-info">${itens.length ? `${corrigidos} de ${todos} alunos corrigidos` : ""}</span><button class="sec" id="g-cheio" type="button" aria-pressed="${document.body.classList.contains("cheio")}">${document.body.classList.contains("cheio") ? "Sair do ecrã inteiro" : "Ecrã inteiro"}</button></div>
        ${itens.length ? `
          <div class="tabela-rolagem"><table><thead>${temGrupos ? `<tr><th rowspan="2">N.º</th><th rowspan="2">Aluno</th>${grupos.map((g) => `<th colspan="${g.n}" class="crit">${esc(g.nome || "")}</th>`).join("")}<th rowspan="2" class="num">Total</th><th rowspan="2" class="num">%</th></tr><tr>` : `<tr><th>N.º</th><th>Aluno</th>`}${itens.map((i) => `<th class="num th-q">${esc(i.nome)}<br><label class="cot-h">/ <input class="cot-h-in" data-cot="${i.id}" inputmode="decimal" value="${num(i.cotacao)}" aria-label="Cotação da questão ${esc(i.nome)}"></label><span class="pequeno cot-pct">${soma ? num((i.cotacao / soma) * 100) : "0"} % do teste</span></th>`).join("")}${temGrupos ? "" : `<th class="num">Total / ${num(a.maximo)}</th><th class="num">%</th>`}</tr></thead>
          <tbody>${d.alunos.map((al) => `<tr data-aluno="${al.id}"><td class="num">${al.numero ?? ""}</td><th scope="row">${esc(al.nome)}</th>${itens.map((i) => `<td><input class="nota g-nota" inputmode="decimal" data-item="${i.id}" data-aluno="${al.id}" value="${num(al.marcas[i.id])}" aria-label="${esc(al.nome)}, ${esc(i.nome)}"></td>`).join("")}<td class="num" data-t="total">${num(al.total)}</td><td class="num" data-t="pct">${al.total === null ? "" : num((al.total / a.maximo) * 100)}</td></tr>`).join("")}</tbody>
          <tfoot><tr><th></th><th>% de acerto por questão</th>${medias.map((m) => `<td class="num">${m === null ? "" : num(m)}</td>`).join("")}<td></td><td></td></tr></tfoot></table></div>
          <p class="pequeno">Escreve a pontuação de cada aluno em cada questão (por exemplo «1,5» ou «3/4»). Os totais passam para a pauta automaticamente.</p>` : `<p class="pequeno g-vazio">Define as questões do teste no painel da esquerda para poderes lançar a pontuação de cada aluno em cada uma.</p>`}</div></div>`);
      $("#g-bt-lado").onclick = () => { const f = !$("#g-lay").classList.contains("sem-lado"); localStorage.setItem("eink.gLado", f ? "0" : "1"); $("#g-lay").classList.toggle("sem-lado", f); $("#g-bt-lado").textContent = f ? "Mostrar o painel" : "Esconder o painel"; $("#g-bt-lado").setAttribute("aria-expanded", String(!f)); };
      $("#g-cheio").onclick = () => { EINK.ecraInteiro($("#g-cheio")); medirTopo(); };
      medirTopo();

      if ($("#f-rapido")) $("#f-rapido").onsubmit = async (ev) => {
        ev.preventDefault(); const n = Number(ev.target.n.value), tot = lerNum(ev.target.total.value);
        if (!(n >= 1 && n <= 60) || !(tot > 0)) return aviso("Escreve um número de questões de 1 a 60 e um total maior que 0.", true);
        // Cotações iguais com duas casas; a última acerta a soma.
        const cada = Math.floor((tot / n) * 100) / 100, lista = Array.from({ length: n }, (_, k) => ({ nome: `${k + 1}.`, grupo: "", cotacao: k === n - 1 ? Math.round((tot - cada * (n - 1)) * 100) / 100 : cada }));
        try { d = await api("PUT", `/api/avaliacoes/${id}/grelha`, { itens: lista }); } catch (e) {
          if (/serão apagadas/.test(e.message) && confirm("Este teste já tem notas lançadas diretamente. Ao criar a grelha, essas notas são apagadas e passam a vir das pontuações. Continuar?")) d = await api("PUT", `/api/avaliacoes/${id}/grelha`, { itens: lista, substituir: true }); else return;
        }
        a.maximo = d.avaliacao.maximo; aviso("Grelha criada. Escreve a pontuação de cada aluno em cada questão."); desenhar();
      };
      const corpo = $("#itens");
      const lerItens = () => $$("tr", corpo).map((tr) => ({ id: tr.dataset.id ? Number(tr.dataset.id) : undefined, grupo: $(".i-grupo", tr).value, nome: $(".i-nome", tr).value, cotacao: lerNum($(".i-cot", tr).value) }));
      const total = () => { const t = Math.round(lerItens().reduce((z, i) => z + (i.cotacao || 0), 0) * 100) / 100; $("#i-total").innerHTML = `Máximo do teste: <strong>${num(t)}</strong> pontos`; };
      const ligar = () => {
        $$(".i-sobe", corpo).forEach((b) => { b.onclick = () => { const tr = b.closest("tr"), ant = tr.previousElementSibling; if (ant) ant.before(tr); }; });
        $$(".i-desce", corpo).forEach((b) => { b.onclick = () => { const tr = b.closest("tr"), seg = tr.nextElementSibling; if (seg) seg.after(tr); }; });
        $$(".i-del", corpo).forEach((b) => { b.onclick = () => { b.closest("tr").remove(); total(); }; }); $$(".i-cot", corpo).forEach((i) => { i.oninput = total; }); };
      const nova = (nome = "", cotacao = "", grupo = "") => { corpo.insertAdjacentHTML("beforeend", `<tr><td><input class="i-grupo" value="${esc(grupo)}" maxlength="60" placeholder="Grupo I"></td><td><input class="i-nome" value="${esc(nome)}" maxlength="80"></td><td><input class="i-cot nota" value="${cotacao}" inputmode="decimal"></td><td class="linha"><button class="sec i-sobe" type="button" aria-label="Subir questão">↑</button><button class="sec i-desce" type="button" aria-label="Descer questão">↓</button><button class="perigo i-del" type="button" aria-label="Retirar questão">✕</button></td></tr>`); ligar(); total(); };
      $("#i-add").onclick = () => nova(`${$$("tr", corpo).length + 1}.`);
      $("#i-varias").onclick = () => { const n = Number(prompt("Quantas questões?", "5")); const c = prompt("Cotação de cada uma?", "10"); if (n > 0 && n <= 60 && c) for (let k = 0; k < n; k++) nova(`${$$("tr", corpo).length + 1}.`, c); };
      $("#i-gravar").onclick = async () => {
        const itensNovos = lerItens(); if (!itensNovos.length) return aviso("Acrescenta pelo menos uma questão.", true);
        try { d = await api("PUT", `/api/avaliacoes/${id}/grelha`, { itens: itensNovos }); } catch (e) {
          if (/serão apagadas/.test(e.message) && confirm("Este teste já tem notas lançadas diretamente. Ao criar a grelha, essas notas são apagadas e passam a vir das pontuações. Continuar?")) d = await api("PUT", `/api/avaliacoes/${id}/grelha`, { itens: itensNovos, substituir: true }); else return;
        }
        a.maximo = d.avaliacao.maximo; aviso("Grelha guardada."); desenhar();
      };
      Promise.all([api("GET", "/api/grelhas"), api("GET", "/api/partilhas?tipo=grelha")]).then(([l, p]) => {
        $("#i-origem").innerHTML = `<option value="">Escolhe um teste</option><optgroup label="Os meus testes">` + l.filter((x) => x.id !== id).map((x) => `<option value="${x.id}">${esc(x.turma)} · ${esc(x.periodo)} · ${esc(x.titulo)} (${x.n_itens} questões, ${num(x.maximo)} pts)</option>`).join("") + `</optgroup>` + (p.length ? `<optgroup label="Partilhadas pelo meu grupo disciplinar">` + p.map((x) => `<option value="p${x.id}">${esc(x.titulo)} · ${esc(x.autor)} (${x.n} questões, ${num(x.pontos)} pts)</option>`).join("") + `</optgroup>` : "");
      }).catch(() => {});
      $("#i-partilhar").onclick = async () => {
        const titulo = prompt("Título da grelha partilhada (os colegas do teu grupo disciplinar vão vê-la):", a.titulo);
        if (!titulo) return;
        try { await api("POST", "/api/partilhas", { tipo: "grelha", avaliacao: id, titulo }); aviso("Grelha partilhada com o teu grupo disciplinar."); } catch { /* aviso mostrado */ }
      };
      $("#i-copiar").onclick = async () => {
        const v = $("#i-origem").value; if (!v) return aviso("Escolhe o teste de que queres copiar a grelha.", true);
        const origem = v.startsWith("p") ? { partilha: Number(v.slice(1)) } : { de: Number(v) };
        try { d = await api("POST", `/api/avaliacoes/${id}/grelha/copiar`, origem); } catch (e) {
          if (/serão apagadas/.test(e.message) && confirm("Este teste já tem pontuações ou notas. Ao copiar a grelha, são apagadas. Continuar?")) d = await api("POST", `/api/avaliacoes/${id}/grelha/copiar`, { ...origem, substituir: true }); else return;
        }
        a.maximo = d.avaliacao.maximo; aviso("Grelha copiada."); desenhar();
      };
      // Cotação por baixo de cada questão, soma a 100 e modelos
      const guardarCot = async (lista, reescalar) => {
        const foco = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.cot : null;
        try { d = await api("PUT", `/api/avaliacoes/${id}/grelha`, { itens: lista, reescalar }); a.maximo = d.avaliacao.maximo; } catch { desenhar(); return; }
        desenhar(); if (foco) { const e = $(`.cot-h-in[data-cot="${foco}"]`); if (e) e.focus(); }
      };
      const repartir = (valores, alvo) => { // arredonda a 2 casas e põe o resto na última questão, para somar exatamente o alvo
        const r = valores.map((v) => Math.round(v * 100) / 100); const resto = Math.round((alvo - r.slice(0, -1).reduce((z, v) => z + v, 0)) * 100) / 100; r[r.length - 1] = resto; return r;
      };
      $$(".cot-h-in").forEach((inp) => { inp.onchange = () => {
        const v = Number(String(inp.value).replace(",", "."));
        if (!(v > 0)) { aviso("A cotação tem de ser maior que 0.", true); desenhar(); return; }
        guardarCot(d.itens.map((i) => ({ id: i.id, grupo: i.grupo, nome: i.nome, cotacao: String(i.id) === inp.dataset.cot ? v : i.cotacao })), false);
      }; });
      if ($("#cot-norm")) {
        const soma0 = d.itens.reduce((z, i) => z + i.cotacao, 0);
        $("#cot-norm").onclick = () => { const nv = repartir(d.itens.map((i) => (i.cotacao * 100) / soma0), 100); if (nv.some((v) => !(v > 0))) return aviso("Não foi possível repartir: alguma questão ficaria sem cotação.", true); guardarCot(d.itens.map((i, k) => ({ id: i.id, grupo: i.grupo, nome: i.nome, cotacao: nv[k] })), true); };
        $("#cot-igual").onclick = () => { const nv = repartir(d.itens.map(() => 100 / d.itens.length), 100); if (nv.some((v) => !(v > 0))) return aviso("Não foi possível repartir.", true); guardarCot(d.itens.map((i, k) => ({ id: i.id, grupo: i.grupo, nome: i.nome, cotacao: nv[k] })), true); };
      }
      const carregarModelos = () => api("GET", "/api/grelha-modelos").then((l) => {
        $("#i-modelo").innerHTML = '<option value="">Escolhe um modelo</option>' + l.map((m) => `<option value="${m.id}">${esc(m.nome)} (${m.n} questões, ${num(m.soma)} pts${m.de ? ", de " + esc(m.de) : ""})</option>`).join("");
      }).catch(() => {});
      carregarModelos();
      const guardarComoModelo = async () => {
        if (!d.itens.length) { aviso("Define primeiro as questões deste teste.", true); return null; }
        const nome = prompt("Nome do modelo:", a.titulo); if (!nome || !nome.trim()) return null;
        try { const r = await api("POST", "/api/grelha-modelos", { nome, avaliacao: id }); carregarModelos(); return { id: r.id, nome: nome.trim() }; } catch { return null; }
      };
      $("#i-guardar-modelo").onclick = async () => { if (await guardarComoModelo()) aviso("Modelo guardado. Está em «Modelos»."); };
      $("#i-enviar-colegas").onclick = async () => { const m = await guardarComoModelo(); if (m) EINK.dialogoEnviar(m.id, m.nome); };
      $("#i-usar-modelo").onclick = async () => {
        const v = $("#i-modelo").value; if (!v) return aviso("Escolhe o modelo que queres usar.", true);
        try { d = await api("POST", `/api/avaliacoes/${id}/grelha/modelo`, { modelo: Number(v) }); } catch (e) {
          if (/serão apagadas/.test(e.message) && confirm("Este teste já tem pontuações ou notas. Ao aplicar o modelo, são apagadas. Continuar?")) d = await api("POST", `/api/avaliacoes/${id}/grelha/modelo`, { modelo: Number(v), substituir: true }); else return;
        }
        a.maximo = d.avaliacao.maximo; aviso("Modelo aplicado."); desenhar();
      };
      $("#i-limpar").onclick = async () => { if (confirm("Remover a grelha? As notas totais ficam como estão, mas deixas de ver as pontuações por questão.")) { d = await api("PUT", `/api/avaliacoes/${id}/grelha`, { itens: [] }); desenhar(); } };
      $$(".g-nota").forEach((inp) => { inp.onchange = async () => {
        try { d = await api("PUT", `/api/avaliacoes/${id}/grelha/notas`, { linhas: [{ aluno: Number(inp.dataset.aluno), item: Number(inp.dataset.item), nota: inp.value }] }); atualizar(); }
        catch { inp.focus(); }
      }; });
      const tabelaG = $(".tabela-rolagem table");
      if (tabelaG) EINK.folha(tabelaG, { aplicar: async (lista) => {
        const antes = lista.map((x) => x.el.value); lista.forEach((x) => { x.el.value = x.valor; });
        try {
          const linhas = lista.map((x) => ({ aluno: Number(x.el.dataset.aluno), item: Number(x.el.dataset.item), nota: x.valor }));
          for (let i = 0; i < linhas.length; i += 1500) d = await api("PUT", `/api/avaliacoes/${id}/grelha/notas`, { linhas: linhas.slice(i, i + 1500) });
          atualizar();
        } catch { lista.forEach((x, i) => { x.el.value = antes[i]; }); }
      } });
      ligar(); total(); atualizar();
    }
    // Atualiza só os totais, para não perder o foco ao tabular entre células. O total e a percentagem levam a cor do nível e o seu nome;
    // cada pontuação leva a cor do nível pela fração da cotação da questão.
    function atualizar() {
      const N = EINK.nivelCel;
      for (const al of d.alunos) {
        const tr = $(`tr[data-aluno="${al.id}"]`); if (!tr) continue;
        const pct = al.total === null || !d.avaliacao.maximo ? null : (al.total / d.avaliacao.maximo) * 100;
        $('[data-t="total"]', tr).textContent = num(al.total); $('[data-t="pct"]', tr).textContent = pct === null ? "" : num(pct);
        N.marcar($('[data-t="total"]', tr), pct, N.LIMITES, false); N.marcar($('[data-t="pct"]', tr), pct, N.LIMITES, true);
        for (const i of d.itens) { const inp = $(`input[data-item="${i.id}"]`, tr); const m = al.marcas[i.id]; if (inp) N.marcar(inp.closest("td"), m === undefined || m === null || !i.cotacao ? null : (m / i.cotacao) * 100, N.LIMITES, false); }
      }
    }
    desenhar();
  }

  EINK.rotas.push([/^\/grelha\/(\d+)$/, (id) => grelha(+id)]);
})();
