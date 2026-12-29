import fs from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(await fs.readFile(path.join(root, 'public/data/figma-icons.json'), 'utf8'))
const token = process.env.FIGMA_TOKEN
if (!token) { console.error('Missing FIGMA_TOKEN. Set a Figma personal access token before syncing source SVGs.'); process.exit(1) }
const outDir = path.join(root, 'public/icons')
await fs.mkdir(outDir, { recursive: true })
let completed = 0
for (let offset = 0; offset < manifest.icons.length; offset += 40) {
  const batch = manifest.icons.slice(offset, offset + 40)
  const ids = batch.map(icon => icon.nodeId).join(',')
  const endpoint = `https://api.figma.com/v1/images/${manifest.fileKey}?ids=${encodeURIComponent(ids)}&format=svg&svg_include_id=true&use_absolute_bounds=true`
  const response = await fetch(endpoint, { headers: { 'X-Figma-Token': token } })
  if (!response.ok) throw new Error(`Figma export API failed (${response.status}): ${await response.text()}`)
  const payload = await response.json()
  for (const icon of batch) {
    const url = payload.images?.[icon.nodeId]
    if (!url) throw new Error(`Figma returned no SVG URL for ${icon.nodeId} (${icon.name})`)
    const asset = await fetch(url)
    if (!asset.ok) throw new Error(`SVG download failed for ${icon.nodeId}: ${asset.status}`)
    const svg = await asset.text()
    if (!/<svg[\s>]/i.test(svg)) throw new Error(`Invalid SVG content for ${icon.nodeId}`)
    await fs.writeFile(path.join(outDir, icon.file), svg, 'utf8')
    completed++
  }
  console.log(`Synced ${completed}/${manifest.icons.length} SVG assets`)
}
console.log(`Done. ${completed} original Figma SVGs stored locally in public/icons/.`)
