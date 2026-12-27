// A tampa cobre os doces antes de a caixa se inclinar para exibir a fita.
export function pose(t: number, jardin: boolean) {
  const ease = (from: number, to: number) => {
    const v = Math.min(1, Math.max(0, (t - from) / (to - from)))
    return v * v * (3 - 2 * v)
  }
  const open = 1 - ease(0, 0.56)
  const lift = ease(0.42, 0.72)
  const knot = ease(0.56, 0.93)
  const tug = Math.sin(Math.PI * ease(0.56, 1))
  return {
    hinge: jardin ? 0 : 105 * open,
    sleeve: jardin ? -100 * open : 0,
    drawer: jardin ? 4 * open : 0,
    offset: (jardin ? 5 : 15) * (1 - lift),
    tilt: 29 * lift,
    scale: 1 - 0.1 * lift,
    bow: knot + 0.12 * Math.sin(Math.PI * knot),
    tug,
    card: ease(0.62, 1),
  }
}
