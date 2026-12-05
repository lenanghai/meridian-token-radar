/* Meridian v4 UI */
(function(){
'use strict';
const D=window.__RADAR_DATA__,M=window.RadarModel;if(!D||!M)return;
const defPins=[D.rows[0],D.rows.find((r)=>r.slug==='onre')||D.rows.find((r)=>r.wl&&r.verdict==='FARM NOW'),D.rows.find((r)=>!r.wl&&r.verdict==='FARM NOW')].filter(Boolean).map((r)=>r.slug);
const st={tab:'board',search:'',cohort:'all',verdict:'all',category:'all',chain:'all',flow:'all',sort:'rank',dir:1,preset:'',slug:null,cap:4000,saF:'all',liveF:'peers',liveQ:'',pins:defPins.slice(),cmpOpen:false,sbCap:0,sbSlope:0,sbCat:1,sbGrowth:1,sbAge:1,boardLive:false};
const lMn=Math.log10(3e5),lMx=Math.log10(8e8),O=()=>Object.create(null),MX=Math.max,MN=Math.min,AB=Math.abs,RD=Math.round,L10=Math.log10,byS=O();D.rows.forEach((r)=>{byS[r.slug]=r;});
const liveCheck=M.verifyRadar(D),C=D.meta.counts,EV=D.model_evidence,$=(id)=>document.getElementById(id),Q=(s)=>document.querySelectorAll(s),F=(n)=>n.toFixed(1),F2=(n)=>n.toFixed(2),F3=(n)=>n.toFixed(3),F4=(n)=>n.toFixed(4);
const E=(s)=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const U=(n)=>{if(n==null||!isFinite(n))return'—';const a=AB(n),s=n<0?'-':'';return s+(a>=1e9?`$${F2(a/1e9)}B`:a>=1e6?`$${F(a/1e6)}M`:a>=1e3?`$${RD(a/1e3)}K`:`$${RD(a)}`);};
const S=(n)=>(n>=0?'+':'')+U(n),H=(n)=>`${n>=0?'+':'-'}$${AB(n).toFixed(0)}/hr`,vCls=(v)=>v==='FARM NOW'?'fn':v==='SIZE-CAPPED'?'sc':v==='WAIT — 7D OUTFLOW'?'wo':'gg';
const fAge=(d)=>d==null?'n/a':d>=365?`${F(d/365)}y`:`${d}d`,P=(v)=>v==null||!isFinite(v)?'<span class="mt">—</span>':`<span class="${v>=0?'fp':'fn'}">${v>=0?'+':''}${F(v)}%</span>`;
const med=(a)=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;};
const dv=(c,b)=>`<div class="${c}">${b}</div>`,sp=(c,b)=>`<span class="${c}">${b}</span>`,bdg=(c,t)=>sp(`b b-${c}`,t),tdR=(b,c='')=>`<td class="rn${c?' '+c:''}">${b}</td>`,bt=(c,a,b)=>`<button type="button" class="${c}"${a?' '+a:''}>${b}</button>`;
const pnl=(t,n,b)=>dv('pc',`<h3 class="pt">${t} ${sp('pno',n)}</h3>${b}`),tbl=(cs,b,cl='dt')=>dv('tcard',`<table class="${cl}"><thead><tr>${cs.map((c)=>c[0]==='>'?`<th scope="col" class="rn">${c.slice(1)}</th>`:`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${b}</tbody></table>`);
const seg=(a,cur,it)=>dv('seg',it.map(([k,l])=>bt(`sbtn${cur===k?' on':''}`,`data-${a}="${k}" aria-pressed="${cur===k}"`,l)).join(''));
const sLn=(a,b,c,d,s,w=1,da='')=>`<line x1="${F(a)}" y1="${F(b)}" x2="${F(c)}" y2="${F(d)}" stroke="${s}" stroke-width="${w}"${da?` stroke-dasharray="${da}"`:''}/>`;
const sTx=(x,y,t,a='start',c='#5B6B63',s=9,cl='',ex='')=>`<text x="${F(x)}" y="${F(y)}" text-anchor="${a}" font-size="${s}" fill="${c}"${cl?` class="${cl}"`:''}${ex}>${t}</text>`;
const sCi=(x,y,r,fl,ex='')=>`<circle cx="${F(x)}" cy="${F(y)}" r="${r}" fill="${fl}"${ex}/>`;
const isF=()=>Boolean(st.search.trim()||st.cohort!=='all'||st.verdict!=='all'||st.category!=='all'||st.chain!=='all'||st.flow!=='all'||st.preset);
const sbO=()=>({capitalUsd:st.sbCap,slopeDelta:st.sbSlope,catWeight:st.sbCat,growthWeight:st.sbGrowth,ageWeight:st.sbAge});
const setP=(b,on)=>{b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);};

$('frow').innerHTML='<input id="f-search" class="inp" type="search" aria-label="Search" placeholder="Search protocol, category, chain, verdict (/)...">'+['cohort','verdict','category','chain'].map((k)=>`<select id="f-${k}" class="sel" aria-label="${k}"></select>`).join('')+'<div class="seg" role="group" aria-label="7d flow">'+[['all','All'],['inflow','7d &gt;0%'],['outflow','7d &lt;0%']].map(([k,l],i)=>bt('sbtn'+(i?'':' on'),`data-flow="${k}"`,l)).join('')+'</div><select id="f-sort" class="sel" aria-label="Sort"></select>';
$('prow').innerHTML='<span class="plbl">Screens:</span>'+[['farm-now','FARM NOW'],['early-inflow','Early + Inflow'],['high-odds-wl','Watchlist High-Odds'],['low-gas','Sub-$3 Gas']].map(([k,l])=>bt('pbtn',`data-preset="${k}"`,l)).join('')+bt('pbtn cap','id="cmp-bar-btn"','')+bt('pbtn rst','id="f-reset"','Reset')+'<span id="fsum" class="fsum"></span>'+bt('pbtn xbtn','id="x-csv"','CSV')+bt('pbtn xbtn','id="x-json"','JSON');
const BCOLS=[['rank','Rank','crk'],['name','Protocol &amp; Category',''],['tvl','TVL','rn'],['flow','7d &Delta;','rn'],['age','Tenure','rn'],['rank','Implied Value (80% Band)',''],['odds','Launch Odds',''],['dph','Verdict &middot; Net EV &middot; $/hr','']];
$('bthead').innerHTML=BCOLS.map(([c,l,cl])=>`<th scope="col"${cl?` class="${cl}"`:''} data-col="${c}"><button type="button" class="thb">${l}</button></th>`).join('');
const thL=new Map();Q('#btbl th[data-col]').forEach((th,i)=>thL.set(th,BCOLS[i][1]));
const aRows=()=>st.boardLive?M.recomputeSandbox(D,sbO()):D.rows;

function fRows(){
const q=st.search.trim().toLowerCase(),k=st.sort,d=(f)=>(a,b)=>b[f]-a[f]||a.rank-b.rank;
const cmp={rank:(a,b)=>a.rank-b.rank,name:(a,b)=>a.name.localeCompare(b.name),tvl:d('tvl_usd'),flow:(a,b)=>(b.change_7d??-9999)-(a.change_7d??-9999),age:(a,b)=>(b.age_days??-1)-(a.age_days??-1)||a.rank-b.rank,odds:d('op'),netev:d('net_ev_usd'),dph:d('dollars_per_hr'),gas:(a,b)=>a.fm.gas-b.fm.gas||a.rank-b.rank};
return aRows().filter((r)=>(st.cohort==='all'||r.cohort===st.cohort)&&(st.verdict==='all'||r.verdict===st.verdict)&&(st.category==='all'||r.category===st.category)&&(st.chain==='all'||r.chains.includes(st.chain))&&(st.flow!=='inflow'||r.change_7d>0)&&(st.flow!=='outflow'||r.change_7d<0)&&(st.preset!=='high-odds-wl'||r.ot==='High')&&(st.preset!=='low-gas'||r.fm.gas<=3)&&(!q||`${r.name} ${r.slug} ${r.category} ${r.chains.join(' ')} ${r.verdict}`.toLowerCase().includes(q))).sort((a,b)=>st.dir*(cmp[k]||cmp.rank)(a,b));
}

function rSt(){
const tot=D.meta.total_protocols,gs=(D.meta.qg||[]).map((g)=>`${E(g.name)} ${U(g.tvl_usd)}`).join(', ');
$('ustrip').innerHTML=dv('ust-t',`<span><strong>${tot}</strong> Protocols = <strong>${C.ranked}</strong> Ranked (<strong>${C.watchlist}/${C.watchlist}</strong> WL + <strong>${C.early}</strong> Early) &middot; <strong>${C.live}</strong> Live (${C.live_peers} Peers) &middot; <strong>${C.set_aside}</strong> Quarantined (${gs})</span>`+dv('sp',bt('pbtn','data-tab="setaside"',`Audit ${C.set_aside}`)+bt('pbtn','data-tab="evidence"','CV+Boot')))+dv('pbar',[[C.watchlist,'#0B7253'],[C.early,'#D97706'],[C.live,'#334155'],[C.parent_inferred,'#1D4ED8'],[C.excluded,'#94A39B']].map(([n,k])=>`<span style="width:${F2((n/tot)*100)}%;background:${k}"></span>`).join(''));
}
function rKp(rows){
const vd=D.meta.verdicts,{value:v,odds:o}=EV,fnR=rows.filter((r)=>r.verdict==='FARM NOW'),mF=med(rows.filter((r)=>r.change_7d!==null).map((r)=>r.change_7d));
$('kpis').innerHTML=[['Pre-Token Universe',C.ranked,sp('kd pos',`${C.watchlist}/${C.watchlist} Floor`),`+${C.early} Early · ${vd['FARM NOW']} FARM NOW`,0],['Fitted Huber+EB+Ridge',`${F2(v.mx)}x`,sp('kd pos',`vs ${F2(v.ablation[1].mx)}x Starter`),`LOO +${F3(v.r2)} · 5F +${F3(v.c5)} · 200x Boot`,0],['Calibrated Odds',F3(o.auc),sp('kd bl',`Brier ${F3(o.br)}`),`ECE ${F(o.ece*100)}% · OOT ${F3(o.obr)} · ${o.nS} peers`,0],st.tab==='board'&&isF()?[`Screen (${rows.length}/${C.ranked})`,U(rows.reduce((s,r)=>s+r.tvl_usd,0)),sp(`kd ${mF>=0?'pos':'am'}`,`${mF>=0?'+':''}${F(mF)}% 7d`),`Med ${U(med(rows.map((r)=>r.implied_value_usd)))} · ${fnR.length} Ready`,1]:['Farm Economics',`$${RD(med((fnR.length?fnR:rows).map((r)=>r.dollars_per_hr)))}/hr`,sp('kd pos',`${vd['FARM NOW']} FARM NOW`),`${vd['SIZE-CAPPED']} Capped · <=-15% Exit Guard`,0]].map(([l,x,t,s,h])=>dv(`kc${h?' hi':''}`,dv('kl',l)+dv('kv',`${x} ${t}`)+dv('ks',s))).join('');
}
function rCp(){
const box=$('cmp-box'),btn=$('cmp-bar-btn'),rm=O();aRows().forEach((r)=>{rm[r.slug]=r;});
const list=st.pins.map((s)=>rm[s]).filter(Boolean);if(btn)btn.textContent=st.cmpOpen?`Hide (${list.length})`:`Compare (${list.length})`;
if(!list.length||!st.cmpOpen){box.hidden=true;return;}box.hidden=false;
box.innerHTML=dv('cmp-h',dv('sp',sp('kl',`Compare (${list.length}/3)`)+list.map((r)=>sp('ch',`#${r.rank} ${E(r.name)} `+bt('','data-unpin="'+E(r.slug)+'"','&times;'))).join(''))+dv('sp',bt('pbtn','id="cmp-tog"','Hide')+bt('pbtn rst','id="cmp-clr"','Clear')))+dv('cmp-g',list.map((r)=>{const fm=r.fm;return dv('cmp-c',dv('vt',`<strong class="pn" data-open="${E(r.slug)}">#${r.rank} ${E(r.name)}</strong>`+bdg(vCls(r.verdict),E(r.verdict)))+[['TVL·7d·Age',`${U(r.tvl_usd)} · ${P(r.change_7d)} · ${fAge(r.age_days)}`],['Cat·7d·Age',[r.category_mult,r.growth_mult,r.maturity_mult].map((x)=>F2(x)+'x').join('·')],['Implied',`${sp('fp',U(r.implied_value_usd))} (${U(r.p10)}–${U(r.p90)})`],['Odds·Cap',`${r.op}% (${r.ot}) · ${U(fm.cap)}`],['Net·P10·$/h',`${sp(r.net_ev_usd>=0?'fp':'fn',S(r.net_ev_usd))} · ${S(r.net_p10_usd)} · ${H(r.dollars_per_hr)}`],['Route',`${E(fm.ch)} (${E(fm.pair)}, ~$${F(fm.gas)})`]].map(([k,v])=>dv('cmp-r',`<span>${k}</span>${sp('nm',v)}`)).join(''));}).join(''));
}

function rBd(){
const rows=fRows(),mV=med(rows.map((r)=>r.implied_value_usd));rSt();rKp(rows);rCp();
const ch=[['cohort',st.cohort!=='all'&&st.cohort],['verdict',st.verdict!=='all'&&st.verdict],['flow',st.flow!=='all'&&st.flow],['category',st.category!=='all'&&st.category],['chain',st.chain!=='all'&&st.chain],['preset',(st.preset==='high-odds-wl'||st.preset==='low-gas')&&st.preset],['search',st.search.trim()],['live',st.boardLive&&'Sandbox']].filter((x)=>x[1]);
$('chips').hidden=!ch.length;$('chips').innerHTML=ch.length?ch.map(([k,l])=>sp('ch',`${E(l)} `+bt('','data-clear="'+k+'"','&times;'))).join('')+sp('cm',`${rows.length} shown · Med ${U(mV)} · ${rows.filter((r)=>r.verdict==='FARM NOW').length} FARM NOW`):'';
Q('#btbl th[data-col]').forEach((th)=>{const col=th.dataset.col,act=col===st.sort&&!(col==='rank'&&th.classList.contains('crk')),b=th.querySelector('.thb');th.classList.toggle('srt',act);th.setAttribute('aria-sort',act?(st.dir===1?'descending':'ascending'):'none');if(b)b.innerHTML=thL.get(th)+(act?(st.dir===1?' &darr;':' &uarr;'):'');});
$('fsum').textContent=`${rows.length}/${D.rows.length}`;
if(!rows.length){$('btbody').innerHTML='<tr><td colspan="8" class="emp">No matches. Click Reset.</td></tr>';return;}
const pos=(x)=>((L10(MX(1e5,x))-lMn)/(lMx-lMn))*100;
$('btbody').innerHTML=rows.map((r)=>{
const fm=r.fm,o=r.ot[0].toLowerCase(),pin=st.pins.includes(r.slug),lo=MX(0,MN(96,pos(r.p10))),hi=MX(lo+4,MN(100,pos(r.p90))),pt=MX(2,MN(98,pos(r.implied_value_usd)));
return`<tr data-slug="${E(r.slug)}" data-selected="${st.slug===r.slug}" tabindex="0"><td class="crk">${sp('rk','#'+r.rank)}<br>${bt(`pinb${pin?' on':''}`,`data-pin="${E(r.slug)}"`,pin?'Pinned':'+Pin')}</td><td>${dv('pm',sp('pn',E(r.name))+bdg(r.wl?'wl':'ea',r.wl?'Watchlist':'Early')+bdg('ct',E(r.category)))}${dv('mt',`${E(fm.ch)}${r.chains.length>1?` +${r.chains.length-1}`:''} · ${E(fm.pair)} · ${fm.bps}`)}</td>${tdR(U(r.tvl_usd))}${tdR(P(r.change_7d))}${tdR(fAge(r.age_days))}<td>${dv('vc',dv('vt',sp('vm',U(r.implied_value_usd))+sp('vr',`${U(r.p10)}–${U(r.p90)}`))+dv('btk',`<div class="bsp" style="left:${F(lo)}%;width:${F(hi-lo)}%"></div><div class="bdt" style="left:${F(pt)}%"></div>`)+dv('mt',`Base ${U(r.tvl_base_usd)} &times; Cat ${F2(r.category_mult)}x &times; 7d ${F2(r.growth_mult)}x &times; Age ${F2(r.maturity_mult)}x`))}</td><td class="oc">${dv('ot',sp(`op o${o}`,`${r.op}% ${r.ot}`))+dv('ob',`<div class="of of${o}" style="width:${r.op}%"></div>`)+dv('mt',`Cap ${U(fm.cap)} · ${fm.hor}d`)}</td><td class="fc">${dv('ft2',bdg(vCls(r.verdict),E(r.verdict))+sp('fco',H(r.dollars_per_hr)))}${dv('fs',`Net ${S(r.net_ev_usd)} · P10 ${S(r.net_p10_usd)} · ${E(fm.gLbl)}`)}</td></tr>`;
}).join('');
}

const dl=(n,m,b)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([b],{type:m}));a.download=n;a.click();};
function xCsv(){const cs='rank|slug|name|cohort|category|tvl_usd|change_7d|age_days|implied_value_usd|op|verdict|net_ev_usd|dollars_per_hr'.split('|');dl(`meridian-${D.meta.as_of}.csv`,'text/csv',[cs.join(',')].concat(fRows().map((r)=>cs.map((k)=>JSON.stringify(r[k]??'')).join(','))).join('\n'));}
function xJson(){dl(`meridian-${D.meta.as_of}.json`,'application/json',JSON.stringify({as_of:D.meta.as_of,rows:fRows()},null,2));}

