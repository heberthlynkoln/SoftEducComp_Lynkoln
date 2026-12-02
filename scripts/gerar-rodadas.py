"""Gera as rodadas do jogo "Encontre os erros" (frontend/jogo-rodadas.js).

Uso (na raiz do repositório):  python scripts/gerar-rodadas.py

* 100 rodadas em três níveis: fácil (30), médio (40) e difícil (30).
* Cada rodada mistura linhas corretas e linhas com UM erro, léxico ou sintático.
* As rodadas são geradas a partir de temas (loja, escola, viagem…) e de "mutações" que
  introduzem um erro numa linha correta. A geração é determinística (semente fixa):
  rodar de novo produz exatamente o mesmo arquivo.
* Toda linha é conferida pelo próprio analisador: as corretas não podem ter erro, e as
  erradas precisam ter exatamente um erro da fase pretendida. Assim o gabarito do jogo
  nunca fica errado. O teste backend/tests/test_jogo.py confere de novo.
"""
import json
import random
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "backend"))

from processamento import processar  # noqa: E402

SEMENTE = 2026

# ------------------------------------------------------------------ temas
TEMAS = [
    ("Loja", ["preco", "qtd", "desconto", "frete", "subtotal", "imposto", "total", "troco"]),
    ("Escola", ["nota1", "nota2", "nota3", "peso", "media", "faltas", "aulas", "bonus"]),
    ("Retângulo", ["largura", "altura", "area", "perimetro", "metade", "dobro", "lado", "escala"]),
    ("Viagem", ["distancia", "tempo", "velocidade", "consumo", "litros", "custo", "pedagio", "paradas"]),
    ("Banco", ["saldo", "deposito", "saque", "juros", "taxa", "meses", "rendimento", "tarifa"]),
    ("Receita", ["farinha", "acucar", "ovos", "porcoes", "leite", "fornadas", "sobra", "medida"]),
    ("Física", ["massa", "aceleracao", "forca", "energia", "altura", "gravidade", "trabalho", "potencia"]),
    ("Mercado", ["arroz", "feijao", "oleo", "carrinho", "cupom", "parcelas", "parcela", "economia"]),
    ("Academia", ["peso", "altura", "imc", "series", "repeticoes", "carga", "volume", "descanso"]),
    ("Videogame", ["vidas", "pontos", "nivel", "bonus", "moedas", "fase", "dano", "escudo"]),
    ("Temperatura", ["celsius", "fahrenheit", "kelvin", "minima", "maxima", "amplitude", "media", "ajuste"]),
    ("Salário", ["salario", "horas", "extra", "desconto", "liquido", "vale", "bruto", "adicional"]),
    ("Cinema", ["ingresso", "pipoca", "combo", "sessoes", "lugares", "ocupados", "livres", "receita"]),
    ("Conta de luz", ["consumo", "tarifa", "bandeira", "valor", "kwh", "dias", "media_dia", "multa"]),
    ("Horta", ["canteiros", "mudas", "regas", "colheita", "adubo", "perdas", "safra", "vendas"]),
    ("Biblioteca", ["livros", "emprestimos", "multa", "dias", "atraso", "devolvidos", "acervo", "reservas"]),
    ("Corrida", ["voltas", "tempo_volta", "tempo_total", "recorde", "ritmo", "distancia", "metros", "pausa"]),
    ("Pizzaria", ["pizzas", "fatias", "pessoas", "sabores", "borda", "porcao", "sobras", "conta"]),
    ("Estoque", ["entrada", "saida", "estoque", "minimo", "pedido", "reposicao", "perda", "lote"]),
    ("Mensagens", ["nome", "sobrenome", "saudacao", "mensagem", "titulo", "assinatura", "aviso", "texto"]),
]

PALAVRAS_RESERVADAS = ["if", "for", "while", "class", "def", "return", "import", "else", "and", "not"]


# ------------------------------------------------------------------ linhas corretas
def numero(rng):
    if rng.random() < 0.25:
        return f"{rng.randint(1, 9)}.{rng.randint(1, 9)}"
    return str(rng.choice([2, 3, 4, 5, 10, 12, 15, 20, 25, 50, 100]))


