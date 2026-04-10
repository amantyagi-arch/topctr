const path = require('path')

async function exportThumbnail(dataUrl, outputDir, filename) {
  try {
    let sharp
    try {
      sharp = require('sharp')
    } catch {
      // If sharp is not available, fall back to raw buffer write
      return fallbackExport(dataUrl, outputDir, filename)
    }

    const base64Data = dataUrl.replace(/^data:image\/\w+;base64,/, '')
    const buffer = Buffer.from(base64Data, 'base64')
    const outputPath = path.join(outputDir, filename)

    await sharp(buffer)
      .resize(1280, 720, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 1 },
      })
      .png({ quality: 100, compressionLevel: 6 })
      .toFile(outputPath)

    return { success: true, path: outputPath }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

function fallbackExport(dataUrl, outputDir, filename) {
  try {
    const fs = require('fs')
    const base64Data = dataUrl.replace(/^data:image\/\w+;base64,/, '')
    const buffer = Buffer.from(base64Data, 'base64')
    const outputPath = path.join(outputDir, filename)
    fs.writeFileSync(outputPath, buffer)
    return { success: true, path: outputPath }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

module.exports = { exportThumbnail }
