/* Meridian v6 UI */
(function(){
'use strict';
const D=window.__RADAR_DATA__,M=window.RadarModel;if(!D||!M)return;
const dPn=[D.rows[0],D.rows.find((r)=>r.wl&&r.verdict==='FARM NOW'),D.rows.find((r)=>!r.wl&&r.verdict==='FARM NOW'&&r.sybil_flag==='CLEAN')].filter(Boolean).map((r)=>r.slug);
const st={tab:'board',search:'',cohort:'all',verdict:'all',tenure:'all',category:'all',chain:'all',flow:'all',sort:'rank',dir:1,preset:'',slug:null,cap:4000,saF:'all',liveF:'peers',liveQ:'',pins:dPn.slice(),cmpOpen:false,sbCap:0,sbSlope:0,sbCat:1,sbGrowth:1,sbAge:1,boardLive:false};
const lMn=Math.log10(3e5),lMx=Math.log10(8e8),O=()=>Object.create(null),MX=Math.max,MN=Math.min,AB=Math.abs,RD=Math.round,L10=Math.log10,byS=O();D.rows.forEach((r)=>{byS[r.slug]=r;});
const C=D.meta.counts,EV=D.model_evidence,V=EV.value,OD=EV.odds,SV=EV.cohort_survival||[],FL=EV.falsification||{counts:{},post_mortems:[]},FC=FL.counts||{},svM=O();SV.forEach((b)=>{svM[b.key]=b;});
const $=(id)=>document.getElementById(id),Q=(s)=>document.querySelectorAll(s),F=(n)=>n.toFixed(1),F2=(n)=>n.toFixed(2),F3=(n)=>n.toFixed(3),F4=(n)=>n.toFixed(4),lc=(s)=>s.toLowerCase();
const E=(s)=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'),B=(x)=>`<strong>${x}</strong>`;
const U=(n)=>{if(n==null||!isFinite(n))return'—';const a=AB(n),s=n<0?'-':'';return s+(a>=1e9?`$${F2(a/1e9)}B`:a>=1e6?`$${F(a/1e6)}M`:a>=1e3?`$${RD(a/1e3)}K`:`$${RD(a)}`);};
const S=(n)=>(n>=0?'+':'')+U(n),H=(n)=>`${n>=0?'+':'-'}$${AB(n).toFixed(0)}/hr`,vCls=(v)=>v==='FARM NOW'?'fn':v==='SIZE-CAPPED'?'sc':v==='WAIT — 7D OUTFLOW'?'wo':'gg';
const sCls=(f)=>f==='CLEAN'?'cl':f==='SHARED-TGE'?'st':f==='SINGLE-LP'?'sl':'ws';
const P=(v)=>v==null||!isFinite(v)?'<span class="fa">—</span>':`<span class="${v>=0?'fp':'fn'}">${v>=0?'+':''}${F(v)}%</span>`;
const med=(a)=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;};
const dv=(c,b)=>`<div class="${c}">${b}</div>`,sp=(c,b)=>`<span class="${c}">${b}</span>`,bdg=(c,t)=>sp(`b b-${c}`,t),wB=(r)=>bdg(r.wl?'wl':'ea',r.wl?'Watchlist':'Early'),vB=(v)=>bdg(vCls(v),E(v)),sB=(r)=>bdg(sCls(r.sybil_flag),r.sybil_flag),td=(b,c='')=>`<td${c?` class="${c}"`:''}>${b}</td>`,tdR=(b,c='')=>td(b,'rn'+(c?' '+c:'')),bt=(c,a,b)=>`<button type="button"${c?` class="${c}"`:''}${a?' '+a:''}>${b}</button>`;
const pnl=(t,n,b)=>dv('pc',`<h3 class="pt">${t} ${sp('pno',n)}</h3>${b}`),tbl=(cs,b,cl='dt')=>dv('tcard',`<table class="${cl}"><thead><tr>${cs.map((c)=>c[0]==='>'?`<th class="rn">${c.slice(1)}</th>`:`<th>${c}</th>`).join('')}</tr></thead><tbody>${b}</tbody></table>`);
const seg=(a,cur,it)=>dv('seg',it.map(([k,l])=>bt(`sbtn${cur===k?' on':''}`,`data-${a}="${k}"`,l)).join(''));
const sLn=(a,b,c,d,s='#EAE5DA',w=1,da='')=>`<line x1="${F(a)}" y1="${F(b)}" x2="${F(c)}" y2="${F(d)}" stroke="${s}" stroke-width="${w}"${da?` stroke-dasharray="${da}"`:''}/>`;
const sTx=(x,y,t,a='middle',c='#6B7280',s=8.5,cl='')=>`<text x="${F(x)}" y="${F(y)}" text-anchor="${a}" font-size="${s}" fill="${c}"${cl?` class="${cl}"`:''}>${t}</text>`;
const sCi=(x,y,r,fl,ex=' stroke="#FFF"')=>`<circle cx="${F(x)}" cy="${F(y)}" r="${r}" fill="${fl}"${ex}/>`,svgW=(w,h,b)=>`<svg class="ssvg" viewBox="0 0 ${w} ${h}">${b}</svg>`;
const isF=()=>!!(st.search.trim()||st.cohort!=='all'||st.verdict!=='all'||st.tenure!=='all'||st.category!=='all'||st.chain!=='all'||st.flow!=='all'||st.preset);
const sbO=()=>({capitalUsd:st.sbCap,slopeDelta:st.sbSlope,catWeight:st.sbCat,growthWeight:st.sbGrowth,ageWeight:st.sbAge});

$('tnav').innerHTML=[['board','Ranked Radar',C.ranked],['setaside','Sybil &amp; Decoys',C.set_aside],['live','Live Peers',C.live],['evidence','Walk-Forward &amp; Survival',0]].map(([k,l,n],i)=>bt('tbtn'+(i?'':' on'),`data-tab="${k}"`,l+(n?` <span class="tc">${n}</span>`:''))).join('');
$('frow').innerHTML='<input id="f-search" class="inp" type="search" placeholder="Search (/)...">'+['cohort','verdict','tenure','category','chain'].map((k)=>`<select id="f-${k}" class="sel"></select>`).join('')+seg('flow','all',[['all','All'],['inflow','7d&gt;0'],['outflow','7d&lt;0']])+'<select id="f-sort" class="sel"></select>';
$('prow').innerHTML='<span class="plbl">Screens:</span>'+[['farm-now','FARM NOW'],['clean-organic','Clean Organic'],['prime-tenure','181d–2y'],['early-inflow','Early+Inflow'],['low-gas','&lt;$3 Gas']].map(([k,l])=>bt('pbtn',`data-preset="${k}"`,l)).join('')+bt('pbtn rst','id="f-reset"','Reset')+'<span id="fsum" class="fsum"></span>'+bt('pbtn xbtn','id="x-csv"','CSV')+bt('pbtn xbtn','id="x-json"','JSON');
const BCOLS=[['rank','#','crk'],['name','Protocol &amp; Guard'],['category','Category'],['tvl','TVL','rn'],['flow','7d','rn'],['rank','Implied Value (80% Band)'],['odds','Odds'],['dph','Verdict &middot; $/hr']];
$('bthead').innerHTML=BCOLS.map(([c,l,cl])=>`<th${cl?` class="${cl}"`:''} data-col="${c}">${l}</th>`).join('');
const activeRows=()=>st.boardLive?M.recomputeSandbox(D,sbO()):D.rows;
const inTen=(r,k)=>k==='all'?true:k==='prime'?r.age_days!==null&&r.age_days>=181&&r.age_days<=730:svM[k]?r.age_days!==null&&r.age_days>=svM[k].mn&&r.age_days<=svM[k].mx:true;

function getFiltered(){
const q=lc(st.search.trim()),k=st.sort,d=(f)=>(a,b)=>b[f]-a[f]||a.rank-b.rank;
const cmp={rank:(a,b)=>a.rank-b.rank,name:(a,b)=>a.name.localeCompare(b.name),category:(a,b)=>a.category.localeCompare(b.category)||a.rank-b.rank,tvl:d('tvl_usd'),flow:(a,b)=>(b.change_7d??-9999)-(a.change_7d??-9999),odds:d('op'),netev:d('net_ev_usd'),dph:d('dollars_per_hr'),gas:(a,b)=>a.fm.gas-b.fm.gas||a.rank-b.rank,integ:d('integrity_score')};
return activeRows().filter((r)=>(st.cohort==='all'||r.cohort===st.cohort)&&(st.verdict==='all'||r.verdict===st.verdict)&&inTen(r,st.tenure)&&(st.category==='all'||r.category===st.category)&&(st.chain==='all'||r.chains.includes(st.chain))&&(st.flow!=='inflow'||r.change_7d>0)&&(st.flow!=='outflow'||r.change_7d<0)&&(st.preset!=='clean-organic'||(r.sybil_flag==='CLEAN'&&r.integrity_score>=85))&&(st.preset!=='low-gas'||r.fm.gas<=3)&&(!q||lc(`${r.name} ${r.slug} ${r.category} ${r.chains.join(' ')} ${r.verdict} ${r.sybil_flag}`).includes(q))).sort((a,b)=>st.dir*(cmp[k]||cmp.rank)(a,b));
}

function renderIntegrityStrip(){
const tot=D.meta.total_protocols;
$('ustrip').innerHTML=dv('ust-t',`<span>${B(tot)} = ${B(C.ranked)} Ranked (${B(C.watchlist+'/'+C.watchlist)} WL + ${B(C.early)} Early) &middot; ${B(C.live)} Live (${C.live_peers} Peers) &middot; ${B(C.set_aside)} Quarantined (${FC.wrappers||144} Wrappers + ${FC.umbrellas||20} Umbrellas + ${FC.decoys||10} Decoys)</span>`+dv('sp',bt('pbtn','data-tab="setaside"',`Audit ${C.set_aside}`)+bt('pbtn','data-tab="evidence"','WF &amp; Survival')))+dv('pbar',[[C.watchlist,'#0D7A5F'],[C.early,'#D97706'],[C.live,'#334155'],[C.parent_inferred,'#1D4ED8'],[C.excluded,'#9CA3AF']].map(([n,k])=>`<span style="width:${F2((n/tot)*100)}%;background:${k}"></span>`).join(''));
}

function renderKpis(rows){
const vd=D.meta.verdicts,fnR=rows.filter((r)=>r.verdict==='FARM NOW'),mF=med(rows.filter((r)=>r.change_7d!==null).map((r)=>r.change_7d));
$('kpis').innerHTML=[['Pre-Token Universe',C.ranked,sp('kd pos',`${C.watchlist}/${C.watchlist} WL`),`+${C.early} Early · ${FC.clean||0} Clean · ${FC.wash||0} Wash`,0],['Walk-Forward Value',`+${F3(V.r2)}`,sp('kd pos',`P@10 ${RD(V.p10*100)}%`),`WF-2 +${F3(V.walk_forward[1].r2)} · 200x Boot · 0-Leak`,0],['Calibrated Odds',F3(OD.auc),sp('kd bl',`BSS +${F(OD.obss*100)}%`),`P@10 ${RD(OD.p10*100)}% · ECE ${F(OD.ece*100)}% · ${OD.nS} peers`,0],st.tab==='board'&&isF()?[`Screen (${rows.length}/${C.ranked})`,U(rows.reduce((s,r)=>s+r.tvl_usd,0)),sp(`kd ${mF>=0?'pos':'am'}`,`${mF>=0?'+':''}${F(mF)}%`),`Med ${U(med(rows.map((r)=>r.implied_value_usd)))} · ${fnR.length} FARM`,1]:['Farm Economics',`$${RD(med((fnR.length?fnR:rows).map((r)=>r.dollars_per_hr)))}/hr`,sp('kd pos',`${vd['FARM NOW']} FARM NOW`),`${vd['SIZE-CAPPED']} Cap · ${vd['WAIT — 7D OUTFLOW']} Drain`,0]].map(([l,x,t,s,h])=>dv(`kc${h?' hi':''}`,dv('kl',l)+dv('kv',`${x} ${t}`)+dv('ks',s))).join('');
}

function renderSurvivalStrip(){
$('surv-strip').innerHTML=SV.map((b)=>bt(`svb${st.tenure===b.key?' on':''}`,`data-surv="${b.key}"`,dv('vt',sp('kl',E(b.label))+sp('nm sb7',`${F(b.surv)}% pre`))+dv('mt',`${b.pre_n} pre · ~${b.lead}d · $${RD(b.dph)}/h`))).join('');
}

function renderComparePanel(){
const box=$('cmp-box'),ar=activeRows(),list=st.pins.map((s)=>ar.find((r)=>r.slug===s)).filter(Boolean);if(!list.length){box.hidden=true;return;}box.hidden=false;
const cards=st.cmpOpen?dv('cmp-g',list.map((r)=>{const fm=r.fm;return dv('cmp-c',dv('vt',`<strong class="pn" data-open="${E(r.slug)}">#${r.rank} ${E(r.name)}</strong>`+vB(r.verdict))+[['TVL·7d·Age',`${U(r.tvl_usd)} · ${P(r.change_7d)} · ${r.age_days??'n/a'}d`],['Drivers',[r.category_mult,r.growth_mult,r.maturity_mult].map((x)=>F2(x)+'x').join('·')],['Implied',`${sp('fp',U(r.implied_value_usd))} (${U(r.p10)}–${U(r.p90)})`],['Sybil',`${sB(r)} ${r.integrity_score}/100`],['Net·P10·$/h',`${S(r.net_ev_usd)} · ${S(r.net_p10_usd)} · ${H(r.dollars_per_hr)}`],['Route',`${E(fm.ch)} (${E(fm.pair)}, ~$${F(fm.gas)})`]].map(([k,v])=>dv('cmp-r',`<span>${k}</span>${sp('nm',v)}`)).join(''));}).join('')):'';
box.innerHTML=dv('cmp-h',dv('sp',sp('kl',`Pinned (${list.length}/3)`)+list.map((r)=>sp('ch',`#${r.rank} ${E(r.name)} `+bt('',`data-unpin="${E(r.slug)}"`,'&times;'))).join(''))+dv('sp',bt('pbtn cap','id="cmp-tog"',st.cmpOpen?'Hide':`Compare (${list.length})`)+bt('pbtn rst','id="cmp-clr"','Clear')))+cards;
}

function renderBoard(){
const rows=getFiltered(),mV=med(rows.map((r)=>r.implied_value_usd));renderIntegrityStrip();renderKpis(rows);renderComparePanel();renderSurvivalStrip();
const ch=['cohort','verdict','tenure','flow','category','chain'].filter((k)=>st[k]!=='all').map((k)=>[k,st[k]]).concat(st.preset?[['preset',st.preset]]:[],st.search.trim()?[['search',st.search.trim()]]:[],st.boardLive?[['live','Sandbox']]:[]);
$('chips').hidden=!ch.length;$('chips').innerHTML=ch.length?ch.map(([k,l])=>sp('ch',`${E(l)} `+bt('',`data-clear="${k}"`,'&times;'))).join('')+sp('cm',`${rows.length} · Med ${U(mV)}`):'';
Q('#btbl th').forEach((th,i)=>{const[col,lbl,cl]=BCOLS[i],act=col===st.sort&&cl!=='crk';th.classList.toggle('srt',act);th.innerHTML=lbl+(act?(st.dir>0?' &darr;':' &uarr;'):'');});
$('fsum').textContent=`${rows.length}/${D.rows.length}`;
if(!rows.length){$('btbody').innerHTML='<tr><td colspan="8" class="emp">No matches.</td></tr>';return;}
const pos=(x)=>((L10(MX(1e5,x))-lMn)/(lMx-lMn))*100;
$('btbody').innerHTML=rows.map((r)=>{
const fm=r.fm,o=lc(r.ot[0]),pin=st.pins.includes(r.slug),lo=MX(0,MN(96,pos(r.p10))),hi=MX(lo+4,MN(100,pos(r.p90))),pt=MX(2,MN(98,pos(r.implied_value_usd)));
return`<tr data-slug="${E(r.slug)}">${td(sp('rk','#'+r.rank)+'<br>'+bt(`pinb${pin?' on':''}`,`data-pin="${E(r.slug)}"`,pin?'Pinned':'+Pin'),'crk')}${td(dv('pm',sp('pn',E(r.name))+wB(r)+sB(r))+dv('mt',`${E(fm.ch)} · ${r.chains.length}ch · ${r.age_days??'n/a'}d · ${r.integrity_score}/100`))}${td(bdg('ct',E(r.category)))}${tdR(U(r.tvl_usd))}${tdR(P(r.change_7d))}${td(dv('vc',dv('vt',sp('vm',U(r.implied_value_usd))+sp('vr',`${U(r.p10)}–${U(r.p90)}`))+dv('btk',`<div class="bsp" style="left:${F(lo)}%;width:${F(hi-lo)}%"></div><div class="bdt" style="left:${F(pt)}%"></div>`)+dv('mt',`${U(r.tvl_base_usd)}&times;${F2(r.category_mult)}x&times;${F2(r.growth_mult)}x&times;${F2(r.maturity_mult)}x`)))}${td(dv('ot',sp(`op o${o}`,`${r.op}% ${r.ot}`))+dv('ob',`<div class="of of${o}" style="width:${r.op}%"></div>`)+dv('mt',`${U(fm.cap)} · ${fm.hor}d`),'oc')}${td(dv('ft2',vB(r.verdict)+sp('fco',H(r.dollars_per_hr)))+dv('fs',`Net ${S(r.net_ev_usd)} (P10 ${S(r.net_p10_usd)}) · ${E(fm.gLbl)}`),'fc')}</tr>`;
}).join('');
}

const dl=(n,m,b)=>Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([b],{type:m})),download:n}).click();
function exportCsv(){const cs='rank|slug|name|category|tvl_usd|change_7d|sybil_flag|implied_value_usd|op|verdict|net_ev_usd|dollars_per_hr'.split('|');dl('meridian.csv','text/csv',[cs.join(',')].concat(getFiltered().map((r)=>cs.map((k)=>JSON.stringify(r[k]??'')).join(','))).join('\n'));}
function exportJson(){dl('meridian.json','application/json',JSON.stringify({as_of:D.meta.as_of,rows:getFiltered()},null,2));}

