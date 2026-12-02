"""Validações iniciais e orquestração das análises.

Fluxo de `processar`: scanner (análise léxica) -> se não houver erro léxico,
parser LL(1) (análise sintática) e construção da AST. A análise semântica
(Etapa 5) entrará aqui, depois do parser. Nada aqui executa o código informado.
"""
import re

import dicas
from parser import analisar_sintatico
from scanner import analisar_lexico

# Limite de tamanho aceito (a interface aplica o mesmo limite ao campo de texto).
LIMITE_CARACTERES = 100_000

MENSAGEM_SUCESSO = "Código recebido com sucesso."


class EntradaRejeitada(Exception):
    """Entrada que não pode ser processada. Vira uma resposta de erro padronizada."""

    def __init__(self, status: int, codigo: str, mensagem: str, campo: str = "codigo"):
        super().__init__(mensagem)
        self.status = status
        self.codigo = codigo
        self.mensagem = mensagem
        self.campo = campo


def validar_entrada(codigo: str) -> None:
    """Validações iniciais. Não verifica sintaxe: código com erros é aceito."""
    if codigo == "":
        raise EntradaRejeitada(422, "CODIGO_VAZIO", "Nenhum código foi informado.")
    if codigo.strip() == "":
        raise EntradaRejeitada(
            422, "CODIGO_APENAS_ESPACOS", "O código contém apenas espaços em branco."
        )
    if len(codigo) > LIMITE_CARACTERES:
        raise EntradaRejeitada(
            413,
            "CODIGO_MUITO_LONGO",
            f"O código excede o limite de {LIMITE_CARACTERES} caracteres.",
        )
    try:
        codigo.encode("utf-8")
    except UnicodeEncodeError:
        # Ex.: surrogates isolados (\ud800), válidos em JSON mas não em texto UTF-8.
        raise EntradaRejeitada(
            422,
            "CODIGO_INVALIDO",
            "O código contém caracteres que não podem ser processados como texto.",
        )


def contar_linhas(texto: str) -> int:
    """Conta linhas aceitando \\n, \\r\\n e \\r; um terminador final não cria linha extra.

    A interface usa a mesma regra, para que os números exibidos coincidam.
    """
    if texto == "":
        return 0
    sem_final = re.sub(r"(\r\n|\r|\n)$", "", texto, count=1)
    return len(re.split(r"\r\n|\r|\n", sem_final))


MOTIVO_PARSER_NAO_EXECUTADO = (
    "A análise sintática não foi executada porque há erros léxicos. Corrija-os primeiro: "
    "com tokens inválidos, o parser produziria erros que não existem no código original."
)


def sintatico_nao_executado() -> dict:
    """Decisão D1: com erro léxico, o parser não roda (docs/gramatica.md)."""
    return {"executado": False, "sucesso": False, "ast": None, "arvore_parcial": [], "erros": [], "avisos": [],
            "motivo": MOTIVO_PARSER_NAO_EXECUTADO, "estatisticas": None,
            "passos": [], "passos_truncados": False, "total_passos": 0}


def _erros_de(codigo):
    """Só os erros (léxicos, sintáticos) de um código; usado para testar as sugestões de correção."""
    lex = analisar_lexico(codigo)
    if not lex["sucesso"]:
        return lex["erros"], []
    return [], analisar_sintatico(lex["tokens"], codigo)["erros"]


def acrescentar_dicas(codigo, lexico, sintatico):
    """Cada erro ganha "dica" e "linha_sugerida" (validada: a correção remove o erro daquela linha)."""
    for erro in lexico["erros"]:
        erro["dica"], erro["linha_sugerida"] = dicas.sugerir_lexico(codigo, erro)
    for erro in lexico["erros"] + sintatico["erros"]:
        erro.setdefault("dica", None)
        erro.setdefault("linha_sugerida", None)
        dicas.validar(codigo, erro, _erros_de)


def processar(codigo: str) -> dict:
    """Valida, executa o scanner e, se não houver erro léxico, o parser."""
    lexico = analisar_lexico(codigo)
    sintatico = analisar_sintatico(lexico["tokens"], codigo) if lexico["sucesso"] else sintatico_nao_executado()
    acrescentar_dicas(codigo, lexico, sintatico)
    return {
        "recebido": True,
        "mensagem": MENSAGEM_SUCESSO,
        "codigo": codigo,  # devolvido sem alteração, para conferência pela interface
        "estatisticas": {
            "linhas": contar_linhas(codigo),
            "caracteres": len(codigo),
            "bytes": len(codigo.encode("utf-8")),
        },
        "sucesso": lexico["sucesso"] and sintatico["sucesso"],
        "lexico": lexico,
        "sintatico": sintatico,
    }
