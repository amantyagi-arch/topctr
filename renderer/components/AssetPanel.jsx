import React from 'react'
import { getTemplates } from '../services/templateEngine'

const TEMPLATE_META = {
  mrbeast:     { icon: 'M', grad: 'from-orange-500 to-yellow-400' },
  documentary: { icon: 'D', grad: 'from-zinc-700 to-zinc-500'    },
  tech:        { icon: 'T', grad: 'from-blue-700 to-blue-500'    },
  reaction:    { icon: 'R', grad: 'from-purple-600 to-pink-500'  },
  neon:        { icon: 'N', grad: 'from-violet-900 to-black'     },
  sports:      { icon: 'S', grad: 'from-green-700 to-emerald-400' },
}

const STICKERS = ['T', 'Z', 'X', 'O', 'W', 'L', 'R', 'M', 'G', 'P', 'K', 'V', 'E', 'C', 'B', 'S']
const STICKER_LABELS = ['Text','Bolt','Cross','Ring','Crown','Lamp','Rocket','Money','Game','Muscle','Mind','Check','Eye','Party','Bomb','Star']

const PALETTES = [
  { name: 'MrBeast',   colors: ['#ff6b35','#ffb703','#023047','#ffffff','#000000'] },
  { name: 'Dark',      colors: ['#0d1117','#161b22','#30363d','#58a6ff','#ffffff'] },
  { name: 'Viral Red', colors: ['#dc2626','#ef4444','#1c1c1c','#ffffff','#ff0000'] },
  { name: 'Tech',      colors: ['#0ea5e9','#0284c7','#0c4a6e','#f0f9ff','#ffffff'] },
  { name: 'Neon',      colors: ['#a855f7','#ec4899','#06b6d4','#1a0030','#ffffff'] },
]

export default function AssetPanel({ canvasRef, onApplyTemplate }) {
  const templates = getTemplates()

  const addSticker = (label) => canvasRef.current?.addText({
    text: label, fontSize: 100, stroke: null, strokeWidth: 0,
    shadow: 'rgba(0,0,0,0.5) 3px 3px 10px',
  })

  return (
    <div>
      {/* Templates */}
      <div className="panel-section">
        <label className="panel-label">Templates</label>
        <div className="space-y-1.5">
          {templates.map(({ id, name, description }) => {
            const m = TEMPLATE_META[id] || { icon: 'X', grad: 'from-zinc-700 to-zinc-600' }
            return (
              <button key={id} onClick={() => onApplyTemplate(id)}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/[0.04]
                           border border-transparent hover:border-white/[0.06] transition-all duration-200 group text-left">
                <div className={`w-12 h-8 rounded-lg bg-gradient-to-r ${m.grad} flex items-center justify-center shrink-0`}>
                  <span className="text-white text-xs font-black">{m.icon}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-zinc-300 group-hover:text-white leading-tight transition-colors">{name}</p>
                  <p className="text-[10px] text-zinc-600 truncate">{description}</p>
                </div>
                <span className="text-[10px] text-zinc-700 group-hover:text-violet-400 transition-colors shrink-0">Apply</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Quick Text Elements */}
      <div className="panel-section">
        <label className="panel-label">Quick Text</label>
        <div className="grid grid-cols-4 gap-1">
          {STICKER_LABELS.map((s, i) => (
            <button key={i} onClick={() => addSticker(s)}
              className="tool-btn text-xs py-2 hover:bg-white/[0.04] rounded-xl">
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Palettes */}
      <div className="panel-section">
        <label className="panel-label">Color Palettes</label>
        <div className="space-y-2">
          {PALETTES.map(({ name, colors }) => (
            <div key={name} className="flex items-center gap-2">
              <span className="text-[10px] text-zinc-600 w-14 shrink-0">{name}</span>
              <div className="flex gap-1">
                {colors.map(c => (
                  <button key={c} onClick={() => canvasRef.current?.updateActiveObject({ fill: c })}
                    title={c}
                    className="w-5 h-5 rounded-md border border-white/[0.06] hover:scale-125 hover:border-white/20 transition-all duration-200 shrink-0"
                    style={{ backgroundColor: c }} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
