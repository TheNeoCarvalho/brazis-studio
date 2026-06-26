import { useState } from "react"
import OutputPanel from "./OutputPanel"
import TerminalPanel from "./Terminal"

type Tab = "output" | "terminal"

export default function BottomPanel() {
  const [activeTab, setActiveTab] = useState<Tab>("output")

  return (
    <div className="bottom-panel">
      <div className="bottom-panel-tabs">
        <button
          className={`bottom-panel-tab ${activeTab === "output" ? "active" : ""}`}
          onClick={() => setActiveTab("output")}
        >
          Saida
        </button>
        <button
          className={`bottom-panel-tab ${activeTab === "terminal" ? "active" : ""}`}
          onClick={() => setActiveTab("terminal")}
        >
          Terminal
        </button>
      </div>
      <div className="bottom-panel-content">
        {activeTab === "output" ? <OutputPanel /> : <TerminalPanel />}
      </div>
    </div>
  )
}
