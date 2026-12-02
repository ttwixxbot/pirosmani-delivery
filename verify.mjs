import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const context={window:{}};vm.createContext(context);vm.runInContext(fs.readFileSync('docs/menu.js','utf8'),context);vm.runInContext(fs.readFileSync('docs/cart-core.js','utf8'),context);const {MENU,CartCore:C}=context.window;
assert.equal(MENU.length,152);assert.equal(new Set(MENU.map(x=>x.id)).size,152);assert.equal(MENU.reduce((n,m)=>n+m.variants.length,0),156);
const pork=C.line('pork-skewer',1,{},2);assert.equal(pork.price,3300);
const fried=C.line('khinkali',0,{cooking:1},6);assert.equal(fried.price,170);
const sauce=C.line('satsebeli',0,{},2);assert.equal(C.total([pork,fried,sauce]),7820);
const ordinary=C.line('khinkali',0,{cooking:0},6);assert.notEqual(ordinary.key,fried.key);
const restored=C.restore([{...fried,price:1},{id:'missing',qty:1},{id:'khinkali',qty:-4},{id:'khinkali',qty:'NaN'},{id:'khinkali',qty:1000,variant:100,options:{cooking:99}}]);assert.equal(restored.length,2);assert.equal(restored[0].price,170);assert.equal(restored[1].qty,99);assert.equal(restored[1].price,135);
const pickup=C.order([pork,fried,sauce],{name:'Тест',phone:'+79499939932',delivery:'pickup',address:'',comment:'Без приборов'});
assert.match(pickup,/Блюда: 7820 ₽/);assert.match(pickup,/Самовывоз/);assert.match(pickup,/Жареные/);assert.ok(!pickup.includes('Адрес:'));
const delivery=C.order([C.line('chicken-thigh',0,{},3)],{name:'Тест',phone:'+70000000000',delivery:'delivery',district:'Тестовый',street:'Тестовая',house:'12А',apartment:'3',comment:''});assert.match(delivery,/675 ₽/);assert.match(delivery,/предварительно/);assert.match(delivery,/Район: Тестовый/);assert.match(delivery,/Дом: 12А/);assert.match(delivery,/Квартира: 3/);
assert.throws(()=>C.order([],{name:''}),/пуста/);
for(const m of MENU){assert.ok(m.name);for(const v of m.variants)assert.ok(Number.isInteger(v.price)&&v.price>0);C.line(m.id)}
const files=['index.html','styles.css','menu.js','app.js','cart-core.js','menu.txt','assets/hero.webp','assets/favicon.svg'];for(const f of files)assert.ok(fs.existsSync('docs/'+f),f);
console.log('PASS: 152 dishes, 156 portions, unique IDs, all prices valid; fried khinkali, kilo portions, sauces, totals, cart restoration, tamper protection, quantity limits, pickup and delivery order text.');
