/* Standalone download helper: lets the Excel/PDF export buttons work outside Claude. */
/* ===== PDF files for Memo Preview and Contract Preview (stored in Firebase, one record per file) ===== */
(function(){
const CH=450000,MAX=8*1024*1024,db=()=>firebase.firestore(),col=()=>db().collection('appdata');
const rnd=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const kb=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
const short=s=>{s=String(s||'file.pdf');return s.length>22?s.slice(0,16)+'…'+s.slice(-5):s};
const b64=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=()=>rej(new Error('Could not read the file.'));r.readAsDataURL(f)});
function check(f){if(!f)return'No file chosen.';if(!(f.type=='application/pdf'||/\.pdf$/i.test(f.name)))return'Please choose a PDF file.';if(f.size>MAX)return'That PDF is '+kb(f.size)+'. The limit is 8 MB; please compress it first.';if(!f.size)return'That file is empty.';return''}
async function save(f){const e=check(f);if(e)throw new Error(e);const s=await b64(f),id=rnd(),n=Math.max(1,Math.ceil(s.length/CH)),b=db().batch();
 for(let i=0;i<n;i++)b.set(col().doc('pdf_'+id+'~'+i),{s:s.slice(i*CH,(i+1)*CH)});
 b.set(col().doc('pdf_'+id),{n,name:f.name,size:f.size,by:(window.SFD_USER&&SFD_USER.name)||'',t:firebase.firestore.FieldValue.serverTimestamp()});
 await b.commit();return{id,name:f.name,size:f.size,n}}
async function load(m){const ds=await Promise.all(Array.from({length:m.n},(_,i)=>col().doc('pdf_'+m.id+'~'+i).get()));
 const s=ds.map(d=>{if(!d.exists)throw new Error('The PDF is missing from the database.');return d.data().s}).join('');const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:'application/pdf'})}
async function open(m){const w=window.open('','_blank');try{if(w)w.document.write('<p style="font:16px sans-serif;padding:20px">Loading PDF…</p>');const u=URL.createObjectURL(await load(m));
 if(w)w.location.href=u;else{const a=document.createElement('a');a.href=u;a.download=m.name||'file.pdf';document.body.appendChild(a);a.click();a.remove()}setTimeout(()=>URL.revokeObjectURL(u),180000)}
 catch(e){if(w)w.close();alert('Could not open the PDF: '+(e&&e.message||e))}}
async function remove(m){try{const b=db().batch();for(let i=0;i<m.n;i++)b.delete(col().doc('pdf_'+m.id+'~'+i));b.delete(col().doc('pdf_'+m.id));await b.commit()}catch(e){}}
const btn=(m,cls,i)=>'<button type="button" class="tbtn '+cls+'" data-i="'+i+'" title="Open '+esc(m.name)+'" style="white-space:nowrap">📄 '+esc(short(m.name))+' <span class="sub">'+kb(m.size)+'</span></button>';
window.__pdf={check,save,open,remove,btn,kb};
})();

if(!window.claude){window.claude={use:async()=>({save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}})}}
const $=s=>document.querySelector(s),peso=n=>'₱'+Math.round(n).toLocaleString('en-PH');
const D=26;
const N=['ALFONSO','ANGELES','ATIMONAN','BACOOR 1','BACOOR 2','BATAAN BALANGA','BATANGAS','BAY','BAYAMBANG','BINALONAN','BINANGONAN','CALAMBA','3S CALAMBA','CALAPAN','CALAUAG','CALIT-CALIT','CARMEN','CATANAUAN','DAET','DAGUPAN','GENERAL TRIAS','GUMACA','MS GUMACA','INFANTA','MS INFANTA','LAIYA SAN JUAN','LIMAY BATAAN','LIPA','LOPEZ','LOS BAÑOS','LUCENA','3S LUCENA','MALOLOS','MARILAO','NAGCARLAN','NAIC','ORANI','PAGBILAO','PANIQUI','PILILLA','PINAMALAYAN','PLARIDEL','PUERTO GALERA','SAN FRANCISCO','SAN PABLO','3S SAN PABLO','SILANG','SINILOAN','STA. CRUZ','STA. ROSA','3S STA. ROSA','STO TOMAS','TANAUAN','TANAY','TANZA','TARLAC'];
const AREAS={'BATAAN AREA':['BATAAN BALANGA','ORANI','LIMAY BATAAN'],'BATANGAS AREA':['BATANGAS','CALIT-CALIT','LAIYA SAN JUAN','LIPA','STO TOMAS','TANAUAN'],'BICOL AREA':['DAET'],'BULACAN AREA':['MALOLOS','MARILAO','PLARIDEL'],'CAVITE AREA':['ALFONSO','BACOOR 1','BACOOR 2','GENERAL TRIAS','NAIC','SILANG','TANZA'],'LAGUNA AREA':['BAY','CALAMBA','3S CALAMBA','LOS BAÑOS','NAGCARLAN','SAN PABLO','3S SAN PABLO','SINILOAN','STA. CRUZ','STA. ROSA','3S STA. ROSA'],'QUEZON AREA':['ATIMONAN','CATANAUAN','GUMACA','MS GUMACA','INFANTA','MS INFANTA','LOPEZ','LUCENA','3S LUCENA','CALAUAG','PAGBILAO','SAN FRANCISCO'],'MINDORO AREA':['CALAPAN','PINAMALAYAN','PUERTO GALERA'],'PAMPANGA AREA':['ANGELES'],'PANGASINAN AREA':['BAYAMBANG','BINALONAN','CARMEN','DAGUPAN'],'RIZAL AREA':['BINANGONAN','PILILLA','TANAY','SAMPALOC'],'TARLAC AREA':['TARLAC','PANIQUI']};
const B=[];
const SPB=['MS GUMACA','MS INFANTA','3S CALAMBA','3S LUCENA','3S SAN PABLO','3S STA ROSA'];let SPT={},SPC={};
const P=[];
let F=[];
const tip=document.createElement('div');tip.id='tip';document.body.appendChild(tip);
function showTip(e){const c=e.target.closest('.tt[data-j="3"]');if(!c){tip.style.opacity=0;return}const x=B[c.dataset.i],s=x.wi.reduce((a,b)=>a+b,0);tip.innerHTML=`<b>${x.b}</b><br>Monthly Target: ${peso(TG(x))}<br>Total Week Income: ${peso(s)}<hr>Difference: <b>${peso(TG(x)-s)}</b>`;tip.style.opacity=1;tip.style.left=Math.max(8,Math.min(e.clientX+14,innerWidth-250))+'px';tip.style.top=Math.max(8,Math.min(e.clientY+14,innerHeight-130))+'px'}
['mousemove','click'].forEach(t=>$('#tb').addEventListener(t,showTip));$('#tb').addEventListener('mouseleave',()=>tip.style.opacity=0);
const num=v=>+String(v).replace(/[^0-9.\-]/g,'')||0;
function grade(v){const s=String(v).toUpperCase();return /1ST|^1|\bA\b/.test(s)?'A':/2ND|^2|\bB\b/.test(s)?'B':/3RD|^3|\bC\b/.test(s)?'C':''}
function imsg(t){$('#im').textContent=t}
function imp(f){if(typeof XLSX=='undefined'){imsg('Excel library failed to load.');return}if(!PER.m){imsg('Pick a month first to import weekly incomes.');return}const r=new FileReader();r.onload=ev=>{try{
const wb=XLSX.read(ev.target.result,{type:'array'});
const K=s=>String(s==null?'':s).toUpperCase().replace(/[^A-Z0-9]/g,''),H=s=>String(s==null?'':s).toLowerCase().replace(/[^a-z0-9]/g,''),sp1=s=>String(s==null?'':s).replace(/\s+/g,' ').trim().toUpperCase();
const isBr=h=>/^(branch|branchname|branches|branchlocation|store|outlet)$/.test(h);
const areaOf=v=>{const k=K(v);if(!k)return null;return AO.find(a=>K(a)==k||K(a)==k+'AREA')||null};
let add=0,upd=0,skip=0,sheets=0;const noArea=[],weeks=new Set();
wb.SheetNames.forEach(sn=>{
const rows=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:'',raw:true,blankrows:false});
const hi=rows.findIndex((row,i)=>i<40&&row.some(c=>isBr(H(c))));if(hi<0)return;sheets++;
const col={wk:{},sr:{}};
rows[hi].map(H).forEach((h,c)=>{if(!h)return;
if(col.b==null&&isBr(h))col.b=c;
else if(col.ar==null&&/^area/.test(h))col.ar=c;
else if(col.m==null&&/mechanic/.test(h)&&!/perf|income/.test(h))col.m=c;
else if(col.c==null&&/^(classification|grade|class|branchclass)/.test(h))col.c=c;
else if(col.t==null&&/target/.test(h)&&!/ideal|daily|spare|need/.test(h))col.t=c;
else if(/repair/.test(h)){const mm=h.match(/(?:week|wk|w)(\d)/)||h.match(/(\d)(?:st|nd|rd|th)?(?:week|wk)/);if(mm){const k=+mm[1]-1;if(k>=0&&k<5&&col.sr[k]==null)col.sr[k]=c}}
else if(!/daily|perf|percent|target|achieve|ideal/.test(h)){const mm=h.match(/(?:week|wk|w)(\d)/)||h.match(/(\d)(?:st|nd|rd|th)?(?:week|wk)/);if(mm){const k=+mm[1]-1;if(k>=0&&k<5&&col.wk[k]==null)col.wk[k]=c}}});
let lastArea=null;
rows.slice(hi+1).forEach(row=>{
const nm=sp1(row[col.b]);if(!nm){skip++;return}
if(/^(TOTAL|GRAND TOTAL|OVERALL|SUBTOTAL)/.test(nm)){skip++;return}
const cell=c=>c==null||row[c]===''||row[c]==null?undefined:row[c];
const dataCols=[col.m,col.c,col.t,...Object.values(col.wk)];
if(/AREA$/.test(nm)&&areaOf(nm)&&!dataCols.some(c=>cell(c)!==undefined)){lastArea=areaOf(nm);skip++;return}
const arv=cell(col.ar);let a=null;
if(arv!==undefined){a=areaOf(arv);if(a)lastArea=a}else if(col.ar!=null&&lastArea)a=lastArea;else if(col.ar==null&&lastArea)a=lastArea;
const canon=N.find(n=>K(n)==K(nm)),b=canon||nm;
let x=B.find(y=>K(y.b)==K(b));const isNew=!x;
if(isNew){x={b,m:0,t:0,a:0,ar:AO[0],c:'',w:[0,0,0,0,0],wp:{}};sx(x);if(!a){const hit=AO.find(k=>AREAS[k].some(n=>K(n)==K(b)));if(hit)x.ar=hit;else noArea.push(b)}}
if(a)x.ar=a;
const mc=cell(col.m),t=cell(col.t),cl=cell(col.c);
if(mc!==undefined)x.m=num(mc);if(t!==undefined)x.t=num(t);
if(cl!==undefined){const g=grade(cl);if(g)x.c=g}
for(let k=0;k<5;k++){if(col.wk[k]==null)continue;const v=cell(col.wk[k]);if(v!==undefined){x.wi[k]=Math.max(0,num(v));weeks.add(k+1)}}
for(let k=0;k<5;k++){if(col.sr[k]==null)continue;const v=cell(col.sr[k]);if(v!==undefined)x.sw[k]=Math.max(0,Math.round(num(v)))}
if(isNew){B.push(x);add++}else upd++;rc(x)})});
if(!sheets){imsg('Could not find a "Branch" column header in the file.');return}
refreshAll();
const miss=[1,2,3,4,5].filter(k=>!weeks.has(k));
imsg(`Imported from ${sheets} sheet${sheets>1?'s':''}: ${upd} updated, ${add} added, ${skip} rows skipped (blank/total/area-title).`+(miss.length?` No data found for Week ${miss.join(', ')}.`:'')+(noArea.length?` Area not set for: ${noArea.slice(0,5).join(', ')}${noArea.length>5?'…':''}.`:''))
}catch(e){imsg('Could not read that file: '+(e&&e.message||e))}};r.readAsArrayBuffer(f)}
$('#xf').onchange=e=>{const f=e.target.files[0];if(f)imp(f);e.target.value=''};
function bpData(){const H=['Branch','Area','No. of Mechanics','Classification','Monthly Target','Ideal Daily Service Income'];
for(let k=1;k<=5;k++)H.push('Week '+k+' Income','Week '+k+' Daily Service Income','Week '+k+' Service Repaired','Week '+k+' Performance (%)');
H.push('Total Week Income','Total Week Daily Service Income','Total Week Service Repaired','Total Performance (%)','Need to Achieve');
const R=x=>{const s=x.wi.reduce((a,b)=>a+b,0),r=[x.b,x.ar,x.m,GR[x.c]||'',TG(x),Math.round(x.d)];x.wi.forEach((w,k)=>r.push(w,Math.round(w/(WD[k]*pm())),(x.sw&&x.sw[k])||0,x.t?+(w/TG(x)*100).toFixed(1):0));r.push(s,Math.round(s/(26*pm())),(x.sw||[]).reduce((a,b)=>a+(+b||0),0),x.t?+(s/TG(x)*100).toFixed(1):0,Math.max(0,TG(x)-s));return r};
const T={b:'TOTAL',ar:'',m:B.reduce((s,x)=>s+x.m,0),c:'',t:B.reduce((s,x)=>s+x.t,0),ty:B.reduce((s,x)=>s+x.ty,0),d:B.reduce((s,x)=>s+x.d,0),wi:[0,1,2,3,4].map(k=>B.reduce((s,x)=>s+x.wi[k],0)),sw:[0,1,2,3,4].map(k=>B.reduce((s,x)=>s+((x.sw&&x.sw[k])||0),0))};
return{H,rows:[...B.map(R),R(T)]}}
async function expXlsx(){const dl=window.claude?await claude.use('downloads'):null;if(!dl){imsg('Download is not available in this view.');return}
if(typeof XLSX=='undefined'){imsg('Excel library failed to load.');return}
const{H,rows}=bpData();const ws=XLSX.utils.aoa_to_sheet([H,...rows]);ws['!cols']=H.map((h,i)=>({wch:i?Math.max(14,h.length+2):22}));
const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Branch Performance');
const cd=window.__chData;if(cd){const hd=[cd.isM?'Week':'Month',cd.curName+' Income',cd.prevName+' Income','Monthly Target'].concat(cd.cum?['Running Total ('+cd.curName+')']:[]).concat(['Reached Target?']);
 const rr=cd.labels.map((l,i)=>[l,Math.round(cd.current[i]),Math.round(cd.previous[i]),Math.round(cd.tline[i]||0)].concat(cd.cum?[Math.round(cd.cum[i])]:[]).concat([cd.tline[i]>0?((cd.cum?cd.cum[i]:cd.current[i])>=cd.tline[i]?'Yes':'No'):'']));
 const tr=['TOTAL',rr.reduce((a,r)=>a+r[1],0),rr.reduce((a,r)=>a+r[2],0)];while(tr.length<hd.length)tr.push('');
 const gs=XLSX.utils.aoa_to_sheet([[cd.title],[]].concat(cd.cards.map(c=>[c[0],c[1]])).concat([[],hd],rr,[tr]));gs['!cols']=[{wch:34},{wch:20},{wch:20},{wch:18},{wch:24},{wch:16}];XLSX.utils.book_append_sheet(wb,gs,'Income Graph')}
const out=XLSX.write(wb,{bookType:'xlsx',type:'array'});
try{await dl.save({filename:'branch-performance-'+(PER.m?pk(PER.m):PER.y)+'.xlsx',data:new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})});imsg('Excel file ready.')}catch(e){imsg(e&&e.code=='declined'?'Download cancelled.':'Could not download the file.')}}
async function expPdf(){const dl=window.claude?await claude.use('downloads'):null;if(!dl){imsg('Download is not available in this view.');return}
const J=window.jspdf&&window.jspdf.jsPDF;if(!J){imsg('PDF library failed to load.');return}
try{const{H,rows}=bpData(),doc=new J({orientation:'landscape',unit:'mm',format:'a3'});if(typeof doc.autoTable!='function'){imsg('PDF table library failed to load.');return}
const lab=PER.m?MN[PER.m-1]+' '+PER.y:'Year '+PER.y,fm=(v,h)=>/Performance/.test(h)?v+'%':/Income|Target|Need to Achieve/.test(h)?(/Week/.test(h)&&!v?'-':'PHP '+Math.round(v).toLocaleString('en-PH')):/Service Repaired/.test(h)&&!v?'-':String(v);
let sy=14;if(window.__chartCanvas&&document.querySelector('#ch svg')){try{const cv=await window.__chartCanvas('ch','chT'),pw=doc.internal.pageSize.getWidth(),ph=doc.internal.pageSize.getHeight();let w=pw-24,h=w*cv.height/cv.width;if(h>ph-26){h=ph-26;w=h*cv.width/cv.height}
doc.setFontSize(14);doc.text('Branch Performance - '+lab+' - Income line graph',6,10);doc.addImage(cv.toDataURL('image/png'),'PNG',(pw-w)/2,14,w,h);doc.addPage()}catch(e){}}
doc.setFontSize(14);doc.text('Branch Performance - '+lab,6,10);
doc.autoTable({head:[H],body:rows.map(r=>r.map((v,j)=>fm(v,H[j]))),startY:14,theme:'grid',styles:{fontSize:5.2,cellPadding:.9,halign:'center',valign:'middle',overflow:'linebreak'},headStyles:{fillColor:[20,40,75],textColor:255,fontSize:5,halign:'center'},columnStyles:{0:{halign:'left',fontStyle:'bold'}},margin:{left:6,right:6,top:10,bottom:8},didParseCell:d=>{if(d.section=='body'&&d.row.index==rows.length-1){d.cell.styles.fontStyle='bold';d.cell.styles.fillColor=[230,235,244]}}});
const out=doc.output('arraybuffer');
await dl.save({filename:'branch-performance-'+(PER.m?pk(PER.m):PER.y)+'.pdf',data:new Blob([out],{type:'application/pdf'})});imsg('PDF file ready.')}catch(e){imsg(e&&e.code=='declined'?'Download cancelled.':'Could not create the PDF file.')}}
let dlT='bp';const dlOpen=t=>{dlT=t;$('#dlSub').textContent='Choose the file format for the '+(t=='sp'?'Spare Parts Report':'Branch Performance')+' table.';$('#dlDlg').showModal()};
$('#xe').onclick=()=>dlOpen('bp');
$('#dlC').onclick=()=>$('#dlDlg').close();
$('#dlX').onclick=()=>{$('#dlDlg').close();dlT=='sp'?spExp():expXlsx()};
$('#dlP').onclick=()=>{$('#dlDlg').close();dlT=='sp'?spPdf():expPdf()};
function openPrintPreview(sp){const src=document.querySelector(sp?'#spCard table':'#bpCard table');if(!src)return;const t=src.cloneNode(true);t.removeAttribute('style');t.querySelectorAll('input').forEach(i=>i.replaceWith(document.createTextNode(i.value)));
const nm=sp?'Spare Parts Report':'Branch Performance';$('#ppBody').classList.toggle('sp',!!sp);$('#ppName').textContent=nm;$('#ppTitle').textContent=nm+' · '+(PER.m?MN[PER.m-1]+' '+PER.y:'Year '+PER.y);$('#ppTable').innerHTML='';$('#ppTable').appendChild(t);$('#ppDlg').showModal()}
$('#xp').onclick=()=>openPrintPreview(0);$('#spxp').onclick=()=>openPrintPreview(1);
$('#ppClose').onclick=()=>$('#ppDlg').close();
$('#ppPrint').onclick=()=>{$('#ppDlg').close();try{window.print()}catch(e){imsg('Printing is not available in this view.')}};


