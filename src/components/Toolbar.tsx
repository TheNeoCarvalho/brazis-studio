interface ToolbarProps {
  onRun: () => void
  onSave: () => void
  onOpenFolder: () => void
}

export default function Toolbar({ onRun, onSave, onOpenFolder }: ToolbarProps) {
  return (
    <div className="toolbar">
      <span className="toolbar-title">Brazis Studio</span>
      <div className="toolbar-actions">
        <button className="toolbar-btn" onClick={onOpenFolder} title="Abrir pasta">
          Abrir Pasta
        </button>
        <button className="toolbar-btn" onClick={onSave} title="Salvar (Ctrl+S)">
          Salvar
        </button>
        <button className="toolbar-btn toolbar-btn-run" onClick={onRun} title="Executar (Ctrl+Enter)">
          Executar
        </button>
      </div>
    </div>
  )
}