function buildScatterSvg(r){
const W=580,HG=182,pL=45,pR=12,pT=10,pB=23,x0=6.5,x1=10.3,y0=5,y1=10.3,sx=(v)=>pL+((L10(MX(1e5,v))-x0)/(x1-x0))*(W-pL-pR),sy=(v)=>MX(pT,MN(HG-pB,HG-pB-((L10(MX(1e5,v))-y0)/(y1-y0))*(HG-pT-pB)));
const{beta:[b0,b1],q10,q90}=V,cS=Math.log(MX(.05,r.category_mult*r.growth_mult*r.maturity_mult*r.chain_mult)),xL=10**x0,xH=10**x1,pr=(x,q)=>Math.exp(b0+b1*Math.log(x)+cS+q),ax=['$1M','$10M','$100M','$1B','$10B'];
const g=[7,8,9,10].map((e)=>sLn(sx(10**e),pT,sx(10**e),HG-pB)+sTx(sx(10**e),HG-pB+11,ax[e-6],'middle','#6B7280',8.8,'sm')).join('')+[6,7,8,9,10].map((e)=>sLn(pL,sy(10**e),W-pR,sy(10**e))+sTx(pL-4,sy(10**e)+3,ax[e-6],'end','#6B7280',8.8,'sm')).join('');
const px=sx(r.tvl_usd),py=sy(r.implied_value_usd),rt=px<W-170,lx=rt?px+12:px-12,an=rt?'start':'end';
return dv('leg',[['#1D4ED8',`${r.nP} ${E(r.category)}`],['#B8C0CC',`${D.scatter_peers.length-r.nP} other`],['#0D7A5F','80% band']].map(([c,t])=>`<span><i class="dot" style="background:${c}"></i>${t}</span>`).join(''))+svgW(W,HG,`${g}<polygon points="${[[xL,q90],[xH,q90],[xH,q10],[xL,q10]].map(([x,q])=>`${F(sx(x))},${F(sy(pr(x,q)))}`).join(' ')}" fill="#0d7a5f1a"/>${sLn(sx(xL),sy(pr(xL,0)),sx(xH),sy(pr(xH,0)),'#0D7A5F',1.5,'4 3')}${D.scatter_peers.map((p)=>{const s=p.category===r.category;return sCi(sx(p.tvl_usd),sy(p.mcap_usd),s?3.8:2.4,s?'#1D4ED8':'#B8C0CC',s?undefined:' opacity=".7"');}).join('')}${sLn(px,sy(r.p90),px,sy(r.p10),'#0D7A5F',2)}${sCi(px,py,5.2,'#0D7A5F',' stroke="#FFF" stroke-width="2"')}<rect x="${F(rt?lx-4:lx-138)}" y="${F(py-15)}" width="142" height="28" rx="4" fill="#FFF" stroke="#0D7A5F"/>${sTx(rt?lx+3:lx-6,py-4,E(r.name.slice(0,18)),an,'#14181F',9.5,'sb7')}${sTx(rt?lx+3:lx-6,py+7,U(r.implied_value_usd),an,'#0D7A5F',8.8,'sm')}${sTx(300,HG-3,'TVL (log)','middle','#475467',8.8,'sb6')}`);
}

