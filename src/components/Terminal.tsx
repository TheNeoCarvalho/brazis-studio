import { useEffect, useRef } from "react"
import { Terminal as XTerm } from "@xterm/xterm"
import { FitAddon } from "@xterm/addon-fit"

export default function TerminalPanel() {
  const terminalRef = useRef<HTMLDivElement>(null)
  const xtermRef = useRef<XTerm | null>(null)
  const fitRef = useRef<FitAddon | null>(null)

  useEffect(() => {
    if (!terminalRef.current) return

    const term = new XTerm({
      cursorBlink: true,
      cursorStyle: "block",
      fontSize: 13,
      fontFamily: '"Cascadia Code", "Fira Code", "JetBrains Mono", Consolas, monospace',
      theme: {
        background: "#181825",
        foreground: "#cdd6f4",
        cursor: "#89b4fa",
        selectionBackground: "#45475a80",
        black: "#45475a",
        red: "#f38ba8",
        green: "#a6e3a1",
        yellow: "#f9e2af",
        blue: "#89b4fa",
        magenta: "#cba6f7",
        cyan: "#94e2d5",
        white: "#bac2de",
        brightBlack: "#585b70",
        brightRed: "#f38ba8",
        brightGreen: "#a6e3a1",
        brightYellow: "#f9e2af",
        brightBlue: "#89b4fa",
        brightMagenta: "#cba6f7",
        brightCyan: "#94e2d5",
        brightWhite: "#a6adc8",
      },
    })

    const fitAddon = new FitAddon()
    term.loadAddon(fitAddon)
    fitRef.current = fitAddon

    term.open(terminalRef.current)
    fitAddon.fit()

    term.write("Brazis Studio Terminal\r\n\r\n")
    window.electronAPI.shellStart()

    const cleanup = window.electronAPI.onShellData((data) => {
      term.write(data)
    })

    term.onData((data) => {
      window.electronAPI.shellWrite(data)
    })

    const resizeObserver = new ResizeObserver(() => {
      fitAddon.fit()
    })
    resizeObserver.observe(terminalRef.current)

    xtermRef.current = term

    return () => {
      cleanup()
      window.electronAPI.shellStop()
      term.dispose()
      resizeObserver.disconnect()
    }
  }, [])

  return <div className="terminal-container" ref={terminalRef} />
}
