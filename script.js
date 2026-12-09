const MENU=[["كشري",45],["ملوخية بالفراخ",120],["كباب مشوي",210],["حمام محشي",180],["طاجن أرز معمّر",95],["بابا غنوج",40],["عصير قصب",30],["شاي",15],["أم علي",55],["محشي مشكل",70]];
const STAT=[["new","جديد"],["cook","قيد التحضير"],["ready","جاهز"]];
const BTN={new:"ابدأ التحضير",cook:"جاهز للتقديم",ready:"تم التقديم"};
const NEXT={new:"cook",cook:"ready",ready:"done"};
const HOURS=[12,13,14,15,16,17,18,19,20,21,22,23];
const sales=[900,1850,2600,1700,1100,1350,2100,3200,3900,0,0,0];
const dishCount={"كشري":58,"ملوخية بالفراخ":41,"كباب مشوي":34,"أم علي":29,"عصير قصب":27};
let base={revenue:sales.reduce((a,b)=>a+b,0),orders:62};
const nowH=Math.min(Math.max(new Date().getHours(),12),23);
const mins=m=>Date.now()-m*60000;
let orders=[
  {id:1,table:3,items:[[1,2],[6,2]],st:"new",t:mins(2)},
  {id:2,table:7,items:[[2,1],[0,1]],st:"cook",t:mins(9)},
  {id:3,table:1,items:[[3,2],[8,2]],st:"cook",t:mins(14)},
  {id:4,table:5,items:[[0,3]],st:"ready",t:mins(18)}
];
let nextId=5;
let tables=[0,1,1,0,1,0,1,0,2,0,1,2].map((s,i)=>({n:i+1,s,wide:i===3||i===9}));
const $=s=>document.querySelector(s);
const fmt=n=>Number(n).toLocaleString("ar-EG");
const total=o=>o.items.reduce((a,[i,q])=>a+MENU[i][1]*q,0);
const mAgo=t=>Math.max(0,Math.round((Date.now()-t)/60000));
let sold=0,doneCount=0;

function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove("show"),1800)}

function renderKpis(){
  const rev=base.revenue+sold,cnt=base.orders+doneCount+orders.length;
  const busy=tables.filter(t=>t.s===1).length;
  const k=[["مبيعات اليوم",fmt(rev)+" ج.م","+١٢٪ عن أمس"],["عدد الطلبات",fmt(cnt),"آخر طلب منذ "+fmt(Math.min(...orders.map(o=>mAgo(o.t)),99))+" د"],["متوسط الفاتورة",fmt(Math.round(rev/cnt))+" ج.م",""],["الطاولات المشغولة",fmt(busy)+" من "+fmt(tables.length),""]];
  $("#kpis").innerHTML=k.map(([a,b,c])=>`<div class="kpi"><span>${a}</span><b>${b}</b><small>${c}</small></div>`).join("");
}
function renderBoard(){
  $("#board").innerHTML=STAT.map(([s,l])=>{
    const list=orders.filter(o=>o.st===s);
    return `<div class="col" data-s="${s}"><h3>${l}<span>${fmt(list.length)}</span></h3><div class="list">`+
    (list.length?list.map(o=>`<div class="order"><div class="top"><span>طاولة ${fmt(o.table)}</span><em>منذ ${fmt(mAgo(o.t))} د</em></div><ul>${o.items.map(([i,q])=>`<li>${fmt(q)} × ${MENU[i][0]}</li>`).join("")}</ul><div class="foot"><b>${fmt(total(o))} ج.م</b><button type="button" data-id="${o.id}">${BTN[s]}</button></div></div>`).join(""):`<div class="empty">لا توجد طلبات</div>`)+`</div></div>`;
  }).join("");
  $("#ocount").textContent=fmt(orders.length)+" طلب مفتوح";
}
function renderFloor(){
  const names=["فاضية","مشغولة","محجوزة"],cls=["","busy","res"];
  $("#floor").innerHTML=tables.map(t=>`<button type="button" class="tbl ${cls[t.s]} ${t.wide?"wide":""}" data-n="${t.n}" aria-label="طاولة ${t.n}، ${names[t.s]}">طاولة ${fmt(t.n)}<small>${names[t.s]}</small></button>`).join("");
  $("#tcount").textContent=fmt(tables.filter(t=>t.s===0).length)+" فاضية";
}
function renderChart(){
  const mx=Math.max(...sales,1);
  $("#chart").innerHTML=HOURS.map((h,i)=>`<div class="bar ${h===nowH?"now":""}"><span>${fmt(sales[i])}</span><div style="height:${Math.max(sales[i]/mx*85,2)}%"></div><span>${fmt(h>12?h-12:h)}</span></div>`).join("");
}
function renderTop(){
  const arr=Object.entries(dishCount).sort((a,b)=>b[1]-a[1]).slice(0,5),mx=arr[0][1];
  $("#top").innerHTML=arr.map(([n,c])=>`<li><span>${n}</span><b>${fmt(c)}</b><div class="m"><i style="width:${c/mx*100}%"></i></div></li>`).join("");
}
function renderAll(){renderKpis();renderBoard();renderFloor();renderChart();renderTop()}

$("#board").addEventListener("click",e=>{
  const b=e.target.closest("button[data-id]");if(!b)return;
  const o=orders.find(x=>x.id==b.dataset.id);if(!o)return;
  o.st=NEXT[o.st];
  if(o.st==="done"){
    const v=total(o);sold+=v;doneCount++;sales[HOURS.indexOf(nowH)]+=v;
    o.items.forEach(([i,q])=>dishCount[MENU[i][0]]=(dishCount[MENU[i][0]]||0)+q);
    orders=orders.filter(x=>x!==o);toast("تم تقديم طلب طاولة "+fmt(o.table));
  }
  renderAll();
});
$("#floor").addEventListener("click",e=>{
  const b=e.target.closest("button[data-n]");if(!b)return;
  const t=tables.find(x=>x.n==b.dataset.n);t.s=(t.s+1)%3;renderAll();
});
$("#add").addEventListener("click",()=>{
  const free=tables.filter(t=>t.s!==1);
  const t=free.length?free[Math.floor(Math.random()*free.length)]:tables[0];
  t.s=1;
  const n=1+Math.floor(Math.random()*3),items=[];
  while(items.length<n){const i=Math.floor(Math.random()*MENU.length);if(!items.some(x=>x[0]===i))items.push([i,1+Math.floor(Math.random()*2)])}
  orders.unshift({id:nextId++,table:t.n,items,st:"new",t:Date.now()});
  toast("وصل طلب جديد من طاولة "+fmt(t.n));renderAll();
});
$("#theme").addEventListener("click",()=>{
  const r=document.documentElement;
  const dark=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches;
  r.dataset.theme=dark?"light":"dark";
  $("#theme").textContent=dark?"الوضع الليلي":"الوضع النهاري";
});
function tick(){
  const d=new Date();
  $("#clock").textContent=d.toLocaleTimeString("ar-EG",{hour:"2-digit",minute:"2-digit"});
  $("#date").textContent=d.toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
}
tick();setInterval(()=>{tick();renderBoard();renderKpis()},30000);
renderAll();
