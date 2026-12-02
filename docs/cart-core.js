(function(global){
'use strict';
const menu=global.MENU, get=id=>menu.find(m=>m.id===id);
const optionGroups=item=>{
if(item.category==='Хинкали')return [{name:'Приготовление',key:'cooking',values:[{label:'Классические',extra:0},{label:'Жареные',extra:35}]}];
if(['pork-steak','pork-bone-steak','chicken-steak'].includes(item.id))return [{name:'Гарнир',key:'side',values:[{label:'Картофель фри',extra:0},{label:'По-селянски',extra:0}]}];
if(item.id==='beer-shrimp')return [{name:'Приготовление',key:'cooking',values:[{label:'Отварные',extra:0},{label:'Жареные',extra:0}]}];
if(item.id==='strudel')return [{name:'Начинка',key:'flavor',values:[{label:'Яблочная',extra:0},{label:'Вишнёвая',extra:0}]}];
if(item.id==='syrniki')return [{name:'Соус',key:'sauce',values:[{label:'Сметана',extra:0},{label:'Мёд',extra:0},{label:'Джем',extra:0}]}];
if(item.id==='mustard')return [{name:'На выбор',key:'flavor',values:[{label:'Хрен',extra:0},{label:'Горчица русская',extra:0},{label:'Горчица французская',extra:0}]}];
if(item.id==='olives')return [{name:'На выбор',key:'flavor',values:[{label:'Маслины',extra:0},{label:'Оливки',extra:0}]}];
return [];
};
function line(id,variant=0,options={},qty=1){
 const item=get(id);if(!item)throw new Error('Блюдо не найдено');
 const v=Number.isInteger(variant)&&item.variants[variant]?variant:0;
 const choices={};let extra=0;const labels=[];
 for(const group of optionGroups(item)){const idx=Number.isInteger(options[group.key])&&group.values[options[group.key]]?options[group.key]:0;choices[group.key]=idx;extra+=group.values[idx].extra;labels.push(group.values[idx].label)}
 const quantity=Math.min(99,Math.max(1,Math.floor(Number(qty)||1)));
 return {key:id+':'+v+':'+JSON.stringify(choices),id,variant:v,options:choices,qty:quantity,price:item.variants[v].price+extra,labels};
}
function restore(raw){if(!Array.isArray(raw))return [];const result=[];for(const value of raw.slice(0,200)){try{if(!value||!get(value.id)||!(Number(value.qty)>0))continue;const l=line(value.id,value.variant,value.options||{},value.qty);const old=result.find(r=>r.key===l.key);if(old)old.qty=Math.min(99,old.qty+l.qty);else result.push(l)}catch{}}return result}
function total(cart){return cart.reduce((sum,l)=>sum+l.price*l.qty,0)}
function order(cart,fields){
 if(!cart.length)throw new Error('Корзина пуста');
 const rows=['Заказ в Пиросмани',''];
 cart.forEach((l,i)=>{const item=get(l.id);rows.push((i+1)+'. '+item.name+' · '+item.variants[l.variant].weight+(l.labels.length?' · '+l.labels.join(', '):'')+' × '+l.qty+' — '+l.price*l.qty+' ₽'+(item.byWeight?' (предварительно)':''))});
 rows.push('','Блюда: '+total(cart)+' ₽','Доставка и стоимость весовых блюд — по подтверждению ресторана.','','Получение: '+(fields.delivery==='pickup'?'Самовывоз, Донецк, Харитонова, 3А':'Доставка'),'Имя: '+fields.name.trim(),'Телефон: '+fields.phone.trim());
 if(fields.delivery!=='pickup')rows.push('Район: '+String(fields.district||'').trim(),'Улица: '+String(fields.street||'').trim(),'Дом: '+String(fields.house||'').trim(),...(String(fields.apartment||'').trim()?['Квартира: '+String(fields.apartment).trim()]:[]));
 if(fields.comment.trim())rows.push('Комментарий: '+fields.comment.trim());
 rows.push('','Обратный звонок оператора на указанный телефон.');
 return rows.join('\n');
}
global.CartCore={get,line,restore,total,order,optionGroups};
})(window);