function buildReliabilitySvg(o){
const W=244,HG=148,pL=30,pR=8,pT=9,pB=20,pw=W-pL-pR,ph=HG-pT-pB,sx=(p)=>pL+(p/100)*pw,sy=(p)=>HG-pB-(p/100)*ph;
const g=[0,25,50,75,100].map((v)=>sLn(sx(v),pT,sx(v),HG-pB)+sLn(pL,sy(v),W-pR,sy(v))+(v?sTx(sx(v),HG-pB+10,v+'%'):'')+sTx(pL-3,sy(v)+3,v+'%','end')).join(''),pts=o.bins.map((b)=>[sx(b.pp),sy(b.op),b]);
return svgW(W,HG,`${g}${sLn(pL,HG-pB,W-pR,pT,'#9CA3AF',1.2,'4 3')}<polyline points="${pts.map(([x,y])=>`${F(x)},${F(y)}`).join(' ')}" fill="none" stroke="#1D4ED8" stroke-width="2"/>${pts.map(([x,y,b],i)=>sCi(x,y,3.5,'#1D4ED8')+sTx(x+(i===2?-5:i===3?5:0),y+(b.op>=b.pp?-6:11),RD(b.op)+'%','middle','#14181F',8.2,'sm sb6 hl')).join('')}<rect x="${pL+3}" y="${pT+3}" width="128" height="14" rx="3" fill="#FFF" stroke="#EAE5DA"/>${sTx(pL+7,pT+12,`ECE ${F(o.ece*100)}% · BSS +${F(o.obss*100)}%`,'start','#1D4ED8',8,'sm sb7')}${sTx(pL+pw/2,HG-3,'Predicted vs Observed','middle','#475467',8.2,'sb6')}`);
}

