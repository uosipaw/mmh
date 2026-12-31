// Lightweight lunar calendar calculation (no network requests or location access).
// Dominant elongation terms from WeatherLink Application Note 28:
// https://www.novalynx.com/manuals/wrm_apnote28.pdf
// Additional lunar longitude corrections: https://www.dam.brown.edu/people/mumford/beyond/papers/2018b--Eclipses-ShouShiLi.pdf
// This is a daily phase estimate, not a precision astronomical ephemeris.
const PHASE_NAMES=["New Moon","Waxing Crescent","First Quarter","Waxing Gibbous","Full Moon","Waning Gibbous","Last Quarter","Waning Crescent"];
const PHASE_ICONS=["🌑","🌒","🌓","🌔","🌕","🌖","🌗","🌘"];
const SIN = degrees => Math.sin(degrees*Math.PI/180);
const J2000 = Date.UTC(2000,0,1,12);
const dayMilliseconds=86400000;

function elongation(date){
  const d=(date.getTime()-J2000)/dayMilliseconds;
  const D=297.8501921+12.19074911*d;
  const M=357.52911+0.985600281*d;
  const L=134.9633964+13.06499295*d;
  const F=93.272095+13.22935024*d;
  return D+6.289*SIN(L)-2.100*SIN(M)+1.274*SIN(2*D-L)+0.658*SIN(2*D)
    +0.214*SIN(2*L)-0.114*SIN(2*F)-0.020*SIN(2*M);
}

export function moonPhase(date=new Date()){
  // Classify primary phases on the observer's local calendar date rather than
  // labeling them for several days. Between those dates, use the waxing or
  // waning interval. Construct the next midnight with calendar arithmetic for DST.
  const start=new Date(date.getFullYear(),date.getMonth(),date.getDate());
  const next=new Date(date.getFullYear(),date.getMonth(),date.getDate()+1);
  const end=new Date(next.getTime()-1);
  const before=Math.floor(elongation(start)/90);
  const after=Math.floor(elongation(end)/90);
  let index;
  if(after>before){
    index=((after%4+4)%4)*2;
  }else{
    index=((before%4+4)%4)*2+1;
  }
  return {name:PHASE_NAMES[index],icon:PHASE_ICONS[index]};
}
