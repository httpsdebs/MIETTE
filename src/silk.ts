// Faixas estreitas da fita seguem uma curva com o nó ancorado a 77% da largura.
export function silk(root: HTMLElement, lean: boolean) {
  const photo = root.querySelector<HTMLImageElement>('.mi-silk')!
  const canvas = root.querySelector('canvas')!
  const ctx = lean ? null : canvas.getContext('2d')
  let raf = 0,
    phase = 0,
    last = 0,
    slide = 0
  function draw(now: number) {
    raf = requestAnimationFrame(draw)
    if (!ctx || now - last < 33 || !photo.naturalWidth || !photo.complete)
      return
    phase += Math.min(65, now - last) * 0.001
    last = now
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    const wave = Math.sin(slide * Math.PI)
    for (let x = 0; x < 500; x += 2) {
      const free = Math.max(0, 1 - x / 385)
      const lag = free * 4.5
      const drift =
        free *
        free *
        (3 * Math.sin(phase * 1.45 - lag) +
          4 * wave * Math.cos(slide * 7 - lag))
      ctx.drawImage(photo, x, 0, 2, 106, x, 8 + drift, 2, 106)
    }
    if (canvas.hidden) {
      canvas.hidden = false
      photo.style.visibility = 'hidden'
    }
  }
  return (running: boolean, t = 0) => {
    slide = t
    if (running && ctx) {
      if (!raf) raf = requestAnimationFrame(draw)
    } else {
      cancelAnimationFrame(raf)
      raf = 0
      canvas.hidden = true
      photo.style.visibility = ''
    }
  }
}
