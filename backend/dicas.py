"""Dicas de correção para erros léxicos e sintáticos.

Cada erro recebe:
  * "dica": o que o aluno pode fazer para corrigir, em linguagem simples;
  * "linha_sugerida": a linha do erro já corrigida (ou null, quando não há uma
    correção única razoável, como em construções fora do subconjunto).

Uma linha sugerida só é mantida se, ao trocá-la no código e analisar de novo,
o erro daquela linha desaparece (função `validar`). Assim a ferramenta nunca
sugere uma "correção" que também está errada.
"""
import re

_QUEBRA = re.compile(r"\r\n|\r|\n")
OPERANDOS = {"identificador", "numero", "string", "("}
OPERADORES = {"+", "-", "*", "/"}


def linhas_do_codigo(codigo):
    return _QUEBRA.split(codigo)


def _linha(codigo, n):
    linhas = linhas_do_codigo(codigo)
    return linhas[n - 1] if 1 <= n <= len(linhas) else ""


def _inserir(texto, coluna, trecho):
    """Insere `trecho` antes da coluna (1-based, pontos de código)."""
    return texto[:coluna - 1] + trecho + texto[coluna - 1:]


def _remover(texto, coluna, tamanho):
    novo = texto[:coluna - 1] + texto[coluna - 1 + tamanho:]
    return re.sub(r"  +", " ", novo).rstrip()


# ------------------------------------------------------------------ léxico
def sugerir_lexico(codigo, erro):
    linha = _linha(codigo, erro["linha"])
    col, lex, cod = erro["coluna"], erro["lexema"], erro["codigo"]
    if cod == "CARACTERE_INVALIDO":
        if lex == "@":
            return ("Apague o '@'. Se a intenção era multiplicar, use o operador '*'.",
                    linha[:col - 1] + "*" + linha[col:])
        if lex in ("×", "÷", "·"):
            op = "/" if lex == "÷" else "*"
            return (f"O sinal '{lex}' não existe na linguagem: use '{op}'.", linha[:col - 1] + op + linha[col:])
        if lex == "!":
            return ("O '!' sozinho não existe na linguagem. Apague-o (para 'diferente de' usa-se !=, "
                    "que está fora do subconjunto).", _remover(linha, col, 1))
        return (f"Apague o caractere '{lex}' da linha {erro['linha']}: ele não forma nenhum token.",
                _remover(linha, col, 1))
    if cod == "NUMERO_MALFORMADO":
        m = re.fullmatch(r"(\d+(?:\.\d+)?)([^\W\d]\w*)", lex)
        if m and not re.fullmatch(r"[eE]\d*", m.group(2)):
            num, nome = m.groups()
            return (f"Se a intenção era multiplicar, escreva '{num} * {nome}'. Se '{lex}' é o nome de uma "
                    f"variável, ele precisa começar com letra ou _, por exemplo '{nome}{num}'.",
                    linha[:col - 1] + f"{num} * {nome}" + linha[col - 1 + len(lex):])
        if re.fullmatch(r"\d+(\.\d*)?[eE][+-]?\d+", lex):
            try:
                valor = float(lex)
                escrito = str(int(valor)) if valor == int(valor) else repr(valor)
            except (ValueError, OverflowError):
                escrito = None
            if escrito and len(escrito) <= 15:
                return (f"Escreva o número por extenso: {escrito}.",
                        linha[:col - 1] + escrito + linha[col - 1 + len(lex):])
            return ("A notação científica não faz parte do subconjunto: escreva o número por extenso.", None)
        if lex.count(".") > 1:
            return ("Um número pode ter no máximo um ponto decimal, como 3.14.", None)
        return ("Separe o número do que vem depois com um operador ou um espaço.", None)
    if cod == "STRING_NAO_FECHADA":
        aspa = lex[0]
        return (f"Feche a string com {aspa} antes do fim da linha.", linha.rstrip() + aspa)
    if cod == "STRING_NAO_SUPORTADA":
        return ("Use uma string comum, entre aspas simples ou duplas, numa linha só: \"texto\".", None)
    return (None, None)