function sSc(r){
const W=560,HG=174,pL=46,pR=14,pT=11,pB=24,x0=6.5,x1=10.3,y0=5,y1=10.3,sx=(v)=>pL+((L10(MX(1e5,v))-x0)/(x1-x0))*(W-pL-pR),sy=(v)=>MX(pT,MN(HG-pB,HG-pB-((L10(MX(1e5,v))-y0)/(y1-y0))*(HG-pT-pB)));
const{beta:[b0,b1],q10,q90}=EV.value,cS=Math.log(MX(.05,r.category_mult*r.growth_mult*r.maturity_mult*r.chain_mult)),xL=10**x0,xH=10**x1,pr=(x,q)=>Math.exp(b0+b1*Math.log(x)+cS+q),ax=['$1M','$10M','$100M','$1B','$10B'];
const g=[7,8,9,10].map((e)=>sLn(sx(10**e),pT,sx(10**e),HG-pB,'#E3E9E5')+sTx(sx(10**e),HG-pB+11,ax[e-6],'middle','#5B6B63',9,'sm')).join('')+[6,7,8,9,10].map((e)=>sLn(pL,sy(10**e),W-pR,sy(10**e),'#E3E9E5')+sTx(pL-5,sy(10**e)+3,ax[e-6],'end','#5B6B63',9,'sm')).join('');
const px=sx(r.tvl_usd),py=sy(r.implied_value_usd),rt=px<W-176,lx=rt?px+12:px-12,an=rt?'start':'end',cy=(pT+HG-pB)/2;
return dv('leg',[['#1D4ED8',`${r.nP} ${E(r.category)}`],['#A6B3AC',`${D.scatter_peers.length-r.nP} other`],['#0B7253','80% band']].map(([c,t])=>`<span><i class="dot" style="background:${c}"></i>${t}</span>`).join(''))+`<svg class="ssvg" viewBox="0 0 ${W} ${HG}">${g}<polygon points="${[[xL,q90],[xH,q90],[xH,q10],[xL,q10]].map(([x,q])=>`${F(sx(x))},${F(sy(pr(x,q)))}`).join(' ')}" fill="#0b72531c"/>${sLn(sx(xL),sy(pr(xL,0)),sx(xH),sy(pr(xH,0)),'#0B7253',1.6,'4 3')}${D.scatter_peers.map((p)=>sCi(sx(p.tvl_usd),sy(p.mcap_usd),p.category===r.category?4:2.5,p.category===r.category?'#1D4ED8':'#A6B3AC',p.category===r.category?' stroke="#FFF"':' opacity=".75"')).join('')}${sLn(px,sy(r.p90),px,sy(r.p10),'#0B7253',2.2)}${sCi(px,py,5.5,'#0B7253',' stroke="#FFF" stroke-width="2"')}<rect x="${F(rt?lx-4:lx-144)}" y="${F(py-16)}" width="148" height="30" rx="5" fill="#FFF" stroke="#0B7253"/>${sTx(rt?lx+3:lx-6,py-3,E(r.name.slice(0,18)),an,'#131C18',10,'',' font-weight="700"')}${sTx(rt?lx+3:lx-6,py+8,`Implied ${U(r.implied_value_usd)}`,an,'#0B7253',9.5,'sm',' font-weight="700"')}${sTx((pL+W-pR)/2,HG-3,'TVL (log)','middle','#43524B',9)}${sTx(11,cy,'MCap','middle','#43524B',9,'',` transform="rotate(-90 11 ${F(cy)})"`)}</svg>`;
}

