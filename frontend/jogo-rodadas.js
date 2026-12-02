// Rodadas do jogo "Encontre os erros". ARQUIVO GERADO por scripts/gerar-rodadas.py:
// não edite à mão; mude o gerador e rode `python scripts/gerar-rodadas.py`.
// Cada linha é uma atribuição; algumas têm UM erro (léxico ou sintático), as outras estão
// corretas e servem para despistar. "erros" é quantos erros a rodada tem; o backend confere
// isso em tests/test_jogo.py, analisando cada linha separadamente (o parser para no primeiro
// erro sintático). Entre os marcadores abaixo fica um JSON puro, lido também pelo Python.
window.RODADAS_JOGO =
/* INICIO-RODADAS */
[
 {
  "nivel": 1,
  "dificuldade": "fácil",
  "titulo": "Loja 1",
  "segundos": 90,
  "erros": 3,
  "linhas": [
   "preco = 10",
   "qtd = 3 @ 2",
   "total = preco * qtd",
   "desconto = 5 +",
   "final = total - desconto",
   "nome = \"Loja"
  ]
 },
 {
  "nivel": 2,
  "dificuldade": "fácil",
  "titulo": "Loja 2",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "total = 2.2 * 20",
   "troco = total /",
   "frete = \"Aviso",
   "preco = 50 * frete",
   "imposto = preco / 50",
   "subtotal = preco @ total"
  ]
 },
 {
  "nivel": 3,
  "dificuldade": "fácil",
  "titulo": "Escola 1",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "nota1 = 3.8",
   "nota3 = nota1 / 20 -",
   "nota2 = nota1 / 25 ?",
   "peso = 20 + 12",
   "aulas = 1.2",
   "faltas = nota1 + $"
  ]
 },
 {
  "nivel": 4,
  "dificuldade": "fácil",
  "titulo": "Retângulo 1",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "lado = 15",
   "dobro = 3 / 6.6",
   "largura = dobro)",
   "area = dobro - lado",
   "altura = lado @ area",
   "metade = lado ?"
  ]
 },
 {
  "nivel": 5,
  "dificuldade": "fácil",
  "titulo": "Viagem 1",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "distancia = 9.8 / 9.5",
   "consumo = distancia)",
   "paradas = distancia + consumo",
   "custo = 50 - paradas + $",
   "pedagio = 7.3 + 4",
   "velocidade distancia"
  ]
 },
 {
  "nivel": 6,
  "dificuldade": "fácil",
  "titulo": "Banco 1",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "taxa = 50",
   "juros = 25 * taxa",
   "deposito = \"Total",
   "rendimento = 2 * taxa",
   "meses = taxa)",
   "tarifa = 2 *"
  ]
 },
 {
  "nivel": 7,
  "dificuldade": "fácil",
  "titulo": "Receita 1",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "leite = 2.3 + 25",
   "sobra = leite + 2 ?",
   "porcoes = 4)",
   "medida = sobra * 20",
   "fornadas = sobra - 1.6 + $",
   "farinha = porcoes * medida"
  ]
 },
 {
  "nivel": 8,
  "dificuldade": "fácil",
  "titulo": "Física 1",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "aceleracao = 12",
   "energia = 50 + $",
   "massa = 25 - 6.9",
   "gravidade = 100 ?",
   "potencia energia",
   "altura = massa"
  ]
 },
 {
  "nivel": 9,
  "dificuldade": "fácil",
  "titulo": "Mercado 1",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "feijao = 100",
   "parcela = feijao",
   "arroz = feijao / parcela",
   "oleo = \"Aviso",
   "cupom = 20 * arroz)",
   "carrinho feijao"
  ]
 },
 {
  "nivel": 10,
  "dificuldade": "fácil",
  "titulo": "Academia 1",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "repeticoes = 4",
   "series = 2 @ 100",
   "altura = 25 * 25 + $",
   "peso = repeticoes)",
   "descanso = 3 / 25",
   "carga = peso"
  ]
 },
 {
  "nivel": 11,
  "dificuldade": "fácil",
  "titulo": "Videogame 1",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "fase = 15",
   "moedas = fase + 100",
   "dano = moedas / fase",
   "nivel = 4 * 25)",
   "bonus = 4.4 / moedas ?",
   "vidas bonus"
  ]
 },
 {
  "nivel": 12,
  "dificuldade": "fácil",
  "titulo": "Temperatura 1",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "celsius = 1.3",
   "amplitude = 2",
   "minima = celsius / 12 /",
   "ajuste = celsius",
   "fahrenheit = 4.2 / 3.4 + $",
   "kelvin = fahrenheit)"
  ]
 },
 {
  "nivel": 13,
  "dificuldade": "fácil",
  "titulo": "Salário 1",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "desconto = 15",
   "extra = 10 /",
   "salario = extra * 4",
   "horas = \"Total",
   "liquido = 9.6 * 8.6",
   "bruto = liquido)"
  ]
 },
 {
  "nivel": 14,
  "dificuldade": "fácil",
  "titulo": "Cinema 1",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "ocupados = 12",
   "sessoes ocupados",
   "receita = \"Olá",
   "combo = ocupados / sessoes",
   "lugares = combo - ocupados",
   "pipoca = lugares * combo ?"
  ]
 },
 {
  "nivel": 15,
  "dificuldade": "fácil",
  "titulo": "Conta de luz 1",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "bandeira = 2 - 100",
   "valor 20",
   "kwh = 10",
   "multa = bandeira)",
   "dias = \"Aviso",
   "tarifa = 5"
  ]
 },
 {
  "nivel": 16,
  "dificuldade": "fácil",
  "titulo": "Horta 1",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "canteiros = 20 + 2.3",
   "colheita = \"Total",
   "vendas = canteiros",
   "adubo colheita * vendas",
   "perdas = canteiros + $",
   "safra = perdas - canteiros"
  ]
 },
 {
  "nivel": 17,
  "dificuldade": "fácil",
  "titulo": "Biblioteca 1",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "devolvidos = 20",
   "reservas = 3",
   "acervo = 10 * reservas)",
   "livros 9.1 - acervo",
   "multa = 4 + reservas",
   "dias = 25 @ 20"
  ]
 },
 {
  "nivel": 18,
  "dificuldade": "fácil",
  "titulo": "Corrida 1",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "metros = 25 * 50",
   "tempo_volta = metros / / 15",
   "recorde = tempo_volta + metros",
   "tempo_total = metros",
   "pausa = metros + recorde + $",
   "voltas = pausa)"
  ]
 },
 {
  "nivel": 19,
  "dificuldade": "fácil",
  "titulo": "Pizzaria 1",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "pessoas = 3",
   "sabores = pessoas / 3",
   "conta = sabores + 15 ?",
   "sobras = pessoas *",
   "pizzas = 3.5 * 3",
   "fatias pessoas"
  ]
 },
 {
  "nivel": 20,
  "dificuldade": "fácil",
  "titulo": "Estoque 1",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "entrada = 10",
   "perda = entrada @ 100",
   "lote = 50)",
   "saida = 100 / lote",
   "estoque = 12 * 7.8",
   "reposicao estoque"
  ]
 },
 {
  "nivel": 21,
  "dificuldade": "fácil",
  "titulo": "Mensagens 1",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "sobrenome = \"Olá, \"",
   "titulo = \"Silva\" @ sobrenome",
   "aviso = \"Silva\" + sobrenome ?",
   "mensagem = \"Ana\"",
   "texto = \"Ana\")",
   "assinatura = \"Obrigado\""
  ]
 },
 {
  "nivel": 22,
  "dificuldade": "fácil",
  "titulo": "Loja 3",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "imposto = 2 * 3",
   "troco = imposto)",
   "qtd troco",
   "total = imposto",
   "preco = 2.5 @ qtd",
   "frete = preco"
  ]
 },
 {
  "nivel": 23,
  "dificuldade": "fácil",
  "titulo": "Escola 2",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "faltas = 5 * 2",
   "media = faltas - 10",
   "nota1 = media - 2",
   "bonus = faltas)",
   "nota3 = 6.2 /",
   "aulas = 25 - nota3 + $"
  ]
 },
 {
  "nivel": 24,
  "dificuldade": "fácil",
  "titulo": "Retângulo 2",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "area = 100 * 10",
   "escala area",
   "altura = 1.9 / escala",
   "metade = 7.5 *",
   "largura = area @ altura",
   "dobro = 5"
  ]
 },
 {
  "nivel": 25,
  "dificuldade": "fácil",
  "titulo": "Viagem 2",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "tempo = 3 / 25",
   "consumo tempo + 25",
   "paradas = 5",
   "distancia = \"Total",
   "velocidade = 4 + $",
   "custo = velocidade + 1.1"
  ]
 },
 {
  "nivel": 26,
  "dificuldade": "fácil",
  "titulo": "Banco 2",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "juros = 25",
   "taxa = juros / 15 ?",
   "meses = taxa + $",
   "saque = juros",
   "saldo = 4.1 +",
   "rendimento = saque"
  ]
 },
 {
  "nivel": 27,
  "dificuldade": "fácil",
  "titulo": "Receita 2",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "ovos = 50 - 9.2",
   "farinha = \"Aviso",
   "fornadas = farinha + ovos ?",
   "porcoes = 12 * farinha",
   "leite = 6.2)",
   "medida = 12 / leite"
  ]
 },
 {
  "nivel": 28,
  "dificuldade": "fácil",
  "titulo": "Física 2",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "gravidade = 25",
   "energia 100",
   "trabalho = gravidade / energia ?",
   "potencia = 2.4 - 3.7",
   "aceleracao = 20 - 2 /",
   "altura = 3"
  ]
 },
 {
  "nivel": 29,
  "dificuldade": "fácil",
  "titulo": "Mercado 2",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "arroz = 4.6 + 1.7",
   "economia = 20",
   "carrinho 5",
   "cupom = carrinho",
   "parcela = 25 + 5 + $",
   "oleo = arroz ?"
  ]
 },
 {
  "nivel": 30,
  "dificuldade": "fácil",
  "titulo": "Academia 2",
  "segundos": 100,
  "erros": 3,
  "linhas": [
   "altura = 9.3 - 15",
   "series = 4",
   "volume = \"Fim",
   "peso = 25 / altura",
   "descanso series * 12",
   "carga = peso / + altura"
  ]
 },
 {
  "nivel": 31,
  "dificuldade": "médio",
  "titulo": "Letras e números",
  "segundos": 100,
  "erros": 4,
  "linhas": [
   "a = 2",
   "b = a ++ 3",
   "c = (a + b",
   "d = 4x",
   "e = c / 2",
   "f = d * $",
   "g = e - 1"
  ]
 },
 {
  "nivel": 32,
  "dificuldade": "médio",
  "titulo": "Retângulo 3",
  "segundos": 110,
  "erros": 4,
  "linhas": [
   "largura = 8",
   "altura 5",
   "area = largura × altura",
   "perimetro = 2 * (largura + altura)",
   "metade = area / 2)",
   "dobro = = area * 2",
   "media = (area + perimetro) / 2"
  ]
 },
 {
  "nivel": 33,
  "dificuldade": "médio",
  "titulo": "Loja 4",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "frete = 2 * (5 - 8.3)",
   "subtotal = ((frete * 15) * 2",
   "qtd = frete - 100",
   "def = (qtd / subtotal) * frete",
   "total = \"Fim",
   "desconto = total / (frete + 20)",
   "imposto 4 + 2.7",
   "preco = (troco - total) - qtd"
  ]
 },
 {
  "nivel": 34,
  "dificuldade": "médio",
  "titulo": "Escola 3",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "aulas = 5 - 3",
   "faltas = 1.3 * (aulas + 4)",
   "bonus = aulas / (faltas - 4) * 3,4",
   "media = aulas + (bonus @ faltas)",
   "peso = 8.5 * (bonus + 4.2)",
   "nota2 = 4.8 + 50 × 2",
   "nota1 = aulas * 10 ÷ 2",
   "nota3 = (bonus / nota1) - 3"
  ]
 },
 {
  "nivel": 35,
  "dificuldade": "médio",
  "titulo": "Retângulo 4",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "lado = 12 / (4 * 5.6)",
   "escala = (lado * 5) * 12 ÷ 2",
   "altura = escala + (5 + lado) * 9,9",
   "largura = escala / altura",
   "dobro = 10 + lado",
   "area = 50 * (escala + 6.5)",
   "perimetro = altura / + lado",
   "metade = largura / escala *"
  ]
 },
 {
  "nivel": 36,
  "dificuldade": "médio",
  "titulo": "Viagem 3",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "paradas = 20 * (7.3 * 25)",
   "and = paradas / (2 - 2.2)",
   "tempo = 4n + custo / paradas",
   "litros = (custo @ paradas) + tempo",
   "velocidade = litros * paradas velocidade",
   "distancia = 4.8 / litros",
   "consumo = litros - (paradas - 4)",
   "pedagio = litros * paradas"
  ]
 },
 {
  "nivel": 37,
  "dificuldade": "médio",
  "titulo": "Banco 3",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "taxa = (3 / 6.9) - 50",
   "juros = taxa - (15 * 10",
   "rendimento = taxa + (juros @ 7.6)",
   "meses = 5.9 - (taxa - rendimento)",
   "return = rendimento - juros",
   "deposito = 8.6 * (rendimento * juros)",
   "saldo = (rendimento + 12) * 3.9",
   "tarifa = \"Aviso"
  ]
 },
 {
  "nivel": 38,
  "dificuldade": "médio",
  "titulo": "Receita 3",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "leite = 5 - (10 * 5.4)",
   "ovos = (leite + 15) + 100",
   "medida = (2.7 * + ovos) * 15",
   "acucar = \"Olá",
   "porcoes = (leite - 20) + 2 × 2",
   "sobra = 10 / (porcoes - leite)",
   "import = medida - (acucar / 4)",
   "farinha = (acucar * medida) / ovos"
  ]
 },
 {
  "nivel": 39,
  "dificuldade": "médio",
  "titulo": "Física 3",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "gravidade = 20 * (3.8 - 100)",
   "trabalho = \"Total",
   "if = 20 - (trabalho / 3)",
   "forca = aceleracao + trabalho",
   "altura = 20 @ 4",
   "energia = (5.8 + 100) + altura",
   "massa = 50 / (10 + 3)",
   "potencia = 15 * (gravidade + trabalho) -"
  ]
 },
 {
  "nivel": 40,
  "dificuldade": "médio",
  "titulo": "Mercado 3",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "carrinho = (50 / 2) * 4.9",
   "parcela = carrinho * 3",
   "for = 3 + parcela",
   "arroz = parcela - (cupom + carrinho)",
   "economia (arroz + carrinho) + parcela",
   "parcelas = 2 / cupom",
   "feijao = \"Aviso",
   "oleo = economia + cupom × 2"
  ]
 },
 {
  "nivel": 41,
  "dificuldade": "médio",
  "titulo": "Academia 3",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "repeticoes = (9.2 + 15) - 3.6",
   "imc = repeticoes - (4 * 1.3)",
   "descanso = (repeticoes * imc) * 20",
   "altura = 6.8 / descanso * 4,5",
   "peso = descanso * repeticoes",
   "volume = altura - descanso + $",
   "series = 3n + 20 - altura",
   "carga 3 / descanso"
  ]
 },
 {
  "nivel": 42,
  "dificuldade": "médio",
  "titulo": "Videogame 2",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "pontos = 2 + 50",
   "bonus = ((pontos * 10) - 4.5",
   "fase = pontos * (bonus + 5)",
   "escudo = 2 + (pontos + fase)",
   "moedas = 2 + bonus",
   "nivel = bonus @ moedas",
   "import = 50 * pontos",
   "vidas = bonus + (1.1 - dano) * 8,8"
  ]
 },
 {
  "nivel": 43,
  "dificuldade": "médio",
  "titulo": "Temperatura 2",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "maxima = 4.5 * 5",
   "celsius = 12 + maxima",
   "fahrenheit = ((10 - celsius) / maxima",
   "media (celsius + maxima) * 50",
   "minima = fahrenheit * (maxima / media) * 8,2",
   "ajuste = maxima / 3",
   "amplitude = 3.7 * (2 - ajuste)",
   "kelvin = fahrenheit - (minima × 5)"
  ]
 },
 {
  "nivel": 44,
  "dificuldade": "médio",
  "titulo": "Salário 2",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "horas = (50 - 4) - 50",
   "salario = horas / 2",
   "for = (4 + 3) * 3",
   "vale = \"Fim",
   "extra = (bruto * 10",
   "adicional = 3 / 9.7",
   "desconto = (bruto + 3) - vale * 5,2",
   "liquido = adicional / (2 + horas)"
  ]
 },
 {
  "nivel": 45,
  "dificuldade": "médio",
  "titulo": "Cinema 2",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "sessoes = (25 / 2.7) * 25",
   "livres = (sessoes × 2) - 10",
   "pipoca = livres + sessoes",
   "ocupados = pipoca + livres 10",
   "combo = pipoca + 25",
   "receita = pipoca + (combo / ocupados) * 4,5",
   "lugares = combo * 2",
   "ingresso = (combo + 3"
  ]
 },
 {
  "nivel": 46,
  "dificuldade": "médio",
  "titulo": "Conta de luz 2",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "kwh = 3 * 20",
   "tarifa = 50 + kwh",
   "valor = (tarifa + 3.8) + kwh",
   "bandeira valor / 25",
   "multa = bandeira * (tarifa + valor)",
   "media_dia = \"Bom dia",
   "dias = kwh - 2 + $",
   "consumo = 100 ÷ (100 / kwh)"
  ]
 },
 {
  "nivel": 47,
  "dificuldade": "médio",
  "titulo": "Horta 2",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "regas = 8.5 * 12",
   "canteiros = \"Olá",
   "safra = canteiros @ regas",
   "mudas = (safra ÷ regas) - 100",
   "adubo = mudas * 5",
   "colheita = (regas - mudas) + safra",
   "perdas = mudas * canteiros * 8,1",
   "vendas = 4.8 / adubo"
  ]
 },
 {
  "nivel": 48,
  "dificuldade": "médio",
  "titulo": "Biblioteca 2",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "dias = (10 * 4.3) + 12",
   "livros = dias @ (25 * 5.2)",
   "devolvidos = (dias / livros",
   "reservas = (livros + 50) + devolvidos",
   "emprestimos = livros - dias ÷ 2",
   "acervo = (12 / dias) / devolvidos",
   "multa (9.5 * devolvidos) - reservas",
   "atraso = (2.4 + livros) - reservas"
  ]
 },
 {
  "nivel": 49,
  "dificuldade": "médio",
  "titulo": "Corrida 2",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "voltas = 10 * (3 + 4.4)",
   "metros = 10 / (voltas - 50)",
   "tempo_volta metros + 12",
   "recorde = (2.4 / 1.4",
   "distancia = 25 / (tempo_volta + voltas)",
   "pausa = recorde * (distancia - 12) -",
   "ritmo = metros / (4 - 3.9)",
   "tempo_total = metros - recorde ÷ 2"
  ]
 },
 {
  "nivel": 50,
  "dificuldade": "médio",
  "titulo": "Pizzaria 2",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "porcao = 50 * 7.5",
   "sobras = 100 @ porcao",
   "pessoas = (porcao / sobras",
   "conta = sobras + (10 - pessoas)",
   "sabores = pessoas - conta",
   "pizzas = conta / porcao",
   "borda = pizzas + sobras 10",
   "fatias = sabores * pessoas * 3,6"
  ]
 },
 {
  "nivel": 51,
  "dificuldade": "médio",
  "titulo": "Estoque 2",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "saida = (10 * 2.1) * 3",
   "perda = saida - 4 10",
   "reposicao = perda + saida",
   "pedido = ((perda * 25) / reposicao",
   "minimo = reposicao - 10 ÷ 2",
   "entrada = 4n + 4 * (reposicao / perda)",
   "lote = (reposicao - minimo) * saida",
   "estoque = 10 * 100"
  ]
 },
 {
  "nivel": 52,
  "dificuldade": "médio",
  "titulo": "Mensagens 2",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "sobrenome = \"Obrigado\"",
   "texto \"Bem-vindo\" + sobrenome",
   "else = \"Aviso: \"",
   "mensagem = \"Bem-vindo\" + assinatura × 2",
   "nome = \"Obrigado\" + texto 10",
   "saudacao = \"Aviso: \" + mensagem",
   "titulo = \"Silva\" + nome",
   "aviso = \"Olá, \""
  ]
 },
 {
  "nivel": 53,
  "dificuldade": "médio",
  "titulo": "Loja 5",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "frete = (25 - 25) * 4",
   "imposto = 6.6 - frete",
   "preco = 2 - (8.8 / imposto)",
   "qtd = imposto - (preco / 9.8) *",
   "total = 4 - 12 * 1,3",
   "desconto = 4a + (qtd * total) * 2",
   "subtotal = total + 2.2",
   "troco = (frete × imposto) - desconto"
  ]
 },
 {
  "nivel": 54,
  "dificuldade": "médio",
  "titulo": "Escola 4",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "faltas = 8.4 - (2.7 + 5.1)",
   "bonus = (faltas × 2) / 25",
   "nota3 = (25 + 8.7) - * 50",
   "nota2 = 8.6 ÷ bonus",
   "aulas = 15 / (bonus / nota2)",
   "media = nota3 / faltas",
   "and = (8.3 * 20) / 9.6",
   "nota1 = (bonus + nota3) - 3"
  ]
 },
 {
  "nivel": 55,
  "dificuldade": "médio",
  "titulo": "Retângulo 5",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "escala = 12 - 5",
   "perimetro = 3x + escala + 20",
   "dobro = perimetro ÷ escala",
   "metade = (escala / 3) + 15",
   "largura = escala - 50",
   "altura = (8.6 - escala) / largura",
   "area = escala × metade",
   "lado = 2.3 * (7.1 / 12) 2"
  ]
 },
 {
  "nivel": 56,
  "dificuldade": "médio",
  "titulo": "Viagem 4",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "consumo = (10 + 3) / 20",
   "paradas = consumo * 20",
   "pedagio = (paradas + 12) - 3",
   "tempo = pedagio - + paradas",
   "velocidade = pedagio / paradas)",
   "litros = consumo / paradas",
   "custo = paradas - litros ÷ 2",
   "distancia = \"Aviso"
  ]
 },
 {
  "nivel": 57,
  "dificuldade": "médio",
  "titulo": "Banco 4",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "meses = (3 * 12) + 10",
   "taxa = meses @ 5",
   "rendimento = (20 * taxa) - meses",
   "juros = meses / rendimento + $",
   "deposito = (rendimento + 15) + juros",
   "tarifa = (taxa - 10) + meses",
   "saque = taxa + meses ÷ 2",
   "saldo = 3 / 20 * 9,5"
  ]
 },
 {
  "nivel": 58,
  "dificuldade": "médio",
  "titulo": "Receita 4",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "ovos = 5.7 * 20",
   "sobra = ovos * 100)",
   "acucar = ovos * sobra",
   "farinha = 6.7 - (20 + 2.2) farinha",
   "medida = (acucar * sobra) @ 2",
   "leite = 50 - (6.8 - acucar)",
   "fornadas = ovos ÷ (sobra + 3)",
   "porcoes = (medida + farinha) * 5.1"
  ]
 },
 {
  "nivel": 59,
  "dificuldade": "médio",
  "titulo": "Física 4",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "massa = (2 * 12) / 5",
   "forca = \"Aviso",
   "trabalho = 25 * (massa * forca)",
   "altura = 4 + (massa / forca)",
   "aceleracao = (forca / trabalho",
   "energia = trabalho * * altura",
   "gravidade = trabalho - energia)",
   "potencia = 2.1 * 100"
  ]
 },
 {
  "nivel": 60,
  "dificuldade": "médio",
  "titulo": "Mercado 4",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "parcela = 15 + (25 / 3)",
   "carrinho parcela * 50",
   "arroz = 2.9 + carrinho",
   "parcelas = carrinho @ 3",
   "oleo = 2n + parcelas * 25",
   "cupom = parcela - (15 - oleo)",
   "economia = parcelas - parcela",
   "def = oleo * 15"
  ]
 },
 {
  "nivel": 61,
  "dificuldade": "médio",
  "titulo": "Academia 4",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "series = (8.8 * 4) - 4",
   "carga = \"Olá",
   "altura 100 / (15 - series)",
   "repeticoes = series / carga",
   "peso = series - (repeticoes / carga)",
   "descanso = 2n + (12 + 10) * carga",
   "volume = 4.5 - (7.4 + 3.6)",
   "imc = (20 / repeticoes) - 6.4 × 2"
  ]
 },
 {
  "nivel": 62,
  "dificuldade": "médio",
  "titulo": "Videogame 3",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "vidas = 4 + (7.6 + 2)",
   "pontos = 3 × (vidas - 7.3)",
   "nivel = pontos + (vidas - 4)",
   "dano = nivel / pontos",
   "fase = pontos + nivel + $",
   "bonus = vidas - pontos * 2,4",
   "moedas = 25 - fase",
   "escudo = 2x + dano * (10 + vidas)"
  ]
 },
 {
  "nivel": 63,
  "dificuldade": "médio",
  "titulo": "Temperatura 3",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "media = 4 + 25",
   "amplitude = 5 * (1.3 + 2)",
   "kelvin = (media / 20) * amplitude +",
   "ajuste = media + kelvin",
   "fahrenheit = kelvin * (media + 5.4) + $",
   "celsius = (amplitude + 50) + ajuste celsius",
   "minima = (amplitude @ fahrenheit) / 15",
   "maxima = (15 + 4) + kelvin"
  ]
 },
 {
  "nivel": 64,
  "dificuldade": "médio",
  "titulo": "Salário 3",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "horas = 10 + 5",
   "salario = horas + 15 × 2",
   "liquido = (8.5 * 5.9) * salario",
   "desconto = (5 * salario) * 4 2",
   "extra = \"Bom dia",
   "vale = 15 - salario",
   "adicional = desconto - (extra - 3) * 7,5",
   "bruto = extra / (100 + horas)"
  ]
 },
 {
  "nivel": 65,
  "dificuldade": "médio",
  "titulo": "Cinema 3",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "livres = (4 * 8.7) * 100",
   "ingresso = livres - (100 * 12) +",
   "lugares = livres + (ingresso * / 3.6)",
   "combo = lugares * 2.9",
   "pipoca = lugares * combo * 8,5",
   "receita = 10 / 10 + $",
   "ocupados = livres - (ingresso + 10)",
   "sessoes = lugares + 100"
  ]
 },
 {
  "nivel": 66,
  "dificuldade": "médio",
  "titulo": "Conta de luz 3",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "kwh = 2.9 / (5.9 - 15)",
   "consumo = kwh * (12 - * 20)",
   "dias = \"Bom dia",
   "bandeira = consumo + kwh",
   "media_dia = bandeira / consumo",
   "multa = dias - consumo × 2",
   "tarifa = consumo * (bandeira - 8.1) * 2,5",
   "valor = dias / (10 - 2)"
  ]
 },
 {
  "nivel": 67,
  "dificuldade": "médio",
  "titulo": "Horta 3",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "canteiros = 12 / (20 - 12)",
   "perdas = \"Total",
   "vendas = 20 + 4",
   "regas = 3 - (perdas + vendas)",
   "colheita = 3 @ vendas",
   "safra = (regas * 9.1) * canteiros",
   "mudas = perdas - 15 * 8,2",
   "adubo = 2.2 - regas × 2"
  ]
 },
 {
  "nivel": 68,
  "dificuldade": "médio",
  "titulo": "Biblioteca 3",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "multa = 15 - 3.6",
   "atraso = multa / 8.4",
   "dias = (atraso + multa) / 3",
   "livros = 3 - (9.9 / 3)",
   "acervo = livros - dias ÷ 2",
   "emprestimos = 3.2 - acervo + $",
   "devolvidos = 3 + (9.5 × 100)",
   "reservas 10 / emprestimos"
  ]
 },
 {
  "nivel": 69,
  "dificuldade": "médio",
  "titulo": "Corrida 3",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "tempo_volta = (9.1 / 3) - 50",
   "tempo_total = (tempo_volta / 6.2) + 3.5 + $",
   "metros = (tempo_volta + 12) / tempo_total)",
   "voltas = metros * 100",
   "recorde = 20 - voltas",
   "distancia = tempo_total / 3.7 *",
   "ritmo = metros * 1.9",
   "pausa = distancia - voltas ÷ 2"
  ]
 },
 {
  "nivel": 70,
  "dificuldade": "médio",
  "titulo": "Pizzaria 3",
  "segundos": 120,
  "erros": 4,
  "linhas": [
   "porcao = 5.5 - 1.4",
   "sabores = porcao * (12 / 2)",
   "sobras = \"Total",
   "pessoas (sabores - 10) - 5",
   "borda = porcao * sabores",
   "fatias = (10 - porcao) * / sobras",
   "pizzas = (borda / 7.6) × 3",
   "conta = 4 / porcao"
  ]
 },
 {
  "nivel": 71,
  "dificuldade": "difícil",
  "titulo": "Variáveis",
  "segundos": 120,
  "erros": 5,
  "linhas": [
   "x = 10",
   "y = x * (2 + 3)",
   "if = 5",
   "z = y - - 1",
   "w = 3,5 * x",
   "k = \"texto' + y",
   "r = (x + y) * (z - 2",
   "s = r / 4"
  ]
 },
 {
  "nivel": 72,
  "dificuldade": "difícil",
  "titulo": "Juros",
  "segundos": 120,
  "erros": 5,
  "linhas": [
   "base = 7",
   "taxa = 0.15",
   "juros = base * taxa",
   "total = base + juros * 2.5.1",
   "x = (base + (taxa * 2)",
   "valor = total // 2",
   "y = base taxa",
   "final = valor + y",
   "z = 5e3 + 1"
  ]
 },
 {
  "nivel": 73,
  "dificuldade": "difícil",
  "titulo": "Loja 6",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "imposto = 4 * 8.4 * (100 - 2.3)",
   "subtotal = 25 - (15 / imposto) ?",
   "desconto = imposto + (12 / subtotal) - 3.1",
   "frete = 4n + (1.3 + 2) - 4",
   "and = desconto - (4 - 4)",
   "qtd = desconto / 4",
   "total = (imposto + subtotal) * 6.6",
   "troco = preco * 10 * ()",
   "imposto2 = -qtd / preco"
  ]
 },
 {
  "nivel": 74,
  "dificuldade": "difícil",
  "titulo": "Escola 5",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "media = 25 * (12 + 3.5)",
   "nota2 = \"Bom dia",
   "peso = = (media * nota2) * 5 + 50",
   "bonus = 2 - (media - peso)",
   "nota1 = (nota2 / 50) / bonus",
   "aulas = (1.5 - nota2",
   "faltas = aulas - (5.7 * peso)",
   "nota3 = 50 / 4 × 2",
   "media2 = aulas - 20 + 2.4.1"
  ]
 },
 {
  "nivel": 75,
  "dificuldade": "difícil",
  "titulo": "Retângulo 6",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "largura = 20 / 15",
   "lado = ((10 + largura) - 12",
   "escala = largura + (lado - 4.1) ?",
   "metade = (lado * largura) ÷ 20 / escala",
   "area = 7.5 - (metade / 15) * ()",
   "altura = 2.4 / largura",
   "dobro = metade + escala",
   "perimetro = largura / metade / (10 * escala) * 5e2",
   "largura2 = (lado + altura) * 50"
  ]
 },
 {
  "nivel": 76,
  "dificuldade": "difícil",
  "titulo": "Viagem 5",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "distancia = (5 / 100) - 20 + 4.5",
   "tempo = (12 + 25) + distancia 10",
   "velocidade = 3 * 2 * (2 / distancia)",
   "consumo = (velocidade ÷ tempo) - 25 - distancia",
   "litros = \"Fim",
   "paradas = distancia * (litros * 100) ** 2",
   "custo = consumo + 3.8",
   "pedagio = distancia * paradas; x = 1",
   "distancia2 = 20 - (3 + 50) - paradas"
  ]
 },
 {
  "nivel": 77,
  "dificuldade": "difícil",
  "titulo": "Banco 5",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "taxa = (3 / 5) / 6.8",
   "meses = 3 + (taxa × 3)",
   "saque = (meses - taxa) * 25 ?",
   "rendimento = 4.4 * saque",
   "saldo = 3a + meses / rendimento",
   "juros = meses / 12",
   "deposito = (7.2 - meses) * saldo",
   "tarifa = round((juros + 100) * 10)",
   "taxa2 = \"Total"
  ]
 },
 {
  "nivel": 78,
  "dificuldade": "difícil",
  "titulo": "Receita 5",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "acucar = (3.7 - 15) / 4.3",
   "fornadas = acucar + 100",
   "leite = 100 + fornadas",
   "farinha = \"Aviso",
   "porcoes = leite / acucar - (2.5 + fornadas) × 2",
   "sobra = (100 / 20) / fornadas / 4",
   "ovos = (sobra - acucar",
   "medida = leite + porcoes // 2",
   "acucar2 = 2x + leite + 2"
  ]
 },
 {
  "nivel": 79,
  "dificuldade": "difícil",
  "titulo": "Física 5",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "gravidade = (5 / 6.2) * 3",
   "forca = -gravidade + (2 / 12)",
   "massa = 8.7 * (15 * 50)",
   "trabalho = forca / 3.2 * 4e3",
   "potencia = massa - trabalho * (forca / 5)",
   "aceleracao = 5.5 * forca",
   "altura = 2x + (50 - gravidade) - 3",
   "energia += (5 * trabalho) / altura",
   "26 = gravidade2"
  ]
 },
 {
  "nivel": 80,
  "dificuldade": "difícil",
  "titulo": "Mercado 5",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "cupom = 5 + (7.7 / 10) / 12",
   "feijao = cupom × 10",
   "oleo = 3a + 12 / feijao + (cupom * 6.1)",
   "carrinho = feijao * (cupom + 2)",
   "arroz += cupom * (feijao * 8.8) - carrinho",
   "parcelas = oleo - carrinho ** 2",
   "parcela = 2.8 + cupom / (feijao * 50)",
   "economia = (4.8 * parcelas) + parcela",
   "cupom2 = (4 / parcelas) + arroz / 2 * ()"
  ]
 },
 {
  "nivel": 81,
  "dificuldade": "difícil",
  "titulo": "Academia",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "peso = 50 / (3 + 3)",
   "altura = peso + 6.4 ?",
   "repeticoes = (8.8 + 3.3) - altura - peso",
   "series = 10 - peso * (20 ÷ altura)",
   "descanso = (altura * series) * 9.6 descanso",
   "carga = descanso / peso",
   "volume = series + (carga + repeticoes) + 2",
   "imc += 12 - (20 / 20) - altura",
   "peso2 = 100 - (series * descanso) * 3e3"
  ]
 },
 {
  "nivel": 82,
  "dificuldade": "difícil",
  "titulo": "Videogame",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "bonus = 4 / 12",
   "pontos = \"Fim",
   "escudo = bonus + pontos * 1e2",
   "4 = vidas",
   "fase = soma((12 + 4) / bonus / vidas)",
   "nivel = (vidas - bonus) * 20 - pontos",
   "dano = 15 / pontos + 2.3.8",
   "moedas = 25 * pontos",
   "bonus2 = escudo + 25"
  ]
 },
 {
  "nivel": 83,
  "dificuldade": "difícil",
  "titulo": "Temperatura",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "celsius = (50 + 50) * 2",
   "minima = \"Fim",
   "media = 9.8 - (minima + celsius)",
   "amplitude = media / minima ?",
   "ajuste = (amplitude + minima) / celsius",
   "38 = kelvin",
   "fahrenheit = (100 + 7.7) + minima - celsius + 1.1.8",
   "maxima = fahrenheit - ajuste",
   "celsius2 = 50 / (amplitude / maxima) * 4e2"
  ]
 },
 {
  "nivel": 84,
  "dificuldade": "difícil",
  "titulo": "Salário",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "liquido = 1.9 - 3",
   "vale = 5 * 25 - (3 / liquido)",
   "def = vale / 15",
   "horas = 50 + bruto",
   "adicional = liquido + (vale * 2) 10",
   "extra = (liquido + horas) - adicional ÷ 2",
   "salario = liquido * (vale + adicional)",
   "desconto = 15 + (100 * horas) * 3,5",
   "liquido2 = (vale × 6.8) * desconto / salario"
  ]
 },
 {
  "nivel": 85,
  "dificuldade": "difícil",
  "titulo": "Cinema",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "receita = 50 - (20 + 2.9)",
   "ocupados = 6.6 + 5",
   "pipoca = 9.4 - receita + 7.1.2",
   "combo = ocupados * 4.9 ÷ 2",
   "livres = ocupados / (combo / receita) - 2",
   "ingresso = livres - (pipoca / 50) × 2",
   "sessoes = 6.5 + combo // 2",
   "lugares = (ocupados / combo) / 5 * sessoes",
   "receita2 = soma((livres + receita) - sessoes)"
  ]
 },
 {
  "nivel": 86,
  "dificuldade": "difícil",
  "titulo": "Conta de luz",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "media_dia = (2 * 6.3) * 15",
   "tarifa = media_dia / 20",
   "multa = media_dia + tarifa / (12 / 5) * 6,6",
   "consumo = 100 - media_dia * 5e2",
   "73 = bandeira",
   "dias = \"Aviso",
   "kwh = consumo + 15",
   "valor = max(5 / 2)",
   "media_dia2 = (consumo - tarifa) * bandeira"
  ]
 },
 {
  "nivel": 87,
  "dificuldade": "difícil",
  "titulo": "Horta",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "regas = 5 + (1.6 + 12) * 5",
   "safra = \"Total",
   "perdas = (5.3 - regas) + safra - 3 // 2",
   "vendas = regas - (safra + 5) * perdas + 2.7.8",
   "colheita = perdas / (7.5 + regas) / vendas",
   "else = safra + colheita",
   "mudas = (6.2 * regas) - adubo ?",
   "canteiros = (mudas + safra) / 100",
   "regas2 = 10 * (perdas / adubo)"
  ]
 },
 {
  "nivel": 88,
  "dificuldade": "difícil",
  "titulo": "Biblioteca",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "emprestimos = 4 * 4 + (12 + 10)",
   "livros = emprestimos * 25 livros",
   "reservas = 50 + (4.6 * emprestimos) / 4",
   "devolvidos = livros / emprestimos * 4e2",
   "multa = 2 + 15",
   "dias = multa + emprestimos * (10 / 4)",
   "atraso = reservas - 25 × 2",
   "acervo = \"Aviso",
   "def = 2.3 * (devolvidos - dias)"
  ]
 },
 {
  "nivel": 89,
  "dificuldade": "difícil",
  "titulo": "Corrida",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "pausa = 5.7 * 12",
   "recorde = 3x + (25 + pausa) * 9.6 * 2",
   "voltas = -(pausa * recorde) + 4",
   "tempo_total = voltas - (pausa / recorde) / 10",
   "metros = tempo_total - (12 / 2.3) - voltas × 2",
   "ritmo = tempo_total / metros + 9.3.6",
   "distancia = pausa - recorde",
   "tempo_volta = (metros + 12) - tempo_total * distancia",
   "pausa2 = = tempo_total + 5"
  ]
 },
 {
  "nivel": 90,
  "dificuldade": "difícil",
  "titulo": "Pizzaria",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "pizzas = (25 * 15) + 10 - 9.6",
   "fatias = pizzas + (10 * 20) + 6.7",
   "borda += 25 + (fatias - 4.5) / pizzas",
   "if = pizzas - fatias",
   "pessoas = 5.7 / 9.7",
   "sabores = pizzas - (borda * 12) ÷ 2",
   "sobras = fatias / 1.8 // 2",
   "conta = 4n + sabores - borda",
   "pizzas2 = sabores / conta"
  ]
 },
 {
  "nivel": 91,
  "dificuldade": "difícil",
  "titulo": "Estoque",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "estoque = 10 - 3",
   "saida = \"Aviso",
   "reposicao = 15 / 5 / (estoque + 2)",
   "entrada = 3 - 5",
   "pedido = (saida / entrada) / estoque * ()",
   "lote = reposicao * 10",
   "minimo = pedido + saida + 7.2.5",
   "perda = 2a + saida + 4.3",
   "estoque2 = (entrada * perda) - estoque ?"
  ]
 },
 {
  "nivel": 92,
  "dificuldade": "difícil",
  "titulo": "Mensagens",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "sobrenome = \"Aviso: \"",
   "titulo = \"Bem-vindo\" + sobrenome; x = 1",
   "saudacao = \"Ana\" + sobrenome saudacao",
   "aviso = \"Silva\" + sobrenome × 2",
   "nome = 4a + \"Ana\"",
   "texto = \"Bem-vindo\" + titulo",
   "mensagem = \"Silva\" + aviso + 4.9.7",
   "assinatura = \"Ana\" + mensagem",
   "sobrenome2 = \"Olá, \" + texto"
  ]
 },
 {
  "nivel": 93,
  "dificuldade": "difícil",
  "titulo": "Loja",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "subtotal = 10 / 5",
   "imposto = 50 ÷ 15",
   "preco = 2x + (2 / 100) * subtotal + imposto",
   "8 = qtd",
   "frete = \"Olá",
   "total = 5 * imposto",
   "desconto = total * qtd * (5 * 10)",
   "troco = (preco * frete) / desconto",
   "subtotal2 = -25 * (imposto * 15)"
  ]
 },
 {
  "nivel": 94,
  "dificuldade": "difícil",
  "titulo": "Escola",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "nota2 = 15 / 5 + (5.3 * 4)",
   "media = 3 - 3 + 4.6.5",
   "nota1 = (100 / media) * 25 * 7e3",
   "bonus = (nota2 - media) - 5 / 6.1",
   "aulas = 15 * (12 / bonus",
   "faltas = = (100 - 12) * 100",
   "nota3 = \"Fim",
   "peso = faltas / (25 + 2)",
   "nota22 = nota2 + 3.6"
  ]
 },
 {
  "nivel": 95,
  "dificuldade": "difícil",
  "titulo": "Retângulo",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "area = 1.2 - (15 - 50)",
   "lado = (area + 4) * 20 ** 2",
   "altura = (lado - 1.1) * 20 * 9,5",
   "perimetro = 3x + area - (altura - 3.6) - lado",
   "largura = lado - 25",
   "dobro = area - perimetro / (2.8 - lado)",
   "escala += altura - largura / (perimetro - 15)",
   "metade = lado / 2 × 2",
   "area2 = lado / 4 / (escala * 20)"
  ]
 },
 {
  "nivel": 96,
  "dificuldade": "difícil",
  "titulo": "Viagem",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "velocidade = 100 * 12",
   "custo = velocidade / 20 * 4e3",
   "consumo = round((velocidade * custo) / 1.4)",
   "tempo = (consumo * custo) * 15",
   "paradas = consumo + tempo * (custo - 5)",
   "litros = velocidade + consumo * (custo / 15)",
   "pedagio = velocidade / custo × 2",
   "38 = distancia",
   "velocidade2 = consumo / pedagio / (distancia / tempo) 2"
  ]
 },
 {
  "nivel": 97,
  "dificuldade": "difícil",
  "titulo": "Banco",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "meses = 3.5 / 9.3 + (8.7 - 4)",
   "taxa = max(20 + meses)",
   "saldo = 3n + taxa - meses",
   "tarifa = meses / taxa + (6.3 / saldo) * 2,2",
   "saque = 4 / taxa",
   "while = 10 / tarifa",
   "rendimento = (25 / 5) / tarifa + 10",
   "juros = (15 * 6.3) * saldo",
   "meses2 = \"Total"
  ]
 },
 {
  "nivel": 98,
  "dificuldade": "difícil",
  "titulo": "Receita",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "fornadas = 15 * 7.1",
   "leite = fornadas * (100 / 12)",
   "ovos = 10 - fornadas + 5.7.1",
   "sobra = 50 + (fornadas - leite) * ovos",
   "porcoes = 3a + fornadas - 9.2",
   "acucar = leite / 3 * 7e3",
   "medida = 3.4 / (ovos / acucar) × 2",
   "farinha = (acucar / ovos) / sobra",
   "fornadas2 = round((acucar / medida) - ovos)"
  ]
 },
 {
  "nivel": 99,
  "dificuldade": "difícil",
  "titulo": "Física",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "forca = 4 + (10 * 5.4)",
   "aceleracao = 2n + forca / 2.7",
   "potencia = 12 * (aceleracao * 20) * forca",
   "massa = \"Aviso",
   "trabalho = ((3 * 10) - massa + 12",
   "energia = aceleracao - trabalho - (50 + forca)",
   "gravidade = aceleracao * forca ?",
   "altura = 3 + massa / (gravidade - 15)",
   "forca2 = gravidade + 100 * 7e3"
  ]
 },
 {
  "nivel": 100,
  "dificuldade": "difícil",
  "titulo": "Mercado",
  "segundos": 150,
  "erros": 5,
  "linhas": [
   "parcela = 20 / (4 + 6.3)",
   "parcelas = (3.5 + parcela) - 3 + 100 ÷ 2",
   "feijao = 2 * parcelas",
   "economia = parcelas / (feijao / 3) * 3 * 6e2",
   "arroz = (parcela + economia) / 5",
   "oleo = parcela / parcelas",
   "carrinho = max(oleo / parcelas)",
   "cupom = carrinho / (4 / feijao) * parcela ?",
   "parcela2 = = feijao + 100"
  ]
 }
]
/* FIM-RODADAS */
;
