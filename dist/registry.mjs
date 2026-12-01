// Only the exact normalized tractor registration identifies a contact.
export const normalizePlate=value=>String(value??'').toUpperCase().replace(/[^A-Z0-9]/g,'');
export const isTrailerPlate=value=>/^R/.test(normalizePlate(value));
export function validTractor(v){return !!v&&v.role==='tractor'&&typeof v.plate==='string'&&/^[A-Z0-9]{3,16}$/.test(normalizePlate(v.plate))&&!isTrailerPlate(v.plate)&&typeof v.name==='string'&&v.name.length<=80&&typeof v.phone==='string'&&v.phone.length<=32;}
export function findTractor(vehicles,plate){const key=normalizePlate(plate);return key&&!isTrailerPlate(key)?vehicles.find(v=>v.role==='tractor'&&normalizePlate(v.plate)===key):undefined;}
export function rememberTractor(vehicles,plate,name,phone){const key=normalizePlate(plate),found=findTractor(vehicles,key),v={role:'tractor',plate:key,name:String(name??'').trim()||found?.name||'',phone:String(phone??'').trim()||found?.phone||''};if(!validTractor(v))throw Error('Introduce una matrícula de tractora válida, no la del remolque.');if(found)Object.assign(found,v);else vehicles.push(v);return v;}
export function mergeTractors(existing,incoming){const merged=[];for(const v of [...existing,...incoming]){if(!validTractor(v))throw Error('La copia contiene una ficha de tractora no válida.');const known=findTractor(merged,v.plate);if(known){if(!known.name)known.name=v.name;if(!known.phone)known.phone=v.phone;}else merged.push({...v,plate:normalizePlate(v.plate)});}return merged;}
export function recoverTractors(existing,records,deleted=[]){
 const blocked=new Set(deleted.map(normalizePlate));
 const result=mergeTractors(existing.filter(v=>validTractor(v)&&!blocked.has(normalizePlate(v.plate))),[]),history=new Map();
 for(const r of [...records].sort((a,b)=>String(b.updated||b.date||'').localeCompare(String(a.updated||a.date||'')))){
  const v={role:'tractor',plate:normalizePlate(r.plate),name:String(r.name||'').trim(),phone:String(r.phone||'').trim()};
  if(blocked.has(v.plate)||r.plateRole==='trailer'||!validTractor(v)||(!v.name&&!v.phone))continue;
  const group=history.get(v.plate)||[];group.push(v);history.set(v.plate,group);
 }
 for(const [key,candidates]of history){const best=candidates.find(v=>v.name&&v.phone)||candidates[0],known=findTractor(result,key);if(!known)result.push({...best});else if(!known.name||!known.phone){if(best.name&&best.phone){known.name=best.name;known.phone=best.phone}else{if(!known.name)known.name=best.name;if(!known.phone)known.phone=best.phone}}}
 return result;
}

// Trailer suggestions contain registrations only; driver details belong to tractors.
export function savedTrailerPlates(records){return [...new Set(records.map(r=>normalizePlate(r.trailerPlate||(r.plateRole==='trailer'?r.plate:''))).filter(p=>/^[A-Z0-9]{3,16}$/.test(p)))].sort((a,b)=>a.localeCompare(b));}