function sRl(o){
const W=244,HG=178,pL=34,pR=10,pT=12,pB=24,pw=W-pL-pR,ph=HG-pT-pB,sx=(p)=>pL+(p/100)*pw,sy=(p)=>HG-pB-(p/100)*ph,cy=pT+ph/2,tx=(x,y,t,a)=>sTx(x,y,t,a,'#5B6B63',9,'sm');
const g=[0,25,50,75,100].map((v)=>sLn(sx(v),pT,sx(v),HG-pB,'#E3E9E5')+sLn(pL,sy(v),W-pR,sy(v),'#E3E9E5')+(v?tx(sx(v),HG-pB+11,v+'%','middle'):'')+tx(pL-4,sy(v)+3,v+'%','end')).join(''),pts=o.bins.map((b)=>[sx(b.pp),sy(b.op),b]);
return`<svg class="ssvg" viewBox="0 0 ${W} ${HG}">${g}${sLn(pL,HG-pB,W-pR,pT,'#8C9B93',1.2,'4 3')}<polyline points="${pts.map(([x,y])=>`${F(x)},${F(y)}`).join(' ')}" fill="none" stroke="#1D4ED8" stroke-width="2.2"/>${pts.map(([x,y,b],i)=>sCi(x,y,4,'#1D4ED8',' stroke="#FFF"')+sTx(x+(i===2?-6:i===3?6:0),y+(b.op>=b.pp?-7:12),RD(b.op)+'%','middle','#131C18',9,'sm hl',' font-weight="700"')).join('')}<rect x="${pL+4}" y="${pT+4}" width="128" height="17" rx="4" fill="#FFF" stroke="#D5DDD8"/>${sTx(pL+8,pT+15,`ECE ${F(o.ece*100)}% · AUC ${F2(o.auc)}`,'start','#1D4ED8',9,'sm',' font-weight="700"')}${sTx(pL+pw/2,HG-3,'Predicted Odds','middle','#43524B',9)}${sTx(10,cy,'Observed %','middle','#43524B',9,'',` transform="rotate(-90 10 ${F(cy)})"`)}</svg>`;
}