def expressao(rng, definidas, tamanho, parenteses):
    """Expressão aritmética com operandos já definidos ou números."""
    usados = set()

    def operando():
        livres = [v for v in definidas if v not in usados]
        if livres and rng.random() < 0.6:        # cada variável no máximo uma vez por expressão
            v = rng.choice(livres)
            usados.add(v)
            return v
        return numero(rng)

    termos = [operando()]
    for _ in range(tamanho - 1):
        termos += [rng.choice(["+", "-", "*", "/"]), operando()]
    if parenteses and len(termos) >= 5:
        i = rng.choice(range(0, len(termos) - 2, 2))
        termos[i] = "(" + termos[i]
        termos[i + 2] = termos[i + 2] + ")"
    return " ".join(termos)


def linha_correta(rng, alvo, definidas, tema, dificuldade):
    if tema == "Mensagens":
        textos = ['"Ana"', '"Silva"', '"Olá, "', '"Bem-vindo"', '"Aviso: "', '"Obrigado"']
        partes = [rng.choice(textos)]
        if definidas and rng.random() < 0.7:
            partes += ["+", rng.choice(definidas)]
        return f"{alvo} = {' '.join(partes)}"
    tamanho = {"fácil": rng.randint(1, 2), "médio": rng.randint(2, 3), "difícil": rng.randint(2, 4)}[dificuldade]
    return f"{alvo} = {expressao(rng, definidas, tamanho, dificuldade != 'fácil')}"


# ------------------------------------------------------------------ mutações (introduzem UM erro)
def m_arroba(l, rng):                      # x = a @ b
    ops = [i for i, ch in enumerate(l) if ch in "+-*/" and i > l.index("=")]
    if not ops:
        return None
    i = rng.choice(ops)
    return l[:i] + "@" + l[i + 1:]


def m_cifrao(l, rng):                      # operando trocado por $
    return l + " + $" if "=" in l else None


def m_vezes_unicode(l, rng):
    return l.replace("*", "×", 1) if "*" in l else l + " × 2"


def m_dividir_unicode(l, rng):
    return l.replace("/", "÷", 1) if "/" in l else l + " ÷ 2"


def m_numero_letra(l, rng):                # 2x
    alvo, expr = l.split(" = ", 1)
    return f"{alvo} = {rng.choice(['2', '3', '4'])}{rng.choice(['x', 'a', 'n'])} + {expr}"


def m_dois_pontos_decimais(l, rng):
    alvo, expr = l.split(" = ", 1)
    return f"{alvo} = {expr} + {rng.randint(1, 9)}.{rng.randint(0, 9)}.{rng.randint(1, 9)}"


def m_notacao_cientifica(l, rng):
    alvo, expr = l.split(" = ", 1)
    return f"{alvo} = {expr} * {rng.randint(1, 9)}e{rng.randint(2, 3)}"


def m_string_aberta(l, rng):
    alvo = l.split(" = ", 1)[0]
    return f'{alvo} = "{rng.choice(["Olá", "Total", "Fim", "Aviso", "Bom dia"])}'


def m_interrogacao(l, rng):
    return l + " ?"


def m_falta_operando(l, rng):              # termina em operador
    return l + " " + rng.choice(["+", "-", "*", "/"])


def m_falta_igual(l, rng):                 # x 5
    return l.replace(" = ", " ", 1)


def m_operadores_seguidos(l, rng):
    ops = [i for i, ch in enumerate(l) if ch in "+-*/" and i > l.index("=")]
    if not ops:
        return None
    i = rng.choice(ops)
    return l[:i + 1] + " " + rng.choice(["*", "/", "+"]) + l[i + 1:]


def m_parentese_aberto(l, rng):
    alvo, expr = l.split(" = ", 1)
    if expr.count("(") and expr.endswith(")"):
        return l[:-1]
    return f"{alvo} = ({expr}"


def m_parentese_sobrando(l, rng):
    return l + ")"


def m_palavra_reservada(l, rng):
    return rng.choice(PALAVRAS_RESERVADAS) + " = " + l.split(" = ", 1)[1]


def m_virgula_decimal(l, rng):
    alvo, expr = l.split(" = ", 1)
    return f"{alvo} = {expr} * {rng.randint(1, 9)},{rng.randint(1, 9)}"


def m_falta_operador(l, rng):              # a b
    alvo, expr = l.split(" = ", 1)
    return f"{alvo} = {expr} {rng.choice(['2', '10', alvo])}"


def m_divisao_inteira(l, rng):
    alvo, expr = l.split(" = ", 1)
    return f"{alvo} = {expr} // 2"


