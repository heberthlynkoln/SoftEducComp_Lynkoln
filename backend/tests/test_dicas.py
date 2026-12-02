"""Dicas de correção ("como corrigir") e explicações didáticas do passo a passo.

Regra principal: uma linha sugerida SEMPRE remove o erro daquela linha (é verificada
pelo próprio analisador); quando não há correção única razoável, ela é null.
"""
import pytest

from processamento import processar


def primeiro_erro(codigo):
    d = processar(codigo)
    return (d["lexico"]["erros"] or d["sintatico"]["erros"])[0]


@pytest.mark.parametrize("codigo,sugerida", [
    # léxicos
    ("x = 1 @ 2", "x = 1 * 2"),
    ("x = 2x", "x = 2 * x"),
    ('x = "abc', 'x = "abc"'),
    ("x = 5e3", "x = 5000"),
    # sintáticos
    ("x 5", "x = 5"),                                   # CT-11
    ("x = 5 +", "x = 5 + 1"),                           # CT-12
    ("x = (2 + 3", "x = (2 + 3)"),                      # CT-13
    ("x =\n", "x = 1"),                                 # CT-15
    ("x = 1 + * 2", "x = 1 + 2"),                       # CT-16
    ("if = 5", "valor = 5"),                            # CT-17
    ("x = 1 2", "x = 1 + 2"),
    ("x = (1))", "x = (1)"),
    ("x = -5", "x = 0 - 5"),
    ("x += 1", "x = x + 1"),
    ("= 5", "x = 5"),
    ("5 = x", "x = 5"),
    ("x = ()", "x = (1)"),
    ("x = 2 // 3", "x = 2 / 3"),
    ("valor = 3,5 * 2", "valor = 3.5 * 2"),             # vírgula decimal
    ("area = base × altura", "area = base * altura"),
    ("total = preco * (qtd + 1\n", "total = preco * (qtd + 1)"),
])
def test_linha_sugerida(codigo, sugerida):
    e = primeiro_erro(codigo)
    assert e["dica"]
    assert e["linha_sugerida"] == sugerida


@pytest.mark.parametrize("codigo", [
    "if x > 3:\n    y = 1\n",       # fora do subconjunto: não há correção única
    "print(x)",
    "x = y = 1",
    "x = [1]",
    "x = 1.2.3",
])
def test_sem_correcao_unica_ha_dica_mas_nao_linha(codigo):
    e = primeiro_erro(codigo)
    assert e["dica"]
    assert e["linha_sugerida"] is None


@pytest.mark.parametrize("codigo", [
    "x = 1 @ 2", "x = 2x", 'x = "abc', "x 5", "x = 5 +", "x = (2 + 3", "x = 1 + * 2", "if = 5",
    "x = 1 2", "x = (1))", "x = -5", "x += 1", "= 5", "5 = x", "x = ()",
    "a = 1\nb = (2 * (3 + 4\nc = 3\n", "a = 1 @ 2\nb = 3 $ 4\n",
])
def test_toda_linha_sugerida_remove_o_erro_daquela_linha(codigo):
    """Aplica a sugestão no código e analisa de novo: o erro da linha tem de sumir."""
    import re
    d = processar(codigo)
    for e in d["lexico"]["erros"] + d["sintatico"]["erros"]:
        if e["linha_sugerida"] is None:
            continue
        partes = re.split(r"\r\n|\r|\n", codigo)
        partes[e["linha"] - 1] = e["linha_sugerida"]
        novo = processar("\n".join(partes))
        erros = novo["lexico"]["erros"] + novo["sintatico"]["erros"]
        assert not any(x["linha"] == e["linha"] for x in erros), (codigo, e["linha_sugerida"], erros)


def test_sugestao_que_nao_resolve_e_descartada():
    # Dois erros léxicos na mesma linha: corrigir só o '@' ainda deixa o '$'.
    e = primeiro_erro("x = 1 @ 2 $ 3")
    assert e["dica"] and e["linha_sugerida"] is None


def test_varios_erros_lexicos_tem_dicas_independentes():
    d = processar("a = 1 @ 2\nb = 3x\n")
    assert [e["linha_sugerida"] for e in d["lexico"]["erros"]] == ["a = 1 * 2", "b = 3 * x"]


def test_crlf_preservado_ao_validar():
    e = primeiro_erro("a = 1\r\nb = 2 +\r\nc = 3\r\n")
    assert e["linha"] == 2 and e["linha_sugerida"] == "b = 2 + 1"


# ------------------------------------------------------------------ passo a passo didático
def passos(codigo):
    return processar(codigo)["sintatico"]["passos"]


def test_todo_passo_tem_explicacao_exceto_casos_triviais():
    for p in passos("r = 2 + 3 * (4 - 1)\n"):
        if p["tipo"] in ("inicio", "expandir", "casar", "aceitar"):
            assert p["explicacao"], p
        if p["tipo"] == "acao" and p["no_criado"]:
            assert p["explicacao"], p


def test_explicacao_mostra_por_que_multiplicacao_tem_precedencia():
    ps = passos("r = 2 + 3 * 4")
    fecha_termo = next(p for p in ps if p["tipo"] == "expandir" and p["celula"] == {"nao_terminal": "TERMO'", "terminal": "+"})
    assert "precedência" in fecha_termo["explicacao"] and "ε" in fecha_termo["explicacao"]
    mult = next(p for p in ps if p["tipo"] == "acao" and "MULTIPLICACAO" in p["acao"])
    soma = next(p for p in ps if p["tipo"] == "acao" and "ADICAO" in p["acao"])
    assert ps.index(mult) < ps.index(soma)                    # a multiplicação nasce antes
    assert "(3 * 4)" in mult["explicacao"] and "mais embaixo" in mult["explicacao"]
    assert "'3 * 4' à direita" in soma["explicacao"] and "precedência maior" in soma["explicacao"]


def test_explicacao_de_associatividade_a_esquerda():
    ps = passos("r = 20 - 5 - 3")
    subs = [p for p in ps if p["tipo"] == "acao" and "SUBTRACAO" in p["acao"]]
    assert len(subs) == 2
    assert "Associatividade à esquerda" not in subs[0]["explicacao"]
    assert "Associatividade à esquerda" in subs[1]["explicacao"] and "'20 - 5' à esquerda" in subs[1]["explicacao"]


def test_explicacao_de_parenteses():
    ps = passos("r = (2 + 3) * 4")
    agrupa = next(p for p in ps if p["tipo"] == "acao" and "AGRUPAMENTO" in p["acao"])
    assert "(2 + 3)" in agrupa["explicacao"]
    abre = next(p for p in ps if p["tipo"] == "expandir" and p["producao"] == 16)
    assert "mudam a ordem" in abre["explicacao"]


def test_passo_de_erro_traz_a_explicacao_do_erro():
    d = processar("x = 5 +")
    assert d["sintatico"]["passos"][-1]["explicacao"] == d["sintatico"]["erros"][0]["explicacao"]
