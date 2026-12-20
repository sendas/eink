"use strict";
// Folha ao estilo do Excel online, aplicada a uma tabela de células editáveis (input.nota ou select):
// letras de coluna, caixa de nome, cabeçalhos e primeiras colunas fixos, setas/Enter/Tab, seleção de intervalos
// (rato e Shift+setas), copiar/colar de e para o Excel, preencher para baixo (Ctrl+D), apagar, desfazer (Ctrl+Z).
// A gravação fica a cargo de quem a usa (opc.aplicar), que recebe todas as alterações de uma vez.
(() => {
  const { $, $$ } = EINK;
  const letra = (n) => { let s = ""; for (n++; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
  const CTL = "input.nota, select";

  EINK.folha = (tabela, opc = {}) => {
    const corpo = $("tbody", tabela), cabeca = $("thead", tabela);
    if (!corpo || !cabeca || !$(CTL, corpo)) return;
    const caixa = tabela.closest(".tabela-rolagem") || tabela.parentElement;
    caixa.classList.add("folha-caixa"); tabela.classList.add("folha");
    const linhas = () => $$("tr", corpo).filter((tr) => $(CTL, tr));
    const celulas = (tr) => $$("td", tr).filter((td) => !td.hidden && $(CTL, td));
    const ctl = (r, c) => { const tr = linhas()[r]; const td = tr && celulas(tr)[c]; return td ? $(CTL, td) : null; };
    const posDe = (el) => { const td = el.closest("td"), tr = td.closest("tr"); return [linhas().indexOf(tr), celulas(tr).indexOf(td)]; };
    const nCol = () => Math.max(...linhas().map((tr) => celulas(tr).length));
    const editavel = (el) => el && !el.disabled && !el.readOnly;

    // Letras de coluna por cima do cabeçalho existente.
    const nTotal = linhas()[0].children.length;
    const trL = document.createElement("tr"); trL.className = "folha-letras";
    for (let i = 0; i < nTotal; i++) { const th = document.createElement("th"); th.textContent = letra(i); th.setAttribute("aria-hidden", "true"); trL.append(th); }
    cabeca.prepend(trL);

    // Caixa de nome e barra de fórmulas.
    const barra = document.createElement("div"); barra.className = "folha-barra"; barra.innerHTML = `<span class="folha-nome" aria-live="polite">–</span><span class="folha-rotulo pequeno">Clica numa célula. Setas, Enter e Tab movem-se; podes colar do Excel.</span>`;
    caixa.before(barra);
    const nomeEl = $(".folha-nome", barra), rotEl = $(".folha-rotulo", barra);

    // Cabeçalhos e primeiras duas colunas fixos (medidos depois de a tabela estar desenhada).
    const fixar = () => {
      if (!tabela.isConnected || !tabela.offsetWidth) return;
      let topo = 0; for (const tr of $$("tr", cabeca)) { const h = tr.offsetHeight; $$("th", tr).forEach((th) => { th.style.top = topo + "px"; }); topo += h; }
      const w0 = linhas()[0].children[0].offsetWidth;
      const marca = (th, esq) => { th.style.left = esq + "px"; th.classList.add("folha-fixa"); };
      for (const tr of [trL, cabeca.rows[1]]) { marca(tr.cells[0], 0); marca(tr.cells[1], w0); }
      const escala = Number(tabela.style.zoom) || 1;
      caixa.style.scrollPaddingTop = topo * escala + "px";
      caixa.style.scrollPaddingLeft = (w0 + linhas()[0].children[1].offsetWidth) * escala + "px";
      const atual = $("td.fo-ativa", corpo);
      if (atual) {
        const c = atual.getBoundingClientRect(), box = caixa.getBoundingClientRect();
        const inicio = box.left + parseFloat(caixa.style.scrollPaddingLeft);
        if (c.right > box.right) caixa.scrollLeft += c.right - box.right + 2;
        else if (c.left < inicio) caixa.scrollLeft -= inicio - c.left + 2;
        if (innerWidth <= 760 && atual.contains(document.activeElement) && c.bottom > innerHeight - 70) {
          window.scrollBy(0, c.bottom - innerHeight + 80);
        }
      }
      linhas().forEach((tr) => { const [a, b] = tr.children; a.style.left = "0px"; a.classList.add("folha-fixa"); b.style.left = w0 + "px"; b.classList.add("folha-fixa"); });
    };
    requestAnimationFrame(fixar);
    new ResizeObserver(fixar).observe(cabeca);
    const chave = "eink.folha." + EINK.eu.upn + "." + location.hash;
    let prefs = {};
    try { prefs = JSON.parse(localStorage.getItem(chave)) || {}; } catch {}
    const guardar = () => { try { localStorage.setItem(chave, JSON.stringify(prefs)); } catch {} };
    const zoom = (v) => {
      prefs.zoom = Math.max(70, Math.min(150, v));
      tabela.style.zoom = prefs.zoom / 100;
      tamanho.textContent = prefs.zoom + " %"; guardar(); requestAnimationFrame(fixar);
    };
    const botoes = document.createElement("span");
    botoes.className = "fo-acoes";
    botoes.innerHTML = `<button class="sec" data-undo>Desfazer</button><button class="sec" data-redo>Refazer</button>
      <button class="sec" data-mostrar hidden>Mostrar colunas</button>
      <button class="sec" aria-label="Reduzir" data-menos>−</button><span></span><button class="sec" aria-label="Ampliar" data-mais>+</button>`;
    barra.append(botoes);
    const tamanho = $("span", botoes);
    $("[data-menos]", botoes).onclick = () => zoom(prefs.zoom - 10);
    $("[data-mais]", botoes).onclick = () => zoom(prefs.zoom + 10);
    zoom(prefs.zoom || 100);

    // Seleção
    let ancora = null, foco = null, desfazer = [], refazer = [];
    const limites = () => ancora && foco ? [Math.min(ancora[0], foco[0]), Math.max(ancora[0], foco[0]), Math.min(ancora[1], foco[1]), Math.max(ancora[1], foco[1])] : null;
    const selecionados = () => { const L = limites(); const out = []; if (!L) return out; for (let r = L[0]; r <= L[1]; r++) { const linha = []; for (let c = L[2]; c <= L[3]; c++) linha.push(ctl(r, c)); out.push(linha); } return out; };
    const pintar = () => {
      $$(".fo-sel, .fo-ativa", corpo).forEach((e) => e.classList.remove("fo-sel", "fo-ativa"));
      $$(".fo-eixo", tabela).forEach((e) => e.classList.remove("fo-eixo"));
      puxador.remove();
      const L = limites(); if (!L) { nomeEl.textContent = "–"; rotEl.textContent = "Seleciona uma célula."; return; }
      selecionados().flat().forEach((e) => e && e.closest("td").classList.add("fo-sel"));
      if (foco) { const e = ctl(...foco); if (e) e.closest("td").classList.add("fo-ativa"); }
      const e = ctl(...foco); const tr = e.closest("tr"), n = linhas().indexOf(tr) + 1;
      const ref = (r, c) => letra(celulas(linhas()[r])[c].cellIndex) + (r + 1);
      nomeEl.textContent = L[0] === L[1] && L[2] === L[3] ? ref(foco[0], foco[1]) : `${ref(L[0], L[2])}:${ref(L[1], L[3])}`;
      trL.cells[e.closest("td").cellIndex].classList.add("fo-eixo");
      tr.cells[1].classList.add("fo-eixo");
      if (editavel(e)) e.closest("td").append(puxador);
      rotEl.textContent = e.getAttribute("aria-label") || `Linha ${n}`;
    };
    const ir = (r, c, estender, focar = true) => {
      const R = linhas().length, C = nCol(); r = Math.max(0, Math.min(R - 1, r)); c = Math.max(0, Math.min(C - 1, c));
      const e = ctl(r, c); if (!e) return;
      if (!editavel(e) && !estender && focar) return;
      foco = [r, c]; if (!estender) ancora = [r, c];
      if (focar) e.focus({ preventScroll: false });
      pintar();
      if (focar && e.select && e.tagName === "INPUT") e.select();
      e.closest("td").scrollIntoView({ block: "nearest", inline: "nearest" });
      if (focar) requestAnimationFrame(fixar);
    };

    // Uma fila por folha. Uma gravação recusada não entra no histórico.
    const undo = $("[data-undo]", barra), redo = $("[data-redo]", barra);
    let fila = Promise.resolve(), pendentes = 0;
    const estado = () => {
      undo.disabled = !desfazer.length || !!pendentes;
      redo.disabled = !refazer.length || !!pendentes;
      opc.estado?.(pendentes);
    };
    const guardados = new Map($$(CTL, corpo).map((el) => [el, el.value]));
    const aplicar = (lista, origem = "editar") => {
      const tarefa = async () => {
        const lote = lista.filter((x) => editavel(x.el) && guardados.get(x.el) !== x.valor);
        if (!lote.length) return false;
        const inverso = lote.map((x) => ({ el: x.el, valor: guardados.get(x.el) }));
        try {
          await opc.aplicar(lote);
          if (origem === "editar") refazer = [];
          else (origem === "desfazer" ? desfazer : refazer).pop();
          const destino = origem === "desfazer" ? refazer : desfazer;
          destino.push(inverso);
          if (destino.length > 30) destino.shift();
          for (const { el, valor, antes } of lote) {
            const posterior = antes !== undefined && el.value !== valor && el.dataset.orig !== valor;
            guardados.set(el, posterior ? valor : el.value);
            if (!posterior) el.dataset.orig = el.value;
          }
          return true;
        } catch (e) {
          inverso.forEach(({ el, valor }, i) => {
            if (lote[i].antes === undefined || el.value === lote[i].valor) el.value = el.dataset.orig = valor;
          });
          EINK.aviso(e.message || "Não foi possível guardar.", true);
          opc.falhou?.();
          return false;
        }
      };
      pendentes++; estado();
      fila = fila.then(tarefa).finally(() => { pendentes--; estado(); });
      return fila;
    };
    const repetir = (repor) => {
      const origem = repor ? refazer : desfazer;
      if (origem.length && !pendentes) aplicar(origem.at(-1), repor ? "refazer" : "desfazer");
    };
    undo.onclick = () => repetir(false); redo.onclick = () => repetir(true); estado();
    if (opc.individual) for (const el of $$(CTL, corpo)) {
      el.dataset.orig = el.value;
      el.onchange = () => {
        const antes = el.dataset.orig, valor = el.value;
        el.dataset.orig = valor;
        aplicar([{ el, antes, valor }]);
      };
    }

    // As letras selecionam toda a coluna. A identificação é estável ao criar mais testes.
    const ocultas = new Map(), mostrar = $("[data-mostrar]", barra);
    const colunas = [...trL.cells].map((th, i) => {
      const el = $(CTL, corpo.rows[0].cells[i]);
      if (!editavel(el)) return null;
      const chave = el.dataset.aval ? "a" + el.dataset.aval : el.dataset.nivel ? "n" + el.dataset.nivel : "q" + el.dataset.item;
      const selecionar = () => {
        if (el.closest("td").hidden) return;
        const c = posDe(el)[1];
        ir(0, c, false); foco = [linhas().length - 1, c]; pintar();
      };
      th.removeAttribute("aria-hidden");
      const b = document.createElement("button");
      b.textContent = letra(i); b.title = "Selecionar a coluna " + letra(i);
      b.onclick = selecionar;
      const pega = document.createElement("span"); pega.className = "fo-largura";
      pega.title = "Arrasta para ajustar a largura";
      th.replaceChildren(b, pega);
      const largura = (w) => {
        const px = Math.max(70, Math.min(w, 500));
        th.style.minWidth = px + "px"; prefs[chave] = px;
      };
      if (prefs[chave]) largura(prefs[chave]);
      pega.onpointerdown = (ev) => {
        ev.preventDefault(); pega.setPointerCapture(ev.pointerId);
        const x = ev.clientX, w = th.offsetWidth;
        pega.onpointermove = (e) => largura(w + (e.clientX - x) * 100 / prefs.zoom);
        pega.onlostpointercapture = () => { pega.onpointermove = null; guardar(); };
      };
      return { th, el, selecionar };
    });
    function ocultar(i) {
      if (!colunas[i] || ocultas.has(i) || colunas.filter(Boolean).length <= ocultas.size + 1) return;
      const grupo = cabeca.rows.length === 3;
      const campos = [trL.cells[i], ...[...corpo.rows].map((tr) => tr.cells[i])];
      let pai;
      if (grupo) {
        const filho = cabeca.rows[2].cells[i - 2];
        campos.push(filho);
        let fim = 2;
        pai = [...cabeca.rows[1].cells].filter((c) => c.classList.contains("crit")).find((c) => {
          c.dataset.total ||= c.colSpan;
          fim += Number(c.dataset.total);
          return i < fim;
        });
        if (pai.colSpan === 1) campos.push(pai); else pai.colSpan--;
      } else campos.push(cabeca.rows[1].cells[i]);
      campos.forEach((c) => { c.hidden = true; });
      ocultas.set(i, () => {
        campos.forEach((c) => { c.hidden = false; });
        if (pai && !campos.includes(pai)) pai.colSpan++;
      });
      mostrar.hidden = false; ancora = foco = null; pintar(); fixar();
    }
    mostrar.onclick = () => {
      for (const restaurar of ocultas.values()) restaurar();
      ocultas.clear(); mostrar.hidden = true; ancora = foco = null; pintar(); fixar();
    };
    const menu = document.createElement("div"); menu.className = "fo-menu"; menu.hidden = true;
    barra.append(menu);
    tabela.oncontextmenu = (ev) => {
      const td = ev.target.closest("td, th");
      if (!td || ![corpo, trL].some((x) => x.contains(td))) return;
      const i = td.cellIndex, col = colunas[i]; if (!col) return;
      ev.preventDefault();
      const alvo = $(CTL, td) || col.el;
      ir(...posDe(alvo), false);
      menu.replaceChildren();
      for (const [titulo, acao] of [
        ["Selecionar coluna " + letra(i), col.selecionar],
        ["Preencher para baixo", () => { const [r, c] = posDe(alvo); ir(r, c, false); foco = [linhas().length - 1, c]; pintar(); preencher(); }],
        ["Ocultar coluna", () => ocultar(i)],
        ["Desfazer", undo.onclick], ["Refazer", redo.onclick]
      ]) {
        const bt = document.createElement("button"); bt.textContent = titulo; bt.className = "sec";
        bt.disabled = titulo === "Ocultar coluna" && colunas.filter(Boolean).length <= ocultas.size + 1;
        bt.onclick = () => { menu.hidden = true; acao(); }; menu.append(bt);
      }
      menu.hidden = false; menu.style.left = Math.max(0, Math.min(ev.clientX, innerWidth - menu.offsetWidth)) + "px";
      menu.style.top = Math.max(0, Math.min(ev.clientY, innerHeight - menu.offsetHeight)) + "px";
      menu.querySelector("button").focus();
    };
    menu.onfocusout = (e) => { if (!menu.contains(e.relatedTarget)) menu.hidden = true; };
    menu.onkeydown = (e) => { if (e.key === "Escape") { menu.hidden = true; ir(...foco, false); } };
    function preencher() {
      const [r, fim, c, ate] = limites(), lote = [];
      for (let j = c; j <= ate; j++) for (let n = r + 1; n <= Math.max(fim, r + 1); n++) {
        const el = ctl(n, j);
        if (el) lote.push({ el, valor: ctl(r, j).value });
      }
      if (!lote.some((x) => x.el.value && x.el.value !== x.valor) || confirm("Substituir as notas já preenchidas na seleção?")) aplicar(lote);
    }
    const puxador = document.createElement("span");
    puxador.className = "fo-puxador"; puxador.title = "Arrasta para preencher para baixo";
    puxador.onmousedown = (e) => {
      e.stopPropagation(); e.preventDefault();
      const [r, c] = foco;
      ancora = [r, c];
      const mover = (ev) => {
        const tr = ev.target.closest("tbody tr"), fim = linhas().indexOf(tr);
        if (fim >= r) { foco = [fim, c]; pintar(); }
      };
      document.addEventListener("mousemove", mover);
      document.addEventListener("mouseup", () => {
        document.removeEventListener("mousemove", mover);
        if (foco[0] > r) preencher();
      }, { once: true });
    };
    // Rato
    corpo.addEventListener("mousedown", (ev) => {
      if (ev.button !== 0) return;
      const el = ev.target.closest("td") && $(CTL, ev.target.closest("td")); if (!el) return;
      const [r, c] = posDe(el);
      if (ev.shiftKey && ancora) { ev.preventDefault(); foco = [r, c]; pintar(); return; }
      ancora = [r, c]; foco = [r, c]; pintar(); corpo.dataset.arrasta = "1";
      document.addEventListener("mouseup", () => {
        delete corpo.dataset.arrasta;
        if (foco && ancora && (foco[0] !== ancora[0] || foco[1] !== ancora[1])) ctl(...foco)?.focus({ preventScroll: true });
      }, { once: true });
    });
    corpo.addEventListener("mouseover", (ev) => {
      if (corpo.dataset.arrasta !== "1" || !(ev.buttons & 1)) return;
      const td = ev.target.closest("td"), el = td && $(CTL, td); if (!el) return;
      const [r, c] = posDe(el); if (r === foco[0] && c === foco[1]) return;
      foco = [r, c]; pintar(); getSelection().removeAllRanges(); if (document.activeElement && document.activeElement.blur && (r !== ancora[0] || c !== ancora[1])) document.activeElement.blur();
    });

    corpo.addEventListener("focusin", (ev) => { const el = ev.target.closest && ev.target.matches(CTL) ? ev.target : null; if (!el) return; el.dataset.orig = el.value; const [r, c] = posDe(el); if (!foco || foco[0] !== r || foco[1] !== c || (limites() && ancora[0] === foco[0] && ancora[1] === foco[1])) { foco = [r, c]; if (!ancora || !corpo.dataset.arrasta) ancora = [r, c]; pintar(); } });

    // Teclado
    corpo.addEventListener("keydown", (ev) => {
      const el = ev.target; if (!el.matches || !el.matches(CTL)) return;
      const [r, c] = foco || posDe(el), multi = limites() && (ancora[0] !== foco[0] || ancora[1] !== foco[1]);
      const mod = ev.ctrlKey || ev.metaKey, k = ev.key;
      const noFimTexto = el.tagName !== "INPUT" || (el.selectionStart === el.selectionEnd && el.selectionEnd === el.value.length) || (el.selectionStart === 0 && el.selectionEnd === el.value.length);
      const noInicioTexto = el.tagName !== "INPUT" || (el.selectionStart === 0 && el.selectionEnd === 0) || (el.selectionStart === 0 && el.selectionEnd === el.value.length);
      const mover = (dr, dc) => { ev.preventDefault(); let destino = c + dc;
        while (dc && destino >= 0 && destino < nCol() && !editavel(ctl(r, destino))) destino += dc;
        ir(r + dr, destino, ev.shiftKey); };
      if (k === "Tab") {
        const campos = $$(CTL, corpo).filter((e) => editavel(e) && !e.closest("td").hidden);
        const destino = campos[campos.indexOf(el) + (ev.shiftKey ? -1 : 1)];
        if (destino) { ev.preventDefault(); ir(...posDe(destino), false); }
        return;
      }
      if (k === "ArrowDown") return mover(1, 0);
      if (k === "ArrowUp") return mover(-1, 0);
      if (k === "ArrowRight" && (noFimTexto || ev.shiftKey)) return mover(0, 1);
      if (k === "ArrowLeft" && (noInicioTexto || ev.shiftKey)) return mover(0, -1);
      if (k === "Enter") { ev.preventDefault(); if (el.tagName === "INPUT") el.blur(); return ir(r + (ev.shiftKey ? -1 : 1), c, false); }
      if (k === "Escape") { if (el.dataset.orig !== undefined) el.value = el.dataset.orig; ancora = foco = [r, c]; pintar(); return; }
      if (k === "Home" && mod) { ev.preventDefault(); return ir(0, 0, ev.shiftKey); }
      if (k === "End" && mod) { ev.preventDefault(); return ir(linhas().length - 1, nCol() - 1, ev.shiftKey); }
      if ((k === "Delete" || k === "Backspace") && multi) { ev.preventDefault(); return aplicar(selecionados().flat().filter(Boolean).map((e) => ({ el: e, valor: "" }))); }
      if (mod && k.toLowerCase() === "d") { ev.preventDefault(); return preencher(); }
      if (mod && ["z", "y"].includes(k.toLowerCase()) && el.value === el.dataset.orig) {
        ev.preventDefault(); return repetir(k.toLowerCase() === "y" || ev.shiftKey);
      }
      if (mod && (k === "a" || k === "A") && multi) { ev.preventDefault(); ancora = [0, 0]; foco = [linhas().length - 1, nCol() - 1]; pintar(); }
    });

    // Copiar e colar (texto separado por tabulações, como no Excel)
    corpo.addEventListener("copy", (ev) => {
      const L = limites(); if (!L) return;
      if (L[0] === L[1] && L[2] === L[3] && ev.target.selectionEnd > ev.target.selectionStart) return;
      ev.preventDefault(); ev.clipboardData.setData("text/plain", selecionados().map((l) => l.map((e) => (e ? e.value : "")).join("\t")).join("\n"));
    });
    corpo.addEventListener("cut", (ev) => {
      const L = limites(); if (!L || (L[0] === L[1] && L[2] === L[3])) return;
      ev.preventDefault(); ev.clipboardData.setData("text/plain", selecionados().map((l) => l.map((e) => (e ? e.value : "")).join("\t")).join("\n"));
      aplicar(selecionados().flat().filter(Boolean).map((e) => ({ el: e, valor: "" })));
    });
    corpo.addEventListener("paste", async (ev) => {
      const el = ev.target; if (!el.matches || !el.matches(CTL)) return;
      const texto = (ev.clipboardData.getData("text/plain") || "").replace(/\r/g, "").replace(/\n$/, "");
      if (!texto) return;
      const grelha = texto.split("\n").map((l) => l.split("\t"));
      const unica = grelha.length === 1 && grelha[0].length === 1;
      const L = limites() || [...posDe(el), ...posDe(el)].slice(0, 4);
      const multi = limites() && (ancora[0] !== foco[0] || ancora[1] !== foco[1]);
      if (unica && !multi && !opc.rever) return; // colagem normal dentro de uma só célula
      ev.preventDefault();
      const r0 = multi ? L[0] : foco[0], c0 = multi ? L[2] : foco[1], alt = [];
      if (ocultas.size && grelha.some((l) => l.length > 1)) return EINK.aviso("Mostra as colunas ocultas antes de colar várias colunas.", true);
      if (grelha.length + r0 > linhas().length || grelha.some((l) => l.length + c0 > nCol())) return EINK.aviso("O bloco ultrapassa a área editável.", true);
      if (unica) { selecionados().flat().forEach((e) => e && alt.push({ el: e, valor: grelha[0][0].trim() })); }
      else grelha.forEach((l, i) => l.forEach((v, j) => { const e = ctl(r0 + i, c0 + j); if (e) alt.push({ el: e, valor: v.trim() }); }));
      // O select só aceita valores que existem; os outros ficam de fora.
      if (alt.some((x) => x.valor && !editavel(x.el))) return EINK.aviso("Há notas calculadas pela grelha na seleção.", true);
      const boas = alt.filter((x) => x.valor && x.valor !== x.el.value).filter((x) => x.el.tagName !== "SELECT" || [...x.el.options].some((o) => o.value === x.valor || o.text === x.valor));
      boas.forEach((x) => { if (x.el.tagName === "SELECT") x.valor = [...x.el.options].find((o) => o.value === x.valor || o.text === x.valor).value; });
      if (!boas.length) return EINK.aviso("Não há alterações.");
      if (opc.rever && !(await opc.rever(boas))) return;
      if (await aplicar(boas)) EINK.aviso(boas.length + " célula(s) preenchida(s).");
    });
    return { ir: (el) => { if (el.closest("td").hidden) mostrar.click(); ir(...posDe(el), false); }, pronto: () => fila, fixar };
  };
})();
