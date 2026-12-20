"use strict";
// Base de dados SQLite (módulo node:sqlite do Node 22, sem dependências).
const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const ESQUEMA = `
-- Grupo disciplinar / disciplina (ex.: 550 Informática).
CREATE TABLE IF NOT EXISTS grupos (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE
);
-- Esquema de avaliação de um grupo para um ano de escolaridade (ano 0 = todos os anos, é o esquema base de cada grupo).
-- Uma turma usa o esquema do seu ano; se o grupo não tiver um para esse ano, usa o de «todos os anos».
CREATE TABLE IF NOT EXISTS esquemas (
  id INTEGER PRIMARY KEY,
  grupo_id INTEGER NOT NULL REFERENCES grupos(id) ON DELETE CASCADE,
  ano INTEGER NOT NULL DEFAULT 0,
  casas INTEGER NOT NULL DEFAULT 1, -- casas decimais da nota final (1 ou 2)
  UNIQUE (grupo_id, ano)
);
-- Critério: peso (%) na nota final. tipo 'testes' = média das avaliações dos docentes; 'nivel' = nível 1 a 5 dado pelo docente (ex.: comportamento).
CREATE TABLE IF NOT EXISTS criterios (
  id INTEGER PRIMARY KEY,
  esquema_id INTEGER NOT NULL REFERENCES esquemas(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  peso REAL NOT NULL,
  tipo TEXT NOT NULL DEFAULT 'testes',
  ordem INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS professores (
  id INTEGER PRIMARY KEY,
  grupo_id INTEGER REFERENCES grupos(id) ON DELETE SET NULL,
  upn TEXT NOT NULL UNIQUE,
  nome TEXT NOT NULL DEFAULT '',
  admin INTEGER NOT NULL DEFAULT 0,
  ativo INTEGER NOT NULL DEFAULT 1,
  criado TEXT NOT NULL DEFAULT (datetime('now')),
  ultimo_acesso TEXT
);
CREATE TABLE IF NOT EXISTS turmas (
  id INTEGER PRIMARY KEY,
  prof_id INTEGER NOT NULL REFERENCES professores(id) ON DELETE CASCADE,
  grupo_id INTEGER NOT NULL REFERENCES grupos(id),
  ano INTEGER NOT NULL DEFAULT 0, -- ano de escolaridade (0 = não indicado)
  nome TEXT NOT NULL,
  ano_letivo TEXT NOT NULL DEFAULT '',
  arquivada INTEGER NOT NULL DEFAULT 0,
  arquivada_em TEXT,
  criado TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS alunos (
  id INTEGER PRIMARY KEY,
  turma_id INTEGER NOT NULL REFERENCES turmas(id) ON DELETE CASCADE,
  numero INTEGER,
  email TEXT NOT NULL DEFAULT '',
  genero TEXT NOT NULL DEFAULT '', -- 'M', 'F' ou vazio (para os textos das apreciações)
  nome TEXT NOT NULL
);
-- Fotografia do aluno (reduzida no navegador, no máximo 300 KB). Apaga-se com o aluno.
CREATE TABLE IF NOT EXISTS fotos (
  aluno_id INTEGER PRIMARY KEY REFERENCES alunos(id) ON DELETE CASCADE,
  mime TEXT NOT NULL,
  dados BLOB NOT NULL,
  atualizada TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Disciplinas (grupos) que cada docente escolheu lecionar, e documentos PDF (critérios) anexados a cada grupo pelo administrador.
CREATE TABLE IF NOT EXISTS prof_disciplinas (
  prof_id INTEGER NOT NULL REFERENCES professores(id) ON DELETE CASCADE,
  grupo_id INTEGER NOT NULL REFERENCES grupos(id) ON DELETE CASCADE,
  PRIMARY KEY (prof_id, grupo_id)
);
CREATE TABLE IF NOT EXISTS sugestoes (
  id INTEGER PRIMARY KEY,
  prof_id INTEGER NOT NULL REFERENCES professores(id) ON DELETE CASCADE,
  texto TEXT NOT NULL,
  pagina TEXT NOT NULL DEFAULT '',
  estado TEXT NOT NULL DEFAULT 'nova',
  criada TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS acessos (
  id INTEGER PRIMARY KEY,
  prof_id INTEGER NOT NULL REFERENCES professores(id) ON DELETE CASCADE,
  ip TEXT NOT NULL DEFAULT '',
  navegador TEXT NOT NULL DEFAULT '',
  so TEXT NOT NULL DEFAULT '',
  dispositivo TEXT NOT NULL DEFAULT '',
  ecra TEXT NOT NULL DEFAULT '',
  idioma TEXT NOT NULL DEFAULT '',
  ua TEXT NOT NULL DEFAULT '',
  primeiro TEXT NOT NULL DEFAULT (datetime('now')),
  ultimo TEXT NOT NULL DEFAULT (datetime('now')),
  n INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS ix_acessos_ultimo ON acessos(ultimo);
CREATE TABLE IF NOT EXISTS grelha_modelos (
  id INTEGER PRIMARY KEY,
  prof_id INTEGER NOT NULL REFERENCES professores(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  itens TEXT NOT NULL,
  criado TEXT NOT NULL DEFAULT (datetime('now')),
  de_nome TEXT NOT NULL DEFAULT '',
  nova INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS grelha_pendentes (
  id INTEGER PRIMARY KEY,
  upn TEXT NOT NULL,
  itens TEXT NOT NULL,
  nome TEXT NOT NULL,
  de_nome TEXT NOT NULL DEFAULT '',
  criado TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS ix_pendentes_upn ON grelha_pendentes(upn);
CREATE TABLE IF NOT EXISTS docentes_dir (
  upn TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  criado TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS documentos (
  id INTEGER PRIMARY KEY,
  grupo_id INTEGER NOT NULL REFERENCES grupos(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  nome TEXT NOT NULL,
  mime TEXT NOT NULL,
  tamanho INTEGER NOT NULL,
  dados BLOB NOT NULL,
  por TEXT NOT NULL DEFAULT '',
  criado TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS periodos (
  id INTEGER PRIMARY KEY,
  turma_id INTEGER NOT NULL REFERENCES turmas(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  ordem INTEGER NOT NULL DEFAULT 0,
  fechado INTEGER NOT NULL DEFAULT 0, -- 1 = notas bloqueadas pelo administrador
  fechado_em TEXT,
  fechado_por TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS avaliacoes (
  id INTEGER PRIMARY KEY,
  periodo_id INTEGER NOT NULL REFERENCES periodos(id) ON DELETE CASCADE,
  criterio_id INTEGER NOT NULL REFERENCES criterios(id),
  titulo TEXT NOT NULL,
  tipo TEXT NOT NULL DEFAULT 'teste',
  peso REAL NOT NULL DEFAULT 1, -- peso relativo dentro do critério
  maximo REAL NOT NULL DEFAULT 100,
  data TEXT,
  ordem INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS notas (
  avaliacao_id INTEGER NOT NULL REFERENCES avaliacoes(id) ON DELETE CASCADE,
  aluno_id INTEGER NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  valor REAL,
  PRIMARY KEY (avaliacao_id, aluno_id)
);
-- Grelha de um teste: itens (perguntas) com a sua cotação. O máximo do teste é a soma das cotações e a nota de cada aluno a soma das suas pontuações.
CREATE TABLE IF NOT EXISTS itens (
  id INTEGER PRIMARY KEY,
  avaliacao_id INTEGER NOT NULL REFERENCES avaliacoes(id) ON DELETE CASCADE,
  grupo TEXT NOT NULL DEFAULT '',
  nome TEXT NOT NULL,
  cotacao REAL NOT NULL,
  ordem INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS notas_itens (
  item_id INTEGER NOT NULL REFERENCES itens(id) ON DELETE CASCADE,
  aluno_id INTEGER NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  valor REAL,
  PRIMARY KEY (item_id, aluno_id)
);
-- Avaliação intercalar (1.ª ou 2.ª de cada período): menção qualitativa e texto descritivo por aluno.
CREATE TABLE IF NOT EXISTS intercalares (
  periodo_id INTEGER NOT NULL REFERENCES periodos(id) ON DELETE CASCADE,
  aluno_id INTEGER NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  n INTEGER NOT NULL,
  mencao TEXT,
  descritiva TEXT NOT NULL DEFAULT '',
  niveis TEXT NOT NULL DEFAULT '', -- JSON {critério: 1..5} usado para sugerir o texto
  PRIMARY KEY (periodo_id, aluno_id, n)
);
CREATE TABLE IF NOT EXISTS niveis (
  criterio_id INTEGER NOT NULL REFERENCES criterios(id) ON DELETE CASCADE,
  periodo_id INTEGER NOT NULL REFERENCES periodos(id) ON DELETE CASCADE,
  aluno_id INTEGER NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  nivel INTEGER,
  PRIMARY KEY (criterio_id, periodo_id, aluno_id)
);
-- Registo de alterações (quem mudou o quê e quando). Não tem chaves estrangeiras de propósito: guarda-se uma fotografia dos nomes.
CREATE TABLE IF NOT EXISTS auditoria (
  id INTEGER PRIMARY KEY,
  quando TEXT NOT NULL DEFAULT (datetime('now')),
  quem TEXT NOT NULL,
  turma_id INTEGER,
  turma TEXT NOT NULL DEFAULT '',
  periodo_id INTEGER,
  periodo TEXT NOT NULL DEFAULT '',
  aluno TEXT NOT NULL DEFAULT '',
  acao TEXT NOT NULL,
  detalhe TEXT NOT NULL DEFAULT '',
  antes TEXT NOT NULL DEFAULT '',
  depois TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS config (chave TEXT PRIMARY KEY, valor TEXT NOT NULL);
-- Mapa de sala: lugares = JSON {"linha,coluna": id do aluno | "x" (corredor)}.
CREATE TABLE IF NOT EXISTS mapas (
  turma_id INTEGER PRIMARY KEY REFERENCES turmas(id) ON DELETE CASCADE,
  linhas INTEGER NOT NULL DEFAULT 5,
  colunas INTEGER NOT NULL DEFAULT 6,
  lugares TEXT NOT NULL DEFAULT '{}'
);
CREATE TABLE IF NOT EXISTS quadros (
  id INTEGER PRIMARY KEY,
  prof_id INTEGER NOT NULL REFERENCES professores(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  dados TEXT NOT NULL DEFAULT '[]',
  atualizado TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Sondagem rápida com código: os votos são só contagens, sem dados pessoais.
CREATE TABLE IF NOT EXISTS sondagens (
  id INTEGER PRIMARY KEY,
  prof_id INTEGER NOT NULL REFERENCES professores(id) ON DELETE CASCADE,
  codigo TEXT NOT NULL UNIQUE,
  pergunta TEXT NOT NULL,
  opcoes TEXT NOT NULL,
  votos TEXT NOT NULL,
  tipo TEXT NOT NULL DEFAULT 'escolha', -- 'escolha' (opções), 'aberta' (resposta curta e nuvem de palavras), 'mural' ou 'bilhete' (bilhete de saída)
  aberta INTEGER NOT NULL DEFAULT 1,
  criada TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Respostas curtas de uma sondagem aberta (sem qualquer identificação de quem respondeu).
CREATE TABLE IF NOT EXISTS sondagem_respostas (
  id INTEGER PRIMARY KEY,
  sondagem_id INTEGER NOT NULL REFERENCES sondagens(id) ON DELETE CASCADE,
  texto TEXT NOT NULL,
  criada TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Imagens das perguntas de um quiz (JPEG, PNG ou WebP, até 400 KB cada).
CREATE TABLE IF NOT EXISTS quiz_imagens (
  id INTEGER PRIMARY KEY,
  quiz_id INTEGER NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  mime TEXT NOT NULL,
  dados BLOB NOT NULL
);
-- Quizzes (estilo Kahoot) do docente.
CREATE TABLE IF NOT EXISTS quizzes (
  id INTEGER PRIMARY KEY,
  prof_id INTEGER NOT NULL REFERENCES professores(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  dados TEXT NOT NULL,
  criado TEXT NOT NULL DEFAULT (datetime('now')),
  atualizado TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS quiz_resultados (
  id INTEGER PRIMARY KEY,
  quiz_id INTEGER NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  quando TEXT NOT NULL DEFAULT (datetime('now')),
  jogadores INTEGER NOT NULL,
  resumo TEXT NOT NULL
);
-- Estatísticas de utilização: contagens por dia, docente e área (sem IP nem conteúdo). area: login, exportacao, jogo_sessao ou v_<ecrã>.
CREATE TABLE IF NOT EXISTS uso (
  dia TEXT NOT NULL,
  prof_id INTEGER NOT NULL REFERENCES professores(id) ON DELETE CASCADE,
  area TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, prof_id, area)
);
-- Páginas dos alunos (sondagens e jogos): só contagens por dia, sem qualquer identificação.
CREATE TABLE IF NOT EXISTS uso_publico (
  dia TEXT NOT NULL,
  tipo TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, tipo)
);
-- Grelhas e quizzes partilhados entre docentes do mesmo grupo disciplinar (só a estrutura).
CREATE TABLE IF NOT EXISTS partilhas (
  id INTEGER PRIMARY KEY,
  tipo TEXT NOT NULL,
  grupo_id INTEGER NOT NULL REFERENCES grupos(id) ON DELETE CASCADE,
  prof_id INTEGER NOT NULL REFERENCES professores(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  dados TEXT NOT NULL,
  criado TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Grupos guardados de uma turma (sorteio): dados = JSON [[id do aluno, ...], ...].
CREATE TABLE IF NOT EXISTS grupos_turma (
  id INTEGER PRIMARY KEY,
  turma_id INTEGER NOT NULL REFERENCES turmas(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  dados TEXT NOT NULL,
  criado TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Lembretes da turma (antigas listas de verificação): só o docente da turma os vê.
CREATE TABLE IF NOT EXISTS lembretes (
  id INTEGER PRIMARY KEY,
  turma_id INTEGER NOT NULL REFERENCES turmas(id) ON DELETE CASCADE,
  texto TEXT NOT NULL,
  feito INTEGER NOT NULL DEFAULT 0,
  criado TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Plano de uma aula (Começar a aula): plano = JSON [{ tipo, texto, feito }].
CREATE TABLE IF NOT EXISTS aulas (
  turma_id INTEGER NOT NULL REFERENCES turmas(id) ON DELETE CASCADE,
  data TEXT NOT NULL,
  plano TEXT NOT NULL DEFAULT '[]',
  PRIMARY KEY (turma_id, data)
);
-- Registo rápido de participação (só o docente da turma o vê; nunca aparece no projetor). Apaga-se com o aluno e pelo prazo de retenção.
CREATE TABLE IF NOT EXISTS registos (
  id INTEGER PRIMARY KEY,
  aluno_id INTEGER NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  data TEXT NOT NULL,
  tipo TEXT NOT NULL,
  positivo INTEGER NOT NULL DEFAULT 1,
  criado TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Jogos ao vivo em curso, guardados a cada mudança para sobreviverem a um reinício do servidor (dados = JSON da sessão).
CREATE TABLE IF NOT EXISTS vivo_sessoes (
  pin TEXT PRIMARY KEY,
  prof_id INTEGER NOT NULL,
  dados TEXT NOT NULL,
  atualizado TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS presencas (
  aluno_id INTEGER NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  data TEXT NOT NULL,
  estado TEXT NOT NULL,
  PRIMARY KEY (aluno_id, data)
);
-- Observações privadas do docente sobre um aluno (só ele as vê; nunca vão para o projetor nem para as exportações). Apagam-se com o aluno.
CREATE TABLE IF NOT EXISTS observacoes (
  id INTEGER PRIMARY KEY,
  aluno_id INTEGER NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  data TEXT NOT NULL,
  texto TEXT NOT NULL,
  criado TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS i_obs_aluno ON observacoes(aluno_id);
CREATE INDEX IF NOT EXISTS i_itens_aval ON itens(avaliacao_id);
CREATE INDEX IF NOT EXISTS i_criterios_esquema ON criterios(esquema_id);
CREATE INDEX IF NOT EXISTS i_alunos_turma ON alunos(turma_id);
CREATE INDEX IF NOT EXISTS i_periodos_turma ON periodos(turma_id);
CREATE INDEX IF NOT EXISTS i_aval_periodo ON avaliacoes(periodo_id);
CREATE INDEX IF NOT EXISTS i_registos_aluno ON registos(aluno_id, data);
CREATE INDEX IF NOT EXISTS i_lembretes_turma ON lembretes(turma_id);
`;

