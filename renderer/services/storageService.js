/**
 * Renderer-side storage service — delegates to main process via IPC.
 */

export async function saveProject(name, canvasData) {
  if (!window.api) throw new Error('Electron API not available')
  return window.api.saveProject({ name, data: canvasData })
}

export async function loadProject(name) {
  if (!window.api) throw new Error('Electron API not available')
  return window.api.loadProject({ name })
}

export async function listProjects() {
  if (!window.api) return { success: true, projects: [] }
  return window.api.listProjects()
}

export async function deleteProject(name) {
  if (!window.api) throw new Error('Electron API not available')
  return window.api.deleteProject({ name })
}
