import React, { useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from 'react'
import { fabric } from 'fabric'

const CANVAS_WIDTH = 1280
const CANVAS_HEIGHT = 720
const GRID_SIZE = 10

const CanvasEditor = forwardRef(function CanvasEditor({ onObjectSelected, onSelectionCleared }, ref) {
  const canvasElRef = useRef(null)
  const fabricRef = useRef(null)
  const containerRef = useRef(null)
  const scaleRef = useRef(1)
  const wrapperRef = useRef(null)

  // ── Init ────────────────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = new fabric.Canvas(canvasElRef.current, {
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      backgroundColor: '#1a1a2e',
      selection: true,
      preserveObjectStacking: true,
      stopContextMenu: true,
      fireRightClick: true,
    })
    fabricRef.current = canvas

    canvas.on('selection:created', e => onObjectSelected?.(e.selected?.[0] ?? null))
    canvas.on('selection:updated', e => onObjectSelected?.(e.selected?.[0] ?? null))
    canvas.on('selection:cleared', () => onSelectionCleared?.())

    // Snap to grid while moving
    canvas.on('object:moving', e => {
      const obj = e.target
      obj.set({
        left: Math.round(obj.left / GRID_SIZE) * GRID_SIZE,
        top: Math.round(obj.top / GRID_SIZE) * GRID_SIZE,
      })
    })

    // Delete key removes selected object
    const handleKeyDown = (e) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && document.activeElement === document.body) {
        const active = canvas.getActiveObjects()
        if (active.length) {
          canvas.remove(...active)
          canvas.discardActiveObject()
          canvas.renderAll()
        }
      }
      // Ctrl+D duplicate
      if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault()
        const active = canvas.getActiveObject()
        if (active) {
          active.clone(cloned => {
            cloned.set({ left: active.left + 20, top: active.top + 20 })
            canvas.add(cloned)
            canvas.setActiveObject(cloned)
            canvas.renderAll()
          })
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)

    // ResizeObserver for responsive scaling
    const ro = new ResizeObserver(() => updateScale())
    if (containerRef.current) ro.observe(containerRef.current)
    updateScale()

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      ro.disconnect()
      canvas.dispose()
    }
  }, [])

  const updateScale = useCallback(() => {
    if (!containerRef.current || !fabricRef.current) return
    const { clientWidth, clientHeight } = containerRef.current
    const availW = clientWidth - 48
    const availH = clientHeight - 48
    const scaleX = availW / CANVAS_WIDTH
    const scaleY = availH / CANVAS_HEIGHT
    const scale = Math.min(scaleX, scaleY, 1)
    scaleRef.current = scale

    if (wrapperRef.current) {
      wrapperRef.current.style.width = `${CANVAS_WIDTH * scale}px`
      wrapperRef.current.style.height = `${CANVAS_HEIGHT * scale}px`
    }
    const inner = fabricRef.current.wrapperEl
    if (inner) {
      inner.style.transform = `scale(${scale})`
      inner.style.transformOrigin = '0 0'
      inner.style.position = 'absolute'
      inner.style.top = '0'
      inner.style.left = '0'
    }
    // Recalculate pointer offsets after transform
    requestAnimationFrame(() => fabricRef.current?.calcOffset())
  }, [])

  // ── Exposed API ─────────────────────────────────────────────────────────────
  useImperativeHandle(ref, () => ({

    addText: (options = {}) => {
      const shadow = options.shadow
        ? new fabric.Shadow(parseShadow(options.shadow))
        : null
      const text = new fabric.IText(options.text || 'Click to edit', {
        left: options.left ?? CANVAS_WIDTH / 2,
        top: options.top ?? CANVAS_HEIGHT / 2,
        fontFamily: options.fontFamily || 'Impact, Arial Black, sans-serif',
        fontSize: options.fontSize || 72,
        fill: options.fill || '#ffffff',
        stroke: options.stroke || null,
        strokeWidth: options.strokeWidth || 0,
        shadow,
        originX: 'center',
        originY: 'center',
        fontWeight: options.fontWeight || 'bold',
        textAlign: options.textAlign || 'center',
        editable: true,
      })
      fabricRef.current.add(text)
      fabricRef.current.setActiveObject(text)
      fabricRef.current.renderAll()
      return text
    },

    addRect: (options = {}) => {
      const rect = new fabric.Rect({
        left: options.left ?? 300,
        top: options.top ?? 200,
        width: options.width || 300,
        height: options.height || 150,
        fill: options.fill || 'rgba(139,92,246,0.7)',
        stroke: options.stroke || null,
        strokeWidth: options.strokeWidth || 0,
        rx: options.rx || 8,
        ry: options.ry || 8,
      })
      fabricRef.current.add(rect)
      fabricRef.current.setActiveObject(rect)
      fabricRef.current.renderAll()
      return rect
    },

    addCircle: (options = {}) => {
      const circle = new fabric.Circle({
        left: options.left ?? 400,
        top: options.top ?? 200,
        radius: options.radius || 100,
        fill: options.fill || 'rgba(255,107,53,0.5)',
        stroke: options.stroke || '#ff6b35',
        strokeWidth: options.strokeWidth ?? 4,
        originX: 'center',
        originY: 'center',
      })
      fabricRef.current.add(circle)
      fabricRef.current.setActiveObject(circle)
      fabricRef.current.renderAll()
      return circle
    },

    addArrow: (options = {}) => {
      const fill = options.fill || '#ff0000'
      const arrow = new fabric.Path(
        'M 0 20 L 80 20 L 80 0 L 120 35 L 80 70 L 80 50 L 0 50 Z',
        {
          left: options.left ?? 500,
          top: options.top ?? 300,
          fill,
          scaleX: options.scaleX || 1.2,
          scaleY: options.scaleY || 1.2,
          originX: 'center',
          originY: 'center',
          shadow: new fabric.Shadow({ color: 'rgba(0,0,0,0.5)', blur: 8, offsetX: 2, offsetY: 2 }),
        }
      )
      fabricRef.current.add(arrow)
      fabricRef.current.setActiveObject(arrow)
      fabricRef.current.renderAll()
      return arrow
    },

    addLightning: (options = {}) => {
      const fill = options.fill || '#ffff00'
      const bolt = new fabric.Path(
        'M 30 0 L 10 45 L 25 45 L 5 90 L 50 35 L 32 35 Z',
        {
          left: options.left ?? 100,
          top: options.top ?? 100,
          fill,
          scaleX: 1.5,
          scaleY: 1.5,
          originX: 'center',
          originY: 'center',
          shadow: new fabric.Shadow({ color: fill, blur: 20, offsetX: 0, offsetY: 0 }),
        }
      )
      fabricRef.current.add(bolt)
      fabricRef.current.setActiveObject(bolt)
      fabricRef.current.renderAll()
      return bolt
    },

    addBadge: (options = {}) => {
      const group = []
      const bg = new fabric.Rect({
        width: 160,
        height: 50,
        fill: options.fill || '#ff6b35',
        rx: 25,
        ry: 25,
        originX: 'center',
        originY: 'center',
        shadow: new fabric.Shadow({ color: 'rgba(0,0,0,0.6)', blur: 10, offsetX: 3, offsetY: 3 }),
      })
      const label = new fabric.Text(options.text || '🔥 HOT', {
        fontSize: 20,
        fill: '#ffffff',
        fontWeight: '900',
        fontFamily: 'Impact, Arial Black, sans-serif',
        originX: 'center',
        originY: 'center',
      })
      const g = new fabric.Group([bg, label], {
        left: options.left ?? 100,
        top: options.top ?? 60,
        originX: 'center',
        originY: 'center',
      })
      fabricRef.current.add(g)
      fabricRef.current.setActiveObject(g)
      fabricRef.current.renderAll()
      return g
    },

    addGradientOverlay: (color1, color2, layout = 'center') => {
      const gradientLeft = layout === 'right' ? 0 : 0
      const gradientRight = layout === 'left' ? 0.6 : 1

      const overlay = new fabric.Rect({
        left: 0,
        top: 0,
        width: CANVAS_WIDTH,
        height: CANVAS_HEIGHT,
        fill: new fabric.Gradient({
          type: 'linear',
          gradientUnits: 'pixels',
          coords: { x1: 0, y1: 0, x2: CANVAS_WIDTH, y2: 0 },
          colorStops: [
            { offset: 0, color: layout === 'right' ? `${color2}00` : `${color1}cc` },
            { offset: 0.5, color: `${color1}55` },
            { offset: 1, color: layout === 'left' ? `${color2}00` : `${color1}cc` },
          ],
        }),
        selectable: false,
        evented: false,
        name: '__overlay__',
      })
      fabricRef.current.add(overlay)
      fabricRef.current.sendToBack(overlay)
      fabricRef.current.renderAll()
    },

    addImage: (dataUrl, options = {}) => {
      return new Promise((resolve, reject) => {
        fabric.Image.fromURL(
          dataUrl,
          (img) => {
            if (!img) { reject(new Error('Failed to load image')); return }
            const maxW = options.maxWidth || 600
            const maxH = options.maxHeight || 500
            const scale = Math.min(maxW / img.width, maxH / img.height, 1)
            img.set({
              left: options.left ?? CANVAS_WIDTH / 2,
              top: options.top ?? CANVAS_HEIGHT / 2,
              scaleX: scale,
              scaleY: scale,
              originX: 'center',
              originY: 'center',
            })
            fabricRef.current.add(img)
            fabricRef.current.setActiveObject(img)
            fabricRef.current.renderAll()
            resolve(img)
          },
          { crossOrigin: 'anonymous' }
        )
      })
    },

    setBackground: (color) => {
      return new Promise(resolve => {
        fabricRef.current.setBackgroundColor(color, () => {
          fabricRef.current.renderAll()
          resolve()
        })
      })
    },

    setBackgroundImage: (dataUrl) => {
      return new Promise((resolve, reject) => {
        fabric.Image.fromURL(
          dataUrl,
          (img) => {
            if (!img) { reject(new Error('Failed to load background')); return }
            fabricRef.current.setBackgroundImage(
              img,
              () => { fabricRef.current.renderAll(); resolve() },
              {
                scaleX: CANVAS_WIDTH / img.width,
                scaleY: CANVAS_HEIGHT / img.height,
                originX: 'left',
                originY: 'top',
              }
            )
          },
          { crossOrigin: 'anonymous' }
        )
      })
    },

    removeSelected: () => {
      const active = fabricRef.current.getActiveObjects()
      fabricRef.current.remove(...active)
      fabricRef.current.discardActiveObject()
      fabricRef.current.renderAll()
    },

    bringForward: () => {
      const obj = fabricRef.current.getActiveObject()
      if (obj) { fabricRef.current.bringForward(obj); fabricRef.current.renderAll() }
    },

    sendBackward: () => {
      const obj = fabricRef.current.getActiveObject()
      if (obj) { fabricRef.current.sendBackward(obj); fabricRef.current.renderAll() }
    },

    bringToFront: () => {
      const obj = fabricRef.current.getActiveObject()
      if (obj) { fabricRef.current.bringToFront(obj); fabricRef.current.renderAll() }
    },

    sendToBack: () => {
      const obj = fabricRef.current.getActiveObject()
      if (obj) { fabricRef.current.sendToBack(obj); fabricRef.current.renderAll() }
    },

    updateActiveObject: (props) => {
      const obj = fabricRef.current.getActiveObject()
      if (!obj) return
      if (props.shadow !== undefined) {
        props.shadow = props.shadow ? new fabric.Shadow(parseShadow(props.shadow)) : null
      }
      obj.set(props)
      fabricRef.current.renderAll()
    },

    getActiveObject: () => fabricRef.current?.getActiveObject() ?? null,

    getCanvasJSON: () => fabricRef.current?.toJSON(['id', 'name']) ?? null,

    loadFromJSON: (json) => {
      fabricRef.current.loadFromJSON(json, () => {
        fabricRef.current.renderAll()
      })
    },

    toDataURL: () => fabricRef.current?.toDataURL({ format: 'png', multiplier: 1, quality: 1 }) ?? '',

    clearCanvas: () => {
      fabricRef.current.clear()
      fabricRef.current.setBackgroundColor('#1a1a2e', () => fabricRef.current.renderAll())
    },

    getScale: () => scaleRef.current,
  }))

  return (
    <div
      ref={containerRef}
      className="flex-1 flex items-center justify-center bg-zinc-950 overflow-hidden"
      style={{ minHeight: 0 }}
    >
      {/* Grid background */}
      <div className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: 'linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
      <div
        ref={wrapperRef}
        className="relative shadow-2xl rounded-sm overflow-hidden"
        style={{ boxShadow: '0 0 60px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.05)' }}
      >
        <canvas ref={canvasElRef} />
      </div>
    </div>
  )
})

// ── Helpers ────────────────────────────────────────────────────────────────────
function parseShadow(shadow) {
  if (typeof shadow !== 'string') return shadow
  // Format: "rgba(0,0,0,0.8) 3px 3px 10px" or "color Xpx Ypx Blur"
  const parts = shadow.trim().split(/\s+(?=[-\d])/)
  const color = parts[0] || 'rgba(0,0,0,0.5)'
  const nums = parts.slice(1).map(p => parseFloat(p) || 0)
  return { color, offsetX: nums[0] || 0, offsetY: nums[1] || 0, blur: nums[2] || 0 }
}

export default CanvasEditor
