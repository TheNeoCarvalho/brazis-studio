import { create } from "zustand"

export interface TabFile {
  id: string
  name: string
  path: string
  content: string
  dirty: boolean
}

export interface RunnerState {
  status: "idle" | "running" | "success" | "error"
  output: string
  error?: string
}

interface IdeStore {
  workspacePath: string | null
  files: TabFile[]
  activeFileId: string | null
  runner: RunnerState
  fileExplorerOpen: boolean
  setWorkspacePath: (path: string | null) => void
  newFile: () => void
  openFile: (path: string) => Promise<void>
  closeFile: (id: string) => void
  setActiveFile: (id: string) => void
  updateFileContent: (id: string, content: string) => void
  markFileSaved: (id: string) => void
  setRunnerState: (state: Partial<RunnerState>) => void
  toggleFileExplorer: () => void
}

export const useIdeStore = create<IdeStore>((set, get) => ({
  workspacePath: null,
  files: [],
  activeFileId: null,
  runner: { status: "idle", output: "" },
  fileExplorerOpen: true,

  setWorkspacePath: (path) => set({ workspacePath: path }),

  newFile: () => {
    const { files } = get()
    const id = crypto.randomUUID()
    const shortId = id.slice(0, 4)
    const name = `sem-titulo-${shortId}.bzs`
    const path = `${name}`
    const newFile: TabFile = { id, name, path, content: "", dirty: false }
    set({ files: [...files, newFile], activeFileId: id })
  },

  openFile: async (filePath) => {
    const { files } = get()
    const existing = files.find((f) => f.path === filePath)
    if (existing) {
      set({ activeFileId: existing.id })
      return
    }

    try {
      const content = await window.electronAPI.readFile(filePath)
      const parts = filePath.replace(/\\/g, "/").split("/")
      const name = parts[parts.length - 1] ?? "untitled"
      const id = crypto.randomUUID()
      const newFile: TabFile = { id, name, path: filePath, content, dirty: false }
      set({ files: [...files, newFile], activeFileId: id })
    } catch (err) {
      console.error("Failed to open file:", err)
    }
  },

  closeFile: (id) => {
    const { files, activeFileId } = get()
    const idx = files.findIndex((f) => f.id === id)
    const newFiles = files.filter((f) => f.id !== id)
    let newActive = activeFileId
    if (activeFileId === id) {
      if (newFiles.length > 0) {
        const newIdx = Math.min(idx, newFiles.length - 1)
        newActive = newFiles[newIdx]?.id ?? null
      } else {
        newActive = null
      }
    }
    set({ files: newFiles, activeFileId: newActive })
  },

  setActiveFile: (id) => set({ activeFileId: id }),

  updateFileContent: (id, content) => {
    set({
      files: get().files.map((f) =>
        f.id === id ? { ...f, content, dirty: true } : f
      ),
    })
  },

  markFileSaved: (id) => {
    set({
      files: get().files.map((f) =>
        f.id === id ? { ...f, dirty: false } : f
      ),
    })
  },

  setRunnerState: (state) =>
    set({ runner: { ...get().runner, ...state } }),

  toggleFileExplorer: () =>
    set({ fileExplorerOpen: !get().fileExplorerOpen }),
}))
