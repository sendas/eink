"use strict";
// Núcleo da interface: pedidos à API, rotas por «#/…» e as vistas de turmas e avaliação.
// As ferramentas de sala estão em ferramentas.js, sala.js, aula.js, atividades.js e quizzes.js e registam-se em EINK.rotas.
const EINK = { vistas: [], eu: null };

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

let tAviso;
function aviso(msg, mau) {
  const el = $("#aviso");
  el.textContent = msg; el.className = "ver" + (mau ? " mau" : "");
  clearTimeout(tAviso); tAviso = setTimeout(() => { el.className = ""; }, 3500);
}

async function api(metodo, url, corpo) {
  const r = await fetch(url, {
    method: metodo,
    headers: { "X-Requested-With": "eink", ...(corpo !== undefined ? { "Content-Type": "application/json" } : {}) },
    body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
  });
  if (r.status === 401) { location.href = "/entrar.html"; const e = new Error("Sessão terminada."); e.mostrado = true; throw e; }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(d.erro || "Erro."); e.mostrado = true; aviso(e.message, true); throw e; }
  return d;
}

const vista = $("#vista");
function mostrar(html) { vista.innerHTML = html; }
const num = (v, casas = 1) => (v === null || v === undefined ? "" : String(Math.round(v * 10 ** casas) / 10 ** casas).replace(".", ","));

// ---------- painel: ver inicio.js ----------
// Aviso (só para administradores) quando o segredo da aplicação no Entra está perto de expirar: depois disso ninguém consegue entrar.
function avisoSegredo() {
  const s = EINK.eu && EINK.eu.segredo;
  if (!s || s.dias > 60) return "";
  return `<p class="banner-fechado" role="alert"><strong>${s.dias < 0 ? "O segredo do Microsoft Entra expirou" : `O segredo do Microsoft Entra expira em ${s.dias} dia(s)`}</strong> (${s.expira}). ${s.dias < 0 ? "Ninguém consegue entrar até ser renovado." : "Depois dessa data ninguém consegue entrar."} No Entra: Registos de aplicações → a aplicação Eça Avalia → Certificados e segredos → novo segredo; depois atualiza <code>CLIENT_SECRET</code> e <code>CLIENT_SECRET_EXPIRA</code> no <code>.env</code> e reinicia.</p>`;
}
EINK.avisoSegredo = avisoSegredo;
async function painel() { return EINK.inicio(); }