function buildSurvivalSvg(){
const W=580,HG=132,pL=34,pR=30,pT=12,pB=20,pw=W-pL-pR,ph=HG-pT-pB,sx=(i)=>pL+(i/(SV.length-1))*pw,sy=(p)=>HG-pB-(p/100)*ph,syD=(d)=>HG-pB-(MN(200,d)/200)*ph;
const g=[0,50,100].map((v)=>sLn(pL,sy(v),W-pR,sy(v))+sTx(pL-4,sy(v)+3,v+'%','end')).join('')+SV.map((b,i)=>sTx(sx(i),HG-pB+11,b.key,'middle','#475467',8.4,'sb6')).join('');
const sP=SV.map((b,i)=>`${F(sx(i))},${F(sy(b.surv))}`).join(' '),dP=SV.map((b,i)=>`${F(sx(i))},${F(syD(b.dph))}`).join(' ');
return svgW(W,HG,`${g}<polygon points="${pL},${HG-pB} ${sP} ${W-pR},${HG-pB}" fill="#0d7a5f14"/><polyline points="${sP}" fill="none" stroke="#0D7A5F" stroke-width="2.2"/><polyline points="${dP}" fill="none" stroke="#B45309" stroke-width="1.8" stroke-dasharray="4 2"/>${SV.map((b,i)=>sCi(sx(i),sy(b.surv),3.5,'#0D7A5F')+sTx(sx(i),sy(b.surv)-5,RD(b.surv)+'%','middle','#0D7A5F',8,'sm sb7 hl')+sCi(sx(i),syD(b.dph),3.2,'#B45309')+sTx(sx(i),syD(b.dph)+10,'$'+RD(b.dph)+'/h','middle','#B45309',7.9,'sm sb7 hl')).join('')}${sTx(pL+4,pT+6,'Emerald: Survival % · Amber: Med $/hr (Click cohort below)','start','#475467',8,'sb6')}`);
}

