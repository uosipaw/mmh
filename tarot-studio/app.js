import {cards,presets,spreadCategories,localDate,makeReading,meaning,shareText,compare} from './engine.js';

const KEY='tarot-studio-web-v1';
import { deckCatalog } from './deck-catalog.js';
import { moonPhase } from './moon-phase.js';
const defaultDeck='Minimalist Botanical';
const deckDescriptions={
  'MDSN':'An original illustrated deck by MDSN, offering a personal interpretation of traditional tarot archetypes and symbolism.',
  'Minimalist Botanical':'A minimalist interpretation of tarot through botanical illustrations, with simple natural imagery that leaves space for your own intuition.',
  'Rider-Waite':'The traditional illustrated tarot deck, rich in symbolism and storytelling. A familiar foundation for learning the cards and exploring their meanings.'
};
const themeNames=Object.keys(deckDescriptions);
// Keep the original stored IDs distinct from the retired symbolic Botanical theme.
const deckLabel=name=>name==='Minimalist Botanical'?'Botanical':name==='Botanical'?'Botanical (legacy)':name;
// Keep retired deck names valid for existing readings, but never offer them for new draws.
const historicalThemeNames=['MDSN','Minimalist Botanical','Rider-Waite','Botanical','Midnight','Patchwork'];
const assetUrl=path=>new URL(path,import.meta.url).href;
const cardBackUrl=assetUrl('./card-back.webp');
const app=document.querySelector('#app'),nav=document.querySelector('#navigation'),modal=document.querySelector('#modal');
const initial=()=>({version:1,deck:defaultDeck,reversals:true,readings:[],spreads:[],daily:{}});
let data=initial(),storageError=false,activeDay=localDate(),view='today',readingId=null,selected=[],search='',builder={name:'My spread',positions:['What to notice','What to try']},draftNotes='',dirty=false,toastTimer,readingPresentation='written',spreadCategory='all',spreadCount='all';
const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iconPaths={today:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',spreads:'<rect x="3" y="6" width="7" height="13" rx="1.5"/><rect x="14" y="3" width="7" height="13" rx="1.5"/>',guide:'<path d="M12 5v15M12 5C8 2 3 4 3 4v15s5-2 9 1c4-3 9-1 9-1V4s-5-2-9 1z"/>',journal:'<path d="M5 3h14v18H5zM8 7h8M8 11h8M8 15h5"/>',decks:'<rect x="7" y="3" width="13" height="17" rx="2"/><path d="M4 6v15h12M10 8h7m-7 4h7"/>',arrow:'<path d="M5 12h14m-5-5 5 5-5 5"/>',back:'<path d="M19 12H5m5-5-5 5 5 5"/>',plus:'<path d="M12 5v14M5 12h14"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',up:'<path d="m6 14 6-6 6 6"/>',down:'<path d="m6 10 6 6 6-6"/>',share:'<path d="M12 15V3m-4 4 4-4 4 4M5 11v9h14v-9"/>',check:'<path d="m5 12 4 4L19 6"/>'};
const icon=name=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]||iconPaths.today}</svg>`;
const button=(text,action,value='',cls='',extra='')=>`<button type="button" class="btn ${cls}" data-action="${action}" data-value="${escape(value)}" ${extra}>${text}</button>`;
const cardById=id=>cards.find(c=>c.id===id);
const formatDate=d=>new Date(d).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
const reading=()=>data.readings.find(r=>r.id===readingId);

function isRevealed(r,i){return !Array.isArray(r.revealed)||r.revealed.includes(i);}
function revealedCount(r){return Array.isArray(r.revealed)?r.revealed.length:r.cards.length;}
function isComplete(r){return revealedCount(r)===r.cards.length;}
function validRevealState(r){return r.revealed===undefined||(Array.isArray(r.revealed)&&r.revealed.every(i=>Number.isInteger(i)&&i>=0&&i<r.cards.length)&&new Set(r.revealed).size===r.revealed.length);}
function validReading(r){return r&&typeof r.id==='string'&&typeof r.spread==='string'&&typeof r.date==='string'&&!Number.isNaN(Date.parse(r.date))&&historicalThemeNames.includes(r.deck)&&Array.isArray(r.positions)&&r.positions.length>0&&r.positions.length<=10&&r.positions.every(p=>typeof p==='string')&&Array.isArray(r.cards)&&r.cards.length===r.positions.length&&validRevealState(r)&&r.cards.every(p=>cardById(p.id)&&typeof p.reversed==='boolean')&&typeof r.notes==='string'&&typeof r.question==='string';}
function validData(d){return d&&historicalThemeNames.includes(d.deck)&&typeof d.reversals==='boolean'&&Array.isArray(d.readings)&&d.readings.every(validReading)&&Array.isArray(d.spreads)&&d.spreads.every(s=>typeof s.id==='string'&&typeof s.name==='string'&&Array.isArray(s.positions)&&s.positions.length>0&&s.positions.length<=10&&s.positions.every(p=>typeof p==='string'&&p.trim()))&&d.daily&&typeof d.daily==='object'&&!Array.isArray(d.daily)&&Object.values(d.daily).every(validReading);}
function load(){try{const raw=localStorage.getItem(KEY);const next=raw?JSON.parse(raw):initial();if(!validData(next))throw Error('Unreadable journal');data=themeNames.includes(next.deck)?next:{...next,deck:defaultDeck};storageError=false;}catch{storageError=true;}}
function commit(change){if(storageError){toast('Your journal could not be loaded. Retry before saving.');return false;}try{const next=change(data);if(!validData(next))throw Error('Invalid reading');localStorage.setItem(KEY,JSON.stringify(next));data=next;return true;}catch{toast('Could not save. Check browser storage and try again.');return false;}}
function toast(message){clearTimeout(toastTimer);const el=document.querySelector('#toast');el.textContent=message;el.classList.add('show');toastTimer=setTimeout(()=>el.classList.remove('show'),4200);}
function symbolicFace(pull,deck='Botanical'){const c=cardById(pull.id),number=c.id.startsWith('major-')?Number(c.id.split('-')[1]):c.suit;return `<div class="card-face ${deck.toLowerCase().replace(/[^a-z]/g,'')} ${pull.reversed?'reversed':''}" aria-label="${escape(c.name)}${pull.reversed?', reversed':''}"><span class="face-number">${escape(number)}</span><span class="face-symbol" aria-hidden="true">${c.symbol}</span><div><div class="face-name">${escape(c.name)}</div><div class="face-orientation">${pull.reversed?'Reversed':'Upright'}</div></div></div>`;}
// Only request artwork for cards in the current view. Keep originals as fallbacks.
import {webCards} from './web-cards.js';
function optimizedUrl(path,width){
  const key=webCards[path];
  return assetUrl(key?'./optimized/'+key+'-'+width+'.webp':path);
}
// Visible scan rectangle [left, top, width, height] at a reference width of 405.
const scanBounds={"strength.jpg":[14,20,361,654],"justice.jpg":[14,29,366,661],"death.jpg":[29,23,358,656],"temperance.jpg":[17,32,360,633],"judgement.jpg":[21,20,357,637],"awand.jpg":[14,34,366,648],"2wand.jpg":[21,38,349,615],"3wand.jpg":[17,18,362,649],"4wand.jpg":[25,26,359,631],"5wand.jpg":[15,27,365,648],"6wand.jpg":[34,32,351,621],"7wand.jpg":[24,18,360,642],"8wand.jpg":[28,20,361,632],"9wand.jpg":[14,25,363,641],"10wand.jpg":[18,35,362,622],"pwand.jpg":[16,19,366,646],"nwand.jpg":[14,20,361,635],"qwand.jpg":[14,30,360,668],"kwand.jpg":[29,24,350,626],"acup.jpg":[17,22,367,646],"2cup.jpg":[23,19,356,635],"3cup.jpg":[14,29,361,645],"4cup.jpg":[17,30,356,630],"5cup.jpg":[19,26,364,646],"6cup.jpg":[20,18,354,632],"7cup.jpg":[14,32,360,673],"8cup.jpg":[27,33,353,631],"9cup.jpg":[25,24,358,639],"10cup.jpg":[28,18,353,628],"pcup.jpg":[23,30,365,648],"ncup.jpg":[18,32,352,649],"qcup.jpg":[15,24,363,638],"kcup.jpg":[29,18,362,631],"aswd.jpg":[19,31,362,640],"2swd.jpg":[19,36,360,626],"3swd.jpg":[17,18,371,646],"4swd.jpg":[26,18,352,636],"5swd.jpg":[14,27,362,651],"6swd.jpg":[27,36,353,619],"7swd.jpg":[17,26,367,645],"8swd.jpg":[27,22,353,630],"9swd.jpg":[14,34,361,672],"10swd.jpg":[25,33,347,648],"pswd.jpg":[15,23,371,650],"nswd.jpg":[29,18,362,631],"qswd.jpg":[22,30,360,647],"kswd.jpg":[30,30,351,625],"apent.jpg":[20,18,361,643],"2pent.jpg":[27,21,359,634],"3pent.jpg":[18,30,368,644],"4pent.jpg":[23,33,351,621],"5pent.jpg":[18,18,360,662],"6pent.jpg":[19,25,355,622],"7pent.jpg":[23,25,367,648],"8pent.jpg":[26,38,358,627],"9pent.jpg":[17,22,364,642],"10pent.jpg":[23,23,364,659],"ppent.jpg":[14,29,362,649],"npent.jpg":[22,29,356,628],"qpent.jpg":[14,25,359,641],"kpent.jpg":[26,21,352,649],"fool.jpg":[14,24,355,663],"magician.jpg":[20,18,352,649],"highpriestess.jpg":[14,39,362,635],"empress.jpg":[29,37,346,633],"emperor.jpg":[15,29,364,639],"hierophant.jpg":[23,21,362,654],"lovers.jpg":[15,26,369,652],"chariot.jpg":[14,31,358,627],"hermit.jpg":[25,20,354,624],"wheel.jpg":[14,34,363,644],"hangedman.jpg":[20,18,371,655],"devil.jpg":[22,32,348,618],"tower.jpg":[23,22,361,672],"star.jpg":[22,22,358,625],"moon.jpg":[14,27,364,651],"sun.jpg":[25,38,353,644],"world.jpg":[17,18,363,630],"back.jpg":[26,45,353,601]};
const artSizes={"../images/tarot/mdsndeck/back.png":[810,1142],"../images/tarot/mdsndeck/thefool.png":[810,1142],"../images/tarot/mdsndeck/themagician.png":[810,1142],"../images/tarot/mdsndeck/thehighpriestess.png":[810,1142],"../images/tarot/mdsndeck/theempress.png":[810,1142],"../images/tarot/mdsndeck/THEEMPEROR.png":[810,1142],"../images/tarot/mdsndeck/thehierophant.png":[810,1142],"../images/tarot/mdsndeck/thelovers.png":[810,1142],"../images/tarot/mdsndeck/thechariot.png":[810,1142],"../images/tarot/mdsndeck/strength.png":[810,1142],"../images/tarot/mdsndeck/thehermit.png":[810,1142],"../images/tarot/mdsndeck/wheeloffortune.png":[810,1142],"../images/tarot/mdsndeck/justice.png":[810,1142],"../images/tarot/mdsndeck/thehangedman.png":[810,1142],"../images/tarot/mdsndeck/death.png":[810,1142],"../images/tarot/mdsndeck/temperance.png":[810,1142],"../images/tarot/mdsndeck/thedevil.png":[810,1142],"../images/tarot/mdsndeck/thetower.png":[810,1142],"../images/tarot/mdsndeck/thestar.png":[810,1142],"../images/tarot/mdsndeck/themoon.png":[810,1142],"../images/tarot/mdsndeck/thesun.png":[810,1142],"../images/tarot/mdsndeck/judgment.png":[810,1142],"../images/tarot/mdsndeck/theworld.png":[810,1142],"../images/tarot/mdsndeck/awand.png":[810,1134],"../images/tarot/mdsndeck/2wand.png":[810,1134],"../images/tarot/mdsndeck/3wand.png":[810,1134],"../images/tarot/mdsndeck/4wand.png":[810,1134],"../images/tarot/mdsndeck/5wand.png":[810,1134],"../images/tarot/mdsndeck/6wand.png":[810,1134],"../images/tarot/mdsndeck/7wand.png":[810,1134],"../images/tarot/mdsndeck/8wand.png":[810,1134],"../images/tarot/mdsndeck/9wand.png":[810,1134],"../images/tarot/mdsndeck/10wand.png":[810,1134],"../images/tarot/mdsndeck/pwand.png":[810,1134],"../images/tarot/mdsndeck/nwand.png":[810,1134],"../images/tarot/mdsndeck/qwand.png":[810,1134],"../images/tarot/mdsndeck/kwand.png":[810,1134],"../images/tarot/mdsndeck/acup.png":[810,1134],"../images/tarot/mdsndeck/2cup.png":[810,1134],"../images/tarot/mdsndeck/3cup.png":[810,1134],"../images/tarot/mdsndeck/4cup.png":[810,1134],"../images/tarot/mdsndeck/5cup.png":[810,1134],"../images/tarot/mdsndeck/6cup.png":[810,1134],"../images/tarot/mdsndeck/7cup.png":[810,1134],"../images/tarot/mdsndeck/8cups.png":[810,1134],"../images/tarot/mdsndeck/9cup.png":[810,1134],"../images/tarot/mdsndeck/10cup.png":[810,1134],"../images/tarot/mdsndeck/pcup.png":[810,1134],"../images/tarot/mdsndeck/ncup.png":[810,1134],"../images/tarot/mdsndeck/qcup.png":[810,1134],"../images/tarot/mdsndeck/kcup.png":[810,1134],"../images/tarot/mdsndeck/aswd.png":[810,1134],"../images/tarot/mdsndeck/2swd.png":[810,1134],"../images/tarot/mdsndeck/3swd.png":[810,1134],"../images/tarot/mdsndeck/4swd.png":[810,1134],"../images/tarot/mdsndeck/5swd.png":[810,1134],"../images/tarot/mdsndeck/6swd.png":[810,1134],"../images/tarot/mdsndeck/7swd.png":[810,1134],"../images/tarot/mdsndeck/8swd.png":[810,1134],"../images/tarot/mdsndeck/9swd.png":[810,1134],"../images/tarot/mdsndeck/10swd.png":[810,1134],"../images/tarot/mdsndeck/pswd.png":[810,1134],"../images/tarot/mdsndeck/nswd.png":[810,1134],"../images/tarot/mdsndeck/qswd.png":[810,1134],"../images/tarot/mdsndeck/kswd.png":[810,1134],"../images/tarot/mdsndeck/apent.png":[810,1134],"../images/tarot/mdsndeck/2pent.png":[810,1134],"../images/tarot/mdsndeck/3pent.png":[810,1134],"../images/tarot/mdsndeck/4pent.png":[810,1134],"../images/tarot/mdsndeck/5pent.png":[810,1134],"../images/tarot/mdsndeck/6pent.png":[810,1134],"../images/tarot/mdsndeck/7pent.png":[810,1134],"../images/tarot/mdsndeck/8pent.png":[810,1134],"../images/tarot/mdsndeck/9pent.png":[810,1134],"../images/tarot/mdsndeck/10pent.png":[810,1134],"../images/tarot/mdsndeck/npent.png":[810,1134],"../images/tarot/mdsndeck/qpent.png":[810,1134],"../images/tarot/mdsndeck/kpent.png":[810,1134],"../images/tarot/minimalistbot/strength.png":[480,768],"../images/tarot/minimalistbot/justice.png":[480,768],"../images/tarot/minimalistbot/death.png":[480,768],"../images/tarot/minimalistbot/Temperance.png":[480,768],"../images/tarot/minimalistbot/judgement.png":[480,768],"../images/tarot/minimalistbot/awand.png":[480,768],"../images/tarot/minimalistbot/2wand.png":[480,768],"../images/tarot/minimalistbot/3wand.png":[480,768],"../images/tarot/minimalistbot/4wand.png":[480,768],"../images/tarot/minimalistbot/5wand.png":[480,768],"../images/tarot/minimalistbot/6wand.png":[480,768],"../images/tarot/minimalistbot/7wand.png":[480,768],"../images/tarot/minimalistbot/8wand.png":[480,768],"../images/tarot/minimalistbot/9wand.png":[480,768],"../images/tarot/minimalistbot/10wand.png":[480,768],"../images/tarot/minimalistbot/pwand.png":[480,768],"../images/tarot/minimalistbot/nwand.png":[480,768],"../images/tarot/minimalistbot/qwand.png":[480,768],"../images/tarot/minimalistbot/kwand.png":[480,768],"../images/tarot/minimalistbot/acup.png":[480,768],"../images/tarot/minimalistbot/2cup.png":[480,768],"../images/tarot/minimalistbot/3cup.png":[480,768],"../images/tarot/minimalistbot/4cup.png":[480,768],"../images/tarot/minimalistbot/5cup.png":[480,768],"../images/tarot/minimalistbot/6cup.png":[480,768],"../images/tarot/minimalistbot/7cup.png":[480,768],"../images/tarot/minimalistbot/8cup.png":[480,768],"../images/tarot/minimalistbot/9cup.png":[480,768],"../images/tarot/minimalistbot/10cup.png":[480,768],"../images/tarot/minimalistbot/pcup.png":[480,768],"../images/tarot/minimalistbot/ncup.png":[480,768],"../images/tarot/minimalistbot/qcup.png":[480,768],"../images/tarot/minimalistbot/kcup.png":[480,768],"../images/tarot/minimalistbot/aswd.png":[480,768],"../images/tarot/minimalistbot/2swd.png":[480,768],"../images/tarot/minimalistbot/3swd.png":[480,768],"../images/tarot/minimalistbot/4swd.png":[480,768],"../images/tarot/minimalistbot/5swd.png":[480,768],"../images/tarot/minimalistbot/6swd.png":[480,768],"../images/tarot/minimalistbot/7swd.png":[480,768],"../images/tarot/minimalistbot/8swd.png":[480,768],"../images/tarot/minimalistbot/9swd.png":[480,768],"../images/tarot/minimalistbot/10swd.png":[480,768],"../images/tarot/minimalistbot/pswd.png":[480,768],"../images/tarot/minimalistbot/nswd.png":[480,768],"../images/tarot/minimalistbot/qswd.png":[480,768],"../images/tarot/minimalistbot/kswd.png":[480,768],"../images/tarot/minimalistbot/apent.png":[480,768],"../images/tarot/minimalistbot/2pent.png":[480,768],"../images/tarot/minimalistbot/3pent.png":[480,768],"../images/tarot/minimalistbot/4pent.png":[480,768],"../images/tarot/minimalistbot/5pent.png":[480,768],"../images/tarot/minimalistbot/6pent.png":[480,768],"../images/tarot/minimalistbot/7pent.png":[480,768],"../images/tarot/minimalistbot/8pent.png":[480,768],"../images/tarot/minimalistbot/9pent.png":[480,768],"../images/tarot/minimalistbot/10pent.png":[480,768],"../images/tarot/minimalistbot/ppent.png":[480,768],"../images/tarot/minimalistbot/npent.png":[480,768],"../images/tarot/minimalistbot/qpent.png":[480,768],"../images/tarot/minimalistbot/kpent.png":[480,768],"../images/tarot/minimalistbot/fool.png":[810,1296],"../images/tarot/minimalistbot/magician.png":[480,768],"../images/tarot/minimalistbot/highpriestess.png":[480,768],"../images/tarot/minimalistbot/empress.png":[480,768],"../images/tarot/minimalistbot/emperor.png":[480,768],"../images/tarot/minimalistbot/hierophant.png":[480,768],"../images/tarot/minimalistbot/lovers.png":[480,768],"../images/tarot/minimalistbot/chariot.png":[480,768],"../images/tarot/minimalistbot/hermit.png":[480,768],"../images/tarot/minimalistbot/wheel.png":[480,768],"../images/tarot/minimalistbot/hangedman.png":[480,768],"../images/tarot/minimalistbot/The Devil.png":[480,768],"../images/tarot/minimalistbot/tower.png":[480,768],"../images/tarot/minimalistbot/star.png":[480,768],"../images/tarot/minimalistbot/moon.png":[480,768],"../images/tarot/minimalistbot/sun.png":[480,768],"../images/tarot/minimalistbot/world.png":[480,768]};
function scanFor(path){return path?.includes('/rwdeck/')?scanBounds[path.split('/').pop()]:null}
function cardRatio(path){
  const scan=scanFor(path);
  if(scan)return scan[2]/scan[3];
  const [width,height]=artSizes[path]||[2,3];
  return width/height;
}
function pullRatio(pull,deck){
  return cardRatio(deckCatalog[deck]?.images[cardById(pull.id).legacyId]);
}
function cardCrop(path){
  const bounds=scanFor(path);
  if(!bounds)return '';
  const [x,y,w,h]=bounds;
  return ` data-trim="scan" style="--scan-w:${40500/w}%;--scan-x:${-100*x/w}%;--scan-y:${-100*y/h}%"`;
}
function cardSource(path,width){
  const fallback=webCards[path]?' data-original="'+escape(assetUrl(path))+'"':'';
  return 'src="'+escape(optimizedUrl(path,width))+'"'+fallback+cardCrop(path);
}
document.addEventListener('error',event=>{
  const image=event.target;
  if(image.tagName==='IMG'&&image.dataset.original){
    const original=image.dataset.original;
    delete image.dataset.original;
    image.removeAttribute('srcset');
    image.src=original;
  }
},true);
function warmSpread(r){
  if(typeof Image==='undefined'||!r||navigator.connection?.saveData)return;
  const pending=r.cards.map((p,i)=>isRevealed(r,i)?null:deckCatalog[r.deck]?.images[cardById(p.id).legacyId]).filter(path=>path&&webCards[path]);
  // Keep the visible card backs and user-initiated flips ahead of background work.
  function next(){
    if(view!=='reading'||readingId!==r.id||readingPresentation!=='layout'||!pending.length)return;
    const image=new Image();
    image.fetchPriority='low';
    image.onload=image.onerror=next;
    image.src=optimizedUrl(pending.shift(),288);
  }
  next();next();
}
function face(pull,deck='Botanical',width=810,eager=false) {
  const c=cardById(pull.id),image=deckCatalog[deck]?.images[c.legacyId];
  if(!image) return symbolicFace(pull,deck);
  return `<div class="illustrated-card ${pull.reversed?'reversed':''}"><span class="card-bleed" style="--ratio:${cardRatio(image)}"><img ${cardSource(image,width)} alt="${escape(c.name)}${pull.reversed?', reversed':''}" loading="${eager?'eager':'lazy'}" decoding="async" width="400" height="600"></span><span class="illustrated-label">${escape(c.name)} · ${pull.reversed?'Reversed':'Upright'}</span></div>`;
}

function head(title,eyebrow,action=''){return `<div class="page-heading"><div>${eyebrow?`<p class="eyebrow">${eyebrow}</p>`:''}<h1>${title}</h1></div>${action}</div>`;}
function navigate(to,options={}){if(dirty&&!confirm('Leave without saving your reflection?'))return false;dirty=false;readingId=null;view=to;location.hash=to;render();if(!options.keepScroll){window.scrollTo({top:0,behavior:'instant'});app.focus({preventScroll:true});}return true;}
function openReading(id){const r=data.readings.find(x=>x.id===id);if(!r)return;if(dirty&&!confirm('Leave without saving your reflection?'))return;readingId=id;draftNotes=r.notes;dirty=false;readingPresentation=Array.isArray(r.revealed)?'layout':'written';view='reading';render();window.scrollTo({top:0,behavior:'instant'});app.focus({preventScroll:true});}
function dailyPull(){activeDay=localDate();const existing=data.daily[activeDay];if(existing){openReading(existing.id);return existing.id;}const r=makeReading({name:'Daily card',positions:['Today’s reflection']},data.deck,data.reversals);if(commit(d=>({...d,daily:{...d.daily,[activeDay]:r},readings:[r,...d.readings]}))){render();toast('Your daily card is saved in your journal.');return r.id;}return null;}
function saveNotes(){const r=reading();if(!r)return false;const next={...r,notes:draftNotes};if(commit(d=>({...d,readings:d.readings.map(x=>x.id===r.id?next:x),daily:Object.fromEntries(Object.entries(d.daily).map(([date,x])=>[date,x.id===r.id?next:x]))}))){dirty=false;const status=document.querySelector('#note-status');if(status)status.textContent='Saved on this browser';toast('Reflection saved.');return true;}return false;}

// Keep these spreads available all year; feature them during the turn of the year.
function isNewYearSeason(date=new Date()){
  const month=date.getMonth()+1,day=date.getDate();
  return (month===12&&day>=26)||(month===1&&day<=7);
}
function orderedSpreadCategories(){
  return isNewYearSeason()?[
    ...spreadCategories.filter(c=>c.id==='new-year'),
    ...spreadCategories.filter(c=>c.id!=='new-year')
  ]:spreadCategories;
}
const lightSwitch=document.querySelector('#light-switch');
const themeKey='tarot-studio-light';
function applyLight(mode){
  const night=mode==='night';
  document.documentElement.dataset.light=night?'night':'day';
  document.querySelector('meta[name="theme-color"]').content=night?'#21152e':'#ffe4d7';
  if(lightSwitch){
    lightSwitch.textContent=night?'☀':'☾';
    lightSwitch.title=night?'Switch to day mode':'Switch to night mode';
    lightSwitch.setAttribute('aria-label',lightSwitch.title);
  }
}
let preference;
try{preference=localStorage.getItem(themeKey)}catch{}
applyLight(preference||((new Date().getHours()>=19||new Date().getHours()<7)?'night':'day'));
lightSwitch?.addEventListener('click',()=>{
  const mode=document.documentElement.dataset.light==='night'?'day':'night';
  applyLight(mode);
  try{localStorage.setItem(themeKey,mode)}catch{}
});
function illustratedOptions(){
  const seasonal=isNewYearSeason();
  const options=seasonal?presets.filter(s=>s.category==='new-year'):[3,5,10].map(n=>presets.find(s=>s.category==='general'&&s.positions.length===n));
  return '<section class="ritual-options"><h2>'+(seasonal?'New Year’s spreads':'Featured spreads')+'</h2><div>'+options.map(s=>{
    const n=s.positions.length;
    return `<button type="button" data-action="choose-spread" data-value="${escape(s.id)}" aria-label="${n} cards · ${escape(s.name)}" title="${escape(s.name)}"><span aria-hidden="true" class="vignette art-${n}"></span>${n} cards</button>`;
  }).join('')+'</div></section>';
}
// Only enable tipping once a public payment link is configured.
const tipUrl='';
function tipButton(){
  if(!tipUrl)return '';
  let url;
  try{url=new URL(tipUrl)}catch{return ''}
  if(url.protocol!=='https:'||url.username||url.password)return '';
  return `<div class="studio-support"><a href="${escape(url.href)}" target="_blank" rel="noopener noreferrer" aria-label="Keep the lights on — leave an optional tip (opens in a new tab)"><span class="votive" aria-hidden="true"></span>Keep the lights on<span class="support-star" aria-hidden="true">✧</span></a></div>`;
}
function todayView(){
  const r=data.daily[localDate()],p=r?.cards[0],c=p&&cardById(p.id);
  const art=r?face(p,r.deck,810,true):'<img src="'+escape(cardBackUrl)+'" alt="" width="540" height="810">';
  const action=r?'open':'daily',id=r?escape(r.id):'';
  return `<div class="ritual"><section class="ritual-main">
    <h1>Your daily ritual</h1>
    <div class="ritual-stage"><button type="button" class="ritual-card" style="--ratio:${r?pullRatio(p,r.deck):2/3}" data-action="${action}" data-value="${id}" aria-label="${r?'Read '+escape(c.name):'Reveal my card'}">${art}</button></div>
    ${r?`<h2>${escape(c.name)} · ${p.reversed?'Reversed':'Upright'}</h2><p class="ritual-copy">${escape(meaning(p).split('\n\n').slice(-1)[0])}</p>`:''}
    ${button('<span aria-hidden="true">✦</span> '+(r?'Reflect on this card':'Reveal my card'),action,r?r.id:'','reveal-ritual')}
    ${tipButton()}
    </section><div class="ritual-links">${illustratedOptions()}
    <div class="section-bar"><h2>Go a little deeper</h2>${button('All spreads →','navigate','spreads','text')}</div>
    <div class="quick-grid">${[{name:'Past · Present · Future',id:'timeline'},{name:'Creative unblock',id:'creative'},{name:'Build your own',id:'builder'}].map(s=>`<button class="quick-card" data-action="${s.id==='builder'?'navigate':'choose-spread'}" data-value="${s.id}"><span class="quick-title">${s.name}${icon(s.id==='builder'?'plus':'arrow')}</span></button>`).join('')}</div>
    <p class="ritual-date">${new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</p></div></div>`;
}
function allSpreads(){return [...presets,...data.spreads.map(s=>({...s,category:'custom',layout:'grid'}))];}
function countOptions(spreads){return [...new Set(spreads.map(s=>s.positions.length))].sort((a,b)=>a-b).map(String);}
function layoutFor(sp){
  const n=sp.positions.length,kind=sp.layout;
  if(kind==='celtic'&&n===10)return 'celtic';
  if(kind==='triangle3'&&n===3)return 'triangle3';
  if(['cross5','bridge5','fork5'].includes(kind)&&n===5)return kind;
  if(kind==='paired10'&&n===10)return 'paired10';
  return 'grid';
}
function spreadGlyph(s){
  const count=s.positions.length,kind=layoutFor(s),cols=count<=3?count:count===4?2:Math.min(5,count);
  return `<div class="library-preview ${kind==='celtic'?'preview-celtic':'layout-'+kind}" style="--preview-columns:${cols}" aria-hidden="true">${s.positions.map((_,i)=>`<span class="preview-card">${i+1}</span>`).join('')}</div>`;
}
function spreadLibraryCard(s){
  const n=s.positions.length;
  return `<article class="panel spread-library-card"><div class="spread-library-summary">${spreadGlyph(s)}<div><p class="eyebrow">${n} ${n===1?'card':'cards'}</p><h3>${escape(s.name)}</h3>${s.description?`<p class="spread-description">${escape(s.description)}</p>`:''}</div></div><details class="spread-positions"><summary>Card positions</summary><ol>${s.positions.map(p=>`<li>${escape(p)}</li>`).join('')}</ol></details>${button('Use this spread →','choose-spread',s.id,'secondary full',`aria-label="Use ${escape(s.name)} spread"`)}</article>`;
}
function filterChip(label,action,value,active){
  return `<button type="button" class="spread-filter-chip ${active?'active':''}" data-action="${action}" data-value="${escape(value)}" aria-pressed="${active}">${escape(label)}</button>`;
}
function setSpreadFilter(action,value){
  const all=allSpreads();
  if(action==='filter-category'){
    if(value!=='all'&&!spreadCategories.some(c=>c.id===value))return;
    spreadCategory=value;
    const visible=all.filter(s=>value==='all'||s.category===value);
    if(spreadCount!=='all'&&!countOptions(visible).includes(spreadCount))spreadCount='all';
  }else{
    const visible=all.filter(s=>spreadCategory==='all'||s.category===spreadCategory);
    if(value!=='all'&&!countOptions(visible).includes(value))return;
    spreadCount=value;
  }
  render();app.querySelector(`[data-action="${action}"][data-value="${value}"]`)?.focus({preventScroll:true});
}
function spreadsView(){
  const all=allSpreads(),categoryItems=all.filter(s=>spreadCategory==='all'||s.category===spreadCategory);
  const lengths=countOptions(categoryItems);
  const found=categoryItems.filter(s=>spreadCount==='all'||String(s.positions.length)===spreadCount);
  const groups=orderedSpreadCategories().filter(c=>(spreadCategory==='all'||c.id===spreadCategory)&&found.some(s=>s.category===c.id));
  const categoryFilters=[{id:'all',name:'All spreads'},...orderedSpreadCategories()];
  return head('A spread for the moment','SPREADS',button(`${icon('plus')} Build a spread`,'navigate','builder','secondary'))+`<section class="spread-filters" aria-label="Filter spreads"><div class="spread-filter-row"><p class="filter-label">Category</p><div class="spread-filter-chips">${categoryFilters.map(c=>filterChip(c.name,'filter-category',c.id,spreadCategory===c.id)).join('')}</div></div><div class="spread-filter-row"><p class="filter-label">Card count</p><div class="spread-filter-chips">${filterChip('Any length','filter-count','all',spreadCount==='all')}${lengths.map(n=>filterChip(`${n} ${n==='1'?'card':'cards'}`,'filter-count',n,spreadCount===n)).join('')}</div></div></section><p class="spread-result-count" role="status" aria-live="polite">${found.length} ${found.length===1?'spread':'spreads'}</p>${groups.length?groups.map(c=>`<section class="spread-category-section"><h2>${escape(c.name)}</h2><div class="spread-library-grid">${found.filter(s=>s.category===c.id).map(spreadLibraryCard).join('')}</div></section>`).join(''):`<section class="empty"><h2>${spreadCategory==='custom'?'Your custom spreads will appear here':'No matching spreads'}</h2>${spreadCategory==='custom'?button('Build a spread','navigate','builder'):button('Show all spreads','filter-category','all','secondary')}</section>`}`;
}
function builderView(){return button(`${icon('back')} Spreads`,'navigate','spreads','text back-link')+head('Make it your own','SPREAD BUILDER')+`<form id="builder-form" class="builder"><div class="field"><label class="field-label" for="spread-name">Spread name</label><input id="spread-name" data-field="builder-name" maxlength="80" required value="${escape(builder.name)}" placeholder="A name for your spread"></div><div class="section-bar"><h2>Card positions</h2><span class="muted">${builder.positions.length} of 10</span></div><p class="muted">Give each card a question or role. The order here is the order you’ll draw.</p>${builder.positions.map((p,i)=>`<div class="position-editor"><span class="position-number">${i+1}</span><input aria-label="Position ${i+1}" data-field="position" data-index="${i}" maxlength="100" required value="${escape(p)}" placeholder="What should this card explore?"><div class="position-controls"><button type="button" class="icon-btn" data-action="position-up" data-value="${i}" aria-label="Move position ${i+1} up" ${i===0?'disabled':''}>${icon('up')}</button><button type="button" class="icon-btn" data-action="position-down" data-value="${i}" aria-label="Move position ${i+1} down" ${i===builder.positions.length-1?'disabled':''}>${icon('down')}</button><button type="button" class="icon-btn" data-action="position-remove" data-value="${i}" aria-label="Remove position ${i+1}" ${builder.positions.length===1?'disabled':''}>${icon('close')}</button></div></div>`).join('')}<div class="row space-between">${button(`${icon('plus')} Add position`,'position-add','','secondary',builder.positions.length===10?'disabled':'')}<button class="btn" type="submit">Save spread ${icon('check')}</button></div></form>`;}
function guideEntries(query){const found=cards.filter(c=>`${c.name} ${c.keywords}`.toLowerCase().includes(query.toLowerCase()));return found.length?found.map(c=>`<details class="guide-entry"><summary><div><h3>${escape(c.name)}</h3><p class="muted">${escape(c.suit)}</p></div>${icon('plus')}</summary><p class="keywords">${escape(c.keywords)}</p><p><strong>Upright</strong><br>${escape(c.upright)}</p><p><strong>Reversed</strong><br>${escape(c.reversed)}</p></details>`).join(''):`<div class="empty"><h2>No cards found</h2><p>Try a card name, a suit, or a theme like “creativity.”</p></div>`;}
function guideView(){return head('Get to know the cards','THE GUIDE')+`<div class="search-row"><label class="field-label" for="guide-search">Find a card</label><input type="search" id="guide-search" data-field="search" value="${escape(search)}" placeholder="Try The Star, Cups, or creativity" aria-controls="guide-results"></div><p class="quiet-banner">78 cards, upright and reversed. Explore the full written guide and bring your own perspective.</p><div class="guide-list" id="guide-results">${guideEntries(search)}</div><p class="quiet-banner">Written interpretations offer perspective and reflection, not certainty.</p>`;}
function journalView(){return head('Your moments, collected','JOURNAL')+`<div class="journal-tools"><p class="muted">${data.readings.length} saved ${data.readings.length===1?'reading':'readings'} · Stored in this browser</p>${button(`Compare selected (${selected.length}/2)`,'compare','','secondary',selected.length!==2?'disabled':'')}</div>${data.readings.length?`<div class="journal-list">${data.readings.map(r=>`<article class="panel journal-card ${selected.includes(r.id)?'selected':''}"><div><p class="eyebrow">${formatDate(r.date)} · ${escape(deckLabel(r.deck))}</p><h2>${escape(r.spread)}</h2></div><p class="card-names">${isComplete(r)?r.cards.map(p=>escape(cardById(p.id).name)+(p.reversed?' ↧':'')).join(' · '):`${revealedCount(r)} of ${r.cards.length} cards revealed · Resume your reading`}</p><div class="row space-between">${button('Open reading →','open',r.id,'text')}<label class="check-label"><input type="checkbox" data-field="select-reading" value="${escape(r.id)}" ${selected.includes(r.id)?'checked':''} ${!isComplete(r)?'disabled':''}>Compare</label></div></article>`).join('')}</div>`:`<section class="empty"><span aria-hidden="true">✧</span><h2>Your story starts with a card</h2><p>Draw a daily card or try a spread. Your readings and reflections will find their home here.</p>${button('Pull today’s card','navigate','today')}</section>`}<p class="quiet-banner">Readings stay on this device and browser. Clearing browser data can remove them. Use Account &amp; sharing to save private cloud copies and share selected readings once accounts are connected.</p>`;}
function cardBackFor(deck){const back=deckCatalog[deck]?.back;return back?cardSource(back,288):`src="${escape(cardBackUrl)}"`;}
function isCeltic(r){return r.cards.length===10&&(r.layoutType==='celtic'||r.layoutId==='cross'||(!r.layoutId&&r.spread==='Celtic Cross'&&r.positions.every((p,i)=>p===presets.find(s=>s.id==='cross').positions[i])));}
function spreadFront(pull,deck){
  const c=cardById(pull.id),image=deckCatalog[deck]?.images[c.legacyId];
  return image?`<span class="card-bleed ${pull.reversed?'turned':''}"><img class="spread-face-image" ${cardSource(image,288)} alt="" decoding="async"></span>`:`<span class="spread-symbolic ${pull.reversed?'is-reversed':''}"><span>${c.symbol}</span><small>${escape(c.name)}</small></span>`;
}
function spreadTapLabel(r,i){
  const position=`Position ${i+1}: ${r.positions[i]}`;
  if(!isRevealed(r,i))return `${position}. Tap to reveal.`;
  const p=r.cards[i],c=cardById(p.id);
  return `${position}. ${c.name}, ${p.reversed?'reversed':'upright'}. Tap for meaning.`;
}
function spreadTile(r,i){
  const revealed=isRevealed(r,i),p=r.cards[i];
  return `<button type="button" class="spread-tile spread-tile-${i+1}${revealed?' is-revealed':''}" style="--ratio:${pullRatio(p,r.deck)}" data-action="spread-tap" data-value="${i}" data-card-index="${i}" aria-label="${escape(spreadTapLabel(r,i))}"><span class="spread-rotator" aria-hidden="true"><span class="spread-flipper"><span class="spread-side spread-back"><img ${cardBackFor(r.deck)} alt="" decoding="async"></span><span class="spread-side spread-front">${revealed?spreadFront(p,r.deck):''}</span></span></span><span class="spread-number" aria-hidden="true">${i+1}</span></button>`;
}
function positionStatus(r,i){const p=r.cards[i];return isRevealed(r,i)?`${cardById(p.id).name}${p.reversed?' · Reversed':''} · View meaning`:'Tap to reveal';}
function spreadLayout(r){
  const cross=isCeltic(r),count=r.cards.length,cols=count<=3?count:count===4?2:Math.min(5,count),kind=layoutFor({positions:r.positions,layout:r.layoutType??presets.find(s=>s.id===r.layoutId)?.layout});
  return `<section class="spread-layout-panel" aria-label="Interactive spread layout"><div class="spread-instructions"><p>Tap a face-down card to turn it over. Tap a revealed card again to read its meaning.</p><p id="reveal-progress" role="status" aria-live="polite">${revealedCount(r)} of ${count} revealed</p></div><div class="spread-table"><div class="spread-board ${cross?'celtic-board':`ordered-board layout-${kind==='celtic'?'grid':kind}`}" id="spread-board" tabindex="-1" role="group" aria-label="${cross?'Celtic Cross card layout':'Card layout'}" style="--columns:${cols};--mobile-columns:${Math.min(3,cols)}">${r.cards.map((_,i)=>spreadTile(r,i)).join('')}</div><div class="spread-position-key"><h2>Card positions</h2><ol>${r.positions.map((p,i)=>`<li><button type="button" class="spread-position" data-action="spread-tap" data-value="${i}" data-position-index="${i}" aria-label="${escape(spreadTapLabel(r,i))}"><span class="position-index" aria-hidden="true">${i+1}</span><span><strong>${escape(p)}</strong><small class="position-status">${escape(positionStatus(r,i))}</small></span></button></li>`).join('')}</ol></div></div></section>`;
}
function saveRevealProgress(r,revealed){
  const next={...r,revealed};
  return commit(d=>({...d,readings:d.readings.map(x=>x.id===r.id?next:x),daily:Object.fromEntries(Object.entries(d.daily).map(([date,x])=>[date,x.id===r.id?next:x]))}));
}
function cardMeaningDialog(r,i){
  const p=r.cards[i],c=cardById(p.id);
  modal.innerHTML=`<div class="modal-head"><div><p class="eyebrow">${i+1} · ${escape(r.positions[i])}</p><h2 id="modal-title">${escape(c.name)}</h2></div><button type="button" class="icon-btn" data-action="close-modal" aria-label="Close">${icon('close')}</button></div><div class="card-meaning-content"><div class="meaning-art">${face(p,r.deck,810,true)}</div><div><p class="meaning-orientation">${p.reversed?'Reversed':'Upright'}</p><p class="keywords">${escape(c.keywords)}</p><p class="meaning-description">${escape(meaning(p))}</p></div></div>`;
  if(!modal.open)modal.showModal();
}
function writtenButtonText(r){return isComplete(r)?'View written reading':'Reveal all & view written reading';}
function tapSpreadCard(i){
  const r=reading();
  if(view!=='reading'||readingPresentation!=='layout'||!r||!Number.isInteger(i)||i<0||i>=r.cards.length)return;
  if(isRevealed(r,i)){cardMeaningDialog(r,i);return;}
  if(!saveRevealProgress(r,[...r.revealed,i].sort((a,b)=>a-b)))return;
  const next=reading(),tile=app.querySelector(`[data-card-index="${i}"]`),key=app.querySelector(`[data-position-index="${i}"]`);
  if(tile){tile.querySelector('.spread-front').innerHTML=spreadFront(next.cards[i],next.deck);tile.setAttribute('aria-label',spreadTapLabel(next,i));tile.classList.add('is-revealed');}
  if(key){key.setAttribute('aria-label',spreadTapLabel(next,i));key.querySelector('.position-status').textContent=positionStatus(next,i);}
  document.querySelector('#reveal-progress').textContent=`${revealedCount(next)} of ${next.cards.length} revealed`;
  const toggle=document.querySelector('#written-toggle');
  if(toggle)toggle.textContent=writtenButtonText(next);
  const share=document.querySelector('#reading-share');
  if(share)share.disabled=!isComplete(next);
}
function showWrittenReading(){
  const r=reading();if(!r)return;
  if(!isComplete(r)&&!saveRevealProgress(r,r.cards.map((_,i)=>i)))return;
  readingPresentation='written';render();
  app.querySelector('.reading-grid')?.focus({preventScroll:true});
}
function writtenReading(r){return `<div class="reading-grid ${r.cards.length===1?'single':''}" tabindex="-1">${r.cards.map((p,i)=>`<article class="reading-item">${r.cards.length===1?face(p,r.deck):''}<p class="eyebrow">${i+1} · ${escape(r.positions[i])}</p>${r.cards.length!==1?face(p,r.deck):''}<h3>${escape(cardById(p.id).name)}</h3><p class="keywords">${escape(cardById(p.id).keywords)}</p><p>${escape(meaning(p))}</p></article>`).join('')}</div>`;}
function reflectionView(){return `<div class="panel builder"><div class="section-bar" style="margin-top:0"><h2>Your perspective</h2><span class="muted" id="note-status">${dirty?'Unsaved changes':'Private reflection'}</span></div><label class="field-label" for="reading-notes">What resonates? What do you see differently?</label><textarea id="reading-notes" data-field="notes" placeholder="Leave a little note for your future self…">${escape(draftNotes)}</textarea><div class="row space-between" style="margin-top:15px"><p class="muted">Your question and notes aren’t included when sharing.</p>${button('Save reflection','save-notes')}</div></div>`;}
function readingView(){
 const r=reading();if(!r)return journalView();
 const hasLayout=r.spread!=='Daily card'||!!r.layoutId;
 const layout=hasLayout&&readingPresentation==='layout';
 const actions=button(icon('share')+' Share','share',r.id,'secondary','id="reading-share" '+(!isComplete(r)?'disabled':''));
 const toggle=hasLayout?`<div class="reading-view-switch">${button(layout?writtenButtonText(r):'View card layout',layout?'show-written':'show-layout','','secondary small',layout?'id="written-toggle"':'')}</div>`:'';
 return button(`${icon('back')} Journal`,'navigate','journal','text back-link')+head(escape(r.spread),`${formatDate(r.date)} · ${escape(deckLabel(r.deck))}`,actions)+`${r.question?`<p class="reading-question">${escape(r.question)}</p>`:''}${toggle}`+(layout?spreadLayout(r):writtenReading(r))+reflectionView()+tipButton();
}
function compareView(){const pair=selected.map(id=>data.readings.find(r=>r.id===id)).filter(r=>r&&isComplete(r));if(pair.length!==2)return journalView();const stats=compare(...pair);return button(`${icon('back')} Journal`,'navigate','journal','text back-link')+head('Two perspectives','COMPARE READINGS')+`<div class="notice"><strong>${stats.common.length?'Cards in common: '+stats.common.map(escape).join(', '):'A different set of cards in each reading.'}</strong><br>${stats.samePositions?'The same spread positions make it easier to notice what changed.':'These spreads have different positions. Compare cards and suit counts rather than treating their positions as equivalent.'}</div><div class="comparison-grid">${pair.map((r,j)=>`<section class="panel"><p class="eyebrow">${j?'SECOND':'FIRST'} READING · ${formatDate(r.date)}</p><h2>${escape(r.spread)}</h2>${r.cards.map((p,i)=>`<div class="comparison-entry"><p class="position-label">${i+1} · ${escape(r.positions[i])}</p><h3>${escape(cardById(p.id).name)}</h3><p>${p.reversed?'Reversed':'Upright'} · ${escape(meaning(p))}</p></div>`).join('')}<div class="suit-list">${Object.entries(j?stats.suitsB:stats.suitsA).map(([s,n])=>`<span>${escape(s)} · ${n}</span>`).join('')}</div></section>`).join('')}</div>`;}
function decksView(){return button(icon('back')+' Back to Tarot Studio','navigate','today','text back-link')+head('Set the mood','YOUR DECK')+`<div class="deck-grid">${themeNames.map(name=>`<article class="panel deck-panel ${data.deck===name?'selected':''}"><div class="deck-preview">${face({id:'major-17',reversed:false},name,288)}</div><h3>${escape(deckLabel(name))}</h3><p>${escape(deckDescriptions[name])}</p>${button(data.deck===name?icon('check')+' Selected':'Choose deck','choose-deck',name,data.deck===name?'full':'secondary full')}</article>`).join('')}</div><p class="quiet-banner">Choose the artwork you prefer. All decks share the same written card meanings, and previous readings keep the deck you originally used.</p><div class="settings-line"><div><h3>Include reversed cards</h3><p>Let cards appear upright or reversed in future draws.</p></div><label class="switch"><input type="checkbox" data-field="reversals" aria-label="Include reversed cards" role="switch" ${data.reversals?'checked':''}></label></div><div class="deck-return">${button('Return to Tarot Studio '+icon('arrow'),'navigate','today')}</div>`;}
function render(){const active=view==='builder'?'spreads':['reading','compare'].includes(view)?'journal':view;nav.className='nav';nav.innerHTML=['today','spreads','guide','journal','decks'].map(t=>`<a href="#${t}" data-action="navigate" data-value="${t}" class="${active===t?'active':''}" ${active===t?'aria-current="page"':''}>${icon(t)}<span>${t[0].toUpperCase()+t.slice(1)}</span></a>`).join('');document.querySelector('#deck-label').textContent=deckLabel(data.deck);document.title=`Tarot Studio — ${view==='reading'?'Your reading':view[0].toUpperCase()+view.slice(1)}`;if(storageError){app.innerHTML=`<section class="empty"><h1>Your journal couldn’t be opened</h1><p>Your stored data hasn’t been cleared. Check that browser storage is available, then try again.</p>${button('Try again','retry')}</section>`;return;}const views={today:todayView,spreads:spreadsView,builder:builderView,guide:guideView,journal:journalView,reading:readingView,compare:compareView,decks:decksView};app.innerHTML=`<div class="fade-in">${(views[view]||todayView)()}</div>`;if(view==='reading'&&readingPresentation==='layout')warmSpread(reading());}
function chooseSpread(id){const sp=[...presets,...data.spreads].find(s=>s.id===id);if(!sp)return;modal.innerHTML=`<form id="draw-form" data-spread="${escape(id)}"><div class="modal-head"><div><p class="eyebrow">${sp.positions.length} CARDS · ${escape(deckLabel(data.deck))}</p><h2 id="modal-title">${escape(sp.name)}</h2></div><button type="button" class="icon-btn" data-action="close-modal" aria-label="Close">${icon('close')}</button></div><p class="muted">Bring a question, or leave this open and see what comes up.</p><label class="field-label" for="reading-question">Your question <span class="muted">(optional)</span></label><textarea id="reading-question" name="question" maxlength="2000" placeholder="What would I like a little clarity on?"></textarea><p class="muted" style="margin-top:10px">Your question is private and stays out of shared summaries.</p><fieldset class="reading-format"><legend>How would you like to reveal your cards?</legend><label><input type="radio" name="presentation" value="layout" checked><span><strong>Interactive layout</strong><small>Turn each card over yourself.</small></span></label><label><input type="radio" name="presentation" value="written"><span><strong>Written reading</strong><small>See all cards and their meanings at once.</small></span></label></fieldset><button type="submit" class="btn full">Draw ${sp.positions.length} cards ${icon('arrow')}</button></form>`;modal.showModal();}
async function shareReading(id){const r=data.readings.find(x=>x.id===id);if(!r)return;if(!isComplete(r)){toast('Reveal every card before sharing this reading.');return;}const text=shareText(r);try{if(navigator.share){await navigator.share({title:r.spread,text});return;}if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);toast('Card summary copied. Private notes weren’t included.');return;}}catch(e){if(e.name==='AbortError')return;}modal.innerHTML=`<div class="modal-head"><h2 id="modal-title">Share your cards</h2><button class="icon-btn" data-action="close-modal" aria-label="Close">${icon('close')}</button></div><p class="muted">Copy this summary. Your private question and notes are not included.</p><textarea readonly id="share-summary" aria-label="Card summary">${escape(text)}</textarea>`;modal.showModal();document.querySelector('#share-summary').select();}
function saveSpread(){if(!builder.name.trim()||builder.positions.some(p=>!p.trim())){toast('Name your spread and each position first.');return false;}const sp={id:`custom-${Date.now()}-${Math.random().toString(36).slice(2,6)}`,name:builder.name.trim(),positions:builder.positions.map(p=>p.trim())};if(commit(d=>({...d,spreads:[...d.spreads,sp]}))){builder={name:'My spread',positions:['What to notice','What to try']};spreadCategory='custom';spreadCount='all';navigate('spreads');toast('Your custom spread is ready.');return true;}return false;}
document.addEventListener('click',e=>{const target=e.target.closest('[data-action]');if(!target)return;e.preventDefault();const action=target.dataset.action,v=target.dataset.value;switch(action){case'navigate':navigate(v);break;case'daily':dailyPull();break;case'open':openReading(v);break;case'spread-tap':tapSpreadCard(Number(v));break;case'show-layout':readingPresentation='layout';render();document.querySelector('#spread-board')?.focus({preventScroll:true});break;case'show-written':showWrittenReading();break;case'choose-spread':chooseSpread(v);break;case'filter-category':case'filter-count':setSpreadFilter(action,v);break;case'close-modal':modal.close();break;case'save-notes':saveNotes();break;case'share':shareReading(v);break;case'compare':if(selected.length===2){view='compare';render();window.scrollTo({top:0,behavior:'instant'});}break;case'choose-deck':if(themeNames.includes(v)&&commit(d=>({...d,deck:v}))){render();toast(`${deckLabel(v)} selected for your next reading.`);}break;case'position-add':if(builder.positions.length<10){builder.positions.push('');render();const fields=app.querySelectorAll('[data-field="position"]');fields[fields.length-1]?.focus();}break;case'position-remove':if(builder.positions.length>1){builder.positions.splice(Number(v),1);render();}break;case'position-up':case'position-down':{const i=Number(v),j=i+(action==='position-up'?-1:1);if(j>=0&&j<builder.positions.length){[builder.positions[i],builder.positions[j]]=[builder.positions[j],builder.positions[i]];render();app.querySelector(`[data-field="position"][data-index="${j}"]`)?.focus();}break;}case'retry':load();render();break;}});
document.addEventListener('input',e=>{const el=e.target;switch(el.dataset.field){case'search':search=el.value;document.querySelector('#guide-results').innerHTML=guideEntries(search);break;case'builder-name':builder.name=el.value;break;case'position':builder.positions[Number(el.dataset.index)]=el.value;break;case'notes':draftNotes=el.value;dirty=draftNotes!==(reading()?.notes||'');document.querySelector('#note-status').textContent=dirty?'Unsaved changes':'Saved on this browser';break;}});
document.addEventListener('change',e=>{const el=e.target;if(el.dataset.field==='reversals'){if(commit(d=>({...d,reversals:el.checked})))toast(el.checked?'Reversed cards included.':'Only upright cards for future draws.');else el.checked=data.reversals;}if(el.dataset.field==='select-reading'){if(el.checked){if(selected.length===2){el.checked=false;toast('Unselect one reading to choose another.');return;}selected.push(el.value);}else selected=selected.filter(id=>id!==el.value);render();}});
document.addEventListener('submit',e=>{if(e.target.id==='builder-form'){e.preventDefault();saveSpread();}if(e.target.id==='draw-form'){e.preventDefault();const sp=[...presets,...data.spreads].find(s=>s.id===e.target.dataset.spread);if(!sp)return;const form=new FormData(e.target),q=form.get('question').toString().trim(),r={...makeReading(sp,data.deck,data.reversals,q),layoutId:sp.id,layoutType:layoutFor(sp),...(form.get('presentation')==='written'?{}:{revealed:[]})};if(commit(d=>({...d,readings:[r,...d.readings]}))){modal.close();openReading(r.id);}}});
window.addEventListener('hashchange',()=>{const next=location.hash.slice(1);if(['today','spreads','builder','guide','journal','decks'].includes(next)&&next!==view)navigate(next);});
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
// Keep a second open tab from overwriting a more recent journal.
window.addEventListener('storage',e=>{if(e.key===KEY){load();selected=selected.filter(id=>data.readings.some(r=>r.id===id));if(!dirty)render();else toast('The journal changed in another tab. Your draft is still here.');}});
function updateMoonPhase(){
  const line=document.querySelector('#moon-phase');
  if(!line)return;
  const phase=moonPhase();
  document.querySelector('#moon-phase-icon').textContent=phase.icon;
  document.querySelector('#moon-phase-label').textContent=phase.name;
  line.hidden=false;
}
function checkDay(){updateMoonPhase();if(localDate()!==activeDay){activeDay=localDate();if(view==='today'||view==='spreads')render();}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkDay();});setInterval(checkDay,30000);
updateMoonPhase();load();const start=location.hash.slice(1);if(['today','spreads','builder','guide','journal','decks'].includes(start))view=start;render();

// Feature-detected agent access reuses the same actions and state as the UI.
if(document.modelContext?.registerTool){const lifetime=new AbortController();const context=document.modelContext;const tools=[
{name:'get_tarot_studio_summary',title:'Read tarot studio summary',description:'Read the selected theme and local journal counts, without private notes or questions.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true},execute(input){if(!input||typeof input!=='object'||Object.keys(input).length)throw Error('Expected an empty object.');return {deck:deckLabel(data.deck),readingCount:data.readings.length,customSpreadCount:data.spreads.length,hasDailyCard:!!data.daily[localDate()]};}},
{name:'reveal_daily_tarot_card',title:'Reveal today’s tarot card',description:'Draw and save today’s card locally, or open the existing daily reading without drawing again.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:false},execute(input){if(!input||typeof input!=='object'||Object.keys(input).length)throw Error('Expected an empty object.');if(dirty)throw Error('Save the current reflection before drawing.');view='today';readingId=null;const id=dailyPull();if(!id)throw Error('Could not save the daily card.');const r=data.readings.find(x=>x.id===id);return {readingId:id,card:cardById(r.cards[0].id).name,reversed:r.cards[0].reversed};}}
];for(const tool of tools){try{Promise.resolve(context.registerTool(tool,{signal:lifetime.signal})).catch(()=>{});}catch{}}window.addEventListener('pagehide',()=>lifetime.abort(),{once:true});}

// Load optional account features without blocking the free local app.
import('./accounts.js').then(({installAccounts})=>installAccounts({readings:()=>structuredClone(data.readings.filter(isComplete))})).catch(()=>toast('Account tools could not load. Your local journal is still available.'));