// ---------- turmas ----------
async function turmas(arq) {
  const [l, grupos] = await Promise.all([api("GET", "/api/turmas" + (arq ? "?arquivadas=1" : "")), api("GET", "/api/disciplinas")]);
  const opcaoDisc = (g, sel) => `<option value="${g.id}" data-anos="${g.anos.join(",")}" ${g.id === sel ? "selected" : ""}>${esc(g.nome)}</option>`;
  const minhas = grupos.filter((g) => g.escolhida), outras = grupos.filter((g) => !g.escolhida), porDefeito = (minhas[0] || {}).id ?? EINK.eu.grupo_id;
  const formulario = arq ? '<p class="pequeno">As turmas arquivadas não aparecem nos alertas nem nas ferramentas. São apagadas automaticamente quando passar o prazo de retenção definido pelo administrador.</p>' : `<form class="painel linha" id="f-turma">
      <label>Nome da turma<input name="nome" required maxlength="60" placeholder="7.º A"></label>
      <label>Ano letivo<input name="ano_letivo" maxlength="20" placeholder="2026/2027"></label>
      <label>Ano de escolaridade<select name="ano" required><option value="">Escolhe</option>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((a) => `<option value="${a}">${a}.º ano</option>`).join("")}</select></label>
      <label>Disciplina<select name="grupo_id">${minhas.length ? `<optgroup label="As minhas disciplinas">${minhas.map((g) => opcaoDisc(g, porDefeito)).join("")}</optgroup>` : ""}<optgroup label="${minhas.length ? "Outras disciplinas" : "Disciplinas"}">${outras.map((g) => opcaoDisc(g, porDefeito)).join("")}</optgroup></select></label>
      <button>Criar turma</button><button class="sec" type="button" id="esc-disc">Escolher as minhas disciplinas</button>
    </form>`;
  mostrar(`<h1>${arq ? "Turmas arquivadas" : "Turmas"}</h1>
    <p class="linha"><a class="botao sec" href="#/${arq ? "turmas" : "turmas-arquivadas"}">${arq ? "← Turmas ativas" : "Ver turmas arquivadas"}</a>${arq ? "" : '<button class="sec" id="arq-ano" type="button">Arquivar um ano letivo</button>'}</p>
    ${formulario}
    <div class="painel"><ul class="lista">${l.map((t) => `<li><a href="#/turma/${t.id}"><strong>${esc(t.nome)}</strong></a><span class="pequeno">${esc(t.ano_letivo)} · ${esc(t.grupo)}${t.ano ? " · " + t.ano + ".º ano" : ""} · ${t.alunos} alunos</span></li>`).join("") || '<li class="pequeno">Ainda não tens turmas.</li>'}</ul></div>`);
  const arqAno = $("#arq-ano");
  if (arqAno) arqAno.onclick = async () => {
    const ano = prompt("Ano letivo a arquivar (como está nas turmas, por exemplo 2025/2026):");
    if (ano && confirm(`Arquivar todas as tuas turmas do ano letivo ${ano}? Podes voltar a ativá-las.`)) { const r = await api("POST", "/api/turmas/arquivar-ano", { ano_letivo: ano }); aviso(`${r.arquivadas} turma(s) arquivada(s).`); turmas(false); }
  };
  if ($("#esc-disc")) $("#esc-disc").onclick = () => EINK.escolherDisciplinas(() => turmas(arq));
  // Ao escolher o ano, passa para a primeira das tuas disciplinas que tem critérios para esse ano.
  if ($("#f-turma")) $("#f-turma [name=ano]").onchange = (e) => {
    const ano = e.target.value, sel = $("#f-turma [name=grupo_id]"), tem = (o) => (o.dataset.anos || "").split(",").includes(ano);
    if (!ano || tem(sel.selectedOptions[0])) return;
    const prox = [...sel.options].find((o) => o.parentElement.label === "As minhas disciplinas" && tem(o)); if (prox) sel.value = prox.value;
  };
  if (!$("#f-turma")) return;
  $("#f-turma").onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const r = await api("POST", "/api/turmas", { nome: f.get("nome"), ano_letivo: f.get("ano_letivo"), ano: Number(f.get("ano")), grupo_id: Number(f.get("grupo_id")) });
    location.hash = "#/turma/" + r.id;
  };
}

