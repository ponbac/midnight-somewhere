const Y=2027;
const fmtCache={};
const parts=(tz,ms)=>{const f=fmtCache[tz]??=new Intl.DateTimeFormat('en-GB',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'});const o={};for(const p of f.formatToParts(ms))o[p.type]=+p.value;return o};
const offset=(tz,ms)=>{const p=parts(tz,ms);return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)-Math.floor(ms/1000)*1000};
export function midnight(tz){const l=Date.UTC(Y,0,1);let u=l-offset(tz,l);return l-offset(tz,u)}
export const clockAt=(tz,ms,sec=false)=>{const p=parts(tz,ms);const z=n=>String(n).padStart(2,'0');return z(p.hour)+':'+z(p.minute)+(sec?':'+z(p.second):'')};
export const localTz=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
// Always derived from the real clock, so sleeping tabs come back right. ?t=…&speed=… rehearses.
const q=new URLSearchParams(location.search);const t0=Date.now();const start=q.get('t')?Date.parse(q.get('t')):null;const speed=+(q.get('speed')||1);
let shift=0;export const rehearsal=start!=null;
export const now=()=>(start==null?Date.now():start+(Date.now()-t0)*speed)+shift;
export const jump=ms=>{shift+=ms-now()};
export const left=ms=>{let s=Math.max(0,Math.ceil(ms/1000));const h=Math.floor(s/3600),m=Math.floor(s%3600/60);s%=60;const z=n=>String(n).padStart(2,'0');return h?`${h}:${z(m)}:${z(s)}`:`${z(m)}:${z(s)}`};
export const about=ms=>{const m=Math.round(Math.abs(ms)/6e4);if(m<1)return'moments';const h=Math.floor(m/60),r=m%60;return h?(r?`${h} h ${r} min`:`${h} h`):`${m} min`};