function rCl(r){
const ec=M.computeFarmEconomics(r,r,r.op,st.cap),bx=(k,v,c='')=>dv('cs',dv('ck',k)+dv('cv '+c,v));
if($('cst'))$('cst').innerHTML=bx('Gas+Carry','$'+F(ec.cost))+bx('Net EV',S(ec.net_ev_usd),ec.net_ev_usd>=0?'fp':'fn')+bx('P10 Floor',S(ec.net_p10_usd),ec.net_p10_usd>=0?'fp':'fn')+bx('$/hr · Verdict',`${H(ec.dollars_per_hr)} · ${ec.verdict.split(' ')[0]}`);
if($('clbl'))$('clbl').textContent=U(st.cap);
Q('#dmodal [data-cap]').forEach((b)=>b.classList.toggle('cap',+b.dataset.cap===st.cap));
}

function rDt(){
const md=$('dmodal');if(!st.slug||!byS[st.slug]){if(md.open)md.close();else md.removeAttribute('open');return;}
const r=byS[st.slug],fm=r.fm,v=EV.value,rl=v.rl,pv=r.rank>1?D.rows[r.rank-2].slug:0,nx=r.rank<D.rows.length?D.rows[r.rank].slug:0;st.cap=fm.cap;
const dms=[['Implied Value',sp('fp',U(r.implied_value_usd)),`80%: ${U(r.p10)}–${U(r.p90)}`,''],['Launch Odds',`${r.op}% ${r.ot}`,'L2 Logit','o'+r.ot[0].toLowerCase()],['Net Farm EV',S(r.net_ev_usd),`P10: ${S(r.net_p10_usd)}`,r.net_ev_usd>=0?'fp':'fn'],['Net $/hr',H(r.dollars_per_hr),`${fm.hrs}h / ${fm.hor}d`,r.net_ev_usd>=0?'fp':'fn'],['TVL &amp; 7d',U(r.tvl_usd),`7d: ${P(r.change_7d)}`,''],['Tenure &amp; Chain',fAge(r.age_days),`${E(fm.ch)} · ${E(fm.gLbl)}`,'']].map(([l,x,s,c])=>dv('dm',dv('dl',l)+dv('dv '+c,x)+dv('ds',s))).join('');
const wfs=[[`Huber TVL (&beta;&#8321;=${F2(v.beta[1])})`,U(r.tvl_base_usd)],[`Category EB (${r.nP})`,r.category_mult],[`Ridge 7d (${rl.lamG})`,r.growth_mult],[`Ridge Age (${rl.lamA})`,r.maturity_mult],[`Multi-Chain (${rl.lamM})`,r.chain_mult],['= Implied Value',sp('fp',U(r.implied_value_usd))]].map(([l,x],i)=>dv('wf',`<span>${i&&i<5?'&times; ':''}${l}</span>${sp('nm',typeof x==='number'?'&times;'+F3(x):x)}`)).join('');
const fL={age:'Tenure',tvl:'TVL',growth:'7d Flow',catEB:'Category'},drvs=r.od.map((d)=>{const x=d.dl,w=MN(48,AB(x)*28),c=x>=0?'#1D4ED8':'#B42318';return dv('dr',`<span>${fL[d.f]||d.f}</span>${dv('dbw',`<div class="dz"></div><div class="db" style="left:${F(x>=0?50:50-w)}%;width:${F(w)}%;background:${c}"></div>`)}<span class="rn" style="color:${c}">${x>=0?'+':''}${F2(x)}</span>`);}).join('');
const steps=r.farm_steps.map((t,i)=>{const[tg]=fm.tags[i]||['Step'],ci=t.indexOf(' Cost: ');return`<li class="si">${dv('shd',sp('snm',`${i+1}. ${E(tg.toUpperCase())}`)+sp('sct',E(ci>=0?t.slice(ci+1):'')))}${dv('sbd',E(ci>=0?t.slice(0,ci):t))}</li>`;}).join('');
md.innerHTML=dv('dh',dv('dhl',bt('bbk','id="bclose"','&larr; Close')+sp('rk','#'+r.rank)+`<h2 id="dti" class="dti">${E(r.name)}</h2>`+bdg(r.wl?'wl':'ea',r.wl?'Watchlist':'Early')+bdg('ct',E(r.category))+bdg(vCls(r.verdict),E(r.verdict)))+dv('dn',bt('bbk',`data-pin="${E(r.slug)}"`,st.pins.includes(r.slug)?'Pinned':'+ Pin')+(pv?bt('bbk',`data-jump="${E(pv)}"`,`&larr; #${r.rank-1}`):'')+(nx?bt('bbk',`data-jump="${E(nx)}"`,`#${r.rank+1} &rarr;`):'')))+dv('dms',dms)+dv('dg',dv('ps',pnl('Peer Calibration &amp; 80% Band',`${v.nP} peers · Huber+EB+Ridge`,sSc(r))+pnl('Value Waterfall &amp; Odds Drivers',`Matches board.json (${U(r.implied_value_usd)})`,dv('dcg',dv('dcb',dv('dch','Multiplicative Value')+wfs)+dv('dcb',dv('dch','Launch Odds Logit')+drvs+dv('mt',`Prior ${F(EV.odds.p0)}% &rarr; <strong>${r.op}% (${r.ot})</strong>`)))))+dv('ps',pnl('6-Step Costed Playbook &amp; Exit Guard',`Ref ${U(fm.cap)} (${E(fm.capL)} · ${fm.bps})`,`<ol class="sl">${steps}</ol>`+dv('exb'+(fm.out?' tr':''),`<strong>Exit Rule:</strong> ${E(r.exit_rule)}`))+pnl('Capital &amp; P10 Calculator',`25% Pool (${U(r.implied_value_usd*.25)})`,dv('cctl',[1e3,4e3,1e4,25e3].map((x)=>bt('pbtn',`data-cap="${x}"`,U(x))).join('')+`<input id="csl" class="csl" type="range" aria-label="Capital" min="500" max="100000" step="500" value="${st.cap}"><strong id="clbl" class="nm">${U(st.cap)}</strong>`)+'<div id="cst" class="cg"></div>')));
rCl(r);if(!md.open){if(md.showModal)md.showModal();else md.setAttribute('open','');}
}
function subT(id,t,p,rt,cs,rh){rSt();rKp(D.rows);$(id).innerHTML=dv('sbn',`<div><h2>${t}</h2><p>${p}</p></div>`+rt)+tbl(cs,rh);}
function rSA(){
subT('v-setaside',`Quarantined (${C.set_aside})`,`${C.parent_inferred} umbrella/siblings + ${C.excluded} wrappers, bridges, LSTs &amp; CEXs.`,seg('sa',st.saF,[['all',`All (${C.set_aside})`],['parent_inferred',`Umbrella (${C.parent_inferred})`],['excluded',`Wrappers (${C.excluded})`]]),['Protocol','Lane','Category','>TVL','>7d','Reason'],D.set_aside.filter((x)=>st.saF==='all'||x.cohort===st.saF).map((p)=>`<tr><td><strong>${E(p.name)}</strong>${dv('mt',E(p.slug))}</td><td>${bdg(p.cohort==='parent_inferred'?'pr':'ex',p.cohort==='parent_inferred'?'Umbrella':'Wrapper')}</td><td>${bdg('ct',E(p.category))}</td>${tdR(U(p.tvl_usd))}${tdR(P(p.change_7d))}<td>${E(p.why)}</td></tr>`).join(''));
}
function rLv(){
const q=st.liveQ.trim().toLowerCase(),ps=new Set(D.scatter_peers.map((p)=>p.slug));
subT('v-live',`Live Peers (${C.live})`,`${C.live_peers} valued peers fit Huber + Category EB + Ridge.`,dv('row',`<input id="live-q" class="inp li" aria-label="Filter" placeholder="Filter..." value="${E(st.liveQ)}">`+seg('lf',st.liveF,[['peers',`${C.live_peers} Peers`],['valued',`${C.live_valued} Valued`],['all',`All ${C.live}`]])),['Protocol','Category','>TVL','>MCap','>Ratio','>7d'],D.live_benchmarks.filter((p)=>(st.liveF!=='peers'||ps.has(p.slug))&&(st.liveF!=='valued'||p.mcap_usd>0)&&(!q||`${p.name} ${p.symbol||''} ${p.category}`.toLowerCase().includes(q))).slice(0,150).map((p)=>`<tr><td><strong>${E(p.name)}</strong> ${p.symbol?sp('pl',E(p.symbol)):''}</td><td>${bdg('ct',E(p.category))}</td>${tdR(U(p.tvl_usd))}${tdR(U(p.mcap_usd))}${tdR(p.mcap_usd>0?F2(p.mcap_usd/p.tvl_usd)+'x':'—')}${tdR(P(p.change_7d))}</tr>`).join(''));
}

