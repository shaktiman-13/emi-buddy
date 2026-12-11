const $ = id => document.getElementById(id);
const amount = $('amount'), amountNumber = $('amountNumber'), rate = $('rate'), years = $('years');
const money = n => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Math.round(n));
let expanded = false;

function calculate(){
  const P = Math.max(0, Number(amountNumber.value) || 0);
  const annualRate = Number(rate.value) || 0;
  const months = Number(years.value) * 12;
  const r = annualRate / 1200;
  const emi = r === 0 ? P / months : P * r * Math.pow(1+r,months) / (Math.pow(1+r,months)-1);
  const total = emi * months, interest = total - P;
  $('amountOut').textContent = money(P); $('rateOut').textContent = annualRate.toFixed(1)+'%';
  $('yearsOut').textContent = years.value + (Number(years.value)===1?' year':' years');
  $('emi').textContent = money(emi); $('principal').textContent = money(P);
  $('interest').textContent = money(interest); $('total').textContent = money(total);
  const principalPct = total ? P/total*100 : 0, interestPct = 100-principalPct;
  $('principalPct').textContent = principalPct.toFixed(1)+'%';
  $('interestPct').textContent = interestPct.toFixed(1)+'%';
  $('donut').style.background = `conic-gradient(var(--mint) 0 ${principalPct}%,var(--gold) ${principalPct}% 100%)`;
  renderSchedule(P, r, emi, months);
}
function renderSchedule(P,r,emi,months){
  let balance=P, html='';
  const yearsCount=Math.ceil(months/12);
  for(let y=1;y<=yearsCount;y++){
    const opening=balance; let principalPaid=0,interestPaid=0;
    const count=Math.min(12,months-(y-1)*12);
    for(let m=0;m<count;m++){
      const interest=balance*r, principal=Math.min(balance,emi-interest);
      interestPaid+=interest;principalPaid+=principal;balance=Math.max(0,balance-principal);
    }
    if(expanded || y<=3 || y===yearsCount){
      html+=`<tr><td>${y}</td><td>${money(opening)}</td><td>${money(principalPaid)}</td><td>${money(interestPaid)}</td><td>${money(balance)}</td></tr>`;
    }
  }
  $('scheduleBody').innerHTML=html;
}
amount.addEventListener('input',()=>{amountNumber.value=amount.value;calculate()});
amountNumber.addEventListener('input',()=>{amount.value=Math.min(Number(amountNumber.value)||50000,10000000);calculate()});
[rate,years].forEach(el=>el.addEventListener('input',calculate));
$('scheduleToggle').addEventListener('click',()=>{expanded=!expanded;$('scheduleToggle').textContent=expanded?'Show less ↑':'Show yearly breakdown ↓';calculate()});
$('themeToggle').addEventListener('click',()=>{document.body.classList.toggle('dark');$('themeToggle').textContent=document.body.classList.contains('dark')?'☾':'☼'});
$('year').textContent=new Date().getFullYear();
calculate();

if('serviceWorker' in navigator && location.protocol.startsWith('http')){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(err=>console.info('Offline support unavailable:',err)));
}
