import {DESTS,TYPES} from './geometry.mjs?v=16';
// The upper-left triangle is the bottom pallet; lower-right is the top pallet.
// Reuse this SVG in the live plan and its high resolution image export.
export function stackedPalletSVG(p,base,numbers,{selected=false,fish=()=>''}={}){
 const d=DESTS[p.dest],b=DESTS[base.dest],o=4,w=p.w-2*o,h=p.h-2*o;
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const num=item=>String(numbers.get(item.id)).padStart(2,'0');
 const label=(item,dest,x,y,above)=>{
  const small=p.h<=80,scale=small?.78:1,numberSize=13*scale,nameSize=(dest.name.length>10?6.5:8)*scale,typeSize=6.5*scale;
  const fishIcon=item.swordfish?`<g transform="translate(${x-10},${y-21*scale}) scale(.24)">${fish({...item,w:80,h:120},dest.ink)}</g>`:'';
  return `${fishIcon}<text x="${x}" y="${y-7*scale}" text-anchor="middle" fill="${dest.ink}" font-size="${numberSize}" font-weight="700">${above?'↑':'↓'} ${num(item)}</text><text x="${x}" y="${y+3*scale}" text-anchor="middle" fill="${dest.ink}" font-size="${nameSize}" font-weight="600">${escape(dest.name)}</text><text x="${x}" y="${y+12*scale}" text-anchor="middle" fill="${dest.ink}" font-size="${typeSize}">${escape(TYPES[item.type].name)}</text>`;
 };
 return `<g class="pallet stacked-pallet${selected?' selected':''}" tabindex="0" role="button" aria-label="Apilados: debajo palé ${num(base)}, ${escape(b.name)}, ${escape(TYPES[base.type].name)}${base.swordfish?', lleva pez espada':''}; encima palé ${num(p)}, ${escape(d.name)}, ${escape(TYPES[p.type].name)}${p.swordfish?', lleva pez espada':''}" data-pallet="${escape(p.id)}" transform="translate(${p.x},${p.y})"><svg x="${o}" y="${o}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden"><rect width="${w}" height="${h}" rx="2" fill="${b.color}"/><path d="M ${w} 0 V ${h} H 0 Z" fill="${d.color}"/><path d="M ${w} 0 L 0 ${h}" stroke="#202350" stroke-width="1.5"/>${label(base,b,w/3,h/3,false)}${label(p,d,w*2/3,h*2/3,true)}</svg><rect class="body" x="${o}" y="${o}" width="${w}" height="${h}" rx="3" fill="none" stroke="#202350" stroke-width="2" stroke-dasharray="5 3"/><title>↓ Debajo: ${escape(b.name)} ${num(base)} · ↑ Encima: ${escape(d.name)} ${num(p)}</title></g>`;
}