let SPW={};try{const p=JSON.parse(localStorage.getItem('sparePartsWeekly'));if(p&&typeof p=='object'&&!Array.isArray(p))SPW=p}catch(e){}
const spSave=()=>{try{localStorage.setItem('sparePartsWeekly',JSON.stringify(SPW))}catch(e){}};
let SPTM={};try{const p=JSON.parse(localStorage.getItem('sparePartsTargetsMonthly'));if(p&&typeof p=='object'&&!Array.isArray(p))SPTM=p}catch(e){}
const spM=(b,y,m)=>{const o=SPTM[y+'-'+String(m).padStart(2,'0')];return o&&o[b]!=null?(+o[b]||0):(+SPT[b]||0)};
const spMo=b=>PER.m?spM(b,PER.y,PER.m):(+SPT[b]||0);
const spTarget=b=>PER.m?spM(b,PER.y,PER.m):[1,2,3,4,5,6,7,8,9,10,11,12].reduce((n,m)=>n+spM(b,PER.y,m),0);
const spWeeks=b=>{if(PER.m){const a=SPW[pk(PER.m)]&&SPW[pk(PER.m)][b];return[0,1,2,3,4].map(i=>+(a&&a[i])||0)}return[0,1,2,3,4].map(i=>{let s=0;for(let m=1;m<=12;m++){const a=SPW[pk(m)]&&SPW[pk(m)][b];if(a)s+=+a[i]||0}return s})};
const spTot=(t,s)=>[s?peso(s):'—',s?peso(s/(26*pm())):'—',pc(t?s/t*100:0,s),t?(t>s?peso(t-s):'✔ Achieved'):'—'];
function fillSpPer(){const y0=new Date().getFullYear();$('#sys').innerHTML=[y0-2,y0-1,y0,y0+1,y0+2].map(y=>`<option${y==PER.y?' selected':''}>${y}</option>`).join('');$('#sms').innerHTML='<option value="0">Whole year</option>'+MN.map((n,i)=>`<option value="${i+1}"${i+1==PER.m?' selected':''}>${n}</option>`).join('');$('#sys').onchange=$('#sms').onchange=()=>{PER.y=+$('#sys').value;PER.m=+$('#sms').value;refreshAll(1)}}
function spFoot(){const T=spL().map(b=>({t:spTarget(b),w:spWeeks(b),i:spMo(b)/D})),sum=f=>T.reduce((a,x)=>a+f(x),0),tt=sum(x=>x.t),ws=[0,1,2,3,4].map(k=>sum(x=>x.w[k])),ts=ws.reduce((a,c)=>a+c,0);
let h=`<tr><td>TOTAL</td><td></td><td class="num">${tt?peso(tt):'—'}</td><td class="num">${peso(sum(x=>x.i))}</td>`;ws.forEach((w,k)=>{h+=`<td class="num">${w?peso(w):'—'}</td><td class="num">${w?peso(w/(WD[k]*pm())):'—'}</td><td>${pc(tt?w/tt*100:0,w)}</td>`});
$('#spinvf').innerHTML=h+spTot(tt,ts).map(v=>`<td class="num">${v}</td>`).join('')+'</tr>'}
const spCls=b=>{const br=B.find(x=>x.b==b);return SPC[b]||(br?(br.dc??br.c):'')};
function spL(){const sel=$('#spb1').value,q=$('#spq').value.toLowerCase(),c=$('#spc1').value;return SPB.filter(b=>(!sel||b==sel)&&b.toLowerCase().includes(q)&&(!c||spCls(b)==c))}
function fillSpBr(){const e=$('#spb1'),v=e.value;e.innerHTML='<option value="">All branches</option>'+SPB.map(b=>`<option value="${esc(b)}">${esc(b)}</option>`).join('');e.value=SPB.includes(v)?v:''}
const spChW=()=>{const w=$('#spch').clientWidth;return w>0?Math.max(520,Math.min(1400,w)):720};
function drawSpCh(){
 if(!SPB.length){$('#spch').innerHTML='<p class="sub">No spare parts branches yet.</p>';return}
 const L=spL(),isM=!!PER.m,prevYear=PER.y-1,key=(y,m)=>y+'-'+String(m).padStart(2,'0'),sel=$('#spb1').value,active=sel||$('#spq').value||$('#spc1').value,
 label=sel?sel:active?'Filtered Branches ('+L.length+')':'All Branches';
 $('#spchT').textContent=(isM?'Weekly Income · '+MN[PER.m-1]+' '+PER.y:'Total Week Income by Month · '+PER.y)+' · Spare Parts · '+label+' (₱)';
 if(!L.length){$('#spch').innerHTML='<p class="sub">No branches match the current filters.</p>';return}
 const sum=a=>a.reduce((n,v)=>n+v,0),wk=(b,y,m)=>(SPW[key(y,m)]&&SPW[key(y,m)][b])||[],mt=sum(L.map(b=>spMo(b)));
 let labels,full,current,previous,scaleExtra,curName,prevName,cards,tline=[],cum=null;
 if(isM){
  const ws=y=>[0,1,2,3,4].map(i=>L.reduce((t,b)=>t+(+wk(b,y,PER.m)[i]||0),0));
  labels=[1,2,3,4,5].map(i=>'Week '+i);full=labels;current=ws(PER.y);previous=ws(prevYear);cum=current.map((v,i)=>current.slice(0,i+1).reduce((a,b)=>a+b,0));tline=labels.map(()=>mt);scaleExtra=tline.concat(cum);
  curName=MN[PER.m-1]+' '+PER.y;prevName=MN[PER.m-1]+' '+prevYear;
  const cs=sum(current),ps=sum(previous),pf=mt?cs/mt*100:0;
  cards=[['Total Income · '+curName,peso(cs)],['Total Income · '+prevName,peso(ps)],['Monthly Target',mt?peso(mt):'—'],['Performance',cs&&mt?pf.toFixed(1)+'%':'—']];
 }else{
  const months=Array.from({length:12},(_,i)=>i+1),tot=y=>months.map(m=>L.reduce((t,b)=>t+sum(wk(b,y,m).map(n=>+n||0)),0));
  labels=MN.map(m=>m.slice(0,3));full=MN;current=tot(PER.y);previous=tot(prevYear);tline=months.map(m=>L.reduce((t,b)=>t+spM(b,PER.y,m),0));scaleExtra=tline.slice();
  curName=String(PER.y);prevName=String(prevYear);
  const bi=current.indexOf(Math.max(...current));
  cards=[[PER.y+' Total Week Income',peso(sum(current))],[prevYear+' Total Week Income',peso(sum(previous))],['Top month in '+PER.y,current[bi]>0?MN[bi]:'—'],['Months that reached the target',current.filter((v,i)=>tline[i]>0&&v>=tline[i]).length+' of '+tline.filter(v=>v>0).length]];
 }
 if(!current.concat(previous).some(v=>v>0)){$('#spch').innerHTML='<p class="sub">No income recorded for '+esc(label)+' in '+(isM?curName+' or '+prevName:'these years')+'.</p>';return}
 const n=labels.length,short=v=>v>=1000000?'₱'+(v/1000000).toFixed(1)+'m':v>=1000?'₱'+(v/1000).toFixed(0)+'k':peso(v),
 W=spChW(),H=Math.max(300,Math.min(480,Math.round(W*.38))),left=70,right=84,top=30,bottom=50,pw=W-left-right,ph=H-top-bottom,mx=Math.max(1,...scaleExtra,...current,...previous),px=i=>left+i*pw/(n-1),py=v=>top+ph-v/mx*ph,base=top+ph;
 let s=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:100%;height:auto;display:block" role="img" aria-label="Spare parts income for ${esc(label)}: ${curName} and ${prevName}">`;
 for(let i=0;i<=4;i++){const v=mx*(4-i)/4,y=top+i*ph/4;s+=`<line x1="${left}" y1="${y}" x2="${W-right}" y2="${y}" stroke="var(--bd)" stroke-dasharray="4 6"/><text x="${left-12}" y="${y+4}" text-anchor="end" font-size="11" fill="var(--mu)">${short(v)}</text>`}
 const pathFor=a=>a.map((v,i)=>`${i?'L':'M'} ${px(i)} ${py(v)}`).join(' ');
 if(tline.some(v=>v>0)){s+=`<path d="${pathFor(tline)}" fill="none" stroke="#16a34a" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round"/>`;
  tline.forEach((v,i)=>{s+=`<g><title>${full[i]} Target: ${peso(v)} · ${esc(label)}</title><circle cx="${px(i)}" cy="${py(v)}" r="3.5" fill="#16a34a"/></g>`});
  const same=tline.every(v=>v===tline[0]),lt=tline[tline.length-1];
  s+=`<text x="${W-right+8}" y="${py(lt)-3}" font-size="10" font-weight="700" fill="#16a34a">Target</text><text x="${W-right+8}" y="${py(lt)+10}" font-size="10" font-weight="700" fill="#16a34a">${same?short(tline[0]):'varies'}</text>`}
 if(cum)s+=`<path d="${pathFor(cum)}" fill="none" stroke="var(--ac)" stroke-width="2" stroke-opacity=".55" stroke-dasharray="1 5" stroke-linecap="round"/>`+cum.map((v,i)=>{const ok=tline[i]>0&&v>=tline[i];return`<g><title>${full[i]} cumulative: ${peso(v)}${tline[i]?' · '+(v/tline[i]*100).toFixed(1)+'% of target':''}</title><circle cx="${px(i)}" cy="${py(v)}" r="4" fill="${ok?'#16a34a':'var(--card)'}" stroke="${ok?'#16a34a':'var(--ac)'}" stroke-width="2"/></g>`}).join('');
 s+=`<path d="${pathFor(previous)}" fill="none" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="8 6" stroke-linecap="round" stroke-linejoin="round"/><path d="${pathFor(current)}" fill="none" stroke="var(--ac)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
 previous.forEach((v,i)=>{s+=`<g><title>${full[i]} ${prevName}: ${peso(v)} · ${esc(label)}</title><circle cx="${px(i)}" cy="${py(v)}" r="4.5" fill="var(--card)" stroke="#dc2626" stroke-width="2.5"/></g>`});
 current.forEach((v,i)=>{const x=px(i),y=py(v),ly=Math.max(top+13,y-12);s+=`<g><title>${full[i]} ${curName}: ${peso(v)} · ${esc(label)}${!isM&&tline[i]>0?(v>=tline[i]?' · target reached ✓':' · below target ('+(v/tline[i]*100).toFixed(1)+'%)'):''}</title><circle cx="${x}" cy="${y}" r="5" fill="${!isM&&tline[i]>0&&v>=tline[i]?'#16a34a':'var(--ac)'}" stroke="var(--card)" stroke-width="2"/><text x="${Math.min(W-24,Math.max(left,x))}" y="${ly}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--tx)">${short(v)}</text></g>`});
 labels.forEach((m,i)=>{const x=px(i);s+=`<line x1="${x}" y1="${base}" x2="${x}" y2="${base+5}" stroke="var(--bd)"/><text x="${x}" y="${base+22}" text-anchor="middle" font-size="11" fill="var(--mu)">${m}</text>`});s+='</svg>';
 $('#spch').innerHTML='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:2px 0 12px">'+cards.map(c=>'<div class="card" style="padding:10px 12px"><div class="sub">'+c[0]+'</div><b>'+c[1]+'</b></div>').join('')+'</div><div style="width:100%;overflow:hidden">'+s+'</div><div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:10px"><span><i style="display:inline-block;width:18px;border-top:3px solid var(--ac);vertical-align:middle;margin-right:6px"></i>'+curName+'</span><span><i style="display:inline-block;width:18px;border-top:3px dashed #dc2626;vertical-align:middle;margin-right:6px"></i>'+prevName+'</span>'+(tline.some(v=>v>0)?'<span><i style="display:inline-block;width:18px;border-top:3px dotted #16a34a;vertical-align:middle;margin-right:6px"></i>Monthly Target'+(isM?'':' (green dot = target reached)')+'</span>':'')+(cum?'<span><i style="display:inline-block;width:18px;border-top:3px dotted var(--ac);vertical-align:middle;margin-right:6px"></i>Running total of the weeks (green = target reached)</span>':'')+'</div><div class="sub" style="margin-top:8px">Showing '+esc(label)+'. Use the Year, Month, Branch, Search and Class filters in Spare Parts Report to change this graph. Pick a month to see its weekly income; choose Whole year to see all 12 months. Hover a point for its exact amount.</div>';
}
let spLastW=0;let spRaf=0;new ResizeObserver(()=>{cancelAnimationFrame(spRaf);spRaf=requestAnimationFrame(()=>{const w=$('#spch').clientWidth;if(w&&Math.abs(w-spLastW)>8){spLastW=w;drawSpCh()}})}).observe($('#spch'));
function drawPartsReport(){fillSpBr();$('#sys').value=PER.y;$('#sms').value=PER.m;$('#ys').value=PER.y;$('#ms').value=PER.m;
$('#spinvb').innerHTML=SPB.map((b,i)=>[b,i]).filter(([b])=>spL().includes(b)).map(([b,i])=>{const br=B.find(x=>x.b==b),c=SPC[b]||(br?(br.dc??br.c):''),t=spTarget(b),w=spWeeks(b),s=w.reduce((a,v)=>a+v,0);
let h=`<tr><td><b>${esc(b)}</b></td><td>${c?`<span class="tag ${c}">CLASS ${c}</span>`:'<span class="sub">—</span>'}</td><td class="num">${t?peso(t):'<span class="sub">—</span>'}</td><td class="num">${peso(spMo(b)/D)}</td>`;
w.forEach((v,k)=>{h+=`<td><input class="wv sw" type="text" inputmode="decimal" data-i="${i}" data-k="${k}" value="${v?peso(v):''}" ${PER.m?'':'readonly'} placeholder="₱0"></td><td class="num sdy" data-i="${i}" data-k="${k}">${v?peso(v/(WD[k]*pm())):'—'}</td><td class="spf" data-i="${i}" data-k="${k}">${pc(t?v/t*100:0,v)}</td>`});
return h+spTot(t,s).map((v,j)=>`<td class="num stt" data-i="${i}" data-j="${j}">${v}</td>`).join('')+'</tr>'}).join('')||'<tr><td colspan="23" class="sub">No branches match the current filters.</td></tr>';
spFoot();drawSpCh();
document.querySelectorAll('#spinvb .sw').forEach(e=>{e.onbeforeinput=ev=>{if(ev.data&&/[^0-9,.₱]/.test(ev.data)){ev.preventDefault();alert('Input Numbers Only')}};
e.oninput=()=>{if(/[^0-9,.₱]/.test(e.value)){e.value=e.value.replace(/[^0-9,.₱]/g,'');alert('Input Numbers Only')}
const i=+e.dataset.i,k=+e.dataset.k,b=SPB[i];if(!PER.m)return;const key=pk(PER.m),o=SPW[key]||(SPW[key]={}),a=o[b]||(o[b]=[0,0,0,0,0]);a[k]=Math.max(0,num(e.value));spSave();
const t=spTarget(b),w=spWeeks(b),sel=`[data-i="${i}"][data-k="${k}"]`;document.querySelector('#spinvb .sdy'+sel).textContent=w[k]?peso(w[k]/(WD[k]*pm())):'—';document.querySelector('#spinvb .spf'+sel).innerHTML=pc(t?w[k]/t*100:0,w[k]);
const tot=spTot(t,w.reduce((x,y)=>x+y,0));document.querySelectorAll(`#spinvb .stt[data-i="${i}"]`).forEach(c=>c.innerHTML=tot[c.dataset.j]);spFoot();drawSpCh()};
e.onblur=()=>{const i=+e.dataset.i,k=+e.dataset.k;const v=spWeeks(SPB[i])[k];e.value=v?peso(v):''}})}
const spmsg=t=>{$('#spim').textContent=t};
function spImp(f){if(typeof XLSX=='undefined'){spmsg('Excel library failed to load.');return}const r=new FileReader();r.onload=ev=>{try{
const wb=XLSX.read(ev.target.result,{type:'array'}),K=s=>String(s==null?'':s).toUpperCase().replace(/[^A-Z0-9]/g,''),H=s=>String(s==null?'':s).toLowerCase().replace(/[^a-z0-9]/g,'');
let upd=0,skip=0,sheets=0,hasWk=false;const unk=[];
wb.SheetNames.forEach(sn=>{const rows=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:'',raw:true,blankrows:false});
const hi=rows.findIndex((row,i)=>i<40&&row.some(c=>/^(branch|branchname|branches|store|outlet)$/.test(H(c))));if(hi<0)return;sheets++;
const col={wk:{}};rows[hi].map(H).forEach((h,c)=>{if(!h)return;if(col.b==null&&/^(branch|branchname|branches|store|outlet)$/.test(h))col.b=c;else if(col.c==null&&/^(classification|grade|class)/.test(h))col.c=c;else if(col.t==null&&/target/.test(h)&&!/ideal|daily/.test(h))col.t=c;else if(!/daily|perf|percent|target|achieve|ideal/.test(h)){const mm=h.match(/(?:week|wk|w)(\d)/)||h.match(/(\d)(?:st|nd|rd|th)?(?:week|wk)/);if(mm){const k=+mm[1]-1;if(k>=0&&k<5&&col.wk[k]==null){col.wk[k]=c;hasWk=true}}}});
rows.slice(hi+1).forEach(row=>{const nm=String(row[col.b]==null?'':row[col.b]).replace(/\s+/g,' ').trim().toUpperCase();if(!nm||/^(TOTAL|GRAND TOTAL)/.test(nm)){skip++;return}
const b=SPB.find(n=>K(n)==K(nm));if(!b){unk.push(nm);return}
const cl=col.c!=null&&row[col.c]!==''?row[col.c]:undefined,t=col.t!=null&&row[col.t]!==''?row[col.t]:undefined;
if(cl!==undefined){const g=grade(cl);if(g)SPC[b]=g}if(t!==undefined)SPT[b]=Math.max(0,num(t));if(PER.m)for(let k=0;k<5;k++){if(col.wk[k]==null)continue;const v=row[col.wk[k]];if(v!==''&&v!=null){const key=pk(PER.m),o=SPW[key]||(SPW[key]={}),a=o[b]||(o[b]=[0,0,0,0,0]);a[k]=Math.max(0,num(v))}}upd++})});
if(!sheets){spmsg('Could not find a "Branch" column header in the file.');return}
try{localStorage.setItem('sparePartsTargets',JSON.stringify(SPT));localStorage.setItem('sparePartsClassifications',JSON.stringify(SPC))}catch(e){}
spSave();drawPartsTargets();drawPartsKpis();anim();
spmsg(`Imported: ${upd} branches updated, ${skip} rows skipped.`+(hasWk&&!PER.m?' Weekly incomes were not imported: pick a month first.':'')+(unk.length?` Not in the Spare Parts branch list: ${unk.slice(0,5).join(', ')}${unk.length>5?'…':''}.`:''))
}catch(e){spmsg('Could not read that file: '+(e&&e.message||e))}};r.readAsArrayBuffer(f)}
$('#spxf').onchange=e=>{const f=e.target.files[0];if(f)spImp(f);e.target.value=''};
function spData(){const H=['Branch','Classification','Monthly Spare Parts Target','Ideal Daily Spare Parts Income'];for(let k=1;k<=5;k++)H.push('Week '+k+' Income','Week '+k+' Daily Spare Parts Income','Week '+k+' Performance (%)');H.push('Total Week Income','Total Week Daily Spare Parts Income','Total Performance (%)','Need to Achieve');
const row=(n,c,t,id,w)=>{const s=w.reduce((a,v)=>a+v,0),r=[n,c,t,Math.round(id)];w.forEach((v,k)=>r.push(v,Math.round(v/(WD[k]*pm())),t?+(v/t*100).toFixed(1):0));r.push(s,Math.round(s/(26*pm())),t?+(s/t*100).toFixed(1):0,t?Math.max(0,t-s):0);return r};
const R=SPB.map(b=>{const br=B.find(x=>x.b==b),c=SPC[b]||(br?(br.dc??br.c):'');return row(b,c?'CLASS '+c:'',spTarget(b),spMo(b)/D,spWeeks(b))});
const tt=SPB.reduce((n,b)=>n+spTarget(b),0),ti=SPB.reduce((n,b)=>n+spMo(b)/D,0),tw=[0,1,2,3,4].map(k=>SPB.reduce((n,b)=>n+spWeeks(b)[k],0));
return{H,rows:[...R,row('TOTAL','',tt,ti,tw)]}}
async function spExp(){const dl=window.claude?await claude.use('downloads'):null;if(!dl){spmsg('Download is not available in this view.');return}
if(typeof XLSX=='undefined'){spmsg('Excel library failed to load.');return}
const{H,rows}=spData();const ws=XLSX.utils.aoa_to_sheet([H,...rows]);ws['!cols']=H.map((h,i)=>({wch:i?Math.max(14,h.length+2):22}));
const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Spare Parts Report');const out=XLSX.write(wb,{bookType:'xlsx',type:'array'});
try{await dl.save({filename:'spare-parts-report-'+(PER.m?pk(PER.m):PER.y)+'.xlsx',data:new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})});spmsg('Excel file ready.')}catch(e){spmsg(e&&e.code=='declined'?'Download cancelled.':'Could not download the file.')}}
async function spPdf(){const dl=window.claude?await claude.use('downloads'):null;if(!dl){spmsg('Download is not available in this view.');return}
const J=window.jspdf&&window.jspdf.jsPDF;if(!J){spmsg('PDF library failed to load.');return}
try{const{H,rows}=spData(),doc=new J({orientation:'landscape',unit:'mm',format:'a3'});if(typeof doc.autoTable!='function'){spmsg('PDF table library failed to load.');return}
const lab=PER.m?MN[PER.m-1]+' '+PER.y:'Year '+PER.y,fm=(v,h)=>/Performance/.test(h)?v+'%':/Income|Target|Need to Achieve/.test(h)?(/Week/.test(h)&&!v?'-':'PHP '+Math.round(v).toLocaleString('en-PH')):String(v);
doc.setFontSize(14);doc.text('Spare Parts Report - '+lab,6,10);
doc.autoTable({head:[H],body:rows.map(r=>r.map((v,j)=>fm(v,H[j]))),startY:14,theme:'grid',styles:{fontSize:5.2,cellPadding:.9,halign:'center',valign:'middle',overflow:'linebreak'},headStyles:{fillColor:[20,40,75],textColor:255,fontSize:5,halign:'center'},columnStyles:{0:{halign:'left',fontStyle:'bold'}},margin:{left:6,right:6,top:10,bottom:8},didParseCell:d=>{if(d.section=='body'&&d.row.index==rows.length-1){d.cell.styles.fontStyle='bold';d.cell.styles.fillColor=[230,235,244]}}});
const out=doc.output('arraybuffer');
await dl.save({filename:'spare-parts-report-'+(PER.m?pk(PER.m):PER.y)+'.pdf',data:new Blob([out],{type:'application/pdf'})});spmsg('PDF file ready.')}catch(e){spmsg(e&&e.code=='declined'?'Download cancelled.':'Could not create the PDF file.')}}
$('#spxe').onclick=()=>dlOpen('sp');
// theme/nav
document.querySelectorAll('.tw').forEach(w=>{let d=0,x0=0,s0=0;w.addEventListener('pointerdown',e=>{if(e.pointerType!='mouse'||e.target.closest('input,select,button'))return;d=1;x0=e.clientX;s0=w.scrollLeft;w.classList.add('drag')});addEventListener('pointermove',e=>{if(d)w.scrollLeft=s0-(e.clientX-x0)});addEventListener('pointerup',()=>{d=0;w.classList.remove('drag')})});
$('#hz').onclick=()=>$('.app').classList.toggle('open');
document.querySelector('main').addEventListener('click',()=>$('.app').classList.remove('open'));
$('#dt').textContent=new Date().toLocaleDateString('en-PH',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
$('#navToggle').onclick=e=>{const hidden=$('.app').classList.toggle('nav-hidden'),b=e.currentTarget;b.setAttribute('aria-label',hidden?'Show sidebar':'Hide sidebar');b.title=hidden?'Show sidebar':'Hide sidebar'};$('#th').onclick=()=>{const r=document.documentElement,d=r.dataset.theme!=='light';r.dataset.theme=d?'light':'dark'};
const T={ov:'Overview',svc:'Service Mechanic Performance',asr:'After Sales Report',parts:'Spare Parts Monitoring',fac:'Admin · Branch Facility Concerns',mgr:'Manage Branches',spbr:'Spare Parts Branches','ad-memo':'Memo Preview','ad-unif':'Uniform Monitoring','ad-reno':'Branch Renovation Report','ad-trav':'Travel Expense','ad-cont':'Contract Preview'};
document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.nav button,.sec').forEach(e=>e.classList.remove('on'));b.classList.add('on');$('#'+b.dataset.s).classList.add('on');$('#ttl').textContent=T[b.dataset.s];if(b.dataset.s=='asr')drawAsr();anim()});
// kpi
function kpi(el,a){el.innerHTML=a.map(([l,v,d,f,c])=>`<div class="card kpi"><div class="l">${l}</div><div class="v" data-v="${v}" data-f="${f||''}">0</div><div class="d ${c||''}">${d}</div></div>`).join('')}
function anim(){document.querySelectorAll('.sec.on .v').forEach(e=>{const v=+e.dataset.v,f=e.dataset.f,t0=performance.now();(function s(t){const p=Math.min(1,(t-t0)/900),x=v*(1-Math.pow(1-p,3));e.textContent=f=='s'?e.dataset.v:f=='p'?peso(x):f=='%'?x.toFixed(1)+'%':Math.round(x);if(p<1)requestAnimationFrame(s)})(t0)});
 setTimeout(()=>document.querySelectorAll('.sec.on .bar i').forEach(i=>i.style.width=i.dataset.w+'%'),50)}
function drawK1(){const tT=B.reduce((s,x)=>s+TG(x),0),byArea=new Map();B.forEach(x=>{const daily=x.wi.reduce((s,w)=>s+w,0)/(26*pm());byArea.set(x.ar,(byArea.get(x.ar)||0)+daily)});const top=[...byArea].filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1])[0],area=top?top[0]:'—',daily=top?top[1]:0;kpi($('#k1'),[['Total Mechanics',B.reduce((s,x)=>s+x.m,0),B.length+' branches'],['Monthly Target',tT,'Combined all branches','p'],['Top Performing Area',area,daily?'Total week daily service income · '+peso(daily):'No weekly income yet','s'],['Branches',B.length,'Total branches']]);drawNotices()}
function drawPartsKpis(){const total=SPB.reduce((s,b)=>s+spMo(b),0),set=SPB.filter(b=>spMo(b)>0).length;kpi($('#k2'),[['Spare Parts Branches',SPB.length,'TOTAL 3S &amp; MS SHOPS'],['Targets Set',set,'Branches with a target'],['Monthly Spare Parts Target',total,'Combined spare-parts target','p']])}
function fk(){}
// chart
function noticeRows(list){return list.map(({x,target,income})=>'<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--bd)"><div><b>'+esc(x.b)+'</b><div class="sub">'+esc(x.ar)+'</div></div><span class="sub">Needs '+peso(target-income)+' · '+peso(income)+' / '+peso(target)+'</span></div>').join('')}
function drawNotices(){if(!B.length){window.__noticeL=[];if($('#noticeDlg').open)$('#noticeDlg').close();$('#mix').innerHTML='<p class="sub">No branch data yet. Add a branch to begin.</p>';return}const ar=$('#a1').value,AL=ar?' in '+ar:'',L=B.filter(x=>!ar||x.ar==ar).map(x=>({x,target:TG(x),income:x.wi.reduce((s,w)=>s+w,0)})).filter(o=>o.target>o.income).sort((a,b)=>(b.target-b.income)-(a.target-a.income));window.__noticeL=L;if(!L.length){if($('#noticeDlg').open)$('#noticeDlg').close();$('#mix').innerHTML='<p class="sub">All branches'+AL+' have achieved the selected period target.</p>';return}const shown=L.slice(0,5),extra=L.slice(5);$('#mix').innerHTML='<p class="sub">Branches'+AL+' below the selected period target'+(L.length>5?' · Showing 5 of '+L.length:'')+':</p>'+noticeRows(shown)+(L.length>5?'<p><button type="button" class="tbtn" id="moreNotices">Show More</button></p>':'');if(L.length>5)$('#moreNotices').onclick=()=>{const dlg=$('#noticeDlg');$('#noticeDlgSub').textContent='Showing '+extra.length+' additional branches below the selected period target.';$('#noticeItems').innerHTML=noticeRows(extra);dlg.showModal()};if($('#noticeDlg').open&&L.length>5){$('#noticeDlgSub').textContent='Showing '+extra.length+' additional branches below the selected period target.';$('#noticeItems').innerHTML=noticeRows(extra)}}
$('#closeNotices').onclick=()=>$('#noticeDlg').close();
function drawCh(){window.__chData=null;
 if(!B.length){$('#ch').innerHTML='<p class="sub">No branch data yet. Add a branch to begin.</p>';$('#mix').innerHTML='<p class="sub">No branch data yet.</p>';return}
 const L=fB(),isM=!!PER.m,prevYear=PER.y-1,key=(y,m)=>y+'-'+String(m).padStart(2,'0'),wk=(x,y,m)=>(x.wp&&x.wp[key(y,m)])||[],sel=$('#b1').value,active=sel||$('#q1').value||$('#a1').value||$('#c1').value,
 label=sel?sel:active?'Filtered Branches ('+L.length+')':'All Branches';
 $('#chT').textContent=(isM?'Weekly Income · '+MN[PER.m-1]+' '+PER.y:'Monthly Income · '+PER.y)+' · '+label+' (₱)';
 if(!L.length){$('#ch').innerHTML='<p class="sub">No branches match the current filters.</p>';return}
 const tgtOf=(y,m)=>L.reduce((sum,x)=>{const q=x.mo&&x.mo[key(y,m)];return sum+(q&&q.t!=null?+q.t:+(x.dt??x.t??0))},0),sum=a=>a.reduce((n,v)=>n+v,0);
 let labels,full,current,previous,scaleExtra,curName,prevName,cards,tline=[],cum=null;
 if(isM){
  const ws=y=>[0,1,2,3,4].map(i=>L.reduce((t,x)=>t+(+wk(x,y,PER.m)[i]||0),0));
  labels=[1,2,3,4,5].map(i=>'Week '+i);full=labels;current=ws(PER.y);previous=ws(prevYear);cum=current.map((v,i)=>current.slice(0,i+1).reduce((a,b)=>a+b,0));tline=labels.map(()=>tgtOf(PER.y,PER.m));scaleExtra=tline.concat(cum);
  curName=MN[PER.m-1]+' '+PER.y;prevName=MN[PER.m-1]+' '+prevYear;
  const cs=sum(current),ps=sum(previous),t=tgtOf(PER.y,PER.m),pf=t?cs/t*100:0;
  cards=[['Total Income · '+curName,peso(cs)],['Total Income · '+prevName,peso(ps)],['Monthly Target',peso(t)],['Performance',cs?pf.toFixed(1)+'%':'—']];
 }else{
  const months=Array.from({length:12},(_,i)=>i+1),tot=y=>months.map(m=>L.reduce((t,x)=>t+sum(wk(x,y,m).map(n=>+n||0)),0));
  labels=MN.map(m=>m.slice(0,3));full=MN;current=tot(PER.y);previous=tot(prevYear);scaleExtra=months.map(m=>tgtOf(PER.y,m)).concat(months.map(m=>tgtOf(prevYear,m)));tline=months.map(m=>tgtOf(PER.y,m));
  curName=String(PER.y);prevName=String(prevYear);
  const bi=current.indexOf(Math.max(...current));
  cards=[['Total Income of Year '+PER.y,peso(sum(current))],['Total Income of Year '+prevYear,peso(sum(previous))],['Top month in '+PER.y,current[bi]>0?MN[bi]:'—'],['Months that reached the target',current.filter((v,i)=>tline[i]>0&&v>=tline[i]).length+' of '+tline.filter(v=>v>0).length]];
 }
 if(!current.concat(previous).some(v=>v>0)){$('#ch').innerHTML='<p class="sub">No income recorded for '+esc(label)+' in '+(isM?curName+' or '+prevName:'these years')+'.</p>';return}
 window.__chData={title:$('#chT').textContent,labels:full,curName,prevName,current,previous,tline,cum,isM,cards};
 const n=labels.length,short=v=>v>=1000000?'₱'+(v/1000000).toFixed(1)+'m':v>=1000?'₱'+(v/1000).toFixed(0)+'k':peso(v),
 W=720,H=360,left=64,right=84,top=28,bottom=48,pw=W-left-right,ph=H-top-bottom,mx=Math.max(1,...scaleExtra,...current,...previous),px=i=>left+i*pw/(n-1),py=v=>top+ph-v/mx*ph,base=top+ph;
 let s=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:100%;height:auto;display:block" role="img" aria-label="Income comparison for ${esc(label)}: ${curName} and ${prevName}">`;
 for(let i=0;i<=4;i++){const v=mx*(4-i)/4,y=top+i*ph/4;s+=`<line x1="${left}" y1="${y}" x2="${W-right}" y2="${y}" stroke="var(--bd)" stroke-dasharray="4 6"/><text x="${left-12}" y="${y+4}" text-anchor="end" font-size="11" fill="var(--mu)">${short(v)}</text>`}
 const pathFor=a=>a.map((v,i)=>`${i?'L':'M'} ${px(i)} ${py(v)}`).join(' ');
 if(tline.some(v=>v>0)){s+=`<path d="${pathFor(tline)}" fill="none" stroke="#16a34a" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round"/>`;
  tline.forEach((v,i)=>{s+=`<g><title>${full[i]} Target: ${peso(v)} · ${esc(label)}</title><circle cx="${px(i)}" cy="${py(v)}" r="3.5" fill="#16a34a"/></g>`});
  const same=tline.every(v=>v===tline[0]),lt=tline[tline.length-1];
  s+=`<text x="${W-right+8}" y="${py(lt)-3}" font-size="10" font-weight="700" fill="#16a34a">Target</text><text x="${W-right+8}" y="${py(lt)+10}" font-size="10" font-weight="700" fill="#16a34a">${same?short(tline[0]):'varies'}</text>`}
 if(cum)s+=`<path d="${pathFor(cum)}" fill="none" stroke="var(--ac)" stroke-width="2" stroke-opacity=".55" stroke-dasharray="1 5" stroke-linecap="round"/>`+cum.map((v,i)=>{const ok=tline[i]>0&&v>=tline[i];return`<g><title>${full[i]} cumulative: ${peso(v)}${tline[i]?' · '+(v/tline[i]*100).toFixed(1)+'% of target':''}</title><circle cx="${px(i)}" cy="${py(v)}" r="4" fill="${ok?'#16a34a':'var(--card)'}" stroke="${ok?'#16a34a':'var(--ac)'}" stroke-width="2"/></g>`}).join('');
 s+=`<path d="${pathFor(previous)}" fill="none" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="8 6" stroke-linecap="round" stroke-linejoin="round"/><path d="${pathFor(current)}" fill="none" stroke="var(--ac)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
 previous.forEach((v,i)=>{s+=`<g><title>${full[i]} ${prevName}: ${peso(v)} · ${esc(label)}</title><circle cx="${px(i)}" cy="${py(v)}" r="4.5" fill="var(--card)" stroke="#dc2626" stroke-width="2.5"/></g>`});
 current.forEach((v,i)=>{const x=px(i),y=py(v),ly=Math.max(top+13,y-12);s+=`<g><title>${full[i]} ${curName}: ${peso(v)} · ${esc(label)}${!isM&&tline[i]>0?(v>=tline[i]?' · target reached ✓':' · below target ('+(v/tline[i]*100).toFixed(1)+'%)'):''}</title><circle cx="${x}" cy="${y}" r="5" fill="${!isM&&tline[i]>0&&v>=tline[i]?'#16a34a':'var(--ac)'}" stroke="var(--card)" stroke-width="2"/><text x="${Math.min(W-24,Math.max(left,x))}" y="${ly}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--tx)">${short(v)}</text></g>`});
 labels.forEach((m,i)=>{const x=px(i);s+=`<line x1="${x}" y1="${base}" x2="${x}" y2="${base+5}" stroke="var(--bd)"/><text x="${x}" y="${base+22}" text-anchor="middle" font-size="11" fill="var(--mu)">${m}</text>`});s+='</svg>';
 $('#ch').innerHTML='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:2px 0 12px">'+cards.map(c=>'<div class="card" style="padding:10px 12px"><div class="sub">'+c[0]+'</div><b>'+c[1]+'</b></div>').join('')+'</div><div style="width:100%;overflow:hidden">'+s+'</div><div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:10px"><span><i style="display:inline-block;width:18px;border-top:3px solid var(--ac);vertical-align:middle;margin-right:6px"></i>'+curName+'</span><span><i style="display:inline-block;width:18px;border-top:3px dashed #dc2626;vertical-align:middle;margin-right:6px"></i>'+prevName+'</span>'+(tline.some(v=>v>0)?'<span><i style="display:inline-block;width:18px;border-top:3px dotted #16a34a;vertical-align:middle;margin-right:6px"></i>Monthly Target'+(isM?'':' (green dot = target reached)')+'</span>':'')+(cum?'<span><i style="display:inline-block;width:18px;border-top:3px dotted var(--ac);vertical-align:middle;margin-right:6px"></i>Running total of the weeks (green = target reached)</span>':'')+'</div><div class="sub" style="margin-top:8px">Showing '+esc(label)+'. Use the Year, Month, Branch, Area and Grade filters in Branch Performance to change this graph. Pick a month to see its weekly income; choose Whole year to see all 12 months. Hover a point for its exact amount.</div>';
}
// table
function fB(){const q=$('#q1').value.toLowerCase(),c=$('#c1').value,a=$('#a1').value,b=$('#b1').value;return B.filter(x=>(!b||x.b==b)&&x.b.toLowerCase().includes(q)&&(!c||x.c==c)&&(!a||x.ar==a))}
function fillBr(){const e=$('#b1'),v=e.value;e.innerHTML='<option value="">All branches</option>'+B.map(x=>`<option value="${esc(x.b)}">${esc(x.b)}</option>`).join('');e.value=B.some(x=>x.b==v)?v:''}
let sk='b',sd=1;
function rt(){const q=$('#q1').value.toLowerCase(),c=$('#c1').value,a=$('#a1').value;
$('#tb').innerHTML=fB().sort((a,b)=>(a[sk]>b[sk]?1:-1)*sd).map(x=>`<tr><td><b>${x.b}</b></td><td>${x.ar}</td><td class="num">${x.m}</td><td><span class="tag ${x.c}">${GR[x.c]}</span></td><td class="num">${peso(TG(x))}</td><td class="num">${peso(x.d)}</td>${wk(x)}</tr>`).join('');document.querySelectorAll('#tb .wi').forEach(e=>e.oninput=()=>{const x=B[e.dataset.i],k=+e.dataset.k;x.w[k]=Math.max(0,+e.value||0);document.querySelector(`#tb .pf[data-i="${e.dataset.i}"][data-k="${k}"]`).innerHTML=pc(perf(x,k),x.w[k]);sv()});document.querySelectorAll('#tb .wv').forEach(e=>{
 e.onbeforeinput=ev=>{if(ev.data&&/[^0-9,.₱]/.test(ev.data)){ev.preventDefault();alert('Input Numbers Only')}};
 e.oninput=()=>{const invalid=/[^0-9,.₱]/.test(e.value);if(invalid){e.value=e.value.replace(/[^0-9,.₱]/g,'');alert('Input Numbers Only')}const x=B[e.dataset.i],k=+e.dataset.k,s=`[data-i="${e.dataset.i}"][data-k="${k}"]`;x.wi[k]=Math.max(0,num(e.value));document.querySelector('#tb .dy'+s).textContent=dv(x,k);document.querySelector('#tb .pf'+s).innerHTML=pc(perf(x,k),x.wi[k]);document.querySelectorAll('#tb .tt[data-i="'+e.dataset.i+'"]').forEach(c=>c.innerHTML=tc(x)[c.dataset.j]);ft();drawK1();drawCh();anim();sv()};
 e.onblur=()=>{const x=B[e.dataset.i],k=+e.dataset.k;e.value=x.wi[k]?peso(x.wi[k]):''};
});document.querySelectorAll('#tb .sv').forEach(e=>{e.oninput=()=>{const c=e.value.replace(/[^0-9]/g,'');if(c!==e.value)e.value=c;const x=B[e.dataset.i],k=+e.dataset.k;if(!PER.m)return;x.sw[k]=parseInt(c,10)||0;document.querySelectorAll('#tb .tt[data-i="'+e.dataset.i+'"]').forEach(c=>c.innerHTML=tc(x)[c.dataset.j]);ft();sv()}});ft();anim()}
document.querySelectorAll('th[data-k]').forEach(h=>h.onclick=()=>{sd=sk==h.dataset.k?-sd:1;sk=h.dataset.k;rt()});
$('#q1').oninput=$('#c1').onchange=$('#a1').onchange=$('#b1').onchange=()=>{rt();drawCh()};$('#a1').addEventListener('change',()=>drawNotices());

