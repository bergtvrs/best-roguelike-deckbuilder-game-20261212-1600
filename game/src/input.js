// Keyboard + mouse: click card then foe; 1-5 select/play, E end turn, D deck, M map, Esc back.
export function bindInput(handlers){
 document.getElementById('app').addEventListener('click',ev=>{
   const el=ev.target.closest('[data-act]');if(!el||el.disabled)return;
   handlers.click(el.dataset.act,el.dataset);});
 window.addEventListener('keydown',ev=>{
   if(ev.key>='1'&&ev.key<='5')handlers.key('card',Number(ev.key)-1);
   else if(ev.key==='e'||ev.key==='E')handlers.key('end');
   else if(ev.key==='d'||ev.key==='D')handlers.key('deck');
   else if(ev.key==='m'||ev.key==='M')handlers.key('map');
   else if(ev.key==='Escape')handlers.key('back');});}