// Fotografias em lote: liga cada ficheiro a um aluno pelo número (12.jpg) ou pelo nome (Ana Silva.jpg), mostra o resultado e só grava depois de confirmado.
function ligarFotosLote(alunos, turmaId) {
  const entrada = $("#f-fotos-lote"); if (!entrada) return;
  const norm = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const acharAluno = (ficheiro) => {
    const base = ficheiro.name.replace(/\.[^.]+$/, "").trim();
    if (/^\d{1,3}$/.test(base)) { const a = alunos.find((x) => x.numero === Number(base)); return a ? a.id : null; }
    const palavras = norm(base).split(" ").filter((w) => w.length > 1); if (!palavras.length) return null;
    const cand = alunos.filter((a) => { const nome = norm(a.nome).split(" "); return palavras.every((w) => nome.includes(w)); });
    return cand.length === 1 ? cand[0].id : null;
  };
  entrada.onchange = () => {
    const ficheiros = [...entrada.files]; if (!ficheiros.length) return;
    if (ficheiros.length > 120) { aviso("Escolhe no máximo 120 fotografias de cada vez.", true); return; }
    const lig = ficheiros.map((f) => acharAluno(f)), res = $("#fotos-lote-res");
    const opcoes = (sel) => `<option value="">Não usar</option>` + alunos.map((a) => `<option value="${a.id}" ${a.id === sel ? "selected" : ""}>${a.numero ?? ""} ${esc(a.nome)}</option>`).join("");
    res.innerHTML = `<div class="tabela-rolagem"><table><thead><tr><th>Ficheiro</th><th>Aluno</th></tr></thead><tbody>${ficheiros.map((f, i) => `<tr class="${lig[i] ? "" : "n1"}"><td>${esc(f.name)}</td><td><select data-i="${i}">${opcoes(lig[i])}</select></td></tr>`).join("")}</tbody></table></div>
      <p id="fotos-lote-conta" class="pequeno"></p><p><button type="button" id="fotos-lote-ok">Guardar as fotografias ligadas</button></p>`;
    const conta = () => {
      const ids = $$("#fotos-lote-res select").map((x) => x.value).filter(Boolean), rep = ids.length - new Set(ids).size;
      $("#fotos-lote-conta").textContent = `${ids.length} de ${ficheiros.length} ligadas${rep ? `. Atenção: ${rep} aluno(s) com mais do que uma fotografia (fica a última).` : "."}`;
      $("#fotos-lote-ok").disabled = !ids.length;
    };
    $$("#fotos-lote-res select").forEach((x) => { x.onchange = () => { x.closest("tr").className = x.value ? "" : "n1"; conta(); }; }); conta();
    $("#fotos-lote-ok").onclick = async () => {
      const pares = $$("#fotos-lote-res select").filter((x) => x.value).map((x) => [Number(x.value), ficheiros[Number(x.dataset.i)]]);
      $("#fotos-lote-ok").disabled = true; let feitas = 0;
      for (const [alunoId, f] of pares) { try { await EINK.guardarFoto(alunoId, f); feitas++; $("#fotos-lote-conta").textContent = `A guardar… ${feitas} de ${pares.length}`; } catch (e) { aviso(`${f.name}: ${e.message}`, true); } }
      aviso(`${feitas} fotografia(s) guardada(s).`); turma(turmaId);
    };
  };
}

// O ecrã da turma (alunos em cartões, separadores e ficha do aluno) está em turma.js.
const turma = (id) => EINK.turmaVista(id);
EINK.ligarFotosLote = ligarFotosLote;

