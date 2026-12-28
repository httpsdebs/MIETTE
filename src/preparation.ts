// A fotografia da casquinha/papel/mesa é fixa. Apenas os pixels da ação
// (saco de confeitar e creme) são exibidos por máscaras em cada quadro.
import { asset } from './shared'
import { masks } from './preparation-masks'
const clamp = (n: number) => Math.max(0, Math.min(1,n))
const smooth = (x: number, a: number, b: number) => {
  const t = clamp((x-a)/(b-a))
  return t*t*(3-2*t)
}
const file = (i: number) => asset('patisserie-'+String(i).padStart(2,'0')+'.webp')
export function preparationTimeline(raw: number) {
  const p = clamp(raw)
  const story = p < .29 ? p/.29*.38 : p < .52 ? .38 : p < .60 ?
    .38+(p-.52)/.08*.10 : .48+(p-.60)/.40*.52
  return {
    story:clamp(story),
    // Entrada editorial: o capítulo seguinte desliza como uma página inteira.
    // A saída e os 12 quadros da preparação continuam exatamente como antes.
    entrance:smooth(p,.13,.29),
    alpha:(p>.13 ? 1 : 0)*(1-smooth(p,.54,.60)),
    frame:Math.round(clamp((p-.30)/.23)*(masks.length-1)),
  }
}
export function preparationMarkup() {
  // One feathered motion matte per frame; everything outside the action
  // continues to be rendered by the identical master photograph.
  const parts=masks.slice(1).map((_,j)=>{
    const i=j+1, matte=asset('patisserie-matte-'+String(i).padStart(2,'0')+'.webp')
    return `<img class="mi-prep-part" data-frame="${i}" src="${file(i)}" alt="" decoding="async" draggable="false" fetchpriority="low" style="--matte:url('${matte}');opacity:0">`
  })
  return `<div class="mi-prep" role="region" aria-labelledby="mi-prep-title" inert>
   <div class="mi-prep-copy"><h2 id="mi-prep-title">O segredo está<br>no recheio.</h2><p>Creme de pistache e pequenos pedaços tostados.</p></div>
   <div class="mi-prep-photo" role="img" aria-label="Uma casquinha de macaron recebe creme de pistache de um saco de confeitar.">
    <img class="mi-prep-base" src="${file(0)}" alt="" draggable="false" fetchpriority="low">
    ${parts.join('')}
   </div>
  </div>`
}
export function renderPreparation(el: HTMLElement, raw: number, still: boolean) {
  const t = preparationTimeline(raw)
  const frame = still ? masks.length-1 : t.frame
  el.style.opacity=String(still ? 1 : t.alpha)
  el.style.transform=still?'none':`translate3d(0,${(1-t.entrance)*100}%,0)`
  el.inert=!(still || (t.entrance>=.999 && t.alpha>.95))
  if(el.dataset.frame !== String(frame)){
    el.dataset.frame=String(frame)
    for(const part of el.querySelectorAll<HTMLElement>('.mi-prep-part')){
      part.style.opacity=part.dataset.frame===String(frame)?'1':'0'
    }
  }
  return t.story
}