function drawPartsTargets(){const q=$('#qpt').value.toLowerCase(),visible=SPB.filter(b=>b.toLowerCase().includes(q)),render=(id,list,ro)=>{$('#'+id).innerHTML=list.map(b=>{const branch=B.find(x=>x.b==b),fallback=branch?(branch.dc??branch.c):'',c=SPC[b]||fallback,target=spMo(b);if(ro)return`<tr><td><b>${esc(b)}</b></td><td>${c?`<span class="tag ${c}">CLASS ${c}</span>`:'<span class="sub">—</span>'}</td><td class="num">${target?peso(target):'<span class="sub">—</span>'}</td><td class="num">${peso(target/D)}</td></tr>`;return`<tr><td><b>${esc(b)}</b></td><td><select class="pt-class tbtn ${c}" data-b="${esc(b)}" aria-label="Classification for ${esc(b)}"><option value="">Select classification</option>${['A','B','C'].map(k=>`<option value="${k}"${k==c?' selected':''}>CLASS ${k}</option>`).join('')}</select></td><td><input class="pt-target" type="number" min="0" step="1000" data-b="${esc(b)}" value="${target||''}" placeholder="₱" aria-label="Monthly spare-parts target for ${esc(b)}"></td><td class="num">${peso(target/D)}</td></tr>`}).join('')||'<tr><td colspan="4" class="sub">No branches found.</td></tr>'};render('sptb',visible);drawPartsReport();document.querySelectorAll('.pt-class').forEach(e=>e.onchange=()=>{SPC[e.dataset.b]=e.value;try{localStorage.setItem('sparePartsClassifications',JSON.stringify(SPC))}catch(e){}drawPartsTargets();anim()});document.querySelectorAll('.pt-target').forEach(e=>e.onchange=()=>{const v=Math.max(0,+e.value||0);if(PER.m){const k=PER.y+'-'+String(PER.m).padStart(2,'0');(SPTM[k]||(SPTM[k]={}))[e.dataset.b]=v;try{localStorage.setItem('sparePartsTargetsMonthly',JSON.stringify(SPTM))}catch(e){}}else{SPT[e.dataset.b]=v;try{localStorage.setItem('sparePartsTargets',JSON.stringify(SPT))}catch(e){}}drawPartsTargets();drawPartsKpis();anim()})}
$('#qpt').oninput=drawPartsTargets;
$('#spq').oninput=$('#spb1').onchange=$('#spc1').onchange=drawPartsReport;
// facility
function fo(){}
function rf(){const s='',p='';
$('#fl').innerHTML=F.filter(f=>(!s||f.s==s)&&(!p||f.p==p)).map(f=>`<div class="card ${f.p}"><div style="display:flex;justify-content:space-between;gap:6px"><b>${f.b}</b><span class="tag ${f.p}">${f.p}</span></div><div class="sub">#${f.id} · ${f.k} · ${f.dt}</div><p>${f.d}</p><select data-i="${f.id}" class="tbtn">${['Open','Ongoing','Resolved'].map(x=>`<option${x==f.s?' selected':''}>${x}</option>`).join('')}</select></div>`).join('')||'<p class="sub">No concerns match.</p>';
document.querySelectorAll('#fl select').forEach(e=>e.onchange=()=>{F.find(f=>f.id==e.dataset.i).s=e.value;fk();rf();anim()})}


// branch manager

const esc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const WD=[5.2,5.2,5.2,5.2,5.2];
function ft(){const q=$('#q1').value.toLowerCase(),c=$('#c1').value,a=$('#a1').value,L=fB(),S=f=>L.reduce((s,x)=>s+f(x),0),T=S(x=>TG(x));
let h=`<td>TOTAL (${L.length})</td><td></td><td class="num">${S(x=>x.m)}</td><td></td><td class="num">${peso(T)}</td><td class="num">${peso(S(x=>x.d))}</td>`;
for(let k=0;k<5;k++){const w=S(x=>x.wi[k]),sr=S(x=>(x.sw&&x.sw[k])||0);h+=`<td class="num">${w?peso(w):'—'}</td><td class="num">${w?peso(w/(WD[k]*pm())):'—'}</td><td class="num src">${sr||'—'}</td><td>${pc(T?w/T*100:0,w)}</td>`}
const s=S(x=>x.wi.reduce((p,n)=>p+n,0)),tsr=S(x=>(x.sw||[]).reduce((p,n)=>p+(+n||0),0));
h+=`<td class="num">${s?peso(s):'—'}</td><td class="num">${s?peso(s/(26*pm())):'—'}</td><td class="num">${tsr||'—'}</td><td>${pc(T?s/T*100:0,s)}</td><td class="num">${T>s?peso(T-s):'✔ Achieved'}</td>`;
$('#tf').innerHTML='<tr>'+h+'</tr>'}
const MN=['January','February','March','April','May','June','July','August','September','October','November','December'],PER={y:new Date().getFullYear(),m:new Date().getMonth()+1},pk=m=>PER.y+'-'+String(m).padStart(2,'0'),pm=()=>PER.m?1:12,TG=x=>PER.m?x.t:x.ty;
function sx(x){if(!x.sr)x.sr={};if(!x.wp)x.wp={};if(!x.mo)x.mo={};if(x.dm==null){x.dm=x.m;x.dt=x.t;x.dc=x.c}
const o=PER.m&&x.mo[pk(PER.m)]||{m:x.dm,t:x.dt,c:x.dc};x.m=o.m;x.t=o.t;x.c=o.c;x.d=x.t/D;
x.ty=0;for(let m=1;m<=12;m++){const q=x.mo[pk(m)];x.ty+=q?q.t:x.dt}
if(PER.m){const k=pk(PER.m);x.wi=x.wp[k]||(x.wp[k]=[0,0,0,0,0])}else x.wi=[0,1,2,3,4].map(i=>{let s=0;for(let m=1;m<=12;m++){const a=x.wp[pk(m)];if(a)s+=a[i]}return s});if(PER.m){const k=pk(PER.m);x.sw=x.sr[k]||(x.sr[k]=[0,0,0,0,0])}else x.sw=[0,1,2,3,4].map(i=>{let s=0;for(let m=1;m<=12;m++){const a=x.sr[pk(m)];if(a)s+=+a[i]||0}return s})}
function sp(){B.forEach(sx);const L=PER.m?MN[PER.m-1]+' '+PER.y+' · monthly view':'Year '+PER.y+' · all 12 months combined (targets added up)';$('#pl').textContent=L;$('#spl').textContent=L}
function fillPer(){const y0=new Date().getFullYear();$('#ys').innerHTML=[y0-2,y0-1,y0,y0+1,y0+2].map(y=>`<option${y==PER.y?' selected':''}>${y}</option>`).join('');$('#ms').innerHTML='<option value="0">Whole year</option>'+MN.map((n,i)=>`<option value="${i+1}"${i+1==PER.m?' selected':''}>${n}</option>`).join('');$('#ys').onchange=$('#ms').onchange=()=>{PER.y=+$('#ys').value;PER.m=+$('#ms').value;refreshAll(1)}}
function perf(x,k){return x.t?x.wi[k]/TG(x)*100:0}
function tc(x){const s=x.wi.reduce((a,b)=>a+b,0),t=TG(x),r=(x.sw||[]).reduce((a,b)=>a+(+b||0),0);return[s?peso(s):'—',s?peso(s/(26*pm())):'—',pc(t?s/t*100:0,s),t>s?peso(t-s):'✔ Achieved',r||'—']}
function dv(x,k){return x.wi[k]?peso(x.wi[k]/(WD[k]*pm())):'—'}
function pc(p,w){return w?`<span class="tag ${p>=100?'ok':p>=80?'wn':'er'}">${p.toFixed(1)}%</span>`:'<span class="sub">—</span>'}
function wk(x){const i=B.indexOf(x),ic=(v,k)=>`<td><input class="wv" type="text" inputmode="decimal" data-i="${i}" data-k="${k}" value="${v?peso(v):''}" ${PER.m?'':'readonly'} placeholder="₱0"></td>`;return x.wi.map((w,k)=>ic(w,k)+`<td class="num dy" data-i="${i}" data-k="${k}">${dv(x,k)}</td><td class="src"><input class="sv" type="text" inputmode="numeric" data-i="${i}" data-k="${k}" value="${(x.sw&&x.sw[k])||''}" ${PER.m?'':'readonly'} placeholder="0"></td><td class="pf" data-i="${i}" data-k="${k}">${pc(perf(x,k),w)}</td>`).join('')+[0,1,4,2,3].map(j=>`<td class="num tt" data-i="${i}" data-j="${j}">${tc(x)[j]}</td>`).join('')}
function rc(x){if(!x.w)x.w=[0,0,0,0,0];if(!x.wp)x.wp={};if(!x.c)x.c=x.m>=8?'A':x.m>=5?'B':'C';x.d=x.t/D;x.p=x.t?x.a/x.t*100:0}
function load(a){B.length=0;a.forEach(([b,m,t,v,ar,c,w,wp,mo,dm,dt,dc,spt,sr])=>{const x={b,m,t,a:v,ar,c,w,mo,dm,dt,dc,spt:+spt||0,sr:sr&&typeof sr=='object'&&!Array.isArray(sr)?sr:{},wp:Array.isArray(wp)?{[pk(PER.m||new Date().getMonth()+1)]:wp}:wp};rc(x);B.push(x)})}
function sv(){try{localStorage.setItem('bd2',JSON.stringify(B.map(x=>[x.b,x.m,x.t,x.a,x.ar,x.c,x.w,x.wp,x.mo,x.dm,x.dt,x.dc,x.spt,x.sr])))}catch(e){}}
const DEF=JSON.stringify([]);
try{const s=JSON.parse(localStorage.getItem('bd2'));if(Array.isArray(s)&&s.length)load(s)}catch(e){}
try{const p=JSON.parse(localStorage.getItem('sparePartsTargets'));if(p&&typeof p=='object'&&!Array.isArray(p))SPT=p}catch(e){}
try{const p=JSON.parse(localStorage.getItem('sparePartsClassifications'));if(p&&typeof p=='object'&&!Array.isArray(p))SPC=p}catch(e){}
B.forEach(x=>{if(SPB.includes(x.b)&&SPT[x.b]==null&&x.spt!=null)SPT[x.b]=x.spt});
function wb(){B.forEach(x=>{if(!x.mo)x.mo={};if(PER.m)x.mo[pk(PER.m)]={m:x.m,t:x.t,c:x.c};else{x.dm=x.m;x.dt=x.t;x.dc=x.c}})}
const ASP=['3S SAN PABLO','3S STA ROSA','3S CALAMBA','3S LUCENA','MS GUMACA','MS INFANTA'],ASPL=ASP.map(b=>({b})),asList=k=>k=='parts'?ASPL:B;
const ASS=[['parts','3S Parts Sales'],['svc','Service Revenue'],['oil','Multi-Brand Oil Sales']];
let AS={parts:{},svc:{},oil:{}};try{const p=JSON.parse(localStorage.getItem('afterSalesReport'));if(p&&typeof p=='object'&&!Array.isArray(p))AS=Object.assign(AS,p)}catch(e){}
const asSave=()=>{try{localStorage.setItem('afterSalesReport',JSON.stringify(AS))}catch(e){}};
const asGet=(k,b,y=PER.y,mo=PER.m)=>{const g=m=>{const ky=y+'-'+String(m).padStart(2,'0'),o=AS[k]&&AS[k][ky]&&AS[k][ky][b];let t=+(o&&o.t)||0;if(k=='parts'){t=spM(b,y,m)}else if(k=='svc'&&!(t>0)){const x=B.find(z=>z.b==b),q=x&&x.mo&&x.mo[ky];t=x?(q&&q.t!=null?+q.t:+(x.dt??x.t??0))||0:0}const sf=+(o&&(o.sf!=null?o.sf:o.a))||0,nc=+(o&&o.nc)||0,fcs=k=='svc'?nc*30:+(o&&o.fcs)||0;return{t,a:k=='svc'?sf+fcs:+(o&&o.a)||0,sf,fcs,nc,pm:+(o&&o.pm)||0,py:+(o&&o.py)||0}};if(mo)return g(mo);let t=0,a=0,sf=0,fcs=0,nc=0,pm=0,py=0;for(let m=1;m<=12;m++){const o=g(m);t+=o.t;a+=o.a;sf+=o.sf;fcs+=o.fcs;nc+=o.nc;pm+=o.pm;py+=o.py}return{t,a,sf,fcs,nc,pm,py}};
const asUG=(y=PER.y,mo=PER.m)=>{const g=m=>{const ky=y+'-'+String(m).padStart(2,'0'),o=AS.units&&AS.units[ky],t=B.reduce((s,x)=>s+((x.sr&&x.sr[ky])||[]).reduce((q,n)=>q+(+n||0),0),0);return{t,a:t}};if(mo)return g(mo);let t=0,a=0;for(let m=1;m<=12;m++){const o=g(m);t+=o.t;a+=o.a}return{t,a}};
const nf=n=>Math.round(n).toLocaleString('en-PH');
function asUCalc(){const o=asUG(),pv=asUG(PER.y-1,PER.m).a,v=o.t?(o.a/o.t-1)*100:0,yo=pv?(pv-o.a)/pv*100:null;
 $('#asUv').innerHTML=o.t?`<span class="tag ${v>=0?'ok':'er'}">${v>=0?'+':'−'}${Math.abs(v).toFixed(1)}%</span>`:'—';
 $('#asUp').innerHTML=o.t?pc(o.a/o.t*100,1):'—';
 $('#asUy').innerHTML=yo==null?'—':`<span class="tag ${yo>=0?'ok':'er'}">${yo>=0?'▲ +':'▼ −'}${Math.abs(yo).toFixed(1)}%</span>`}
function asUnits(){const o=asUG(),pY=PER.m>1?PER.y:PER.y-1,pM=PER.m?(PER.m>1?PER.m-1:12):0,v=n=>n?nf(n):'—';
 $('#asUn').innerHTML=`<tr><td>Total Unit Served</td><td class="num">${v(o.t)}</td><td class="num">${v(asUG(PER.y-1,PER.m).a)}</td><td class="num">${v(o.a)}</td><td class="num" id="asUv"></td><td id="asUp"></td><td class="num" id="asUy"></td></tr>`;
 asUCalc()}
const asTot=(k,list,y=PER.y,mo=PER.m)=>list.reduce((r,x)=>{const o=asGet(k,x.b,y,mo);r.t+=o.t;r.a+=o.a;return r},{t:0,a:0});
function fillAsPer(){const y0=new Date().getFullYear();$('#asy').innerHTML=[y0-2,y0-1,y0,y0+1,y0+2].map(y=>`<option${y==PER.y?' selected':''}>${y}</option>`).join('');$('#asm').innerHTML='<option value="0">Whole year</option>'+MN.map((n,i)=>`<option value="${i+1}"${i+1==PER.m?' selected':''}>${n}</option>`).join('');$('#asy').onchange=$('#asm').onchange=()=>{PER.y=+$('#asy').value;PER.m=+$('#asm').value;refreshAll(1)}}
function asCalc(){
 const cells=(t,a)=>[a?pc(t?a/t*100:0,a):'<span class="sub">—</span>',t?(t>a?peso(t-a):'✔ Achieved'):'—'];
 document.querySelectorAll('#asr .asn').forEach(e=>{const x=asList(e.dataset.k)[+e.dataset.i],o=asGet(e.dataset.k,x.b),c=cells(o.t,o.a);e.querySelector('.ap').innerHTML=c[0];e.querySelector('.an').textContent=c[1]});
 let T=0,A=0,h='';const L=B;
 ASS.forEach(([k,n])=>{const o=asTot(k,asList(k)),vis=asTot(k,asVis(k));T+=o.t;A+=o.a;const c=cells(vis.t,vis.a);if(k=='parts'){$('#asf-parts').innerHTML=asPartsFoot(asVis('parts'));return}if(k=='oil'){$('#asf-oil').innerHTML=asOilFoot(asVis('oil'));asOilLive();return}if(k=='svc'){$('#asf-svc').innerHTML=asSvcFoot(asVis('svc'));asSvcLive();return}
  $('#asf-'+k).innerHTML=`<tr><td>TOTAL</td><td class="num">${vis.t?peso(vis.t):'—'}</td><td class="num">${vis.a?peso(vis.a):'—'}</td><td>${c[0]}</td><td class="num">${c[1]}</td></tr>`});
 const pct=(a,t)=>t?(a/t*100):0,f1=v=>v.toFixed(1)+'%';
  $('#asPh').textContent='Previous Year';$('#asMh').textContent='Current Year';
 const pY=PER.m>1?PER.y:PER.y-1,pM=PER.m?(PER.m>1?PER.m-1:12):0;
 const row=(n,t,pp,a,pv)=>{const v=t?(a/t-1)*100:0,yo=pp?(pp-a)/pp*100:null,b=x=>x;
  return`<tr><td>${b(esc(n))}</td><td class="num">${t?peso(t):'—'}</td><td class="num">${pp?peso(pp):'—'}</td><td class="num">${a?peso(a):'—'}</td><td class="num">${t?`<span class="tag ${v>=0?'ok':'er'}">${v>=0?'+':'−'}${Math.abs(v).toFixed(1)}%</span>`:'—'}</td><td>${t?pc(a/t*100,1):'—'}</td><td class="num">${yo==null?'—':`<span class="tag ${yo>=0?'ok':'er'}">${yo>=0?'▲ +':'▼ −'}${Math.abs(yo).toFixed(1)}%</span>`}</td></tr>`};
 let rt_=0,ra=0,rp=0;
 $('#asTb').innerHTML=ASS.map(([k,n])=>{const o=asTot(k,asList(k)),pv=asTot(k,asList(k),PER.y-1).a,pp=asTot(k,asList(k),PER.y-1,PER.m)[k=='parts'?'t':'a'];rt_+=o.t;ra+=o.a;rp+=pv;return row({parts:'Parts Sales Revenue (3S Shops)',svc:'Service Revenue',oil:'MB Oil Sales'}[k]||n,o.t,pp,k=='parts'?o.t:o.a,pv)}).join('');
  anim()}
const asVis=k=>{const q=$('#asq').value.toLowerCase();return asList(k).filter(x=>x.b.toLowerCase().includes(q))};
const asPV=x=>{const pm=PER.m?(PER.m>1?PER.m-1:12):0,pY=PER.m>1?PER.y:PER.y-1,t=asGet('parts',x.b).t;return{t,py:asGet('parts',x.b,PER.y-1,PER.m).t,cy:t,pm:pm?asGet('parts',x.b,pY,pm).t:0}};
const asPf=(t,c)=>t?pc(c/t*100,1):'<span class="sub">—</span>',asF=v=>v?peso(v):'—',asGr=(p,c)=>{if(!p)return'—';const g=(p-c)/p*100;return`<span class="tag ${g>=0?'ok':'er'}">${g>=0?'▲ +':'▼ −'}${Math.abs(g).toFixed(1)}%</span>`};
const asPartsRows=list=>list.map(x=>{const o=asPV(x);return`<tr><td><b>${esc(x.b)}</b></td><td class="num">${asF(o.t)}</td><td class="num">${asF(o.py)}</td><td class="num">${asF(o.cy)}</td><td class="num">${asF(o.pm)}</td><td>${asGr(o.pm,o.cy)}</td><td>${asGr(o.py,o.cy)}</td><td>${asPf(o.t,o.cy)}</td></tr>`}).join('')||'<tr><td colspan="8" class="sub">No branches match the search.</td></tr>';
const asPartsFoot=list=>{const s=list.map(asPV).reduce((r,o)=>({t:r.t+o.t,py:r.py+o.py,cy:r.cy+o.cy,pm:r.pm+o.pm}),{t:0,py:0,cy:0,pm:0});return`<tr><td>TOTAL</td><td class="num">${asF(s.t)}</td><td class="num">${asF(s.py)}</td><td class="num">${asF(s.cy)}</td><td class="num">${asF(s.pm)}</td><td>${asGr(s.pm,s.cy)}</td><td>${asGr(s.py,s.cy)}</td><td>${asPf(s.t,s.cy)}</td></tr>`};
const asSvcRows=list=>{const ro=PER.m?'':'readonly title="Select a month to enter data"';return list.map(x=>{const i=asList('svc').indexOf(x),o=asGet('svc',x.b),inp=(f,v,pf)=>`<td><input class="wv as" data-f="${f}" data-i="${i}" data-k="svc" type="text" inputmode="decimal" value="${v?pf(v):''}" ${ro} placeholder="${f=='nc'?'0':'₱0'}"></td>`;return`<tr data-i="${i}"><td><b>${esc(x.b)}</b></td>${inp('t',o.t,peso)}${inp('sf',o.sf,peso)}<td class="num fc">${asF(o.fcs)}</td>${inp('nc',o.nc,nf)}<td class="num st">${asF(o.a)}</td><td class="sp">${asPf(o.t,o.a)}</td></tr>`}).join('')||'<tr><td colspan="7" class="sub">No branches match the search.</td></tr>'};
const asSvcFoot=list=>{const s=list.map(x=>asGet('svc',x.b)).reduce((r,o)=>({t:r.t+o.t,a:r.a+o.a,sf:r.sf+o.sf,fcs:r.fcs+o.fcs,nc:r.nc+o.nc}),{t:0,a:0,sf:0,fcs:0,nc:0});return`<tr><td>TOTAL</td><td class="num">${asF(s.t)}</td><td class="num">${asF(s.sf)}</td><td class="num">${asF(s.fcs)}</td><td class="num">${s.nc?nf(s.nc):'—'}</td><td class="num">${asF(s.a)}</td><td>${asPf(s.t,s.a)}</td></tr>`};
const asSvcLive=()=>document.querySelectorAll('#asb-svc tr[data-i]').forEach(tr=>{const o=asGet('svc',asList('svc')[+tr.dataset.i].b);tr.querySelector('.fc').textContent=asF(o.fcs);tr.querySelector('.st').textContent=asF(o.a);tr.querySelector('.sp').innerHTML=asPf(o.t,o.a)});
const asOilV=b=>{const o=asGet('oil',b);return{c:o.a,pm:o.pm,py:o.py}};
const asGo=(p,c)=>{if(!c)return'—';const g=(c-p)/c*100;return`<span class="tag ${g>=0?'ok':'er'}">${g>=0?'▲ +':'▼ −'}${Math.abs(g).toFixed(1)}%</span>`};
const asOilRows=list=>{const ro=PER.m?'':'readonly title="Select a month to enter data"';return list.map(x=>{const i=asList('oil').indexOf(x),o=asOilV(x.b);return`<tr data-i="${i}"><td><b>${esc(x.b)}</b></td><td><input class="wv as" data-f="a" data-i="${i}" data-k="oil" type="text" inputmode="decimal" value="${o.c?peso(o.c):''}" ${ro} placeholder="₱0"></td><td><input class="wv as" data-f="pm" data-i="${i}" data-k="oil" type="text" inputmode="decimal" value="${o.pm?peso(o.pm):''}" ${ro} placeholder="₱0"></td><td><input class="wv as" data-f="py" data-i="${i}" data-k="oil" type="text" inputmode="decimal" value="${o.py?peso(o.py):''}" ${ro} placeholder="₱0"></td><td class="mm">${asGo(o.pm,o.c)}</td><td class="yy">${asGo(o.py,o.c)}</td></tr>`}).join('')||'<tr><td colspan="6" class="sub">No branches match the search.</td></tr>'};
const asOilFoot=list=>{const s=list.map(x=>asOilV(x.b)).reduce((r,o)=>({c:r.c+o.c,pm:r.pm+o.pm,py:r.py+o.py}),{c:0,pm:0,py:0});return`<tr><td>TOTAL</td><td class="num">${asF(s.c)}</td><td class="num">${asF(s.pm)}</td><td class="num">${asF(s.py)}</td><td>${asGo(s.pm,s.c)}</td><td>${asGo(s.py,s.c)}</td></tr>`};
const asOilLive=()=>document.querySelectorAll('#asb-oil tr[data-i]').forEach(tr=>{const o=asOilV(asList('oil')[+tr.dataset.i].b);tr.querySelector('.mm').innerHTML=asGo(o.pm,o.c);tr.querySelector('.yy').innerHTML=asGo(o.py,o.c)});
function drawAsr(){
 $('#asy').value=PER.y;$('#asm').value=PER.m;$('#asl').textContent=PER.m?MN[PER.m-1]+' '+PER.y+' · monthly view':'Year '+PER.y+' · all 12 months combined · select a month to enter Multi-Brand Oil data';
 const ro=PER.m?'':'readonly title="Select a month to enter data"';
 ASS.forEach(([k])=>{const vis=asVis(k);if(k=='parts'){$('#asb-parts').innerHTML=asPartsRows(vis);return}if(k=='oil'){$('#asb-oil').innerHTML=asOilRows(vis);return}if(k=='svc'){$('#asb-svc').innerHTML=asSvcRows(vis);return}$('#asb-'+k).innerHTML=vis.map(x=>{const i=asList(k).indexOf(x),o=asGet(k,x.b);return`<tr class="asn" data-i="${i}" data-k="${k}"><td><b>${esc(x.b)}</b></td><td><input class="wv as" data-f="t" data-i="${i}" data-k="${k}" type="text" inputmode="decimal" value="${o.t?peso(o.t):''}" ${k=='parts'?'readonly title="Taken from the Monthly Spare Parts Target on the Spare Parts page"':ro} placeholder="₱0"></td><td><input class="wv as" data-f="a" data-i="${i}" data-k="${k}" type="text" inputmode="decimal" value="${o.a?peso(o.a):''}" ${ro} placeholder="₱0"></td><td class="ap"></td><td class="num an"></td></tr>`}).join('')||'<tr><td colspan="5" class="sub">No branches match the search.</td></tr>'});
 document.querySelectorAll('#asr .as').forEach(e=>{
  e.onbeforeinput=ev=>{if(ev.data&&/[^0-9,.₱]/.test(ev.data)){ev.preventDefault();alert('Input Numbers Only')}};
  e.oninput=()=>{if(/[^0-9,.₱]/.test(e.value)){e.value=e.value.replace(/[^0-9,.₱]/g,'');alert('Input Numbers Only')}
   if(!PER.m)return;const k=e.dataset.k,x=asList(k)[+e.dataset.i],key=pk(PER.m),o=AS[k][key]||(AS[k][key]={}),r=o[x.b]||(o[x.b]={t:0,a:0});r[e.dataset.f]=Math.max(0,num(e.value));asSave();asCalc()};
  e.onblur=()=>{const o=asGet(e.dataset.k,asList(e.dataset.k)[+e.dataset.i].b)[e.dataset.f];e.value=o?(e.dataset.f=='nc'?nf(o):peso(o)):''}});
 asCalc();asUnits()}
