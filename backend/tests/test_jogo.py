"""Gabarito do jogo "Encontre os erros" (frontend/jogo-rodadas.js).

O jogo descobre a posição dos erros perguntando ao analisador, linha por linha. Estes testes
garantem que cada rodada tem exatamente o número de erros anunciado ao aluno, um por linha,
e que cada erro tem explicação e dica.
"""
import importlib.util
from pathlib import Path

import pytest

from processamento import processar

RAIZ = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("gerar_fixtures", RAIZ / "scripts" / "gerar-fixtures.py")
gerador = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gerador)
RODADAS = gerador.rodadas_do_jogo()


def erros_da_linha(linha):
    d = processar(linha)
    return d["lexico"]["erros"] + d["sintatico"]["erros"], ("lexico" if d["lexico"]["erros"] else "sintatico")


def test_ha_rodadas_em_ordem_de_dificuldade():
    assert [r["nivel"] for r in RODADAS] == list(range(1, len(RODADAS) + 1))
    assert len(RODADAS) == 100
    assert [r["dificuldade"] for r in RODADAS] == ["fácil"] * 30 + ["médio"] * 40 + ["difícil"] * 30
    assert len({tuple(r["linhas"]) for r in RODADAS}) == len(RODADAS)         # nenhuma rodada repetida
    erros = [r["erros"] for r in RODADAS]
    assert erros == sorted(erros)


@pytest.mark.parametrize("rodada", RODADAS, ids=lambda r: f"rodada-{r['nivel']}")
def test_rodada_tem_o_numero_de_erros_anunciado(rodada):
    com_erro = 0
    for linha in rodada["linhas"]:
        assert linha.strip() and "\n" not in linha
        erros, _ = erros_da_linha(linha)
        assert len(erros) <= 1, (linha, erros)          # no máximo um erro por linha
        if erros:
            com_erro += 1
            assert erros[0]["dica"], linha
            assert erros[0]["mensagem"].startswith(("Erro sintático", "O caractere", "'", "A string", "Strings")), linha
    assert com_erro == rodada["erros"]
    assert com_erro < len(rodada["linhas"])             # sempre há linhas corretas para despistar
    assert rodada["segundos"] >= 60


@pytest.mark.parametrize("rodada", RODADAS, ids=lambda r: f"rodada-{r['nivel']}")
def test_rodadas_misturam_erros_lexicos_e_sintaticos(rodada):
    fases = {erros_da_linha(l)[1] for l in rodada["linhas"] if erros_da_linha(l)[0]}
    assert fases == {"lexico", "sintatico"}


def test_gerador_e_deterministico():
    """Rodar o gerador de novo produz exatamente as rodadas gravadas."""
    spec2 = importlib.util.spec_from_file_location("gerar_rodadas", RAIZ / "scripts" / "gerar-rodadas.py")
    gerador_rodadas = importlib.util.module_from_spec(spec2)
    spec2.loader.exec_module(gerador_rodadas)
    assert gerador_rodadas.gerar() == RODADAS, "jogo-rodadas.js desatualizado: rode python scripts/gerar-rodadas.py"