// ---------- partilhado pelas ferramentas de sala ----------
// Catálogo das ferramentas de sala, por categoria: com telemóvel (os alunos entram com um código), sem telemóvel (projetor) e gestão da aula.
EINK.CATEGORIAS = [
  ["tel", "📱", "Com telemóvel", "Os alunos entram com um código ou o QR, sem conta."],
  ["proj", "📽", "Sem telemóvel (projetor)", "Projeta e os alunos participam sem ecrã."],
  ["gestao", "🗂", "Gestão da turma", "Só para ti: conduzir a aula e registar."],
];
EINK.FERRAMENTAS = [
  ["▶️", "Começar a aula", "Chamada, plano de hoje e lembretes", "#/aula", "gestao"],
  ["✅", "Chamada", "Presenças por aula, com fotografias", "#/chamada", "gestao"],
  ["🪑", "Mapa de sala", "Lugares dos alunos e disposições", "#/mapa", "gestao"],
  ["☑️", "Lembretes", "Lembretes de cada turma", "#/lembretes", "gestao"],
  ["⭐", "Participação", "Registo rápido, só para ti", "#/participacao", "gestao"],
  ["📊", "Sondagem", "Pergunta rápida com código", "#/sondagens", "tel"],
  ["🧱", "Mural", "Ideias e dúvidas dos alunos", "#/mural", "tel"],
  ["🎟", "Bilhete de saída", "O que ficou da aula, em 3 minutos", "#/bilhete", "tel"],
  ["🎮", "Quizzes", "Ao vivo, por equipas ou ao próprio ritmo", "#/quizzes", "tel"],
  ["⏱", "Temporizador", "Contagem decrescente ou cronómetro", "#/temporizador", "proj"],
  ["🔀", "Sorteio", "Aluno ou grupos ao acaso", "#/sorteio", "proj"],
  ["🎡", "Pergunta e roda", "Tempo para pensar e quem responde", "#/roda", "proj"],
  ["📽", "Quiz no projetor", "Equipas com cartões, sem telemóveis", "#/quiz-projetor", "proj"],
  ["🏆", "Placar de equipas", "Pontos das equipas no ecrã", "#/placar", "proj"],
  ["📋", "Ecrã da tarefa", "O que fazer agora e como", "#/tarefa", "proj"],
  ["🖼", "Quadros", "Notas e ideias da aula", "#/quadros", "proj"],
  ["🔷", "Cartões de resposta", "Imprimir cartões A, B, C e D", "#/cartoes", "proj"],
];
EINK.cartaoFerramenta = ([i, n, d, h, cat]) => `<a class="cartao" href="${h}"><span class="icone" aria-hidden="true">${i}</span><span>${n}<small>${d}</small></span>${cat ? `<span class="etq-cat etq-${cat}" title="${esc(EINK.CATEGORIAS.find((c) => c[0] === cat)[2])}">${EINK.CATEGORIAS.find((c) => c[0] === cat)[1]}</span>` : ""}</a>`;
EINK.voltarSala = '<p class="nao-projetar"><a href="#/sala">← Sala de aula</a></p>';

// Guardar pequenas preferências no navegador (sem armazenamento, segue sem elas).
EINK.guardar = (k, v) => { try { localStorage.setItem("eink." + k, JSON.stringify(v)); } catch { /* sem armazenamento */ } };
EINK.ler = (k, def) => { try { const v = JSON.parse(localStorage.getItem("eink." + k)); return v ?? def; } catch { return def; } };
EINK.hoje = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
EINK.acaso = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
EINK.baralhar = (l) => { const x = [...l]; for (let i = x.length - 1; i > 0; i--) { const j = EINK.acaso(i + 1); [x[i], x[j]] = [x[j], x[i]]; } return x; };
EINK.foto = (a, cls = "foto-al") => (a && a.foto ? `<img class="${cls}" src="/api/alunos/${a.id}/foto?v=${encodeURIComponent(a.foto)}" alt="">` : `<span class="${cls} sem-foto" aria-hidden="true">${esc(((a && a.nome) || "?").trim()[0] || "?")}</span>`);
EINK.nomeCurto = (a) => { const p = a.nome.split(/\s+/); return `${p[0]}${p.length > 1 ? " " + p[p.length - 1] : ""}`; };

// Escolher a turma (partilhado pelas ferramentas): lembra a última escolhida em «eink.turma».
EINK.escolherTurma = async (titulo, aoEscolher, opc = {}) => {
  const ts = await api("GET", "/api/turmas");
  const topo = opc.topo || EINK.voltarSala;
  if (!ts.length) { mostrar(`${topo}<h1>${titulo}</h1><p>Cria primeiro uma <a href="#/turmas">turma</a>.</p>`); return; }
  const guardada = EINK.ler("turma", ts[0].id), sel = ts.some((t) => t.id === guardada) ? guardada : ts[0].id;
  mostrar(`${topo}<div class="linha cab-ferr"><h1>${titulo}</h1>${opc.projetar ? EINK.botaoProjetar() : ""}</div><p class="nao-projetar"><label>Turma<select id="t">${ts.map((t) => `<option value="${t.id}" ${t.id === sel ? "selected" : ""}>${esc(t.nome)}</option>`).join("")}</select></label></p><div id="corpo"></div>`);
  const carregar = async () => { EINK.guardar("turma", Number($("#t").value)); await aoEscolher(await api("GET", "/api/turmas/" + $("#t").value), $("#corpo")); };
  $("#t").onchange = carregar; await carregar();
};