$('#asq').oninput=drawAsr;
function refreshAll(per){if(!per)wb();sp();fillBr();sv();drawK1();drawCh();rt();drawAsr();drawPartsKpis();drawPartsTargets();fo();mg();anim()}
function mg(){
 const q=$('#qm').value.toLowerCase(),ag=$('#am').value;
 {const y0=new Date().getFullYear(),ys=[y0-2,y0-1,y0,y0+1,y0+2];if(!ys.includes(PER.y))ys.push(PER.y);$('#mgy').innerHTML=ys.sort().map(y=>'<option'+(y==PER.y?' selected':'')+'>'+y+'</option>').join('');$('#mgm').innerHTML='<option value="0">Whole year (default)</option>'+MN.map((n,i)=>'<option value="'+(i+1)+'"'+(i+1==PER.m?' selected':'')+'>'+n+'</option>').join('');$('#mgy').value=PER.y;$('#mgm').value=PER.m}
 {const n=$('#mgp');if(n)n.innerHTML=PER.m?'Showing and editing the <b>'+MN[PER.m-1]+' '+PER.y+'</b> values. Change the month at the top of Mechanic Performance, or choose “Whole year” to edit the default values.':'Showing and editing the <b>default</b> values, used for months that have no values of their own.'}
 $('#mb').innerHTML=B.map((x,i)=>({x,i})).filter(o=>o.x.b.toLowerCase().includes(q)&&(!ag||o.x.ar==ag)).map(({x,i})=>{
  const m=PER.m?x.m:(x.dm??x.m),t=PER.m?x.t:(x.dt??x.t),c=PER.m?x.c:(x.dc??x.c);
  return `<tr><td class="num">${i+1}</td><td><input data-i="${i}" data-f="b" value="${esc(x.b)}"></td><td><div class="area-edit-wrap"><select class="tbtn" data-i="${i}" data-f="ar" disabled>${AO.map(a=>`<option${a==x.ar?' selected':''}>${a}</option>`).join('')}</select><button type="button" class="tbtn edit-area" data-i="${i}" aria-label="Edit area" title="Edit area">✎</button></div></td><td><input type="number" min="0" data-i="${i}" data-f="m" value="${m}" style="width:90px"></td><td><select class="tbtn ${c}" data-i="${i}" data-f="c">${['A','B','C'].map(k=>`<option value="${k}"${k==c?' selected':''}>${GR[k]}</option>`).join('')}</select></td><td><input type="number" min="0" step="1000" data-i="${i}" data-f="t" value="${t}" style="width:130px"></td><td class="num">${peso(t/D)}</td><td><button class="tbtn del" data-i="${i}">🗑 Delete</button></td></tr>`;
 }).join('')||'<tr><td colspan="8" class="sub">No branches found.</td></tr>';
 document.querySelectorAll('#mb input,#mb select').forEach(e=>e.onchange=()=>{const x=B[e.dataset.i],f=e.dataset.f;if(f=='b'){const v=e.value.trim().toUpperCase();if(!v){e.value=x.b;return}x.b=v}else if(f=='ar')x.ar=e.value;else if(f=='c'){if(PER.m)x.c=e.value;else{x.dc=e.value;x.c=e.value}}else if(f=='m'){const v=Math.max(0,+e.value||0);if(PER.m)x.m=v;else{x.dm=v;x.m=v}}else if(f=='t'){const v=Math.max(0,+e.value||0);if(PER.m)x.t=v;else{x.dt=v;x.t=v}}rc(x);refreshAll()});
 document.querySelectorAll('#mb .edit-area').forEach(e=>e.onclick=()=>{const a=e.parentElement.querySelector('select[data-f="ar"]');a.disabled=false;a.focus();e.textContent='✓';e.title='Save area';e.setAttribute('aria-label','Save area');e.onclick=()=>a.dispatchEvent(new Event('change',{bubbles:true}))});
 document.querySelectorAll('#mb .del').forEach(e=>e.onclick=()=>{const x=B[e.dataset.i];if(confirm('Delete '+x.b+'?')){B.splice(e.dataset.i,1);refreshAll()}})
}
$('#qm').oninput=$('#am').onchange=mg;
document.querySelector('.nav button[data-s="mgr"]').addEventListener('click',mg);
$('#mgy').onchange=$('#mgm').onchange=()=>{PER.y=+$('#mgy').value;PER.m=+$('#mgm').value;$('#ys').value=PER.y;$('#ms').value=PER.m;refreshAll(1)};
$('#ab').onclick=()=>{const b=$('#nb').value.trim().toUpperCase();if(!b)return $('#nb').focus();if(B.some(x=>x.b==b)){alert('That branch already exists.');return}const x={b,m:+$('#nm').value||0,t:+$('#nt').value||0,a:0,ar:$('#nar').value,c:$('#ncl').value,spt:0};rc(x);B.unshift(x);['#nb','#nm','#nt'].forEach(s=>$(s).value='');refreshAll()};
$('#rs').onclick=()=>{if(confirm('Clear all branches?')){load(JSON.parse(DEF));refreshAll()}};
const AO=Object.keys(AREAS),GR={A:'1ST GRADE',B:'2ND GRADE',C:'3RD GRADE'};
function fillAreas(){const o=AO.map(a=>`<option>${a}</option>`).join('');$('#a1').innerHTML='<option value="">All areas</option>'+o;$('#am').innerHTML='<option value="">All areas</option>'+o;$('#nar').innerHTML=o}
fillPer();fillSpPer();sp();fillAreas();fillBr();fillAsPer();drawK1();drawCh();rt();drawAsr();drawPartsKpis();drawPartsTargets();fk();rf();fo();mg();anim();
(function(){const g=document.querySelector('.grp'),t=document.getElementById('grt');const tog=()=>{const shut=g.classList.toggle('shut');t.setAttribute('aria-expanded',String(!shut))};t.addEventListener('click',tog);t.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tog()}})})();
(function(){const t=document.getElementById('grt2'),g=t.closest('.grp');const tog=()=>{const shut=g.classList.toggle('shut');t.setAttribute('aria-expanded',String(!shut))};t.addEventListener('click',tog);t.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tog()}})})();
['ch','spch'].forEach(function(cid){const el=document.getElementById(cid),N='http://www.w3.org/2000/svg',gid='gArea'+cid;
function enh(){const s=el.querySelector('svg');if(!s||s.dataset.e)return;s.dataset.e=1;
const cur=[...s.querySelectorAll('path')].find(p=>p.getAttribute('stroke-width')==='3.5');if(!cur)return;
const d=cur.getAttribute('d'),n=d.match(/-?\d+\.?\d*/g).map(Number);if(n.length<4)return;
const ys=[...s.querySelectorAll('line')].map(l=>+l.getAttribute('y1')||0),base=ys.length?Math.max(...ys):cur.getBBox().y+cur.getBBox().height;
let defs=s.querySelector('defs');if(!defs){defs=document.createElementNS(N,'defs');s.prepend(defs)}
defs.insertAdjacentHTML('beforeend','<linearGradient id="'+gid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8590c" stop-opacity=".38"/><stop offset="1" stop-color="#e8590c" stop-opacity="0"/></linearGradient>');
const a=document.createElementNS(N,'path');a.setAttribute('d',d+' L'+n[n.length-2]+' '+base+' L'+n[0]+' '+base+' Z');a.setAttribute('fill','url(#'+gid+')');a.setAttribute('class','ch-area');a.style.pointerEvents='none';cur.before(a);
const L=cur.getTotalLength();cur.style.strokeDasharray=L;cur.style.strokeDashoffset=L;cur.classList.add('ch-draw')}
new MutationObserver(enh).observe(el,{childList:true});enh()});
(function(){let U=[];try{const p=JSON.parse(localStorage.getItem('uniformMonitoring'));if(Array.isArray(p))U=p}catch(e){}
const sv=()=>{try{localStorage.setItem('uniformMonitoring',JSON.stringify(U))}catch(e){$('#umst').textContent='Storage is full — the last record may not be saved.'}},today=()=>new Date().toISOString().slice(0,10);
const AREAS={'BATAAN AREA':['BATAAN BALANGA','ORANI','LIMAY'],'BATANGAS AREA':['BATANGAS','CALIT-CALIT','LAIYA','LIPA','MALVAR','STO.TOMAS'],'BICOL AREA':['DAET'],'BULACAN AREA':['MALOLOS','MARILAO','PLARIDEL'],'CAVITE AREA':['ALFONSO','BACOOR 1','BACOOR 2','GENERAL TRIAS','NAIC','SILANG','TANZA'],'LAGUNA AREA':['BAY','CALAMBA','3S CALAMBA','LOS BAÑOS','NAGCARLAN','SAN PABLO','3S SAN PABLO','SINILOAN','STA CRUZ','STA ROSA','3S STA ROSA'],'QUEZON AREA':['ATIMONAN','CATANUAN','GUMACA','INFANTA','MS INFANTA','LOPEZ','LUCENA','3S LUCENA','CALAUAG','PAGBILAO','SAN FRANCISCO'],'MINDORO AREA':['CALAPAN','PINAMALAYAN','PUERTO GALERA'],'PAMPANGA AREA':['ANGELES'],'PANGASINAN AREA':['BAYAMBANGG','BINALONAN','CARMEN','DAGUPAN'],'RIZAL AREA':['BINANGONAN','PILILIA','TANAY','SAMPALOC'],'TARLAC AREA':['TARLAC','PANIQUI']};
window.__AREAS=AREAS;const aOpts=Object.keys(AREAS).map(a=>'<option>'+a+'</option>').join('');
function fillB(){const a=$('#uma').value,v=$('#umb').value,l=AREAS[a]||[];$('#umb').innerHTML=l.map(b=>'<option>'+esc(b)+'</option>').join('');if(v&&l.includes(v))$('#umb').value=v}
const UMC={'FOOTWEAR':'#3b82f6','IMPROPER UNIFORM':'#f59e0b','MULTIBRAND UNIFORM':'#8b5cf6','DEALER UNIFORM':'#10b981','IMPROPER PANTS':'#ef4444','Not specified':'#94a3b8'},UMX=['#ec4899','#14b8a6','#eab308','#6366f1','#f97316','#84cc16'];
/* ----- shared pie helpers: hover animation + data tooltip ----- */
(()=>{const st=document.createElement('style');st.textContent='.umsl{transition:transform .2s ease,opacity .2s ease,filter .2s ease;transform-origin:110px 110px;cursor:pointer}.umrow{cursor:pointer;border-radius:8px;transition:background .15s}.umrow:hover{background:var(--card2)}.umsl:hover{transform:scale(1.07);filter:drop-shadow(0 5px 9px rgba(0,0,0,.5))}svg:hover>.umsl:not(:hover){opacity:.62}#umtip{position:fixed;z-index:100;pointer-events:none;display:none;max-width:280px;background:var(--card);color:var(--tx);border:1px solid var(--bd);border-radius:10px;padding:9px 12px;font-size:13px;line-height:1.45;box-shadow:0 10px 28px rgba(0,0,0,.4)}';document.head.appendChild(st);
const tip=document.createElement('div');tip.id='umtip';document.body.appendChild(tip);
const show=(e,el)=>{tip.innerHTML=el.dataset.tip||'';tip.style.display='block';const w=tip.offsetWidth,h=tip.offsetHeight;let x=e.clientX+16,y=e.clientY+16;if(x+w>innerWidth-8)x=e.clientX-w-16;if(y+h>innerHeight-8)y=e.clientY-h-16;tip.style.left=Math.max(8,x)+'px';tip.style.top=Math.max(8,y)+'px'};
document.addEventListener('pointermove',e=>{const el=e.target.closest&&e.target.closest('.umsl');if(el)show(e,el);else tip.style.display='none'});
document.addEventListener('pointerdown',e=>{const el=e.target.closest&&e.target.closest('.umsl');if(el)show(e,el);else tip.style.display='none'});
document.addEventListener('scroll',()=>tip.style.display='none',true)})();
function umSlices(rows,tot,col,tipFn,meta){const R=95,C=110;let ang=-Math.PI/2,sl='';
 rows.forEach(([k,n])=>{const f=n/tot,a2=ang+f*2*Math.PI,pc=(f*100).toFixed(1)+'%',at=' class="umsl" data-tip="'+esc(tipFn(k,n)+(meta?'<br><span style="opacity:.7;font-size:12px">Click for the full summary</span>':''))+'"'+(meta?' data-kind="'+meta(k)[0]+'" data-k="'+esc(meta(k)[1])+'"':'')+' fill="'+col[k]+'" stroke="var(--card)" stroke-width="2"';
  if(rows.length==1)sl+='<circle cx="'+C+'" cy="'+C+'" r="'+R+'"'+at+'></circle>';
  else{const x1=C+R*Math.cos(ang),y1=C+R*Math.sin(ang),x2=C+R*Math.cos(a2),y2=C+R*Math.sin(a2);sl+='<path d="M'+C+' '+C+' L'+x1.toFixed(2)+' '+y1.toFixed(2)+' A'+R+' '+R+' 0 '+(f>.5?1:0)+' 1 '+x2.toFixed(2)+' '+y2.toFixed(2)+' Z"'+at+'></path>'}
  if(f>=.06){const m=ang+f*Math.PI,tx=C+R*.62*Math.cos(m),ty=C+R*.62*Math.sin(m);sl+='<text x="'+tx.toFixed(1)+'" y="'+(ty+4).toFixed(1)+'" text-anchor="middle" font-size="12" font-weight="700" fill="#fff" style="pointer-events:none;paint-order:stroke;stroke:rgba(0,0,0,.35);stroke-width:2px">'+Math.round(f*100)+'%</text>'}
  ang=a2});return sl}
function umBranchParts(list){const tot=list.length;
 const by={};list.forEach(o=>{const b=String(o.r.a||'').trim()||'Not specified';(by[b]||(by[b]=[])).push(o.r)});
 const all=Object.entries(by).sort((x,y)=>y[1].length-x[1].length||x[0].localeCompare(y[0])),TOP=40,head=all.slice(0,TOP),rest=all.slice(TOP);
 umRest=new Set(rest.map(([b])=>b));const rows=head.map(([k,v])=>[k,v.length]);const tot2=tot||1;
 const PAL=['#3b82f6','#f59e0b','#8b5cf6','#10b981','#ef4444','#ec4899','#14b8a6','#eab308','#06b6d4','#f97316','#84cc16','#a855f7'],col={};rows.forEach(([k],i)=>col[k]=PAL[i%PAL.length]);
 const vt=v=>{const c={};v.forEach(r=>{const x=(r.v||'').trim()||'Not specified';c[x]=(c[x]||0)+1});return Object.entries(c).sort((x,y)=>y[1]-x[1])};
 const tipFn=(k,n)=>{const pc=(n/tot2*100).toFixed(1)+'%';if(false)return'<b>Other '+rest.length+' branch'+(rest.length>1?'es':'')+'</b><br>'+n+' of '+tot+' records · <b>'+pc+'</b><br>'+rest.slice(0,6).map(([b,v])=>esc(b)+': '+v.length).join('<br>')+(rest.length>6?'<br>+'+(rest.length-6)+' more':'');
  const v=by[k],bc={};v.forEach(r=>{const x=umNm(r.b);bc[x]=(bc[x]||0)+1});const tb=Object.entries(bc).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0]))[0];return'<b>'+esc(k)+'</b><br>'+n+' of '+tot+' record'+(tot>1?'s':'')+' · <b>'+pc+'</b><br>'+vt(v).map(([x,c])=>esc(x)+': '+c).join('<br>')+(tb?'<br><span style="opacity:.75">Most in branch: '+esc(tb[0])+' ('+tb[1]+')</span>':'')};
 return{svg:'<svg viewBox="0 0 220 220" role="img" aria-label="Pie chart of violations per area" style="display:block;margin:0 auto;width:min(260px,100%);height:auto;overflow:visible">'+umSlices(rows,tot2,col,tipFn,k=>['b',k=='Others'&&rest.length?'__others':k])+'</svg>',
 legend:rows.map(([k,n])=>'<div class="umrow" data-kind="b" data-k="'+esc(k=='Others'&&rest.length?'__others':k)+'" title="Click for the summary and pie graph" style="display:flex;align-items:center;gap:10px;padding:7px 6px;border-bottom:1px solid var(--bd)"><i style="width:12px;height:12px;border-radius:3px;background:'+col[k]+';flex:0 0 auto"></i><span style="flex:1;font-weight:600;overflow-wrap:anywhere">'+esc(k=='Others'&&rest.length?'Others ('+rest.length+' branches)':k)+'</span><span class="sub num">'+n+' record'+(n>1?'s':'')+'</span><b class="num" style="min-width:56px;text-align:right">'+(n/tot*100).toFixed(1)+'%</b></div>').join('')}}
let umCur=[],umRest=new Set(),umShow=false;
const umNm=v=>String(v||'').trim()||'Not specified';
function umRowsOf(recs,key,max){const c={};recs.forEach(r=>{const k=umNm(key(r));c[k]=(c[k]||0)+1});const e=Object.entries(c).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0])),h=e.slice(0,max||8),rest=e.slice(max||8);if(rest.length)h.push(['Others ('+rest.length+')',rest.reduce((s,z)=>s+z[1],0)]);return h}
function umPieBlock(title,recs,key,isViol){const tot=recs.length,rows=umRowsOf(recs,key),PAL=['#3b82f6','#f59e0b','#8b5cf6','#10b981','#ef4444','#ec4899','#14b8a6','#eab308'],col={};let xi=0;
 rows.forEach(([k])=>col[k]=/^Others \(/.test(k)?'#94a3b8':isViol&&UMC[k]?UMC[k]:PAL[xi++%8]);
 const svg='<svg viewBox="0 0 220 220" role="img" style="display:block;margin:0 auto;width:min(230px,100%);height:auto;overflow:visible">'+umSlices(rows,tot,col,(k,n)=>'<b>'+esc(k)+'</b><br>'+n+' of '+tot+' record'+(tot>1?'s':'')+' · <b>'+(n/tot*100).toFixed(1)+'%</b>')+'</svg>';
 return'<div style="min-width:0"><div style="font-weight:700;text-align:center;margin:0 0 8px">'+title+'</div>'+svg+'<div style="margin-top:10px">'+rows.map(([k,n])=>'<div style="display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid var(--bd);font-size:13px"><i style="width:11px;height:11px;border-radius:3px;background:'+col[k]+';flex:0 0 auto"></i><span style="flex:1;min-width:0;overflow-wrap:anywhere">'+esc(k)+'</span><span class="sub num">'+n+'</span><b class="num" style="min-width:50px;text-align:right">'+(n/tot*100).toFixed(1)+'%</b></div>').join('')+'</div></div>'}
function umPop(kind,key){const all=umCur.length;let recs,title,sub,pies;
 const vOf=r=>umNm(r.v),bOf=r=>umNm(r.b),aOf=r=>umNm(r.a),pOf=r=>umNm(r.p);
 if(kind=='p'){recs=umCur.map(o=>o.r).filter(r=>pOf(r)==key);title=key;sub='Position';pies=[['By violation',vOf,1],['By area',aOf,0],['By branch',bOf,0]]}
 else if(kind=='v'){recs=umCur.map(o=>o.r).filter(r=>vOf(r)==key);title=key;sub='Violation type';pies=[['By area',aOf,0],['By position',r=>r.p,0]]}
 else if(key=='__others'){recs=umCur.map(o=>o.r).filter(r=>umRest.has(bOf(r)));title='Other branches';sub=umRest.size+' branches outside the top 8';pies=[['By branch',bOf,0],['By violation',vOf,1]]}
 else{recs=umCur.map(o=>o.r).filter(r=>aOf(r)==key);title=key;const nb=new Set(recs.map(bOf)).size;sub='Area · '+nb+' branch'+(nb>1?'es':'');pies=[['By violation',vOf,1],['By branch',bOf,0],['By position',r=>r.p,0]]}
 const n=recs.length;if(!n)return;const emp=new Set(recs.map(r=>String(r.n||'').trim().toLowerCase()+'|'+bOf(r))).size,ds=recs.map(r=>r.d).filter(Boolean).sort();
 const topOf=f=>{const z=umRowsOf(recs,f,100)[0];return z?z[0]+' ('+z[1]+')':'—'};
 const t=(l,v,s)=>'<div class="card" style="padding:10px 12px;min-width:0"><div class="sub">'+l+'</div><div style="font-weight:700;font-size:15px;margin:2px 0;overflow-wrap:anywhere">'+v+'</div>'+(s?'<div class="sub" style="font-size:12px">'+s+'</div>':'')+'</div>';
 const tiles=t('Records',n,(n/all*100).toFixed(1)+'% of all '+all)+t('Employees',emp,'with a record here')+t('Period',ds.length?esc(ds[0])+(ds[ds.length-1]!=ds[0]?' to '+esc(ds[ds.length-1]):''):'—','')
  +(kind=='p'?t('Most frequent violation',esc(topOf(vOf)),'')+t('Area with the most',esc(topOf(aOf)),'')+t('Branch with the most',esc(topOf(bOf)),''):(kind=='v'?t('Area with the most',esc(topOf(aOf)),'')+t('Branch with the most',esc(topOf(bOf)),''):t('Most frequent violation',esc(topOf(vOf)),'')+t('Branch with the most',esc(topOf(bOf)),''))+t('Position with the most',esc(topOf(r=>r.p)),''));
 const ec={};recs.forEach(r=>{const k=(String(r.n||'').trim()||'Not specified')+(kind!='x'?' · '+bOf(r):'');ec[k]=(ec[k]||0)+1});const rep=Object.entries(ec).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0])).slice(0,5);
 const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:20px';
 o.innerHTML='<div class="card" style="width:min(980px,100%);max-height:90vh;overflow:auto"><div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start"><div><h2 style="margin:0">'+esc(title)+'</h2><p class="sub" style="margin:4px 0 14px">'+esc(sub)+' · follows the current filters</p></div><span style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end"><button class="tbtn umpd" type="button">⬇ Download</button><button class="tbtn umpx" aria-label="Close">✕ Close</button></span></div>'
  +'<div class="umtl" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:18px">'+tiles+'</div>'
  +'<div class="umpg" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:26px;margin-bottom:18px">'+pies.map(p=>umPieBlock(p[0],recs,p[1],p[2])).join('')+'</div>'
  +'<div style="font-weight:700;margin-bottom:6px">Most repeated employees</div><div class="umem">'+rep.map(([k,c])=>'<div style="display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-bottom:1px solid var(--bd);font-size:13px"><span>'+esc(k)+'</span><b class="num">'+c+' record'+(c>1?'s':'')+'</b></div>').join('')+'</div></div>';
 const close=()=>{o.remove();document.removeEventListener('keydown',k)},k=e=>{if(e.key=='Escape')close()};o.querySelector('.umpx').onclick=close;o.querySelector('.umpd').onclick=()=>{if(window.__umPopDl)window.__umPopDl(o,title,sub)};o.onclick=e=>{if(e.target===o)close()};document.addEventListener('keydown',k);document.body.appendChild(o)}
document.addEventListener('click',e=>{const r=e.target.closest('#umpie .umrow,#umpie .umsl[data-kind]');if(r){umPop(r.dataset.kind,r.dataset.k);return}
 const t=e.target.closest('#umdtg');if(t){umShow=!umShow;$('#umdet').style.display=umShow?'grid':'none';t.textContent=umShow?'▴ Hide details':'▾ Show details';t.setAttribute('aria-expanded',umShow)}});
const umTop=(recs,key)=>{const c={};recs.forEach(o=>{const v=String(key(o.r)||'').trim()||'Not specified';c[v]=(c[v]||0)+1});const e=Object.entries(c).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0]));if(!e.length)return{n:0,names:[]};const n=e[0][1],names=e.filter(z=>z[1]==n).map(z=>z[0]);return{n,names:names.length>3?names.slice(0,3).concat('+'+(names.length-3)+' more'):names}};
function umPosParts(list){const tot=list.length||1,by={};list.forEach(o=>{const k=umNm(o.r.p);(by[k]=by[k]||[]).push(o.r)});
 const rows=Object.entries(by).map(([k,v])=>[k,v.length]).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0])),PAL=['#3b82f6','#f59e0b','#8b5cf6','#10b981','#ef4444','#ec4899','#14b8a6','#eab308','#06b6d4','#f97316','#84cc16','#a855f7'],col={};rows.forEach(([k],i)=>col[k]=PAL[i%PAL.length]);
 const cnt=(v,f)=>{const c={};v.forEach(r=>{const x=umNm(f(r));c[x]=(c[x]||0)+1});return Object.entries(c).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0]))};
 const tipFn=(k,n)=>{const v=by[k],tb=cnt(v,r=>r.b)[0];return'<b>'+esc(k)+'</b><br>'+n+' of '+tot+' record'+(tot>1?'s':'')+' · <b>'+(n/tot*100).toFixed(1)+'%</b><br>'+cnt(v,r=>r.v).map(([x,c])=>esc(x)+': '+c).join('<br>')+(tb?'<br><span style="opacity:.75">Most in branch: '+esc(tb[0])+' ('+tb[1]+')</span>':'')};
 return{svg:'<svg viewBox="0 0 220 220" role="img" aria-label="Pie chart of violations per position" style="display:block;margin:0 auto;width:min(260px,100%);height:auto;overflow:visible">'+umSlices(rows,tot,col,tipFn,k=>['p',k])+'</svg>',
 legend:rows.map(([k,n])=>'<div class="umrow" data-kind="p" data-k="'+esc(k)+'" title="Click for the summary and pie graph" style="display:flex;align-items:center;gap:10px;padding:7px 6px;border-bottom:1px solid var(--bd)"><i style="width:12px;height:12px;border-radius:3px;background:'+col[k]+';flex:0 0 auto"></i><span style="flex:1;font-weight:600;overflow-wrap:anywhere">'+esc(k)+'</span><span class="sub num">'+n+' record'+(n>1?'s':'')+'</span><b class="num" style="min-width:56px;text-align:right">'+(n/tot*100).toFixed(1)+'%</b></div>').join('')}}
function umTypeParts(list){const tot=list.length,cnt={};list.forEach(o=>{const v=(o.r.v||'').trim()||'Not specified';cnt[v]=(cnt[v]||0)+1});
 const rows=Object.entries(cnt).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0]));let xi=0;const col={};rows.forEach(([k])=>{col[k]=UMC[k]||UMX[xi++%UMX.length]});
 const tb=umTop(list,r=>r.b),tp=umTop(list,r=>r.p);
 const sl=umSlices(rows,tot,col,(k,n)=>{const sub=list.filter(o=>((o.r.v||'').trim()||'Not specified')==k),b=umTop(sub,r=>r.b),p=umTop(sub,r=>r.p);return'<b>'+esc(k)+'</b><br>'+n+' of '+tot+' record'+(tot>1?'s':'')+' · <b>'+(n/tot*100).toFixed(1)+'%</b><br>Most in branch: '+b.names.map(esc).join(' / ')+' ('+b.n+')<br>Position: '+p.names.map(esc).join(' / ')+' ('+p.n+')'},k=>['v',k]);
 return{tb,tp,svg:'<svg viewBox="0 0 220 220" role="img" aria-label="Pie chart of violations" style="display:block;margin:0 auto;width:min(260px,100%);height:auto;overflow:visible">'+sl+'</svg>',
 legend:rows.map(([k,n])=>{const sub=list.filter(o=>((o.r.v||'').trim()||'Not specified')==k),b=umTop(sub,r=>r.b),p=umTop(sub,r=>r.p);return'<div class="umrow" data-kind="v" data-k="'+esc(k)+'" title="Click for the summary and pie graph" style="padding:8px 6px;border-bottom:1px solid var(--bd)"><div style="display:flex;align-items:center;gap:10px"><i style="width:12px;height:12px;border-radius:3px;background:'+col[k]+';flex:0 0 auto"></i><span style="flex:1;font-weight:600">'+esc(k)+'</span><span class="sub num">'+n+' record'+(n>1?'s':'')+'</span><b class="num" style="min-width:56px;text-align:right">'+(n/tot*100).toFixed(1)+'%</b></div><div class="sub" style="margin:3px 0 0 22px;font-size:12px;overflow-wrap:anywhere">Most in branch: <b style="color:var(--tx)">'+b.names.map(esc).join(' / ')+'</b> ('+b.n+') · Position: <b style="color:var(--tx)">'+p.names.map(esc).join(' / ')+'</b> ('+p.n+')</div></div>'}).join('')}}
function umCharts(list){const box=$('#umpie');if(!box)return;const old=$('#umpieb');if(old)old.remove();const tot=list.length;umCur=window.__umCur=list;
 if(!tot){box.innerHTML='<h2>Violation Breakdown</h2><p class="sub" style="margin:0">No violation records to chart.</p>';return}
 const T=umTypeParts(list),Bp=umBranchParts(list),Pp=umPosParts(list),tile=(lab,t)=>'<div class="card" style="padding:12px 14px;min-width:0"><div class="sub">'+lab+'</div><div style="font-weight:700;font-size:16px;margin:2px 0;overflow-wrap:anywhere">'+t.names.map(esc).join(' / ')+'</div><div class="sub">'+t.n+' violation'+(t.n>1?'s':'')+' · '+(t.n/tot*100).toFixed(1)+'% of all'+(t.names.length>1?' (tie)':'')+'</div></div>',
 h3=t=>'<div style="font-weight:700;margin:0 0 10px;text-align:center">'+t+'</div>',h4=t=>'<div style="font-weight:700;margin:0 0 2px">'+t+'</div><div class="sub" style="font-size:12px;margin:0 0 4px">Click a row for its summary and pie graph</div>';
 box.innerHTML='<h2 style="margin-bottom:4px">Violation Breakdown</h2><p class="sub" style="margin:0 0 16px">'+tot+' record'+(tot>1?'s':'')+' · hover a slice for details · follows the search and filters above</p>'
 +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:28px;margin-bottom:22px"><div>'+h3('By violation')+T.svg+'</div><div>'+h3('Area')+Bp.svg+'</div><div>'+h3('Position')+Pp.svg+'</div></div>'
 +'<div style="border-top:1px solid var(--bd);padding-top:16px"><div style="font-weight:700;font-size:15px;margin-bottom:12px">Summary</div>'
 +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin-bottom:18px">'+tile('Area that violates the most',umTop(list,r=>r.a))+tile('Branch that violates the most',T.tb)+tile('Position that violates the most',T.tp)+'</div>'
 +'<button type="button" class="tbtn" id="umdtg" aria-expanded="'+umShow+'">'+(umShow?'▴ Hide details':'▾ Show details')+'</button> <span class="sub" style="font-size:12px">Tip: click a slice of any pie for its full summary.</span>'
 +'<div id="umdet" style="margin-top:14px;'+(umShow?'':'display:none;')+'grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:28px"><div>'+h4('Violation details')+T.legend+'</div><div>'+h4('Area details')+Bp.legend+'</div><div>'+h4('Position details')+Pp.legend+'</div></div></div>';
 if(umShow)$('#umdet').style.display='grid'}