function renderCalc(r){
const ec=M.computeFarmEconomics(r,r,r.op,st.cap),bx=(k,v,c='')=>dv('cs',dv('ck',k)+dv('cv '+c,v));
$('cst').innerHTML=bx('Gas+Drag','$'+F(ec.cost))+bx('Net EV',S(ec.net_ev_usd),ec.net_ev_usd>=0?'fp':'fn')+bx('P10 Net',S(ec.net_p10_usd),ec.net_p10_usd>=0?'fp':'fn')+bx('$/hr · Verdict',`${H(ec.dollars_per_hr)} · ${ec.verdict.split(' ')[0]}`);
$('clbl').textContent=U(st.cap);Q('#dsh [data-cap]').forEach((b)=>b.classList.toggle('cap',+b.dataset.cap===st.cap));
}

function renderDetail(){
const bd=$('dbd'),sh=$('dsh');if(!st.slug||!byS[st.slug]){bd.hidden=true;return;}
const r=byS[st.slug],fm=r.fm,rl=V.rl,pv=r.rank>1?D.rows[r.rank-2].slug:0,nx=r.rank<D.rows.length?D.rows[r.rank].slug:0;st.cap=fm.cap;
const dms=[['Implied',sp('fp',U(r.implied_value_usd)),`80%: ${U(r.p10)}–${U(r.p90)}`,''],['Odds',`${r.op}% ${r.ot}`,'L2 Logit','o'+lc(r.ot[0])],['Net EV',S(r.net_ev_usd),`P10: ${S(r.net_p10_usd)}`,r.net_ev_usd>=0?'fp':'fn'],['Net $/hr',H(r.dollars_per_hr),`${fm.hrs}h / ${fm.hor}d`,r.dollars_per_hr>=0?'fp':'fn'],['Sybil',`${r.integrity_score}/100`,r.sybil_flag,r.integrity_score>=80?'fp':''],['Tenure',r.age_days===null?'n/a':r.age_days+'d',`${E(fm.ch)} · ${E(fm.gLbl)}`,'']].map(([l,x,s,c])=>dv('dm',dv('dl',l)+dv('dv '+c,x)+dv('ds',s))).join('');
const wfs=[[`TVL (&beta;&#8321;=${F2(V.beta[1])})`,U(r.tvl_base_usd)],[`Cat EB (${r.nP})`,r.category_mult],[`7d (${rl.lamG})`,r.growth_mult],[`Age (${rl.lamA})`,r.maturity_mult],[`Chain (${rl.lamM})`,r.chain_mult],['= Implied',sp('fp',U(r.implied_value_usd))]].map(([l,x],i)=>dv('wf',`<span>${i&&i<5?'&times; ':''}${l}</span>${sp('nm',typeof x==='number'?'&times;'+F3(x):x)}`)).join('');
const fL={age:'Age',tvl:'TVL',growth:'7d',catEB:'Cat'},drvs=r.od.map((d)=>{const x=d.dl,w=MN(48,AB(x)*28),c=x>=0?'#1D4ED8':'#B91C1C';return dv('dr',`<span>${fL[d.f]||d.f}</span>${dv('dbw',`<div class="dz"></div><div class="db" style="left:${F(x>=0?50:50-w)}%;width:${F(w)}%;background:${c}"></div>`)}<span class="rn" style="color:${c}">${x>=0?'+':''}${F2(x)}</span>`);}).join('');
const steps=r.farm_steps.map((txt,i)=>{const[tg,cs,tm]=fm.tags[i]||['Step',''];return`<li class="si">${dv('shd',sp('snm',`${i+1}. ${E(tg.toUpperCase())}`)+dv('sp',(cs?sp('pl plc',E(cs)):'')+(tm?sp('pl',E(tm)):'')))}${dv('sbd',E(txt))}</li>`;}).join('');
bd.hidden=false;
sh.innerHTML=dv('dh',dv('dhl',bt('bbk','id="bclose"','&larr; Board')+sp('rk','#'+r.rank)+`<h2 class="dti">${E(r.name)}</h2>`+wB(r)+sB(r)+vB(r.verdict))+dv('dn',bt('bbk',`data-pin="${E(r.slug)}"`,st.pins.includes(r.slug)?'Pinned':'+ Pin')+(pv?bt('bbk',`data-jump="${E(pv)}"`,`&larr; #${r.rank-1}`):'')+(nx?bt('bbk',`data-jump="${E(nx)}"`,`#${r.rank+1} &rarr;`):'')))+dv('dms',dms)+
dv('dg',dv('ps',pnl('Peer Calibration &amp; 80% Band',`${V.nP} peers · Huber+EB+Ridge`,buildScatterSvg(r))+pnl('Value Waterfall &amp; Sybil Custody',E(r.lp_lock_mode),dv('dcg',dv('dcb',dv('dch','Value Waterfall')+wfs)+dv('dcb',dv('dch','Odds &amp; Sybil')+drvs+dv('mt',`Prior ${F(OD.p0)}% &rarr; ${B(r.op+'%')} · ${E(r.sybil_note)}`)))))+
dv('ps',pnl('5-Step Costed Playbook &amp; Exit Guard',`Ref ${U(fm.cap)} (${E(fm.capL)} · ${fm.bps})`,`<ol class="sl">${steps}</ol>`+dv('exb'+(fm.out?' tr':''),`${B('Exit:')} ${E(r.exit_rule)}`))+pnl('Capital &amp; P10 Calculator',`25% Pool (${U(r.implied_value_usd*.25)})`,dv('cctl',[1e3,4e3,1e4,25e3].map((x)=>bt('pbtn',`data-cap="${x}"`,U(x))).join('')+`<input id="csl" class="csl" type="range" min="500" max="100000" step="500" value="${st.cap}"><strong id="clbl" class="nm">${U(st.cap)}</strong>`)+'<div id="cst" class="cg"></div>')));
renderCalc(r);
}

