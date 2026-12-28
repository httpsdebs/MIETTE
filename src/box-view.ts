import { asset, photo, flavors, money, prices } from './shared'
import { wraps, ribbons, sizes } from './box-state'

const bow = `<svg class="mb-bow" viewBox="0 0 180 132" aria-hidden="true">
<defs><linearGradient id="satin" x2=".32" y2="1">
<stop stop-color="#653421"/><stop offset=".18" stop-color="currentColor"/><stop offset=".33" stop-color="#fff7eb"/><stop offset=".56" stop-color="currentColor"/><stop offset=".96" stop-color="#77412f"/>
</linearGradient></defs>
<g fill="none" stroke="url(#satin)" stroke-width="17">
<path d="M87 47Q62 111 8 93M92 47Q111 62 146 121"/>
<path d="M89 41C-4 -31 -18 80 88 48C173 -24 205 78 89 44Z"/>
</g><rect x="78" y="31" width="23" height="27" rx="7" transform="rotate(-14 89 45)" fill="url(#satin)"/>
</svg>`
const mimi = `<img loading="lazy" src="${asset('mimi.webp')}" alt="">`
const flower = `<g id="mb-flower" fill="none" stroke="#fff3d9" stroke-width=".75">${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${45 * i})" d="M0 0C-18 -23 4 -34 8 -21Q12 -12 0 0L2 -18M0 0L-3 -16"/>`).join('')}<circle r="4" fill="#fcf0cf"/></g>`
const botany = `<svg viewBox="0 0 300 210" class="mb-flora"><defs>${flower}</defs>
${['', 'translate(300 210) rotate(180)', 'translate(300 0) scale(-1 1)', 'translate(0 210) scale(1 -1)'].map((t) => `<g transform="${t}"><path d="M-10 96Q20 86 38 32Q77 32 116 -8M10 81Q27 54 41 66Q18 65 10 81M22 64Q-3 47 10 28Q24 44 22 64M52 30Q73 -6 84 5Z" fill="none" stroke="#fff3d9"/><use href="#mb-flower" x="37" y="33"/><use href="#mb-flower" transform="translate(106 8) scale(.57)"/></g>`).join('')}</svg>`
export function template() {
  return `<div class="mb-pick"><h2>Escolha a embalagem</h2>
 <div class="mb-pairs">${wraps.map((name, i) => `<button data-wrap="${i}"><img loading="lazy" src="${asset(name.toLowerCase() + '.webp')}" alt=""><span>${name}<small>${i ? 'Inspirada na natureza' : 'Clássica e elegante'}</small></span></button>`).join('')}</div>
 <div class="mb-sizes" role="group" aria-label="Tamanho da caixa">${sizes.map((n) => `<button data-size="${n}">${n} un.<small>${money(prices[n])}</small></button>`).join('')}</div>
 <button class="mb-main mb-next">Continuar</button></div>
 <div class="mb-build">
 <div class="mb-art">
 <div class="mb-sticky-count" aria-hidden="true"></div>
 <div class="mb-scene">
 <div class="mb-rotate">
 <div class="mb-tray"><div class="mb-grid"></div>
 <div class="mb-side mb-front"></div><div class="mb-side mb-back"></div><div class="mb-side mb-left"></div><div class="mb-side mb-right"></div>
 <div class="mb-pull"></div></div>
 <div class="mb-lid" aria-hidden="true"><div class="mb-inner">${mimi}</div>
 <div class="mb-top">${botany}<div class="mb-seal"><img loading="lazy" src="${asset('logo.svg')}" alt=""></div>
 <div class="mb-tie"><svg viewBox="0 0 180 132" class="mb-cord"><path fill="none" stroke="currentColor" stroke-width="4"/></svg><div class="mb-tag">${mimi}</div>${bow}</div>
 <div class="mb-invite">${mimi}<span></span></div></div></div>
 </div></div>
 <div class="mb-actions"></div>
 </div>
 <div class="mb-panel">
 <h2 tabindex="-1">Monte sua caixa.</h2>
 <div class="mb-count" role="status"></div><div class="mb-progress" aria-hidden="true"></div>
 <div class="mb-hint" role="status"></div>
 <div class="mb-form">
 ${flavors.map((f, i) => `<div class="mb-row"><button data-thumb="${i}" aria-label="Escolher ${f.name}"><img draggable="false" loading="lazy" src="${photo(i)}" alt="">${f.name}</button><button data-minus="${i}" aria-label="Retirar ${f.name}">−</button><span></span><button data-plus="${i}" aria-label="Adicionar ${f.name}">+</button></div>`).join('')}
 <details><summary>Fita e cartão</summary>
 <div class="mb-ribbons">${ribbons.map((r, i) => `<button data-ribbon="${i}">${r}</button>`).join('')}</div>
 <label>Mensagem do cartão (até 140 caracteres)<textarea maxlength="140" rows="2" placeholder="Com carinho…"></textarea></label>
 <div class="mb-card">${mimi}<span></span></div>
 </details></div>
 <div class="mb-bottom"></div></div>
 </div>
 <dialog aria-label="Grade ampliada" class="mb-zoom"><button>Fechar ampliação ×</button><div></div><p></p></dialog>`
}