function draw(){const f=$('#umf'),fv=f.value;if(!$('#uma').options.length){$('#uma').innerHTML=aOpts;fillB()}f.innerHTML='<option value="">All areas</option>'+aOpts;f.value=fv;
const mEl=$('#umfm'),mPrev=mEl.value,ms=[...new Set(U.map(r=>(r.d||'').slice(0,7)).filter(Boolean))].sort().reverse();mEl.innerHTML='<option value="">All months</option>'+ms.map(k=>'<option value="'+k+'">'+MN[+k.slice(5,7)-1]+' '+k.slice(0,4)+'</option>').join('');mEl.value=ms.includes(mPrev)?mPrev:'';const fmv=mEl.value;
const q=$('#umq').value.toLowerCase(),list=U.map((r,i)=>({r,i})).filter(o=>(!fv||o.r.a==fv)&&(!fmv||(o.r.d||'').slice(0,7)==fmv)&&(!q||Object.values(o.r).join(' ').toLowerCase().includes(q)));
$('#umt').innerHTML=list.length?list.map(o=>'<tr><td><b>'+esc(o.r.b)+'</b></td><td>'+esc(o.r.a)+'</td><td>'+esc(o.r.p)+'</td><td>'+esc(o.r.n)+'</td><td>'+esc(o.r.v)+'</td><td class="num">'+esc(o.r.d)+'</td><td>'+esc(o.r.m)+'</td><td>'+(o.r.ph?'<img class="umimg" src="'+o.r.ph+'" alt="Photo" style="width:48px;height:48px;object-fit:cover;border-radius:8px;cursor:zoom-in">':'—')+'</td><td><button class="tbtn umview" style="white-space:nowrap" data-i="'+o.i+'">👁 View</button></td><td style="white-space:nowrap"><button class="tbtn umed" data-i="'+o.i+'">✏️ Edit</button> <button class="tbtn umdel" style="white-space:nowrap" data-i="'+o.i+'">🗑 Delete</button></td></tr>').join(''):'<tr><td colspan="10" class="sub">No records yet.</td></tr>';umCharts(list)}
$('#umd').value=today();
$('#umadd').onclick=()=>{const n=$('#umn').value.trim();if(!n){$('#umn').focus();return}
const rec={b:$('#umb').value,a:$('#uma').value.trim(),p:$('#ump').value.trim(),n,v:$('#umv').value.trim(),d:$('#umd').value||today(),m:$('#umm').value.trim()};
if(uEd>=0&&U[uEd]){Object.assign(U[uEd],rec);if(curPh)U[uEd].ph=curPh}else U.unshift(Object.assign(rec,{ph:curPh}));
uEnd();curPh='';$('#umph').value='';$('#umst').textContent='';sv();['ump','umn','umv','umm'].forEach(id=>$('#'+id).value='');$('#umd').value=today();draw()};
$('#umt').addEventListener('click',e=>{const b=e.target.closest('.umdel');if(!b)return;const i=+b.dataset.i,o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:20px';o.innerHTML='<div class="card" style="max-width:360px;text-align:center"><h2>Delete this record?</h2><p class="sub">Are you sure you want to delete this data? This cannot be undone.</p><p><button class="btn umyes">Yes, delete</button> <button class="tbtn umno">Cancel</button></p></div>';o.querySelector('.umyes').onclick=()=>{U.splice(i,1);sv();draw();o.remove()};o.querySelector('.umno').onclick=()=>o.remove();o.onclick=ev=>{if(ev.target===o)o.remove()};document.body.appendChild(o)});
/* View: percentage of each violation for one employee (same name + branch) */
$('#umt').addEventListener('click',e=>{const b=e.target.closest('.umview');if(!b)return;const r0=U[+b.dataset.i];if(!r0)return;
const nk=s=>String(s||'').replace(/\s+/g,' ').trim().toLowerCase(),recs=U.filter(r=>nk(r.n)==nk(r0.n)&&nk(r.b)==nk(r0.b)),cnt={};
recs.forEach(r=>{const v=(r.v||'').trim()||'Not specified';cnt[v]=(cnt[v]||0)+1});
const tot=recs.length,rows=Object.entries(cnt).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0])),top=rows[0],dates=recs.map(r=>r.d).filter(Boolean).sort();
const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:20px';
o.innerHTML='<div class="card" style="width:min(520px,100%);max-height:90vh;overflow:auto"><div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start"><div><h2 style="margin:0">Violation Summary</h2><p class="sub" style="margin:4px 0 0"><b>'+esc(r0.n)+'</b> · '+esc(r0.b)+(r0.p?' · '+esc(r0.p):'')+'</p></div><button class="tbtn umcl" aria-label="Close">✕</button></div>'
+'<p class="sub" style="margin:12px 0">'+tot+' violation record'+(tot>1?'s':'')+(dates.length?' · '+esc(dates[0])+(dates[dates.length-1]!=dates[0]?' to '+esc(dates[dates.length-1]):''):'')+'</p>'
+'<div style="padding:10px 12px;border:1px solid var(--bd);border-radius:10px;margin-bottom:14px"><span class="sub">Most frequent violation</span><div style="font-weight:700;font-size:16px;margin-top:2px">'+esc(top[0])+' <span class="tag er">'+(top[1]/tot*100).toFixed(1)+'%</span></div></div>'
+rows.map(([k,n])=>{const p=n/tot*100;return'<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;gap:10px;font-weight:600"><span>'+esc(k)+'</span><span class="num">'+p.toFixed(1)+'% <span class="sub" style="font-weight:400">('+n+' of '+tot+')</span></span></div><div class="bar" style="margin-top:6px"><i style="width:'+p+'%"></i></div></div>'}).join('')
+'<p class="sub" style="margin:6px 0 0;font-size:12px">Percentage = number of times for each violation ÷ all violation records of this employee (same name and branch).</p></div>';
o.querySelector('.umcl').onclick=()=>o.remove();o.onclick=ev=>{if(ev.target===o)o.remove()};document.body.appendChild(o)});
$('#umq').oninput=draw;$('#umf').onchange=draw;$('#uma').onchange=fillB;$('#umfm').onchange=draw;
let curPh='',uEd=-1;const uCan=document.createElement('button');uCan.type='button';uCan.className='tbtn';uCan.textContent='Cancel';uCan.style.display='none';$('#umadd').after(' ',uCan);
function uEnd(){uEd=-1;$('#umadd').textContent='Add record';uCan.style.display='none'}
uCan.onclick=()=>{uEnd();curPh='';$('#umph').value='';$('#umst').textContent='';['ump','umn','umv','umm'].forEach(id=>$('#'+id).value='');$('#umd').value=today()};
const uSet=(id,v)=>{const s=$('#'+id);if(v&&![...s.options].some(x=>x.value==v||x.text==v)){const op=document.createElement('option');op.textContent=v;s.appendChild(op)}s.value=v||''};
$('#umt').addEventListener('click',e=>{const b=e.target.closest('.umed');if(!b)return;const r=U[+b.dataset.i];if(!r)return;uEd=+b.dataset.i;curPh='';$('#umph').value='';
$('#uma').value=r.a||'';fillB();uSet('umb',r.b);uSet('ump',r.p);uSet('umv',r.v);$('#umn').value=r.n||'';$('#umd').value=r.d||today();$('#umm').value=r.m||'';
$('#umadd').textContent='💾 Save changes';uCan.style.display='';$('#umst').textContent='Editing this record.'+(r.ph?' It has a photo; choose a new one only to replace it.':'');$('#umn').scrollIntoView({block:'center',behavior:'smooth'});$('#umn').focus()});
$('#umph').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);curPh=c.toDataURL('image/jpeg',.72);$('#umst').textContent='Photo attached ✓'};im.src=r.result};r.readAsDataURL(f)};
$('#umt').addEventListener('click',e=>{const m=e.target.closest('.umimg');if(!m)return;const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;cursor:zoom-out;padding:20px';o.innerHTML='<img src="'+m.src+'" style="max-width:100%;max-height:100%;border-radius:12px">';o.onclick=()=>o.remove();document.body.appendChild(o)});
document.querySelector('.nav button[data-s="ad-unif"]').addEventListener('click',draw);draw()})();
(function(){let M=[];try{const p=JSON.parse(localStorage.getItem('memoPreview'));if(Array.isArray(p))M=p}catch(e){}
const sv=()=>{try{localStorage.setItem('memoPreview',JSON.stringify(M))}catch(e){$('#mpst').textContent='Storage is full — the last memo may not be saved.'}},today=()=>new Date().toISOString().slice(0,10);
function draw(){const q=$('#mpq').value.toLowerCase(),list=M.map((r,i)=>({r,i})).filter(o=>!q||Object.values(o.r).join(' ').toLowerCase().includes(q));
$('#mpt').innerHTML=list.length?list.map(o=>'<tr><td><b>'+esc(o.r.r)+'</b></td><td class="num">'+esc(o.r.d)+'</td><td class="num">'+esc(o.r.i)+'</td><td>'+esc(o.r.m)+'</td><td>'+esc(o.r.b)+'</td><td>'+esc(o.r.s)+'</td><td'+(String(o.r.k||'').trim()?' style="background:#b91c1c;color:#fff;font-weight:600"':'')+'>'+esc(o.r.k)+'</td><td>'+(o.r.pf?__pdf.btn(o.r.pf,'mppdf',o.i):o.r.ph?'<img class="mpimg" src="'+o.r.ph+'" alt="Photo" style="width:48px;height:48px;object-fit:cover;border-radius:8px;cursor:zoom-in">':'—')+'</td><td style="white-space:nowrap"><button class="tbtn mped" data-i="'+o.i+'">✏️ Edit</button> <button class="tbtn mpdel" data-i="'+o.i+'">🗑 Delete</button></td></tr>').join(''):'<tr><td colspan="9" class="sub">No memos yet.</td></tr>'}
$('#mpd').value=today();
$('#mpadd').onclick=async()=>{const m=$('#mpm').value.trim();if(!m){$('#mpm').focus();return}
let pf=null;if(mPf){const bt=$('#mpadd');bt.disabled=true;$('#mpst').textContent='Uploading PDF…';try{pf=await __pdf.save(mPf)}catch(e){$('#mpst').textContent='Could not upload the PDF: '+(e&&e.message||e);bt.disabled=false;return}bt.disabled=false}
const rec={r:$('#mpr').value.trim(),d:$('#mpd').value||today(),i:$('#mpi').value,m,b:$('#mpb').value.trim(),s:$('#mps').value.trim(),k:$('#mpk').value.trim()};
if(mEd>=0&&M[mEd]){const o=M[mEd];Object.assign(o,rec);if(pf){const old=o.pf;o.pf=pf;o.ph='';if(old)__pdf.remove(old)}}else M.unshift(Object.assign(rec,{ph:'',pf}));
mEnd();mPf=null;$('#mph').value='';$('#mpst').textContent='';sv();['mpr','mpm','mpb','mps','mpk','mpi'].forEach(id=>$('#'+id).value='');$('#mpd').value=today();draw()};
$('#mpt').addEventListener('click',e=>{const b=e.target.closest('.mpdel');if(!b)return;const i=+b.dataset.i,o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:20px';o.innerHTML='<div class="card" style="max-width:360px;text-align:center"><h2>Delete this memo?</h2><p class="sub">Are you sure you want to delete this data? This cannot be undone.</p><p><button class="btn mpyes">Yes, delete</button> <button class="tbtn mpno">Cancel</button></p></div>';o.querySelector('.mpyes').onclick=()=>{const pf=M[i]&&M[i].pf;M.splice(i,1);sv();draw();o.remove();if(pf)__pdf.remove(pf)};o.querySelector('.mpno').onclick=()=>o.remove();o.onclick=ev=>{if(ev.target===o)o.remove()};document.body.appendChild(o)});
let mPf=null,mEd=-1;const mCan=document.createElement('button');mCan.type='button';mCan.className='tbtn';mCan.textContent='Cancel';mCan.style.display='none';$('#mpadd').after(' ',mCan);
function mEnd(){mEd=-1;$('#mpadd').textContent='Add memo';mCan.style.display='none'}
mCan.onclick=()=>{mEnd();mPf=null;$('#mph').value='';$('#mpst').textContent='';['mpr','mpm','mpb','mps','mpk','mpi'].forEach(id=>$('#'+id).value='');$('#mpd').value=today()};
$('#mpt').addEventListener('click',e=>{const b=e.target.closest('.mped');if(!b)return;const r=M[+b.dataset.i];if(!r)return;mEd=+b.dataset.i;mPf=null;$('#mph').value='';
$('#mpr').value=r.r||'';$('#mpd').value=r.d||today();$('#mpi').value=r.i||'';$('#mpm').value=r.m||'';$('#mpb').value=r.b||'';$('#mps').value=r.s||'';$('#mpk').value=r.k||'';
$('#mpadd').textContent='💾 Save changes';mCan.style.display='';$('#mpst').textContent='Editing this memo.'+(r.pf?' Current PDF: '+r.pf.name+'. Choose a file only if you want to replace it.':'');$('#mpm').scrollIntoView({block:'center',behavior:'smooth'});$('#mpm').focus()});
$('#mph').onchange=e=>{const f=e.target.files[0];mPf=null;if(!f){$('#mpst').textContent='';return}const er=__pdf.check(f);if(er){$('#mpst').textContent=er;e.target.value='';return}mPf=f;$('#mpst').textContent='PDF ready: '+f.name+' ('+__pdf.kb(f.size)+') - it uploads when you press Add memo'};
$('#mpt').addEventListener('click',e=>{const b=e.target.closest('.mppdf');if(b&&M[+b.dataset.i]&&M[+b.dataset.i].pf)__pdf.open(M[+b.dataset.i].pf)});
$('#mpt').addEventListener('click',e=>{const m=e.target.closest('.mpimg');if(!m)return;const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;cursor:zoom-out;padding:20px';o.innerHTML='<img src="'+m.src+'" style="max-width:100%;max-height:100%;border-radius:12px">';o.onclick=()=>o.remove();document.body.appendChild(o)});
$('#mpq').oninput=draw;document.querySelector('.nav button[data-s="ad-memo"]').addEventListener('click',draw);draw()})();
(function(){let X=[];try{const p=JSON.parse(localStorage.getItem('travelExpense'));if(Array.isArray(p))X=p}catch(e){}
const sv=()=>{try{localStorage.setItem('travelExpense',JSON.stringify(X))}catch(e){$('#test').textContent='Storage is full — the last record may not be saved.'}},today=()=>new Date().toISOString().slice(0,10),F=v=>v?peso(v):'—',n=id=>+$('#'+id).value||0;
const BRL=Object.values(window.__AREAS||{}).flat().sort((x,y)=>x.localeCompare(y,undefined,{numeric:true}));let teSel=new Set();
{const P=$('#teap'),bt=$('#teab'),hid=$('#tea');
P.innerHTML='<input id="teaq" placeholder="Search branch…" style="width:100%;box-sizing:border-box;margin-bottom:6px"><div id="teal"></div><div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button type="button" class="tbtn" id="teaall">Select all shown</button><button type="button" class="tbtn" id="teaclr">Clear</button><button type="button" class="tbtn" id="teadone">Done</button></div>';
const all=()=>BRL.concat([...teSel].filter(b=>!BRL.includes(b)));
function list(){const q=$('#teaq').value.toLowerCase();$('#teal').innerHTML=all().filter(b=>!q||b.toLowerCase().includes(q)).map(b=>'<label style="display:flex;gap:8px;align-items:center;padding:4px 2px;cursor:pointer"><input type="checkbox" style="width:auto;padding:0;margin:0" value="'+esc(b)+'"'+(teSel.has(b)?' checked':'')+'> '+esc(b)+'</label>').join('')||'<div class="sub">No match.</div>'}
function sync(){hid.value=[...teSel].join(', ');bt.textContent=(teSel.size?(teSel.size<=2?[...teSel].join(', '):teSel.size+' branches selected'):'Branch')+' ▾';bt.title=hid.value}
window.teaSet=v=>{teSel=new Set(v?String(v).split(/,\s*/).filter(Boolean):[]);sync();list()};
bt.onclick=()=>{P.hidden=!P.hidden;if(!P.hidden){$('#teaq').value='';list();$('#teaq').focus()}};
P.addEventListener('change',e=>{const c=e.target;if(c.type!='checkbox')return;c.checked?teSel.add(c.value):teSel.delete(c.value);sync()});
$('#teaq').oninput=list;
$('#teaall').onclick=()=>{P.querySelectorAll('#teal input').forEach(c=>{c.checked=true;teSel.add(c.value)});sync()};
$('#teaclr').onclick=()=>{teSel.clear();sync();list()};$('#teadone').onclick=()=>{P.hidden=true};
document.addEventListener('click',e=>{if(!P.hidden&&!$('#teaw').contains(e.target))P.hidden=true});
list()}
function draw(){const mEl=$('#tefm'),mPrev=mEl.value,ms=[...new Set(X.map(r=>(r.d||'').slice(0,7)).filter(Boolean))].sort().reverse();mEl.innerHTML='<option value="">All months</option>'+ms.map(k=>'<option value="'+k+'">'+MN[+k.slice(5,7)-1]+' '+k.slice(0,4)+'</option>').join('');mEl.value=ms.includes(mPrev)?mPrev:'';const dEl=$('#tefd'),dPrev=dEl.value,DP=['ADMIN DEPT.','ASSAP DEPT.','IT DEPT.'].concat([...new Set(X.map(r=>r.dp).filter(v=>v&&!['ADMIN DEPT.','ASSAP DEPT.','IT DEPT.'].includes(v)))]);dEl.innerHTML='<option value="">All departments</option>'+DP.map(v=>'<option>'+esc(v)+'</option>').join('');dEl.value=DP.includes(dPrev)?dPrev:'';const fd=dEl.value,fm=mEl.value,q=$('#teq').value.toLowerCase(),list=X.map((r,i)=>({r,i})).filter(o=>(!fm||(o.r.d||'').slice(0,7)==fm)&&(!fd||o.r.dp==fd)&&(!q||Object.values(o.r).join(' ').toLowerCase().includes(q)));window.__teList=list.map(o=>o.r);
$('#tet2').innerHTML=list.length?list.map(o=>'<tr><td class="num">'+esc(o.r.d)+'</td><td>'+esc(o.r.a)+'</td><td>'+esc(o.r.p)+'</td><td>'+esc(o.r.k)+'</td><td>'+esc(o.r.dp)+'</td><td>'+esc(o.r.pe)+'</td><td class="num">'+F(o.r.g)+'</td><td class="num">'+F(o.r.m)+'</td><td class="num">'+F(o.r.o)+'</td><td class="num"><b>'+F(o.r.t)+'</b></td><td style="white-space:nowrap"><button class="tbtn teed" data-i="'+o.i+'">✏️ Edit</button> <button class="tbtn tedel" data-i="'+o.i+'">🗑 Delete</button></td></tr>').join(''):'<tr><td colspan="11" class="sub">No travel expenses yet.</td></tr>';
const s=k=>list.reduce((a,o)=>a+(+o.r[k]||0),0);$('#tef').innerHTML=list.length?'<tr><td>TOTAL</td><td></td><td></td><td></td><td></td><td></td><td class="num">'+F(s('g'))+'</td><td class="num">'+F(s('m'))+'</td><td class="num">'+F(s('o'))+'</td><td class="num">'+F(s('t'))+'</td><td></td></tr>':''}
const live=()=>$('#tet').textContent='Total Expense: '+peso(n('teg')+n('tem')+n('teo'));
['teg','tem','teo'].forEach(id=>$('#'+id).oninput=live);
$('#ted').value=today();
let tEd=-1;const tCan=document.createElement('button');tCan.type='button';tCan.className='tbtn';tCan.textContent='Cancel';tCan.style.display='none';$('#teadd').after(' ',tCan);
function tEnd(){tEd=-1;$('#teadd').textContent='Add expense';tCan.style.display='none'}
tCan.onclick=()=>{tEnd();$('#test').textContent='';['tep','tek','tedp','tepe','teg','tem','teo'].forEach(id=>$('#'+id).value='');$('#ted').value=today();teaSet('');live()};
$('#tet2').addEventListener('click',e=>{const b=e.target.closest('.teed');if(!b)return;const r=X[+b.dataset.i];if(!r)return;tEd=+b.dataset.i;
$('#ted').value=r.d||today();teaSet(r.a||'');$('#tep').value=r.p||'';$('#tek').value=r.k||'';{const s=$('#tedp'),v=r.dp||'';if(v&&![...s.options].some(x=>x.value==v||x.text==v)){const op=document.createElement('option');op.textContent=v;s.appendChild(op)}s.value=v}$('#tepe').value=r.pe||'';$('#teg').value=r.g||'';$('#tem').value=r.m||'';$('#teo').value=r.o||'';
live();$('#teadd').textContent='💾 Save changes';tCan.style.display='';$('#test').textContent='Editing this record.';$('#tep').scrollIntoView({block:'center',behavior:'smooth'});$('#tep').focus()});
$('#teadd').onclick=()=>{const p=$('#tep').value.trim();if(!p){$('#tep').focus();return}
const g=n('teg'),m=n('tem'),o=n('teo');const rec={d:$('#ted').value||today(),a:$('#tea').value,p,k:$('#tek').value.trim(),dp:$('#tedp').value.trim(),pe:$('#tepe').value.trim(),g,m,o,t:g+m+o};
if(tEd>=0&&X[tEd])Object.assign(X[tEd],rec);else X.unshift(rec);tEnd();
$('#test').textContent='';sv();['tep','tek','tedp','tepe','teg','tem','teo'].forEach(id=>$('#'+id).value='');$('#ted').value=today();live();draw()};
$('#tet2').addEventListener('click',e=>{const b=e.target.closest('.tedel');if(!b)return;const i=+b.dataset.i,o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:20px';o.innerHTML='<div class="card" style="max-width:360px;text-align:center"><h2>Delete this record?</h2><p class="sub">Are you sure you want to delete this data? This cannot be undone.</p><p><button class="btn teyes">Yes, delete</button> <button class="tbtn teno">Cancel</button></p></div>';o.querySelector('.teyes').onclick=()=>{X.splice(i,1);sv();draw();o.remove()};o.querySelector('.teno').onclick=()=>o.remove();o.onclick=ev=>{if(ev.target===o)o.remove()};document.body.appendChild(o)});
$('#teq').oninput=draw;$('#tefm').onchange=draw;$('#tefd').onchange=draw;document.querySelector('.nav button[data-s="ad-trav"]').addEventListener('click',draw);draw()})();
(function(){const KEY='contractPreviewByBranch';let CT={};try{const p=JSON.parse(localStorage.getItem(KEY));if(p&&typeof p=='object'&&!Array.isArray(p))CT=p;else{const o=JSON.parse(localStorage.getItem('contractPreview'));if(Array.isArray(o))o.slice().reverse().forEach(r=>{CT[r.b]={l:r.l,e:r.e,s:r.s,x:r.x,n:r.n,y:r.y,m:r.m,w:r.w}})}}catch(e){}
const BR=()=>Object.values(window.__AREAS||{}).flat().sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})),F=v=>v?peso(v):'—',g=(b,k)=>(CT[b]&&CT[b][k])||'';
const msg=t=>$('#ctst').textContent=t||'';
const sv=()=>{try{localStorage.setItem(KEY,JSON.stringify(CT));msg('')}catch(e){msg('Storage is full.')}};
let PH={};try{const p=JSON.parse(localStorage.getItem('contractPhotos'));if(p&&typeof p=='object'&&!Array.isArray(p))PH=p}catch(e){}
const svp=()=>{try{localStorage.setItem('contractPhotos',JSON.stringify(PH));msg('')}catch(e){msg('Storage is full - the file was not saved.')}};
const FLD=['l','e','s','x','n','y','m','w'],has=b=>!!(PH[b]||(CT[b]&&FLD.some(k=>CT[b][k]))),ALL=()=>{const B=BR();return B.concat([...new Set(Object.keys(CT).concat(Object.keys(PH)))].filter(b=>!B.includes(b)))};
const vis=()=>{const q=$('#ctq').value.toLowerCase();return ALL().filter(b=>has(b)&&(!q||(b+' '+g(b,'l')+' '+g(b,'n')+' '+g(b,'e')).toLowerCase().includes(q)))};
function cls(b){const x=g(b,'x');if(!x)return'ct-violet';const t=new Date();t.setHours(0,0,0,0);const e=new Date(x+'T00:00:00'),m6=new Date(t),y1=new Date(t);m6.setMonth(m6.getMonth()+6);y1.setFullYear(y1.getFullYear()+1);return e<=t?'ct-gray':e<=m6?'ct-red':e<=y1?'ct-yellow':'ct-green'}
function foot(){const L=vis(),s=k=>L.reduce((a,b)=>a+(+g(b,k)||0),0);$('#ctf').innerHTML=L.length?'<tr><td>TOTAL ('+L.length+')</td><td></td><td></td><td></td><td></td><td></td><td></td><td class="num">'+F(s('m'))+'</td><td class="num">'+F(s('w'))+'</td><td></td><td></td></tr>':''}
function pdfCell(b,i){const u=PH[b];if(!u)return'<td>—</td>';return'<td style="white-space:nowrap">'+(typeof u=='object'?__pdf.btn(u,'ctpdf',i):'<img class="ctimg" data-i="'+i+'" src="'+u+'" alt="Photo" style="width:44px;height:44px;object-fit:cover;border-radius:8px;vertical-align:middle;cursor:zoom-in">')+'</td>'}
function draw(){const A=ALL(),L=vis();
$('#ctr').innerHTML=L.length?L.map(b=>{const i=A.indexOf(b);return'<tr class="'+cls(b)+'"><td><b>'+esc(b)+'</b></td><td>'+esc(g(b,'l'))+'</td><td>'+esc(g(b,'e'))+'</td><td class="num">'+esc(g(b,'s'))+'</td><td class="num">'+esc(g(b,'x'))+'</td><td>'+esc(g(b,'n'))+'</td><td class="num">'+esc(g(b,'y'))+'</td><td class="num">'+F(g(b,'m'))+'</td><td class="num">'+F(g(b,'w'))+'</td>'+pdfCell(b,i)+'<td style="white-space:nowrap"><button class="tbtn cted" data-i="'+i+'">✏️ Edit</button> <button class="tbtn ctdel" data-i="'+i+'">🗑 Delete</button></td></tr>'}).join(''):'<tr><td colspan="11" class="sub">'+(Object.keys(CT).length||Object.keys(PH).length?'No contracts match the search.':'No contracts yet. Use the form above to add one.')+'</td></tr>';foot();renderLg()}
/* ----- add / edit form ----- */
const ids=['ctl','cte','cts','ctx','ctn','cty','ctm','ctw'];let cEd='',cPf=null;
{const o=$('#ctb');if(o&&o.tagName=='SELECT'){const i=document.createElement('input');i.id='ctb';o.replaceWith(i)}$('#ctb').placeholder='Add branch (type name)';$('#ctb').setAttribute('autocomplete','off')}
const can=document.createElement('button');can.type='button';can.className='tbtn';can.textContent='Cancel';can.style.display='none';$('#ctadd').after(' ',can);
function reset(){cEd='';cPf=null;$('#ctb').disabled=false;$('#ctb').value='';ids.forEach(id=>$('#'+id).value='');$('#ctp').value='';$('#ctrmw').hidden=true;$('#ctrm').checked=false;$('#ctadd').textContent='Add contract';can.style.display='none';msg('')}
can.onclick=reset;
const yrs=()=>{const a=$('#cts').value,z=$('#ctx').value;if(a&&z&&z>a)$('#cty').value=Math.round((new Date(z)-new Date(a))/(365.25*864e5)*10)/10};
$('#cts').onchange=$('#ctx').onchange=yrs;
$('#ctp').onchange=e=>{const f=e.target.files[0];cPf=null;if(!f)return;const er=__pdf.check(f);if(er){msg(er);e.target.value='';return}cPf=f;msg('PDF ready: '+f.name+' ('+__pdf.kb(f.size)+') - it uploads when you save')};
$('#ctadd').onclick=async()=>{let b=$('#ctb').value.trim().replace(/\s+/g,' ');if(!b){msg('Please type the branch name.');$('#ctb').focus();return}
if(!cEd){const ex=ALL().find(x=>x.toLowerCase()==b.toLowerCase());b=ex||b.toUpperCase()}
if(!cEd&&has(b)){msg(b+' already has a contract. Use Edit on its row to change it.');return}
const btn=$('#ctadd');let pf=null;if(cPf){btn.disabled=true;msg('Uploading PDF…');try{pf=await __pdf.save(cPf)}catch(x){msg('Could not upload the PDF: '+(x&&x.message||x));btn.disabled=false;return}btn.disabled=false}
const v=id=>$('#'+id).value.trim(),nm=id=>+$('#'+id).value||0;
CT[b]={l:v('ctl'),e:v('cte'),s:$('#cts').value,x:$('#ctx').value,n:v('ctn'),y:nm('cty'),m:nm('ctm'),w:nm('ctw')};
const old=PH[b];if(pf){PH[b]=pf}else if(cEd&&$('#ctrm').checked)delete PH[b];
if(PH[b]!==old&&old&&typeof old=='object')__pdf.remove(old);
sv();svp();const was=cEd;reset();draw();msg(was?'Changes saved.':'Contract added.')};
$('#ctr').addEventListener('click',e=>{const ed=e.target.closest('.cted'),dl=e.target.closest('.ctdel'),pb=e.target.closest('.ctpdf'),im=e.target.closest('.ctimg'),A=ALL();
if(pb){const u=PH[A[+pb.dataset.i]];if(u&&typeof u=='object')__pdf.open(u);return}
if(im){const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.8);display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;cursor:zoom-out;padding:20px';o.innerHTML='<div style="color:#fff;font-weight:700">'+esc(A[+im.dataset.i])+'</div><img src="'+im.src+'" style="max-width:100%;max-height:85%;border-radius:12px">';o.onclick=()=>o.remove();document.body.appendChild(o);return}
if(ed){const b=A[+ed.dataset.i];reset();cEd=b;$('#ctb').value=b;$('#ctb').disabled=true;
ids.forEach(id=>{const k={ctl:'l',cte:'e',cts:'s',ctx:'x',ctn:'n',cty:'y',ctm:'m',ctw:'w'}[id];$('#'+id).value=g(b,k)||''});
$('#ctadd').textContent='💾 Save changes';can.style.display='';const u=PH[b];$('#ctrmw').hidden=!u;msg('Editing '+b+'.'+(u&&typeof u=='object'?' Current PDF: '+u.name+'. Choose a file only to replace it.':''));$('#ctl').scrollIntoView({block:'center',behavior:'smooth'});$('#ctl').focus();return}
if(dl){const b=A[+dl.dataset.i],o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:20px';
o.innerHTML='<div class="card" style="max-width:360px;text-align:center"><h2>Delete this contract?</h2><p class="sub">Are you sure you want to delete the contract of '+esc(b)+'? This cannot be undone.</p><p><button class="btn ctyes">Yes, delete</button> <button class="tbtn ctno">Cancel</button></p></div>';
o.querySelector('.ctyes').onclick=()=>{const old=PH[b];delete CT[b];delete PH[b];if(cEd==b)reset();sv();svp();draw();o.remove();if(old&&typeof old=='object')__pdf.remove(old)};o.querySelector('.ctno').onclick=()=>o.remove();o.onclick=ev=>{if(ev.target===o)o.remove()};document.body.appendChild(o)}});
/* ----- clickable legend ----- */
const LG=[['ct-green','rgba(34,197,94,.28)','Green: contract ends more than 1 year from today'],['ct-yellow','rgba(250,204,21,.38)','Yellow: 1 year or less before the end of contract'],['ct-red','rgba(239,68,68,.30)','Red: 6 months or less before the end of contract'],['ct-gray','rgba(148,163,184,.40)','Gray: end of contract is today or already passed'],['ct-violet','rgba(168,85,247,.28)','Violet: no contract dates entered']];
const dleft=b=>{const x=g(b,'x');if(!x)return null;const t=new Date();t.setHours(0,0,0,0);return Math.round((new Date(x+'T00:00:00')-t)/864e5)};
const dtxt=n=>n==null?'—':n==0?'Ends today':n>0?n+' day'+(n==1?'':'s')+' left':Math.abs(n)+' day'+(n==-1?'':'s')+' ago (ended)';
function renderLg(){const L=vis().length?ALL().filter(has):ALL().filter(has),cnt={};L.forEach(b=>{const c=cls(b);cnt[c]=(cnt[c]||0)+1});
const h=LG.map(l=>'<button type="button" class="ctlg ctlgb" data-c="'+l[0]+'" style="background:'+l[1]+';color:inherit;border:0;cursor:pointer;font:inherit" title="Click to see the dates">'+l[2]+' <b>('+(cnt[l[0]]||0)+')</b></button>').join('');
['#ctlg1'].forEach(s=>{const el=$(s);if(el)el.innerHTML=h});const o2=$('#ctlg2');if(o2&&o2.parentNode)o2.parentNode.remove()}
function showLg(c){const l=LG.find(x=>x[0]==c);if(!l)return;const L=ALL().filter(b=>has(b)&&cls(b)==c).sort((a,b)=>(g(a,'x')||'9999').localeCompare(g(b,'x')||'9999')||a.localeCompare(b));
const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:20px';
const A=ALL(),pc=b=>{const u=PH[b];return !u?'—':typeof u=='object'?'<button type="button" class="tbtn lgpdf" data-i="'+A.indexOf(b)+'" style="white-space:nowrap">📄 '+esc(u.name.length>20?u.name.slice(0,14)+'…'+u.name.slice(-5):u.name)+'</button>':'Photo'};
const rows=L.length?L.map(b=>'<tr><td><b>'+esc(b)+'</b></td><td>'+esc(g(b,'l'))+'</td><td>'+esc(g(b,'e'))+'</td><td class="num">'+esc(g(b,'s')||'—')+'</td><td class="num">'+esc(g(b,'x')||'—')+'</td><td>'+esc(g(b,'n'))+'</td><td class="num">'+esc(g(b,'y'))+'</td><td class="num">'+F(g(b,'m'))+'</td><td class="num">'+F(g(b,'w'))+'</td><td>'+dtxt(dleft(b))+'</td><td>'+pc(b)+'</td></tr>').join(''):'<tr><td colspan="11" class="sub">No contracts in this group.</td></tr>';
const sm=k=>L.reduce((s,b)=>s+(+g(b,k)||0),0);
o.innerHTML='<div class="card" style="max-width:1100px;width:100%;max-height:85vh;overflow:auto"><div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start"><div><h2 style="margin:0 0 6px">'+l[2].split(':')[0]+' contracts ('+L.length+')</h2><p class="sub" style="margin:0 0 12px">'+esc(l[2].split(': ')[1]||'')+'</p></div><button class="tbtn lgx">✕ Close</button></div><div class="tw"><table><thead><tr><th>Branch</th><th>Lessor</th><th>Escalation</th><th>Start of Contract</th><th>End of Contract</th><th>Notary</th><th>No. of Years</th><th>Monthly</th><th>With Tax Computation</th><th>Status</th><th>PDF File</th></tr></thead><tbody>'+rows+'</tbody>'+(L.length?'<tfoot><tr><td>TOTAL ('+L.length+')</td><td></td><td></td><td></td><td></td><td></td><td></td><td class="num">'+F(sm('m'))+'</td><td class="num">'+F(sm('w'))+'</td><td></td><td></td></tr></tfoot>':'')+'</table></div></div>';
o.addEventListener('click',e=>{const p=e.target.closest('.lgpdf');if(p){const u=PH[A[+p.dataset.i]];if(u&&typeof u=='object')__pdf.open(u)}});
const close=()=>{o.remove();document.removeEventListener('keydown',k)},k=e=>{if(e.key=='Escape')close()};o.querySelector('.lgx').onclick=close;o.onclick=e=>{if(e.target===o)close()};document.addEventListener('keydown',k);document.body.appendChild(o)}
document.addEventListener('click',e=>{const b=e.target.closest('#ad-cont .ctlgb');if(b)showLg(b.dataset.c)});
$('#ctq').oninput=draw;document.querySelector('.nav button[data-s="ad-cont"]').addEventListener('click',draw);draw()})();
(function(){const KEY='facilityConcernsByMonth',td=new Date(),today=()=>td.toISOString().slice(0,10),pad=n=>String(n).padStart(2,'0');let D={};
try{const p=JSON.parse(localStorage.getItem(KEY));if(p&&typeof p=='object'&&!Array.isArray(p))D=p;else{const o=JSON.parse(localStorage.getItem('facilityConcerns'));if(Array.isArray(o))o.forEach(r=>{const k=(r.d||today()).slice(0,7);(D[k]||(D[k]=[])).push(r)})}}catch(e){}
let ym=td.getFullYear()+'-'+pad(td.getMonth()+1);const L=()=>D[ym]||(D[ym]=[]);
const sv=()=>{try{localStorage.setItem(KEY,JSON.stringify(D));$('#fcst').textContent=''}catch(e){$('#fcst').textContent='Storage is full.'}};
const BR=()=>Object.values(window.__AREAS||{}).flat(),ST=['Pending','Assessed','Done','Not Assessed','Not Done'],S2=['Pending Approval','Approved','Ongoing','Done'];
const O=(a,v)=>a.map(x=>'<option'+(x==v?' selected':'')+'>'+esc(x)+'</option>').join('');
const T=(i,f,v,t,w,d)=>'<td><input class="wv" data-i="'+i+'" data-f="'+f+'" type="'+t+'" value="'+esc(v||'')+'" style="min-width:'+w+'px"'+(d?' disabled':'')+'></td>';
const Sel=(i,f,a,v,d,ph)=>'<td><select class="wv" data-i="'+i+'" data-f="'+f+'"'+(d?' disabled':'')+'>'+(ph?'<option value="">'+ph+'</option>':'')+O(a,v)+'</select></td>';
const Y=()=>+ym.slice(0,4),M=()=>+ym.slice(5,7),go=(y,m)=>{while(m<1){m+=12;y--}while(m>12){m-=12;y++}ym=y+'-'+pad(m);draw()};
$('#fcm').innerHTML=MN.map((n,i)=>'<option value="'+(i+1)+'">'+n+'</option>').join('');
function draw(){const q=$('#fcq').value.toLowerCase(),rows=L(),R=L().map((r,i)=>({r,i})).filter(o=>!q||Object.values(o.r).join(' ').toLowerCase().includes(q));
const y0=td.getFullYear(),ys=new Set();for(let y=y0-4;y<=y0+1;y++)ys.add(y);Object.keys(D).forEach(k=>ys.add(+k.slice(0,4)));ys.add(Y());$('#fcy').innerHTML=[...ys].sort().map(y=>'<option>'+y+'</option>').join('');$('#fcy').value=Y();$('#fcm').value=M();
$('#fcl').textContent=MN[M()-1]+' '+Y()+' · '+rows.length+' concern'+(rows.length==1?'':'s');
$('#fct').innerHTML=R.length?R.map(({r,i})=>{const fu=r.s=='Not Assessed'||r.s=='Not Done';return'<tr>'+T(i,'r',r.r,'text',110)+Sel(i,'b',BR(),r.b,0,'Branch')+T(i,'d',r.d,'date',140)+T(i,'c',r.c,'text',200)+T(i,'da',r.da,'date',140)+T(i,'ab',r.ab,'text',120)+T(i,'at',r.at,'text',200)+T(i,'ds',r.ds,'date',140)+T(i,'dr',r.dr,'date',140)+T(i,'rb',r.rb,'text',120)+Sel(i,'s',ST,r.s)+T(i,'rm',r.rm,'text',180)+T(i,'rd',r.rd,'date',140,!fu)+T(i,'sb',r.sb,'text',120,!fu)+T(i,'dp',r.dp,'date',140,!fu)+Sel(i,'s2',S2,r.s2,!fu)+T(i,'td',r.td,'date',140,!fu)+'<td><button class="tbtn fcdel" data-i="'+i+'">🗑 Delete</button></td></tr>'}).join(''):'<tr><td colspan="18" class="sub">No concerns for this month. Click “Add concern”.</td></tr>'}
$('#fcpy').onclick=()=>go(Y()-1,M());$('#fcpm').onclick=()=>go(Y(),M()-1);$('#fcnm').onclick=()=>go(Y(),M()+1);$('#fcm').onchange=()=>go(Y(),+$('#fcm').value);$('#fcy').onchange=()=>go(+$('#fcy').value,M());
$('#fcadd').onclick=()=>{const cur=ym==td.getFullYear()+'-'+pad(td.getMonth()+1);L().unshift({r:'',b:'',d:cur?today():ym+'-01',s:'Pending',s2:'Pending Approval'});sv();draw()};
$('#fct').addEventListener('input',e=>{const t=e.target,f=t.dataset.f;if(!f)return;L()[+t.dataset.i][f]=t.value;sv();if(f=='s')draw()});
$('#fct').addEventListener('click',e=>{const b=e.target.closest('.fcdel');if(!b)return;const i=+b.dataset.i,o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:20px';o.innerHTML='<div class="card" style="max-width:360px;text-align:center"><h2>Delete this concern?</h2><p class="sub">Are you sure you want to delete this data? This cannot be undone.</p><p><button class="btn fcyes">Yes, delete</button> <button class="tbtn fcno">Cancel</button></p></div>';o.querySelector('.fcyes').onclick=()=>{L().splice(i,1);sv();draw();o.remove()};o.querySelector('.fcno').onclick=()=>o.remove();o.onclick=ev=>{if(ev.target===o)o.remove()};document.body.appendChild(o)});
$('#fcq').oninput=draw;document.querySelector('.nav button[data-s="fac"]').addEventListener('click',draw);draw()})();

/* ===== After Sales Report: Import Excel + Download (Excel / PDF) for Service Revenue and Multi-Brand Oil Sales ===== */
(function(){
const KK=s=>String(s==null?'':s).toUpperCase().replace(/[^A-Z0-9]/g,''),HH=s=>String(s==null?'':s).toLowerCase().replace(/[^a-z0-9]/g,'');
const isBr=h=>/^(branch|branchname|branches|branchlocation|store|outlet)$/.test(h);
const rnd1=v=>v===''?'':Math.round(v*10)/10;
const gr=(p,c)=>c?rnd1((c-p)/c*100):'';
const CF={
 svc:{label:'Service Revenue',file:'service-revenue',m:'#asSvcM',inp:'#asSvcF',btn:'#asSvcD',
  head:['Branch','Target','Service Fee','FCS','Number of Coupon','Total','Performance (%)'],money:[1,2,3,5],
  data(){const R=B.map(x=>{const o=asGet('svc',x.b);return[x.b,o.t,o.sf,o.fcs,o.nc,o.a,o.t?rnd1(o.a/o.t*100):'']});
   const s=R.reduce((r,v)=>[r[0]+v[1],r[1]+v[2],r[2]+v[3],r[3]+v[4],r[4]+v[5]],[0,0,0,0,0]);
   return R.concat([['TOTAL',s[0],s[1],s[2],s[3],s[4],s[0]?rnd1(s[4]/s[0]*100):'']])},
  col(h){if(/growth|perf|percent|total|fcs/.test(h))return null;if(/target/.test(h))return't';if(/servicefee|^fee/.test(h))return'sf';if(/coupon/.test(h))return'nc';return null}},
 oil:{label:'Multi-Brand Oil Sales',file:'multi-brand-oil-sales',m:'#asOilM',inp:'#asOilF',btn:'#asOilD',
  head:['Branch','Current Year','Previous Month','Previous Year','Month Over Month Growth (%)','Year Over Year Growth (%)'],money:[1,2,3],pctCols:[4,5],
  data(){const R=B.map(x=>{const o=asOilV(x.b);return[x.b,o.c,o.pm,o.py,gr(o.pm,o.c),gr(o.py,o.c)]});
   const s=R.reduce((r,v)=>[r[0]+v[1],r[1]+v[2],r[2]+v[3]],[0,0,0]);
   return R.concat([['TOTAL',s[0],s[1],s[2],gr(s[1],s[0]),gr(s[2],s[0])]])},
  col(h){if(/growth|mom|yoy|perf|percent/.test(h))return null;if(/current/.test(h))return'a';if(/previousmonth|prevmonth|lastmonth/.test(h))return'pm';if(/previousyear|prevyear|lastyear/.test(h))return'py';return null}}
};
const say=(k,t)=>{$(CF[k].m).textContent=t};
const period=()=>PER.m?MN[PER.m-1]+' '+PER.y:'Year '+PER.y;
const stamp=()=>PER.m?pk(PER.m):String(PER.y);
function saveFile(name,blob){const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u)},1500)}

function doImport(k,f){
 const C=CF[k];
 if(typeof XLSX=='undefined'){say(k,'Excel library failed to load.');return}
 if(!PER.m){say(k,'Pick a month first, then import.');return}
 const r=new FileReader();
 r.onerror=()=>say(k,'Could not read the file.');
 r.onload=ev=>{try{
  const wb=XLSX.read(ev.target.result,{type:'array'}),key=pk(PER.m);
  const byName={};B.forEach(x=>{byName[KK(x.b)]=x});
  let upd=0,sheets=0;const miss=[],seen=new Set();
  wb.SheetNames.forEach(sn=>{
   const rows=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:'',raw:true,blankrows:false});
   const hi=rows.findIndex((row,i)=>i<40&&row.some(c=>isBr(HH(c))));if(hi<0)return;
   const col={};rows[hi].map(HH).forEach((h,c)=>{if(!h)return;if(col.b==null&&isBr(h)){col.b=c;return}const f2=C.col(h);if(f2&&col[f2]==null)col[f2]=c});
   const fields=['t','sf','nc','a','pm','py'].filter(z=>col[z]!=null);if(!fields.length)return;
   sheets++;
   rows.slice(hi+1).forEach(row=>{
    const nm=String(row[col.b]==null?'':row[col.b]).replace(/\s+/g,' ').trim();if(!nm)return;
    if(/^(TOTAL|GRAND TOTAL|OVERALL|SUBTOTAL)/i.test(nm))return;
    const x=byName[KK(nm)];if(!x){if(miss.indexOf(nm)<0)miss.push(nm);return}
    const vals={};fields.forEach(z=>{const v=row[col[z]];if(v===''||v==null)return;vals[z]=Math.max(0,num(v))});
    if(!Object.keys(vals).length)return;
    AS[k]=AS[k]||{};const o=AS[k][key]||(AS[k][key]={}),rec=o[x.b]||(o[x.b]={t:0,a:0});
    Object.assign(rec,vals);if(!seen.has(x.b)){seen.add(x.b);upd++}
   })});
  if(!sheets){say(k,'No usable columns found. The file needs a "Branch" column and the same column names as the table.');return}
  if(upd)asSave();drawAsr();asCalc();
  say(k,(upd?'Imported '+upd+' branch'+(upd>1?'es':'')+' for '+MN[PER.m-1]+' '+PER.y+'.':'No matching branches were found.')+(miss.length?' Not found in your branch list: '+miss.slice(0,6).join(', ')+(miss.length>6?' and '+(miss.length-6)+' more':'')+'.':''));
 }catch(e){console.error(e);say(k,'Could not read this file. Please use an .xlsx, .xls or .csv file.')}};
 r.readAsArrayBuffer(f);
}

let dlK='svc';
function xlsxOut(k){
 if(typeof XLSX=='undefined'){say(k,'Excel library failed to load.');return}
 const C=CF[k],rows=C.data(),ws=XLSX.utils.aoa_to_sheet([C.head,...rows]);
 ws['!cols']=C.head.map((h,i)=>({wch:i?Math.max(16,h.length+2):26}));
 const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,C.label.slice(0,31));
 const out=XLSX.write(wb,{bookType:'xlsx',type:'array'});
 saveFile(C.file+'-'+stamp()+'.xlsx',new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));say(k,'Excel file downloaded.');
}
function pdfOut(k){
 const J=window.jspdf&&window.jspdf.jsPDF;if(!J){say(k,'PDF library failed to load.');return}
 const C=CF[k];
 try{const doc=new J({orientation:'landscape',unit:'mm',format:'a4'});
  if(typeof doc.autoTable!='function'){say(k,'PDF table library failed to load.');return}
  const rows=C.data(),php=v=>v===''||v==null||v===0?'-':'PHP '+Math.round(v).toLocaleString('en-PH');
  const fmt=(v,j)=>{if(j==0)return String(v);if(k=='svc'){if(j==4)return v?Math.round(v).toLocaleString('en-PH'):'-';if(j==6)return v===''?'-':v+'%';return php(v)}
   if(j>=4)return v===''?'-':(v>=0?'+':'')+v+'%';return php(v)};
  doc.setFontSize(14);doc.text(C.label+' - '+period(),10,12);
  doc.autoTable({head:[C.head],body:rows.map(r=>r.map(fmt)),startY:17,theme:'grid',styles:{fontSize:8,cellPadding:1.6,halign:'center',valign:'middle',overflow:'linebreak'},headStyles:{fillColor:[20,40,75],textColor:255,halign:'center'},columnStyles:{0:{halign:'left',fontStyle:'bold'}},margin:{left:10,right:10,top:12,bottom:10},
   didParseCell:d=>{if(d.section=='body'&&d.row.index==rows.length-1){d.cell.styles.fontStyle='bold';d.cell.styles.fillColor=[230,235,244]}}});
  saveFile(C.file+'-'+stamp()+'.pdf',new Blob([doc.output('arraybuffer')],{type:'application/pdf'}));say(k,'PDF file downloaded.');
 }catch(e){console.error(e);say(k,'Could not create the PDF file.')}
}
['svc','oil'].forEach(k=>{
 const C=CF[k];
 $(C.inp).onchange=e=>{const f=e.target.files[0];if(f)doImport(k,f);e.target.value=''};
 const _ab=$(C.btn);if(_ab)_ab.onclick=()=>{dlK=k;$('#asDlSub').textContent='Choose the file format for the '+C.label+' table ('+period()+').';$('#asDlg').showModal()};
});
$('#asDlC').onclick=()=>$('#asDlg').close();
$('#asDlX').onclick=()=>{$('#asDlg').close();xlsxOut(dlK)};
$('#asDlP').onclick=()=>{$('#asDlg').close();pdfOut(dlK)};
})();