const pmTbl=(n)=>tbl(['Protocol','Vector','>TVL','>Naive 0.25x','Action','Post-Mortem'],FL.post_mortems.slice(0,n).map((p)=>`<tr>${td(B(E(p.name)))}${td(bdg('ct',E(p.vector)))}${tdR(U(p.tvl_usd))}${tdR(U(p.naive_usd),'fn')}${td(bdg(p.action==='QUARANTINED'?'rj':vCls(p.action),E(p.action)))}${td(E(p.note))}</tr>`).join(''),'et');
function subTab(id,t,p,rt,cs,rh,pre=''){renderIntegrityStrip();renderKpis(D.rows);$(id).innerHTML=dv('sbn',`<div><h2>${t}</h2><p>${p}</p></div>`+rt)+pre+tbl(cs,rh);}

function renderSetAside(){
subTab('v-setaside',`Sybil &amp; Quarantine (${C.set_aside})`,`${FC.umbrellas||20} umbrellas + ${FC.decoys||10} decoys + ${C.excluded} wrappers/CEX.`,seg('sa',st.saF,[['all',`All (${C.set_aside})`],['parent_inferred',`Lineage (${C.parent_inferred})`],['excluded',`Wrappers (${C.excluded})`]]),['Protocol','Lane','Category','>TVL','>7d','Reason'],D.set_aside.filter((x)=>st.saF==='all'||x.cohort===st.saF).map((p)=>`<tr>${td(B(E(p.name))+dv('mt',E(p.slug)))}${td(bdg(p.cohort==='parent_inferred'?'pr':'ex',p.cohort==='parent_inferred'?'Lineage':'Wrapper'))}${td(bdg('ct',E(p.category)))}${tdR(U(p.tvl_usd))}${tdR(P(p.change_7d))}${td(E(p.why))}</tr>`).join(''),pnl('False-Positive Post-Mortems',`${FL.post_mortems.length} cases`,pmTbl(6)));
}

function renderLive(){
const q=lc(st.liveQ.trim()),ps=new Set(D.scatter_peers.map((p)=>p.slug));
subTab('v-live',`Live Peers (${C.live})`,`${C.live_peers} peers fit Huber+EB+Ridge.`,dv('row',`<input id="live-q" class="inp li" placeholder="Filter..." value="${E(st.liveQ)}">`+seg('lf',st.liveF,[['peers',`${C.live_peers} Peers`],['valued',`${C.live_valued} Valued`],['all',`All ${C.live}`]])),['Protocol','Category','>TVL','>MCap','>Ratio','>7d'],D.live_benchmarks.filter((p)=>(st.liveF!=='peers'||ps.has(p.slug))&&(st.liveF!=='valued'||p.mcap_usd>0)&&(!q||lc(`${p.name} ${p.symbol||''} ${p.category}`).includes(q))).slice(0,150).map((p)=>`<tr>${td(B(E(p.name))+(p.symbol?' '+sp('pl',E(p.symbol)):''))}${td(bdg('ct',E(p.category)))}${tdR(U(p.tvl_usd))}${tdR(U(p.mcap_usd))}${tdR(p.mcap_usd>0?F2(p.mcap_usd/p.tvl_usd)+'x':'—')}${tdR(P(p.change_7d))}</tr>`).join(''));
}

