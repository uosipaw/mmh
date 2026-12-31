import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { basename, dirname } from 'node:path';
const catalog=JSON.parse(readFileSync('tarot-studio/deck-catalog.js','utf8').split('=')[1].trim().replace(/;$/,''));
const map={};
for (const deck of Object.values(catalog)) {
  for (const url of new Set([...Object.values(deck.images),deck.back].filter(Boolean))) {
    if(!/^\.\.\/images\/tarot\/[\w-]+\/[^/]+\.(jpg|png|jpeg)$/i.test(url))throw Error(url);
    const src=url.slice(3);
    const id=createHash('sha256').update(readFileSync(src)).digest('hex').slice(0,16);
    const key='./optimized/'+id;
    mkdirSync('tarot-studio/optimized',{recursive:true});
    for(const width of [288,810]){
      const dest='tarot-studio/optimized/'+id+'-'+width+'.webp';
      execFileSync('cwebp',['-quiet','-mt','-resize',String(width),'0','-q',width===288?'80':'88',src,'-o',dest]);
    }
    map[url]=key;
  }
}
writeFileSync('tarot-studio/optimized/cards.json',JSON.stringify(map));
