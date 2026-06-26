import { StreamLanguage } from "@codemirror/language"
import { tags } from "@lezer/highlight"

const keywords = new Set([
  "se", "entao", "senao", "fim", "fn", "enquanto", "faca",
  "para", "cada", "em", "de", "ate", "passo", "repetir", "vezes",
  "parar", "continuar", "const",
])

const builtins = new Set([
  "imprimir", "ler", "tamanho", "mapa", "filtro", "reduzir",
  "primeiro", "resto", "minimo", "maximo",
  "minusculo", "maiusculo", "arredondamaior", "arredondamenor",
])

const booleanLiterals = new Set(["verdadeiro", "falso"])

export const brazisLanguage = StreamLanguage.define({
  startState: () => ({}),

  token(stream) {
    if (stream.eatSpace()) return null

    if (stream.match("#")) {
      stream.skipToEnd()
      return "comment"
    }

    if (stream.match("\"")) {
      while (!stream.eol()) {
        const next = stream.next()
        if (next === "\"") break
        if (next === "\\") stream.next()
      }
      return "string"
    }

    if (stream.match(/\d+(\.\d+)?/)) {
      return "number"
    }

    if (stream.match(/[a-zA-Z_]\w*/)) {
      const word = stream.current()
      if (booleanLiterals.has(word)) return "atom"
      if (keywords.has(word)) return "keyword"
      if (builtins.has(word)) return "builtin"
      return "variable"
    }

    if (stream.match(/->/)) return "arrow"
    if (stream.match(/\|>/)) return "operator"
    if (stream.match(/==/)) return "operator"
    if (stream.match(/!=/)) return "operator"
    if (stream.match(/>=/)) return "operator"
    if (stream.match(/<=/)) return "operator"
    if (stream.match(/[=><!+\-*\/%]/)) return "operator"

    if (stream.match(/[()\[\],]/)) return "bracket"

    stream.next()
    return null
  },
})

export const brazisLanguageConfig = {
  language: brazisLanguage,
  tokenTable: {
    comment: tags.comment,
    string: tags.string,
    number: tags.number,
    keyword: tags.keyword,
    builtin: tags.standard(tags.function(tags.variableName)),
    atom: tags.atom,
    variable: tags.variableName,
    operator: tags.operator,
    arrow: tags.operator,
    bracket: tags.bracket,
  },
}
