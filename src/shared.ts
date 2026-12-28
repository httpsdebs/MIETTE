export const flavors = [
  {
    id: 'framboesa',
    name: 'Framboesa',
    title: 'Framboesa em pétalas.',
    color: '#d97678',
    light: '#f3c7c1',
    text: 'A acidez da framboesa encontra uma ganache macia entre duas casquinhas de amêndoa.',
  },
  {
    id: 'pistache',
    name: 'Pistache',
    title: 'Pistache em flor.',
    color: '#a8ab5c',
    light: '#d5dbad',
    text: 'Creme de pistache em espiral, pedacinhos tostados e o primeiro estalo da casquinha.',
  },
  {
    id: 'limao',
    name: 'Limão-siciliano',
    title: 'Limão ao sol.',
    color: '#edbf57',
    light: '#f8e7ac',
    text: 'Raspas de limão-siciliano perfumam o creme cítrico e a casquinha dourada.',
  },
  {
    id: 'chocolate',
    name: 'Chocolate',
    title: 'Chocolate intenso.',
    color: '#8b4a31',
    light: '#d5b399',
    text: 'Ganache de chocolate, lascas finas e um final de cacau que fica no paladar.',
  },
  {
    id: 'mirtilo',
    name: 'Mirtilo',
    title: 'Mirtilo ao entardecer.',
    color: '#a26285',
    light: '#e2cbdd',
    text: 'Um centro de mirtilo levemente ácido entre duas casquinhas delicadas.',
  },
  {
    id: 'baunilha',
    name: 'Baunilha',
    title: 'Baunilha em seda.',
    color: '#e6c8a4',
    light: '#f1dfc9',
    text: 'A fava de baunilha dá perfume ao recheio cremoso de sabor suave.',
  },
]
export const prices: Record<number, number> = { 6: 5400, 12: 10200, 24: 19200 }
export const money = (cents: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
    cents / 100,
  )
declare global {
  var mietteAssets: Record<string, string> | undefined
}
export const asset = (name: string) =>
  globalThis.mietteAssets?.[name] ??
  (globalThis.document?.documentElement?.dataset.art ??
    import.meta.env.BASE_URL + 'art/') + name
export const photo = (i: number) =>
  asset('editorial-' + flavors[i].id + '-whole.webp')
export const editorialPhoto = (i: number) =>
  asset('atelier-' + flavors[i].id + '.webp')
export const reduced = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches
export const emit = (type: string, detail?: unknown) =>
  window.dispatchEvent(new CustomEvent('miette:' + type, { detail }))
