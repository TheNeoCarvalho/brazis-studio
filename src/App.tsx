import { useEffect, useCallback } from "react"
import Toolbar from "./components/Toolbar"
import FileExplorer from "./components/FileExplorer"
import TabBar from "./components/TabBar"
import Editor from "./components/Editor"
import BottomPanel from "./components/BottomPanel"
import StatusBar from "./components/StatusBar"
import { useIdeStore } from "./store/ideStore"

export default function App() {
  const files = useIdeStore((s) => s.files)
  const activeFileId = useIdeStore((s) => s.activeFileId)
  const workspacePath = useIdeStore((s) => s.workspacePath)
  const setWorkspacePath = useIdeStore((s) => s.setWorkspacePath)
  const markFileSaved = useIdeStore((s) => s.markFileSaved)
  const setRunnerState = useIdeStore((s) => s.setRunnerState)

  const openFolder = useCallback(async () => {
    const folder = await window.electronAPI.openFolderDialog()
    if (folder) setWorkspacePath(folder)
  }, [setWorkspacePath])

  const saveFile = useCallback(async () => {
    const file = files.find((f) => f.id === activeFileId)
    if (!file || !file.dirty) return
    try {
      const isUnsaved = !file.path.includes("\\") && !file.path.includes("/")
      if (isUnsaved) {
        const savePath = await window.electronAPI.saveFileDialog()
        if (!savePath) return
        await window.electronAPI.writeFile(savePath, file.content)
      } else {
        await window.electronAPI.writeFile(file.path, file.content)
      }
      markFileSaved(file.id)
    } catch (err) {
      console.error("Erro ao salvar:", err)
    }
  }, [files, activeFileId, markFileSaved])

  const runCode = useCallback(async () => {
    const file = files.find((f) => f.id === activeFileId)
    if (!file) return
    try {
      setRunnerState({ status: "running", output: "Executando..." })
      const result = await window.electronAPI.executeCode(file.content)
      if (result.error) {
        setRunnerState({ status: "error", output: result.stderr, error: result.error })
      } else {
        setRunnerState({ status: "success", output: result.stdout || result.stderr })
      }
    } catch (err) {
      setRunnerState({ status: "error", output: "", error: String(err) })
    }
  }, [files, activeFileId, setRunnerState])

  useEffect(() => {
    window.electronAPI.getSettings().then((settings) => {
      const ws = settings.workspacePath as string | undefined
      if (ws) setWorkspacePath(ws)
    })
  }, [setWorkspacePath])

  useEffect(() => {
    if (workspacePath) {
      window.electronAPI.setSettings({ workspacePath })
    }
  }, [workspacePath])

  useEffect(() => {
    const cleanups: (() => void)[] = []
    cleanups.push(window.electronAPI.onMenuEvent("menu:new-file", () => {
      useIdeStore.getState().newFile()
    }))
    cleanups.push(window.electronAPI.onMenuEvent("menu:open-file", async () => {
      const filePath = await window.electronAPI.openFileDialog()
      if (filePath) useIdeStore.getState().openFile(filePath)
    }))
    cleanups.push(window.electronAPI.onMenuEvent("menu:save", () => saveFile()))
    cleanups.push(window.electronAPI.onMenuEvent("menu:run", () => runCode()))
    return () => cleanups.forEach((fn) => fn())
  }, [saveFile, runCode])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault()
        saveFile()
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault()
        runCode()
      }
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [saveFile, runCode])

  return (
    <div className="app">
      <Toolbar onRun={runCode} onSave={saveFile} onOpenFolder={openFolder} />
      <div className="app-body">
        <FileExplorer />
        <div className="app-center">
          <TabBar />
          <div className="editor-area">
            <Editor />
          </div>
          <BottomPanel />
        </div>
      </div>
      <StatusBar />
    </div>
  )
}
