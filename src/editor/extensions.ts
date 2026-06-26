import { syntaxHighlighting, defaultHighlightStyle } from "@codemirror/language"
import { EditorView } from "@codemirror/view"
import { brazisLanguage, brazisLanguageConfig } from "./brazis-lang"

const brazisSyntaxHighlight = syntaxHighlighting(
  defaultHighlightStyle,
  { fallback: true }
)

export const brazisTheme = EditorView.theme({
  "&": {
    backgroundColor: "#1e1e2e",
    color: "#cdd6f4",
    height: "100%",
  },
  ".cm-content": {
    fontFamily: '"Cascadia Code", "Fira Code", "JetBrains Mono", Consolas, monospace',
    fontSize: "14px",
    lineHeight: "1.6",
    caretColor: "#89b4fa",
  },
  ".cm-cursor": {
    borderLeftColor: "#89b4fa",
  },
  ".cm-selectionBackground": {
    backgroundColor: "#45475a80 !important",
  },
  ".cm-gutters": {
    backgroundColor: "#181825",
    color: "#6c7086",
    border: "none",
  },
  ".cm-lineNumbers .cm-gutterElement": {
    padding: "0 8px",
    fontFamily: '"Cascadia Code", "Fira Code", "JetBrains Mono", Consolas, monospace',
    fontSize: "12px",
  },
  ".cm-activeLineGutter": {
    backgroundColor: "#313244",
  },
  ".cm-activeLine": {
    backgroundColor: "#31324440",
  },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": {
    backgroundColor: "#45475a80 !important",
  },
  ".cm-matchingBracket": {
    backgroundColor: "#45475a",
    outline: "1px solid #6c7086",
  },
})

export const brazisExtensions = [
  brazisLanguage,
  brazisSyntaxHighlight,
  brazisTheme,
  EditorView.lineWrapping,
]