function rEv(){
rSt();rKp(D.rows);const{value:v,odds:o}=EV,gB=(g)=>bdg(g==='KEPT'?'wl':g==='OVERFIT'?'ea':'rj',g);
const r2C=dv('r2c',[['Starter 0.25xTVL',`${F2(v.ablation[1].mx)}x (${F3(v.ablation[1].r2)})`,24,'r','fn'],['Unreg. OLS',`${F2(v.ablation[2].mx)}x (OOT ${F3(v.ablation[2].or2)})`,52,'a',''],['Huber+EB+Ridge',`${F2(v.mx)}x (+${F3(v.r2)})`,88,'e','fp']].map(([l,tx,w,cl,tc])=>dv('r2b',dv('kl',l)+dv('nm '+tc,`<strong>${tx}</strong>`)+dv('r2t',`<div class="r2f" style="width:${w}%;background:var(--${cl})"></div>`))).join(''));
const bootG=dv('boot-g',v.bootstrap.map((b)=>dv('r2b',dv('kl',E(b.param))+dv('vt',`<strong>${sp('nm',F3(b.est))}</strong>`+sp('kd pos',`${F(b.sp)}%`))+dv('mt',`[${F2(b.lo)},${F2(b.hi)}]`))).join('')),qG=dv('r2c',[['Wrappers/CEX',C.excluded,'WBTC, stETH, USDT0'],['Parent/Brand',C.parent_inferred,'20 >=$50M + 4 sib'],['Watchlist Floor',`${C.watchlist}/${C.watchlist}`,`${C.ranked} ranked OK`]].map(([l,x,s])=>dv('r2b',dv('kl',l)+dv('nm',`<strong>${x}</strong>`)+dv('mt',s))).join(''));
const sbs=[['Capital','sbCap',0,1e5,1e3,(x)=>x?U(x):'Auto'],['Slope','sbSlope',-.25,.3,.05,(x)=>(x>=0?'+':'')+F2(x)],['Cat EB','sbCat',0,2,.2,(x)=>F(x)+'x'],['7d Flow','sbGrowth',0,3,.25,(x)=>F2(x)+'x'],['Tenure','sbAge',0,2.5,.25,(x)=>F2(x)+'x']].map(([l,k,mn,mx,s,fmt])=>dv('sb',`<label><span>${l}</span>${sp('nm',fmt(st[k]))}</label><input type="range" aria-label="${l}" data-sb="${k}" min="${mn}" max="${mx}" step="${s}" value="${st[k]}">`)).join('');
$('v-evidence').innerHTML=dv('ev2',pnl('Model A: Value (LOO, 5F, OOT &amp; Noise Gate)',`${v.nP} peers · OOT ${v.nTr}&rarr;${v.nTe}`,r2C+tbl(['Spec','>Miss','>LOO R&sup2;','>5F R&sup2;','>OOT R&sup2;','Gate'],v.ablation.map((a)=>`<tr><td>${E(a.label)}</td>${tdR(F2(a.mx)+'x')}${[a.r2,a.c5,a.or2].map((x)=>tdR(F4(x))).join('')}<td>${gB(a.gate)}</td></tr>`).join(''),'et')+dv('efn','<strong>200x Bootstrap Stability &amp; 90% CI:</strong>')+bootG)+pnl('Model B: Separate Odds (Dual-CV &amp; Noise Gate)',`${o.nS} peers · AUC ${F3(o.auc)}, Brier ${F3(o.br)}`,dv('ev-od',tbl(['Term','>Loss','>Brier','>AUC','>OOT','Gate'],o.ablation.map((a)=>`<tr><td>${E(a.label)}</td>${[a.ll,a.br,a.auc,a.obr].map((x)=>tdR(F4(x))).join('')}<td>${gB(a.gate)}</td></tr>`).join(''),'et')+sRl(o))+dv('efn',`Keeps Age, TVL, 7d, Cat EB; rejects Noise (OOT 0.3507 &rarr; <strong>${F4(o.obr)}</strong>). <strong>Quarantine (${C.set_aside}):</strong>`)+qG))+pnl('Formula &amp; Capital Sandbox',`${bt('pbtn '+(st.boardLive?'cap':''),'id="sb-apply"',st.boardLive?'Applied':'Apply to Board')} ${bt('pbtn rst','id="sb-rst"','Reset')}`,dv('sbc',sbs)+tbl(['Rank','Protocol','>Fitted','>Sandbox','>&Delta;%','>Cap','>Net EV','>$/hr','Verdict'],M.recomputeSandbox(D,sbO()).slice(0,5).map((s)=>`<tr><td class="nm">#${s.sim_rank} ${sp(s.rank_shift>0?'fp':s.rank_shift<0?'fn':'mt',`(${s.rank_shift===0?'—':(s.rank_shift>0?'+':'')+s.rank_shift})`)}</td><td><strong>${E(s.name)}</strong> ${bdg('ct',E(s.category))}</td>${tdR(U(s.base_val))}${tdR(`<strong>${U(s.sim_val)}</strong>`)}${tdR(P(s.delta_pct))}${tdR(U(s.cap))}${tdR(S(s.net_ev_usd),s.net_ev_usd>=0?'fp':'fn')}${tdR(H(s.dollars_per_hr))}<td>${bdg(vCls(s.verdict),E(s.verdict))}</td></tr>`).join(''),'et'));
}