/* ===== Download the Income graph (PNG / PDF) and the Branches Below Target list (Excel / PDF) ===== */
(function(){
const V=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const per=()=>PER.m?MN[PER.m-1]+' '+PER.y:'Year '+PER.y,stamp=()=>PER.m?pk(PER.m):String(PER.y);
function saveFile(name,blob){const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u)},1500)}
const say=t=>{const m=document.getElementById('dwMsg');if(m)m.textContent=t||''};
/* little pop-up that asks for the file type */
let dlg,cur;
(function(){const st=document.createElement('style');st.textContent='#dwDlg::backdrop{backdrop-filter:blur(3px);background:rgba(6,12,26,.66)}';document.head.appendChild(st);
 dlg=document.createElement('dialog');dlg.id='dwDlg';dlg.style.cssText='width:min(420px,calc(100% - 32px));padding:20px;border:1px solid var(--bd);border-radius:14px;background:var(--card);color:var(--tx);box-shadow:0 16px 50px rgba(0,0,0,.28)';
 dlg.innerHTML='<h2 style="margin:0 0 6px" id="dwT">Download</h2><p class="sub" id="dwS" style="margin:0 0 14px"></p><div id="dwB" style="display:flex;gap:10px;flex-wrap:wrap"></div><p class="sub" id="dwMsg" style="margin:12px 0 0"></p>';document.body.appendChild(dlg)})();
function ask(title,sub,opts){document.getElementById('dwT').textContent=title;document.getElementById('dwS').textContent=sub;say('');
 const b=document.getElementById('dwB');b.innerHTML='';
 opts.concat([['Close',null]]).forEach(([lab,fn])=>{const x=document.createElement('button');x.type='button';x.className=fn?'btn':'tbtn';x.textContent=lab;x.onclick=async()=>{if(!fn){dlg.close();return}x.disabled=true;try{await fn();dlg.close()}catch(e){console.error(e);say('Could not create the file: '+(e&&e.message||e))}x.disabled=false};b.appendChild(x)});
 dlg.showModal()}

window.__dw={ask,saveFile,say,per,stamp};
/* ---- graph -> canvas ---- */
function svgToImg(svg,W){return new Promise((res,rej)=>{
 const vb=svg.viewBox&&svg.viewBox.baseVal,rect=svg.getBoundingClientRect(),vw=(vb&&vb.width)||rect.width,vh=(vb&&vb.height)||rect.height,H=Math.round(W*vh/vw),c=svg.cloneNode(true);
 c.setAttribute('xmlns','http://www.w3.org/2000/svg');if(!c.getAttribute('viewBox'))c.setAttribute('viewBox','0 0 '+vw+' '+vh);
 c.setAttribute('width',W);c.setAttribute('height',H);c.setAttribute('font-family','Inter, Arial, Helvetica, sans-serif');c.removeAttribute('style');
 c.querySelectorAll('.ch-draw').forEach(p=>{p.style.strokeDasharray='';p.style.strokeDashoffset=''});
 c.querySelectorAll('.ch-area').forEach(p=>{p.style.opacity='1'});
 const s=new XMLSerializer().serializeToString(c).replace(/var\((--[\w-]+)(?:\s*,\s*([^)]+))?\)/g,(m,n,f)=>V(n)||(f||'#888').trim());
 const im=new Image();im.onload=()=>res({im,H});im.onerror=()=>rej(new Error('Could not draw the graph.'));
 im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)})}
function wrap(ctx,text,x,y,maxW,lh){let line='';text.split(/\s+/).forEach(w=>{const t=line?line+' '+w:w;if(ctx.measureText(t).width>maxW&&line){ctx.fillText(line,x,y);y+=lh;line=w}else line=t});if(line){ctx.fillText(line,x,y);y+=lh}return y}
async function chartCanvas(bid,tid){
 const box=document.getElementById(bid),svg=box.querySelector('svg');if(!svg)throw new Error('There is no graph to download yet.');
 const S=2,W=1100,P=28,iw=W-P*2,F='Inter, Arial, Helvetica, sans-serif';
 const title=document.getElementById(tid).textContent,tiles=[...box.querySelectorAll(':scope > div:first-child > .card')].map(c=>[c.children[0].textContent,c.children[1].textContent]),
  legend=[...box.querySelectorAll(':scope > div:nth-of-type(3) > span')].map(s=>{const i=s.querySelector('i'),cs=i?getComputedStyle(i):null;return{t:s.textContent,c:cs?cs.borderTopColor:'#888',d:cs?cs.borderTopStyle:'solid'}}),
  note=(box.querySelector(':scope > .sub')||{}).textContent||'';
 const g=await svgToImg(svg,iw),tmp=document.createElement('canvas').getContext('2d');
 const rows=Math.ceil(tiles.length/2),tileH=58,gap=10;
 tmp.font='13px '+F;let ny=0;{const c=document.createElement('canvas').getContext('2d');c.font='13px '+F;ny=wrap(c,note,0,0,iw,18)}
 const legRows=Math.ceil(legend.length/2),H=Math.round(P+34+rows*(tileH+gap)+g.H+14+legRows*24+10+ny+P);
 const cv=document.createElement('canvas');cv.width=W*S;cv.height=H*S;const x=cv.getContext('2d');x.scale(S,S);
 x.fillStyle=V('--card')||'#fff';x.fillRect(0,0,W,H);x.textBaseline='alphabetic';
 let y=P+18;x.fillStyle=V('--tx')||'#000';x.font='700 20px '+F;x.fillText(title,P,y);y+=16;
 const tw=(iw-gap)/2;tiles.forEach((t,i)=>{const tx=P+(i%2)*(tw+gap),ty=y+Math.floor(i/2)*(tileH+gap);x.fillStyle=V('--bg')||'#f2f4f8';x.strokeStyle=V('--bd')||'#ddd';x.lineWidth=1;
  x.beginPath();x.roundRect?x.roundRect(tx,ty,tw,tileH,10):x.rect(tx,ty,tw,tileH);x.fill();x.stroke();
  x.fillStyle=V('--mu')||'#666';x.font='13px '+F;x.fillText(t[0],tx+14,ty+22);x.fillStyle=V('--tx')||'#000';x.font='700 18px '+F;x.fillText(t[1],tx+14,ty+46)});
 y+=rows*(tileH+gap);x.drawImage(g.im,P,y,iw,g.H);y+=g.H+22;
 legend.forEach((l,i)=>{const lx=P+(i%2)*(iw/2),ly=y+Math.floor(i/2)*24;x.strokeStyle=l.c;x.lineWidth=3;x.setLineDash(l.d=='dashed'?[7,4]:l.d=='dotted'?[2,4]:[]);x.beginPath();x.moveTo(lx,ly-5);x.lineTo(lx+22,ly-5);x.stroke();x.setLineDash([]);
  x.fillStyle=V('--tx')||'#000';x.font='14px '+F;x.fillText(l.t,lx+30,ly)});
 y+=legRows*24+10;x.fillStyle=V('--mu')||'#666';x.font='13px '+F;wrap(x,note,P,y,iw,18);
 return cv}
window.__chartCanvas=chartCanvas;
const blobOf=cv=>new Promise((r,j)=>cv.toBlob(b=>b?r(b):j(new Error('Could not create the image.')),'image/png'));
async function chartPng(bid,tid,pre){const cv=await chartCanvas(bid,tid);saveFile(pre+stamp()+'.png',await blobOf(cv));say('Image downloaded.')}
async function chartPdf(bid,tid,pre){const J=window.jspdf&&window.jspdf.jsPDF;if(!J)throw new Error('PDF library failed to load.');
 const cv=await chartCanvas(bid,tid),doc=new J({orientation:'landscape',unit:'mm',format:'a4'}),pw=doc.internal.pageSize.getWidth(),ph=doc.internal.pageSize.getHeight(),m=8;
 let w=pw-m*2,h=w*cv.height/cv.width;if(h>ph-m*2){h=ph-m*2;w=h*cv.width/cv.height}
 doc.addImage(cv.toDataURL('image/png'),'PNG',(pw-w)/2,m,w,h);saveFile(pre+stamp()+'.pdf',new Blob([doc.output('arraybuffer')],{type:'application/pdf'}))}

/* ---- notice list ---- */
const nA=()=>{const a=document.getElementById('a1').value;return a?' - '+a:''};
const nrows=()=>(window.__noticeL||[]).map(o=>[o.x.b,o.x.ar||'',Math.round(o.target),Math.round(o.income),Math.round(o.target-o.income)]);
const nhead=['Branch','Area',PER.m?'Monthly Target':'Yearly Target','Income','Needs'];
function noticeXlsx(){if(typeof XLSX=='undefined')throw new Error('Excel library failed to load.');const r=nrows();if(!r.length)throw new Error('No branches are below target.');
 const head=['Branch','Area',PER.m?'Monthly Target':'Yearly Target','Income','Needs'],ws=XLSX.utils.aoa_to_sheet([['Notice - Branches Below Target - '+per()+nA()],[],head].concat(r));
 ws['!cols']=[{wch:26},{wch:20},{wch:16},{wch:16},{wch:16}];const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Below Target');
 saveFile('branches-below-target-'+stamp()+'.xlsx',new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));say('Excel file downloaded.')}
function noticePdf(){const J=window.jspdf&&window.jspdf.jsPDF;if(!J)throw new Error('PDF library failed to load.');const r=nrows();if(!r.length)throw new Error('No branches are below target.');
 const doc=new J({orientation:'portrait',unit:'mm',format:'a4'});if(typeof doc.autoTable!='function')throw new Error('PDF table library failed to load.');
 const php=v=>'PHP '+v.toLocaleString('en-PH');doc.setFontSize(14);doc.text('Notice - Branches Below Target - '+per()+nA(),12,14);doc.setFontSize(9);doc.text(r.length+' branches below target',12,20);
 doc.autoTable({head:[['Branch','Area',PER.m?'Monthly Target':'Yearly Target','Income','Needs']],body:r.map(x=>[x[0],x[1],php(x[2]),php(x[3]),php(x[4])]),startY:24,theme:'grid',styles:{fontSize:8.5,cellPadding:1.8,overflow:'linebreak'},headStyles:{fillColor:[20,40,75],textColor:255},columnStyles:{2:{halign:'right'},3:{halign:'right'},4:{halign:'right',fontStyle:'bold'}},margin:{left:12,right:12,top:12,bottom:12}});
 saveFile('branches-below-target-'+stamp()+'.pdf',new Blob([doc.output('arraybuffer')],{type:'application/pdf'}));say('PDF file downloaded.')}
[['chD','ch','chT','income-graph-','Income graph'],['spchD','spch','spchT','spare-parts-income-graph-','Spare parts income graph']].forEach(([btn,bid,tid,pre,lab])=>{const b=document.getElementById(btn);if(!b)return;
 b.onclick=()=>ask('Download graph',lab+' for '+document.getElementById(tid).textContent.split(' · ').slice(0,2).join(' · ')+'.',[['🖼 Image (.png)',()=>chartPng(bid,tid,pre)],['📄 PDF (.pdf)',async()=>{await chartPdf(bid,tid,pre);say('PDF file downloaded.')}]])});
document.getElementById('ntD').onclick=()=>{const n=(window.__noticeL||[]).length;ask('Download notice',(()=>{const a=document.getElementById('a1').value,AL=a?' in '+a:'';return n?'All '+n+' branches'+AL+' below target for '+per()+' (not only the 5 shown).':'No branches'+AL+' are below target for '+per()+'.'})(),n?[['📊 Excel (.xlsx)',noticeXlsx],['📄 PDF (.pdf)',noticePdf]]:[])};
})();

