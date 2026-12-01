export const W=240,H=1300;
export const TYPES={euro:{name:'Europeo',w:80,h:120,short:'EUR',rotatable:true},nacional:{name:'Americano',w:120,h:100,short:'AME',rotatable:false},sencillo:{name:'Sencillo',w:80,h:60,short:'SEN',rotatable:false}};
export const DESTS={barcelona:{name:'Barcelona',color:'#eb4b54',ink:'#ffffff'},valencia:{name:'Valencia',color:'#ffd34e',ink:'#342700'},alcampo:{name:'Alcampo',color:'#3478db',ink:'#ffffff'},combinado:{name:'Combinado',color:'#acfa3c',ink:'#173000'},madera:{name:'Palets madera',color:'#9b653b',ink:'#ffffff'}};
export const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
export function valid(p,items,ignore=p.id){
 if(p.x<0||p.y<0||p.x+p.w>W||p.y+p.h>H)return false;
 if(p.base){const b=items.find(a=>a.id===p.base&&!a.base);return !!b&&p.x>=b.x&&p.y>=b.y&&p.x+p.w<=b.x+b.w&&p.y+p.h<=b.y+b.h&&!items.some(a=>a.base===b.id&&a.id!==ignore)}
 return !items.some(a=>!a.base&&a.id!==ignore&&overlap(p,a));
}
export function orientationValid(p){const t=TYPES[p.type];return !t||(p.w===t.w&&p.h===t.h)||(t.rotatable&&p.w===t.h&&p.h===t.w)}
export function firstFit(p,items){if(!orientationValid(p))return null;for(let y=0;y<=H-p.h;y+=20)for(let x=0;x<=W-p.w;x+=20){const q={...p,x,y};if(valid(q,items))return q}return null}
export function grid(items){return Array.from({length:65},(_,y)=>Array.from({length:12},(_,x)=>items.some(p=>!p.base&&overlap({x:x*20,y:y*20,w:20,h:20},p))))}
export function space(items){
 const cells=grid(items),heights=Array(12).fill(0);let largest={x:0,y:0,w:0,h:0,area:0};
 for(let y=0;y<65;y++){for(let x=0;x<12;x++)heights[x]=cells[y][x]?0:heights[x]+1;for(let left=0;left<12;left++){let min=66;for(let right=left;right<12;right++){min=Math.min(min,heights[right]);const area=(right-left+1)*min*400;if(area>largest.area)largest={x:left*20,y:(y-min+1)*20,w:(right-left+1)*20,h:min*20,area}}}}
 const used=items.filter(p=>!p.base).reduce((s,p)=>s+p.w*p.h,0),tail=H-Math.max(0,...items.filter(p=>!p.base).map(p=>p.y+p.h));
 return {used,free:W*H-used,percent:used/(W*H)*100,largest,tail,fit:Object.entries(TYPES).filter(([k,t])=>firstFit({...t,type:k,id:'probe'},items)||(t.rotatable&&firstFit({type:k,w:t.h,h:t.w,id:'probe'},items))).map(([k])=>k)};
}
export function plateCandidates(raw){const normalized=raw.toUpperCase().replace(/\bR[\s.\-]*[0-9OILZSB]{4}[\s.\-]*[A-Z]{3}\b/g,' ');const re=/\b[0-9OILZSB]{4}[\s.\-]*[A-Z]{3}\b/g;return [...new Set((normalized.match(re)||[]).map(s=>s.replace(/[\s.\-]/g,'')).map(s=>s.slice(0,4).replace(/[OILZSB]/g,c=>({O:'0',I:'1',L:'1',Z:'2',S:'5',B:'8'})[c])+s.slice(4)))];}
// Number each destination by physical position, from the cab to the rear doors.
export function palletNumbers(items){
 const counters={},numbers=new Map(),bases=new Map(items.map(p=>[p.id,p]));
 const anchor=p=>p.base?bases.get(p.base)||p:p;
 const ordered=[...items].sort((a,b)=>{const aa=anchor(a),bb=anchor(b);return aa.y-bb.y||aa.x-bb.x||Number(!!a.base)-Number(!!b.base)||a.y-b.y||a.x-b.x||String(a.id).localeCompare(String(b.id))});
 for(const p of ordered){counters[p.dest]=(counters[p.dest]||0)+1;numbers.set(p.id,counters[p.dest]);}
 return numbers;
}
