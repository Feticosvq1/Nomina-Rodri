const $=id=>document.getElementById(id);
const num=id=>Math.max(0,Number($(id).value)||0);
const money=n=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(Number.isFinite(n)?n:0);
const qty=n=>new Intl.NumberFormat('es-ES',{maximumFractionDigits:2}).format(n);
const fixed={hourly:82.18,prices:{base:7.13,extraPay:1.90,vacation:0.95,salaryPlus:3.31,transport:93.9/160,overtime:15.43,night:1.95},rates:{common:0.047,training:0.017,mei:0.0015,extra:0.047}};
function dateDiff(a,b){if(!a||!b)return 0;const x=new Date(a+'T00:00:00'),y=new Date(b+'T00:00:00');return Math.round((y-x)/86400000)}
function row(name,quantity,price,total){return `<tr><td>${name}</td><td>${qty(quantity)}</td><td>${money(price)}</td><td>${money(total)}</td></tr>`}
function deductionRow(name,base,rate,total){return `<tr><td>${name}</td><td>${money(base)}</td><td>${(rate*100).toLocaleString('es-ES',{maximumFractionDigits:3})}%</td><td>${money(total)}</td></tr>`}
function calculate(){
 const hours=num('hours'), overtime=num('overtime'), night=num('night'), irpf=Math.min(100,num('irpf'))/100;
 const days=dateDiff($('start').value,$('end').value);
 const warning=$('dateWarning');
 warning.hidden=days>=0;
 warning.textContent=days<0?'La fecha de fin no puede ser anterior a la fecha de inicio.':'';
 const indemnity=days>0?fixed.hourly*12*days/365:0;
 $('days').textContent=days>=0?qty(days):'—';$('indemnity').textContent=money(indemnity);
 const p=fixed.prices;
 const items=[
 ['Salario base',hours,p.base,hours*p.base],
 ['Paga extra',hours,p.extraPay,hours*p.extraPay],
 ['P. prop. vacaciones',hours,p.vacation,hours*p.vacation],
 ['Plus salarial',hours,p.salaryPlus,hours*p.salaryPlus],
 ['Plus transporte',hours,p.transport,hours*p.transport],
 ['Horas extraordinarias T1',overtime,p.overtime,overtime*p.overtime],
 ['Plus nocturnidad',night,p.night,night*p.night]
 ];
 const indemnityTotal=indemnity;
 const baseSum=items.slice(0,5).reduce((s,x)=>s+x[3],0);
 const nightAndBase=baseSum+items[6][3];
 const earningsTotal=items.reduce((s,x)=>s+x[3],0)+indemnityTotal;
 $('earnings').innerHTML=items.map(x=>row(...x)).join('')+row('Indemnización sujeta a IRPF',1,indemnityTotal,indemnityTotal);
 $('gross').textContent=money(earningsTotal);$('grossFinal').textContent=money(earningsTotal);
 const d=[
 ['Retención IRPF',earningsTotal,irpf,earningsTotal*irpf],
 ['Contingencias comunes',nightAndBase,fixed.rates.common,nightAndBase*fixed.rates.common],
 ['Formación prof. / desempleo',items.reduce((s,x)=>s+x[3],0),fixed.rates.training,items.reduce((s,x)=>s+x[3],0)*fixed.rates.training],
 ['MEI',nightAndBase,fixed.rates.mei,nightAndBase*fixed.rates.mei],
 ['Ret. horas extra',items[5][3],fixed.rates.extra,items[5][3]*fixed.rates.extra]
 ];
 const ded=d.reduce((s,x)=>s+x[3],0);
 $('deductions').innerHTML=d.map(x=>deductionRow(...x)).join('');
 $('deductionTotal').textContent=money(ded);$('net').textContent=money(earningsTotal-ded);
}
['hours','overtime','night','irpf','start','end'].forEach(id=>$(id).addEventListener('input',calculate));
calculate();