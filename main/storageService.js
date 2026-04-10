const fs = require('fs')
const path = require('path')
const { app } = require('electron')

function getProjectsDir() {
  const dir = path.join(app.getPath('userData'), 'thumbnail-ai-projects')
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  return dir
}

function sanitizeName(name) {
  return name.replace(/[^a-zA-Z0-9-_\s]/g, '').replace(/\s+/g, '_').slice(0, 100)
}

function saveProject(name, data) {
  try {
    const dir = getProjectsDir()
    const safe = sanitizeName(name)
    if (!safe) return { success: false, error: 'Invalid project name' }
    const filepath = path.join(dir, `${safe}.json`)
    const payload = { name, savedAt: new Date().toISOString(), canvas: data }
    fs.writeFileSync(filepath, JSON.stringify(payload, null, 2), 'utf-8')
    return { success: true, path: filepath, name: safe }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

function loadProject(name) {
  try {
    const dir = getProjectsDir()
    const safe = sanitizeName(name)
    const filepath = path.join(dir, `${safe}.json`)
    if (!fs.existsSync(filepath)) return { success: false, error: 'Project not found' }
    const payload = JSON.parse(fs.readFileSync(filepath, 'utf-8'))
    return { success: true, data: payload }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

function listProjects() {
  try {
    const dir = getProjectsDir()
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'))
    const projects = files.map(f => {
      try {
        const content = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8'))
        return {
          id: f.replace('.json', ''),
          name: content.name || f.replace('.json', ''),
          savedAt: content.savedAt || null,
        }
      } catch {
        return { id: f.replace('.json', ''), name: f.replace('.json', ''), savedAt: null }
      }
    })
    return { success: true, projects }
  } catch (error) {
    return { success: false, error: error.message, projects: [] }
  }
}

function deleteProject(name) {
  try {
    const dir = getProjectsDir()
    const safe = sanitizeName(name)
    const filepath = path.join(dir, `${safe}.json`)
    if (!fs.existsSync(filepath)) return { success: false, error: 'Project not found' }
    fs.unlinkSync(filepath)
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

module.exports = { saveProject, loadProject, listProjects, deleteProject }