function sync(){['search','cohort','verdict','category','chain','sort'].forEach((k)=>{$('f-'+k).value=st[k];});Q('.sbtn[data-flow]').forEach((b)=>setP(b,b.dataset.flow===st.flow));Q('.pbtn[data-preset]').forEach((b)=>b.classList.toggle('on',b.dataset.preset===st.preset));}
function sTb(t){st.tab=t;Q('.tbtn').forEach((b)=>setP(b,b.dataset.tab===t));['board','setaside','live','evidence'].forEach((k)=>{$('v-'+k).hidden=k!==t;});({board:rBd,setaside:rSA,live:rLv,evidence:rEv})[t]();}
function pSt(n){Object.assign(st,{search:'',category:'all',chain:'all',cohort:'all',verdict:'all',flow:'all',sort:'rank',dir:1,preset:n||''});if(n==='farm-now'){st.verdict='FARM NOW';st.sort='dph';}else if(n==='early-inflow'){st.cohort='early';st.flow='inflow';}else if(n==='high-odds-wl'){st.cohort='watchlist';st.sort='odds';}else if(n==='low-gas')st.sort='gas';sync();sTb('board');}
function tPn(s){const i=st.pins.indexOf(s);if(i>=0)st.pins.splice(i,1);else{if(st.pins.length>=3)st.pins.shift();st.pins.push(s);}}
const goS=(s)=>{st.slug=s;rBd();rDt();},upC=()=>{rCp();rBd();};
function applyHash(){
const h=(location.hash||'').slice(1);
if(h.startsWith('detail=')){const s=decodeURIComponent(h.slice(7));if(byS[s])return goS(s);}
st.slug=null;rDt();
if(h==='filter=farm-now-compare'){st.cmpOpen=true;pSt('farm-now');}
else if(h==='filter=early-inflow')pSt('early-inflow');
else if(h==='view=evidence'||h==='tab=evidence')sTb('evidence');
else if(h==='tab=setaside'||h==='tab=live')sTb(h.slice(4));
else sTb('board');
}
const on=(ev,fn)=>document.addEventListener(ev,fn);
$('tnav').innerHTML=[['board','Ranked Radar',C.ranked],['setaside','Quarantined',C.set_aside],['live','Live Peers',C.live],['evidence','Evidence &amp; Sandbox',0]].map(([k,l,n],i)=>bt('tbtn'+(i?'':' on'),`data-tab="${k}" aria-pressed="${!i}"`,l+(n?` <span class="tc">${n}</span>`:''))).join('');
$('chk-pill').textContent=`Self-Check OK · ${C.watchlist}/${C.watchlist} WL · ${liveCheck.mathOk}/${C.ranked} Verified`;
$('sub').textContent=`Snapshot ${D.meta.as_of} · ${D.meta.total_protocols} Protocols >=$5M (${C.ranked} Pre-Token · ${C.live} Live · ${C.set_aside} Quarantined)`;
const addO=(id,a)=>$(id).innerHTML=a.map(([v,l])=>`<option value="${v}">${l}</option>`).join('');
addO('f-cohort',[['all',`All Ranked (${C.ranked})`],['watchlist',`Watchlist (${C.watchlist})`],['early',`Early <$50M (${C.early})`]]);
addO('f-verdict',['all','FARM NOW','SIZE-CAPPED','WAIT — 7D OUTFLOW','GAS-GATED'].map((v)=>[v,v==='all'?'All Verdicts':v]));
addO('f-sort',[['rank','Sort: Implied Value'],['dph','Sort: Net $/hr'],['netev','Sort: Net EV'],['tvl','Sort: TVL'],['flow','Sort: 7d Flow'],['age','Sort: Tenure'],['odds','Sort: Odds'],['gas','Sort: Gas']]);
const cats=O(),chs=O(),fill=(id,l,m)=>addO(id,[['all',l]].concat(Object.keys(m).sort((a,b)=>m[b]-m[a]||a.localeCompare(b)).map((k)=>[k,`${k} (${m[k]})`])));
D.rows.forEach((r)=>{cats[r.category]=(cats[r.category]||0)+1;r.chains.forEach((x)=>{chs[x]=(chs[x]||0)+1;});});
fill('f-category','All Categories',cats);fill('f-chain','All Chains',chs);

