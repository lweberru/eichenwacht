#!/usr/bin/env node
/**
 * Generate orthographic 3-view 3D reference turnarounds via Google Nano Banana 3 (gemini-nano-banana-3).
 * Reads the private API key strictly from ~/.eichenwacht/gemini.key (never logged or committed).
 *
 * Usage:
 *   node tools/studio/generate_turnaround.mjs --out /tmp/opencode/sheet.jpg --prompt "..." [--ref /path/to/ref.jpg] [--aspect 16:9] [--size 2K]
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, extname } from 'node:path'
import { homedir } from 'node:os'

function parseArgs(argv) {
  const args = { aspect: '16:9', size: '2K', model: 'gemini-nano-banana-3', refs: [] }
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--out') args.out = argv[++i]
    else if (a === '--prompt') args.prompt = argv[++i]
    else if (a === '--prompt-file') args.prompt = readFileSync(argv[++i], 'utf8')
    else if (a === '--ref') args.refs.push(argv[++i])
    else if (a === '--aspect') args.aspect = argv[++i]
    else if (a === '--size') args.size = argv[++i]
    else if (a === '--model') args.model = argv[++i]
  }
  if (!args.out || !args.prompt) {
    console.error('Usage: generate_turnaround.mjs --out <file> --prompt <text> [--ref <image>]')
    process.exit(2)
  }
  return args
}

function mimeFor(path) {
  const ext = extname(path).toLowerCase()
  if (ext === '.png') return 'image/png'
  if (ext === '.webp') return 'image/webp'
  return 'image/jpeg'
}

const args = parseArgs(process.argv)
const key = readFileSync(homedir() + '/.eichenwacht/gemini.key', 'utf8').trim()
const parts = []
for (const ref of args.refs) {
  parts.push({
    inlineData: {
      mimeType: mimeFor(ref),
      data: readFileSync(ref).toString('base64'),
    },
  })
}
parts.push({ text: args.prompt })

const res = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models/${args.model}:generateContent`,
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: {
        responseModalities: ['IMAGE'],
        imageConfig: { aspectRatio: args.aspect, imageSize: args.size },
      },
    }),
  },
)

if (!res.ok) {
  console.error('Nano Banana 3 HTTP', res.status, (await res.text()).slice(0, 600))
  process.exit(1)
}
const json = await res.json()
const imgPart = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)
if (!imgPart) {
  console.error('No image returned:', JSON.stringify(json).slice(0, 600))
  process.exit(1)
}
mkdirSync(dirname(args.out), { recursive: true })
const buf = Buffer.from(imgPart.inlineData.data, 'base64')
writeFileSync(args.out, buf)
console.log(`Generated ${args.out} (${Math.round(buf.length / 1024)} KB, ${imgPart.inlineData.mimeType})`)
