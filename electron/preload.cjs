const { contextBridge, ipcRenderer } = require("electron")

contextBridge.exposeInMainWorld("electronAPI", {
  ping: () => ipcRenderer.invoke("ping"),
  readFile: (filePath) => ipcRenderer.invoke("fs:readFile", filePath),
  writeFile: (filePath, content) => ipcRenderer.invoke("fs:writeFile", filePath, content),
  listDir: (dirPath) => ipcRenderer.invoke("fs:listDir", dirPath),
  executeCode: (code) => ipcRenderer.invoke("run:execute", code),
  openFileDialog: () => ipcRenderer.invoke("dialog:openFile"),
  saveFileDialog: () => ipcRenderer.invoke("dialog:saveFile"),
  openFolderDialog: () => ipcRenderer.invoke("dialog:openFolder"),
  getPath: (name) => ipcRenderer.invoke("app:getPath", name),
  getSettings: () => ipcRenderer.invoke("settings:get"),
  setSettings: (settings) => ipcRenderer.invoke("settings:set", settings),
  shellStart: () => ipcRenderer.invoke("shell:start"),
  shellWrite: (data) => ipcRenderer.invoke("shell:write", data),
  shellStop: () => ipcRenderer.invoke("shell:stop"),
  onShellData: (callback) => {
    const handler = (_event, data) => callback(data)
    ipcRenderer.on("shell:data", handler)
    return () => ipcRenderer.removeListener("shell:data", handler)
  },
  onMenuEvent: (channel, callback) => {
    const handler = (_event) => callback()
    ipcRenderer.on(channel, handler)
    return () => ipcRenderer.removeListener(channel, handler)
  },
})
