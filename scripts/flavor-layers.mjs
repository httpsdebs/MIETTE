// Exporta as curvas de cor originais da galeria como WebP com transparência.
// Requer ImageMagick 7 (magick). Os originais de pistache nunca são alterados.
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
const art = 'public/art'
const recipes = {
  framboesa: { ramp: ['390c12','83182b','c4504b','ed8b80','ffd0b6','fff8ed'], cream: .84 },
  limao:     { ramp: ['723205','b26a0a','e19b16','fac436','ffe594','fffbed'], cream: 1.13 },
  chocolate: { ramp: ['180a07','39180d','5a2919','83482c','b87851','f4d6b4'], cream: .71 },
  mirtilo:   { ramp: ['29121e','5a283a','8f4e61','ba7a8d','e2acac','ffe8de'], cream: .77 },
  baunilha:  { ramp: ['66320a','a6652c','cc8f53','e2b085','fbddb2','fffbec'], cream: 1.15 },
}
const run = (args, input) => {
  const r = spawnSync('magick', args, { input, maxBuffer: 10 * 1024 * 1024 })
  if (r.status !== 0) throw new Error(String(r.stderr || r.error))
  return r.stdout
}
for (const layer of ['lid','foot','cream','crumb','chip']) {
  const original = join(art, 'scene-' + layer + '.webp')
  const size = run(['identify','-format','%wx%h',original]).toString()
  const [w,h] = size.split('x').map(Number)
  const source = run([original,'-colorspace','sRGB','-depth','8','rgba:-'])
  if (source.length !== w*h*4) throw new Error('Invalid RGBA: ' + original)
  for (const [flavor, recipe] of Object.entries(recipes)) {
    const ramp = recipe.ramp.map(s => [0,2,4].map(i=>parseInt(s.slice(i,i+2),16)))
    const out = Buffer.from(source)
    for (let i = 0; i < out.length; i += 4) {
      if (!out[i+3]) continue
      const v = Math.min(255,(source[i]*.213 + source[i+1]*.715 + source[i+2]*.072)*(layer==='cream'?recipe.cream:1)) / 255 * (ramp.length-1)
      const lo = Math.min(ramp.length-2, Math.floor(v))
      const t = v-lo
      for (let c=0;c<3;c++) out[i+c] = Math.round(ramp[lo][c]*(1-t)+ramp[lo+1][c]*t)
    }
    const dest = join(art, 'scene-' + layer + '-' + flavor + '.webp')
    run(['-size',size,'-depth','8','rgba:-','-define','webp:alpha-quality=100','-quality','94',dest],out)
  }
}
console.log('25 camadas WebP exportadas; originais de pistache preservados.')
