import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { run } from '../../src/sims/mini.ts';
const d = resolve(import.meta.dirname, '../../src/guides/scenes') + '/'; let n=0,bad=0,wide=0;
for (const f of readdirSync(d)) { const t=readFileSync(d+f,'utf8');
 for (const m of t.matchAll(/\b(fill|bug|trace|guess|lines)\(\{/g)) { let i=m.index!+m[0].length-1, j=i, dep=0, q='';
  for(;;j++){const ch=t[j]; if(q){ if(ch==='\\')j++; else if(ch===q)q=''; } else if(`'"\``.includes(ch))q=ch; else if('{[('.includes(ch))dep++; else if('}])'.includes(ch)&&--dep===0)break;}
  let o:any; try{o=(0,eval)('('+t.slice(i,j+1)+')')}catch(e){console.log('skip',f,String(e));continue}
  const L=(x:any)=>typeof x==='string'?x:x[0]; const src=L(o.src);
  for(const l of src.split('\n')) if(l.length>44){wide++;console.log('wide',f,l.length,l)}
  const out=(s:string)=>{const r:any=run(s);return r.error?'ERR '+L(r.error.t??r.error.msg??JSON.stringify(r.error)):r.out.join('|')};
  if(m[1]==='fill'){n++;const r=o.opts.map((x:string)=>out(src.replaceAll('___',x)));const k=r.filter((x:string)=>x===o.goal).length;if(k!==1){bad++;} console.log(k===1?'ok ':'BAD',f,o.goal,'<-',o.opts.map((x:string,i:number)=>x+' => '+r[i]).join(' ; '))}
  else console.log(m[1],f,'=>',out(src), m[1]==='guess'?'answer: '+L(o.opts[o.a]):m[1]==='bug'?'line '+o.line+': '+src.split('\n')[o.line-1]:'');
 }}
console.log(n,'fills',bad,'bad',wide,'wide');
