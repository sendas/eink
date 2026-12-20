"use strict";
// Arranque: descobre quem entrou e liga as rotas às vistas.
(async () => {
  try { EINK.eu = await EINK.api("GET", "/api/eu"); } catch { return; }
  EINK.modo();
  document.addEventListener("click", (ev) => {
    const m = document.querySelector(".pq-mais[open]");
    if (m && !ev.target.closest(".pq-mais summary")) m.open = false;
  });
  document.getElementById("nome").textContent = EINK.eu.nome || EINK.eu.upn;
  if (EINK.eu.admin) { document.getElementById("nav-gestao").hidden = false; document.querySelectorAll('[data-so="admin"]').forEach((x) => { x.hidden = false; }); }
  if (EINK.eu.local) document.querySelectorAll('[data-so="local"]').forEach((x) => { x.hidden = false; });
  // Menu «Mais» da barra de baixo (telemóvel): fecha ao escolher e ao tocar fora.
  document.addEventListener("click", (e) => { const m = document.querySelector(".nb-mais[open]"); if (m && (!e.target.closest(".nb-mais") || e.target.closest(".nb-lista a, .nb-lista button"))) m.open = false; });
  if (EINK.eu.versao) { const v = document.getElementById("versao"); v.textContent = "v" + EINK.eu.versao; v.setAttribute("aria-label", "Versão " + EINK.eu.versao + ". Ver o que mudou"); v.hidden = false; }
  if (EINK.eu.grelhas_novas) {
    const b = document.getElementById("nav-modelos-n"); b.textContent = EINK.eu.grelhas_novas; b.hidden = false;
    try { if (!sessionStorage.getItem("eink.modelosAviso")) { sessionStorage.setItem("eink.modelosAviso", "1"); EINK.aviso(`Recebeste ${EINK.eu.grelhas_novas} grelha${EINK.eu.grelhas_novas === 1 ? "" : "s"} de colegas. Vê em «Modelos».`); } } catch { /* sem sessionStorage */ }
  }
  if (EINK.vigiarVersao) EINK.vigiarVersao();
  if (EINK.guia) EINK.guia.ligar();
  if (EINK.tutorial) { document.querySelectorAll("[data-abrir-tutorial]").forEach((t) => { t.onclick = () => EINK.tutorial.abrir(); }); }
  if (EINK.eu.local) document.getElementById("nav-senha").hidden = false;
  // Diz ao servidor o tamanho do ecrã e se é táctil, uma vez por sessão do navegador (junto com o endereço IP e o navegador, vistos pelo servidor).
  try {
    if (!EINK.eu.trocar && !sessionStorage.getItem("eink.acesso")) {
      sessionStorage.setItem("eink.acesso", "1");
      EINK.api("POST", "/api/acesso", { largura: screen.width, altura: screen.height, janela: innerWidth, dpr: devicePixelRatio, toque: navigator.maxTouchPoints > 0, idioma: navigator.language }).catch(() => {});
    }
  } catch { /* sem sessionStorage */ }
  // Estatísticas de utilização: diz-se ao servidor em que ecrã se está (só o nome do ecrã, no máximo uma vez a cada 10 segundos por ecrã).
  const vistos = new Map();
  const contarEcra = (caminho) => {
    const area = caminho.split("/")[1] || "painel", t = Date.now();
    if (EINK.eu.trocar || t - (vistos.get(area) || 0) < 10000) return;
    vistos.set(area, t);
    fetch("/api/uso", { method: "POST", headers: { "Content-Type": "application/json", "X-Requested-With": "eink" }, body: JSON.stringify({ area }) }).catch(() => {});
  };
  const ir = async () => {
    if (EINK.esperarNotas) await EINK.esperarNotas();
    EINK.esperarNotas = null;
    EINK.aoSair && EINK.aoSair();
    let caminho = location.hash.replace(/^#/, "");
    if (EINK.eu.trocar && caminho !== "/senha") { location.hash = "#/senha"; return; }
    contarEcra(caminho);
    const area = "#/" + (caminho.split("/")[1] || "");
    document.body.classList.remove("larga"); if (area !== "#/grelha" && document.body.classList.contains("cheio")) EINK.ecraInteiro();
    document.querySelectorAll(".topo nav a, .nav-baixo > a").forEach((a) => { if (a.getAttribute("href") === area || ((["#/pauta", "#/intercalares", "#/testes", "#/grelha"].includes(area)) && a.getAttribute("href") === "#/notas") || (area === "#/grelha" && a.getAttribute("href") === "#/testes") || ((area === "#/turma" || area === "#/aluno") && a.getAttribute("href") === "#/turmas") || (a.getAttribute("href") === "#/sala" && EINK.FERRAMENTAS.some((f) => f[3] === area))) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    for (const [re, fn] of EINK.rotas) {
      const m = re.exec(caminho);
      if (m) { try { await fn(...m.slice(1)); } catch (e) { if (!e || !e.mostrado) { console.error(e); EINK.aviso("Esta página não abriu por um erro do programa. Recarrega com Ctrl+Shift+R; se continuar, diz-me qual era a página.", true); } } document.getElementById("vista").focus({ preventScroll: true }); if (area === "#/pauta") window.scrollTo(0, 0); if (EINK.guia) EINK.guia.aoAbrirEcra(); return; }
    }
    location.hash = "#/";
  };
  window.addEventListener("hashchange", ir);
  ir();
})();
