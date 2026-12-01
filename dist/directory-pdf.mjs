// Vector text stays sharp when enlarged or printed. WinAnsi supports Spanish names.
const winAnsi={'€':128,'‚':130,'ƒ':131,'„':132,'…':133,'†':134,'‡':135,'ˆ':136,'‰':137,'Š':138,'‹':139,'Œ':140,'Ž':142,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151,'˜':152,'™':153,'š':154,'›':155,'œ':156,'ž':158,'Ÿ':159};
const encode=s=>Uint8Array.from([...s],c=>winAnsi[c]??(c.charCodeAt(0)<=255?c.charCodeAt(0):63));
const literal=s=>'('+String(s).replace(/[\\()]/g,'\\$&').replace(/[\r\n]/g,' ')+')';
function wrap(s,size,width){const lines=[];let line='';for(const c of s){if((line.length+1)*size*.55>width&&line){lines.push(line);line=c}else line+=c}if(line)lines.push(line);return lines;}
export function buildDirectoryPDF(rows,date){
 const objects=[],add=s=>(objects.push(s),objects.length),font=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'),bold=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'),pages=add(''),kids=[];
 const total=Math.max(1,Math.ceil(rows.length/24));
 for(let page=0;page<total;page++){
  let stream='';const text=(x,y,s,size=11,strong=false,color='0.125 0.137 0.314')=>{stream+=`BT /${strong?'B':'F'} ${size} Tf ${color} rg 1 0 0 1 ${x} ${842-y} Tm ${literal(s)} Tj ET\n`;};
  stream+='1 0.42 0.10 rg 32 783 58 18 re f\n0.125 0.137 0.314 rg 32 775 58 8 re f\n';
  text(100,60,'Planificador de carga',24,true);text(32,100,'BASE DE TRACTORAS Y CHÓFERES',19,true);
  text(32,123,`Actualizado: ${date} · ${rows.length} tractoras`,10);text(32,140,`Página ${page+1} de ${total}`,10);
  stream+='0.125 0.137 0.314 rg 32 662 531 25 re f\n';
  text(40,172,'TRACTORA',10,true,'1 1 1');text(166,172,'NOMBRE DEL CHÓFER',10,true,'1 1 1');text(440,172,'TELÉFONO',10,true,'1 1 1');
  rows.slice(page*24,(page+1)*24).forEach((r,i)=>{const y=180+i*24;if(i%2===0)stream+=`0.95 0.96 0.98 rg 32 ${842-y-24} 531 24 re f\n`;const plate=r.plate.replace(/^(\d{4})([A-Z]{3})$/,'$1 $2');text(40,y+16,plate,10,true);wrap(r.name||'Sin nombre',10,260).slice(0,2).forEach((s,n)=>text(166,y+10+n*10,s,10));text(440,y+16,r.phone||'Sin teléfono',r.phone?.length>20?7:9);});
  text(32,800,'Solo la matrícula tractora se asocia al chófer y al teléfono.',9);
  const content=add(`<< /Length ${encode(stream).length} >>\nstream\n${stream}endstream`);
  kids.push(add(`<< /Type /Page /Parent ${pages} 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F ${font} 0 R /B ${bold} 0 R >> >> /Contents ${content} 0 R >>`));
 }
 objects[pages-1]=`<< /Type /Pages /Count ${kids.length} /Kids [${kids.map(id=>id+' 0 R').join(' ')}] >>`;
 const root=add(`<< /Type /Catalog /Pages ${pages} 0 R >>`);let pdf='%PDF-1.4\n%âãÏÓ\n',offsets=[0];
 objects.forEach((s,i)=>{offsets.push(encode(pdf).length);pdf+=`${i+1} 0 obj\n${s}\nendobj\n`;});const xref=encode(pdf).length;
 pdf+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${objects.length+1} /Root ${root} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
 return encode(pdf);
}
