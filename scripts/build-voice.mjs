// ElevenLabs で絵本風ひらがなボイスを public/voice/*.mp3 に事前生成する
// 鍵・声IDは .env または ../st-studio/.env から読み、値は一切表示しない。
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'

const root = new URL('../', import.meta.url)
const p = (rel) => new URL(rel, root).pathname.replace(/^\/([A-Z]:)/, '$1')
const dry = process.argv.includes('--dry')

const env = { ...process.env }
for (const file of ['.env', '../../st-studio/.env']) {
  if (!existsSync(p(file))) continue
  for (const line of readFileSync(p(file), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (!m || env[m[1]]) continue
    if (file !== '.env' && m[1] !== 'ELEVENLABS_API_KEY' && m[1] !== 'ELEVENLABS_VOICE_ID') continue
    env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}

const server = await createServer({
  root: p(''),
  cacheDir: 'node_modules/.vite-voice-kids',
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'error',
})
const { allVoiceLines } = await server.ssrLoadModule('/src/audio/voiceLines.ts')
const { voiceKey } = await server.ssrLoadModule('/src/audio/voiceKey.ts')
await server.close()

const lines = allVoiceLines()
const outDir = p('public/voice/')
mkdirSync(outDir, { recursive: true })
const todo = lines.filter((item) => !existsSync(`${outDir}${voiceKey(item.key)}.mp3`))
console.log(`UNISON KIDS ボイス ${lines.length} 件（未生成 ${todo.length} 件）`)

if (dry) {
  for (const item of todo) console.log(`  ${voiceKey(item.key)}  ${item.text}`)
} else if (todo.length) {
  const apiKey = env.ELEVENLABS_API_KEY
  const voiceId = env.ELEVENLABS_VOICE_ID
  const model = env.ELEVENLABS_MODEL || 'eleven_v4'
  if (!apiKey || !voiceId) {
    console.error('ELEVENLABS_API_KEY / ELEVENLABS_VOICE_ID が見つかりません')
    process.exit(1)
  }
  for (const [i, item] of todo.entries()) {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({
        text: item.text,
        model_id: model,
        voice_settings: { stability: 0.62, similarity_boost: 0.78 },
      }),
    })
    if (!res.ok) {
      console.error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 240)}`)
      process.exit(1)
    }
    writeFileSync(`${outDir}${voiceKey(item.key)}.mp3`, Buffer.from(await res.arrayBuffer()))
    console.log(`  [${i + 1}/${todo.length}] ${item.key}`)
  }
}

const ready = lines.map((item) => voiceKey(item.key)).filter((k) => existsSync(`${outDir}${k}.mp3`))
writeFileSync(`${outDir}index.json`, JSON.stringify(ready, null, 2) + '\n')
console.log(`public/voice/index.json: ${ready.length} 件`)
