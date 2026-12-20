# Pauta rápida para docentes

![Pauta rápida com uma turma fictícia](../public/img/tut-rapida.png)

A partir de **Avaliação**, escolhe uma turma e um período. Em **Início**, o botão **Lançar notas** retoma a última pauta neste navegador. O modo simples é a vista inicial. O botão **Modo completo** mostra os cartões, as percentagens, os descritores e as opções da pauta. A escolha acompanha a conta.

## Lançar e corrigir notas

1. Confirma o nome da turma, o período e o máximo indicado na coluna. Clica numa célula e escreve a nota, por exemplo `15,5` ou `15/20`.
2. Usa **Enter** para descer e **Tab** para avançar para a direita. A nota é enviada ao sair da célula. Confirma o estado de gravação na barra.
3. **Próxima em falta** percorre as células editáveis em falta, incluindo o comportamento. As avaliações com grelha calculam as notas a partir das questões. Abre o título do teste para as corrigir.
4. Clica no resultado para ver os pesos efetivos. Um asterisco identifica um resultado provisório. Uma nota em branco fica fora da média. Zero é uma nota.
5. Para rever vários períodos, abre **Relatórios** e escolhe a turma.

| Ação | Como fazer |
| --- | --- |
| Selecionar uma coluna editável | Clicar na respetiva letra |
| Alargar uma coluna | Arrastar a margem direita da letra |
| Ocultar | Botão direito numa célula editável e **Ocultar coluna** |
| Recuperar colunas | **Mostrar colunas** |
| Repetir uma nota | Arrastar o canto verde para baixo ou selecionar o intervalo e usar Ctrl+D |
| Copiar ou colar | Ctrl+C ou Ctrl+V. A colagem na pauta segue a posição das células. Confirma os nomes antes de aplicar |
| Limpar um intervalo | Selecionar e premir Delete |
| Desfazer ou refazer | Ctrl+Z ou Ctrl+Y, até 30 operações na folha aberta |
| Ampliar ou reduzir | Botões + e − na barra da folha |

O navegador guarda o zoom e as larguras por docente e folha. As colunas ocultas reaparecem ao reabrir a pauta. O histórico de edição termina ao sair da folha ou importar um livro. O **Histórico de alterações** mantém os registos de auditoria.

## Experimentar a importação com dados fictícios

Usa uma turma de ensaio sem dados reais e o [livro de exemplo](exemplo-pauta.xlsx).

1. Cria uma turma e adiciona os quatro alunos da folha **Alunos**, com os respetivos números.
2. Abre um período vazio, arrasta o livro para a pauta e escolhe a folha **Notas**. A ordem dos alunos é diferente de propósito.
3. Confirma as colunas Número, Nome e Final. A escala do final neste exemplo é 0 a 100. Escolhe **Nova avaliação** em Teste 1 e Ficha. Para ambas escolhe o mesmo critério, máximo 20 e percentagem 50. Os valores do exemplo estão em pontos.
4. Seleciona **Comparar resultados**. Confirma a correspondência dos quatro alunos. Bruno deve ter 80 % e Daniel 70 %. A ficha da Carla fica vazia e a média provisória é 70 %. Os arredondamentos dependem da disciplina.
5. Volta atrás para corrigir o mapeamento ou confirma a importação. Depois de confirmar, usa a própria pauta para corrigir notas individuais.

### Antes de usar um livro real

- Usa um livro .xlsx até 700 KB, com uma linha de cabeçalho, até 100 colunas de avaliação selecionadas e até 200 notas por coluna. Guarda-o depois de recalcular as fórmulas. A aplicação lê os valores guardados e não executa fórmulas nem macros.
- Seleciona uma folha e um período de cada vez. Se o Excel apresentar 85 % e guardar 0,85, escolhe **Percentagem do Excel (0 a 1)** para essa avaliação e **Fração de 1** se o final também estiver nesse formato.
- Se indicares nome e número, ambos têm de coincidir. Revê as linhas ignoradas. Corrige os nomes em conflito antes de importar. Os alunos têm de existir na turma. Células vazias conservam a nota anterior.
- Confirma as escalas e os pesos antes de gravar. As novas avaliações recebem a percentagem indicada dentro de cada critério. As anteriores dividem o restante na proporção dos seus pesos. A coluna Final do Excel serve apenas para comparação. O comportamento e as pontuações por questão são lançados separadamente.
- A confirmação grava o conjunto numa transação. Períodos fechados, notas inválidas ou alterações posteriores à simulação impedem a gravação.

## Guião de avaliação de usabilidade

Convida cinco docentes habituados ao Excel a experimentar, individualmente e sem demonstração inicial. Usa uma cópia independente dos dados fictícios por pessoa. Pede a cada participante que encontre a pauta, lance uma nota em falta, corrija um engano, explique uma média e compare os resultados com o livro de exemplo.

Regista o tempo, os pedidos de ajuda, os erros e se cada tarefa foi concluída sem intervenção. No fim, pergunta qual foi o passo menos claro. Repete as mesmas tarefas no modo completo, alternando a ordem dos modos entre participantes.