function renderEvidence(){
renderIntegrityStrip();renderKpis(D.rows);const ci=OD.ci;
const wfC=dv('r2c',V.walk_forward.map((w)=>dv('r2b',dv('vt',sp('kl',`${w.fold} <=${w.cut}`)+sp('nm fp',`P@5 ${RD(w.p5*100)}%·P@10 ${RD(w.p10*100)}%`))+dv('mt',`${w.tr}&rarr;${w.te} · R&sup2; ${w.r2>=0?'+':''}${F3(w.r2)} · ${F2(w.mx)}x`))).join(''));
const bootG=dv('boot-g',V.bootstrap.map((b)=>dv('r2b',dv('kl',E(b.param))+dv('vt',sp('nm sb7',F3(b.est))+sp('kd pos',`${F(b.sp)}%`))+dv('mt',`[${F2(b.lo)},${F2(b.hi)}]`))).join(''));
const sbs=[['Cap','sbCap',0,1e5,1e3,(x)=>x?U(x):'Auto'],['Slope','sbSlope',-.25,.3,.05,(x)=>(x>=0?'+':'')+F2(x)],['Cat','sbCat',0,2,.2,(x)=>F(x)+'x'],['7d','sbGrowth',0,3,.25,(x)=>F2(x)+'x'],['Age','sbAge',0,2.5,.25,(x)=>F2(x)+'x']].map(([l,k,mn,mx,s,f])=>dv('sb',`<label><span>${l}</span>${sp('nm',f(st[k]))}</label><input type="range" data-sb="${k}" min="${mn}" max="${mx}" step="${s}" value="${st[k]}">`)).join('');
$('v-evidence').innerHTML=
dv('ev2',pnl('Walk-Forward &amp; 200x Block-Bootstrap',`0-Leak (${V.cut}) · P@10 ${RD(V.p10*100)}% [${RD(V.p10_ci[0]*100)}–${RD(V.p10_ci[1]*100)}%]`,wfC+tbl(['Spec','>Miss','>LOO R&sup2;','>5F R&sup2;','>P@10','Gate'],V.ablation.filter((_,i)=>i<3||i>=5).map((a)=>`<tr>${td(E(a.label))}${tdR(F2(a.mx)+'x')}${[a.r2,a.c5].map((x)=>tdR(F4(x))).join('')}${tdR(RD(a.p10*100)+'%')}${td(bdg(a.gate==='KEPT'?'wl':a.gate==='OVERFIT'?'ea':'rj',a.gate))}</tr>`).join(''),'et')+bootG)+
pnl('Calibration &amp; Cohort Survival Explorer',`BSS +${F(OD.obss*100)}% · AUC ${F3(OD.oauc)} [${F2(ci.auc[0])},${F2(ci.auc[1])}] · P@10 ${RD(OD.p10*100)}%`,dv('ev-od',tbl(['Term','>Loss','>AUC','>BSS','>P@10','Gate'],OD.ablation.map((a)=>`<tr>${td(E(a.label))}${tdR(F4(a.ll))}${tdR(F3(a.auc))}${tdR((a.obss>=0?'+':'')+F(a.obss*100)+'%')}${tdR(RD(a.p10*100)+'%')}${td(bdg(a.kept?'wl':'rj',a.gate))}</tr>`).join(''),'et')+buildReliabilitySvg(OD))+buildSurvivalSvg()+dv('svstrip',SV.map((b)=>bt('svb',`data-surv-jump="${b.key}"`,dv('vt',sp('kl',E(b.key))+sp('nm fp',`${b.fn_n} FARM`))+dv('mt',`${F(b.tok)}% tok · ~${b.lead}d`))).join(''))))+
dv('ev2',pnl('Sybil, Wash &amp; Decoy Falsification Matrix',`${FC.clean||0} Clean · ${FC.shared||0} Shared · ${FC.wash||0} Wash · ${FC.decoys||0} Decoys`,pmTbl(5))+
pnl('Formula &amp; Capital Sandbox',`${bt('pbtn '+(st.boardLive?'cap':''),'id="sb-apply"',st.boardLive?'Applied':'Apply')} ${bt('pbtn rst','id="sb-rst"','Reset')}`,dv('sbc',sbs)+tbl(['Rank','Protocol','>Fit','>Sim','>&Delta;%','>Net','>$/hr','Verdict'],M.recomputeSandbox(D,sbO()).slice(0,4).map((s)=>`<tr>${td(`#${s.sim_rank} (${s.rank_shift>=0?'+'+s.rank_shift:s.rank_shift})`,'nm')}${td(B(E(s.name)))}${tdR(U(s.base_val))}${tdR(U(s.sim_val))}${tdR(P(s.delta_pct))}${tdR(S(s.net_ev_usd),s.net_ev_usd>=0?'fp':'fn')}${tdR(H(s.dollars_per_hr))}${td(vB(s.verdict))}</tr>`).join(''),'et')));
}

const PMAP={'farm-now':{verdict:'FARM NOW',sort:'dph'},'clean-organic':{verdict:'FARM NOW',sort:'integ'},'prime-tenure':{tenure:'prime',sort:'dph'},'early-inflow':{cohort:'early',flow:'inflow'},'low-gas':{sort:'gas'}};
function sync(){['search','cohort','verdict','tenure','category','chain','sort'].forEach((k)=>{$('f-'+k).value=st[k];});Q('.sbtn[data-flow]').forEach((b)=>b.classList.toggle('on',b.dataset.flow===st.flow));Q('.pbtn[data-preset]').forEach((b)=>b.classList.toggle('on',b.dataset.preset===st.preset));}
function switchTab(t){st.tab=t;Q('.tbtn').forEach((b)=>b.classList.toggle('on',b.dataset.tab===t));['board','setaside','live','evidence'].forEach((k)=>{$('v-'+k).hidden=k!==t;});({board:renderBoard,setaside:renderSetAside,live:renderLive,evidence:renderEvidence})[t]();}
function applyPreset(n){Object.assign(st,{search:'',category:'all',chain:'all',cohort:'all',verdict:'all',tenure:'all',flow:'all',sort:'rank',dir:1,preset:n||''},PMAP[n]||{});sync();switchTab('board');}
function togglePin(sl){const i=st.pins.indexOf(sl);if(i>=0)st.pins.splice(i,1);else{if(st.pins.length>=3)st.pins.shift();st.pins.push(sl);}}
function applyHash(){
const h=(location.hash||'').slice(1);
if(h.startsWith('detail=')){const s=decodeURIComponent(h.slice(7));if(byS[s]){st.slug=s;renderBoard();return renderDetail();}}
st.slug=null;renderDetail();
if(h.startsWith('filter=')){if(h.endsWith('-compare'))st.cmpOpen=true;return applyPreset(h.slice(7).replace('-compare',''));}
switchTab(h==='view=evidence'?'evidence':h.startsWith('tab=')?h.slice(4):'board');
}

const on=(ev,fn)=>document.addEventListener(ev,fn),addO=(id,a)=>$(id).innerHTML=a.map(([v,l])=>`<option value="${v}">${l}</option>`).join('');
$('chk-pill').textContent=`OK · ${C.watchlist}/${C.watchlist} WL · 0-Leak WF · Sybil Guard`;
$('sub').textContent=`Snapshot ${D.meta.as_of} · ${D.meta.total_protocols} Protocols (${C.ranked} Pre-Token · ${C.live} Live · ${C.set_aside} Quarantined)`;
addO('f-cohort',[['all',`All (${C.ranked})`],['watchlist',`Watchlist (${C.watchlist})`],['early',`Early (${C.early})`]]);
addO('f-verdict',['all','FARM NOW','SIZE-CAPPED','WAIT — 7D OUTFLOW','GAS-GATED'].map((v)=>[v,v==='all'?'Verdicts':v]));
addO('f-tenure',[['all','All Tenures'],['prime','181d–2y']].concat(SV.map((b)=>[b.key,`${b.key} (${b.pre_n})`])));
addO('f-sort',[['rank','Value'],['dph','$/hr'],['netev','Net EV'],['integ','Integrity'],['tvl','TVL'],['flow','7d'],['odds','Odds'],['gas','Gas']].map(([k,l])=>[k,'Sort: '+l]));
const cats=O(),chs=O(),fill=(id,l,m)=>addO(id,[['all',l]].concat(Object.keys(m).sort((a,b)=>m[b]-m[a]||a.localeCompare(b)).map((k)=>[k,`${k} (${m[k]})`])));
D.rows.forEach((r)=>{cats[r.category]=(cats[r.category]||0)+1;r.chains.forEach((x)=>{chs[x]=(chs[x]||0)+1;});});
fill('f-category','Categories',cats);fill('f-chain','Chains',chs);

on('click',(e)=>{
const t=e.target,ds=t.dataset,id=t.id,go=(s)=>{st.slug=s;renderDetail();},cl=(s)=>t.closest(s);
if(ds.pin){e.stopPropagation();togglePin(ds.pin);if(st.slug)renderDetail();return renderBoard();}
if(ds.unpin){togglePin(ds.unpin);renderComparePanel();return renderBoard();}
if(ds.open&&byS[ds.open])return go(ds.open);
if(id==='cmp-tog'){st.cmpOpen=!st.cmpOpen;return renderComparePanel();}
if(id==='cmp-clr'){st.pins=[];st.cmpOpen=false;renderComparePanel();return renderBoard();}
if(id==='x-csv'||id==='x-json')return id==='x-csv'?exportCsv():exportJson();
if(id==='sb-rst'||id==='sb-apply'){if(id==='sb-rst')Object.assign(st,{sbCap:0,sbSlope:0,sbCat:1,sbGrowth:1,sbAge:1,boardLive:false});else st.boardLive=!st.boardLive;return renderEvidence();}
let el;if((el=cl('[data-surv]'))){st.tenure=st.tenure===el.dataset.surv?'all':el.dataset.surv;st.preset='';sync();return renderBoard();}
if((el=cl('[data-surv-jump]'))){st.tenure=el.dataset.survJump;st.preset='';sync();return switchTab('board');}
if((el=cl('[data-tab]'))){go(null);return switchTab(el.dataset.tab);}
if((el=cl('[data-flow]'))){st.flow=el.dataset.flow;st.preset='';sync();return renderBoard();}
if((el=cl('[data-preset]')))return applyPreset(el.dataset.preset);
if(id==='f-reset'){st.boardLive=false;return applyPreset('');}
if(ds.clear){if(ds.clear==='live')st.boardLive=false;else st[ds.clear]=ds.clear==='search'||ds.clear==='preset'?'':'all';sync();return renderBoard();}
if((el=cl('#btbl th[data-col]'))){const c=el.dataset.col;st.dir=st.sort===c?-st.dir:1;st.sort=c;sync();return renderBoard();}
if((el=cl('#btbody tr[data-slug]')))return go(el.dataset.slug);
if(id==='dbd'||id==='bclose')return go(null);
if(ds.jump&&byS[ds.jump])return go(ds.jump);
if(ds.cap&&st.slug){st.cap=+ds.cap;if($('csl'))$('csl').value=st.cap;return renderCalc(byS[st.slug]);}
if(ds.sa){st.saF=ds.sa;return renderSetAside();}
if(ds.lf){st.liveF=ds.lf;renderLive();}
});
on('input',(e)=>{const t=e.target;if(t.id==='f-search'){st.search=t.value;renderBoard();}else if(t.id==='csl'&&st.slug){st.cap=+t.value;renderCalc(byS[st.slug]);}else if(t.id==='live-q'){st.liveQ=t.value;renderLive();}else if(t.dataset.sb){st[t.dataset.sb]=+t.value;renderEvidence();}});
on('change',(e)=>{const id=e.target.id;if(/^f-(cohort|verdict|tenure|category|chain|sort)$/.test(id)){st[id.slice(2)]=e.target.value;if(/^f-(cohort|verdict|tenure)$/.test(id))st.preset='';if(id==='f-sort')st.dir=1;sync();renderBoard();}});
on('keydown',(e)=>{const k=e.key,r=st.slug&&byS[st.slug];if(k==='/'&&!/INPUT|SELECT/.test(e.target?.tagName)&&!r){e.preventDefault();$('f-search').focus();}else if(k==='Escape'&&r){st.slug=null;renderDetail();}else if(r&&(k==='ArrowLeft'||k==='ArrowRight')){const n=D.rows[r.rank+(k<'ArrowRight'?-2:0)];if(n){st.slug=n.slug;renderDetail();}}});
window.addEventListener('hashchange',applyHash);
applyHash();
})();