/* ===== After Sales Report: ONE download button for KPI Overview + 3S Parts Sales + Service Revenue + Multi-Brand Oil Sales ===== */
(function(){
const D=window.__dw,btn=document.getElementById('asAllD');if(!D||!btn)return;
const SECS=[['KPI Overview','Key Performance Indicator Overview','asTb'],['3S Parts Sales','3S Parts Sales','asb-parts'],['Service Revenue','Service Revenue','asb-svc'],['Multi-Brand Oil Sales','Multi-Brand Oil Sales','asb-oil']];
const clean=s=>String(s==null?'':s).replace(/\s+/g,' ').trim();
const cellText=c=>{const f=c.querySelector('input,select');if(f)return clean(f.tagName=='SELECT'?(f.selectedOptions[0]||{}).text:f.value);return clean(c.textContent)};
function grab(id){
 const body=document.getElementById(id);if(!body)return{head:[],rows:[]};const table=body.closest('table');
 const hr=[...table.querySelectorAll('thead tr')].pop(),head=[...hr.children].map(th=>clean((th.childNodes[0]||{}).textContent||th.textContent));
 const rows=[];table.querySelectorAll('tbody tr, tfoot tr').forEach(tr=>{const c=[...tr.children].map(cellText);if(!c.some(Boolean))return;while(c.length<head.length)c.push('');rows.push(c.slice(0,Math.max(head.length,1)))});
 return{head,rows}}
const num=v=>{const s=String(v).replace(/\s/g,'');if(/^₱?-?[\d,]+(\.\d+)?$/.test(s)){const n=+s.replace(/[₱,]/g,'');if(!isNaN(n))return n}return v};
const all=()=>SECS.map(([sheet,title,id])=>Object.assign({sheet,title},grab(id)));
function xlsx(){if(typeof XLSX=='undefined')throw new Error('Excel library failed to load.');
 const wb=XLSX.utils.book_new();
 all().forEach(s=>{const ws=XLSX.utils.aoa_to_sheet([[s.title+' - '+D.per()],[],s.head].concat(s.rows.map(r=>r.map(num))));ws['!cols']=s.head.map((h,i)=>({wch:i?Math.max(14,clean(h).length+2):28}));XLSX.utils.book_append_sheet(wb,ws,s.sheet.slice(0,31))});
 D.saveFile('after-sales-report-'+D.stamp()+'.xlsx',new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));D.say('Excel file downloaded (4 sheets).')}
const PFN={r:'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AHQALAAgAEkAbgBjAC4AIAByAGUAZwBpAHMAdABlAHIAZQBkACAAaQBuACAAVQAuAFMALgAgAFAAYQB0AGUAbgB0ACAAYQBuAGQAIABUAHIAYQBkAGUAbQBhAHIAawAgAE8AZgBmAGkAYwBlACAAYQBuAGQAIABjAGUAcgB0AGEAaQBuACAAbwB0AGgAZQByACAAagB1AHIAaQBzAGQAaQBjAHQAaQBvAG4AcwAuAEEAcwBjAGUAbgBkAGUAcgAgAEMAbwByAHAAbwByAGEAdABpAG8AbgBTAHQAZQB2AGUAIABNAGEAdAB0AGUAcwBvAG4AQgBhAHMAZQBkACAAbwBuACAAQQByAGkAbQBvACwAIAB3AGgAaQBjAGgAIAB3AGEAcwAgAGQAZQBzAGkAZwBuAGUAZAAgAGIAeQAgAFMAdABlAHYAZQAgAE0AYQB0AHQAZQBzAG8AbgAgAGEAcwAgAGEAbgAgAGkAbgBuAG8AdgBhAHQAaQB2AGUALAAgAHIAZQBmAHIAZQBzAGgAaQBuAGcAIABzAGEAbgBzACAAcwBlAHIAaQBmACAAZABlAHMAaQBnAG4AIAB0AGgAYQB0ACAAaQBzACAAbQBlAHQAcgBpAGMAYQBsAGwAeQAgAGMAbwBtAHAAYQB0AGkAYgBsAGUAIAB3AGkAdABoACAAQQByAGkAYQBsISIALgAgAEEAcgBpAG0AbwAgAG8AZgBmAGUAcgBzACAAaQBtAHAAcgBvAHYAZQBkACAAbwBuAC0AcwBjAHIAZQBlAG4AIAByAGUAYQBkAGEAYgBpAGwAaQB0AHkAIABjAGgAYQByAGEAYwB0AGUAcgBpAHMAdABpAGMAcwAgAGEAbgBkACAAdABoAGUAIABwAGEAbgAtAEUAdQByAG8AcABlAGEAbgAgAFcARwBMACAAYwBoAGEAcgBhAGMAdABlAHIAIABzAGUAdAAgAGEAbgBkACAAcwBvAGwAdgBlAHMAIAB0AGgAZQAgAG4AZQBlAGQAcwAgAG8AZgAgAGQAZQB2AGUAbABvAHAAZQByAHMAIABsAG8AbwBrAGkAbgBnACAAZgBvAHIAIAB3AGkAZAB0AGgALQBjAG8AbQBwAGEAdABpAGIAbABlACAAZgBvAG4AdABzACAAdABvACAAYQBkAGQAcgBlAHMAcwAgAGQAbwBjAHUAbQBlAG4AdAAgAHAAbwByAHQAYQBiAGkAbABpAHQAeQAgAGEAYwByAG8AcwBzACAAcABsAGEAdABmAG8AcgBtAHMALgBoAHQAdABwADoALwAvAHcAdwB3AC4AYQBzAGMAZQBuAGQAZQByAGMAbwByAHAALgBjAG8AbQAvAGgAdAB0AHAAOgAvAC8AdwB3AHcALgBhAHMAYwBlAG4AZABlAHIAYwBvAHIAcAAuAGMAbwBtAC8AdAB5AHAAZQBkAGUAcwBpAGcAbgBlAHIAcwAuAGgAdABtAGwATABpAGMAZQBuAHMAZQBkACAAdQBuAGQAZQByACAAdABoAGUAIABTAEkATAAgAE8AcABlAG4AIABGAG8AbgB0ACAATABpAGMAZQBuAHMAZQAsACAAVgBlAHIAcwBpAG8AbgAgADEALgAxAGgAdAB0AHAAOgAvAC8AcwBjAHIAaQBwAHQAcwAuAHMAaQBsAC4AbwByAGcALwBPAEYATAAAAAMAAAAAAAD/vQCWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAgAAgARAAH//wADAAEAAAAMAAAAAAAAAAIAAwAAAL8AAQDEAMcAAQDKAMoAAQAAAAEAAAAKABwAHgABREZMVAAIAAQAAAAA//8AAAAAAAAAAQAAAAoARABGAAdERkxUACxib3BvADZjb3B0ADZjeXJsADZncmVrADZoZWJyADZsYXRuADYABAAAAAD//wAAAAAAAAAAAAA=',b:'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AGEAbgBzAC0AQgBvAGwAZABMAGkAYgBlAHIAYQB0AGkAbwBuACAAaQBzACAAYQAgAHQAcgBhAGQAZQBtAGEAcgBrACAAbwBmACAAUgBlAGQAIABIAGEAdAAsACAASQBuAGMALgAgAHIAZQBnAGkAcwB0AGUAcgBlAGQAIABpAG4AIABVAC4AUwAuACAAUABhAHQAZQBuAHQAIABhAG4AZAAgAFQAcgBhAGQAZQBtAGEAcgBrACAATwBmAGYAaQBjAGUAIABhAG4AZAAgAGMAZQByAHQAYQBpAG4AIABvAHQAaABlAHIAIABqAHUAcgBpAHMAZABpAGMAdABpAG8AbgBzAC4AQQBzAGMAZQBuAGQAZQByACAAQwBvAHIAcABvAHIAYQB0AGkAbwBuAFMAdABlAHYAZQAgAE0AYQB0AHQAZQBzAG8AbgBCAGEAcwBlAGQAIABvAG4AIABBAHIAaQBtAG8ALAAgAHcAaABpAGMAaAAgAHcAYQBzACAAZABlAHMAaQBnAG4AZQBkACAAYgB5ACAAUwB0AGUAdgBlACAATQBhAHQAdABlAHMAbwBuACAAYQBzACAAYQBuACAAaQBuAG4AbwB2AGEAdABpAHYAZQAsACAAcgBlAGYAcgBlAHMAaABpAG4AZwAgAHMAYQBuAHMAIABzAGUAcgBpAGYAIABkAGUAcwBpAGcAbgAgAHQAaABhAHQAIABpAHMAIABtAGUAdAByAGkAYwBhAGwAbAB5ACAAYwBvAG0AcABhAHQAaQBiAGwAZQAgAHcAaQB0AGgAIABBAHIAaQBhAGwhIgAuACAAQQByAGkAbQBvACAAbwBmAGYAZQByAHMAIABpAG0AcAByAG8AdgBlAGQAIABvAG4ALQBzAGMAcgBlAGUAbgAgAHIAZQBhAGQAYQBiAGkAbABpAHQAeQAgAGMAaABhAHIAYQBjAHQAZQByAGkAcwB0AGkAYwBzACAAYQBuAGQAIAB0AGgAZQAgAHAAYQBuAC0ARQB1AHIAbwBwAGUAYQBuACAAVwBHAEwAIABjAGgAYQByAGEAYwB0AGUAcgAgAHMAZQB0ACAAYQBuAGQAIABzAG8AbAB2AGUAcwAgAHQAaABlACAAbgBlAGUAZABzACAAbwBmACAAZABlAHYAZQBsAG8AcABlAHIAcwAgAGwAbwBvAGsAaQBuAGcAIABmAG8AcgAgAHcAaQBkAHQAaAAtAGMAbwBtAHAAYQB0AGkAYgBsAGUAIABmAG8AbgB0AHMAIAB0AG8AIABhAGQAZAByAGUAcwBzACAAZABvAGMAdQBtAGUAbgB0ACAAcABvAHIAdABhAGIAaQBsAGkAdAB5ACAAYQBjAHIAbwBzAHMAIABwAGwAYQB0AGYAbwByAG0AcwAuAGgAdAB0AHAAOgAvAC8AdwB3AHcALgBhAHMAYwBlAG4AZABlAHIAYwBvAHIAcAAuAGMAbwBtAC8AaAB0AHQAcAA6AC8ALwB3AHcAdwAuAGEAcwBjAGUAbgBkAGUAcgBjAG8AcgBwAC4AYwBvAG0ALwB0AHkAcABlAGQAZQBzAGkAZwBuAGUAcgBzAC4AaAB0AG0AbABMAGkAYwBlAG4AcwBlAGQAIAB1AG4AZABlAHIAIAB0AGgAZQAgAFMASQBMACAATwBwAGUAbgAgAEYAbwBuAHQAIABMAGkAYwBlAG4AcwBlACwAIABWAGUAcgBzAGkAbwBuACAAMQAuADEAaAB0AHQAcAA6AC8ALwBzAGMAcgBpAHAAdABzAC4AcwBpAGwALgBvAHIAZwAvAE8ARgBMAAMAAAAAAAD//gDXAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAgAAgAKAAP//wADAAEAAAAMAAAAAAAAAAIAAwAAAL8AAQDEAMcAAQDKAMoAAQAAAAEAAAAKABwAHgABREZMVAAIAAQAAAAA//8AAAAAAAAAAQAAAAoARABGAAdERkxUACxib3BvADZjb3B0ADZjeXJsADZncmVrADZoZWJyADZsYXRuADYABAAAAAD//wAAAAAAAAAAAAA='};
function pesoFont(doc){try{doc.addFileToVFS('LibSans-Regular.ttf',PFN.r);doc.addFont('LibSans-Regular.ttf','LibSans','normal');doc.addFileToVFS('LibSans-Bold.ttf',PFN.b);doc.addFont('LibSans-Bold.ttf','LibSans','bold');doc.setFont('LibSans','normal');return true}catch(e){return false}}
function pdf(){const J=window.jspdf&&window.jspdf.jsPDF;if(!J)throw new Error('PDF library failed to load.');
 const doc=new J({orientation:'landscape',unit:'mm',format:'a4'});if(typeof doc.autoTable!='function')throw new Error('PDF table library failed to load.');
 const okF=pesoFont(doc),fx=v=>okF?v:String(v).replace(/₱\s?/g,'PHP '),FS=okF?{font:'LibSans'}:{};
 all().forEach((s,i)=>{if(i)doc.addPage();if(okF)doc.setFont('LibSans','normal');doc.setFontSize(14);doc.text(fx('After Sales Report - '+s.title+' - '+D.per()),10,12);
  const last=s.rows.length-1,tot=s.rows.length>1&&/^total/i.test(s.rows[last][0]);
  doc.autoTable({head:[s.head.map(fx)],body:s.rows.length?s.rows.map(r=>r.map(fx)):[['No data']],startY:17,theme:'grid',styles:Object.assign({fontSize:8,cellPadding:1.6,halign:'center',valign:'middle',overflow:'linebreak'},FS),headStyles:{fillColor:[20,40,75],textColor:255,halign:'center'},columnStyles:{0:{halign:'left',fontStyle:'bold'}},margin:{left:10,right:10,top:12,bottom:10},
   didParseCell:d=>{if(d.section=='body'&&tot&&d.row.index==last){d.cell.styles.fontStyle='bold';d.cell.styles.fillColor=[230,235,244]}}})});
 D.saveFile('after-sales-report-'+D.stamp()+'.pdf',new Blob([doc.output('arraybuffer')],{type:'application/pdf'}));D.say('PDF file downloaded (4 sections).')}
btn.onclick=()=>D.ask('Download After Sales Report','Key Performance Indicator Overview, 3S Parts Sales, Service Revenue and Multi-Brand Oil Sales for '+D.per()+' in one file.',[['📊 Excel (.xlsx)',xlsx],['📄 PDF (.pdf)',pdf]]);
})();

/* ===== Overview dashboard ===== */
(function(){
const LS=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const COL=['var(--ac)','var(--ac2)','var(--wn)','var(--ok)','#6b7fd7','#9a6bd7','#d76b9a'];
const bar=(l,v,t,r)=>{const p=t?Math.min(100,v/t*100):0;return'<div style="margin:9px 0"><div style="display:flex;justify-content:space-between;gap:10px;font-size:13px"><b style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(l)+'</b><span class="sub">'+(r||(t?p.toFixed(1)+'%':'—'))+'</span></div><div class="bar" style="margin-top:4px"><i data-w="'+p+'"></i></div></div>'};
const none=m=>'<p class="sub">'+m+'</p>';
const head=(t,go)=>'<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px"><h2 style="margin:0;font-size:16px">'+t+'</h2><button type="button" class="tbtn ovgo" style="white-space:nowrap;flex:none" data-go="'+go+'">Open →</button></div>';
const stat=(l,v)=>'<div style="display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid var(--bd);font-size:13px"><span class="sub">'+l+'</span><b>'+v+'</b></div>';
function donut(items,tot,center){let a=0;const g=items.map((o,i)=>{const s=a;a+=o.n/tot*100;return COL[i%COL.length]+' '+s+'% '+a+'%'}).join(',');
return'<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><div style="width:120px;height:120px;border-radius:50%;background:conic-gradient('+g+');display:flex;align-items:center;justify-content:center;flex:none"><div style="width:74px;height:74px;border-radius:50%;background:var(--card);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15px;text-align:center">'+center+'</div></div><div style="flex:1;min-width:150px">'+items.map((o,i)=>'<div style="display:flex;align-items:center;gap:8px;font-size:12.5px;margin:4px 0"><i style="width:10px;height:10px;border-radius:3px;background:'+COL[i%COL.length]+';flex:none"></i><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(o.l)+'</span><b>'+o.n+'</b></div>').join('')+'</div></div>'}
let last='';
function draw(){
 const el=$('#ovb');if(!el)return;
 const per=PER.m?MN[PER.m-1]+' '+PER.y:'Year '+PER.y;
 /* mechanic */
 const mT=B.reduce((s,x)=>s+TG(x),0),mA=B.reduce((s,x)=>s+x.wi.reduce((a,w)=>a+w,0),0),mech=B.map(x=>({b:x.b,t:TG(x),a:x.wi.reduce((s,w)=>s+w,0)})).filter(o=>o.t>0).sort((a,b)=>b.a/b.t-a.a/a.t);
 const below=mech.filter(o=>o.a<o.t).length;
 /* spare parts */
 const sp=SPB.map(b=>({b,t:spTarget(b),a:spWeeks(b).reduce((s,v)=>s+v,0)})),spT=sp.reduce((s,o)=>s+o.t,0),spA=sp.reduce((s,o)=>s+o.a,0);
 /* after sales */
 const AS3=['parts','svc','oil'].map(k=>[k,asTot(k,asList(k))]),asN={parts:'Parts Sales (3S)',svc:'Service Revenue',oil:'MB Oil Sales'};
 /* facility */
 const D=LS('facilityConcernsByMonth')||{},fc=[].concat(...Object.values(D).filter(Array.isArray)),fs={};fc.forEach(r=>{const s=r.s||'Pending';fs[s]=(fs[s]||0)+1});
 const fcOpen=(fs['Pending']||0)+(fs['Not Assessed']||0)+(fs['Not Done']||0)+(fs['Assessed']||0);
 /* memo */
 const M=LS('memoPreview');const memo=Array.isArray(M)?M:[],mk=new Date().toISOString().slice(0,7),memoM=memo.filter(r=>(r.d||'').slice(0,7)==mk).length;
 /* uniform */
 const U=LS('uniformMonitoring');const un=Array.isArray(U)?U:[],uv={},ub={};un.forEach(r=>{const v=r.v||'Other';uv[v]=(uv[v]||0)+1;ub[r.b]=(ub[r.b]||0)+1});
 const uvl=Object.entries(uv).map(([l,n])=>({l,n})).sort((a,b)=>b.n-a.n),ubl=Object.entries(ub).sort((a,b)=>b[1]-a[1]);
 /* travel */
 const X=LS('travelExpense');const tr=Array.isArray(X)?X:[],trTot=tr.reduce((s,r)=>s+(+r.t||0),0),trM=tr.filter(r=>(r.d||'').slice(0,7)==mk).reduce((s,r)=>s+(+r.t||0),0);
 /* contracts */
 const C=LS('contractPreviewByBranch')||{},cb=Object.entries(C).filter(([,v])=>v&&v.x),td=new Date();td.setHours(0,0,0,0);const m6=new Date(td),y1=new Date(td);m6.setMonth(m6.getMonth()+6);y1.setFullYear(y1.getFullYear()+1);
 const cc={Expired:0,'Within 6 months':0,'Within 1 year':0,'Over 1 year':0};cb.forEach(([,v])=>{const e=new Date(v.x+'T00:00:00');cc[e<=td?'Expired':e<=m6?'Within 6 months':e<=y1?'Within 1 year':'Over 1 year']++});
 const cRent=Object.values(C).reduce((s,v)=>s+(+(v&&v.m)||0),0);
 const kp=[['Mechanic Income',mA,mT?(mA/mT*100).toFixed(1)+'% of '+peso(mT)+' target':'No target set','p'],['Spare Parts Income',spA,spT?(spA/spT*100).toFixed(1)+'% of '+peso(spT)+' target':'No target set','p'],['Open Facility Concerns',fcOpen,fc.length+' total logged'],['Uniform Violations',un.length,ubl[0]?'Most: '+ubl[0][0]:'None logged'],['Travel Spend',trTot,peso(trM)+' this month','p']];
 const H='<div class="grid k4" id="ovk"></div><div class="grid two">'
 +'<div class="card">'+head('🔧 Mechanic Performance','svc')+'<div class="sub">'+per+' · '+B.length+' branches · '+below+' below target</div>'+(mech.length?mech.slice(0,5).map(o=>bar(o.b,o.a,o.t)).join('')+'<div class="sub" style="margin-top:6px">Top 5 by achievement</div>':none('No branch targets yet.'))+'</div>'
 +'<div class="card">'+head('📦 Spare Parts','parts')+'<div class="sub">'+per+' · '+SPB.length+' shops</div>'+(spT||spA?sp.map(o=>bar(o.b,o.a,o.t)).join(''):none('No spare parts data yet.'))+'</div>'
 +'<div class="card">'+head('📑 After Sales Report','asr')+'<div class="sub">'+per+'</div>'+AS3.map(([k,o])=>bar(asN[k],o.a,o.t,o.t?peso(o.a)+' / '+peso(o.t):'—')).join('')+'</div>'
 +'<div class="card">'+head('🏢 Facility Concerns','fac')+(fc.length?donut(Object.entries(fs).map(([l,n])=>({l,n})),fc.length,fc.length):none('No concerns logged.'))+'</div>'
 +'<div class="card">'+head('👕 Uniform Monitoring','ad-unif')+(un.length?donut(uvl,un.length,'<div>'+un.length+'<div class="sub" style="font-weight:400;font-size:10px">violations</div></div>')+'<div class="sub" style="margin-top:8px">Top branch: <b>'+esc(ubl[0][0])+'</b> ('+ubl[0][1]+')</div>':none('No violations logged.'))+'</div>'
 +'<div class="card">'+head('📄 Contracts','ad-cont')+(Object.keys(C).length?stat('Branches with contracts',Object.keys(C).length)+stat('Total monthly rent',peso(cRent))+Object.entries(cc).map(([l,n])=>stat(l,n)).join(''):none('No contracts yet.'))+'</div>'
 +'<div class="card">'+head('✈️ Travel Expense','ad-trav')+stat('Records',tr.length)+stat('Total spend',peso(trTot))+stat('This month',peso(trM))+'</div>'
 +'<div class="card">'+head('📝 Memo Preview','ad-memo')+stat('Memos',memo.length)+stat('This month',memoM)+(memo[0]?stat('Latest',esc((memo[0].m||'').slice(0,40))):'')+'</div></div>';
 const key=H+JSON.stringify(kp);if(key===last)return;last=key;el.innerHTML=H;kpi($('#ovk'),kp);anim();
}
window.__ovDraw=draw;
document.addEventListener('click',e=>{const b=e.target.closest('.ovgo');if(b){const n=document.querySelector('.nav button[data-s="'+b.dataset.go+'"]');if(n)n.click()}});
document.querySelectorAll('.nav button[data-s]').forEach(b=>b.addEventListener('click',()=>{const g=b.closest('.grp');if(g&&g.classList.contains('shut')){g.classList.remove('shut');const t=g.querySelector('.grt');if(t)t.setAttribute('aria-expanded','true')}}));
const nb=document.querySelector('.nav button[data-s="ov"]');if(nb)nb.addEventListener('click',draw);
const ra=refreshAll;refreshAll=function(){ra.apply(this,arguments);draw()};
setInterval(()=>{const s=$('#ov');if(s&&s.classList.contains('on')&&!document.hidden)draw()},4000);
$('#ttl').textContent='Overview';draw();
})();

/* ===== Automatic two-way Google Sheet sync for Mechanic Performance ===== */
(function(){
const box=document.querySelector('#bpCard .bp-actions'),imEl=document.querySelector('#bpCard #im');if(!box||!imEl)return;
const LSG=k=>{try{return localStorage.getItem(k)||''}catch(e){return''}},LSS=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
{const o=LSG('sfd_sheet_url');if(o&&!LSG('sfdSheetUrl'))LSS('sfdSheetUrl',o)}   /* the link is now shared with every computer through Firebase */
const mk=(id,t)=>{const b=document.createElement('button');b.type='button';b.className='tbtn';b.id=id;b.textContent=t;b.style.whiteSpace='nowrap';return b};
const bN=mk('gsNow','🔄 Sync now'),bA=mk('gsAuto',''),bO=mk('gsOpen','📄 Open Sheet'),st=document.createElement('span');
st.id='gsSt';st.className='sub';st.style.cssText='width:100%;text-align:right';
bO.style.display=LSG('sfd_sheet_open')?'':'none';box.append(bN,bA,bO,st);
const auto=()=>LSG('sfd_sheet_auto')=='1',paint=()=>{bA.textContent='Auto-sync: '+(auto()?'ON':'OFF');bA.style.fontWeight=auto()?'700':'';bA.style.color=auto()?'var(--ok)':''};paint();
const say=t=>{st.textContent=t};
const tab=()=>'Mechanic '+pk(PER.m);
function url(ask){let u=(typeof SFD_SHEET_URL!='undefined'&&SFD_SHEET_URL)||LSG('sfdSheetUrl');
 if(!u&&ask){u=(prompt('Paste the Google Apps Script Web app URL (it ends with /exec):')||'').trim();if(!u)return'';if(!/^https:\/\/script\.google\.com\/.+\/exec$/.test(u)){say('That does not look like a Web app URL (it must end with /exec).');return''}LSS('sfdSheetUrl',u)}return u}
async function call(body){const u=url(false);if(!u)throw new Error('Google Sheet is not connected yet.');
 const au=typeof sfdAuth!='undefined'&&sfdAuth&&sfdAuth.currentUser;if(!au)throw new Error('Please log in again.');
 const token=await au.getIdToken();const r=await fetch(u,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(Object.assign({token,tab:tab()},body))});
 const j=await r.json();if(j.url){LSS('sfd_sheet_open',j.url);bO.style.display=''}return j}
const num=v=>{const n=parseFloat(String(v==null?'':v).replace(/[₱,\s]/g,''));return isFinite(n)?Math.max(0,n):0};
const grade=v=>{const u=String(v||'').trim().toUpperCase();if(['A','B','C'].includes(u))return u;return Object.keys(GR).find(k=>GR[k]==u)||''};
const HEAD=['Branch','Area','No. of Mechanics','Classification','Monthly Target'];for(let k=1;k<=5;k++)HEAD.push('Week '+k+' Income','Week '+k+' Service Repaired');
/* a row: [name, area, mechanics, grade label, target, inc1, rep1, ... inc5, rep5]; undefined = "not usable, ignore" */
const fromSite=x=>{const r=[x.b,x.ar,x.m,GR[x.c]||'',x.t];for(let k=0;k<5;k++)r.push(x.wi[k]||0,(x.sw&&x.sw[k])||0);return r};
const fromSheet=r=>{const n=[String(r[0]).trim().toUpperCase(),AO.includes(String(r[1]||'').trim().toUpperCase())?String(r[1]).trim().toUpperCase():undefined,Math.round(num(r[2])),grade(r[3])?GR[grade(r[3])]:undefined,num(r[4])];for(let k=0;k<5;k++)n.push(num(r[5+k*2]),Math.round(num(r[6+k*2])));return n};
const mer=(l,r,s)=>r===undefined?l:l===undefined?r:l===s?r:r===s?l:l;   /* site changed -> site wins; only the sheet changed -> sheet wins */
const sk=()=>'sfd_sheet_snap_'+tab(),loadSnap=()=>{try{return JSON.parse(LSG(sk()))}catch(e){return null}};
let busy=false,again=false,timer=null,applying=false;
async function yearPush(manual){
 const y=PER.y,head=['Branch','Area','Yearly Target'].concat(MN.map(m=>m+' Income'),['Total Income','Performance (%)']);
 const rows=B.map(x=>{let tg=0,tot=0;const inc=[];for(let m=1;m<=12;m++){const q=x.mo&&x.mo[y+'-'+String(m).padStart(2,'0')];tg+=q?+q.t||0:+(x.dt??0);const w=(x.wp&&x.wp[y+'-'+String(m).padStart(2,'0')])||[],s=w.reduce((s,v)=>s+(+v||0),0);inc.push(s);tot+=s}
  return[x.b,x.ar,tg].concat(inc,[tot,tg?+(tot/tg*100).toFixed(1):0])});
 const au=sfdAuth.currentUser,p=await call({action:'put',tab:'Mechanic '+y+' (Year)',readonly:true,force:true,title:'Mechanic Performance - Year '+y+' (summary)',by:(window.SFD_USER&&SFD_USER.name)||(au&&au.email),head,rows});
 if(!p.ok)throw new Error(p.error||'The sheet did not accept the yearly summary.');return p}

function typing(){const e=document.activeElement;return e&&/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)&&(e.closest('#bpCard')||e.closest('#mgr'))}
async function cycle(manual){
 if(busy){again=true;return}
 if(!url(manual)){if(manual)say('Google Sheet is not connected yet.');return}
 if(!PER.m){busy=true;bN.disabled=true;say('Updating the yearly summary…');try{await yearPush();say('Yearly summary for '+PER.y+' sent '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+'. Pick a month to sync that month.')}catch(e){say('Sync failed: '+(e&&e.message||e))}finally{busy=false;bN.disabled=false}return}
 if(typing()&&!manual){schedule(3000);return}
 busy=true;const t0=tab(),per0=PER.y+'-'+PER.m;bN.disabled=true;say('Syncing '+MN[PER.m-1]+' '+PER.y+'…');
 try{
  const j=await call({action:'get'});if(!j.ok)throw new Error(j.error||'Could not read the sheet.');
  if(per0!=PER.y+'-'+PER.m)return;
  const L=new Map(B.map(x=>[x.b,fromSite(x)]));
  let snap=loadSnap();const R=new Map(),raw=new Map();
  if(j.found){if(String(j.head[0]).trim()!='Branch')throw new Error('The sheet header was changed. Row 4 must start with "Branch".');j.rows.forEach(r=>{const n=fromSheet(r);if(n[0]){R.set(n[0],n);raw.set(n[0],r)}})}
  if(!snap){
   if(j.found&&R.size){const useSheet=confirm('The Google Sheet already has data for '+MN[PER.m-1]+' '+PER.y+'.\n\nOK = start from the Google Sheet values.\nCancel = start from the website values (the sheet will be updated).');
    snap=useSheet?Object.fromEntries(L):Object.fromEntries(R)}
   else snap={}}
  /* safety: if the website lost all its income for this month but the sheet still has it, bring the sheet data back instead of wiping the sheet */
  const inc=rs=>[...rs].reduce((s,r)=>s+r[5]+r[7]+r[9]+r[11]+r[13],0);let restored=false;
  if(snap&&Object.keys(snap).length&&inc(L.values())===0&&inc(R.values())>0&&inc(Object.values(snap))>0){snap=Object.fromEntries(L);restored=true}
  /* three-way merge, cell by cell */
  const names=[...new Set([...L.keys(),...R.keys()])],M=new Map();
  names.forEach(n=>{const l=L.get(n),r=R.get(n),s=snap[n];if(l&&!r){M.set(n,l);return}if(r&&!l){M.set(n,r);return}M.set(n,l.map((v,i)=>mer(v,r[i],s?s[i]:undefined)))});
  /* 1) bring sheet changes into the website */
  let nc=0,na=0,skip=[];
  const add=[];M.forEach((m,n)=>{const x=B.find(q=>q.b==n);
   if(!x){if(m[1]!==undefined&&AO.includes(m[1])){add.push(m);na++}else skip.push(n);return}
   if(JSON.stringify(fromSite(x))!=JSON.stringify(m.map((v,i)=>v===undefined?fromSite(x)[i]:v)))nc++});
  if(nc||na){applying=true;const k=pk(PER.m);
   M.forEach((m,n)=>{const x=B.find(q=>q.b==n);if(!x)return;const c=grade(m[3])||x.c;x.m=m[2];x.t=m[4];x.c=c;if(m[1])x.ar=m[1];x.d=x.t/D;for(let i=0;i<5;i++){x.wi[i]=m[5+i*2];if(!x.sw)x.sw=[0,0,0,0,0];x.sw[i]=m[6+i*2]}});
   add.forEach(m=>{const x={b:m[0],m:m[2],t:m[4],a:0,ar:m[1],c:grade(m[3])||'C',spt:0};rc(x);B.push(x);sx(x);x.mo[k]={m:x.m,t:x.t,c:x.c};x.d=x.t/D;for(let i=0;i<5;i++){x.wi[i]=m[5+i*2];x.sw[i]=m[6+i*2]}});
   refreshAll();applying=false}
  /* 2) push website changes (and anything the sheet is missing) to the sheet */
  const out=[...M.keys()].map(n=>{const x=B.find(q=>q.b==n);return x?fromSite(x):(raw.get(n)||M.get(n))});
  const need=!j.found||out.some(m=>{if(skip.includes(m[0]))return false;const r=R.get(m[0]);return !r||JSON.stringify(r)!=JSON.stringify(m)});
  let hash=j.hash,pushed=false;
  if(need){const au=sfdAuth.currentUser,p=await call({action:'put',baseHash:j.found?j.hash:'',title:'Mechanic Performance - '+MN[PER.m-1]+' '+PER.y,by:(window.SFD_USER&&SFD_USER.name)||(au&&au.email),head:HEAD,rows:out});
   if(p.conflict){say('Sheet changed while syncing. Trying again…');schedule(2000);return}
   if(!p.ok)throw new Error(p.error||'The sheet did not accept the data.');hash=p.hash;pushed=true}
  if(nc||na||pushed||manual){try{await yearPush()}catch(e){}}
  LSS(sk(),JSON.stringify(Object.fromEntries(out.filter(m=>!skip.includes(m[0])).map(m=>[m[0],m]))));
  const tm=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
  say((restored?'Restored the month from the Google Sheet (the website had no income for it). ':'')+'Synced '+tm+(nc||na?' · from sheet: '+nc+' changed'+(na?', '+na+' added':''):'')+(pushed?' · sheet updated':'')+(skip.length?' · skipped (unknown area): '+skip.join(', '):''))
 }catch(e){say('Sync failed: '+(e&&e.message||e))}
 finally{busy=false;applying=false;bN.disabled=false;if(again){again=false;schedule(1500)}}}
function schedule(ms){clearTimeout(timer);if(!auto())return;timer=setTimeout(()=>cycle(false),ms)}
bN.onclick=()=>cycle(true);
bA.onclick=()=>{if(!auto()){if(!url(true))return;LSS('sfd_sheet_auto','1');paint();cycle(true)}else{LSS('sfd_sheet_auto','0');paint();clearTimeout(timer);say('Auto-sync is off.')}};
bO.onclick=()=>{const u=LSG('sfd_sheet_open');if(u)window.open(u,'_blank','noopener')};
/* triggers: website edits, month/year changes, every minute, and when the tab comes back into view */
const _sv=sv;sv=function(){_sv.apply(this,arguments);if(!applying)schedule(4000)};
const _ra=refreshAll;refreshAll=function(per){_ra.apply(this,arguments);if(per&&!applying)schedule(1200)};
setInterval(()=>{if(auto()&&!document.hidden)cycle(false)},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule(800)});
if(auto())setTimeout(()=>cycle(false),2500);
})();


/* ===== Uniform Monitoring: Download button (PDF with pie graphs / image of the pies / Excel data) ===== */
(function(){
const D=window.__dw,fm=document.getElementById('umfm');if(!D||!fm||document.getElementById('umdl'))return;
const b=document.createElement('button');b.type='button';b.id='umdl';b.className='tbtn';b.textContent='⬇ Download';b.title='Download the data and the pie graphs';fm.insertAdjacentElement('afterend',b);
const V=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim(),F='Inter, Arial, Helvetica, sans-serif';
const nm=v=>String(v||'').trim()||'Not specified';
const recs=()=>(window.__umCur||[]).map(o=>o.r);
function filt(){const a=document.getElementById('umf'),m=document.getElementById('umfm'),q=document.getElementById('umq').value.trim(),p=[];
 p.push(a&&a.value?a.selectedOptions[0].text:'All areas');p.push(m&&m.value?m.selectedOptions[0].text:'All months');if(q)p.push('Search: "'+q+'"');return p.join(' · ')}
function count(list,key,max){const c={};list.forEach(r=>{const k=nm(key(r));c[k]=(c[k]||0)+1});const e=Object.entries(c).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0]));return max?e.slice(0,max):e}
/* groups: title, rows [name,count], colours (read from the pie legend on screen), svg */
function groups(){const list=recs(),det=document.getElementById('umdet'),svgs=[...document.querySelectorAll('#umpie svg')];
 const cols=[...det.children].map(g=>[...g.querySelectorAll('.umrow i')].map(i=>i.style.background||getComputedStyle(i).backgroundColor));
 const v=count(list,r=>r.v),br=count(list,r=>r.a),ps=count(list,r=>r.p);
 return[{t:'By violation',rows:v,tot:list.length,col:cols[0]||[],svg:svgs[0]},{t:'Area',rows:br,tot:list.length,col:cols[1]||[],svg:svgs[1]},{t:'Position',rows:ps,tot:list.length,col:cols[2]||[],svg:svgs[2]}]}
