import React, { useState } from 'react'

const ALL_FONTS = [
  'Inter', 'Poppins', 'Montserrat', 'Oswald', 'Bebas Neue', 'Roboto',
  'Playfair Display', 'Lato', 'Raleway', 'Open Sans', 'Nunito', 'Rubik',
  'Space Grotesk', 'DM Sans', 'Impact', 'Arial Black', 'Georgia', 'Courier New',
]

const TOOLS = [
  { id: 'text',      icon: 'T',  label: 'Text'   },
  { id: 'rect',      icon: 'R',  label: 'Rect'   },
  { id: 'circle',    icon: 'O',  label: 'Circle' },
  { id: 'arrow',     icon: 'A',  label: 'Arrow'  },
  { id: 'lightning', icon: 'Z',  label: 'Bolt'   },
  { id: 'badge',     icon: 'B',  label: 'Badge'  },
  { id: 'image',     icon: 'I',  label: 'Image'  },
]

const BG_PRESETS = [
  '#000000','#0a0a0f','#1a1a2e','#0d1117','#050010',
  '#ff6b35','#e63946','#7c3aed','#2563eb',
  '#059669','#d97706','#dc2626','#1e293b',
]

export default function Toolbar({ canvasRef, onUploadImage, customFonts = [], onAddCustomFont }) {
  const [bg, setBg] = useState('#1a1a2e')
  const [textFont, setTextFont] = useState('Impact')
  const [textSize, setTextSize] = useState(72)
  const [isDragging, setIsDragging] = useState(false)
  const fontInputRef = React.useRef(null)

  const allFonts = [...ALL_FONTS, ...customFonts.map(f => f.name)]

  const handleFontFile = async (file) => {
    if (!file) return
    const validExts = ['.ttf', '.otf', '.woff', '.woff2']
    const ext = '.' + file.name.split('.').pop().toLowerCase()
    if (!validExts.includes(ext)) return
    const name = file.name.replace(/\.(ttf|otf|woff2?)/i, '').replace(/[-_]/g, ' ')
    const reader = new FileReader()
    reader.onload = (e) => onAddCustomFont?.({ name, dataUrl: e.target.result })
    reader.readAsDataURL(file)
  }

  const handleDrop = (e) => {
    e.preventDefault(); e.stopPropagation(); setIsDragging(false)
    const file = e.dataTransfer?.files?.[0]
    if (file) handleFontFile(file)
  }

  const handleDragOver = (e) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true) }
  const handleDragLeave = (e) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false) }

  const handleTool = async (id) => {
    const cv = canvasRef.current; if (!cv) return
    switch (id) {
      case 'text':
        cv.addText({ fontFamily: textFont + ', sans-serif', fontSize: textSize })
        break
      case 'rect':      cv.addRect({}); break
      case 'circle':    cv.addCircle({}); break
      case 'arrow':     cv.addArrow({}); break
      case 'lightning': cv.addLightning({}); break
      case 'badge':     cv.addBadge({ text: 'VIRAL' }); break
      case 'image':     await onUploadImage?.(); break
    }
  }

  const applyBg = (c) => { setBg(c); canvasRef.current?.setBackground(c) }

  return (
    <div>
      {/* Add Elements */}
      <div className="panel-section">
        <label className="panel-label">Add Elements</label>
        <div className="grid grid-cols-3 gap-1">
          {TOOLS.map(t => (
            <button key={t.id} onClick={() => handleTool(t.id)} className="tool-btn">
              <span className="text-sm leading-none font-bold">{t.icon}</span>
              <span className="text-[10px]">{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Text Options */}
      <div className="panel-section">
        <label className="panel-label">Text Options</label>
        <div className="space-y-2.5">
          <div>
            <span className="text-[10px] text-zinc-600 mb-1 block">Font Family</span>
            <select
              value={textFont}
              onChange={e => setTextFont(e.target.value)}
              className="input-field-sm"
            >
              {allFonts.map(f => (
                <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>
              ))}
            </select>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] text-zinc-600">Font Size</span>
              <span className="text-[10px] text-zinc-500">{textSize}px</span>
            </div>
            <input
              type="range" min={12} max={200} value={textSize}
              onChange={e => setTextSize(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Background */}
      <div className="panel-section">
        <label className="panel-label">Background</label>
        <div className="flex items-center gap-2 mb-3">
          <input type="color" value={bg} onChange={e => applyBg(e.target.value)}
            className="w-9 h-9 rounded-xl cursor-pointer bg-transparent border border-white/[0.06] p-0.5 shrink-0" />
          <input type="text" value={bg}
            onChange={e => /^#[0-9a-f]{6}$/i.test(e.target.value) && applyBg(e.target.value)}
            className="input-field-sm flex-1 font-mono" />
        </div>
        <div className="grid grid-cols-6 gap-1.5 mb-3">
          {BG_PRESETS.map(c => (
            <button key={c} onClick={() => applyBg(c)}
              className={`w-7 h-7 rounded-lg border-2 transition-all duration-200 hover:scale-110 ${
                bg === c ? 'border-violet-400 scale-110' : 'border-transparent'
              }`}
              style={{ backgroundColor: c }} />
          ))}
        </div>
        <button onClick={() => window.api?.uploadImage().then(d => d && canvasRef.current?.setBackgroundImage(d))}
          className="btn-secondary w-full text-xs">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          Set Background Image
        </button>
      </div>

      {/* Canvas actions */}
      <div className="panel-section">
        <label className="panel-label">Canvas</label>
        <button onClick={() => canvasRef.current?.clearCanvas()}
          className="btn-ghost w-full text-xs text-red-400/80 hover:text-red-400 justify-start">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
          Clear Canvas
        </button>
      </div>

      {/* Custom Fonts */}
      <div className="panel-section">
        <label className="panel-label">Custom Fonts</label>
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fontInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-3 text-center cursor-pointer transition-all duration-200 ${
            isDragging
              ? 'border-violet-500 bg-violet-500/[0.08] scale-[1.02]'
              : 'border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12] hover:bg-white/[0.04]'
          }`}
        >
          <input
            ref={fontInputRef}
            type="file"
            accept=".ttf,.otf,.woff,.woff2"
            className="hidden"
            onChange={e => handleFontFile(e.target.files?.[0])}
          />
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto mb-1.5 text-zinc-500">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />
          </svg>
          <p className="text-[10px] text-zinc-500 leading-tight">Drop .ttf .otf .woff .woff2<br/>or click to browse</p>
        </div>
        {customFonts.length > 0 && (
          <div className="mt-2 space-y-1">
            {customFonts.map(f => (
              <div key={f.name} className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-white/[0.02] border border-white/[0.04]">
                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                <span className="text-[10px] text-zinc-300 truncate flex-1" style={{ fontFamily: f.name }}>{f.name}</span>
                <span className="text-[10px] text-zinc-600">loaded</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Shortcuts */}
      <div className="panel-section">
        <label className="panel-label">Shortcuts</label>
        <div className="space-y-1.5">
          {[
            ['Delete','Remove selected'],
            ['Cmd+D','Duplicate'],
            ['Cmd+Enter','Generate'],
          ].map(([k, d]) => (
            <div key={k} className="flex justify-between items-center">
              <kbd className="bg-white/[0.04] border border-white/[0.06] px-1.5 py-0.5 rounded text-[10px] text-zinc-400 font-mono">{k}</kbd>
              <span className="text-[10px] text-zinc-600">{d}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
