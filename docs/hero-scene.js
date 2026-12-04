(()=>{
'use strict';
const scene=document.querySelector('#live-scene');if(!scene)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const detail=document.querySelector('#meat-detail'),parts=[...scene.querySelectorAll('.meat-piece')],parallax=scene.querySelector('.scene-parallax');
const data={
'lamb-skewer':{title:'Шашлык из баранины',character:'ВЫРАЗИТЕЛЬНАЯ · МЯКОТЬ БАРАНИНЫ',description:'Насыщенный вкус баранины и аромат углей. Для тех, кто любит мангал с характером.',type:'lamb'},
'veal-skewer':{title:'Шашлык из телятины',character:'БЛАГОРОДНАЯ · ТЕЛЯЧЬЯ ВЫРЕЗКА',description:'Нежная телячья вырезка, румяная корочка и тонкий аромат углей. Чистый вкус мяса, раскрытый огнём.',type:'veal'},
'pork-skewer':{title:'Шашлык из свинины',character:'СОЧНАЯ · СВИНАЯ ШЕЯ',description:'Мягкая свиная шея с румяной корочкой. Сочный характер настоящего мангала.',type:'pork'},
'chicken-skewer':{title:'Шашлык из курицы',character:'НЕЖНАЯ · КУРИНАЯ ГРУДКА',description:'Нежная куриная грудка с золотистой корочкой. Лёгкий вкус и тепло живого огня.',type:'chicken'}
};
let active='pork-skewer',detailAnimation,visible=true,frame=0,last=0;
const target={x:0,y:0},current={x:0,y:0};
function choose(id){
 if(!data[id]||active===id)return;
 active=id;const d=data[id],item=window.CartCore.get(id);
 parts.forEach(p=>{const selected=p.dataset.meat===id;p.classList.toggle('is-active',selected);p.setAttribute('aria-pressed',String(selected))});
 scene.dataset.active=d.type;
 document.querySelector('#meat-character').textContent=d.character;
 document.querySelector('#live-meat-title').textContent=d.title;
 document.querySelector('#live-meat-description').textContent=d.description;
 document.querySelector('#live-meat-price').textContent=new Intl.NumberFormat('ru-RU').format(item.variants[0].price)+' ₽';
 document.querySelector('#live-meat-add').setAttribute('aria-label','Добавить '+d.title.toLocaleLowerCase('ru')+' в корзину');
 if(!reduced){detailAnimation?.forEach(a=>a.cancel());detailAnimation=[...detail.querySelectorAll('.detail-copy>*'),detail.querySelector('.live-buy')].map((el,i)=>el.animate([{opacity:0,transform:'translateX(38px)'},{opacity:1,transform:'translateX(0)'}],{duration:540,delay:i*55,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'}))}
}
parts.forEach(p=>{
 p.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')choose(p.dataset.meat)});
 p.addEventListener('focus',()=>choose(p.dataset.meat));
 p.addEventListener('click',()=>choose(p.dataset.meat));
 p.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const index=parts.indexOf(p),next=(index+(e.key==='ArrowRight'?1:parts.length-1))%parts.length;parts[next].focus()});
});
document.querySelector('#live-meat-add').addEventListener('click',()=>{
 const source=parts.find(p=>p.dataset.meat===active).querySelector('img');
 document.dispatchEvent(new CustomEvent('pirosmani:add',{detail:{id:active,source}}));
 if(!reduced)source.animate([{scale:'1'},{scale:'1.06'},{scale:'1'}],{duration:360,easing:'ease-out'});
});
function tick(t){frame=0;if(!visible||document.hidden||reduced)return;const dt=Math.min((t-last)||16,40);last=t;const blend=1-Math.exp(-dt/150);current.x+=(target.x-current.x)*blend;current.y+=(target.y-current.y)*blend;parallax.style.setProperty('--scene-x',(current.x*13).toFixed(2)+'px');parallax.style.setProperty('--scene-y',(current.y*9).toFixed(2)+'px');parallax.style.setProperty('--scene-rx',(-current.y*3).toFixed(2)+'deg');parallax.style.setProperty('--scene-ry',(current.x*4).toFixed(2)+'deg');if(Math.abs(target.x-current.x)+Math.abs(target.y-current.y)>.002)frame=requestAnimationFrame(tick)}
function start(){if(!frame&&!reduced&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
scene.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||matchMedia('(max-width:600px)').matches)return;const r=scene.getBoundingClientRect();target.x=Math.max(-1,Math.min(1,(e.clientX-r.left)/r.width*2-1));target.y=Math.max(-1,Math.min(1,(e.clientY-r.top)/r.height*2-1));start()});
scene.addEventListener('pointerleave',()=>{target.x=target.y=0;start()});
function visibility(){scene.dataset.running=String(visible&&!document.hidden);if(visible&&!document.hidden)start();else if(frame){cancelAnimationFrame(frame);frame=0}}
if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibility()},{threshold:.05}).observe(scene);
document.addEventListener('visibilitychange',visibility);
})();
