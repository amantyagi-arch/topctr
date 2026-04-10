import React, { useState, useEffect, useCallback } from 'react'
import { listProjects } from '../services/storageService'

export default function ExportPanel({ onExport, onSave, onLoad }) {
  const [name, setName]         = useState('')
  const [projects, setProjects] = useState([])
  const [loading, setLoading]   = useState(false)
  const [exporting, setExporting] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    const r = await listProjects()
    if (r.success) setProjects(r.projects || [])
    setLoading(false)
  }, [])

  useEffect(() => { refresh() }, [refresh])

  const handleExport = async () => { setExporting(true); await onExport(); setExporting(false) }
  const handleSave   = async () => {
    if (!name.trim()) return
    await onSave(name.trim())
    setName('')
    refresh()
  }

  const fmt = (iso) => {
    try { return new Date(iso).toLocaleDateString(undefined, { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' }) }
    catch { return '' }
  }

  return (
    <div>
      {/* Export */}
      <div className="panel-section">
        <label className="panel-label">Export</label>
        <button onClick={handleExport} disabled={exporting} className="btn-ai w-full mb-2">
          {exporting ? <><span className="spinner" />Exporting...</> : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Export PNG (1280x720)
            </>
          )}
        </button>
        <button onClick={() => window.api?.openOutputFolder()} className="btn-secondary w-full text-xs mb-3">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
          </svg>
          Open Output Folder
        </button>
        <div className="card-sm text-[10px] text-zinc-600 space-y-1">
          <p>Full 1280x720 resolution PNG</p>
          <p>Optimized with Sharp</p>
          <p>Saved to /output folder</p>
        </div>
      </div>

      {/* Save */}
      <div className="panel-section">
        <label className="panel-label">Save Project</label>
        <div className="flex gap-2">
          <input type="text" value={name} onChange={e => setName(e.target.value)}
            placeholder="Project name..."
            onKeyDown={e => e.key === 'Enter' && handleSave()}
            className="input-field flex-1 text-xs" />
          <button onClick={handleSave} disabled={!name.trim()} className="btn-ai px-3 shrink-0 disabled:opacity-40">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" />
              <polyline points="7 3 7 8 15 8" />
            </svg>
          </button>
        </div>
      </div>

      {/* Projects list */}
      <div className="panel-section">
        <div className="flex items-center justify-between mb-2.5">
          <label className="panel-label mb-0">Saved Projects</label>
          <button onClick={refresh} className="text-[10px] text-zinc-600 hover:text-zinc-400 transition-colors duration-200">Refresh</button>
        </div>
        {loading ? (
          <div className="flex justify-center py-4"><span className="spinner" /></div>
        ) : projects.length === 0 ? (
          <p className="text-[11px] text-zinc-600 text-center py-4">No saved projects yet</p>
        ) : (
          <div className="space-y-1">
            {projects.map(p => (
              <div key={p.id}
                className="flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-white/[0.04] group transition-all duration-200">
                <div className="w-7 h-7 rounded-lg bg-violet-600/[0.1] border border-violet-600/[0.15] flex items-center justify-center shrink-0">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-violet-400">
                    <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
                    <line x1="7" y1="2" x2="7" y2="22" />
                    <line x1="17" y1="2" x2="17" y2="22" />
                    <line x1="2" y1="12" x2="22" y2="12" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-zinc-300 truncate">{p.name}</p>
                  {p.savedAt && <p className="text-[10px] text-zinc-700">{fmt(p.savedAt)}</p>}
                </div>
                <button onClick={() => onLoad(p.id)} className="text-[10px] text-violet-400 opacity-0 group-hover:opacity-100 transition-all duration-200">Open</button>
                <button onClick={() => window.api?.deleteProject({ name: p.id }).then(refresh)}
                  className="text-[10px] text-red-500/60 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all duration-200">x</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
