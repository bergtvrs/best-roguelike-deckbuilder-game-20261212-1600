// Seeded RNG (mulberry32): same seed = same map, foes, drafts and screenshot scenes.
export function createRandom(seed){let a=(seed|0)||1;return function(){a=(a+0x6d2b79f5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
export function shuffle(rng,arr){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function pick(rng,arr){return arr[Math.floor(rng()*arr.length)];}
export function randInt(rng,lo,hi){return lo+Math.floor(rng()*(hi-lo+1));}
