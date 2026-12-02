"""Gera as respostas reais do backend usadas como fixtures nos testes da interface.

Uso (na raiz do repositório):  python scripts/gerar-fixtures.py
O teste backend/tests/test_fixtures_frontend.py falha se as fixtures ficarem
desatualizadas em relação ao backend; nesse caso, rode este script de novo.
"""
import json
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "backend"))

import gramatica  # noqa: E402
from processamento import processar  # noqa: E402

CASOS = {
    "valido": "total = 2 + 3 * 4\nmedia = (2 + 3) * 4 / 2 - 1\n",
    "erro-sintatico": "a = 1\nb = 2 * (3 + * 4)\n",
    "erro-fim": "x = (2 + 3",
    "erro-lexico": "a = 1 @ 2\nb = 3\n",
    "comentario": "# só comentário\n",
}

DESTINO = RAIZ / "frontend" / "tests" / "fixtures"


def rodadas_do_jogo():
    """Lê as rodadas de frontend/jogo-rodadas.js (o JSON entre os marcadores)."""
    texto = (RAIZ / "frontend" / "jogo-rodadas.js").read_text(encoding="utf-8")
    ini = texto.index("/* INICIO-RODADAS */") + len("/* INICIO-RODADAS */")
    fim = texto.index("/* FIM-RODADAS */")
    return json.loads(texto[ini:fim])


def respostas_do_jogo():
    """Resposta real do backend para cada linha das 2 primeiras rodadas (usadas nos testes da interface).

    As 100 rodadas inteiras são conferidas direto no backend, em tests/test_jogo.py.
    """
    return {linha: processar(linha) for r in rodadas_do_jogo()[:2] for linha in r["linhas"]}


def gerar():
    DESTINO.mkdir(parents=True, exist_ok=True)
    for nome, codigo in CASOS.items():
        (DESTINO / f"{nome}.json").write_text(
            json.dumps(processar(codigo), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    (DESTINO / "jogo.json").write_text(
        json.dumps(respostas_do_jogo(), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    (DESTINO / "gramatica.json").write_text(
        json.dumps(gramatica.descrever(), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


if __name__ == "__main__":
    gerar()
    print(f"Fixtures gravadas em {DESTINO.relative_to(RAIZ)}")
