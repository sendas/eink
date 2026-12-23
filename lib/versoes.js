"use strict";
// Histórico de versões (mais recente primeiro). A cada versão nova: subir "version" no package.json e acrescentar a entrada no topo.
// `data` é a data e a hora (hora de Lisboa) em que a versão foi publicada. Tipos: novidade, melhoria, correção.
module.exports = [
  { versao: "0.39.1", data: "2026-12-23 12:00", tipo: "melhoria", itens: [
    "Início: «O que falta fazer» e as tuas turmas vêm logo a seguir à saudação, com uma só linha e um só botão por turma.",
    "Início: os critérios de avaliação ficam recolhidos no fim da página (se os abrires, ficam abertos) e começam pela disciplina que tem turmas. «Como funciona, em 4 passos» só aparece enquanto não houver notas lançadas.",
    "Correção: os critérios de uma disciplina mostravam os anos de todas as turmas, mesmo das de outras disciplinas.",
    "Correção: o guia do Início voltou a mostrar o atalho para lançar notas.",
  ] },
  { versao: "0.39.0", data: "2026-12-20 23:15", tipo: "novidade", itens: [
    "Pauta rápida com modos simples e completo por docente, períodos em separadores, notas em falta e explicação das médias.",
    "Importação de várias avaliações de um livro Excel com revisão dos alunos, percentagens e resultados antes de confirmar.",
    "Seleção, ocultação e largura das colunas, preenchimento por arrasto, zoom, desfazer e refazer. Relatórios por turma e ajuda a pedido.",
  ] },
  { versao: "0.38.1", data: "2026-12-17 15:00", tipo: "melhoria", itens: [
    "Menus pela ordem do trabalho: Início, Turmas, Testes, Notas (no cimo e na barra de baixo do telemóvel).",
    "Início: o botão «Mudar de disciplina» chama-se «As minhas disciplinas» e o painel dos critérios explica como deixar de ver uma disciplina.",
  ] },
  { versao: "0.38.0", data: "2026-12-17 12:00", tipo: "novidade", itens: [
    "Grelha de um teste: a página usa a largura toda do ecrã. As definições (os três passos, as questões e cotações, a soma e «Reutilizar e partilhar») passam para um painel estreito à esquerda e a tabela das pontuações fica ao centro, logo à vista.",
    "«Esconder o painel» dá a largura toda à tabela e «Ecrã inteiro» tira também o cabeçalho e o rodapé (Esc volta).",
  ] },
  { versao: "0.37.5", data: "2026-12-17 10:00", tipo: "melhoria", itens: [
    "O logótipo novo do Agrupamento de Escolas Eça de Queirós (as três ondas, com o nome) aparece no rodapé da página de entrada e no rodapé da aplicação.",
  ] },
  { versao: "0.37.4", data: "2026-12-07 17:00", tipo: "melhoria", itens: [
    "O número da versão aparece também no topo da página de entrada, antes de iniciar sessão.",
  ] },
  { versao: "0.37.3", data: "2026-12-07 16:00", tipo: "melhoria", itens: [
    "Página de entrada: a parte «Como funciona» passa a ter um desenho em cada um dos cinco passos (a turma, a grelha de um teste, as percentagens da pauta, a escala das notas e a exportação), uma frase a explicar cada um e uma linha a ligá-los.",
  ] },
  { versao: "0.37.2", data: "2026-12-07 14:00", tipo: "melhoria", itens: [
    "O número da versão passa a estar sempre à vista na barra de topo, também em ecrãs pequenos e no telemóvel. Tocar nele abre a lista do que mudou.",
  ] },
  { versao: "0.37.1", data: "2026-12-07 13:00", tipo: "melhoria", itens: [
    "A página de entrada mostra o logótipo do Eça Avalia em grande, por cima do texto.",
  ] },
  { versao: "0.37.0", data: "2026-12-07 12:00", tipo: "melhoria", itens: [
    "Logótipo novo do Eça Avalia, da família das marcas do Agrupamento (Eça TIC, Eça Apps, Eça Joga e Aprende): uma prancheta com dois vistos e o «ç» de Eça, no verde de sempre.",
    "O ícone do separador e o ícone para o ecrã principal do telemóvel também mudaram.",
  ] },
  { versao: "0.36.0", data: "2026-12-06 15:00", tipo: "melhoria", itens: [
    "A ponderação dos testes passa a ser em percentagem: cada teste mostra quanto vale dentro do critério (por exemplo «vale 40 %»), em vez de pesos 1, 2, 3.",
    "Novo botão «Percentagens» no cabeçalho de cada critério da pauta: escreves a percentagem de cada teste, com uma barra que mostra a repartição, e a soma tem de dar 100 %. «Dividir por igual» reparte tudo de uma vez.",
    "Um teste novo fica a valer o mesmo que os outros do critério. As pautas que já existem não mudam: os pesos antigos aparecem convertidos em percentagem.",
    "O Excel e o CSV da pauta passam a dizer a percentagem de cada teste no título da coluna.",
  ] },
  { versao: "0.35.0", data: "2026-12-06 12:00", tipo: "novidade", itens: [
    "Testes: nova página «Testes» no menu, com todos os testes por turma e período. Cada teste tem um cartão que diz em que passo vai (questões, alunos corrigidos, média) e um botão verde para abrir a grelha de correção.",
    "«+ Novo teste»: uma só janela para escolher a turma, o período e o título, e dizer se a correção é questão a questão (grelha) ou só a nota final.",
    "Grelha mais simples: os três passos do teste aparecem no topo, com um visto no que já está feito, e a primeira vez começa por «Quantas questões tem o teste?», que cria a grelha de uma vez.",
    "Pauta: por cima da tabela há agora os cartões dos testes do período, e cada coluna tem o botão «Abrir grelha» ou «Criar grelha» à vista. O formulário antigo de adicionar avaliação fica recolhido, para quem precisa do critério, do peso e da nota máxima.",
    "Início: nova infografia «Como funciona, em 4 passos» (turma, teste, grelha, pauta) e o botão «Corrigir um teste».",
    "Dentro de cada turma há o separador «Testes». No telemóvel, «Testes» está na barra de baixo.",
    "Ajuda e guias atualizados: «Onde estão as grelhas dos meus testes» e guia próprio para a página Testes.",
  ] },
  { versao: "0.34.0", data: "2026-11-18 23:30", tipo: "novidade", itens: [
    "Turma: o ecrã passa a ser o centro de gestão dos alunos. Cada aluno aparece num cartão com a fotografia, a nota do período, as faltas, a participação e a última intercalar. Há procura, filtros (em risco de negativa, sem notas, com notas em falta, com 3 ou mais faltas, sem fotografia) e ordenação por número, nome ou nota.",
    "Ficha do aluno: ao tocar no cartão vês as notas de todos os testes por período, o comportamento, as intercalares, a assiduidade e a participação, com setas para o aluno anterior e seguinte e um botão para imprimir.",
    "Mudar de turma: escolhes se o aluno leva só o nome, a média atual ou as notas de cada teste. As notas vão para o teste com o mesmo nome; se não existir, é criado um teste só com a nota dele, que não fica em falta aos colegas. Na turma antiga as notas ficam guardadas.",
    "«Saiu da turma» em vez de apagar: o aluno sai das listas e da pauta, as notas ficam guardadas e pode voltar. Apagar passa para o menu «Mais», com confirmação.",
    "Observações privadas por aluno, com data. Só o docente as vê (o aviso de privacidade foi atualizado).",
    "Vários alunos de uma vez: selecionar para mudar de turma, registar a saída ou apagar. Também é possível numerar por ordem alfabética e corrigir as maiúsculas dos nomes; ao importar, nomes só em minúsculas ou só em maiúsculas ficam bem escritos.",
    "Separadores dentro da turma: Alunos, Pauta, Intercalares, Aula e Definições.",
    "Início: novo painel «O que falta fazer», com o passo seguinte em cada turma (adicionar alunos, criar um teste, lançar notas, dar o comportamento).",
    "Telemóvel: barra de navegação em baixo (Início, Notas, Turmas, Aula e Mais), em vez do menu que ficava cortado no cimo.",
    "Ajuda e guias atualizados: novo grupo «Gerir os alunos» na Ajuda e guia próprio para a ficha do aluno.",
  ] },
  { versao: "0.33.0", data: "2026-11-18 15:00", tipo: "novidade", itens: [
    "Ajuda: nova página «Ajuda» no menu do cimo, com a lista «como se faz» (criar turma, lançar notas, colar do Excel, grelhas, intercalares, chamada, quizzes e outras), cada uma com os passos por palavras.",
    "Em cada resposta, o botão «Mostrar-me no ecrã» abre o ecrã certo e aponta para onde se clica.",
    "Na Ajuda há uma procura por palavras e os botões para rever o tutorial e voltar a mostrar os guias de cada ecrã.",
  ] },
  { versao: "0.32.2", data: "2026-11-18 11:00", tipo: "melhoria", itens: [
    "Página de entrada: passa a dizer «Para todos os níveis de ensino», com o básico (níveis de 1 a 5), o secundário e o profissional (de 0 a 20).",
  ] },
  { versao: "0.32.1", data: "2026-11-18 10:00", tipo: "correção", itens: [
    "Página de entrada: o cartão «Níveis de 1 a 5» passa a «De 1 a 5 ou de 0 a 20», a dizer que o ensino básico usa níveis e o secundário classificações de 0 a 20. O passo 4 e a legenda das imagens também deixam de falar só em níveis de 1 a 5.",
  ] },
  { versao: "0.32.0", data: "2026-11-15 12:00", tipo: "melhoria", itens: [
    "Cidadania e Desenvolvimento: a pauta passa a usar as faixas do manual para esta disciplina (nível 1 de 0 a 20 %, 2 de 21 a 49 %, 3 de 50 a 70 %, 4 de 71 a 89 % e 5 de 90 a 100 %). Nas outras disciplinas mantêm-se as faixas gerais do manual (0 a 19, 20 a 49, 50 a 69, 70 a 89 e 90 a 100).",
    "Na pauta de Cidadania e Desenvolvimento há um painel «Descritores dos níveis», com o que corresponde a cada nível segundo o manual de avaliação.",
  ] },
  { versao: "0.31.0", data: "2026-11-14 11:00", tipo: "novidade", itens: [
    "Ensino secundário: nas turmas do 10.º ao 12.º ano (e nos cursos profissionais) a nota final aparece como classificação de 0 a 20, arredondada às unidades, em vez do nível de 1 a 5. A menção sai da classificação já arredondada (47,5 % são 10 valores, por isso «Suficiente»). O ensino básico continua em níveis de 1 a 5.",
    "A pauta, os cartões, a página inicial, as intercalares e as exportações em Excel e CSV mostram a escala certa de cada turma.",
    "Comportamento: nova escala «0 a 20», ao lado de «1 a 5», «0 a 100 %» e «Automático».",
    "A página de entrada explica as duas escalas, com as faixas de 0 a 20 ao lado de cada nível.",
  ] },
  { versao: "0.30.0", data: "2026-11-10 09:45", tipo: "novidade", itens: [
    "Direção de turma: a funcionalidade foi retirada (menu, ecrãs e dados). A tabela antiga apaga-se sozinha na atualização.",
    "Projetor: botão «Projetar» (ou tecla F) em todas as atividades de sala, com ecrã inteiro, letra grande e sem o cabeçalho, a faixa beta, o botão de sugestões nem o que é só do docente. Esc sai.",
    "Sala de aula: novo menu com todas as atividades em três categorias (com telemóvel, sem telemóvel e gestão da turma). Marca até 4 favoritas com ☆ para as teres no Início. As ligações «←» de cada ferramenta voltam à Sala de aula.",
    "Chamada: cartões com fotografia, um toque para falta e outro para atraso, gravação automática, «Todos presentes», vista pelo mapa de sala e um separador «Resumo da turma» com as faltas e os atrasos de cada aluno.",
    "Sorteio: com animação e fotografia, não escolhe quem faltou hoje nem repete até saírem todos (também depois de recarregar), «Não está, sortear outro», grupos equilibrados por número ou por tamanho, separar dois alunos e guardar os grupos.",
    "Começar a aula: escolhe a turma (é sugerida a que costumas ter a essa hora) e tens a chamada, o plano de hoje com um botão «Abrir» em cada atividade, a cópia do plano da aula anterior e os lembretes da turma. No fim, sugere o bilhete de saída.",
    "Lembretes da turma: substituem as listas de verificação e ficam guardados por turma; as listas antigas deste navegador podem ser importadas.",
    "Temporizador: anel que muda de cor no último minuto, ±1 minuto, modo cronómetro, «O que fazer» por baixo do relógio e o som do fim pode ser desligado.",
    "Sondagens: modelos (Sim/Não, Verdadeiro/Falso, escala 1 a 5, Concordo… e Percebi?), resposta certa marcada, resultados escondidos até «Revelar», modo «só na sala» de braço no ar, ligação à turma e «Usar outra vez» com código novo.",
    "Atividades novas com telemóvel: Mural da turma (ideias ou dúvidas anónimas, até 5 por aluno, com aprovação, colunas e 👍 nas dúvidas) e Bilhete de saída (escala de 1 a 5 e perguntas curtas, com média, gráfico e nuvem de palavras, guardado por turma).",
    "Atividades novas sem telemóvel: Placar de equipas (com os grupos guardados), Quiz no projetor com cartões A, B, C e D para imprimir, Pergunta e roda (tempo para pensar e sorteio de quem responde) e Ecrã da tarefa (modo de trabalho, passos e tempo).",
    "Quizzes: por equipas (cada aluno escolhe a sua; ganha a melhor média), perguntas e opções baralhadas, revisão ao próprio ritmo com explicação a cada pergunta (até 24 horas), botão Verdadeiro/Falso no editor, análise por pergunta com a resposta errada mais escolhida e «Perguntas a rever». Os jogos em curso sobrevivem a uma atualização do servidor.",
    "Participação: registo rápido com um toque por aluno (tipos à escolha do docente), só para o docente e nunca no projetor, com totais e um painel de apoio na pauta. Entra na página de privacidade e apaga-se com o prazo de retenção.",
    "Mapa e quadros: fotografias no mapa, «Vista dos alunos» (rodada), sortear um aluno pelo mapa e outras disposições guardadas (por exemplo «Testes»). Quadros com modelos (Sei / Quero saber / Aprendi, prós e contras, plano da aula) que se podem abrir aos alunos como mural.",
    "Guia do ecrã para os novos ecrãs, tutorial de boas-vindas atualizado (volta a aparecer uma vez) e estatísticas de utilização com as novas áreas.",
  ] },
  { versao: "0.29.0", data: "2026-11-09 17:00", tipo: "novidade", itens: [
    "Guia de cada ecrã: a primeira vez que abres o Início, as Turmas, a Turma, a Pauta, a Grelha, os Modelos ou as Intercalares, aparecem pequenos avisos que apontam para o botão certo, dizem o que fazer e onde clicar.",
    "Podes ver o guia outra vez no botão «Guia do ecrã» (no cabeçalho, ou no rodapé no telemóvel) e desligar os avisos automáticos em «Não mostrar mais guias».",
  ] },
  { versao: "0.28.0", data: "2026-11-09 15:30", tipo: "novidade", itens: [
    "Tutorial de boas-vindas: no primeiro início de sessão aparece uma janela com 7 passos (turmas, pauta, grelhas, partilha com colegas, intercalares e ferramentas de sala), com capturas da própria plataforma. Navega-se com os botões, os pontos ou as setas do teclado, e fecha-se com Esc.",
    "O tutorial pode ser aberto outra vez quando quiseres, no botão «Tutorial» do cabeçalho.",
  ] },
  { versao: "0.27.0", data: "2026-11-06 15:30", tipo: "melhoria", itens: [
    "Pauta: o cabeçalho de «Testes e trabalhos» tem agora o botão «+ Adicionar avaliação», que abre o formulário com esse critério já escolhido e o cursor no título.",
  ] },
  { versao: "0.26.0", data: "2026-11-06 14:30", tipo: "melhoria", itens: [
    "Os nomes dos docentes passam a vir diretamente do Entra, como no Outlook e no helpdesk: a lista sincroniza sozinha a cada 12 horas (e no botão «Sincronizar com o Entra agora», em Gestão, Docentes). Com GRUPO_DOCENTES_ID, só entram os membros desse grupo.",
    "Precisa de uma só ação do administrador no Entra: dar à aplicação a permissão «User.Read.All» (tipo Aplicação) e conceder o consentimento. A importação manual de CSV continua disponível.",
  ] },
  { versao: "0.25.0", data: "2026-11-06 13:00", tipo: "melhoria", itens: [
    "Enviar um modelo a colegas: ao escrever um nome, aparecem todos os docentes da escola, mesmo os que ainda não entraram na plataforma (ficam marcados «ainda não entrou» e recebem o modelo no primeiro início de sessão).",
    "Gestão, Docentes, «Lista de docentes da escola»: o administrador importa os membros do grupo do Entra (CSV, Excel ou texto colado), vê primeiro o que vai ser importado e pode apagar a lista quando quiser. Só guarda nome e email institucional.",
  ] },
  { versao: "0.24.0", data: "2026-11-06 11:30", tipo: "melhoria", itens: [
    "Página de entrada: cartão com «Instruções de acesso» (usa as mesmas credenciais do email institucional), botão grande «Entrar com email ou conta da escola» com o logótipo da Microsoft e a nota «Autenticação segura via Microsoft Entra ID». A entrada com utilizador e palavra-passe continua a funcionar, mas fica minimizada em «Sem conta Office da escola?».",
    "Grelha de um teste: copiar de outro teste, modelos e partilhar (com o grupo ou com colegas) passaram para um painel próprio, «Reutilizar e partilhar», fora de «Questões e cotações».",
    "As minhas turmas: a página diz que se escolhe o período para abrir a pauta, cada cartão tem «Abrir a pauta de:» e botões com seta, e tocar no cartão abre o período atual.",
    "Telemóvel: o cabeçalho deixou de sair do ecrã (todas as páginas ficavam mais largas do que o telemóvel), tabelas largas deslizam dentro da página, as listas de docentes e de critérios empilham-se, os botões do menu têm 44 px e o botão de sugestões passa a ser um círculo pequeno.",
  ] },
  { versao: "0.23.1", data: "2026-11-05 13:20", tipo: "correção", itens: [
    "Enviar um modelo de grelha: o campo «Para» só sugeria colegas que já tinham entrado na plataforma, por isso muitas vezes não aparecia ninguém. Agora podes escrever o email completo de um colega que ainda não entrou: o modelo fica à espera e chega-lhe quando entrar pela primeira vez. A mensagem diz-te quando ainda não há outros docentes registados.",
  ] },
  { versao: "0.23.0", data: "2026-11-05 11:40", tipo: "novidade", itens: [
    "Ao enviar um modelo de grelha, o campo «Para» sugere os colegas enquanto escreves as primeiras letras do nome ou do email, como no Outlook: escolhes com as setas e Enter ou Tab, ou com o clique, cada colega fica numa etiqueta que se retira com × ou Backspace, e podes colar uma lista de emails. No aviso do email das sugestões, em Gestão, o endereço também sugere os docentes.",
    "Aviso de versão nova: quando a plataforma é atualizada com a página aberta, aparece uma faixa com o que há de novo e o botão «Atualizar agora» (ou «Mais tarde»). Depois de atualizar, mostra-se uma vez o que mudou.",
    "Mais clareza sobre quem vê os dados: a página de entrada, o aviso de privacidade e o rodapé explicam que cada docente só vê as suas turmas, que os alunos não têm conta, que o acesso técnico é só dos administradores indicados pela escola e que os dados não são vendidos nem partilhados com terceiros.",
  ] },
  { versao: "0.22.0", data: "2026-11-05 09:30", tipo: "novidade", itens: [
    "Grelha de cada teste: a cotação de cada questão escreve-se por baixo do nome da questão, com a percentagem do teste. Por cima da tabela aparece a soma das cotações (100 % ✓, «Faltam X para 100» ou «Passa 100 em X») e os botões «Fazer somar 100» e «Dividir por igual», que ajustam as pontuações já lançadas na mesma proporção.",
    "Modelos de grelha: guarda a estrutura de um teste como modelo, usa-o noutros testes e turmas e envia-o a colegas dentro da plataforma (página «Modelos»). O colega recebe uma cópia, vê-a como «recebida de…» e pode usá-la ou apagá-la sem afetar o original. Os modelos não levam notas nem alunos.",
    "Alunos por nível mais legível: segmentos mais altos, números maiores e com contraste, e legenda com o número e o nome de cada nível.",
    "O cabeçalho cabe numa só linha em ecrãs médios, com a etiqueta beta mais curta.",
  ] },
  { versao: "0.21.0", data: "2026-11-03 23:10", tipo: "novidade", itens: [
    "Cada sugestão enviada por um docente gera um email para o endereço definido pelo administrador (por defeito, pedropereira@queiroz.pt). O endereço muda-se em Gestão, Sugestões dos docentes, e cada sugestão mostra se o email seguiu. O envio usa a conta ligada em Email e avisos.",
    "Novo registo de acessos dos docentes (Gestão, Acessos dos docentes): endereço IP, navegador, sistema, tipo de aparelho (móvel, tablet ou computador) e tamanho do ecrã, com filtros, CSV e prazo de conservação (por defeito 180 dias). O aviso de privacidade foi atualizado.",
    "A indicação «Versão beta · em testes» fica sempre visível no cabeçalho, também na página de entrada, e encurta-se em ecrãs estreitos.",
  ] },
  { versao: "0.20.2", data: "2026-11-03 22:10", tipo: "melhoria", itens: [
    "A grelha de cada teste (pontuação por questão) tem agora o mesmo aspeto calmo da pauta e as cores dos níveis: cada pontuação ganha a cor do nível pela fração da cotação da questão, e o total e a percentagem de cada aluno mostram o nível e o seu nome (Muito insuficiente a Muito bom).",
  ] },
  { versao: "0.20.1", data: "2026-11-03 21:30", tipo: "melhoria", itens: [
    "Pauta mais calma e legível: fundos neutros, linhas mais finas, cabeçalhos sem cores fortes, nome e fotografia do aluno na mesma linha e botões do topo mais discretos.",
    "Cada teste e a média de cada critério ganham a cor do nível e a avaliação qualitativa por baixo do valor (Muito insuficiente, Insuficiente, Suficiente, Bom, Muito bom). O nível e a menção da nota final usam as mesmas cores, e o nível 5 passa a um verde suave.",
  ] },
  { versao: "0.20.0", data: "2026-11-03 20:10", tipo: "melhoria", itens: [
    "Nova identidade visual, em linha com o Agrupamento: logótipo de cinco barras (a última em laranja), verde do agrupamento, títulos em Fraunces e texto em Public Sans, botões em pílula e a régua dos cinco níveis por baixo do cabeçalho.",
    "Página de entrada refeita segundo o desenho: apresentação, cinco passos, como se calcula a nota, ferramentas de sala e proteção de dados. O tema escuro usa a versão escura da mesma paleta.",
    "Novos ícone do separador, ícone da aplicação e imagem de partilha.",
  ] },
  { versao: "0.19.0", data: "2026-11-03 18:30", tipo: "novidade", itens: [
    "Sugestões: cada docente pode enviar uma sugestão, a qualquer momento, pelo botão «Sugestões» sempre visível no canto do ecrã ou pela faixa do topo. Os administradores leem-nas, e marcam-nas como lidas ou feitas, em Gestão, Sugestões dos docentes.",
    "A plataforma assinala em todas as páginas que está em «Versão beta · em testes», incluindo a página de entrada.",
  ] },
  { versao: "0.18.10", data: "2026-11-03 17:40", tipo: "correção", itens: [
    "Grupo de docentes do Entra: quando o Microsoft Graph recusa a verificação (código 403), tenta-se uma segunda via (checkMemberGroups, só precisa de User.Read) e aceita-se a reivindicação «groups» do id_token, se estiver configurada no Entra.",
    "Se o grupo não puder ser verificado, os administradores continuam a entrar e a mensagem diz o que se passa, em vez de bloquear tudo.",
  ] },
  { versao: "0.18.9", data: "2026-11-03 16:50", tipo: "melhoria", itens: [
    "Quem tenta entrar e não é reconhecido como docente aparece em Gestão, Docentes, com o que o Microsoft 365 diz dessa conta (nome, cargo, departamento) e um botão «Dar acesso».",
    "O reconhecimento automático passou a aceitar também «Professor», «Professora», «Educador» e «Educadora» no nome, cargo ou departamento.",
  ] },
  { versao: "0.18.8", data: "2026-11-03 16:10", tipo: "melhoria", itens: [
    "Os docentes entram sozinhos, sem ninguém os acrescentar: se o Microsoft 365 identifica a conta como docente (por exemplo «Docente-550 - Informática» no nome, cargo ou departamento) e o domínio é o da escola, a conta é criada no primeiro acesso. Os alunos e outras contas continuam sem acesso.",
    "Quem um administrador retirar continua retirado. Quem prefere controlar por grupo do Entra pode continuar a usar GRUPO_DOCENTES_ID.",
  ] },
  { versao: "0.18.7", data: "2026-11-03 15:20", tipo: "correção", itens: [
    "Corrigido: a pauta não abria quando já havia comportamento lançado em nível (a página ficava na página inicial, sem aviso). Passou a abrir normalmente.",
    "Quando uma página falha por erro do programa, aparece agora um aviso em vez de ficar parada sem explicação.",
  ] },
  { versao: "0.18.6", data: "2026-11-03 14:40", tipo: "melhoria", itens: [
    "Nova opção «Automático» na escala do comportamento: um inteiro de 1 a 5 é um nível e qualquer outro valor (ou escrito com %) é uma percentagem de 0 a 100. Para lançar 4 %, escreve «4 %».",
    "Na escala automática, as células em percentagem aparecem a negrito e a cor, com o «%» visível, para se ver onde se misturam as duas escalas. «1 a 5» e «0 a 100 %» continuam disponíveis e são as mais seguras.",
  ] },
  { versao: "0.18.5", data: "2026-11-03 14:00", tipo: "melhoria", itens: [
    "Cada docente escolhe a escala do comportamento: «1 a 5» (níveis) ou «0 a 100 %» (percentagem). O botão está por cima da pauta e a escolha fica guardada para as tuas turmas.",
    "Na escala 1 a 5 só se aceitam inteiros de 1 a 5; na escala 0 a 100, «3» vale 3 %. Os valores já lançados mantêm-se e mudar de escala não os apaga.",
  ] },
  { versao: "0.18.4", data: "2026-11-03 13:10", tipo: "melhoria", itens: [
    "O comportamento pode ser lançado em percentagem (0 a 100 %): escreve «85», «72,5 %» ou, como antes, um nível de 1 a 5. Um número de 1 a 5 sem % é um nível; com % ou acima de 5 é percentagem. Entra no cálculo da nota final tal como escreveste e fica no histórico de alterações.",
    "Os valores das tabelas estilo Excel (pauta e grelha) ficam centrados, incluindo os cabeçalhos.",
  ] },
  { versao: "0.18.3", data: "2026-11-03 12:05", tipo: "correção", itens: [
    "Critérios no telemóvel: a barra dos pesos já não sai do ecrã com muitos critérios, a janela «Ver na totalidade» deixa de deslizar para o lado e a tabela passa a cartões legíveis.",
    "Os anos com critérios iguais aparecem juntos (por exemplo, 1.º a 4.º ano), e a legenda mostra o peso de cada critério. Sem turmas, vês os critérios de todos os anos da disciplina.",
  ] },
  { versao: "0.18.2", data: "2026-11-03 11:20", tipo: "novidade", itens: [
    "Os critérios de avaliação do Manual de Avaliação das Aprendizagens 2025/2026 (75 disciplinas, por ano) ficam carregados logo no primeiro arranque. Cada docente vê, na sua disciplina, os critérios e os pesos do manual, e as turmas novas usam-nos.",
  ] },
  { versao: "0.18.1", data: "2026-11-03 10:40", tipo: "correção", itens: [
    "As 75 disciplinas do manual de critérios (incluindo Tecnologias de Informação e Comunicação) passam a existir logo, sem importar nenhum ficheiro. O docente escolhe o ciclo e a disciplina e o administrador carrega o PDF dos critérios de cada uma.",
  ] },
  { versao: "0.18.0", data: "2026-11-03 10:05", tipo: "novidade", itens: [
    "Fotografias da turma a partir de um só PDF (ou imagem): o programa encontra cada fotografia, lê o nome que está por baixo e liga-a ao aluno. Mostra tudo para confirmares ou corrigires antes de guardar. A primeira leitura de uma imagem pode demorar alguns segundos.",
    "O ficheiro nunca sai do teu computador: só se guardam os recortes quadrados de cada aluno.",
  ] },
  { versao: "0.17.0", data: "2026-11-03 08:29", tipo: "novidade", itens: [
    "Cada docente escolhe o ciclo e as disciplinas que leciona (1.º, 2.º e 3.º ciclos, secundário e cursos profissionais, com procura). Os critérios dessas disciplinas aparecem na página inicial, com separadores quando há várias, e a primeira passa a ser a disciplina por defeito das turmas novas.",
    "Documentos PDF por disciplina: o administrador carrega os critérios aprovados em Gestão, Critérios, e os docentes abrem-nos na página inicial (máximo 12 MB e 30 por disciplina).",
    "Fotografias dos alunos em lote: escolhe várias de uma vez, cada ficheiro com o número do aluno (12.jpg) ou o nome (Ana Silva.jpg); vês a quem cada uma foi ligada, corriges se preciso e só depois se guardam.",
    "Gestão, Critérios: passa a escolher-se a disciplina numa lista, em vez de se mostrarem todas; as turmas podem ser do 1.º ao 12.º ano; a importação aceita a coluna «Nível» para marcar disciplinas de cursos profissionais.",
    "O Entra deixa de criar um grupo «550 Informática» avulso: mostra o grupo de recrutamento junto da saudação e o docente escolhe as suas disciplinas.",
  ] },
  { versao: "0.16.0", data: "2026-11-02 22:29", tipo: "novidade", itens: [
    "Importar os critérios de avaliação de todos os grupos disciplinares de uma só vez, a partir de um ficheiro Excel ou CSV, ou colando do Excel (Gestão, Critérios): uma linha por critério, com grupo, ano, tipo, peso e casas decimais.",
    "Antes de gravar mostra o que acontece em cada grupo e ano (novo, substitui, sem alterações ou bloqueado) e só grava se os pesos somarem 100 e não houver erros. Não retira nem muda o tipo de critérios que já têm avaliações lançadas.",
    "Descarregar os critérios atuais num ficheiro para editar no Excel e voltar a importar.",
  ] },
  { versao: "0.15.1", data: "2026-11-02 22:25", tipo: "correção", itens: [
    "Ao partilhar o endereço (por exemplo no WhatsApp), a pré-visualização mostra «Eça Avalia», uma descrição e uma imagem, em vez de «Entrar».",
    "Ícone da plataforma no separador do navegador e no ecrã principal do telemóvel.",
    "As imagens JPEG passam a ser servidas com o tipo correto.",
  ] },
  { versao: "0.15.0", data: "2026-11-02 22:23", tipo: "novidade", itens: [
    "O grupo de recrutamento do docente (por exemplo «550 Informática») é lido do Entra (nome, departamento ou cargo), aparece junto da saudação e associa o docente ao grupo disciplinar com esse código, que é criado se ainda não existir. O que o administrador escolher à mão não é desfeito.",
    "Página inicial com os critérios de avaliação do grupo do docente, resumidos por ano com a barra dos pesos, e uma janela para os ver na totalidade (critérios, pesos, casas decimais e níveis).",
    "O nome do docente deixa de mostrar o sufixo do grupo («Docente-550 - Informática»).",
  ] },
  { versao: "0.14.1", data: "2026-11-02 21:14", tipo: "melhoria", itens: [
    "Slideshow da página de entrada: as capturas ampliam-se (botão «Ampliar» ou clique na imagem) numa janela a toda a largura, com setas, legenda, passar com o teclado ou deslizando, e botão de ecrã inteiro. As capturas ampliadas têm o dobro da resolução.",
  ] },
  { versao: "0.14.0", data: "2026-11-02 21:07", tipo: "melhoria", itens: [
    "Interruptor de modo claro e escuro, no topo da aplicação e na página de entrada: um clique alterna e a escolha fica guardada neste navegador.",
    "Enquanto não escolheres, o tema segue o do dispositivo; o botão «Sistema» volta a esse comportamento.",
  ] },
  { versao: "0.13.2", data: "2026-11-02 21:00", tipo: "melhoria", itens: [
    "Página de entrada: os cinco passos de «Como funciona» passam a ter um ícone próprio, cada um na sua cor, em vez de números.",
  ] },
  { versao: "0.13.1", data: "2026-11-02 20:44", tipo: "correção", itens: [
    "Telemóvel: a página deixa de ficar mais larga do que o ecrã (o menu do topo alargava tudo e o telemóvel encolhia a página); o cabeçalho passa a ocupar uma linha, com o menu a deslizar por baixo.",
    "Telemóvel: números principais em duas colunas, ferramentas em dois mosaicos, pauta final em cartões de duas colunas, formulário «Adicionar avaliação» recolhido e tabela da pauta com as primeiras colunas mais estreitas.",
  ] },
  { versao: "0.13.0", data: "2026-11-02 20:34", tipo: "novidade", itens: [
    "O nome passa a «Eça Avalia».",
    "Nova página de entrada: explica o que a plataforma faz, com um infográfico dos cinco passos, outro de como se chega à nota (pesos dos critérios e escala de níveis de 1 a 5), o slideshow de capturas, as ferramentas de sala e uma nota sobre os dados dos alunos, tudo ao lado do login.",
  ] },
  { versao: "0.12.1", data: "2026-11-02 20:26", tipo: "correção", itens: [
    "Entrada no telemóvel: se a Microsoft devolver o utilizador a outro navegador ou separador, o pedido de entrada recupera-se no servidor (só do mesmo endereço IP, durante 10 minutos) em vez de falhar com «o pedido expirou».",
    "Os erros da entrada aparecem numa página com o botão «Voltar e tentar outra vez», em vez de texto simples que alguns navegadores do telemóvel descarregavam como ficheiro.",
  ] },
  { versao: "0.12.0", data: "2026-11-02 19:57", tipo: "novidade", itens: [
    "Escala de 1 a 5 em cada aluno, pelos limites dos níveis, com uma marca na nota final: aparece na coluna Final da pauta e na nova «Pauta final em cartões».",
    "Fotografias dos alunos por baixo de cada nome: carregam-se ao clicar na miniatura, são cortadas e reduzidas no navegador, só o docente da turma as vê e apagam-se com o aluno. Interruptor «Mostrar fotografias».",
    "Página de entrada com um slideshow de capturas de ecrã do projeto (com dados fictícios).",
  ] },
  { versao: "0.11.0", data: "2026-11-02 19:00", tipo: "novidade", itens: [
    "Nova página inicial: saudação, atalho para continuar a trabalhar, números grandes (turmas, alunos, média geral, alunos a acompanhar) e um cartão por turma com média num anel, alunos por nível e progresso das notas lançadas.",
    "Ferramentas de sala em mosaicos grandes e simples; menu mais curto (Início, Notas, Turmas, Gestão) com a secção atual destacada.",
    "Pauta com letra e células maiores e um resumo gráfico no topo (média da turma, níveis, notas lançadas); a explicação longa passa para «Como funciona».",
    "Tipografia, cartões e botões redesenhados, nos temas claro e escuro.",
  ] },
  { versao: "0.10.0", data: "2026-11-02 18:35", tipo: "melhoria", itens: [
    "Menos cliques até às notas: «Notas» no menu e no painel, com um botão por turma e período (um clique abre a pauta), «Continuar» no último período em que trabalhaste e, dentro da pauta, um seletor para mudar de turma ou período sem voltar atrás.",
    "O título de cada teste na pauta abre logo a respetiva grelha.",
    "Cores mais suaves: papel quente, verde-petróleo e terracota; os critérios (por exemplo 70 % e 30 %) passam a ter um tom leve e um filete na cor própria, em vez de faixas sólidas, e as cores dos níveis das linhas ficam atenuadas.",
  ] },
  { versao: "0.9.1", data: "2026-11-02 18:31", tipo: "correção", itens: [
    "Cada versão nova usa endereços novos para o CSS e o JS, para o navegador e o Cloudflare não mostrarem cópias antigas depois de uma atualização.",
  ] },
  { versao: "0.9.0", data: "2026-11-02 18:27", tipo: "melhoria", itens: [
    "Pauta: cada critério (por exemplo 70 % e 30 %) tem a sua cor, o seu cabeçalho e barras grossas a separá-lo dos outros, e a cor do nível da linha só aparece em Final, Nível e Menção.",
    "Pauta: cabeçalhos das avaliações compactos, com título, resumo numa linha e um menu «⋯» com Grelha, Importar notas, Peso e Apagar, para caberem muitos testes, fichas e trabalhos.",
    "Linhas da grelha mais fortes, nos temas claro e escuro.",
    "A marca passa a «Avaliar Eça» e o número da versão aparece no topo, com esta página do histórico.",
  ] },
  { versao: "0.8.0", data: "2026-11-02 17:35", tipo: "novidade", itens: [
    "Contas locais com utilizador e palavra-passe, ao lado do login Office: o administrador cria-as em Gestão, Docentes (palavra-passe gerada, vista uma só vez), e o docente muda-a na primeira entrada.",
    "Gestão dos docentes numa lista só: conta Office ou local, último acesso, grupo disciplinar, papel de administrador, nova palavra-passe, retirar e reativar acesso.",
    "Aviso por email, pelo Microsoft Graph, antes de o segredo do Entra expirar (60, 30, 14, 7, 3 e 1 dias), com ligação, teste e desligar em Gestão, Email e avisos.",
    "Instalação no Unraid: pasta dos dados configurável (EINK_DADOS) e guia para publicar e mudar de endereço.",
  ] },
  { versao: "0.7.0", data: "2026-11-01 21:40", tipo: "novidade", itens: [
    "Grelhas de preenchimento ao estilo do Excel online na pauta e na grelha de cada teste: letras de coluna, caixa de nome, cabeçalhos e primeiras colunas fixos, setas, Enter e Tab, seleção de intervalos, copiar e colar do Excel, Ctrl+D, Delete e Ctrl+Z.",
  ] },
  { versao: "0.6.0", data: "2026-11-01 15:50", tipo: "novidade", itens: [
    "Instalação no Unraid (compose próprio) e no servidor com Docker e Caddy, com scripts de deploy e de preparação de um servidor novo.",
  ] },
  { versao: "0.5.0", data: "2026-11-01 15:38", tipo: "novidade", itens: [
    "Cópia externa das cópias de segurança, aviso do segredo, bancos partilhados por grupo disciplinar, importar notas do Excel e vista do diretor de turma.",
    "Quizzes com imagens e sondagem aberta com nuvem de palavras.",
  ] },
  { versao: "0.4.0", data: "2026-11-01 15:23", tipo: "novidade", itens: [
    "Cópias de segurança, fecho de períodos, registo de alterações, importar alunos, arquivo e retenção, alertas e apreciações das intercalares.",
    "Estatísticas de acesso (só contagens, sem IP).",
  ] },
  { versao: "0.3.0", data: "2026-11-01 14:44", tipo: "novidade", itens: [
    "Avaliações intercalares com menção (Não satisfaz, Satisfaz, Satisfaz bastante) e descritiva, e exportação da pauta para Excel (.xlsx).",
    "Modo escuro com botão (automático, claro, escuro).",
  ] },
  { versao: "0.2.0", data: "2026-11-01 14:18", tipo: "novidade", itens: [
    "Critérios de avaliação por grupo disciplinar e por ano de escolaridade, vários testes por critério e nota final pela média ponderada.",
    "Grelha de cada teste, com questões e cotações, casas decimais da nota final e entrada pelo grupo «docentes» do Entra ID.",
  ] },
  { versao: "0.1.0", data: "2026-11-01 12:23", tipo: "novidade", itens: [
    "Primeira versão: painel, turmas, avaliação por períodos, pauta e ferramentas de sala (mapa de sala, quadros, sondagens e quizzes).",
  ] },
];
