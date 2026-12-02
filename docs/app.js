(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],core=window.CartCore,MENU=window.MENU,money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽',esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let submitting=false;
let cart=[],category='Мангал',query='',toastTimer,productQty=1,lastTrigger=null;
try{cart=core.restore(JSON.parse(localStorage.getItem('pirosmani-cart-v1')||'[]'))}catch{}
const card=(item,i=0,badge='')=>{const v=item.variants[0];return '<article class="dish-card" style="animation-delay:'+Math.min(i*35,210)+'ms"><button class="dish-image-button" data-product="'+item.id+'" aria-label="Подробнее: '+esc(item.name)+'">'+(badge?'<span class="dish-badge '+(badge==='С огня'?'red':'')+'">'+badge+'</span>':'')+'<img src="'+item.image+'" alt="'+esc(item.name)+'" loading="lazy" decoding="async" width="600" height="450"></button><div class="dish-body"><button class="dish-title" data-product="'+item.id+'">'+esc(item.name)+'</button><div class="dish-weight">'+esc(v.weight)+(item.variants.length>1?' · есть 1 кг':'')+(item.byWeight?' · цена за 100 г':'')+'</div><div class="dish-bottom"><span class="dish-price">'+money(v.price)+'</span><button class="add-button" data-add="'+item.id+'" aria-label="Добавить: '+esc(item.name)+'">В корзину <span>+</span></button></div></div></article>'};
function renderMenu(){
 const normalized=query.trim().toLocaleLowerCase('ru').replace(/ё/g,'е');
 const visible=MENU.filter(m=>normalized?(m.name+' '+m.category+' '+m.description).toLocaleLowerCase('ru').replace(/ё/g,'е').includes(normalized):(category==='Всё меню'||m.category===category));
 $('#menu-grid').innerHTML=visible.map((m,i)=>card(m,i)).join('');
 $('#category-heading').textContent=normalized?'Результаты поиска':category==='Мангал'?'Блюда мангала':category;
 $('#dish-count').textContent=visible.length+' '+plural(visible.length,['блюдо','блюда','блюд']);
 $('#no-results').hidden=visible.length>0;
 $('#mobile-category-name').textContent=normalized?'Поиск по меню':category;
 $$('.category').forEach(b=>{const active=!normalized&&b.dataset.category===category;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});
}
function plural(n,words){const x=n%100;return words[x>=11&&x<=14?2:n%10===1?0:n%10>=2&&n%10<=4?1:2]}
const categoryNames=['Мангал','Хачапури','Хинкали',...new Set(MENU.map(m=>m.category).filter(x=>!['Мангал','Хачапури','Хинкали'].includes(x))),'Всё меню'];
const categoryMarkup=categoryNames.map(c=>{const items=MENU.filter(m=>c==='Всё меню'||m.category===c),sample=items[0];return '<button class="category" data-category="'+c+'" aria-pressed="false"><img src="'+sample.image+'" alt="" width="48" height="48" loading="lazy"><span>'+c+'<small>'+items.length+' '+plural(items.length,['блюдо','блюда','блюд'])+'</small></span><i aria-hidden="true">↗</i></button>'}).join('');
$('#categories').innerHTML=categoryMarkup;$('#category-options').innerHTML=categoryMarkup;
$('#category-trigger').onclick=e=>openDialog($('#category-dialog'),e.currentTarget);
$('#favorites').innerHTML=[['pork-skewer','С огня'],['khachapuri-adjarian','Грузинская классика'],['khinkali','Ручная лепка'],['lamb-kebab','С огня']].map(([id,b],i)=>card(core.get(id),i,b==='Ручная лепка'?'Хинкали':b)).join('');
function notify(text){$('#toast').textContent=text;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2800)}
function persist(){try{localStorage.setItem('pirosmani-cart-v1',JSON.stringify(cart.map(({id,variant,options,qty})=>({id,variant,options,qty}))))}catch{}updateCounters();renderCart()}
function updateCounters(){const count=cart.reduce((n,l)=>n+l.qty,0);$$('.cart-count').forEach(el=>el.textContent=count);$$('.cart-total').forEach(el=>el.textContent=money(core.total(cart)));$('.mobile-cart').classList.toggle('visible',count>0);$('.cart-button').setAttribute('aria-label','Открыть корзину: '+count+' позиций, '+money(core.total(cart)))}
function fly(source,id){const dest=innerWidth<=600&&$('.mobile-cart').classList.contains('visible')?$('.mobile-cart'):$('.cart-button');dest.classList.remove('bump');requestAnimationFrame(()=>dest.classList.add('bump'));if(reduced||!source)return;const rect=source.getBoundingClientRect(),to=dest.getBoundingClientRect();const image=document.createElement('img');image.className='flying-dish';image.src=core.get(id).image;image.alt='';image.style.left=rect.left+rect.width/2-40+'px';image.style.top=rect.top+rect.height/2-40+'px';document.body.appendChild(image);const dx=to.left+to.width/2-(rect.left+rect.width/2),dy=to.top+to.height/2-(rect.top+rect.height/2);const animation=image.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+dx*.45+'px,'+(dy-100)+'px) scale(.65)',opacity:.9,offset:.55},{transform:'translate('+dx+'px,'+dy+'px) scale(.12)',opacity:0}],{duration:760,easing:'cubic-bezier(.3,.1,.4,1)'});animation.onfinish=()=>image.remove()}
function add(id,variant=0,options={},qty=1,source=null){if(submitting){notify('Дождитесь завершения отправки заказа');return}const l=core.line(id,variant,options,qty),old=cart.find(x=>x.key===l.key);if(old){if(old.qty===99){notify('Максимум 99 порций одной позиции');return}old.qty=Math.min(99,old.qty+l.qty)}else cart.push(l);persist();fly(source,id);notify(core.get(id).name+' — в корзине')}
function openDialog(dialog,trigger){lastTrigger=trigger||document.activeElement;dialog.showModal()}
$$('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$$('dialog').forEach(d=>{d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});d.addEventListener('close',()=>lastTrigger?.focus?.())});
function product(id,trigger){const item=core.get(id);productQty=1;$('#product-content').innerHTML='<div class="product-layout"><img class="product-photo" src="'+item.image+'" alt="'+esc(item.name)+'"><div class="product-details"><span class="eyebrow">'+esc(item.category)+'</span><h2>'+esc(item.name)+'</h2>'+(item.description?'<p class="product-description">'+esc(item.description)+'</p>':'')+'<div class="option-title">'+(item.byWeight?'Выход: базовый расчёт':'Порция')+'</div><div class="variant-options">'+item.variants.map((v,i)=>'<label><input type="radio" name="product-variant" value="'+i+'" '+(!i?'checked':'')+'><span>'+v.weight+' · '+money(v.price)+'</span></label>').join('')+'</div>'+core.optionGroups(item).map(g=>'<div class="option-title">'+g.name+'</div><div class="extra-options">'+g.values.map((o,i)=>'<label><input type="radio" name="product-'+g.key+'" value="'+i+'" '+(!i?'checked':'')+'><span>'+o.label+(o.extra?' +'+o.extra+' ₽':'')+'</span></label>').join('')+'</div>').join('')+'<div class="product-buy"><div class="quantity"><button id="product-minus" aria-label="Уменьшить количество">−</button><span id="product-quantity">1</span><button id="product-plus" aria-label="Увеличить количество">+</button></div><button id="product-add" class="button primary">Добавить · <span id="product-price"></span></button></div><p class="product-note">'+(item.byWeight?'Цена указана за 100 г. Количество — число порций по 100 г. Итоговый вес и сумму подтвердит ресторан.':'Состав и наличие уточняйте у ресторана. Если у вас есть аллергия, сообщите об этом перед заказом.')+'</p></div></div>';
 const read=()=>{const options={};core.optionGroups(item).forEach(g=>options[g.key]=+$('#product-content input[name="product-'+g.key+'"]:checked').value);return {variant:+$('#product-content input[name="product-variant"]:checked').value,options}};
 const update=()=>{const v=read();$('#product-price').textContent=money(core.line(id,v.variant,v.options,productQty).price*productQty);$('#product-quantity').textContent=productQty;$('#product-minus').disabled=productQty<=1;$('#product-plus').disabled=productQty>=99};
 $('#product-minus').onclick=()=>{productQty=Math.max(1,productQty-1);update()};$('#product-plus').onclick=()=>{productQty=Math.min(99,productQty+1);update()};$$('#product-content input').forEach(el=>el.onchange=update);
 $('#product-add').onclick=e=>{const v=read();add(id,v.variant,v.options,productQty,trigger);$('#product-dialog').close()};update();openDialog($('#product-dialog'),trigger);
}
function renderCart(){
 const empty=!cart.length;
 $('#cart-items').innerHTML=empty?'<div class="cart-empty"><span>♨</span><h3>Здесь начинается застолье</h3><p>Добавьте шашлык, хачапури или хинкали.<br>А соусы мы предложим следом.</p><button class="button primary" id="empty-menu">Выбрать блюда</button></div>':cart.map((l,i)=>{const item=core.get(l.id);return '<article class="cart-item"><img src="'+item.image+'" alt="'+esc(item.name)+'"><div><h3>'+esc(item.name)+'</h3><p>'+esc(item.variants[l.variant].weight)+(l.labels.length?' · '+esc(l.labels.join(', ')):'')+(item.byWeight?' · по весу':'')+'</p><div class="cart-item-bottom"><div class="quantity"><button data-cart-minus="'+i+'" aria-label="Уменьшить: '+esc(item.name)+'">−</button><span>'+l.qty+'</span><button data-cart-plus="'+i+'" aria-label="Увеличить: '+esc(item.name)+'" '+(l.qty>=99?'disabled':'')+'>+</button></div><strong>'+money(l.price*l.qty)+'</strong></div></div><button class="remove-item" data-cart-remove="'+i+'" aria-label="Удалить: '+esc(item.name)+'">×</button></article>'}).join('');
 $('#checkout').hidden=empty;$('#cart-extras').innerHTML=empty?'':'<h3 class="cart-extras-title">К мангалу особенно хорошо</h3><div class="cart-extras-list">'+['satsebeli','tkemali','georgian-bread'].map(id=>'<button class="extra-add" data-quick-add="'+id+'">'+esc(core.get(id).name)+'<b>+ '+money(core.get(id).variants[0].price)+'</b></button>').join('')+'</div>';
 if(empty)$('#empty-menu').onclick=()=>{$('#cart-dialog').close();$('#menu').scrollIntoView({behavior:reduced?'instant':'smooth'})};
 $('#order-ready').hidden=true;$('#order-form').hidden=false;updateCounters();
}
document.addEventListener('click',e=>{
 const target=e.target.closest('button');if(!target)return;if(submitting&&target.closest('#cart-dialog'))return;
 if(target.hasAttribute('data-product'))product(target.dataset.product,target);
 if(target.hasAttribute('data-add')){const item=core.get(target.dataset.add);if(item.variants.length>1||core.optionGroups(item).length||item.byWeight)product(item.id,target);else add(item.id,0,{},1,target.closest('.dish-card').querySelector('img'))}
 if(target.hasAttribute('data-quick-add'))add(target.dataset.quickAdd,0,{},1,target);
 if(target.hasAttribute('data-category')){category=target.dataset.category;query='';$('#search').value='';renderMenu();if($('#category-dialog').open)$('#category-dialog').close();$('#catalog-main').scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'})}
 if(target.hasAttribute('data-open-cart')){renderCart();openDialog($('#cart-dialog'),target)}
 for(const [attr,change] of [['cartMinus',-1],['cartPlus',1],['cartRemove',0]])if(target.dataset[attr]!==undefined){const idx=+target.dataset[attr];if(!cart[idx])return;if(change===0||cart[idx].qty+change<=0)cart.splice(idx,1);else cart[idx].qty=Math.min(99,cart[idx].qty+change);persist()}
});
$('#search').addEventListener('input',e=>{query=e.target.value;renderMenu()});$('#clear-search').onclick=()=>{query='';$('#search').value='';renderMenu()};
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)&&!$('dialog[open]')){e.preventDefault();$('#menu').scrollIntoView();$('#search').focus()}});
document.addEventListener('pirosmani:add',e=>{if(core.get(e.detail?.id))add(e.detail.id,0,{},1,e.detail.source)});
const form=$('#order-form'),sendOrder=window.OrderService.createSender({endpoint:window.ORDER_CONFIG.endpoint});
const addressFields=$('#address-fields');
function updateDelivery(){const pickup=form.elements.delivery.value==='pickup';addressFields.hidden=pickup;addressFields.disabled=pickup;$('#pickup-address').hidden=!pickup}
$$('input[name="delivery"]').forEach(el=>el.onchange=updateDelivery);updateDelivery();
form.addEventListener('submit',async e=>{
 e.preventDefault();if(submitting)return;$('#form-error').textContent='';
 let order;try{order=window.OrderService.payload(cart,Object.fromEntries(new FormData(form)))}catch(error){$('#form-error').textContent=error.message;return}
 submitting=true;const button=$('#submit-order');button.disabled=true;button.textContent='Отправляем заказ…';form.setAttribute('aria-busy','true');
 try{
  const receipt=await sendOrder(order);
  cart=[];persist();form.reset();updateDelivery();$('#checkout').hidden=false;form.hidden=true;$('#receipt-number').textContent=receipt.orderId;$('#receipt-phone').textContent=order.customer.phone;$('#order-ready').hidden=false;$('#order-ready').focus();
 }catch(error){$('#form-error').textContent=error.message;$('#form-error').scrollIntoView({block:'nearest',behavior:reduced?'instant':'smooth'})}
 finally{submitting=false;button.disabled=false;button.innerHTML='Отправить заказ <span aria-hidden="true">↗</span>';form.removeAttribute('aria-busy')}
});
$('#privacy-open').onclick=e=>openDialog($('#privacy-dialog'),e.target);
$('#year').textContent=new Date().getFullYear();
if(!reduced&&'IntersectionObserver'in window){document.documentElement.classList.add('js-motion');const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.12});$$('.reveal').forEach(el=>observer.observe(el))}
renderMenu();updateCounters();
})();
