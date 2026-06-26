interface ElectronAPI {
  ping: () => Promise<string>
  readFile: (filePath: string) => Promise<string>
  writeFile: (filePath: string, content: string) => Promise<void>
  listDir: (dirPath: string) => Promise<{ name: string; isDirectory: boolean }[]>
  executeCode: (code: string) => Promise<{ stdout: string; stderr: string; error?: string }>
  openFileDialog: () => Promise<string | null>
  saveFileDialog: () => Promise<string | null>
  openFolderDialog: () => Promise<string | null>
  getSettings: () => Promise<Record<string, unknown>>
  setSettings: (settings: Record<string, unknown>) => Promise<void>
  shellStart: () => Promise<void>
  shellWrite: (data: string) => Promise<void>
  shellStop: () => Promise<void>
  onShellData: (callback: (data: string) => void) => () => void
  onMenuEvent: (channel: string, callback: () => void) => () => void
  getPath: (name: string) => Promise<string>
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
