# Futecross

Jogo de palavras cruzadas de futebol com 500 respostas únicas em 11 categorias, incluindo 117 clubes brasileiros.
Abra Futecross.html em um navegador moderno para jogar sem conexão. O histórico das últimas 65 respostas fica no navegador quando o armazenamento local está disponível.

## Desenvolvimento

O projeto usa HTML, CSS e módulos JavaScript sem dependências de execução. Sirva a pasta com `python -m http.server 3000` e abra http://localhost:3000. A versão modular carrega data/entries.json a cada abertura. Use `node build.mjs` para atualizar a cópia independente depois de qualquer alteração.

- app.mjs controla a interface, o teclado, o relógio e a vitória.
- generate.mjs amostra por categoria e tenta encaixes conectados em até 18 × 18. A busca é heurística e pode falhar mesmo quando uma solução existe.
- validate.mjs reconstrói as sequências completas de casas para validar cada tentativa na ordem de inserção.
- style.css contém as regras para tela, celular e impressão em A4.

## Verificação

Use Node 22.12 ou superior para executar `node test.mjs`. O teste examina a base, gera 80 partidas mistas e faz dez rodadas de 20 palavras por categoria. Execute `python test_ui.py` com Playwright e Chromium em /usr/bin/chromium após gerar a versão independente. O teste grava capturas e PDFs em /tmp.

## Banco

Cada registro deve ter id único, answer único em A–Z sem espaços ou acentos (2 a 18 caracteres), category, clues com uma ou mais pistas, difficulty (easy, medium ou hard) e clueType. As categorias são lidas do arquivo. A amostragem dá peso maior aos clubes brasileiros nas partidas gerais. A dificuldade é editorial e aproximada.

As pistas de clubes, termos e destaques históricos foram redigidas para o jogo. Os dados de jogadores usam o [conjunto de David Cariboo baseado no Transfermarkt](https://www.kaggle.com/datasets/davidcariboo/player-scores) e a tabela squads da [Fjelstul World Cup Database](https://github.com/jfjelstul/worldcup), de Joshua C. Fjelstul. Parte das pistas foi gerada a partir de nomes, posições, cidades de nascimento e camisas em elencos de Copas. O número da camisa indica inscrição no elenco. A validação automática não atesta fatos históricos, a atividade atual de cada clube ou a grafia de todos os nomes. Consulte as condições das fontes antes de redistribuir ou explorar comercialmente a base.
