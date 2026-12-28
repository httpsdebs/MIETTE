// Generate functional alpha masks for motion compositing; no source photograph altered.
// The coverage follows only the bag and cream, with a differential feather.
import sharp from 'sharp'
import { masks } from '../src/preparation-masks.ts'
const size=352, folder='public/art/'
const name=i=>'patisserie-'+String(i).padStart(2,'0')+'.webp'
const smooth=(a,b,v)=>{const x=Math.max(0,Math.min(1,(v-a)/(b-a))); return x*x*(3-2*x)}
const base=await sharp(folder+name(0)).removeAlpha().blur(1.5).raw().toBuffer()
function distPoly(px,py,pts){
 let inside=false,d=Infinity
 for(let i=0,j=pts.length-1;i<pts.length;j=i++){
  const [ax,ay]=pts[j],[bx,by]=pts[i]
  if((ay>py)!==(by>py)&&px<(bx-ax)*(py-ay)/(by-ay)+ax)inside=!inside
  const vx=bx-ax,vy=by-ay,den=vx*vx+vy*vy
  const t=den?Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/den)):0
  d=Math.min(d,Math.hypot(px-ax-vx*t,py-ay-vy*t))
 }
 return inside?-d:d
}
for(let i=1;i<masks.length;i++){
 const current=await sharp(folder+name(i)).removeAlpha().blur(1.5).raw().toBuffer()
 const paths=[masks[i].bag,masks[i].cream].filter(p=>p.length>0)
 const data=Buffer.alloc(size*size*4,255)
 for(let y=0;y<size;y++) for(let x=0;x<size;x++){
  const idx=y*size+x
  const d=Math.min(...paths.map(p=>distPoly(x+.5,y+.5,p)))
  const z=idx*3
  const diff=(Math.abs(base[z]-current[z])+Math.abs(base[z+1]-current[z+1])+Math.abs(base[z+2]-current[z+2]))/3
  // Inside action fully opaque; beyond the marked silhouette allow expansion
  // only if local color differs significantly from the stationary photograph.
  const core=1-smooth(-2,3,d)
  const extended=(1-smooth(7,14,d))*smooth(4,16,diff)
  const alpha=Math.max(core,extended)
  data[idx*4+3]=Math.round(alpha*255)
 }
 await sharp(data,{raw:{width:size,height:size,channels:4}}).webp({lossless:true}).toFile(folder+'patisserie-matte-'+String(i).padStart(2,'0')+'.webp')
}
console.log('11 motion mattes; fixed reference frame + differential soft edges.')
