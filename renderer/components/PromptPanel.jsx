import React, { useState, useCallback } from 'react'

const ALL_FONTS = [
  'Inter', 'Poppins', 'Montserrat', 'Oswald', 'Bebas Neue', 'Roboto',
  'Playfair Display', 'Lato', 'Raleway', 'Open Sans', 'Nunito', 'Rubik',
  'Space Grotesk', 'DM Sans', 'Impact', 'Arial Black', 'Georgia', 'Courier New',
]

const EXAMPLES = [
  'I spent 100 days in Minecraft hardcore',
  'How I make $10,000/month with AI',
  'Testing viral TikTok life hacks',
  'We built a rocket in 24 hours',
  'The TRUTH about intermittent fasting',
  'I survived on $1 a day for 30 days',
]

export default function PromptPanel({
  provider, providers, onGenerate, onBatch,
  isGenerating, lastIdea, batchResults, onApplyBatch,
  selectedObject, canvasRef, customFonts = [],
}) {
  const [prompt, setPrompt]     = useState('')
  const [activeTab, setActiveTab] = useState('generate')

  const run  = useCallback(() => prompt.trim() && onGenerate(prompt.trim()), [prompt, onGenerate])
  const batch = useCallback(() => prompt.trim() && onBatch(prompt.trim()), [prompt, onBatch])

  const prov = providers[provider]

  return (
    <div className="flex flex-col h-full">
      {/* Tabs */}
      <div className="flex border-b border-white/[0.04] px-1 pt-1 shrink-0">
        {['generate','properties'].map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`tab-btn capitalize ${activeTab === t ? 'active' : ''}`}>
            {t === 'generate' ? 'Generate' : 'Properties'}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto scroll-area">
        {activeTab === 'generate'
          ? <GenerateTab prompt={prompt} setPrompt={setPrompt} onGenerate={run} onBatch={batch}
              isGenerating={isGenerating} lastIdea={lastIdea} batchResults={batchResults}
              onApplyBatch={onApplyBatch} provider={provider} prov={prov} />
          : <PropertiesTab selectedObject={selectedObject} canvasRef={canvasRef} customFonts={customFonts} />
        }
      </div>
    </div>
  )
}

