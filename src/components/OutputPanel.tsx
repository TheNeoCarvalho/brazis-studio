import { useIdeStore } from "../store/ideStore"

export default function OutputPanel() {
  const runner = useIdeStore((s) => s.runner)

  return (
    <div className="output-panel">
      <div className="output-header">Saida</div>
      <div className="output-content">
        {runner.status === "idle" && (
          <p className="output-idle">Execute o codigo para ver o resultado</p>
        )}
        {runner.status === "running" && (
          <p className="output-running">Executando...</p>
        )}
        {runner.status === "success" && (
          <pre className="output-success">{runner.output || "(sem saida)"}</pre>
        )}
        {runner.status === "error" && (
          <pre className="output-error">{runner.error || runner.output}</pre>
        )}
      </div>
    </div>
  )
}
