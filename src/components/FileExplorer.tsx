import { useEffect, useState, useCallback } from "react"
import { useIdeStore } from "../store/ideStore"

interface DirEntry {
  name: string
  isDirectory: boolean
}

export default function FileExplorer() {
  const workspacePath = useIdeStore((s) => s.workspacePath)
  const openFile = useIdeStore((s) => s.openFile)
  const [entries, setEntries] = useState<DirEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadDir = useCallback(async () => {
    if (!workspacePath) return
    setLoading(true)
    setError(null)
    try {
      const dir = await window.electronAPI.listDir(workspacePath)
      setEntries(dir)
    } catch (err) {
      setError(`Erro ao ler diretorio: ${String(err)}`)
    } finally {
      setLoading(false)
    }
  }, [workspacePath])

  useEffect(() => {
    loadDir()
  }, [loadDir])

  const handleFileClick = (entry: DirEntry) => {
    if (!entry.isDirectory && workspacePath) {
      openFile(`${workspacePath}/${entry.name}`)
    }
  }

  return (
    <div className="file-explorer">
      <div className="file-explorer-header">Explorador</div>
      {loading && <div className="file-explorer-loading">Carregando...</div>}
      {error && <div className="file-explorer-error">{error}</div>}
      {!loading && !error && entries.length === 0 && (
        <div className="file-explorer-empty">Nenhum arquivo encontrado</div>
      )}
      {!loading && !error && entries.map((entry) => (
        <div
          key={entry.name}
          className={`file-explorer-item ${entry.isDirectory ? "folder" : "file"}`}
          onClick={() => handleFileClick(entry)}
        >
          <span className="file-explorer-icon">
            {entry.isDirectory ? "\uD83D\uDCC1" : "\uD83D\uDCC4"}
          </span>
          <span className="file-explorer-name">{entry.name}</span>
        </div>
      ))}
    </div>
  )
}
