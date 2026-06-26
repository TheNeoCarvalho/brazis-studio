import { useEffect, useRef, useCallback } from "react"
import { EditorView, basicSetup } from "codemirror"
import { EditorState } from "@codemirror/state"
import { brazisExtensions } from "../editor/extensions"
import { useIdeStore } from "../store/ideStore"

export default function Editor() {
  const editorRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const files = useIdeStore((s) => s.files)
  const activeFileId = useIdeStore((s) => s.activeFileId)
  const updateFileContent = useIdeStore((s) => s.updateFileContent)

  const activeFile = files.find((f) => f.id === activeFileId)

  const dispatchChange = useCallback(
    (content: string) => {
      if (activeFileId) updateFileContent(activeFileId, content)
    },
    [activeFileId, updateFileContent]
  )

  useEffect(() => {
    if (!editorRef.current) return

    if (!viewRef.current) {
      const startState = EditorState.create({
        doc: activeFile?.content ?? "",
        extensions: [
          basicSetup,
          ...brazisExtensions,
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              dispatchChange(update.state.doc.toString())
            }
          }),
        ],
      })

      viewRef.current = new EditorView({
        state: startState,
        parent: editorRef.current,
      })
    } else {
      const current = viewRef.current.state.doc.toString()
      const next = activeFile?.content ?? ""
      if (current !== next) {
        viewRef.current.dispatch({
          changes: {
            from: 0,
            to: current.length,
            insert: next,
          },
        })
      }
    }

    return () => {
      viewRef.current?.destroy()
      viewRef.current = null
    }
  }, [activeFile?.path])

  return activeFile ? (
    <div className="editor-container" ref={editorRef} />
  ) : (
    <div className="editor-container">
      <div className="editor-empty">
        <p>Abra um arquivo .bzs para editar</p>
      </div>
    </div>
  )
}
