// Branching room map: 3 acts x 8 floors. Floor 8 is the act boss; paths only move upward,
// so every route ends the act — the map literally ends the run at the Crown of Smoke.
import { GAME } from './config.js';
const KINDS=['battle','battle','battle','battle','rest','shop','event','treasure'];
export function buildActMap(rng,act){
  const floors=[];
  for(let f=0;f<GAME.floorsPerAct;f++){
    if(f===GAME.floorsPerAct-1){floors.push([{id:`${act}-7-0`,floor:f,col:1,kind:act===3?'boss':'elite',x:50,y:7,next:[]}]);continue;}
    const n=f===0?2:2+Math.floor(rng()*2);const row=[];
    for(let i=0;i<n;i++){
      let kind=f===0?'battle':KINDS[Math.floor(rng()*KINDS.length)];
      if(f===5&&i===0)kind='rest'; if(f===3&&i===n-1)kind='elite';
      row.push({id:`${act}-${f}-${i}`,floor:f,col:i,kind,x:n===1?50:24+i*(52/(n-1))+(f%2?4:-4),y:91-f*11.6,next:[]});
    }
    floors.push(row);
  }
  for(let f=0;f<floors.length-1;f++)for(const node of floors[f]){
    const below=floors[f+1];
    const sorted=[...below].sort((a,b)=>Math.abs(a.x-node.x)-Math.abs(b.x-node.x));
    node.next=[sorted[0].id]; if(sorted[1]&&rng()<.55)node.next.push(sorted[1].id);
  }
  // Guarantee every node above is reachable from somewhere below.
  for(let f=1;f<floors.length;f++)for(const node of floors[f]){
    if(!floors[f-1].some(p=>p.next.includes(node.id))){
      const p=[...floors[f-1]].sort((a,b)=>Math.abs(a.x-node.x)-Math.abs(b.x-node.x))[0];p.next.push(node.id);}
  }
  return floors;
}
export function allNodes(floors){return floors.flat();}
export function nodeById(floors,id){return allNodes(floors).find(n=>n.id===id);}