# ------------------------------------------------------------------ sintático
def sugerir_sintatico(codigo, tok, anterior, esperados, abertos, proximo):
    """`tok`: token encontrado (pode ser a NOVA_LINHA implícita ou o fim); `anterior`: último consumido."""
    n = tok["linha"]
    linha = _linha(codigo, n)
    col = tok["coluna"]
    a = tok["terminal"]
    lex = tok.get("lexema", "")
    tipo = tok.get("tipo")
    ant_t = anterior["terminal"] if anterior else None
    ant_lex = anterior["lexema"] if anterior else ""
    fim = a in ("NOVA_LINHA", "$") or tok.get("implicito")
    esperados = set(esperados)

    if esperados == OPERANDOS:
        if a in OPERADORES and ant_t == "=" and a == "-":
            return ("O sinal negativo unário não existe no subconjunto: escreva 0 - antes do número, "
                    "como em x = 0 - 5.", linha[:col - 1] + "0 - " + linha[col:].lstrip())
        if a in OPERADORES and ant_t in OPERADORES:
            return (f"Apague um dos operadores ('{ant_lex}' ou '{lex}') ou coloque um operando entre eles.",
                    _remover(linha, col, len(lex)))
        if a == ")" and ant_t == "(":
            return ("Escreva uma expressão dentro dos parênteses, por exemplo (1), ou apague o par '( )'.",
                    _inserir(linha, col, "1"))
        if fim:
            depois = f"depois de '{ant_lex}'" if ant_lex else "aqui"
            return (f"Complete a expressão {depois} com um operando: um número, um nome de variável, "
                    "uma string ou uma expressão entre parênteses.", linha.rstrip() + " 1")
        if a in OPERADORES:
            return (f"O operador '{lex}' não pode começar a expressão: coloque um operando antes dele.",
                    _inserir(linha, col, "1 "))
        return ("Coloque um operando nesta posição: um número, um nome de variável, uma string ou "
                "uma expressão entre parênteses.", None)

    if esperados == {"="}:
        if tipo == "OPERADOR_ATRIBUICAO" and lex != "=":
            op = lex[:-1]
            return (f"Escreva a atribuição completa: {ant_lex} = {ant_lex} {op} valor.",
                    linha[:col - 1] + f"= {ant_lex} {op}" + linha[col - 1 + len(lex):])
        if a == "(":
            return ("Chamadas de função não fazem parte do subconjunto. Use apenas atribuições, "
                    "como resultado = 10 + 5.", None)
        if fim:
            return (f"Complete a atribuição dando um valor a '{ant_lex}', por exemplo: {ant_lex} = 0.",
                    linha.rstrip() + " = 0")
        if a in OPERANDOS:
            return (f"Coloque o sinal '=' entre o nome '{ant_lex}' e o valor.", _inserir(linha, col, "= "))
        return (f"Depois do nome '{ant_lex}' escreva '=' e o valor da variável.", None)

    if OPERADORES <= esperados:
        if a == "(" and ant_t == "identificador":
            return ("Chamadas de função não fazem parte do subconjunto. Se queria multiplicar, "
                    f"escreva '{ant_lex} * (...)'.", _inserir(linha, col, "* "))
        if a in OPERANDOS:
            return (f"Coloque um operador (+, -, * ou /) entre '{ant_lex}' e '{lex}'. Por exemplo: '+'.",
                    _inserir(linha, col, "+ "))
        if a == ")" and ")" not in esperados:
            return ("Apague o ')' que sobrou, ou abra o '(' correspondente antes.",
                    _remover(linha, col, 1))
        if fim and ")" in esperados and abertos:
            faltam = sum(1 for p in abertos if p["linha"] == n) or 1
            p = abertos[-1]
            return (f"Feche o parêntese aberto na coluna {p['coluna']} acrescentando ')' no ponto certo "
                    f"(aqui, no fim da linha).", linha.rstrip() + ")" * faltam)
        if a == "=":
            return ("Use uma atribuição por linha. Em vez de x = y = 1, escreva y = 1 e, na linha seguinte, "
                    "x = y.", None)
        if lex == "," and ant_t == "numero" and proximo and proximo["terminal"] == "numero" \
                and proximo["coluna"] == col + 1 and anterior["coluna"] + len(ant_lex) == col:
            return ("Em Python, o separador decimal é o ponto, e não a vírgula: escreva "
                    f"{ant_lex}.{proximo['lexema']}.", linha[:col - 1] + "." + linha[col:])
        if lex in ("**",):
            return ("Para potência, multiplique o número por ele mesmo: 2 ** 3 é o mesmo que 2 * 2 * 2.", None)
        if lex == "//":
            return ("Para dividir, use '/'.", linha[:col - 1] + "/" + linha[col + 1:])
        if lex in (";",):
            return ("Coloque cada atribuição numa linha separada.",
                    None)
        return ("Depois de um operando completo só pode vir um operador (+, -, *, /), um ')' que feche um "
                "parêntese aberto ou o fim da linha.", None)

    if esperados == {"identificador", "$"}:
        if tipo == "PALAVRA_RESERVADA" and proximo and proximo["terminal"] == "=":
            return (f"Troque o nome '{lex}' por outro que não seja palavra reservada, como 'valor'.",
                    linha[:col - 1] + "valor" + linha[col - 1 + len(lex):])
        if tipo == "PALAVRA_RESERVADA":
            return ("Este subconjunto só aceita atribuições (nome = expressão). Para praticar, reescreva "
                    "a ideia como atribuições, por exemplo: maior = 3.", None)
        if a == "=":
            return ("Escreva o nome da variável antes do '=', por exemplo: x = ...",
                    _inserir(linha, col, "x "))
        invertida = re.fullmatch(r"(\s*)(.+?)\s*=\s*([^\W\d]\w*)\s*", linha)
        if invertida:
            ind, valor, nome = invertida.groups()
            return (f"Os lados estão trocados: o nome da variável vem antes do '='. Escreva {nome} = {valor}.",
                    f"{ind}{nome} = {valor}")
        return ("Toda linha deve começar com o nome da variável que vai receber o valor: nome = expressão.",
                None)
    return (None, None)


# ------------------------------------------------------------------ validação
def validar(codigo, erro, analisar):
    """Mantém `linha_sugerida` só se a correção remove o erro daquela linha.

    `analisar(codigo) -> (erros_lexicos, erros_sintaticos)`.
    """
    sugerida = erro.get("linha_sugerida")
    if sugerida is None:
        return
    partes = _QUEBRA.split(codigo)
    separadores = _QUEBRA.findall(codigo)
    n = erro["linha"]
    if not 1 <= n <= len(partes) or partes[n - 1] == sugerida:
        erro["linha_sugerida"] = None
        return
    partes[n - 1] = sugerida
    novo = "".join(p + (separadores[i] if i < len(separadores) else "") for i, p in enumerate(partes))
    lex, sint = analisar(novo)
    if any(e["linha"] == n for e in lex) or any(e["linha"] == n for e in sint):
        erro["linha_sugerida"] = None