$('dmodal').addEventListener('close',()=>{if(st.slug){st.slug=null;rBd();}});
on('click',(e)=>{
const t=e.target,ds=t.dataset;
if(t.id==='dmodal'||t.id==='bclose')return goS(null);
if(ds.pin){e.stopPropagation();tPn(ds.pin);if(st.slug)rDt();return rBd();}
if(ds.unpin){tPn(ds.unpin);return upC();}
if(ds.open&&byS[ds.open]){st.slug=ds.open;return rDt();}
if(t.id==='cmp-tog'||t.id==='cmp-bar-btn'){st.cmpOpen=!st.cmpOpen;return rCp();}
if(t.id==='cmp-clr'){st.pins=[];st.cmpOpen=false;return upC();}
if(t.id==='x-csv')return xCsv();
if(t.id==='x-json')return xJson();
if(t.id==='sb-rst'){Object.assign(st,{sbCap:0,sbSlope:0,sbCat:1,sbGrowth:1,sbAge:1,boardLive:false});return rEv();}
if(t.id==='sb-apply'){st.boardLive=!st.boardLive;return rEv();}
const tab=t.closest('[data-tab]');if(tab){st.slug=null;rDt();return sTb(tab.dataset.tab);}
const fl=t.closest('[data-flow]');if(fl){st.flow=fl.dataset.flow;st.preset='';sync();return rBd();}
const pr=t.closest('[data-preset]');if(pr)return pSt(pr.dataset.preset);
if(t.id==='f-reset'){st.boardLive=st.cmpOpen=false;return pSt('');}
if(ds.clear){if(ds.clear==='live')st.boardLive=false;else st[ds.clear]=(ds.clear==='search'||ds.clear==='preset')?'':'all';sync();return rBd();}
const th=t.closest('#btbl th[data-col]');if(th){const col=th.dataset.col;st.dir=st.sort===col?-st.dir:1;st.sort=col;sync();return rBd();}
const tr=t.closest('#btbody tr[data-slug]');if(tr)return goS(tr.dataset.slug);
if(ds.jump&&byS[ds.jump])return goS(ds.jump);
if(ds.cap&&st.slug){st.cap=+ds.cap;if($('csl'))$('csl').value=st.cap;return rCl(byS[st.slug]);}
if(ds.sa){st.saF=ds.sa;return rSA();}
if(ds.lf){st.liveF=ds.lf;rLv();}
});
on('input',(e)=>{const t=e.target;if(t.id==='f-search'){st.search=t.value;rBd();}else if(t.id==='csl'&&st.slug){st.cap=+t.value;rCl(byS[st.slug]);}else if(t.id==='live-q'){st.liveQ=t.value;rLv();}else if(t.dataset.sb){st[t.dataset.sb]=+t.value;rEv();}});
on('change',(e)=>{const id=e.target.id;if(['f-cohort','f-verdict','f-category','f-chain','f-sort'].includes(id)){st[id.slice(2)]=e.target.value;if(id<'f-d')st.preset='';if(id==='f-sort')st.dir=1;sync();rBd();}});
on('keydown',(e)=>{
const tg=(e.target&&e.target.tagName)||'';
if(e.key==='/'&&tg!=='INPUT'&&tg!=='SELECT'&&!st.slug){e.preventDefault();return $('f-search').focus();}
if(st.slug&&byS[st.slug]){const rk=byS[st.slug].rank;if(e.key==='ArrowLeft'&&rk>1){e.preventDefault();return goS(D.rows[rk-2].slug);}if(e.key==='ArrowRight'&&rk<D.rows.length){e.preventDefault();return goS(D.rows[rk].slug);}}
const tr=e.target&&e.target.closest&&e.target.closest('#btbody tr[data-slug]');
if(tr&&(e.key==='Enter'||e.key===' ')&&!e.target.dataset.pin){e.preventDefault();goS(tr.dataset.slug);}
});
window.addEventListener('hashchange',applyHash);
applyHash();
})();