function svgImg(svg,W){return new Promise((res,rej)=>{const vb=svg.viewBox.baseVal,H=Math.round(W*vb.height/vb.width),c=svg.cloneNode(true);
 c.setAttribute('xmlns','http://www.w3.org/2000/svg');c.setAttribute('width',W);c.setAttribute('height',H);c.removeAttribute('style');c.setAttribute('font-family',F);
 const s=new XMLSerializer().serializeToString(c).replace(/var\((--[\w-]+)(?:\s*,\s*([^)]+))?\)/g,(m,n,f)=>n=='--card'?'#ffffff':(V(n)||(f||'#fff').trim()));
 const im=new Image();im.onload=()=>res({im,H});im.onerror=()=>rej(new Error('Could not draw the pie graph.'));im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)})}
async function canvas(light){const G=groups(),S=2,W=1100,P=28,colW=(W-P*(G.length+1))/G.length,PW=Math.min(300,colW-20),bg=light?'#ffffff':(V('--card')||'#fff'),tx=light?'#111827':(V('--tx')||'#000'),mu=light?'#6b7280':(V('--mu')||'#666');
 const imgs=await Promise.all(G.map(g=>svgImg(g.svg,PW)));const lh=24,legH=Math.max(...G.map(g=>g.rows.length))*lh;
 const H=P+54+Math.max(...imgs.map(i=>i.H))+16+legH+P,cv=document.createElement('canvas');cv.width=W*S;cv.height=H*S;const x=cv.getContext('2d');x.scale(S,S);x.fillStyle=bg;x.fillRect(0,0,W,H);
 x.fillStyle=tx;x.font='700 20px '+F;x.fillText('Uniform Monitoring - Violation Breakdown',P,P+14);x.fillStyle=mu;x.font='13px '+F;x.fillText(recs().length+' record'+(recs().length==1?'':'s')+' · '+filt(),P,P+36);
 G.forEach((g,i)=>{const X=P+i*(colW+P),cx=X+colW/2;let y=P+66;x.fillStyle=tx;x.font='700 15px '+F;x.textAlign='center';x.fillText(g.t,cx,y);x.textAlign='left';y+=10;
  x.drawImage(imgs[i].im,cx-PW/2,y,PW,imgs[i].H);y+=imgs[i].H+22;
  g.rows.forEach(([k,n],j)=>{x.fillStyle=g.col[j]||'#94a3b8';x.fillRect(X,y-10,12,12);x.fillStyle=tx;x.font='13px '+F;
   const pc=(n/g.tot*100).toFixed(1)+'%',txt=k.length>34?k.slice(0,33)+'…':k;x.fillText(txt,X+20,y);x.textAlign='right';x.fillText(n+'  ·  '+pc,X+colW,y);x.textAlign='left';y+=lh})});
 return cv}
const blobOf=cv=>new Promise((r,j)=>cv.toBlob(q=>q?r(q):j(new Error('Could not create the image.')),'image/png'));
function need(){if(!recs().length)throw new Error('There are no records to download for the current filters.')}
async function png(){need();D.saveFile('uniform-monitoring-pie-'+new Date().toISOString().slice(0,10)+'.png',await blobOf(await canvas(true)));D.say('Image downloaded.')}
function rowsOf(){return recs().slice().sort((a,c)=>String(c.d||'').localeCompare(String(a.d||''))).map(r=>[nm(r.b),r.a||'',r.p||'',r.n||'',r.v||'',r.d||'',r.m||''])}
async function pdf(){need();const J=window.jspdf&&window.jspdf.jsPDF;if(!J)throw new Error('The PDF library did not load.');
 const cv=await canvas(true),doc=new J({orientation:'landscape',unit:'mm',format:'a4'});if(typeof doc.autoTable!='function')throw new Error('The PDF table library did not load.');
 const pw=doc.internal.pageSize.getWidth(),ph=doc.internal.pageSize.getHeight(),w=pw-20,h=w*cv.height/cv.width;
 doc.addImage(cv.toDataURL('image/png'),'PNG',10,8,w,Math.min(h,ph-16));doc.addPage();
 doc.setFontSize(14);doc.text('Uniform Monitoring - Records',10,12);doc.setFontSize(9);doc.text(filt(),10,18);
 doc.autoTable({head:[['Branch','Area','Position','Name','Violation','Date','Remarks']],body:rowsOf(),startY:22,theme:'grid',styles:{fontSize:8,cellPadding:1.6,overflow:'linebreak'},headStyles:{fillColor:[20,40,75],textColor:255},margin:{left:10,right:10,top:12,bottom:10}});
 D.saveFile('uniform-monitoring-'+new Date().toISOString().slice(0,10)+'.pdf',new Blob([doc.output('arraybuffer')],{type:'application/pdf'}));D.say('PDF downloaded.')}
function xlsx(){need();if(!window.XLSX)throw new Error('The Excel library did not load.');const wb=XLSX.utils.book_new(),G=groups(),list=recs();
 const ws=XLSX.utils.aoa_to_sheet([['Branch','Area','Position','Name','Violation','Date','Remarks']].concat(rowsOf()));ws['!cols']=[22,18,18,28,20,12,30].map(w=>({wch:w}));XLSX.utils.book_append_sheet(wb,ws,'Records');
 const S=[['Uniform Monitoring - Summary'],[filt()],['Total records',list.length],[]];
 G.forEach(g=>{S.push([g.t,'Records','% of all']);g.rows.forEach(([k,n])=>S.push([k,n,+(n/g.tot*100).toFixed(1)]));S.push([])});
 const ss=XLSX.utils.aoa_to_sheet(S);ss['!cols']=[{wch:34},{wch:12},{wch:16}];XLSX.utils.book_append_sheet(wb,ss,'Summary');
 D.saveFile('uniform-monitoring-'+new Date().toISOString().slice(0,10)+'.xlsx',new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));D.say('Excel file downloaded (Records and Summary sheets).')}
b.onclick=()=>D.ask('Download Uniform Monitoring','Follows the current filters: '+filt()+'.',[['📄 PDF - pie graphs + data',pdf],['🖼 Pie graphs (.png)',png],['📊 Excel - data (.xlsx)',async()=>xlsx()]])})();

/* ===== Travel Expense: Download button (Excel / PDF) beside the department filter ===== */
(function(){
const D=window.__dw,fd=document.getElementById('tefd');if(!D||!fd||document.getElementById('tedl'))return;
const b=document.createElement('button');b.type='button';b.id='tedl';b.className='tbtn';b.textContent='⬇ Download';b.title='Download the travel expense data';fd.insertAdjacentElement('afterend',b);
const HEAD=['Date','Branch','Particulars','Remarks','Department','Personnel','Gas Allowance','Meal Allowance','Others','Total Expense'];
const num=v=>+v||0,list=()=>(window.__teList||[]);
function filt(){const m=document.getElementById('tefm'),d=document.getElementById('tefd'),q=document.getElementById('teq').value.trim(),p=[];
 p.push(m&&m.value?m.selectedOptions[0].text:'All months');p.push(d&&d.value?d.value:'All departments');if(q)p.push('Search: "'+q+'"');return p.join(' · ')}
function rows(){return list().slice().sort((a,c)=>String(c.d||'').localeCompare(String(a.d||''))).map(r=>[r.d||'',r.a||'',r.p||'',r.k||'',r.dp||'',r.pe||'',num(r.g),num(r.m),num(r.o),num(r.t)])}
const tot=r=>[6,7,8,9].map(i=>r.reduce((s,x)=>s+x[i],0));
function need(){if(!list().length)throw new Error('There are no travel expenses to download for the current filters.')}
const stamp=()=>new Date().toISOString().slice(0,10);
function xlsx(){need();if(!window.XLSX)throw new Error('The Excel library did not load.');const r=rows(),t=tot(r),wb=XLSX.utils.book_new();
 const ws=XLSX.utils.aoa_to_sheet([HEAD].concat(r).concat([['TOTAL','','','','','',t[0],t[1],t[2],t[3]]]));ws['!cols']=[12,20,30,22,16,22,14,14,12,14].map(w=>({wch:w}));XLSX.utils.book_append_sheet(wb,ws,'Travel Expense');
 D.saveFile('travel-expense-'+stamp()+'.xlsx',new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));D.say('Excel file downloaded.')}
function pdf(){need();const J=window.jspdf&&window.jspdf.jsPDF;if(!J)throw new Error('The PDF library did not load.');const doc=new J({orientation:'landscape',unit:'mm',format:'a4'});
 if(typeof doc.autoTable!='function')throw new Error('The PDF table library did not load.');
 const r=rows(),t=tot(r),php=v=>'PHP '+Number(v).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
 doc.setFontSize(14);doc.text('Travel Expense',10,12);doc.setFontSize(9);doc.text(filt()+'  ·  '+r.length+' record'+(r.length==1?'':'s'),10,18);
 doc.autoTable({head:[HEAD],body:r.map(x=>x.map((v,i)=>i>=6?php(v):v)).concat([['TOTAL','','','','','',php(t[0]),php(t[1]),php(t[2]),php(t[3])]]),startY:22,theme:'grid',styles:{fontSize:7.5,cellPadding:1.5,overflow:'linebreak'},headStyles:{fillColor:[20,40,75],textColor:255},columnStyles:{6:{halign:'right'},7:{halign:'right'},8:{halign:'right'},9:{halign:'right',fontStyle:'bold'}},margin:{left:10,right:10,top:12,bottom:10},
  didParseCell:d=>{if(d.section=='body'&&d.row.index==r.length){d.cell.styles.fontStyle='bold';d.cell.styles.fillColor=[230,235,244]}}});
 D.saveFile('travel-expense-'+stamp()+'.pdf',new Blob([doc.output('arraybuffer')],{type:'application/pdf'}));D.say('PDF downloaded.')}
b.onclick=()=>D.ask('Download Travel Expense','Follows the current filters: '+filt().replace(/\.$/,'')+'.',[['📊 Excel (.xlsx)',async()=>xlsx()],['📄 PDF (.pdf)',async()=>pdf()]])})();

/* ===== Mechanic Performance: the separate graph Download button is removed (the graph now downloads with Branch Performance) ===== */
(function(){const b=document.getElementById('chD');if(b)b.remove()})();

/* ===== After Sales Report: Service Revenue / Multi-Brand Oil Sales buttons removed (they download with the main After Sales Report button) ===== */
(function(){['asSvcD','asOilD'].forEach(id=>{const b=document.getElementById(id);if(b)b.remove()})})();

/* ===== Calendar button (between Theme and Log out): pop-up calendar, Philippine holidays (red), reminders (yellow) ===== */
(function(){
let btn=document.getElementById('calBtn');
if(!btn){const lo=document.getElementById('logout');if(!lo)return;btn=document.createElement('button');btn.className='tbtn';btn.id='calBtn';btn.type='button';btn.title='Open calendar';btn.textContent='📅 Calendar';lo.parentNode.insertBefore(btn,lo)}
const st=document.createElement('style');st.textContent='#calOv{position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:20px}#calBx{position:relative;width:min(380px,100%);background:var(--card);color:var(--tx);border:1px solid var(--bd);border-radius:16px;padding:18px;box-shadow:0 20px 60px rgba(0,0,0,.45)}#calBx .ch{display:flex;align-items:center;gap:8px;margin-bottom:12px}#calBx .ch b{flex:1;text-align:center;font-size:16px}#calBx .gr{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center}#calBx .wd{font-size:11px;font-weight:700;color:var(--mu);padding:4px 0;text-transform:uppercase;letter-spacing:.04em}#calBx .dy{border:1px solid transparent;background:none;color:var(--tx);border-radius:10px;padding:9px 0;font:inherit;font-size:14px;cursor:pointer;user-select:none}#calBx .dy:hover{background:var(--bg);border-color:var(--bd)}#calBx .dy.o{color:var(--mu);opacity:.5}#calBx .dy.sel{border-color:var(--ac);font-weight:700}#calBx .dy.td{background:var(--ac);color:#fff;font-weight:700}#calBx .dy.hd{color:#ef4444;font-weight:700}#calBx .dy.hd.td{background:#ef4444;color:#fff}#calBx .dy.rm{color:#eab308;font-weight:700}#calBx .dy.rm.hd{box-shadow:inset 0 -3px 0 #ef4444}#calBx .dy.rm.td{background:#eab308;color:#1a1a1a}#calBx .dy.o.hd,#calBx .dy.o.rm{opacity:.6}#calBx .hl{margin-top:12px;display:flex;flex-direction:column;gap:4px;font-size:13px}#calBx .hl div{display:flex;gap:8px}#calBx .hl b{min-width:46px}#calBx .hl .h b{color:#ef4444}#calBx .hl .r b{color:#eab308}#calBx .hl .r span{overflow-wrap:anywhere}#calBx .ft{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:12px}#calBx .tip2{font-size:12px;margin-top:8px}#calTip{position:fixed;z-index:101;max-width:260px;background:var(--bg);color:var(--tx);border:1px solid var(--bd);border-radius:10px;padding:8px 10px;font-size:13px;box-shadow:0 8px 24px rgba(0,0,0,.4);pointer-events:none;overflow-wrap:anywhere}#calTip b.h{color:#ef4444}#calTip .r{color:#eab308}#calRm{position:absolute;inset:0;background:rgba(0,0,0,.45);border-radius:16px;display:flex;align-items:center;justify-content:center;padding:16px;z-index:2}#calRm .bx{width:100%;background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:14px;max-height:100%;overflow:auto}#calRm input{width:100%;margin:0 0 8px}#calRm .rw{display:flex;gap:6px;align-items:flex-start}#calRm .rw input{flex:1;min-width:0}';document.head.appendChild(st);
/* Philippine holidays (Proclamation 1006 s.2025 for 2026; 2027 list; Eid'l Fitr / Eid'l Adha dates only once proclaimed) */
const pd=n=>String(n).padStart(2,'0'),H_EXTRA={'2026-02-17':'Chinese New Year','2026-03-20':"Eid'l Fitr",'2026-05-27':"Eid'l Adha",'2027-02-06':'Chinese New Year'};
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1;return new Date(y,mo-1,da)}
const HC={};function holidays(y){if(HC[y])return HC[y];const o={},f=(m,d,n)=>o[y+'-'+pd(m)+'-'+pd(d)]=n,E=easter(y),sh=(k,n)=>{const t=new Date(E.getFullYear(),E.getMonth(),E.getDate()+k);o[t.getFullYear()+'-'+pd(t.getMonth()+1)+'-'+pd(t.getDate())]=n};
 f(1,1,"New Year's Day");sh(-3,'Maundy Thursday');sh(-2,'Good Friday');sh(-1,'Black Saturday');f(4,9,'Araw ng Kagitingan');f(5,1,'Labor Day');f(6,12,'Independence Day');f(8,21,'Ninoy Aquino Day');
 const lm=new Date(y,7,31);while(lm.getDay()!=1)lm.setDate(lm.getDate()-1);f(8,lm.getDate(),'National Heroes Day');f(11,1,"All Saints' Day");f(11,2,"All Souls' Day");f(11,30,'Bonifacio Day');f(12,8,'Immaculate Conception');f(12,24,'Christmas Eve');f(12,25,'Christmas Day');f(12,30,'Rizal Day');f(12,31,'Last Day of the Year');
 Object.keys(H_EXTRA).forEach(k=>{if(k.slice(0,4)==y)o[k]=H_EXTRA[k]});return HC[y]=o}
const holName=k=>holidays(+k.slice(0,4))[k]||'';
const MS=['January','February','March','April','May','June','July','August','September','October','November','December'],WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const RK='calReminders',esc2=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const getR=()=>{try{const o=JSON.parse(localStorage.getItem(RK));return o&&typeof o=='object'&&!Array.isArray(o)?o:{}}catch(e){return{}}};
const setR=o=>{try{localStorage.setItem(RK,JSON.stringify(o))}catch(e){}};
const remOf=k=>{const v=getR()[k];return Array.isArray(v)?v.filter(Boolean):[]};
let ov=null,cur,sel=null,onKey,tip=null;
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const longD=k=>{const d=new Date(k+'T00:00');return DN[d.getDay()]+', '+MS[d.getMonth()]+' '+d.getDate()+', '+d.getFullYear()};
function hideTip(){if(tip){tip.remove();tip=null}}
function close(){hideTip();if(ov){ov.remove();ov=null;document.removeEventListener('keydown',onKey);btn.focus()}}
function footer(){const f=ov&&ov.querySelector('#calFt');if(f){const hn=holName(sel);f.innerHTML=longD(sel)+(hn?' · <b style="color:#ef4444">'+esc2(hn)+'</b>':'')+(remOf(sel).length?' · <b style="color:#eab308">'+remOf(sel).length+' reminder'+(remOf(sel).length>1?'s':'')+'</b>':'')}}
function draw(){const t=new Date(),ts=iso(t),y=cur.getFullYear(),m=cur.getMonth(),first=new Date(y,m,1).getDay(),dim=new Date(y,m+1,0).getDate(),prev=new Date(y,m,0).getDate(),R=getR();let cells='';
 const cell=(k,n,o)=>'<button type="button" class="dy'+(o?' o':'')+(k==ts?' td':'')+(holName(k)?' hd':'')+((Array.isArray(R[k])&&R[k].filter(Boolean).length)?' rm':'')+(k==sel?' sel':'')+'" data-d="'+k+'">'+n+'</button>';
 for(let i=first-1;i>=0;i--)cells+=cell(iso(new Date(y,m-1,prev-i)),prev-i,1);
 for(let d=1;d<=dim;d++)cells+=cell(iso(new Date(y,m,d)),d,0);
 const tail=(7-(first+dim)%7)%7;for(let d=1;d<=tail;d++)cells+=cell(iso(new Date(y,m+1,d)),d,1);
 const pre=y+'-'+String(m+1).padStart(2,'0')+'-',hm=Object.entries(holidays(y)).filter(([k])=>k.startsWith(pre)),rm=Object.keys(R).filter(k=>k.startsWith(pre)).sort(),
 hl=(hm.length||rm.length)?'<div class="hl">'+hm.map(([k,n])=>'<div class="h"><b>'+MS[m].slice(0,3)+' '+(+k.slice(8))+'</b><span>'+esc2(n)+'</span></div>').join('')+rm.map(k=>remOf(k).map(x=>'<div class="r"><b>'+MS[m].slice(0,3)+' '+(+k.slice(8))+'</b><span>🔔 '+esc2(x)+'</span></div>').join('')).join('')+'</div>':'<div class="hl sub">No holidays or reminders this month.</div>';
 ov.querySelector('#calBx').querySelectorAll(':scope > :not(#calRm)').forEach(n=>n.remove());
 ov.querySelector('#calBx').insertAdjacentHTML('afterbegin','<div class="ch"><button type="button" class="tbtn" id="calP" aria-label="Previous month">◀</button><b>'+MS[m]+' '+y+'</b><button type="button" class="tbtn" id="calN" aria-label="Next month">▶</button></div><div class="gr">'+WD.map(w=>'<div class="wd">'+w+'</div>').join('')+cells+'</div>'+hl+'<div class="tip2 sub">Double-click a day to add a reminder.</div><div class="ft"><span class="sub" id="calFt" style="font-size:13px"></span><span style="display:flex;gap:6px"><button type="button" class="tbtn" id="calT">Today</button><button type="button" class="tbtn" id="calX">Close</button></span></div>');footer()}
function select(k){sel=k;const d=new Date(k+'T00:00');if(d.getFullYear()!=cur.getFullYear()||d.getMonth()!=cur.getMonth()){cur=new Date(d.getFullYear(),d.getMonth(),1);draw();return}
 ov.querySelectorAll('.dy.sel').forEach(x=>x.classList.remove('sel'));const b=ov.querySelector('.dy[data-d="'+k+'"]:not(.o)');if(b)b.classList.add('sel');footer()}
function reminderWin(k){hideTip();const box=ov.querySelector('#calBx');let w=box.querySelector('#calRm');if(w)w.remove();const cur0=remOf(k);
 w=document.createElement('div');w.id='calRm';w.innerHTML='<div class="bx"><div style="font-weight:700;margin-bottom:2px">🔔 Reminder</div><div class="sub" style="font-size:12px;margin-bottom:10px">'+esc2(longD(k))+(holName(k)?' · '+esc2(holName(k)):'')+'</div><div id="calRl"></div><button type="button" class="tbtn" id="calAdd" style="margin-bottom:10px">+ Add another</button><div style="display:flex;gap:6px;justify-content:flex-end"><button type="button" class="tbtn" id="calRc">Cancel</button><button type="button" class="btn" id="calRs">Save</button></div></div>';box.appendChild(w);
 const list=w.querySelector('#calRl'),row=v=>{const r=document.createElement('div');r.className='rw';r.innerHTML='<input maxlength="200" placeholder="Type your reminder…" value="'+esc2(v)+'"><button type="button" class="tbtn" title="Delete this reminder" aria-label="Delete this reminder">🗑</button>';r.querySelector('button').onclick=()=>{r.remove();if(!list.children.length)list.appendChild(row(''))};r.querySelector('input').onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();save()}};return r};
 (cur0.length?cur0:['']).forEach(v=>list.appendChild(row(v)));
 const save=()=>{const v=[...list.querySelectorAll('input')].map(i=>i.value.trim()).filter(Boolean),R=getR();if(v.length)R[k]=v;else delete R[k];setR(R);w.remove();draw()};
 w.querySelector('#calAdd').onclick=()=>{const r=row('');list.appendChild(r);r.querySelector('input').focus()};w.querySelector('#calRc').onclick=()=>w.remove();w.querySelector('#calRs').onclick=save;w.onclick=e=>{if(e.target===w)w.remove()};
 const last=list.querySelectorAll('input');last[last.length-1].focus()}
btn.onclick=()=>{if(ov)return close();cur=new Date();cur.setDate(1);sel=iso(new Date());ov=document.createElement('div');ov.id='calOv';ov.innerHTML='<div id="calBx" role="dialog" aria-label="Calendar"></div>';document.body.appendChild(ov);draw();
 ov.onclick=e=>{if(e.target===ov){close();return}const b=e.target.closest('button');if(!b||b.closest('#calRm'))return;
  if(b.id=='calP'){cur=new Date(cur.getFullYear(),cur.getMonth()-1,1);draw()}else if(b.id=='calN'){cur=new Date(cur.getFullYear(),cur.getMonth()+1,1);draw()}else if(b.id=='calT'){cur=new Date();cur.setDate(1);sel=iso(new Date());draw()}else if(b.id=='calX')close();
  else if(b.dataset.d)select(b.dataset.d)};
 ov.ondblclick=e=>{const b=e.target.closest('.dy');if(b&&b.dataset.d){select(b.dataset.d);reminderWin(b.dataset.d)}};
 ov.onmouseover=e=>{const b=e.target.closest('.dy');if(!b||!b.dataset.d)return;const k=b.dataset.d,hn=holName(k),rr=remOf(k);hideTip();if(!hn&&!rr.length)return;
  tip=document.createElement('div');tip.id='calTip';tip.innerHTML='<div style="opacity:.7;font-size:11px;margin-bottom:3px">'+esc2(longD(k))+'</div>'+(hn?'<div><b class="h">'+esc2(hn)+'</b></div>':'')+rr.map(x=>'<div class="r">🔔 '+esc2(x)+'</div>').join('');document.body.appendChild(tip);
  const r=b.getBoundingClientRect(),tw=tip.offsetWidth,th=tip.offsetHeight;let x=Math.max(8,Math.min(innerWidth-tw-8,r.left+r.width/2-tw/2)),y=r.top-th-8;if(y<8)y=r.bottom+8;tip.style.left=x+'px';tip.style.top=y+'px'};
 ov.onmouseout=e=>{const b=e.target.closest('.dy');if(b&&!(e.relatedTarget&&b.contains(e.relatedTarget)))hideTip()};
 onKey=e=>{if(e.key=='Escape'){const w=ov&&ov.querySelector('#calRm');if(w)w.remove();else close()}};document.addEventListener('keydown',onKey)}})();

/* ===== Uniform Monitoring summary pop-up: Download button (pie graphs as image or PDF) ===== */
(function(){
const D=window.__dw,F='Inter, Arial, Helvetica, sans-serif';if(!D)return;
const txt=e=>(e&&e.textContent||'').replace(/\s+/g,' ').trim();
function read(o,title,sub){const tiles=[...o.querySelectorAll('.umtl > .card')].map(c=>{const d=c.children;return[txt(d[0]),txt(d[1]),txt(d[2])]});
 const pies=[...o.querySelectorAll('.umpg > div')].map(p=>({t:txt(p.children[0]),svg:p.querySelector('svg'),rows:[...p.children[2].children].map(r=>({c:r.querySelector('i').style.background,n:txt(r.children[1]),k:txt(r.children[2]),p:txt(r.children[3])}))}));
 const emps=[...o.querySelectorAll('.umem > div')].map(r=>[txt(r.children[0]),txt(r.children[1])]);return{title,sub:sub+' · follows the current filters',tiles,pies,emps}}
function svgImg(svg,W){return new Promise((res,rej)=>{const vb=svg.viewBox.baseVal,H=Math.round(W*vb.height/vb.width),c=svg.cloneNode(true);c.setAttribute('xmlns','http://www.w3.org/2000/svg');c.setAttribute('width',W);c.setAttribute('height',H);c.removeAttribute('style');c.setAttribute('font-family',F);
 const s=new XMLSerializer().serializeToString(c).replace(/var\((--[\w-]+)(?:\s*,\s*([^)]+))?\)/g,(m,n,f)=>n=='--card'?'#ffffff':(getComputedStyle(document.documentElement).getPropertyValue(n).trim()||(f||'#fff').trim()));
 const im=new Image();im.onload=()=>res({im,H});im.onerror=()=>rej(new Error('Could not draw the pie graph.'));im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)})}
function fit(x,t,w){t=String(t);if(x.measureText(t).width<=w)return t;while(t.length>1&&x.measureText(t+'…').width>w)t=t.slice(0,-1);return t+'…'}
async function canvas(d){const S=2,W=1100,P=28,n=d.pies.length||1,colW=(W-P*(n+1))/n,PW=Math.min(300,colW-20),lh=24,tc=3,tw=(W-P*2-12*(tc-1))/tc,th=62,
 imgs=await Promise.all(d.pies.map(p=>svgImg(p.svg,PW))),trows=Math.ceil(d.tiles.length/tc),legH=Math.max(0,...d.pies.map(p=>p.rows.length))*lh,
 H=P+56+trows*(th+12)+14+Math.max(...imgs.map(i=>i.H),0)+40+legH+30+(d.emps.length?34+d.emps.length*lh:0)+P,cv=document.createElement('canvas');cv.width=W*S;cv.height=H*S;const x=cv.getContext('2d');x.scale(S,S);
 x.fillStyle='#ffffff';x.fillRect(0,0,W,H);x.fillStyle='#111827';x.font='700 22px '+F;x.fillText(d.title,P,P+16);x.fillStyle='#6b7280';x.font='13px '+F;x.fillText(d.sub,P,P+38);
 let y=P+56;d.tiles.forEach((t,i)=>{const X=P+(i%tc)*(tw+12),Y=y+Math.floor(i/tc)*(th+12);x.strokeStyle='#d1d5db';x.lineWidth=1;x.beginPath();x.roundRect(X,Y,tw,th,8);x.stroke();
  x.fillStyle='#6b7280';x.font='12px '+F;x.fillText(fit(x,t[0],tw-20),X+10,Y+18);x.fillStyle='#111827';x.font='700 15px '+F;x.fillText(fit(x,t[1],tw-20),X+10,Y+38);if(t[2]){x.fillStyle='#6b7280';x.font='11px '+F;x.fillText(fit(x,t[2],tw-20),X+10,Y+54)}});
 y+=trows*(th+12)+14;
 d.pies.forEach((p,i)=>{const X=P+i*(colW+P),cx=X+colW/2;let yy=y+14;x.fillStyle='#111827';x.font='700 15px '+F;x.textAlign='center';x.fillText(p.t,cx,yy);x.textAlign='left';yy+=12;x.drawImage(imgs[i].im,cx-PW/2,yy,PW,imgs[i].H);yy+=imgs[i].H+24;
  p.rows.forEach(r=>{x.fillStyle=r.c||'#94a3b8';x.fillRect(X,yy-10,12,12);x.fillStyle='#111827';x.font='13px '+F;x.fillText(fit(x,r.n,colW-120),X+20,yy);x.textAlign='right';x.fillText(r.k+'  ·  '+r.p,X+colW,yy);x.textAlign='left';yy+=lh})});
 y+=Math.max(...imgs.map(i=>i.H),0)+40+legH+30;
 if(d.emps.length){x.fillStyle='#111827';x.font='700 15px '+F;x.fillText('Most repeated employees',P,y);y+=10;d.emps.forEach(e=>{y+=lh;x.font='13px '+F;x.fillStyle='#111827';x.fillText(fit(x,e[0],W-P*2-120),P,y);x.textAlign='right';x.fillText(e[1],W-P,y);x.textAlign='left'})}
 return cv}
const slug=t=>String(t).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'summary',stamp=()=>new Date().toISOString().slice(0,10);
window.__umPopDl=(o,title,sub)=>{const d=read(o,title,sub),base='uniform-'+slug(title)+'-'+stamp();
 D.ask('Download '+title,'Pie graphs and summary from this window.',[['🖼 Pie graphs (.png)',async()=>{const cv=await canvas(d),b=await new Promise((r,j)=>cv.toBlob(q=>q?r(q):j(new Error('Could not create the image.')),'image/png'));D.saveFile(base+'.png',b);D.say('Image downloaded.')}],
  ['📄 PDF',async()=>{const J=window.jspdf&&window.jspdf.jsPDF;if(!J)throw new Error('The PDF library did not load.');const cv=await canvas(d),doc=new J({orientation:'portrait',unit:'mm',format:'a4'}),pw=doc.internal.pageSize.getWidth(),ph=doc.internal.pageSize.getHeight();let w=pw-20,h=w*cv.height/cv.width;if(h>ph-20){h=ph-20;w=h*cv.width/cv.height}
   doc.addImage(cv.toDataURL('image/png'),'PNG',(pw-w)/2,10,w,h);D.saveFile(base+'.pdf',new Blob([doc.output('arraybuffer')],{type:'application/pdf'}));D.say('PDF downloaded.')}]])}})();
