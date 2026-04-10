/**
 * Template Engine — defines preset thumbnail styles.
 * Each template returns a config that App.jsx + CanvasEditor can apply.
 */

const CANVAS_W = 1280
const CANVAS_H = 720

export const TEMPLATES = {
  mrbeast: {
    name: 'MrBeast Style',
    description: 'Bold orange, huge impact text',
    backgroundColor: '#ff6b35',
    objects: [
      {
        type: 'rect',
        left: 0, top: 0, width: CANVAS_W, height: CANVAS_H,
        fill: '#ff6b35',
      },
      {
        type: 'rect',
        left: CANVAS_W * 0.6, top: 0, width: CANVAS_W * 0.4, height: CANVAS_H,
        fill: 'rgba(0,0,0,0.4)',
      },
      {
        type: 'text',
        text: 'INSANE\nCHALLENGE',
        left: 320,
        top: CANVAS_H / 2,
        fontSize: 110,
        fill: '#ffffff',
        stroke: '#000000',
        strokeWidth: 5,
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontWeight: '900',
        textAlign: 'center',
        shadow: 'rgba(0,0,0,0.9) 5px 5px 20px',
      },
      {
        type: 'rect',
        left: 180,
        top: CANVAS_H - 130,
        width: 280,
        height: 60,
        fill: '#ffff00',
        rx: 8, ry: 8,
      },
      {
        type: 'text',
        text: '24 HOURS',
        left: 320,
        top: CANVAS_H - 100,
        fontSize: 38,
        fill: '#000000',
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontWeight: '900',
        textAlign: 'center',
        shadow: null,
      },
      { type: 'arrow', left: 620, top: CANVAS_H / 2, fill: '#ffff00' },
    ],
  },

  documentary: {
    name: 'Dark Documentary',
    description: 'Cinematic dark style',
    backgroundColor: '#0a0a0a',
    objects: [
      {
        type: 'rect',
        left: 0, top: 0, width: CANVAS_W, height: CANVAS_H,
        fill: '#0a0a0a',
      },
      {
        type: 'rect',
        left: 0, top: CANVAS_H - 200, width: CANVAS_W, height: 200,
        fill: 'rgba(0,0,0,0.85)',
      },
      {
        type: 'text',
        text: 'THE UNTOLD STORY',
        left: CANVAS_W / 2,
        top: CANVAS_H - 130,
        fontSize: 72,
        fill: '#e2e8f0',
        stroke: '#000000',
        strokeWidth: 2,
        fontFamily: 'Georgia, serif',
        fontWeight: 'bold',
        textAlign: 'center',
        shadow: 'rgba(0,0,0,1) 3px 3px 12px',
      },
      {
        type: 'text',
        text: 'CLASSIFIED',
        left: CANVAS_W / 2,
        top: 80,
        fontSize: 32,
        fill: '#ef4444',
        fontFamily: 'Courier New, monospace',
        fontWeight: '900',
        textAlign: 'center',
        shadow: '#ef4444 0px 0px 20px',
      },
      {
        type: 'rect',
        left: 0, top: 0, width: CANVAS_W, height: 6,
        fill: '#ef4444',
      },
      {
        type: 'rect',
        left: 0, top: CANVAS_H - 6, width: CANVAS_W, height: 6,
        fill: '#ef4444',
      },
    ],
  },

  tech: {
    name: 'Tech Minimal',
    description: 'Clean blue, modern feel',
    backgroundColor: '#0d1117',
    objects: [
      {
        type: 'rect',
        left: 0, top: 0, width: CANVAS_W, height: CANVAS_H,
        fill: '#0d1117',
      },
      {
        type: 'rect',
        left: 0, top: 0, width: 6, height: CANVAS_H,
        fill: '#0ea5e9',
      },
      {
        type: 'text',
        text: 'THE FUTURE\nIS NOW',
        left: CANVAS_W / 2,
        top: CANVAS_H / 2 - 40,
        fontSize: 96,
        fill: '#ffffff',
        fontFamily: 'Inter, Arial, sans-serif',
        fontWeight: '900',
        textAlign: 'center',
        shadow: '#0ea5e9 0px 0px 40px',
      },
      {
        type: 'text',
        text: '// How AI is changing everything',
        left: CANVAS_W / 2,
        top: CANVAS_H - 100,
        fontSize: 28,
        fill: '#0ea5e9',
        fontFamily: 'Courier New, monospace',
        fontWeight: 'normal',
        textAlign: 'center',
        shadow: null,
      },
      {
        type: 'circle',
        left: 100,
        top: 100,
        radius: 40,
        fill: 'rgba(14,165,233,0.1)',
        stroke: '#0ea5e9',
        strokeWidth: 2,
      },
      {
        type: 'circle',
        left: 1180,
        top: 620,
        radius: 60,
        fill: 'rgba(14,165,233,0.05)',
        stroke: '#0ea5e9',
        strokeWidth: 1,
      },
    ],
  },

  reaction: {
    name: 'Reaction Face',
    description: 'Bold text, reaction-style',
    backgroundColor: '#7c3aed',
    objects: [
      {
        type: 'rect',
        left: 0, top: 0, width: CANVAS_W, height: CANVAS_H,
        fill: '#7c3aed',
      },
      {
        type: 'rect',
        left: CANVAS_W * 0.55, top: 0, width: CANVAS_W * 0.45, height: CANVAS_H,
        fill: 'rgba(0,0,0,0.3)',
      },
      {
        type: 'text',
        text: 'I CAN\'T\nBELIEVE\nTHIS!',
        left: 280,
        top: CANVAS_H / 2,
        fontSize: 90,
        fill: '#ffffff',
        stroke: '#000000',
        strokeWidth: 4,
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontWeight: '900',
        textAlign: 'center',
        shadow: 'rgba(0,0,0,0.9) 4px 4px 15px',
      },
      { type: 'arrow', left: 720, top: 300, fill: '#ffff00' },
    ],
  },

  neon: {
    name: 'Neon Glow',
    description: 'Dark background, neon effects',
    backgroundColor: '#050010',
    objects: [
      {
        type: 'rect',
        left: 0, top: 0, width: CANVAS_W, height: CANVAS_H,
        fill: '#050010',
      },
      {
        type: 'text',
        text: 'BEYOND\nLIMITS',
        left: CANVAS_W / 2,
        top: CANVAS_H / 2,
        fontSize: 120,
        fill: '#a855f7',
        stroke: '#ec4899',
        strokeWidth: 2,
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontWeight: '900',
        textAlign: 'center',
        shadow: '#a855f7 0px 0px 50px',
      },
      {
        type: 'circle',
        left: CANVAS_W / 2,
        top: CANVAS_H / 2,
        radius: 280,
        fill: 'rgba(168,85,247,0.04)',
        stroke: '#a855f7',
        strokeWidth: 1,
      },
      { type: 'lightning', left: 80, top: 80, fill: '#ec4899' },
      { type: 'lightning', left: 1200, top: 580, fill: '#a855f7' },
    ],
  },

  sports: {
    name: 'Sports Action',
    description: 'High energy, dynamic layout',
    backgroundColor: '#064e3b',
    objects: [
      {
        type: 'rect',
        left: 0, top: 0, width: CANVAS_W, height: CANVAS_H,
        fill: '#064e3b',
      },
      {
        type: 'rect',
        left: 0, top: CANVAS_H * 0.6, width: CANVAS_W, height: CANVAS_H * 0.4,
        fill: 'rgba(0,0,0,0.6)',
      },
      {
        type: 'text',
        text: 'UNBEATABLE',
        left: CANVAS_W / 2,
        top: CANVAS_H / 2 - 60,
        fontSize: 110,
        fill: '#ffffff',
        stroke: '#000000',
        strokeWidth: 4,
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontWeight: '900',
        textAlign: 'center',
        shadow: 'rgba(0,200,100,0.7) 0px 0px 30px',
      },
      {
        type: 'text',
        text: 'THE WINNING FORMULA',
        left: CANVAS_W / 2,
        top: CANVAS_H - 100,
        fontSize: 36,
        fill: '#34d399',
        fontFamily: 'Oswald, Impact, sans-serif',
        fontWeight: '700',
        textAlign: 'center',
        shadow: null,
      },
      { type: 'lightning', left: 100, top: 80, fill: '#fbbf24' },
      { type: 'lightning', left: 1180, top: 80, fill: '#fbbf24' },
    ],
  },
}

export function getTemplates() {
  return Object.entries(TEMPLATES).map(([id, t]) => ({
    id,
    name: t.name,
    description: t.description,
  }))
}

export function applyTemplate(id) {
  return TEMPLATES[id] || TEMPLATES.mrbeast
}