// -- Generate Tab --
function GenerateTab({ prompt, setPrompt, onGenerate, onBatch, isGenerating, lastIdea, batchResults, onApplyBatch, provider, prov }) {
  return (
    <div className="p-4 space-y-4">
      {/* Active provider indicator */}
      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/[0.02] border border-white/[0.04]">
        <span className={`w-2 h-2 rounded-full ${prov.dot} shrink-0 animate-pulse`} />
        <span className="text-xs font-semibold text-zinc-400">Using {prov.label}</span>
        <span className="text-[10px] text-zinc-600 ml-auto">switch in titlebar</span>
      </div>

      {/* Custom GPT button */}
      <button
        onClick={() => window.api?.openCustomGPT()}
        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.04] hover:border-white/[0.08] transition-all duration-200 group"
      >
        <div className="w-7 h-7 rounded-lg bg-emerald-500/[0.15] flex items-center justify-center shrink-0">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-emerald-400">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
        </div>
        <div className="text-left flex-1">
          <p className="text-xs font-semibold text-zinc-300 group-hover:text-white transition-colors">Thumbnail Maker 4.0</p>
          <p className="text-[10px] text-zinc-600">Open Custom GPT (no API key)</p>
        </div>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-600 group-hover:text-zinc-400 transition-colors">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>

      {/* Prompt */}
      <div>
        <label className="panel-label">Video Topic</label>
        <textarea
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          onKeyDown={e => (e.ctrlKey || e.metaKey) && e.key === 'Enter' && onGenerate()}
          placeholder="e.g. I survived 30 days in the wilderness..."
          rows={4}
          className="input-field resize-none leading-relaxed text-sm"
        />
        <p className="text-[10px] text-zinc-600 mt-1.5">Cmd+Enter to generate</p>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2">
        <button onClick={onGenerate} disabled={isGenerating || !prompt.trim()}
          className={`btn-ai w-full`}>
          {isGenerating ? <><span className="spinner" />Generating...</> : `Generate with ${prov.label}`}
        </button>
        <button onClick={onBatch} disabled={isGenerating || !prompt.trim()}
          className="btn-secondary w-full text-xs">
          {isGenerating ? 'Working...' : 'Batch 3 Variations'}
        </button>
      </div>

      {/* Examples */}
      <div>
        <label className="panel-label">Quick Examples</label>
        <div className="space-y-0.5">
          {EXAMPLES.map((ex, i) => (
            <button key={i} onClick={() => setPrompt(ex)}
              className="w-full text-left text-xs text-zinc-500 hover:text-violet-300 hover:bg-white/[0.03]
                         px-2.5 py-1.5 rounded-lg transition-all duration-200 truncate">
              {ex}
            </button>
          ))}
        </div>
      </div>

      {/* Last result */}
      {lastIdea && (
        <div className="card-sm space-y-2">
          <div className="flex items-center justify-between">
            <label className="panel-label mb-0">Last Result</label>
            <ProviderBadge provider={lastIdea.provider} />
          </div>
          <p className="text-sm font-black text-white truncate">{lastIdea.hook}</p>
          {lastIdea.subtext && <p className="text-xs text-zinc-400 truncate">{lastIdea.subtext}</p>}
          <div className="flex items-center gap-1.5">
            {lastIdea.colors?.slice(0,3).map((c,i) => (
              <div key={i} className="w-4 h-4 rounded-full border border-white/10 shrink-0" style={{ backgroundColor: c }} />
            ))}
            <span className="text-[10px] text-zinc-600 ml-1">{lastIdea.layout} / {lastIdea.style}</span>
          </div>
          {lastIdea.elements?.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {lastIdea.elements.map((el,i) => (
                <span key={i} className="text-[10px] bg-white/[0.04] border border-white/[0.06] text-zinc-400 px-2 py-0.5 rounded-full">{el}</span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Batch results */}
      {batchResults.length > 0 && (
        <div>
          <label className="panel-label">Batch Variations</label>
          <div className="space-y-2">
            {batchResults.map((r, i) => (
              <button key={i} onClick={() => onApplyBatch(r.data)}
                className="w-full card-sm text-left hover:border-violet-500/20 hover:bg-violet-500/[0.03] transition-all duration-200 group">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-black text-white truncate">{r.data?.hook}</p>
                  <ProviderBadge provider={r.data?.provider} />
                </div>
                <div className="flex items-center gap-1">
                  {r.data?.colors?.slice(0,3).map((c,ci) => (
                    <div key={ci} className="w-3 h-3 rounded-full border border-white/10" style={{ backgroundColor: c }} />
                  ))}
                  <span className="text-[10px] text-zinc-600 ml-1 group-hover:text-violet-400 transition-colors">Apply</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// -- Properties Tab --
function PropertiesTab({ selectedObject, canvasRef, customFonts = [] }) {
  const allFonts = [...ALL_FONTS, ...customFonts.map(f => f.name)]
  const update = useCallback((p) => canvasRef.current?.updateActiveObject(p), [canvasRef])

  if (!selectedObject) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-3">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-zinc-600">
            <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
          </svg>
        </div>
        <p className="text-sm text-zinc-500">Select an object on the canvas to edit its properties</p>
      </div>
    )
  }

  const type = selectedObject.type
  const isText = ['i-text','text','textbox'].includes(type)
  const isRect = type === 'rect'

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2 card-sm">
        <span className="text-xs text-zinc-600">Selected:</span>
        <span className="text-xs font-bold text-violet-300 capitalize">{type}</span>
      </div>

      {/* Fill */}
      <div>
        <label className="panel-label">Fill</label>
        <div className="flex items-center gap-2">
          <input type="color" defaultValue={toHex(selectedObject.fill) || '#ffffff'}
            onChange={e => update({ fill: e.target.value })}
            className="w-9 h-9 rounded-lg cursor-pointer bg-transparent border border-white/[0.06] p-0.5 shrink-0" />
          <input type="text" defaultValue={toHex(selectedObject.fill) || '#ffffff'}
            onChange={e => /^#[0-9a-f]{6}$/i.test(e.target.value) && update({ fill: e.target.value })}
            className="input-field-sm flex-1 font-mono" />
        </div>
      </div>

      {/* Stroke */}
      <div>
        <label className="panel-label">Stroke</label>
        <div className="flex items-center gap-2 mb-2">
          <input type="color" defaultValue={toHex(selectedObject.stroke) || '#000000'}
            onChange={e => update({ stroke: e.target.value })}
            className="w-9 h-9 rounded-lg cursor-pointer bg-transparent border border-white/[0.06] p-0.5 shrink-0" />
          <input type="text" defaultValue={toHex(selectedObject.stroke) || '#000000'}
            onChange={e => /^#[0-9a-f]{6}$/i.test(e.target.value) && update({ stroke: e.target.value })}
            className="input-field-sm flex-1 font-mono" />
        </div>
        <div className="prop-row">
          <span className="prop-label text-[10px]">Width</span>
          <input type="range" min={0} max={20} defaultValue={selectedObject.strokeWidth || 0}
            onChange={e => update({ strokeWidth: Number(e.target.value) })}
            className="flex-1" />
          <span className="text-[10px] text-zinc-500 w-5 text-right">{selectedObject.strokeWidth || 0}</span>
        </div>
      </div>

      {/* Opacity */}
      <div>
        <label className="panel-label">Opacity</label>
        <div className="prop-row">
          <input type="range" min={0} max={1} step={0.01}
            defaultValue={selectedObject.opacity ?? 1}
            onChange={e => update({ opacity: Number(e.target.value) })}
            className="flex-1" />
          <span className="text-[10px] text-zinc-500 w-8 text-right">
            {Math.round((selectedObject.opacity ?? 1) * 100)}%
          </span>
        </div>
      </div>

      {/* Rounded corners for rects */}
      {isRect && (
        <div>
          <label className="panel-label">Rounded Corners</label>
          <div className="prop-row">
            <span className="prop-label text-[10px]">Radius</span>
            <input type="range" min={0} max={100} defaultValue={selectedObject.rx || 0}
              onChange={e => {
                const v = Number(e.target.value)
                update({ rx: v, ry: v })
              }}
              className="flex-1" />
            <span className="text-[10px] text-zinc-500 w-7 text-right">{selectedObject.rx || 0}</span>
          </div>
        </div>
      )}

      {/* Text props */}
      {isText && <>
        <div>
          <label className="panel-label">Font</label>
          <select defaultValue={selectedObject.fontFamily?.split(',')[0]?.trim() || 'Impact'}
            onChange={e => update({ fontFamily: e.target.value + ', sans-serif' })}
            className="input-field-sm mb-2">
            {allFonts.map(f =>
              <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>
            )}
          </select>
          <div className="prop-row">
            <span className="prop-label text-[10px]">Size</span>
            <input type="range" min={8} max={200} defaultValue={selectedObject.fontSize || 72}
              onChange={e => update({ fontSize: Number(e.target.value) })}
              className="flex-1" />
            <span className="text-[10px] text-zinc-500 w-7 text-right">{selectedObject.fontSize || 72}</span>
          </div>
          <select defaultValue={selectedObject.fontWeight || 'bold'}
            onChange={e => update({ fontWeight: e.target.value })}
            className="input-field-sm">
            {['normal','bold','500','600','700','800','900'].map(w => <option key={w} value={w}>{w}</option>)}
          </select>
        </div>

        {/* Letter Spacing */}
        <div>
          <label className="panel-label">Letter Spacing</label>
          <div className="prop-row">
            <input type="range" min={-200} max={800} defaultValue={selectedObject.charSpacing || 0}
              onChange={e => update({ charSpacing: Number(e.target.value) })}
              className="flex-1" />
            <span className="text-[10px] text-zinc-500 w-8 text-right">{selectedObject.charSpacing || 0}</span>
          </div>
        </div>

        {/* Line Height */}
        <div>
          <label className="panel-label">Line Height</label>
          <div className="prop-row">
            <input type="range" min={0.5} max={3} step={0.1} defaultValue={selectedObject.lineHeight || 1.16}
              onChange={e => update({ lineHeight: Number(e.target.value) })}
              className="flex-1" />
            <span className="text-[10px] text-zinc-500 w-8 text-right">{(selectedObject.lineHeight || 1.16).toFixed(1)}</span>
          </div>
        </div>

        {/* Text Transform */}
        <div>
          <label className="panel-label">Text Transform</label>
          <div className="flex gap-1">
            {[
              { label: 'Aa', value: 'none' },
              { label: 'AA', value: 'uppercase' },
              { label: 'aa', value: 'lowercase' },
              { label: 'Abc', value: 'capitalize' },
            ].map(opt => (
              <button
                key={opt.value}
                onClick={() => {
                  const obj = canvasRef.current?.getActiveObject()
                  if (!obj || !obj.text) return
                  let newText = obj.text
                  if (opt.value === 'uppercase') newText = obj.text.toUpperCase()
                  else if (opt.value === 'lowercase') newText = obj.text.toLowerCase()
                  else if (opt.value === 'capitalize') {
                    newText = obj.text.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
                  }
                  update({ text: newText })
                }}
                className="flex-1 py-1.5 text-xs rounded-lg bg-white/[0.03] text-zinc-400 hover:text-white hover:bg-white/[0.06] border border-white/[0.04] transition-all duration-200"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="panel-label">Align</label>
          <div className="flex gap-1">
            {['left','center','right'].map(a => (
              <button key={a} onClick={() => update({ textAlign: a })}
                className={`flex-1 py-1.5 text-xs rounded-lg capitalize transition-all duration-200 ${
                  selectedObject.textAlign === a
                    ? 'bg-gradient-to-r from-violet-500 to-blue-500 text-white'
                    : 'bg-white/[0.03] text-zinc-400 hover:text-white border border-white/[0.04]'
                }`}>{a}</button>
            ))}
          </div>
        </div>

        <div>
          <label className="panel-label">Shadow</label>
          <div className="flex gap-1.5 mb-2">
            <button onClick={() => update({ shadow: 'rgba(0,0,0,0.9) 4px 4px 15px' })} className="btn-secondary text-xs py-1 px-3 flex-1">+ Shadow</button>
            <button onClick={() => update({ shadow: null })} className="btn-ghost text-xs">Remove</button>
          </div>
          <label className="panel-label mt-2">Glow Colors</label>
          <div className="flex gap-2">
            {['#ffff00','#ff6b35','#00ff88','#7c3aed','#ffffff','#0ea5e9'].map(c => (
              <button key={c} onClick={() => update({ shadow: `${c} 0px 0px 25px` })}
                className="w-7 h-7 rounded-full border-2 border-white/10 hover:scale-110 hover:border-white/30 transition-all duration-200"
                style={{ backgroundColor: c, boxShadow: `0 0 8px ${c}` }} />
            ))}
          </div>
        </div>
      </>}

      {/* Layers */}
      <div>
        <label className="panel-label">Layer Order</label>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            ['Forward',    () => canvasRef.current?.bringForward()],
            ['Backward',   () => canvasRef.current?.sendBackward()],
            ['To Front',   () => canvasRef.current?.bringToFront()],
            ['To Back',    () => canvasRef.current?.sendToBack()],
          ].map(([l, fn]) => (
            <button key={l} onClick={fn} className="btn-secondary text-xs py-1.5">{l}</button>
          ))}
        </div>
      </div>

      <button onClick={() => canvasRef.current?.removeSelected()} className="btn-danger w-full">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </svg>
        Delete
      </button>
    </div>
  )
}

function ProviderBadge({ provider }) {
  if (!provider) return null
  const map = { claude: 'provider-claude', gemini: 'provider-gemini', openai: 'provider-openai' }
  const labels = { claude: 'Claude', gemini: 'Gemini', openai: 'GPT-4o' }
  return <span className={map[provider] || 'provider-claude'}>{labels[provider] || provider}</span>
}

function toHex(v) {
  if (!v || typeof v !== 'string') return null
  return v.startsWith('#') ? v : null
}