function abrir(ficheiro) {
  if (ficheiro !== ":memory:") fs.mkdirSync(path.dirname(ficheiro), { recursive: true });
  const db = new DatabaseSync(ficheiro);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  db.exec(ESQUEMA);
  if (!db.prepare("PRAGMA table_info(niveis)").all().some((c) => c.name === "pct")) db.exec("ALTER TABLE niveis ADD COLUMN pct REAL");
  if (!db.prepare("PRAGMA table_info(sugestoes)").all().some((c) => c.name === "email")) db.exec("ALTER TABLE sugestoes ADD COLUMN email TEXT NOT NULL DEFAULT ''");
  // Alunos que saíram da turma (transferidos ou com a matrícula anulada): ficam guardados com as notas, fora das listas e da pauta.
  const colA = db.prepare("PRAGMA table_info(alunos)").all().map((c) => c.name);
  if (!colA.includes("estado")) db.exec("ALTER TABLE alunos ADD COLUMN estado TEXT NOT NULL DEFAULT ''");
  if (!colA.includes("saiu_em")) db.exec("ALTER TABLE alunos ADD COLUMN saiu_em TEXT");
  if (!colA.includes("saiu_nota")) db.exec("ALTER TABLE alunos ADD COLUMN saiu_nota TEXT NOT NULL DEFAULT ''");
  // Avaliação trazida de outra turma por um aluno transferido: só conta para quem tem nota nela (aos outros não fica «em falta»).
  if (!db.prepare("PRAGMA table_info(avaliacoes)").all().some((c) => c.name === "trazida")) db.exec("ALTER TABLE avaliacoes ADD COLUMN trazida INTEGER NOT NULL DEFAULT 0");
  const colG = db.prepare("PRAGMA table_info(grupos)").all().map((c) => c.name);
  if (!colG.includes("ciclos")) db.exec("ALTER TABLE grupos ADD COLUMN ciclos TEXT NOT NULL DEFAULT ''");
  if (!colG.includes("profissional")) db.exec("ALTER TABLE grupos ADD COLUMN profissional INTEGER NOT NULL DEFAULT 0");
  // Contas locais (utilizador e palavra-passe) ao lado das contas Office: colunas acrescentadas a bases já existentes.
  const colunas = db.prepare("PRAGMA table_info(professores)").all().map((c) => c.name);
  if (!colunas.includes("local")) db.exec("ALTER TABLE professores ADD COLUMN local INTEGER NOT NULL DEFAULT 0");
  if (!colunas.includes("senha")) db.exec("ALTER TABLE professores ADD COLUMN senha TEXT");
  if (!colunas.includes("grupo_ad")) db.exec("ALTER TABLE professores ADD COLUMN grupo_ad TEXT");
  if (!colunas.includes("modo_pauta")) db.exec("ALTER TABLE professores ADD COLUMN modo_pauta TEXT NOT NULL DEFAULT 'simples'");
  if (!colunas.includes("comp_escala")) db.exec("ALTER TABLE professores ADD COLUMN comp_escala TEXT NOT NULL DEFAULT 'nivel'");
  if (!colunas.includes("trocar")) db.exec("ALTER TABLE professores ADD COLUMN trocar INTEGER NOT NULL DEFAULT 0");
  if (!colunas.includes("guias_vistos")) db.exec("ALTER TABLE professores ADD COLUMN guias_vistos TEXT NOT NULL DEFAULT ''");
  if (!colunas.includes("tutorial_visto")) db.exec("ALTER TABLE professores ADD COLUMN tutorial_visto INTEGER NOT NULL DEFAULT 0");
  if (!colunas.includes("registo_tipos")) db.exec("ALTER TABLE professores ADD COLUMN registo_tipos TEXT NOT NULL DEFAULT ''");
  // Sondagens: turma (opcional), resposta certa, resultados escondidos até revelar e configuração própria do mural e do bilhete de saída.
  const colS = db.prepare("PRAGMA table_info(sondagens)").all().map((c) => c.name);
  if (!colS.includes("turma_id")) db.exec("ALTER TABLE sondagens ADD COLUMN turma_id INTEGER");
  if (!colS.includes("certa")) db.exec("ALTER TABLE sondagens ADD COLUMN certa INTEGER NOT NULL DEFAULT -1");
  if (!colS.includes("revelada")) db.exec("ALTER TABLE sondagens ADD COLUMN revelada INTEGER NOT NULL DEFAULT 1");
  if (!colS.includes("extra")) db.exec("ALTER TABLE sondagens ADD COLUMN extra TEXT NOT NULL DEFAULT '{}'");
  const colR = db.prepare("PRAGMA table_info(sondagem_respostas)").all().map((c) => c.name);
  if (!colR.includes("pergunta")) db.exec("ALTER TABLE sondagem_respostas ADD COLUMN pergunta INTEGER NOT NULL DEFAULT 0");
  if (!colR.includes("valor")) db.exec("ALTER TABLE sondagem_respostas ADD COLUMN valor INTEGER");
  if (!colR.includes("coluna")) db.exec("ALTER TABLE sondagem_respostas ADD COLUMN coluna INTEGER NOT NULL DEFAULT 0");
  if (!colR.includes("gostos")) db.exec("ALTER TABLE sondagem_respostas ADD COLUMN gostos INTEGER NOT NULL DEFAULT 0");
  if (!colR.includes("oculta")) db.exec("ALTER TABLE sondagem_respostas ADD COLUMN oculta INTEGER NOT NULL DEFAULT 0");
  if (!colR.includes("destaque")) db.exec("ALTER TABLE sondagem_respostas ADD COLUMN destaque INTEGER NOT NULL DEFAULT 0");
  // Mapa de sala: outras disposições guardadas (JSON [{ nome, linhas, colunas, lugares }]).
  if (!db.prepare("PRAGMA table_info(mapas)").all().some((c) => c.name === "disposicoes")) db.exec("ALTER TABLE mapas ADD COLUMN disposicoes TEXT NOT NULL DEFAULT '[]'");
  // A direção de turma foi retirada (0.30.0): a tabela das designações apaga-se (o deploy faz antes a cópia de segurança).
  db.exec("DROP TABLE IF EXISTS direcoes");
  // Sem nenhum grupo, cria o «Geral»: testes e trabalhos 70 % e comportamento 30 %, para todos os anos.
  if (!db.prepare("SELECT 1 FROM grupos LIMIT 1").get()) {
    const g = Number(db.prepare("INSERT INTO grupos (nome) VALUES ('Geral')").run().lastInsertRowid);
    criarEsquema(db, g, 0);
  }
  // Disciplinas do manual (só os nomes e os ciclos), criadas uma vez: o docente escolhe a sua e os critérios vêm dos PDF carregados.
  if (!db.prepare("SELECT 1 FROM config WHERE chave = 'disciplinas_base'").get()) {
    const ver = db.prepare("SELECT id, ciclos FROM grupos WHERE LOWER(nome) = LOWER(?)");
    for (const [nome, ciclos, prof] of require("./disciplinas-base")) {
      const g = ver.get(nome);
      if (g) { if (!g.ciclos) db.prepare("UPDATE grupos SET ciclos = ?, profissional = MAX(profissional, ?) WHERE id = ?").run(ciclos, prof, g.id); continue; }
      const id = Number(db.prepare("INSERT INTO grupos (nome, ciclos, profissional) VALUES (?, ?, ?)").run(nome, ciclos, prof).lastInsertRowid);
      criarEsquema(db, id, 0);
    }
    db.prepare("INSERT INTO config (chave, valor) VALUES ('disciplinas_base', '1')").run();
  }
  // Menções antigas das intercalares (Bom, Muito bom) passaram a «Satisfaz bastante».
  db.exec("UPDATE intercalares SET mencao = 'sb' WHERE mencao IN ('b', 'mb')");
  return db;
}

// Cria o esquema de um grupo para um ano. Sem origem, usa os critérios por defeito; com `copiarDe` (id de esquema), copia os dele.
function criarEsquema(db, grupoId, ano, copiarDe = null) {
  const e = Number(db.prepare("INSERT INTO esquemas (grupo_id, ano, casas) VALUES (?, ?, ?)").run(grupoId, ano, copiarDe ? db.prepare("SELECT casas FROM esquemas WHERE id = ?").get(copiarDe).casas : 1).lastInsertRowid);
  const ins = db.prepare("INSERT INTO criterios (esquema_id, nome, peso, tipo, ordem) VALUES (?, ?, ?, ?, ?)");
  if (copiarDe) for (const k of db.prepare("SELECT nome, peso, tipo, ordem FROM criterios WHERE esquema_id = ? ORDER BY ordem, id").all(copiarDe)) ins.run(e, k.nome, k.peso, k.tipo, k.ordem);
  else { ins.run(e, "Testes e trabalhos", 70, "testes", 0); ins.run(e, "Comportamento", 30, "nivel", 1); }
  return e;
}

module.exports = { abrir, criarEsquema };