def m_potencia(l, rng):
    alvo, expr = l.split(" = ", 1)
    return f"{alvo} = {expr} ** 2"


def m_atribuicao_composta(l, rng):
    alvo, expr = l.split(" = ", 1)
    return f"{alvo} += {expr}"


def m_menos_unario(l, rng):
    alvo, expr = l.split(" = ", 1)
    return f"{alvo} = -{expr}"


def m_igual_duplo(l, rng):
    return l.replace(" = ", " = = ", 1)


def m_parenteses_vazios(l, rng):
    alvo, expr = l.split(" = ", 1)
    return f"{alvo} = {expr} * ()"


def m_chamada(l, rng):
    alvo, expr = l.split(" = ", 1)
    return f"{alvo} = {rng.choice(['soma', 'round', 'max'])}({expr})"


def m_ponto_e_virgula(l, rng):
    return l + "; x = 1"


def m_lados_trocados(l, rng):
    alvo = l.split(" = ", 1)[0]
    return f"{rng.randint(1, 99)} = {alvo}"


LEXICAS = {
    "fácil": [m_arroba, m_cifrao, m_string_aberta, m_interrogacao],
    "médio": [m_arroba, m_cifrao, m_string_aberta, m_numero_letra, m_vezes_unicode, m_dividir_unicode],
    "difícil": [m_numero_letra, m_dois_pontos_decimais, m_notacao_cientifica, m_vezes_unicode,
                m_dividir_unicode, m_string_aberta, m_interrogacao],
}
SINTATICAS = {
    "fácil": [m_falta_operando, m_falta_igual, m_operadores_seguidos, m_parentese_sobrando],
    "médio": [m_falta_operando, m_operadores_seguidos, m_parentese_aberto, m_parentese_sobrando,
              m_palavra_reservada, m_virgula_decimal, m_falta_operador, m_falta_igual],
    "difícil": [m_parentese_aberto, m_palavra_reservada, m_virgula_decimal, m_falta_operador,
                m_divisao_inteira, m_potencia, m_atribuicao_composta, m_menos_unario, m_igual_duplo,
                m_parenteses_vazios, m_chamada, m_ponto_e_virgula, m_lados_trocados],
}

CONFIG = {   # linhas, erros, segundos
    "fácil": (6, 3, 100),
    "médio": (8, 4, 120),
    "difícil": (9, 5, 150),
}


# ------------------------------------------------------------------ verificação pelo analisador
def erros_de(linha):
    d = processar(linha)
    return d["lexico"]["erros"] + d["sintatico"]["erros"], ("lexico" if d["lexico"]["erros"] else "sintatico")


def linha_valida(linha):
    return not erros_de(linha)[0]


def erro_unico(linha, fase):
    erros, f = erros_de(linha)
    return len(erros) == 1 and f == fase and bool(erros[0].get("dica"))


# ------------------------------------------------------------------ montagem das rodadas
def gerar_rodada(rng, tema, variaveis, dificuldade):
    n_linhas, n_erros, segundos = CONFIG[dificuldade]
    nomes = list(variaveis)
    rng.shuffle(nomes)
    while len(nomes) < n_linhas:
        nomes.append(nomes[len(nomes) % len(variaveis)] + "2")
    linhas, definidas = [], []
    for alvo in nomes[:n_linhas]:
        while True:
            l = linha_correta(rng, alvo, definidas, tema, dificuldade)
            if linha_valida(l) and l not in linhas:
                break
        linhas.append(l)
        definidas.append(alvo)
    # escolhe as linhas que vão ganhar erro (nunca a primeira, para começar com algo correto)
    posicoes = sorted(rng.sample(range(1, n_linhas), n_erros))
    fases = ["lexico", "sintatico"] + [rng.choice(["lexico", "sintatico"]) for _ in range(n_erros - 2)]
    rng.shuffle(fases)
    usadas = set()
    for pos, fase in zip(posicoes, fases):
        grupo = (LEXICAS if fase == "lexico" else SINTATICAS)[dificuldade]
        candidatas = [m for m in grupo if m not in usadas] or grupo
        rng.shuffle(candidatas)
        for mutacao in candidatas + candidatas:
            nova = mutacao(linhas[pos], rng)
            if nova and erro_unico(nova, fase) and nova not in linhas:
                linhas[pos] = nova
                usadas.add(mutacao)
                break
        else:
            raise RuntimeError(f"nenhuma mutação {fase} serviu para {linhas[pos]!r}")
    return {"titulo": tema, "dificuldade": dificuldade, "segundos": segundos, "erros": n_erros, "linhas": linhas}


