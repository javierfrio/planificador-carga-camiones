import {normalizePlate} from './registry.mjs?v=16';
const cleanDigits=s=>s.replace(/[OILZSB]/g,c=>({O:'0',I:'1',L:'1',Z:'2',S:'5',B:'8'})[c]);
export function scanPlates(text){
 const tractor=[],trailer=[],re=/(?<![A-Z0-9])(?:(R)[\s.-]*)?([0-9OILZSB!|](?:[\s.-]*[0-9OILZSB!|]){3})[\s.-]*([BCDFGHJKLMNPRSTVWXYZ](?:[\s.-]*[BCDFGHJKLMNPRSTVWXYZ]){2})(?![A-Z0-9])/g;
 for(const m of String(text).toUpperCase().matchAll(re)){const digits=cleanDigits(m[2].replace(/[^0-9OILZSB!|]/g,'').replace(/[!|]/g,'1')),plate=(m[1]?'R':'')+digits+m[3].replace(/[^A-Z]/g,'');(m[1]?trailer:tractor).push(plate)}
 return {tractor:[...new Set(tractor)],trailer:[...new Set(trailer)]};
}
export function mergePlateReads(reads){const tractor=new Set(),trailer=new Set();for(const r of reads){for(const p of [...(r.tractor||[]),...(r.trailer||[])]){const key=normalizePlate(p);if(/^R\d{4}[A-Z]{3}$/.test(key))trailer.add(key);else if(/^\d{4}[A-Z]{3}$/.test(key))tractor.add(key)}}for(const p of trailer)tractor.delete(p.slice(1));return {tractor:[...tractor],trailer:[...trailer]};}
// A target is a filter, never permission to change a vehicle's role or invent R.
export function targetPlateRead(read,target='auto'){const r=mergePlateReads([read]);return target==='trailer'?{tractor:[],trailer:r.trailer}:target==='tractor'?{tractor:r.tractor,trailer:r.trailer}:r;}
export function displayPlate(value){const p=normalizePlate(value);return /^R\d{4}[A-Z]{3}$/.test(p)?p.slice(0,5)+' '+p.slice(5):/^\d{4}[A-Z]{3}$/.test(p)?p.slice(0,4)+' '+p.slice(4):String(value||'').trim().toUpperCase();}
export function currentDate(now=new Date()){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);const get=t=>parts.find(p=>p.type===t).value;return `${get('year')}-${get('month')}-${get('day')}`;}
export function validLoadDate(value){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(value+'T12:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;}
