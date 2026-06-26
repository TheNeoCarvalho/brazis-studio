import { useIdeStore } from "../store/ideStore"

export default function TabBar() {
  const files = useIdeStore((s) => s.files)
  const activeFileId = useIdeStore((s) => s.activeFileId)
  const setActiveFile = useIdeStore((s) => s.setActiveFile)
  const closeFile = useIdeStore((s) => s.closeFile)

  if (files.length === 0) return <div className="tab-bar" />

  return (
    <div className="tab-bar">
      {files.map((file) => (
        <div
          key={file.id}
          className={`tab-item ${file.id === activeFileId ? "active" : ""}`}
          onClick={() => setActiveFile(file.id)}
        >
          <span className="tab-name">
            {file.name}
            {file.dirty && <span className="tab-dirty"> *</span>}
          </span>
          <button
            className="tab-close"
            onClick={(e) => {
              e.stopPropagation()
              closeFile(file.id)
            }}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