# Rodadas feitas à mão (as primeiras versões do jogo), mantidas no nível correspondente.
FEITAS_A_MAO = {
    "fácil": [
        {"titulo": "Loja", "segundos": 90, "erros": 3, "linhas": [
            "preco = 10", "qtd = 3 @ 2", "total = preco * qtd", "desconto = 5 +",
            "final = total - desconto", "nome = \"Loja"]},
    ],
    "médio": [
        {"titulo": "Letras e números", "segundos": 100, "erros": 4, "linhas": [
            "a = 2", "b = a ++ 3", "c = (a + b", "d = 4x", "e = c / 2", "f = d * $", "g = e - 1"]},
        {"titulo": "Retângulo", "segundos": 110, "erros": 4, "linhas": [
            "largura = 8", "altura 5", "area = largura × altura", "perimetro = 2 * (largura + altura)",
            "metade = area / 2)", "dobro = = area * 2", "media = (area + perimetro) / 2"]},
    ],
    "difícil": [
        {"titulo": "Variáveis", "segundos": 120, "erros": 5, "linhas": [
            "x = 10", "y = x * (2 + 3)", "if = 5", "z = y - - 1", "w = 3,5 * x", "k = \"texto' + y",
            "r = (x + y) * (z - 2", "s = r / 4"]},
        {"titulo": "Juros", "segundos": 120, "erros": 5, "linhas": [
            "base = 7", "taxa = 0.15", "juros = base * taxa", "total = base + juros * 2.5.1",
            "x = (base + (taxa * 2)", "valor = total // 2", "y = base taxa", "final = valor + y", "z = 5e3 + 1"]},
    ],
}
QUANTIDADE = {"fácil": 30, "médio": 40, "difícil": 30}


def gerar():
    rng = random.Random(SEMENTE)
    rodadas = []
    for dificuldade in ("fácil", "médio", "difícil"):
        grupo = [{**r, "dificuldade": dificuldade} for r in FEITAS_A_MAO[dificuldade]]
        i = 0
        while len(grupo) < QUANTIDADE[dificuldade]:
            tema, variaveis = TEMAS[i % len(TEMAS)]
            i += 1
            grupo.append(gerar_rodada(rng, tema, variaveis, dificuldade))
        rodadas += grupo
    contagem = {}
    for n, r in enumerate(rodadas, start=1):
        contagem[r["titulo"]] = contagem.get(r["titulo"], 0) + 1
        r["nivel"] = n
        if sum(1 for x in rodadas if x["titulo"] == r["titulo"]) > 1:
            r["titulo"] = f"{r['titulo']} {contagem[r['titulo']]}"
    return [{"nivel": r["nivel"], "dificuldade": r["dificuldade"], "titulo": r["titulo"], "segundos": r["segundos"],
             "erros": r["erros"], "linhas": r["linhas"]} for r in rodadas]


CABECALHO = """// Rodadas do jogo "Encontre os erros". ARQUIVO GERADO por scripts/gerar-rodadas.py:
// não edite à mão; mude o gerador e rode `python scripts/gerar-rodadas.py`.
// Cada linha é uma atribuição; algumas têm UM erro (léxico ou sintático), as outras estão
// corretas e servem para despistar. "erros" é quantos erros a rodada tem; o backend confere
// isso em tests/test_jogo.py, analisando cada linha separadamente (o parser para no primeiro
// erro sintático). Entre os marcadores abaixo fica um JSON puro, lido também pelo Python.
window.RODADAS_JOGO =
/* INICIO-RODADAS */
"""


def main():
    rodadas = gerar()
    corpo = json.dumps(rodadas, ensure_ascii=False, indent=1)
    destino = RAIZ / "frontend" / "jogo-rodadas.js"
    destino.write_text(CABECALHO + corpo + "\n/* FIM-RODADAS */\n;\n", encoding="utf-8")
    por_nivel = {}
    for r in rodadas:
        por_nivel[r["dificuldade"]] = por_nivel.get(r["dificuldade"], 0) + 1
    total_erros = sum(r["erros"] for r in rodadas)
    print(f"{len(rodadas)} rodadas ({por_nivel}), {total_erros} erros, gravadas em {destino.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
