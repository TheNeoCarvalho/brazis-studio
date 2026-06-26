const { app, BrowserWindow, Menu, ipcMain, dialog } = require("electron")
const path = require("node:path")
const fs = require("node:fs")
const { fork } = require("node:child_process")

function stripAnsi(str) {
  return str.replace(/\x1B\[[0-9;]*[a-zA-Z]/g, "")
}

let mainWindow = null

const isDev = process.env.NODE_ENV === "development" || !app.isPackaged

function buildMenu() {
  const template = [
    {
      label: "File",
      submenu: [
        {
          label: "Novo Arquivo",
          accelerator: "CmdOrCtrl+N",
          click: () => mainWindow?.webContents.send("menu:new-file"),
        },
        {
          label: "Abrir Arquivo",
          accelerator: "CmdOrCtrl+O",
          click: () => mainWindow?.webContents.send("menu:open-file"),
        },
        { type: "separator" },
        {
          label: "Salvar",
          accelerator: "CmdOrCtrl+S",
          click: () => mainWindow?.webContents.send("menu:save"),
        },
        { type: "separator" },
        {
          label: "Executar",
          accelerator: "F5",
          click: () => mainWindow?.webContents.send("menu:run"),
        },
        { type: "separator" },
        { role: "quit", label: "Sair" },
      ],
    },
    {
      label: "Editar",
      submenu: [
        { role: "undo", label: "Desfazer" },
        { role: "redo", label: "Refazer" },
        { type: "separator" },
        { role: "cut", label: "Recortar" },
        { role: "copy", label: "Copiar" },
        { role: "paste", label: "Colar" },
      ],
    },
    {
      label: "Exibir",
      submenu: [
        { role: "reload", label: "Recarregar" },
        { role: "toggleDevTools", label: "Ferramentas do Desenvolvedor" },
        { type: "separator" },
        { role: "togglefullscreen", label: "Tela Cheia" },
      ],
    },
  ]

  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: "Brazis Studio",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (isDev) {
    mainWindow.loadURL("http://localhost:5173")
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"))
  }
}

ipcMain.handle("ping", () => "pong")

ipcMain.handle("fs:readFile", async (_event, filePath) => {
  return fs.readFileSync(filePath, "utf-8")
})

ipcMain.handle("fs:writeFile", async (_event, filePath, content) => {
  fs.writeFileSync(filePath, content, "utf-8")
})

ipcMain.handle("fs:listDir", async (_event, dirPath) => {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true })
  return entries
    .filter((e) => e.name.endsWith(".bzs") || e.isDirectory())
    .map((e) => ({
      name: e.name,
      isDirectory: e.isDirectory(),
    }))
    .sort((a, b) => {
      if (a.isDirectory && !b.isDirectory) return -1
      if (!a.isDirectory && b.isDirectory) return 1
      return a.name.localeCompare(b.name)
    })
})

ipcMain.handle("dialog:openFile", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    filters: [{ name: "Brazis", extensions: ["bzs"] }],
    properties: ["openFile"],
  })
  return result.canceled ? null : result.filePaths[0]
})

ipcMain.handle("dialog:openFolder", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ["openDirectory"],
  })
  return result.canceled ? null : result.filePaths[0]
})

ipcMain.handle("dialog:saveFile", async () => {
  const result = await dialog.showSaveDialog(mainWindow, {
    filters: [{ name: "Brazis", extensions: ["bzs"] }],
  })
  return result.canceled ? null : result.filePath
})

ipcMain.handle("app:getPath", async (_event, name) => {
  return app.getPath(name)
})

ipcMain.handle("settings:get", async () => {
  const settingsPath = path.join(app.getPath("userData"), "settings.json")
  try {
    const data = fs.readFileSync(settingsPath, "utf-8")
    return JSON.parse(data)
  } catch {
    return {}
  }
})

ipcMain.handle("settings:set", async (_event, settings) => {
  const settingsPath = path.join(app.getPath("userData"), "settings.json")
  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2), "utf-8")
})

let shellProcess = null

ipcMain.handle("shell:start", async () => {
  const { spawn } = require("child_process")
  const shell = process.platform === "win32" ? "cmd.exe" : "/bin/bash"

  shellProcess = spawn(shell, [], {
    stdio: ["pipe", "pipe", "pipe"],
  })

  shellProcess.stdout?.on("data", (data) => {
    if (mainWindow) mainWindow.webContents.send("shell:data", data.toString())
  })

  shellProcess.stderr?.on("data", (data) => {
    if (mainWindow) mainWindow.webContents.send("shell:data", data.toString())
  })

  shellProcess.on("close", () => {
    shellProcess = null
    if (mainWindow) mainWindow.webContents.send("shell:data", "\r\nProcesso encerrado\r\n")
  })
})

ipcMain.handle("shell:write", async (_event, data) => {
  if (shellProcess?.stdin?.writable) {
    shellProcess.stdin.write(data)
  }
})

ipcMain.handle("shell:stop", async () => {
  if (shellProcess) {
    shellProcess.kill()
    shellProcess = null
  }
})

ipcMain.handle("run:execute", async (_event, code) => {
  const os = require("os")
  const { spawn } = require("child_process")
  const tmpFile = path.join(os.tmpdir(), `brazis-run-${Date.now()}.bzs`)
  fs.writeFileSync(tmpFile, code, "utf-8")

  const projectRoot = path.resolve(__dirname, "..", "..")
  const brazisDist = path.join(projectRoot, "dist", "cli.js")
  const brazisSrc = path.join(projectRoot, "src", "cli.ts")
  const tsxBin = path.join(projectRoot, "node_modules", ".bin", "tsx")

  let cmd
  let args
  if (fs.existsSync(brazisDist)) {
    cmd = process.execPath
    args = [brazisDist, "run", tmpFile]
  } else if (fs.existsSync(tsxBin) && fs.existsSync(brazisSrc)) {
    cmd = tsxBin
    args = [brazisSrc, "run", tmpFile]
  } else {
    cmd = process.execPath
    args = [path.join(projectRoot, "node_modules", "tsx", "dist", "cli.mjs"), brazisSrc, "run", tmpFile]
  }

  return new Promise((resolve) => {
    const timeout = 5000
    let stdout = ""
    let stderr = ""

    const isElectronNode = cmd === process.execPath
    const child = spawn(cmd, args, {
      env: { ...process.env, ...(isElectronNode ? { ELECTRON_RUN_AS_NODE: "1" } : {}) },
      stdio: ["pipe", "pipe", "pipe"],
      shell: !isElectronNode && process.platform === "win32",
    })

    const timer = setTimeout(() => {
      child.kill()
      cleanup()
      resolve({ stdout, stderr, error: "Execucao excedeu limite de tempo" })
    }, timeout)

    function cleanup() {
      try { fs.unlinkSync(tmpFile) } catch {}
    }

    child.stdout?.on("data", (data) => { stdout += stripAnsi(data.toString()) })
    child.stderr?.on("data", (data) => { stderr += stripAnsi(data.toString()) })

    child.on("error", (err) => {
      clearTimeout(timer)
      cleanup()
      resolve({ stdout, stderr, error: err.message })
    })

    child.on("exit", (code) => {
      clearTimeout(timer)
      cleanup()
      if (code !== 0 && !stderr) {
        stderr = `Processo encerrado com codigo ${code}`
      }
      resolve({ stdout, stderr })
    })
  })
})

app.whenReady().then(() => {
  buildMenu()
  createWindow()
})

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit()
})

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
