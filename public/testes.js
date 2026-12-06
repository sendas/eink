"use strict";
// Testes e grelhas: o caminho direto para corrigir um teste. Página «Testes» (`#/testes`) com todos os testes por turma, cada um num cartão
// que diz em que passo está (questões, correção, pauta) e tem o botão para abrir a grelha; janela «Novo teste»; e as infografias dos passos,
// usadas também no Início, na pauta, na grelha e no separador «Testes» da turma.
(() => {
  const { api, aviso, mostrar, esc, $, $$ } = EINK;
  const num = (v, c = 1) => (v === null || v === undefined ? "" : String(Math.round(v * 10 ** c) / 10 ** c).replace(".", ","));
  const dataPt = (d) => (d ? String(d).slice(0, 10).split("-").reverse().join("/") : "");
  const limpo = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const svg = (d) => `<svg class="ig-ico" viewBox="0 0 48 48" aria-hidden="true">${d}</svg>`;
  const ICO = {
    turma: svg('<circle cx="17" cy="17" r="6"/><path d="M5 38c0-7 5-11 12-11s12 4 12 11"/><circle cx="34" cy="19" r="4.5"/><path d="M33 28c6 0 10 3.500 10 9.500"/>'),
    teste: svg('<path d="M12 5h17l8 8v30H12z"/><path d="M29 5v8h8"/><path d="M18 22h13M18 29h13M18 36h8"/>'),
    grelha: svg('<rect x="6" y="8" width="36" height="32" rx="3"/><path d="M6 18h36M6 29h36M19 8v32M31 8v32"/><path d="M22 23l2 2 4-4" class="ig-visto"/><path d="M9.500 34l2 2 4-4" class="ig-visto"/>'),
    pauta: svg('<path d="M6 42h36"/><rect x="9" y="26" width="7" height="13" rx="1.500"/><rect x="20.500" y="17" width="7" height="22" rx="1.500"/><rect x="32" y="8" width="7" height="31" rx="1.500"/>'),
  };

  // Infografia «como funciona»: passos numerados com desenho, ligados por setas. `ativo` = passo em destaque (1..n).
  function passos(lista, ativo = 0, cls = "") {
    return `<ol class="ig-passos ${cls}">${lista.map((p, i) => `<li class="ig-passo${i + 1 === ativo ? " ativo" : ""}${p.feito ? " feito" : ""}">
      <span class="ig-n" aria-hidden="true">${p.feito ? "✓" : i + 1}</span>${p.ico ? ICO[p.ico] : ""}<span class="ig-txt"><strong>${p.href ? `<a href="${p.href}">${esc(p.tit)}</a>` : esc(p.tit)}</strong><span>${esc(p.txt)}</span></span></li>`).join("")}</ol>`;
  }
  const comoFunciona = (ativo = 0) => passos([
    { ico: "turma", tit: "1. Turma e alunos", txt: "Cria a turma e cola a lista de alunos.", href: "#/turmas" },
    { ico: "teste", tit: "2. Teste", txt: "Cria o teste e diz as questões e as cotações.", href: "#/testes" },
    { ico: "grelha", tit: "3. Grelha de correção", txt: "Escreve a pontuação de cada aluno em cada questão.", href: "#/testes" },
    { ico: "pauta", tit: "4. Pauta", txt: "A nota do teste e a nota final aparecem sozinhas.", href: "#/notas" },
  ], ativo, "ig-4");

  // Em que ponto está um teste: por começar, com a grelha pronta, a meio da correção ou corrigido.
  function estado(t, alunos) {
    const g = t.n_itens > 0, n = t.com_nota || 0;
    if (!n && !g) return { k: "novo", txt: "Por começar: falta criar a grelha de correção" };
    if (!n) return { k: "pronta", txt: `Grelha pronta com ${t.n_itens} ${t.n_itens === 1 ? "questão" : "questões"}: falta corrigir` };
    if (alunos && n < alunos) return { k: "meio", txt: `A corrigir: ${n} de ${alunos} alunos` };
    return { k: "feito", txt: g ? "Corrigido: todos os alunos têm nota" : "Notas lançadas diretamente na pauta" };
  }
  function cartao(t, alunos, per, naPauta) {
    const e = estado(t, alunos), g = t.n_itens > 0, pc = alunos ? Math.min(100, Math.round(((t.com_nota || 0) / alunos) * 100)) : 0, fechado = per && per.fechado;
    const principal = g ? (e.k === "feito" ? "Ver a grelha" : "Corrigir na grelha") : (t.com_nota ? (naPauta ? "Ver as notas na tabela" : "Ver na pauta") : "Criar a grelha de correção");
    const destino = !g && t.com_nota ? (naPauta ? "#te-tabela" : `#/pauta/${per.id}`) : `#/grelha/${t.id}`;
    return `<article class="te-cartao te-${e.k}" data-teste="${t.id}" data-nome="${esc(limpo(t.titulo))}">
      <header><span class="te-tipo">${esc(t.tipo)}</span><h3>${esc(t.titulo)}</h3>${t.data ? `<span class="pequeno">${dataPt(t.data)}</span>` : ""}</header>
      <ol class="te-mini" aria-label="Passos deste teste">
        <li class="${g ? "ok" : ""}"><span>1</span>Questões<strong>${g ? t.n_itens : "–"}</strong></li>
        <li class="${e.k === "feito" ? "ok" : t.com_nota ? "meio" : ""}"><span>2</span>Corrigidos<strong>${t.com_nota || 0}${alunos ? " de " + alunos : ""}</strong></li>
        <li class="${t.media !== null && t.media !== undefined ? "ok" : ""}"><span>3</span>Média<strong>${t.media === null || t.media === undefined ? "–" : num(t.media) + " %"}</strong></li>
      </ol>
      ${t.pct !== undefined && t.criterio ? `<p class="te-vale">Vale <strong>${num(t.pct)} %</strong> de ${esc(t.criterio)}</p>` : ""}
      <div class="te-barra" role="img" aria-label="${pc} % dos alunos com nota"><div style="width:${pc}%"></div></div>
      <p class="te-estado">${esc(e.txt)}${fechado ? " · período fechado" : ""}</p>
      <p class="linha te-acoes"><a class="botao te-abrir" href="${destino}">${principal}</a>${destino.startsWith("#/grelha") ? (naPauta ? "" : `<a class="botao sec" href="#/pauta/${per.id}">Ver na pauta</a>`) : (fechado ? "" : `<a class="botao sec" href="#/grelha/${t.id}">Criar grelha</a>`)}</p>
    </article>`;
  }

  // Janela «Novo teste»: turma, período, título e como se vai corrigir. Cria e leva logo ao sítio certo.
  function novo(turmas, pre = {}) {
    const comPer = turmas.filter((t) => t.periodos.some((p) => !p.fechado));
    if (!comPer.length) { aviso(turmas.length ? "Todos os períodos estão fechados. Pede ao administrador que reabra um." : "Primeiro cria uma turma.", true); if (!turmas.length) location.hash = "#/turmas"; return; }
    const dlg = document.createElement("dialog"); dlg.className = "tu-dlg te-dlg";
    dlg.innerHTML = `<h2>Novo teste</h2>${passos([{ tit: "Dados do teste", txt: "Turma, período e título." }, { tit: "Questões", txt: "Quantas são e quanto valem." }, { tit: "Corrigir", txt: "Pontuação de cada aluno." }], 1, "ig-mini")}
      <form id="f-teste">
        <p class="linha"><label>Turma<select name="turma">${comPer.map((t) => `<option value="${t.id}"${t.id === pre.turma ? " selected" : ""}>${esc(t.nome)}</option>`).join("")}</select></label>
          <label>Período<select name="periodo"></select></label></p>
        <label>Título do teste<input name="titulo" required maxlength="80" placeholder="Por exemplo: Teste 1" autocomplete="off"></label>
        <p class="linha"><label>Tipo<select name="tipo"><option>teste</option><option>ficha</option><option>trabalho</option><option>oral</option><option>outro</option></select></label><label>Data (opcional)<input name="data" type="date"></label></p>
        <fieldset class="tu-opcoes"><legend>Como vais corrigir?</legend>
          <label><input type="radio" name="modo" value="grelha" checked><span><strong>Questão a questão, numa grelha</strong>Dizes as questões e as cotações e escreves a pontuação de cada aluno em cada uma. A nota calcula-se sozinha.</span></label>
          <label><input type="radio" name="modo" value="nota"><span><strong>Só a nota final</strong>Escreves uma nota por aluno na pauta (por exemplo de 0 a 100 ou de 0 a 20).</span></label>
        </fieldset>
        <label id="te-max" hidden>A nota vai de 0 a<input name="maximo" type="number" min="1" max="1000" step="any" value="100"></label>
        <p class="linha"><button>Criar o teste</button><button type="button" class="sec" data-fechar>Cancelar</button></p>
      </form>`;
    document.body.append(dlg); dlg.showModal();
    const f = $("#f-teste", dlg), fechar = () => { dlg.close(); dlg.remove(); };
    dlg.addEventListener("cancel", () => dlg.remove()); $("[data-fechar]", dlg).onclick = fechar;
    const periodos = () => { const t = comPer.find((x) => x.id === Number(f.turma.value)); f.periodo.innerHTML = t.periodos.filter((p) => !p.fechado).map((p) => `<option value="${p.id}"${p.id === (pre.periodo || t.foco) ? " selected" : ""}>${esc(p.nome)}</option>`).join(""); };
    f.turma.onchange = periodos; periodos();
    $$("[name=modo]", dlg).forEach((r) => { r.onchange = () => { $("#te-max", dlg).hidden = f.modo.value !== "nota"; }; });
    f.onsubmit = async (ev) => {
      ev.preventDefault(); const bt = f.querySelector("button"); bt.disabled = true;
      try {
        const grelha = f.modo.value === "grelha", per = Number(f.periodo.value);
        const r = await api("POST", `/api/periodos/${per}/avaliacoes`, { titulo: f.titulo.value, tipo: f.tipo.value, data: f.data.value, maximo: grelha ? 100 : Number(f.maximo.value) });
        fechar(); aviso(grelha ? "Teste criado. Agora diz as questões e as cotações." : "Teste criado. Escreve as notas na coluna nova da pauta.");
        location.hash = grelha ? "#/grelha/" + r.id : "#/pauta/" + per;
      } catch { bt.disabled = false; }
    };
    f.titulo.focus();
  }

  // Lista dos testes de uma turma: o período em foco aberto, os outros recolhidos.
  function blocoTurma(t, sozinha) {
    const com = t.periodos.filter((p) => p.testes.length || p.id === t.foco);
    return `<section class="te-turma" data-turma="${t.id}">${sozinha ? "" : `<h2><a href="#/turma/${t.id}/testes">${esc(t.nome)}</a> <small class="pequeno">${esc(t.ano_letivo || "")} · ${t.alunos} ${t.alunos === 1 ? "aluno" : "alunos"}</small></h2>`}
      ${com.map((p) => `<div class="te-periodo"><h3 class="te-per-tit">${esc(p.nome)}${p.fechado ? ' <span class="pequeno">fechado</span>' : ""} <a class="pequeno" href="#/pauta/${p.id}">abrir a pauta</a></h3>
        ${p.testes.length ? `<div class="te-grelha">${p.testes.map((x) => cartao(x, t.alunos, p)).join("")}</div>` : `<p class="painel te-sem">Ainda não há testes neste período. ${p.fechado ? "" : `<button type="button" class="ligacao" data-novo-teste="${t.id}" data-per="${p.id}">Criar o primeiro teste</button>`}</p>`}</div>`).join("") || '<p class="painel te-sem">Esta turma ainda não tem períodos.</p>'}</section>`;
  }
  const ligarNovo = (turmas) => document.querySelectorAll("#vista [data-novo-teste]").forEach((b) => { b.onclick = () => novo(turmas, { turma: Number(b.dataset.novoTeste) || undefined, periodo: Number(b.dataset.per) || undefined }); });

  async function testes() {
    const d = await api("GET", "/api/testes"), ts = d.turmas, total = ts.reduce((z, t) => z + t.periodos.reduce((y, p) => y + p.testes.length, 0), 0);
    mostrar(`<h1>Testes e grelhas</h1>
      <p class="te-intro">Aqui estão todos os teus testes. Cada cartão diz em que passo vai e tem o botão para abrir a grelha de correção.</p>
      <div class="painel te-topo"><button type="button" class="grande" id="te-novo" data-novo-teste="">+ Novo teste</button>
        ${total > 3 ? `<label class="te-procura">Procurar um teste<input type="search" id="te-q" placeholder="Título do teste" autocomplete="off"></label>` : ""}
        ${ts.length > 1 ? `<label>Turma<select id="te-turma"><option value="">Todas as turmas</option>${ts.map((t) => `<option value="${t.id}">${esc(t.nome)}</option>`).join("")}</select></label>` : ""}</div>
      <details class="painel te-como" ${total ? "" : "open"}><summary><strong>Como se corrige um teste na plataforma</strong> <span class="pequeno">3 passos</span></summary>${passos([
        { ico: "teste", tit: "1. Cria o teste", txt: "Clica em «+ Novo teste», escolhe a turma e dá-lhe um título." },
        { ico: "grelha", tit: "2. Diz as questões", txt: "Quantas questões tem e quanto vale cada uma. A soma dá 100." },
        { ico: "pauta", tit: "3. Corrige", txt: "Escreve a pontuação de cada aluno em cada questão. A nota vai sozinha para a pauta." }], 0, "ig-3")}</details>
      ${ts.length ? ts.map((t) => blocoTurma(t, false)).join("") : `<div class="painel tu-vazio"><h2>Ainda não tens turmas</h2><p>Para criar um teste precisas primeiro de uma turma com alunos.</p><p><a class="botao grande" href="#/turmas">Criar a primeira turma</a></p></div>`}
      <p id="te-nada" class="painel" hidden>Nenhum teste com esse título.</p>`);
    ligarNovo(ts);
    const filtrar = () => {
      const pal = limpo(($("#te-q") || {}).value || "").trim(), tu = ($("#te-turma") || {}).value || ""; let n = 0;
      $$(".te-turma").forEach((s) => { const daTurma = !tu || s.dataset.turma === tu; let vis = 0;
        $$(".te-cartao", s).forEach((c) => { const ok = daTurma && (!pal || c.dataset.nome.includes(pal)); c.hidden = !ok; if (ok) vis++; });
        s.hidden = !daTurma || (!!pal && !vis); n += vis; });
      $("#te-nada").hidden = !pal || n > 0;
    };
    if ($("#te-q")) $("#te-q").oninput = filtrar; if ($("#te-turma")) $("#te-turma").onchange = filtrar;
  }

  // Separador «Testes» de uma turma (chamado por turma.js) e faixa dos testes na pauta.
  async function daTurma(alvo, turmaId) {
    const d = await api("GET", "/api/testes?turma=" + turmaId), t = d.turmas[0];
    if (!t) { alvo.innerHTML = ""; return; }
    alvo.innerHTML = `<p class="linha"><button type="button" id="te-novo" data-novo-teste="${t.id}">+ Novo teste</button><a href="#/testes">Ver os testes de todas as turmas</a></p>${blocoTurma(t, true)}`;
    ligarNovo(d.turmas);
  }
  function faixaPauta(d) {
    const alunos = d.alunos.length, lista = d.avaliacoes.filter((a) => !a.trazida).map((a) => {
      const v = d.alunos.map((al) => d.notas[a.id + ":" + al.id]).filter((x) => x !== undefined && x !== null);
      const sp = d.avaliacoes.filter((x) => x.criterio_id === a.criterio_id).reduce((z, x) => z + x.peso, 0), k = d.criterios.find((x) => x.id === a.criterio_id);
      return { ...a, pct: sp ? Math.round((a.peso / sp) * 1000) / 10 : 0, criterio: k ? k.nome : "", com_nota: v.length, media: v.length ? Math.round((v.reduce((z, x) => z + (x / a.maximo) * 100, 0) / v.length) * 10) / 10 : null };
    });
    return `<section class="te-faixa" id="te-faixa"><div class="te-faixa-cab"><h2>Testes e trabalhos deste período</h2>${d.periodo.fechado ? "" : '<button type="button" id="te-novo-pauta">+ Novo teste</button>'}</div>
      ${lista.length ? `<div class="te-grelha">${lista.map((x) => cartao(x, alunos, d.periodo, true)).join("")}</div>` : `<p class="painel te-sem">Ainda não há testes neste período.${d.periodo.fechado ? "" : " Clica em «+ Novo teste» para criar o primeiro."}</p>`}</section>`;
  }

  EINK.testes = { passos, comoFunciona, estado, cartao, novo, daTurma, faixaPauta, ICO };
  EINK.rotas.push([/^\/testes$/, testes]);
})();
