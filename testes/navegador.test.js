"use strict";
// Teste no navegador (Chromium, via Playwright): percorre os ecrãs principais como um docente e como um aluno e falha se houver
// erros de JavaScript ou pedidos falhados. Se o Playwright ou o Chromium não existirem, o teste é saltado (não falha).
const test = require("node:test");
const assert = require("node:assert");
const os = require("node:os");
const { criarServidor } = require("../server");

let chromium = null;
try { ({ chromium } = require("playwright")); } catch { /* sem Playwright */ }

test("navegador: percurso do docente, do administrador e dos alunos", { skip: !chromium && "Playwright não está instalado", timeout: 120000 }, async (t) => {
  let browser;
  try { browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined }); } catch (e) { t.skip("Chromium indisponível: " + e.message.split("\n")[0]); return; }
  const { servidor } = criarServidor({ DB_FILE: ":memory:", DATA_DIR: os.tmpdir() + "/eink-nav", SEGREDO: "teste", DEV_LOGIN: "1", ADMIN_USERS: "admin@escola.pt", BASE_URL: "http://localhost" });
  await new Promise((r) => servidor.listen(0, r));
  const base = "http://127.0.0.1:" + servidor.address().port;
  t.after(async () => { await browser.close(); servidor.close(); });

  const erros = [];
  const vigiar = (page, quem) => {
    page.setDefaultTimeout(15000);
    page.on("pageerror", (e) => erros.push(`${quem}: ${e.message}`));
    // Um 409 faz parte de um fluxo normal (pede confirmação antes de apagar notas), por isso não conta como erro.
    // Os 404 contam-se pelo endereço (a consola não o diz). Um jogo que acabou responde 404 ao telemóvel que ainda pergunta por ele: é o esperado.
    page.on("response", (r) => { if (r.status() === 404 && !/\/j\/api\/\d+/.test(r.url())) erros.push(`${quem}: 404 em ${r.url()}`); });
    page.on("console", (m) => { if (m.type() === "error" && !/status of 40[49]/.test(m.text()) && !(quem === "docente local" && /status of 401/.test(m.text()))) erros.push(`${quem}: ${m.text()}`); });
    page.on("dialog", (d) => (d.type() === "prompt" ? d.accept(d.defaultValue()) : d.accept())); // confirmações e pedidos de texto (aceita o valor sugerido)
  };
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage(); vigiar(p, "docente");
  const ir = async (hash, seletor) => { await p.goto(`${base}/#${hash}`); await p.waitForSelector(seletor); };

  // Entrada e painel
  await p.goto(`${base}/auth/entrar?dev=admin@escola.pt`);
  await p.waitForSelector(".cartoes");
  // A ajuda só aparece a pedido.
  await p.waitForTimeout(1400);
  assert.strictEqual(await p.locator("dialog.tut-dlg, .guia-pop").count(), 0);
  await p.click("#nav-tutorial");
  await p.waitForSelector("dialog.tut-dlg[open]");
  assert.ok((await p.textContent(".tut-dlg h2")).includes("Bem-vindo"), "abre na capa");
  await p.click("#tut-seg"); assert.match(await p.textContent(".tut-passo"), /Passo 1 de 9/);
  await p.keyboard.press("ArrowRight"); assert.match(await p.textContent(".tut-passo"), /Passo 2 de 9/);
  await p.waitForFunction(() => { const i = document.querySelector(".tut-fig img"); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 8000 }); // a imagem do passo carrega
  await p.keyboard.press("Escape"); await p.waitForFunction(() => !document.querySelector("dialog.tut-dlg"));
  await p.reload(); await p.waitForSelector(".cartoes"); await p.waitForTimeout(1200);
  assert.ok(!(await p.$("dialog.tut-dlg")), "depois de fechado, não volta a aparecer sozinho");
  await p.click("#nav-tutorial"); await p.waitForSelector("dialog.tut-dlg[open]"); await p.click(".tut-x"); await p.waitForFunction(() => !document.querySelector("dialog.tut-dlg"));
  await p.click("#nav-guia");
  await p.waitForSelector(".guia-pop", { timeout: 8000 });
  assert.match(await p.textContent(".guia-pop"), /Faz assim/, "diz o que fazer e onde clicar");
  assert.ok(await p.evaluate(() => { const a = document.querySelector(".guia-anel").getBoundingClientRect(); return a.width > 10 && a.height > 10; }), "o realce está sobre um elemento");
  await p.keyboard.press("Escape"); await p.waitForFunction(() => !document.querySelector(".guia-pop"));
  await p.click("#nav-guia"); await p.waitForSelector(".guia-pop"); await p.click(".guia-ajuda"); await p.waitForSelector("#aj-q");
  assert.equal(await p.locator(".guia-pop").count(), 0);
  // Ajuda «como se faz»: procura, passos e «Mostrar-me no ecrã», que abre o ecrã certo com o guia no passo pedido (mesmo com os guias desligados)
  await p.waitForSelector("#aj-q");
  await p.fill("#aj-q", "temporizador"); assert.strictEqual(await p.locator(".aj-item:not([hidden])").count(), 1, "a procura deixa só a resposta certa");
  assert.ok(await p.locator(".aj-item:not([hidden])").evaluate((d) => d.open && d.querySelectorAll("ol li").length >= 2), "abre com os passos");
  await p.click(".aj-item:not([hidden]) .aj-mostrar"); await p.waitForSelector(".guia-pop", { timeout: 8000 });
  assert.strictEqual(await p.evaluate(() => location.hash), "#/temporizador");
  assert.match(await p.textContent(".guia-pop h3"), /Projetar/, "o guia abre no passo pedido");
  await p.keyboard.press("Escape"); await p.waitForFunction(() => !document.querySelector(".guia-pop"));
  await p.goto(base + "/#/ajuda"); await p.waitForSelector("#aj-q"); await p.fill("#aj-q", "zzzz"); assert.ok(await p.isVisible("#aj-vazio"), "sem resultados, diz o que fazer");
  await p.goto(base + "/#/"); await p.waitForSelector(".cartoes");
  const cartoes = await p.locator(".cartao").allTextContents();
  assert.ok(cartoes.some((c) => c.includes("Sondagem")) && cartoes.some((c) => c.includes("Quizzes")));
  assert.ok(!cartoes.some((c) => /ruído/i.test(c)), "o medidor de ruído foi retirado");

  // Tema: automático → claro → escuro → automático
  const tema = () => p.evaluate(() => document.documentElement.getAttribute("data-tema"));
  assert.strictEqual(await tema(), null);
  assert.strictEqual(await p.getAttribute(".tema-switch", "aria-checked"), "false", "sem escolha segue o sistema (claro no teste)");
  await p.click(".tema-switch"); assert.strictEqual(await tema(), "escuro"); assert.strictEqual(await p.getAttribute(".tema-switch", "aria-checked"), "true");
  await p.click(".tema-switch"); assert.strictEqual(await tema(), "claro"); assert.strictEqual(await p.getAttribute(".tema-switch", "aria-checked"), "false");
  await p.click(".tema-auto"); assert.strictEqual(await tema(), null);

  // Contas locais: o administrador cria uma, o docente entra com ela e é obrigado a mudar a palavra-passe
  await ir("/admin", "#f-local");
  await p.fill("#f-local [name=utilizador]", "rui.local"); await p.fill("#f-local [name=nome]", "Rui Local"); await p.click("#f-local button");
  await p.waitForSelector("#cred-senha");
  const senhaLocal = await p.textContent("#cred-senha");
  const pl = await (await browser.newContext()).newPage(); vigiar(pl, "docente local");
  await pl.goto(`${base}/entrar.html`);
  // Slideshow: ampliar a captura (versão grande), passar à seguinte com a seta e fechar com Esc
  await pl.click("#sl-ampliar"); await pl.waitForSelector("#lb[open]");
  assert.match(await pl.getAttribute("#lb-img", "src"), /slide-1-g\.jpg/);
  await pl.keyboard.press("ArrowRight"); assert.match(await pl.getAttribute("#lb-img", "src"), /slide-2-g\.jpg/);
  assert.match(await pl.textContent("#lb-legenda"), /2 de 4/);
  await pl.keyboard.press("Escape"); await pl.waitForFunction(() => !document.getElementById("lb").open);
  await pl.click("#local summary"); await pl.waitForSelector("#f-local");
  await pl.fill("#f-local [name=utilizador]", "rui.local"); await pl.fill("#f-local [name=senha]", "errada1234"); await pl.click("#f-local button");
  await pl.waitForFunction(() => /errados/.test(document.getElementById("erro-local").textContent));
  await pl.fill("#f-local [name=senha]", senhaLocal); await pl.click("#f-local button");
  await pl.waitForSelector("#f-senha");
  await pl.fill("[name=atual]", senhaLocal); await pl.fill("[name=nova]", "palavraNova2026"); await pl.fill("[name=nova2]", "palavraNova2026"); await pl.click("#f-senha button");
  await pl.waitForSelector(".cartoes");
  await pl.context().close();
  await ir("/correio", "text=Email e avisos");

  // Aviso de versão nova: se o servidor diz outra versão, aparece a faixa com «Atualizar agora»
  await p.route("**/api/versao", (r) => r.fulfill({ json: { versao: "99.0.0", data: "2099-01-01 00:00", tipo: "novidade", itens: ["Coisa nova para ver."] } }));
  await p.evaluate(() => EINK.verificarVersao()); await p.waitForSelector(".nova-versao.nova #nv-atualizar");
  assert.match(await p.textContent(".nova-versao.nova"), /99\.0\.0/);
  await p.click("#nv-depois"); assert.strictEqual(await p.locator(".nova-versao").count(), 0);
  await p.unroute("**/api/versao");
  // Versão beta e sugestões: a faixa e o botão estão sempre visíveis e o envio funciona
  assert.ok(await p.isVisible(".beta-faixa"), "faixa «Versão beta» visível");
  assert.match(await p.textContent(".beta-faixa"), /Versão beta/);
  assert.ok(await p.isVisible(".sug-botao"), "botão das sugestões visível");
  await p.click(".sug-botao"); await p.waitForSelector(".sug-dlg[open]");
  await p.fill("#sug-texto", "Gostava de poder exportar a pauta para PDF."); await p.click("#sug-enviar");
  await p.waitForFunction(() => !document.querySelector(".sug-dlg"));
  // Turma, alunos colados do Excel, teste e nota
  await ir("/turmas", "#f-turma");
  await p.fill("#f-turma [name=nome]", "7.º A"); await p.fill("#f-turma [name=ano_letivo]", "2026/2027"); await p.selectOption("#f-turma [name=ano]", "7");
  await p.click("#f-turma button"); await p.waitForSelector("#f-alunos");
  await p.fill("#f-alunos textarea", "1\tAna Silva\tana@x.pt\n2\tBruno Costa\t\n3\tCarla Mendes");
  await p.click("#f-alunos button"); await p.waitForSelector("text=Carla Mendes");
  // Fotografias da turma num só PDF: o nome por baixo de cada fotografia liga-a ao aluno (a lista está noutra ordem)
  {
    const turmaUrl = p.url(), g = await (await browser.newContext()).newPage();
    const cx = ["#0f766e", "#b4532a", "#6b4e9b"].map((c) => `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='400'><rect width='300' height='400' fill='${c}'/><circle cx='150' cy='150' r='70' fill='#f3e6d8'/></svg>`);
    const html = `<body style="margin:30px;font-family:Arial"><div style="display:grid;grid-template-columns:repeat(3,180px);gap:36px 40px">${["Carla Mendes", "Ana Silva", "Bruno Costa"].map((n, i) => `<div style="text-align:center"><img src="data:image/svg+xml;base64,${Buffer.from(cx[i]).toString("base64")}" width="150" height="200"><div style="font-size:15px">${n}</div></div>`).join("")}</div></body>`;
    await g.setContent(html); const pdf = await g.pdf({ format: "A4" }); await g.context().close();
    await p.click("#tu-add"); await p.waitForSelector("#fotos-pdf"); await p.click("#fotos-pdf summary");
    await p.setInputFiles("#f-fotos-pdf", { name: "turma.pdf", mimeType: "application/pdf", buffer: pdf });
    await p.waitForSelector("#fotos-pdf-ok", { timeout: 60000 });
    const lig = await p.evaluate(() => [...document.querySelectorAll("#fotos-pdf-res tbody tr")].map((tr) => tr.children[2].textContent.trim().split(" certeza")[0] + ">" + tr.querySelector("select").selectedOptions[0].textContent.trim()));
    assert.deepStrictEqual(lig.sort(), ["Ana Silva>1 Ana Silva", "Bruno Costa>2 Bruno Costa", "Carla Mendes>3 Carla Mendes"]);
    await p.click("#fotos-pdf-ok"); await p.waitForFunction(() => document.querySelectorAll("img.foto, .foto img, img[src^='data:image/jpeg']").length >= 3 || !document.querySelector("#fotos-pdf-ok"), null, { timeout: 15000 });
    await p.goto(turmaUrl); await p.waitForSelector("text=Carla Mendes");
  }
  // Turma como centro de gestão: cartões, procura, ficha do aluno com observação privada, dados e saída da turma
  await p.waitForSelector(".tu-cartao"); assert.strictEqual(await p.locator(".tu-cartao").count(), 3);
  assert.ok(await p.locator(".tu-cartao img.foto-ch").count() >= 1, "os cartões mostram as fotografias");
  await p.fill("#tu-q", "bruno"); assert.strictEqual(await p.locator(".tu-cartao").count(), 1); await p.fill("#tu-q", "");
  await p.selectOption("#tu-filtro", "semnotas"); assert.strictEqual(await p.locator(".tu-cartao").count(), 3);
  await p.click("#tu-selecionar"); await p.click(".tu-cartao >> nth=0"); assert.match(await p.textContent("#tu-lote-n"), /1 selecionado/); await p.click("#tu-selecionar");
  await p.click(".tu-cartao:has-text('Bruno Costa') .tu-abre"); await p.waitForSelector("#f-obs");
  assert.match(await p.textContent(".fi-topo"), /2 de 3/);
  await p.fill("#f-obs textarea", "Falei com a encarregada de educação."); await p.click("#f-obs button"); await p.waitForSelector(".fi-obs-lista li p");
  assert.match(await p.textContent(".fi-obs-lista"), /Falei com a encarregada/);
  await p.click("#fi-editar"); await p.fill("#f-dados [name=nome]", "Bruno Miguel Costa"); await p.click("#f-dados button"); await p.waitForSelector("h1:has-text('Bruno Miguel Costa')");
  await p.click("#fi-sair"); await p.waitForSelector("#tu-sairam"); assert.strictEqual(await p.locator(".tu-cartao").count(), 2, "quem saiu deixa de estar nos cartões");
  await p.click("#tu-sairam summary"); await p.click("[data-voltar]"); await p.waitForFunction(() => document.querySelectorAll(".tu-cartao").length === 3);
  assert.match(await p.textContent(".tu-cartao:has-text('Bruno Miguel Costa')"), /1 observação/);
  for (const sep of ["Intercalares", "Aula", "Definições", "Pauta"]) { await p.click(`.tu-sep a:has-text('${sep}')`); await p.waitForSelector(`.tu-sep a[aria-current]:has-text('${sep}')`); }
  await p.click("a:has-text('Abrir pauta') >> nth=0"); await p.waitForSelector("#f-aval", { state: "attached" }); await p.waitForSelector(".pq-simples"); await p.click("#pq-novo");
  await p.fill("#f-aval [name=titulo]", "Teste 1"); await p.fill("#f-aval [name=maximo]", "20"); await p.click("#f-aval button");
  await p.waitForSelector("input.nota"); await p.waitForTimeout(500); // a pauta ainda se redesenha depois do primeiro aparecimento
  for (let t = 0; t < 3; t++) { // a pauta pode redesenhar-se logo a seguir a abrir e perder o que se escreveu: repete
    await p.fill("input.nota >> nth=0", "15"); await p.press("input.nota >> nth=0", "Tab");
    try { await p.waitForFunction(() => document.querySelector('[data-c="final"]').textContent.startsWith("75"), null, { timeout: 4000 }); break; } catch (e) { if (t === 2) throw e; }
  }
  await p.click('[data-c="final"] >> nth=0'); await p.waitForSelector(".pq-dlg");
  assert.match(await p.textContent(".pq-dlg"), /75/); await p.click("[data-fechar]");
  await p.click("#pq-falta");
  assert.ok(await p.evaluate(() => document.activeElement.matches("input.nota") && !document.activeElement.value));
  await p.click(".folha-letras button >> nth=0");
  assert.ok(await p.locator(".fo-sel").count() > 1);
  await p.click("input[data-aval] >> nth=0");
  await p.evaluate(() => {
    const dt = new DataTransfer(); dt.setData("text/plain", "14\n13");
    document.activeElement.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
  });
  await p.click("#pq-aplicar"); await p.waitForFunction(() => document.querySelector("input[data-aval]").value === "14");
  await p.click("[data-undo]"); await p.waitForFunction(() => document.querySelector("input[data-aval]").value === "15");
  await p.click("[data-redo]"); await p.waitForFunction(() => document.querySelector("input[data-aval]").value === "14");
  await p.click("[data-undo]"); await p.waitForFunction(() => document.querySelector("input[data-aval]").value === "15");
  await p.click("#pq-barra [data-modo]"); await p.waitForSelector(".pq:not(.pq-simples)");
  // Comportamento: lançar, recarregar a pauta (já com o valor guardado) e continuar a abrir
  await p.fill("input[data-nivel] >> nth=0", "4"); await p.press("input[data-nivel] >> nth=0", "Tab");
  await p.waitForFunction(() => document.querySelector('[data-c="nivel"]').textContent.trim() !== "");
  await p.reload(); await p.waitForSelector("input[data-nivel]");
  assert.strictEqual(await p.inputValue("input[data-nivel] >> nth=0"), "4", "o comportamento lançado volta a aparecer ao reabrir a pauta");

  // Grelha do teste: 5 questões de 10 pontos, e pontuações
  // O caminho para a grelha está à vista: cartão do teste por cima da pauta e botão na coluna
  assert.match(await p.textContent("#te-faixa .te-cartao"), /Teste 1/);
  assert.match(await p.textContent("th.col-av .av-grelha"), /Criar grelha/);
  const hrefGrelha = await p.getAttribute("th.col-av a.av-grelha", "href");
  await ir(hrefGrelha.replace(/^#/, ""), "#f-rapido");
  assert.match(await p.textContent(".ig-grelha .ig-passo.ativo"), /Questões e cotações/, "os passos dizem onde se está");
  await p.fill("#f-rapido [name=n]", "5"); await p.fill("#f-rapido [name=total]", "50"); await p.click("#f-rapido button");
  await p.waitForSelector(".g-nota");
  assert.strictEqual(await p.locator("th.th-q").count(), 5, "a grelha fica feita com as 5 questões");
  assert.match(await p.textContent(".ig-grelha .ig-passo.feito"), /5 questões, 50 pontos/);
  // Página «Testes»: o cartão diz o passo, e «+ Novo teste» cria um teste e abre logo a grelha
  await p.click(".pq-mais summary"); await p.click("#nav-testes"); await p.waitForSelector(".te-cartao");
  assert.match(await p.textContent(".te-cartao[data-teste] .te-estado"), /falta corrigir/);
  assert.match(await p.textContent(".te-cartao .te-abrir"), /Corrigir na grelha/);
  await p.click("#te-novo"); await p.waitForSelector("#f-teste");
  await p.fill("#f-teste [name=titulo]", "Ficha 2"); await p.click("#f-teste button");
  await p.waitForSelector("#f-rapido"); assert.match(await p.textContent("h1"), /Ficha 2/);
  await p.click("a:has-text('← Testes')"); await p.waitForFunction(() => document.querySelectorAll(".te-cartao").length === 2);
  assert.match(await p.textContent(".te-cartao:has-text('Ficha 2') .te-abrir"), /Criar a grelha de correção/);
  // Percentagens: com dois testes aparece o botão no cabeçalho do critério; a soma tem de dar 100 %
  await p.click(".te-cartao:has-text('Teste 1') a:has-text('Ver na pauta')"); await p.waitForSelector("button.pesos-bt");
  assert.match(await p.textContent("th.col-av .av-vale"), /vale 50 %/);
  await p.click("button.pesos-bt"); await p.waitForSelector("#f-pesos");
  await p.fill(".pesos-in >> nth=0", "70"); assert.ok(await p.isDisabled("#pesos-ok"), "com 120 % não se guarda"); assert.match(await p.textContent("#pesos-total"), /Passa 20/);
  await p.fill(".pesos-in >> nth=1", "30"); assert.match(await p.textContent("#pesos-total"), /100 % ✓/);
  await p.click("#pesos-ok"); await p.waitForFunction(() => !document.querySelector(".pesos-dlg") && /vale 70 %/.test((document.querySelector("th.col-av .av-vale") || {}).textContent || ""));
  await p.click(".pq-mais summary"); await p.click("#nav-testes"); await p.waitForSelector(".te-cartao"); assert.match(await p.textContent(".te-cartao:has-text('Teste 1') .te-vale"), /Vale 70 %/);
  await p.click(".te-cartao:has-text('Teste 1') .te-abrir"); await p.waitForSelector(".g-nota");
  await p.fill(".g-nota >> nth=0", "8"); await p.press(".g-nota >> nth=0", "Tab");
  await p.waitForFunction(() => document.querySelector('[data-t="total"]').textContent === "8");

  // Folha ao estilo do Excel: setas, Enter, colar um bloco do Excel e desfazer
  await p.waitForSelector("table.folha .folha-letras");
  await p.click(".g-nota >> nth=0"); await p.keyboard.press("ArrowDown");
  assert.equal(await p.evaluate(() => document.activeElement.dataset.aluno), await p.evaluate(() => document.querySelectorAll(".g-nota")[5].dataset.aluno), "a seta para baixo passa ao aluno seguinte");
  await p.click(".g-nota >> nth=0");
  await p.evaluate(() => { const dt = new DataTransfer(); dt.setData("text/plain", "5\t6\n7\t8"); document.activeElement.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true })); });
  await p.waitForFunction(() => document.querySelector('[data-t="total"]').textContent === "11"); // 5+6 na 1.ª linha (as outras ficam a 0)
  assert.equal(await p.inputValue(".g-nota >> nth=1"), "6");
  await p.click(".g-nota >> nth=0"); await p.keyboard.press("Control+z");
  await p.waitForFunction(() => document.querySelector('[data-t="total"]').textContent === "8" || document.querySelector('[data-t="total"]').textContent === "");

  // Intercalares e sugestão de texto
  const idPeriodo = (await p.url()).includes("grelha") ? await p.evaluate(() => document.querySelector("a[href^='#/pauta/']").getAttribute("href").split("/").pop()) : "";
  await ir(`/intercalares/${idPeriodo}`, "[data-sug]");
  await p.click("[data-sug] >> nth=0"); await p.waitForSelector(".dlg-sug");
  await p.selectOption("select[data-c=empenho]", "5"); await p.selectOption("select[data-c=assiduidade]", "4");
  assert.match(await p.inputValue("#sug-texto"), /^Ana /);
  await p.click("#sug-usar"); await p.waitForFunction(() => !document.querySelector(".dlg-sug"));
  await p.waitForFunction(() => document.querySelector("textarea[data-t]").value.startsWith("Ana "));

  // Ferramentas de sala
  await ir("/temporizador", "#rel"); await p.click("#ini"); await p.waitForFunction(() => document.getElementById("rel").textContent !== "05:00");
  await ir("/sorteio", "#um"); await p.click("#um"); await p.waitForFunction(() => document.getElementById("res").textContent !== "–");
  // Modo projetor: esconde o cabeçalho e o que é só do docente; sai com o mesmo botão
  await p.click("[data-projetar]"); await p.waitForFunction(() => document.body.classList.contains("projetar"));
  assert.ok(!(await p.isVisible(".topo")) && !(await p.isVisible(".tempo-opc")), "no projetor não aparece o cabeçalho nem as opções");
  await p.click("[data-projetar]"); await p.waitForFunction(() => !document.body.classList.contains("projetar"));
  // Sala de aula: as três categorias e as favoritas
  await ir("/sala", ".sala-comecar"); assert.strictEqual(await p.locator(".sala-cat").count(), 3);
  assert.ok((await p.locator(".sala-cat .cartao").count()) >= 16, "todas as atividades estão na biblioteca");
  // Chamada: um toque marca a falta e guarda sozinho
  await ir("/chamada", ".ch-al"); await p.click(".ch-al >> nth=0");
  await p.waitForFunction(() => document.querySelector(".ch-al.est-F") && /Guardado/.test(document.getElementById("ch-estado").textContent), null, { timeout: 8000 });
  // O sorteio não escolhe quem faltou hoje
  await ir("/sorteio", "#um"); for (let i = 0; i < 4; i++) { await p.click("#um"); await p.waitForFunction(() => !document.getElementById("um").disabled); assert.doesNotMatch(await p.textContent("#res"), /Ana Silva/, "quem faltou não sai no sorteio"); }
  // Começar a aula: plano de hoje e lembretes da turma
  await ir("/aula", "#au-plano"); await p.selectOption("#au-f [name=tipo]", "sorteio"); await p.click("#au-f button");
  await p.waitForSelector("#au-plano a[href='#/sorteio']");
  await p.fill("#au-lem [name=t]", "Recolher as autorizações"); await p.click("#au-lem button:has-text('Acrescentar')"); await p.waitForSelector(".lem-lista li:has-text('Recolher')");
  await ir("/listas", ".lem-lista"); assert.match(await p.textContent(".lem-lista"), /Recolher/, "as antigas listas abrem os lembretes da turma");
  // Registo de participação: um toque no aluno e outro no tipo
  await ir("/participacao", ".pa-al"); await p.click(".pa-al >> nth=0"); await p.click("[data-tipo] >> nth=0"); await p.waitForSelector(".pa-al .pa-pos");
  // Atividades sem telemóvel
  await ir("/placar", "#pl-f"); await p.click("#pl-f button"); await p.waitForSelector(".pl-eq"); await p.click(".pl-eq [data-d='1'] >> nth=0");
  await p.waitForFunction(() => [...document.querySelectorAll(".pl-pontos")].some((x) => x.textContent.trim() === "1"));
  await ir("/roda", "#ro-f"); await ir("/tarefa", "#ta-modo"); await ir("/cartoes", "#ct-imp");
  await ir("/mapa", ".m-lugar"); await p.click("#m-acaso");
  await p.waitForFunction(() => document.querySelectorAll(".m-lugar.ocup").length === 3);
  await ir("/quadros", "#f-quadro"); await p.click("#f-quadro button"); await p.waitForSelector("#q-nota"); await p.click("#q-nota"); await p.waitForSelector(".q-nota");

  // Sondagem: o aluno vota num segundo navegador, sem sessão
  await ir("/sondagens", "#f-sond");
  await p.fill("#f-sond [name=pergunta]", "Qual app usas mais?"); await p.click("#s-simnao"); await p.click("#f-sond button:not([type=button])");
  await p.waitForSelector(".s-codigo");
  const codigo = (await p.textContent(".s-codigo")).trim();
  const aluno = await (await browser.newContext({ viewport: { width: 390, height: 780 } })).newPage(); vigiar(aluno, "aluno");
  await aluno.goto(`${base}/s/${codigo}`); await aluno.waitForSelector(".op-publica"); await aluno.click(".op-publica >> nth=0"); await aluno.waitForSelector(".grande-msg");
  await p.waitForFunction(() => /^1 votos/.test(document.getElementById("s-contador").textContent), null, { timeout: 8000 });

  // Mural: o aluno escreve uma ideia e ela aparece no ecrã do docente
  await ir("/mural", "#f-mural"); await p.fill("#f-mural [name=pergunta]", "O que já sabes?"); await p.click("#f-mural button"); await p.waitForSelector(".s-codigo");
  const cMural = (await p.textContent(".s-codigo")).trim();
  await aluno.goto(`${base}/s/${cMural}`); await aluno.fill("textarea[name=texto]", "As plantas fazem fotossíntese"); await aluno.click("button.grande"); await aluno.waitForSelector(".mu-nota-p");
  await p.waitForSelector(".mu-nota:has-text('fotossíntese')", { timeout: 8000 });
  // Bilhete de saída: escala e texto; o docente vê a média
  await ir("/bilhete", "#f-bil"); await p.click("#f-bil button"); await p.waitForSelector(".s-codigo");
  const cBil = (await p.textContent(".s-codigo")).trim();
  await aluno.goto(`${base}/s/${cBil}`); await aluno.click(".bi-botoes label >> nth=3"); await aluno.fill("textarea >> nth=0", "Frações"); await aluno.click("button.grande"); await aluno.waitForSelector("text=bilhete foi entregue");
  await p.waitForFunction(() => /média de 1/.test(document.getElementById("bi-res").textContent), null, { timeout: 8000 });

  // Quiz ao vivo: modelo do tic, sala, um aluno entra e responde
  await ir("/quizzes", "[data-mod]"); await p.click("[data-mod] >> nth=0"); await p.waitForSelector("#f-quiz");
  // Imagem numa pergunta (regressão: a política de segurança já bloqueou imagens «blob:»)
  const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
  await p.setInputFiles("[data-img] >> nth=0", { name: "pixel.png", mimeType: "image/png", buffer: PNG }); await p.waitForSelector(".img-pergunta");
  await p.click("#f-quiz button:has-text('Guardar quiz')"); await p.waitForSelector("[data-vivo]");
  await p.click("[data-vivo] >> nth=0"); await p.waitForSelector(".pv-codigo");
  const pin = (await p.textContent(".pv-codigo")).trim();
  await aluno.goto(`${base}/jogar`); await aluno.fill("input[name=pin]", pin); await aluno.click("button");
  await aluno.waitForSelector("input[name=alcunha]"); await aluno.fill("input[name=alcunha]", "Falcão"); await aluno.click("button");
  await aluno.waitForSelector("text=Estás dentro");
  await p.waitForFunction(() => document.querySelector("#v-comecar") && !document.querySelector("#v-comecar").disabled, null, { timeout: 8000 });
  await p.click("#v-comecar"); await p.waitForSelector(".pv-pergunta");
  await p.waitForSelector(".img-pergunta"); await aluno.waitForSelector(".img-pergunta");
  await aluno.waitForSelector(".op-publica:not([disabled])"); await aluno.click(".op-publica >> nth=0"); await aluno.waitForSelector("text=Resposta enviada");
  await p.click("#v-mostrar"); await p.waitForSelector(".pv-op.certa");
  await aluno.waitForSelector(".certo, .errado");
  // Quiz no projetor (sem telemóveis): pergunta, resposta e as equipas que acertaram
  await ir("/quiz-projetor", "a[href^='#/quiz-projetor/']"); await p.click("a[href^='#/quiz-projetor/'] >> nth=0"); await p.waitForSelector("#qp-f");
  await p.click("#qp-f button"); await p.click("#qp-mostrar"); await p.click(".qp-eq >> nth=0"); await p.click("#qp-prox");
  await p.waitForFunction(() => [...document.querySelectorAll(".pl-pontos")].some((x) => x.textContent.trim() === "1"));
  // Quiz por equipas: o aluno escolhe a equipa ao entrar
  await ir("/quizzes", "[data-opcoes]"); await p.click("[data-opcoes] >> nth=0"); await p.selectOption("#q-op-f [name=equipas]", "2"); await p.click("#q-op-f button"); await p.waitForSelector(".pv-codigo");
  const pinEq = (await p.textContent(".pv-codigo")).trim();
  await aluno.goto(`${base}/j/${pinEq}`); await aluno.fill("input[name=alcunha]", "Lince"); await aluno.check("input[name=equipa] >> nth=1"); await aluno.click("button.grande");
  await aluno.waitForSelector("text=Estás dentro"); assert.match(await aluno.textContent(".cab-jogo"), /Azul/);
  await p.click("#v-fechar"); await p.waitForSelector("[data-opcoes]");
  // Revisão ao próprio ritmo: responde, vê a explicação e passa à seguinte
  await ir("/quizzes", "[data-opcoes]"); await p.click("[data-opcoes] >> nth=0"); await p.check("#q-op-f [name=modo][value=ritmo]"); await p.click("#q-op-f button"); await p.waitForSelector("#v-terminar");
  const pinR = (await p.textContent(".pv-codigo")).trim();
  await aluno.goto(`${base}/j/${pinR}`); await aluno.fill("input[name=alcunha]", "Mocho"); await aluno.click("button.grande");
  await aluno.waitForSelector(".op-publica:not([disabled])"); await aluno.click(".op-publica >> nth=0"); await aluno.waitForSelector("#seguinte"); await aluno.click("#seguinte");
  await p.waitForFunction(() => /1<\/strong> aluno/.test(document.getElementById("vista").innerHTML), null, { timeout: 8000 });

  // Ecrãs de gestão (administrador)
  for (const [hash, sel] of [["/gestao", ".cartoes"], ["/admin", "#f-prof"], ["/criterios", "section[data-grupo]"], ["/fecho", "table"], ["/auditoria", "#f-aud"], ["/copias", "#c-fazer"], ["/privacidade-admin", "#f-ret"], ["/estatisticas", ".e-grafico"], ["/turmas-arquivadas", "h1"]]) await ir(hash, sel);
  await p.click("#c-fazer").catch(() => {});

  assert.deepStrictEqual(erros, [], "erros no navegador:\n" + erros.join("\n"));
});

