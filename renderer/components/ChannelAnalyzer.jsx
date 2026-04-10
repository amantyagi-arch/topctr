import React, { useState, useCallback } from 'react'

export default function ChannelAnalyzer({ canvasRef, apiKeys, applyIdeaToCanvas, notify }) {
  const [channelInput, setChannelInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleAnalyze = useCallback(async () => {
    if (!channelInput.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await window.api.analyzeChannel({ channelName: channelInput.trim(), apiKey: apiKeys?.claude || '' })
      if (res?.error) throw new Error(res.error)
      setResult(res)
    } catch (e) {
      setError(e.message || 'Analysis failed')
    } finally {
      setLoading(false)
    }
  }, [channelInput, apiKeys])

  const replicateStyle = useCallback((concept) => {
    if (!canvasRef?.current || !applyIdeaToCanvas) return
    const idea = {
      hook: concept.hook || 'YOUR TEXT',
      subtext: '',
      colors: concept.colors || ['#1a1a2e', '#ffffff', '#ff0000'],
      backgroundColor: concept.colors?.[0] || '#1a1a2e',
      textColor: concept.colors?.[2] || '#ffffff',
      accentColor: concept.colors?.[1] || '#ff0000',
      layout: concept.layout || 'center',
      style: 'bold',
      elements: ['arrow'],
      mood: 'exciting',
      fontWeight: '900',
      hasGlow: false,
    }
    applyIdeaToCanvas(idea)
    notify?.('Style replicated to canvas')
  }, [canvasRef, applyIdeaToCanvas, notify])

  const replicateFullStyle = useCallback(() => {
    if (!result || !result.sampleConcepts?.length) return
    replicateStyle(result.sampleConcepts[0])
  }, [result, replicateStyle])

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-5 border-b border-white/[0.04]">
        <h2 className="text-base font-bold text-white mb-1">Channel Analyzer</h2>
        <p className="text-xs text-zinc-500">Analyze any YouTube channel's thumbnail style with Claude AI</p>
      </div>

      {/* Input */}
      <div className="p-4 border-b border-white/[0.04]">
        <div className="flex gap-2">
          <input
            type="text"
            value={channelInput}
            onChange={e => setChannelInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAnalyze()}
            placeholder="Channel name or URL..."
            className="input-field flex-1"
          />
          <button
            onClick={handleAnalyze}
            disabled={loading || !channelInput.trim()}
            className="btn-ai px-4 shrink-0"
          >
            {loading ? <span className="spinner" /> : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
        <div className="flex gap-2 mt-2 flex-wrap">
          {['MrBeast', 'Veritasium', 'MKBHD', 'Linus Tech Tips', 'Ali Abdaal'].map(ch => (
            <button
              key={ch}
              onClick={() => setChannelInput(ch)}
              className="text-[10px] text-zinc-600 hover:text-zinc-300 bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] px-2 py-1 rounded-lg transition-all duration-200"
            >
              {ch}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto scroll-area">
        {loading && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <span className="spinner w-6 h-6" />
            <p className="text-xs text-zinc-500">Analyzing channel style...</p>
          </div>
        )}

        {error && (
          <div className="p-4">
            <div className="card-sm border-red-500/20 bg-red-500/[0.05]">
              <p className="text-xs text-red-400">{error}</p>
            </div>
          </div>
        )}

        {result && !loading && (
          <div className="p-4 space-y-4">
            {/* Channel Header */}
            <div className="card">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center shrink-0">
                  <span className="text-white text-sm font-black">{(result.channelName || '?')[0].toUpperCase()}</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{result.channelName}</h3>
                  <p className="text-[10px] text-zinc-500">Thumbnail Style Analysis</p>
                </div>
              </div>
              <button
                onClick={replicateFullStyle}
                className="btn-ai w-full text-xs py-2"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                Replicate Style
              </button>
            </div>

            {/* Color Palette */}
            <div className="card">
              <h3 className="text-xs font-bold text-white mb-3 flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-pink-400">
                  <circle cx="13.5" cy="6.5" r="2.5" />
                  <circle cx="17.5" cy="10.5" r="2.5" />
                  <circle cx="8.5" cy="7.5" r="2.5" />
                  <circle cx="6.5" cy="12.5" r="2.5" />
                  <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12a10 10 0 0 0 5.012 8.662" />
                </svg>
                Color Palette
              </h3>
              <div className="flex gap-2 mb-2">
                {result.colorPalette?.map((color, i) => (
                  <div key={i} className="flex flex-col items-center gap-1.5">
                    <div
                      className="w-10 h-10 rounded-xl border border-white/10 cursor-pointer hover:scale-110 transition-transform duration-200"
                      style={{ backgroundColor: color }}
                      onClick={() => canvasRef?.current?.updateActiveObject({ fill: color })}
                      title={`Click to apply: ${color}`}
                    />
                    <span className="text-[9px] text-zinc-600 font-mono">{color}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Font Style */}
            <div className="card">
              <h3 className="text-xs font-bold text-white mb-2 flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-violet-400">
                  <polyline points="4 7 4 4 20 4 20 7" />
                  <line x1="9" y1="20" x2="15" y2="20" />
                  <line x1="12" y1="4" x2="12" y2="20" />
                </svg>
                Font Style
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">{result.fontStyle}</p>
            </div>

            {/* Layout Pattern */}
            <div className="card">
              <h3 className="text-xs font-bold text-white mb-2 flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-blue-400">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <line x1="3" y1="9" x2="21" y2="9" />
                  <line x1="9" y1="21" x2="9" y2="9" />
                </svg>
                Layout Pattern
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">{result.layoutPattern}</p>
            </div>

            {/* Recurring Elements */}
            <div className="card">
              <h3 className="text-xs font-bold text-white mb-3 flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-amber-400">
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
                Recurring Elements
              </h3>
              <div className="space-y-2">
                {result.recurringElements?.map((el, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <div className="w-1 h-1 rounded-full bg-violet-500 mt-1.5 shrink-0" />
                    <p className="text-xs text-zinc-400">{el}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Sample Concepts */}
            <div>
              <h3 className="text-xs font-bold text-white mb-3 flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-emerald-400">
                  <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
                  <line x1="7" y1="2" x2="7" y2="22" />
                  <line x1="17" y1="2" x2="17" y2="22" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <line x1="2" y1="7" x2="7" y2="7" />
                  <line x1="2" y1="17" x2="7" y2="17" />
                  <line x1="17" y1="7" x2="22" y2="7" />
                  <line x1="17" y1="17" x2="22" y2="17" />
                </svg>
                Style Concepts
              </h3>
              <div className="space-y-3">
                {result.sampleConcepts?.map((concept, i) => (
                  <div key={i} className="card-hover group">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-black text-white">{concept.hook}</p>
                      <span className="text-[10px] text-zinc-600 bg-white/[0.03] px-2 py-0.5 rounded-full">
                        {concept.layout}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mb-3">
                      {concept.colors?.map((c, ci) => (
                        <div
                          key={ci}
                          className="w-5 h-5 rounded-md border border-white/10 shrink-0"
                          style={{ backgroundColor: c }}
                          title={c}
                        />
                      ))}
                    </div>
                    <button
                      onClick={() => replicateStyle(concept)}
                      className="w-full btn-secondary text-xs py-1.5 opacity-0 group-hover:opacity-100 transition-all duration-200"
                    >
                      Apply This Concept
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {!result && !loading && !error && (
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-4">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-zinc-600">
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </div>
            <p className="text-sm text-zinc-500 mb-1">Enter a channel name</p>
            <p className="text-xs text-zinc-600">Claude will analyze their thumbnail style and patterns</p>
          </div>
        )}
      </div>
    </div>
  )
}
