const mods=import.meta.glob(['./*.js','!./meta.js','!./index.js']);
const DEFS={};export const ready=Promise.allSettled(Object.values(mods).map(f=>f().then(m=>Object.assign(DEFS,m.default)))).then(r=>{const lost=r.filter(x=>x.reason);
 // A page that is about to load itself again (index.html) stays on the loading screen; after five tries the plain scene has to do.
 if(lost.length&&window.__again?.())return new Promise(()=>{});
 lost.forEach(x=>console.warn('scene pack skipped',x.reason))});
const plain={ground:'#4A5A8A',wear:'mild',reg:'mix',people:[{kid:1,act:'jump'},{act:'dance'},{act:'cheer'},{act:'toast',pr:'glass'},{act:'wave'},{act:'spark',pr:'spark'}],build(b,k){const c=['#A44A3A','#2F7F86','#6B4B8E','#C58B4E','#3F5E9A'];for(let i=0;i<8;i++)k.house(b,-6.2+i*1.75,-3.6-(i%2)*.8,1.5,1.7+((i*7)%5)*.4,1.3,c[i%5],'#26345E',i%2?'hip':'tri',{lit:.7});k.bulbs(b,-6,6,3.9,-1.2,22,.7)}};
export const defOf=id=>DEFS[id]||plain;
