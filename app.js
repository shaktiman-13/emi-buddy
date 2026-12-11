const $ = id => document.getElementById(id);
const STORE = 'emi-buddy-banking-v1';
const THEME = 'emi-buddy-theme';
let state = { loans: [], payments: [] };
let toastTimer;
const money = n => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(n)||0);
const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function save(){try{localStorage.setItem(STORE,JSON.stringify(state));}catch(e){notify('Could not save data in this browser.');}}
function load(){try{const raw=localStorage.getItem(STORE);if(raw){const parsed=JSON.parse(raw);if(Array.isArray(parsed.loans)&&Array.isArray(parsed.payments))state=parsed;}}catch(e){state={loans:[],payments:[]};}}
function notify(message){const el=$('toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2400);}
function emiFor(p,r,months){if(!months)return 0;if(!r)return p/months;const f=Math.pow(1+r,months);return p*r*f/(f-1);}
function go(view){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+view));document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));window.scrollTo({top:0,behavior:'smooth'});render();}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.view)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
function render(){renderDashboard();renderLoans();renderPayments();renderReports();}
function renderDashboard(){
 const outstanding=state.loans.reduce((s,l)=>s+Number(l.balance),0), monthly=state.loans.reduce((s,l)=>s+Number(l.emi),0);
 $('totalOutstanding').textContent=money(outstanding);$('monthlyCommitments').textContent=money(monthly);$('activeLoans').textContent=state.loans.length;
 $('outlookTotal').textContent=money(monthly);$('outlookCount').textContent=state.loans.length;$('outlookBar').style.width=state.loans.length?Math.min(100,monthly/Math.max(outstanding,1)*100*5)+'%':'0%';
 $('portfolioList').innerHTML=state.loans.length?state.loans.slice(0,5).map(l=>`<div class="portfolio-item"><div class="loan-symbol">${safe(l.type.charAt(0))}</div><div class="portfolio-info"><b>${safe(l.name)}</b><small>${safe(l.type)} · ${Number(l.rate).toFixed(2)}% p.a.</small></div><div class="portfolio-balance">${money(l.balance)}<small>Outstanding</small></div></div>`).join(''):'<div class="empty-state">No loans added yet. Add a loan to start your overview.</div>';
 const recent=state.payments.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);$('recentPayments').innerHTML=paymentTable(recent);
}
function renderLoans(){
 $('loansList').innerHTML=state.loans.length?state.loans.map(l=>`<article class="loan-card"><div class="loan-card-head"><div class="loan-symbol">${safe(l.type.charAt(0))}</div><div><b>${safe(l.name)}</b><small>${safe(l.type)}</small></div><span class="mini-badge">TRACKING</span></div><div class="loan-balance">${money(l.balance)}</div><div class="muted-cell">Outstanding balance</div><div class="loan-meta"><span>Monthly EMI</span><b>${money(l.emi)}</b></div><div class="loan-meta"><span>Interest rate</span><b>${Number(l.rate).toFixed(2)}% p.a.</b></div><div class="loan-meta"><span>Next due</span><b>${l.due?safe(l.due):'Not set'}</b></div><div class="loan-actions"><button class="small-action" data-record="${l.id}">Record payment</button><button class="small-action" data-delete="${l.id}">Remove</button></div></article>`).join(''):'<article class="panel empty-state">Your loan portfolio is empty.<br><br><button class="primary-button" id="emptyAddLoan">＋ Add your first loan</button></article>';
 $('loansList').querySelector('#emptyAddLoan')?.addEventListener('click',openLoan);
 $('loansList').querySelectorAll('[data-record]').forEach(b=>b.addEventListener('click',()=>openPayment(b.dataset.record)));
 $('loansList').querySelectorAll('[data-delete]').forEach(b=>b.addEventListener('click',()=>{if(confirm('Remove this loan and its payment records?')){state.loans=state.loans.filter(l=>l.id!==b.dataset.delete);state.payments=state.payments.filter(p=>p.loanId!==b.dataset.delete);save();render();notify('Loan removed.');}}));
}
function paymentTable(items){if(!items.length)return '<div class="empty-state">No payment records yet.</div>';return `<table><thead><tr><th>Date</th><th>Loan</th><th>Note</th><th>Amount</th></tr></thead><tbody>${items.map(p=>{const loan=state.loans.find(l=>l.id===p.loanId);return `<tr><td>${safe(p.date)}</td><td>${safe(loan?.name||'Removed loan')}</td><td class="muted-cell">${safe(p.note||'—')}</td><td><b>${money(p.amount)}</b></td></tr>`}).join('')}</tbody></table>`;}
function renderPayments(){$('paymentsList').innerHTML=paymentTable(state.payments.slice().sort((a,b)=>b.date.localeCompare(a.date)));}
function renderReports(){$('reportPrincipal').textContent=money(state.loans.reduce((s,l)=>s+Number(l.principal),0));$('reportOutstanding').textContent=money(state.loans.reduce((s,l)=>s+Number(l.balance),0));$('reportPayments').textContent=state.payments.length;}
function openLoan(){$('loanForm').reset();$('loanDialog').showModal();}
function openPayment(id){if(!state.loans.length){notify('Add a loan first.');return;}$('paymentForm').reset();$('paymentLoan').innerHTML=state.loans.map(l=>`<option value="${l.id}">${safe(l.name)}</option>`).join('');if(id)$('paymentLoan').value=id;$('paymentForm').elements.date.value=new Date().toISOString().slice(0,10);$('paymentDialog').showModal();}
$('addLoanBtn').addEventListener('click',openLoan);$('addPaymentBtn').addEventListener('click',()=>openPayment());
$('loanForm').addEventListener('submit',e=>{if(e.submitter?.value!=='save')return;e.preventDefault();const f=new FormData(e.currentTarget),principal=Number(f.get('principal')),balance=Number(f.get('balance')),rate=Number(f.get('rate')),emi=Number(f.get('emi'));if(balance>principal){notify('Outstanding balance cannot exceed original amount.');return;}state.loans.push({id:crypto.randomUUID(),name:f.get('name').trim(),type:f.get('type'),principal,balance,rate,emi,due:f.get('due')});save();$('loanDialog').close();render();notify('Loan saved on this device.');});
$('paymentForm').addEventListener('submit',e=>{if(e.submitter?.value!=='save')return;e.preventDefault();const f=new FormData(e.currentTarget),loan=state.loans.find(l=>l.id===f.get('loanId')),amount=Number(f.get('amount'));if(!loan||!amount){notify('Enter a valid payment.');return;}state.payments.push({id:crypto.randomUUID(),loanId:loan.id,amount,date:f.get('date'),note:f.get('note').trim()});loan.balance=Math.max(0,Number(loan.balance)-amount);save();$('paymentDialog').close();render();notify('Payment record saved. Balance adjusted in your tracker.');});
function calculate(){const p=Math.max(0,Number($('calcAmount').value)||0),rate=Math.max(0,Number($('calcRate').value)||0),months=Math.max(1,Number($('calcYears').value)||1)*12,emi=emiFor(p,rate/1200,months),total=emi*months;$('calcEmi').textContent=money(emi);$('calcPrincipal').textContent=money(p);$('calcInterest').textContent=money(Math.max(0,total-p));$('calcTotal').textContent=money(total);}
['calcAmount','calcRate','calcYears'].forEach(id=>$(id).addEventListener('input',calculate));
$('calcSave').addEventListener('click',()=>{const p=Number($('calcAmount').value),rate=Number($('calcRate').value),years=Number($('calcYears').value);if(p<=0||years<=0){notify('Enter valid loan details.');return;}const e=emiFor(p,rate/1200,years*12);state.loans.push({id:crypto.randomUUID(),name:$('calcType').value,type:$('calcType').value,principal:p,balance:p,rate,emi:e,due:''});save();render();notify('Estimate saved as a tracked loan.');go('loans');});
function setTheme(dark){document.body.classList.toggle('dark',dark);$('themeToggle').textContent=dark?'☀':'☾';try{localStorage.setItem(THEME,dark?'dark':'light');}catch(e){}}
function toggleTheme(){setTheme(!document.body.classList.contains('dark'));}
$('themeToggle').addEventListener('click',toggleTheme);$('settingsTheme').addEventListener('click',toggleTheme);
function download(name,content,type){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);}
$('backupBtn').addEventListener('click',()=>download('emi-buddy-backup.json',JSON.stringify(state,null,2),'application/json'));
$('exportBtn').addEventListener('click',()=>{const rows=[['Loan','Type','Principal','Outstanding','Rate','Monthly EMI','Next due'],...state.loans.map(l=>[l.name,l.type,l.principal,l.balance,l.rate,l.emi,l.due])];download('emi-buddy-loans.csv',rows.map(r=>r.map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(',')).join('\n'),'text/csv');});
$('clearDataBtn').addEventListener('click',()=>{if(confirm('This permanently deletes all EMI Buddy loan and payment records from this browser. Continue?')){state={loans:[],payments:[]};save();render();notify('Local app data cleared.');}});
$('year').textContent=new Date().getFullYear();$('todayLabel').textContent=new Intl.DateTimeFormat('en-IN',{weekday:'long',day:'numeric',month:'long'}).format(new Date()).toUpperCase();
load();let savedTheme='light';try{savedTheme=localStorage.getItem(THEME)||'light';}catch(e){}setTheme(savedTheme==='dark');calculate();render();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