test("navegador: livro com duas folhas, períodos, colunas e relatórios", { skip: !chromium }, async (t) => {
  let browser;
  try { browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined }); }
  catch (e) { t.skip(e.message.split("\n")[0]); return; }
  const { servidor } = criarServidor({ DB_FILE: ":memory:", DATA_DIR: os.tmpdir() + "/eink-excel", SEGREDO: "teste", DEV_LOGIN: "1", ADMIN_USERS: "admin@escola.pt", BASE_URL: "http://localhost" });
  await new Promise((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  t.after(async () => { await browser.close(); servidor.close(); });
  const p = await browser.newPage({ viewport: { width: 1360, height: 900 } });
  p.setDefaultTimeout(5000);
  const erros = [];
  p.on("pageerror", (e) => erros.push(e.message));
  await p.goto("http://127.0.0.1:" + servidor.address().port + "/auth/entrar?dev=admin@escola.pt");
  await p.waitForSelector(".cartoes");
  await p.evaluate(async () => {
    const { api } = EINK;
    const t = await api("POST", "/api/turmas", { nome: "10.º A", ano_letivo: "2026/2027", ano: 10 });
    const base = "/api/turmas/" + t.id;
    await api("POST", base + "/alunos", { texto: "1 Ana Reis\n2 Bruno Costa\n3 Carla Santos\n4 Daniel Silva\n5 Eva Dias\n6 Filipe Martins\n7 Inês Lopes\n8 João Rocha" });
    const { periodos, alunos } = await api("GET", base), per = periodos[0].id;
    for (const titulo of ["Teste 1", "Ficha", "Teste 2"]) {
      const { id } = await api("POST", "/api/periodos/" + per + "/avaliacoes", { titulo, maximo: 20 });
      await api("PUT", "/api/avaliacoes/" + id + "/notas", { linhas: alunos.slice(0, 7).map((a, i) => ({ aluno: a.id, nota: 10 + (i + id) % 9 })) });
    }
    location.hash = "#/pauta/" + per;
  });
  await p.waitForSelector("#pq-periodos a");
  await p.click("#pq-livro");
  const buffer = require("../lib/xlsx").criarXlsx([
    { nome: "Capa", linhas: [["Resumo"]] },
    { nome: "Turma", linhas: [["Número", "Nome", "Teste 1", "Ficha", "Final"], [2, "Bruno Costa", 17, 0.75, 80], [1, "Ana Reis", 16, 0.75, 78], [3, "Carla", 11, 12, 72]] },
  ]);
  await p.setInputFiles("#liv-f", { name: "notas.xlsx", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", buffer });
  await p.selectOption("#liv-s", { label: "Turma" });
  await p.waitForSelector(".liv-col:visible");
  await p.selectOption('.liv-col[data-i="3"] .liv-escala', "1");
  await p.click("#liv-ver"); await p.waitForSelector("#liv-ok");
  assert.match(await p.textContent("#liv-prev"), /2 alunos identificados/);
  assert.match(await p.textContent("#liv-prev"), /Carla Santos \(sem linha\)/);
  await p.click("#liv-ok");
  await p.waitForFunction(() => document.querySelector("input[data-aval]")?.value === "16");
  assert.equal(await p.inputValue("input[data-aval] >> nth=1"), "15");
  await p.click("input[data-aval] >> nth=0", { button: "right" });
  await p.click(".fo-menu button:has-text('Ocultar')");
  assert.equal(await p.locator("tbody tr:first-child td[hidden]").count(), 1);
  await p.click("[data-mostrar]");
  await p.click("input[data-aval] >> nth=0");
  p.once("dialog", (d) => d.accept());
  const pega = await p.locator(".fo-puxador").boundingBox();
  const destino = await p.locator("tbody tr:nth-child(3) input[data-aval]").first().boundingBox();
  await p.mouse.move(pega.x + 3, pega.y + 3);
  await p.mouse.down();
  await p.mouse.move(destino.x + 10, destino.y + 5, { steps: 6 });
  await p.mouse.up();
  await p.waitForFunction(() => document.querySelector("tbody tr:nth-child(3) input[data-aval]").value === "16");
  await p.keyboard.press("Control+z");
  await p.waitForFunction(() => document.querySelector("tbody tr:nth-child(3) input[data-aval]").value === "13");
  await p.click("[data-mais]");
  await p.click("#pq-falta");
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(150);
  assert.ok(await p.evaluate(() => {
    const cel = document.querySelector(".fo-ativa").getBoundingClientRect();
    return cel.bottom < innerHeight - 55 && cel.right <= 390 && cel.left >= document.querySelector(".fo-eixo[scope=row]").getBoundingClientRect().right - 2;
  }), "a nota ativa fica visível ao mudar de largura");
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= 390), "largura no telemóvel");
  await p.click("#pq-periodos a >> nth=1");
  await p.waitForSelector("#pq-periodos a:nth-child(2)[aria-current]");
  await p.click(".nav-baixo a[href='#/relatorios']");
  await p.waitForSelector("#pq-rel tbody");
  assert.equal(await p.locator("#pq-rel tbody tr").count(), 8);
  assert.deepEqual(erros, []);
});
