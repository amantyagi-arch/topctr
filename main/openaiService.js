const OpenAI = require('openai')

// System prompt inspired by Thumbnail Maker 4.0 GPT behavior
const SYSTEM_PROMPT = `You are Thumbnail Maker 4.0, an elite YouTube thumbnail design AI. You specialize in creating thumbnails that achieve 10-15% click-through rates. You understand the psychology of curiosity gaps, bold typography, face expressions, and color contrast.

Your thumbnails follow YouTube's top creators' styles: MrBeast (bright orange, bold text, shocked faces), Veritasium (clean educational), Linus Tech Tips (product-focused, clean), and trending viral formats.

Always respond with ONLY valid raw JSON. Never add markdown, never wrap in code blocks, never explain — just output pure JSON.`

const buildPrompt = (prompt) => `Design a viral YouTube thumbnail for: "${prompt}"

Output ONLY this JSON (no other text):
{
  "title": "descriptive title for this thumbnail",
  "hook": "HOOK TEXT (2-4 words MAX, ALL CAPS, must trigger curiosity)",
  "subtext": "secondary line (optional, 3-6 words, complements hook)",
  "colors": ["#primary", "#secondary", "#accent"],
  "backgroundColor": "#hexcode",
  "textColor": "#hexcode",
  "accentColor": "#hexcode",
  "layout": "left",
  "style": "bold",
  "elements": ["arrow", "circle"],
  "mood": "exciting",
  "fontWeight": "900",
  "hasGlow": true
}

Design rules from Thumbnail Maker 4.0:
- Hook must create FOMO or extreme curiosity
- Use high-contrast colors (dark bg + bright text, or vice versa)
- layout = "left" | "right" | "center"
- style = "bold" | "minimal" | "dark" | "colorful"
- mood = "exciting" | "mysterious" | "educational" | "dramatic"
- elements can include: "arrow", "circle", "badge", "lightning", "star"
- Always use exactly 3 hex colors
- Make it look like it belongs in YouTube's trending section`

async function generateWithOpenAI(prompt, apiKey) {
  if (!apiKey) throw new Error('OpenAI API key is required')

  const client = new OpenAI({ apiKey })

  const completion = await client.chat.completions.create({
    model: 'gpt-4o',
    max_tokens: 1024,
    temperature: 0.9,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: buildPrompt(prompt) },
    ],
  })

  const raw = completion.choices[0]?.message?.content?.trim() || ''

  const jsonMatch = raw.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('GPT-4 returned invalid response: ' + raw.slice(0, 200))

  const parsed = JSON.parse(jsonMatch[0])
  return normalizeResponse(parsed, prompt)
}

function normalizeResponse(parsed, prompt) {
  return {
    title: parsed.title || prompt,
    hook: (parsed.hook || 'MUST SEE').toUpperCase(),
    subtext: parsed.subtext || '',
    colors: Array.isArray(parsed.colors) && parsed.colors.length >= 2
      ? parsed.colors : ['#ff6b35', '#0f0f0f', '#ffffff'],
    backgroundColor: parsed.backgroundColor || '#0f0f0f',
    textColor: parsed.textColor || '#ffffff',
    accentColor: parsed.accentColor || '#ff6b35',
    layout: ['left', 'right', 'center'].includes(parsed.layout) ? parsed.layout : 'center',
    style: ['bold', 'minimal', 'dark', 'colorful'].includes(parsed.style) ? parsed.style : 'bold',
    elements: Array.isArray(parsed.elements) ? parsed.elements : [],
    mood: parsed.mood || 'exciting',
    fontWeight: parsed.fontWeight || '900',
    hasGlow: Boolean(parsed.hasGlow),
    provider: 'openai',
  }
}

module.exports = { generateWithOpenAI }