// Modo projetor: ecrã inteiro, sem cabeçalho, faixa beta, botão de sugestões nem rodapé, e letras maiores. Esc ou F para sair.
EINK.botaoProjetar = () => '<button type="button" class="sec botao-projetar" data-projetar title="Projetar (tecla F)">⛶ Projetar</button>';
EINK.projetar = (ligar) => {
  const on = ligar === undefined ? !document.body.classList.contains("projetar") : !!ligar;
  document.body.classList.toggle("projetar", on);
  document.querySelectorAll("[data-projetar]").forEach((b) => { b.textContent = on ? "✕ Sair do projetor" : "⛶ Projetar"; b.setAttribute("aria-pressed", String(on)); });
  try {
    if (on && document.fullscreenEnabled && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  } catch { /* sem ecrã inteiro */ }
};
document.addEventListener("click", (e) => { if (e.target.closest("[data-projetar]")) EINK.projetar(); });
document.addEventListener("keydown", (e) => {
  if (e.key !== "f" && e.key !== "F") return;
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest("input, textarea, select, [contenteditable]")) return;
  if (document.querySelector("#vista [data-projetar]")) { e.preventDefault(); EINK.projetar(); }
});
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && document.body.classList.contains("projetar")) EINK.projetar(false); });
window.addEventListener("hashchange", () => { if (document.body.classList.contains("projetar")) EINK.projetar(false); });

// Animação do sorteio: os nomes passam e abrandam até parar no escolhido (cerca de 1,5 s). Sem animação se o sistema pedir menos movimento.
EINK.animarSorteio = (el, nomes, final, desenhar = (x) => esc(x)) => new Promise((fim) => {
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches || !EINK.ler("animacao", true);
  if (reduzir || nomes.length < 2) { el.innerHTML = desenhar(final); fim(); return; }
  let t = 30, passos = 0;
  const passo = () => {
    passos++;
    if (t > 260) { el.innerHTML = desenhar(final); el.classList.remove("a-rodar"); el.classList.add("a-parou"); setTimeout(() => el.classList.remove("a-parou"), 700); fim(); return; }
    el.classList.add("a-rodar"); el.innerHTML = desenhar(nomes[(passos * 7) % nomes.length]);
    t *= 1.18; setTimeout(passo, t);
  };
  passo();
});

// ---------- rotas ----------
EINK.rotas = [
  [/^$|^\/$/, painel], [/^\/turmas$/, () => turmas(false)], [/^\/turmas-arquivadas$/, () => turmas(true)], [/^\/turma\/(\d+)$/, (id) => turma(+id)],
];
// Ecrã inteiro: esconde o cabeçalho e o rodapé (classe «cheio») e, se o navegador deixar, usa o ecrã todo. Esc sai.
EINK.ecraInteiro = (bt) => {
  const liga = !document.body.classList.contains("cheio");
  document.body.classList.toggle("cheio", liga);
  if (bt) { bt.textContent = liga ? "Sair do ecrã inteiro" : "Ecrã inteiro"; bt.setAttribute("aria-pressed", String(liga)); }
  try { if (liga && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); else if (!liga && document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch { /* sem ecrã inteiro do navegador fica só a página larga */ }
};
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && document.body.classList.contains("cheio")) { document.body.classList.remove("cheio"); const b = document.getElementById("g-cheio"); if (b) { b.textContent = "Ecrã inteiro"; b.setAttribute("aria-pressed", "false"); } } });
EINK.api = api; EINK.aviso = aviso; EINK.mostrar = mostrar; EINK.esc = esc; EINK.$ = $; EINK.$$ = $$;
