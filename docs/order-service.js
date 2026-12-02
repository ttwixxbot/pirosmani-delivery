(function(global){
'use strict';
const clean=value=>String(value??'').trim();
function payload(cart,fields){
 if(!cart.length)throw new Error('Сначала добавьте блюда в корзину.');
 const name=clean(fields.name),phone=clean(fields.phone),digits=phone.replace(/\D/g,'');
 if(name.length<2||name.length>60)throw new Error('Укажите ваше имя.');
 if(digits.length<10||digits.length>15)throw new Error('Проверьте номер телефона.');
 if(!fields.consent)throw new Error('Подтвердите согласие на обработку заказа.');
 const method=fields.delivery==='pickup'?'pickup':'delivery';
 const address=method==='pickup'?null:Object.fromEntries(['district','street','house','apartment'].map(key=>[key,clean(fields[key])]));
 if(address&&(!address.district||address.street.length<2||!address.house))throw new Error('Укажите район, улицу и дом.');
 if(address&&Object.values(address).some(v=>v.length>120))throw new Error('Проверьте длину полей адреса.');
 const comment=clean(fields.comment);if(comment.length>500)throw new Error('Комментарий должен быть не длиннее 500 символов.');
 return {schemaVersion:1,items:cart.map(l=>({id:l.id,variant:l.variant,options:{...l.options},quantity:l.qty})),customer:{name,phone},delivery:{method,address},comment,consent:true};
}
function createSender({endpoint,fetchImpl=global.fetch,makeId=()=>global.crypto.randomUUID(),timeout=20000}){
 let fingerprint='',requestId='';
 return async function send(order){
  if(!endpoint)throw new Error('Онлайн-приём заказов пока недоступен. Позвоните нам: +7 (949) 993-99-32.');
  const url=new URL(endpoint,global.location?.href||'https://localhost/');
  if(url.protocol!=='https:'&&!(['localhost','127.0.0.1'].includes(url.hostname)&&url.protocol==='http:'))throw new Error('Не удалось подключиться к приёму заказов. Позвоните нам.');
  const next=JSON.stringify(order);if(next!==fingerprint){fingerprint=next;requestId=makeId()}
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
  try{
   const response=await fetchImpl(url.href,{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':requestId},body:JSON.stringify({...order,requestId}),signal:controller.signal,credentials:'omit',cache:'no-store'});
   if(!response.ok)throw new Error('Заказ не подтверждён сервером. Попробуйте ещё раз или позвоните нам.');
   const receipt=await response.json();
   if(receipt?.accepted!==true||typeof receipt.orderId!=='string'||!receipt.orderId.trim()||receipt.orderId.length>80)throw new Error('Подтверждение приёма не получено. Попробуйте ещё раз или позвоните нам.');
   fingerprint='';requestId='';return {orderId:receipt.orderId.trim()};
  }catch(error){
   if(error.name==='AbortError'||error instanceof TypeError)throw new Error('Не удалось получить подтверждение отправки. Повторите попытку или позвоните нам: +7 (949) 993-99-32.');
   throw error;
  }finally{clearTimeout(timer)}
 };
}
global.OrderService={payload,createSender};
})(window);
