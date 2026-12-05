/* Meridian v3 UI */
(function(){
'use strict';
const D=window.__RADAR_DATA__,M=window.RadarModel;if(!D||!M)return;
const defPins=[D.rows[0],D.rows.find((r)=>r.in_watchlist&&r.verdict==='FARM NOW'),D.rows.find((r)=>!r.in_watchlist&&r.verdict==='FARM NOW')].filter(Boolean).map((r)=>r.slug);
const st={tab:'board',search:'',cohort:'all',verdict:'all',category:'all',chain:'all',flow:'all',sort:'rank',dir:1,preset:'',slug:null,cap:4000,saF:'all',liveF:'peers',liveQ:'',pins:defPins.slice(),cmpOpen:false,sbCap:0,sbSlope:0,sbCat:1,sbGrowth:1,sbAge:1,boardLive:false};
const lMn=Math.log10(3e5),lMx=Math.log10(8e8),O=()=>Object.create(null),MX=Math.max,MN=Math.min,AB=Math.abs,RD=Math.round,L10=Math.log10,byS=O();D.rows.forEach((r)=>{byS[r.slug]=r;});
const $=(id)=>document.getElementById(id),Q=(s)=>document.querySelectorAll(s),F=(n)=>n.toFixed(1),F2=(n)=>n.toFixed(2),F3=(n)=>n.toFixed(3),F4=(n)=>n.toFixed(4);
const E=(s)=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const U=(n)=>{if(n==null||!isFinite(n))return'—';const a=AB(n),s=n<0?'-':'';return s+(a>=1e9?`$${F2(a/1e9)}B`:a>=1e6?`$${F(a/1e6)}M`:a>=1e3?`$${RD(a/1e3)}K`:`$${RD(a)}`);};
const S=(n)=>(n>=0?'+':'')+U(n),H=(n)=>`${n>=0?'+':'-'}$${AB(n).toFixed(0)}/hr`,vCls=(v)=>v==='FARM NOW'?'fn':v==='SIZE-CAPPED'?'sc':v==='WAIT — 7D OUTFLOW'?'wo':'gg';
const P=(v)=>v==null||!isFinite(v)?'<span class="fa">—</span>':`<span class="${v>=0?'fp':'fn'}">${v>=0?'+':''}${F(v)}%</span>`;
const med=(a)=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;};
const dv=(c,b)=>`<div class="${c}">${b}</div>`,sp=(c,b)=>`<span class="${c}">${b}</span>`,bdg=(c,t)=>sp(`b b-${c}`,t),tdR=(b,c='')=>`<td class="rn${c?' '+c:''}">${b}</td>`,bt=(c,a,b)=>`<button class="${c}"${a?' '+a:''}>${b}</button>`;
const pnl=(t,n,b)=>dv('pc',`<h3 class="pt">${t} ${sp('pno',n)}</h3>${b}`);
const tbl=(cols,b,cls='dt')=>dv('tcard',`<table class="${cls}"><thead><tr>${cols.map((c)=>c[0]==='>'?`<th class="rn">${c.slice(1)}</th>`:`<th>${c}</th>`).join('')}</tr></thead><tbody>${b}</tbody></table>`);
const seg=(a,cur,it)=>dv('seg',it.map(([k,l])=>bt(`sbtn${cur===k?' on':''}`,`data-${a}="${k}"`,l)).join(''));
const sLn=(a,b,c,d,s,w=1,da='')=>`<line x1="${F(a)}" y1="${F(b)}" x2="${F(c)}" y2="${F(d)}" stroke="${s}" stroke-width="${w}"${da?` stroke-dasharray="${da}"`:''}/>`;
const sTx=(x,y,t,a='start',c='#6B7280',s=9,cl='',ex='')=>`<text x="${F(x)}" y="${F(y)}" text-anchor="${a}" font-size="${s}" fill="${c}"${cl?` class="${cl}"`:''}${ex}>${t}</text>`;
const sCi=(x,y,r,fl,ex='')=>`<circle cx="${F(x)}" cy="${F(y)}" r="${r}" fill="${fl}"${ex}/>`;
const isF=()=>Boolean(st.search.trim()||st.cohort!=='all'||st.verdict!=='all'||st.category!=='all'||st.chain!=='all'||st.flow!=='all'||st.preset);
const thLbl=new Map();Q('#btbl th[data-col]').forEach((th)=>thLbl.set(th,th.innerHTML));
const sbOpts=()=>({capitalUsd:st.sbCap,slopeDelta:st.sbSlope,catWeight:st.sbCat,growthWeight:st.sbGrowth,ageWeight:st.sbAge});

function activeRows(){
if(!st.boardLive)return D.rows;
const sm=Object.create(null);M.recomputeSandbox(D,sbOpts()).forEach((s)=>{sm[s.slug]=s;});
return D.rows.map((r)=>{const s=sm[r.slug];return{...r,rank:s.sim_rank,implied_value_usd:s.sim_val,implied_p10_usd:s.sim_p10,implied_p90_usd:s.sim_p90,net_ev_usd:s.net_ev_usd,net_p10_usd:s.net_p10_usd,dollars_per_hr:s.dollars_per_hr,verdict:s.verdict};});
}

function getFiltered(){
const q=st.search.trim().toLowerCase(),k=st.sort,d=(f)=>(a,b)=>b[f]-a[f]||a.rank-b.rank;
const cmp={rank:(a,b)=>a.rank-b.rank,name:(a,b)=>a.name.localeCompare(b.name),category:(a,b)=>a.category.localeCompare(b.category)||a.rank-b.rank,tvl:d('tvl_usd'),flow:(a,b)=>(b.change_7d??-9999)-(a.change_7d??-9999),odds:d('token_odds_pct'),netev:d('net_ev_usd'),dph:d('dollars_per_hr'),gas:(a,b)=>a.farm_meta.gas-b.farm_meta.gas||a.rank-b.rank};
return activeRows().filter((r)=>(st.cohort==='all'||r.cohort===st.cohort)&&(st.verdict==='all'||r.verdict===st.verdict)&&(st.category==='all'||r.category===st.category)&&(st.chain==='all'||r.chains.includes(st.chain))&&(st.flow!=='inflow'||r.change_7d>0)&&(st.flow!=='outflow'||r.change_7d<0)&&(st.preset!=='high-odds-wl'||r.odds_tier==='High')&&(st.preset!=='low-gas'||r.farm_meta.gas<=3)&&(!q||`${r.name} ${r.slug} ${r.category} ${r.chains.join(' ')} ${r.verdict}`.toLowerCase().includes(q))).sort((a,b)=>st.dir*(cmp[k]||cmp.rank)(a,b));
}

function renderIntegrityStrip(){
const c=D.meta.counts,tot=D.meta.total_protocols;
$('ustrip').innerHTML=dv('ust-t',`<span><strong>${tot}</strong> Snapshot Protocols = <strong>${c.ranked}</strong> Ranked Pre-Token (<strong>${c.watchlist}/${c.watchlist}</strong> Watchlist Floor 100% + <strong>${c.early}</strong> Below-$50M Early Radar) &middot; <strong>${c.live}</strong> Live-Token Calibration Peers (${c.live_peers} Valued) &middot; <strong>${c.set_aside}</strong> Set-Aside Derivatives &amp; Umbrella Sub-Protocols (WBTC, Binance Staked ETH, USDT0, Bridges/LSTs, ${c.parent_inferred} Umbrella)</span>`+dv('sp',bt('pbtn','data-tab="setaside"',`Audit ${c.set_aside}`)+bt('pbtn','data-tab="evidence"','Dual-CV &amp; OOT')))+dv('pbar',[[c.watchlist,'#0D7A5F'],[c.early,'#D97706'],[c.live,'#334155'],[c.parent_inferred,'#1D4ED8'],[c.excluded,'#9CA3AF']].map(([n,col])=>`<span style="width:${F2((n/tot)*100)}%;background:${col}"></span>`).join(''));
}

function renderKpis(rows){
const c=D.meta.counts,vd=D.meta.verdicts,{value:v,odds:o}=D.model_evidence,fnR=rows.filter((r)=>r.verdict==='FARM NOW'),mF=med(rows.filter((r)=>r.change_7d!==null).map((r)=>r.change_7d));
$('kpis').innerHTML=[['Pre-Token Universe',c.ranked,sp('kd pos',`${c.watchlist}/${c.watchlist} WL 100%`),`+${c.early} Early · ${vd['FARM NOW']} FARM NOW · ${vd['WAIT — 7D OUTFLOW']} Outflow`,0],['Huber+EB+Ridge Value',`+${F3(v.loo_r2)}`,sp('kd pos',`5F +${F3(v.cv5_r2)}`),`OOT +${F3(v.oot_r2)} vs ${F3(v.ablation[1].loo_r2)} Starter · TVL&times;Cat&times;7d&times;Age`,0],['Separate Odds Logit',F3(o.loo_auc),sp('kd bl',`OOT ${F2(o.oot_auc)}`),`Brier ${F3(o.loo_brier)} · ECE ${F(o.loo_ece*100)}% · ${o.sample_count} standalone`,0],st.tab==='board'&&isF()?[`Screen (${rows.length}/${c.ranked})`,U(rows.reduce((s,r)=>s+r.tvl_usd,0)),sp(`kd ${mF>=0?'pos':'am'}`,`${mF>=0?'+':''}${F(mF)}% 7d`),`Med ${U(med(rows.map((r)=>r.implied_value_usd)))} · ${fnR.length} FARM NOW`,1]:['Farm Economics',`$${RD(med((fnR.length?fnR:rows).map((r)=>r.dollars_per_hr)))}/hr`,sp('kd pos',`${vd['FARM NOW']} FARM NOW`),`${vd['SIZE-CAPPED']} Capped · ${vd['GAS-GATED']} Gas-Gated · -15% Guard`,0]].map(([l,val,t,s,h])=>dv(`kc${h?' hi':''}`,dv('kl',l)+dv('kv',`${val} ${t}`)+dv('ks',s))).join('');
}

function renderComparePanel(){
const box=$('cmp-box'),rm=O();activeRows().forEach((r)=>{rm[r.slug]=r;});
const list=st.pins.map((s)=>rm[s]).filter(Boolean);if(!list.length){box.hidden=true;return;}
box.hidden=false;
const cards=st.cmpOpen?dv('cmp-g',list.map((r)=>{const fm=r.farm_meta;return dv('cmp-c',dv('vt',`<strong class="pn" data-open="${E(r.slug)}">#${r.rank} ${E(r.name)}</strong>`+bdg(vCls(r.verdict),E(r.verdict)))+[['TVL / 7d / Age',`${U(r.tvl_usd)} · ${P(r.change_7d)} · ${r.age_days??'n/a'}d`],['Cat·7d·Age·Ch',[r.category_mult,r.growth_mult,r.maturity_mult,r.chain_mult].map((x)=>F2(x)+'x').join('·')],['Implied (80%)',`${sp('fp',U(r.implied_value_usd))} (${U(r.implied_p10_usd)}–${U(r.implied_p90_usd)})`],['Odds / Cap',`${r.token_odds_pct}% (${r.odds_tier}) · ${U(fm.cap)}`],['Net EV / P10 / $/h',`${sp(r.net_ev_usd>=0?'fp':'fn',S(r.net_ev_usd))} / ${S(r.net_p10_usd)} · ${H(r.dollars_per_hr)}`],['Chain &amp; Gas',`${E(fm.ch)} (~$${F(fm.gas)})`]].map(([k,v])=>dv('cmp-r',`<span>${k}</span>${sp('nm',v)}`)).join(''));}).join('')):'';
box.innerHTML=dv('cmp-h',dv('sp',sp('kl',`Pinned (${list.length}/3)`)+list.map((r)=>sp('ch',`#${r.rank} ${E(r.name)} (${U(r.implied_value_usd)} · ${H(r.dollars_per_hr)}) <button data-unpin="${E(r.slug)}">&times;</button>`)).join(''))+dv('sp',bt('pbtn cap','id="cmp-tog"',st.cmpOpen?'Hide Compare':`Compare (${list.length})`)+bt('pbtn rst','id="cmp-clr"','Clear')))+cards;
}

function renderBoard(){
const rows=getFiltered(),mV=med(rows.map((r)=>r.implied_value_usd));renderIntegrityStrip();renderKpis(rows);renderComparePanel();
const ch=[['cohort',st.cohort!=='all'&&st.cohort],['verdict',st.verdict!=='all'&&st.verdict],['flow',st.flow!=='all'&&st.flow],['category',st.category!=='all'&&st.category],['chain',st.chain!=='all'&&st.chain],['preset',st.preset],['search',st.search.trim()],['live',st.boardLive&&'Sandbox']].filter((x)=>x[1]);
$('chips').hidden=!ch.length;
$('chips').innerHTML=ch.length?ch.map(([k,l])=>sp('ch',`${E(l)} <button data-clear="${k}">&times;</button>`)).join('')+sp('cm',`${rows.length} shown · Med ${U(mV)} · ${rows.filter((r)=>r.verdict==='FARM NOW').length} FARM NOW`):'';
Q('#btbl th[data-col]').forEach((th)=>{const col=th.dataset.col,act=col===st.sort&&!(col==='rank'&&th.classList.contains('crk'));th.classList.toggle('srt',act);th.innerHTML=thLbl.get(th)+(act?(st.dir===1?' &darr;':' &uarr;'):'');});
$('fsum').textContent=`${rows.length}/${D.rows.length}`;
if(!rows.length){$('btbody').innerHTML='<tr><td colspan="8" class="emp">No matches.</td></tr>';return;}
const pos=(x)=>((L10(MX(1e5,x))-lMn)/(lMx-lMn))*100;
$('btbody').innerHTML=rows.map((r)=>{
const fm=r.farm_meta,o=r.odds_tier[0].toLowerCase(),pin=st.pins.includes(r.slug),lo=MX(0,MN(96,pos(r.implied_p10_usd))),hi=MX(lo+4,MN(100,pos(r.implied_p90_usd))),pt=MX(2,MN(98,pos(r.implied_value_usd)));
return`<tr data-slug="${E(r.slug)}"><td class="crk">${sp('rk','#'+r.rank)}<br>${bt(`pinb${pin?' on':''}`,`data-pin="${E(r.slug)}"`,pin?'Pinned':'+Pin')}</td><td>${dv('pm',sp('pn',E(r.name))+bdg(r.in_watchlist?'wl':'ea',r.in_watchlist?'Watchlist':'Early'))}${dv('mt',`${E(fm.ch)} · ${r.chains.length} ch · ${r.age_days===null?'n/a':r.age_days+'d'}`)}</td><td>${bdg('ct',E(r.category))}</td>${tdR(U(r.tvl_usd))}${tdR(P(r.change_7d))}<td>${dv('vc',dv('vt',sp('vm',U(r.implied_value_usd))+sp('vr',`${U(r.implied_p10_usd)}–${U(r.implied_p90_usd)}`))+dv('btk',`<div class="bsp" style="left:${F(lo)}%;width:${F(hi-lo)}%"></div><div class="bdt" style="left:${F(pt)}%"></div>`)+dv('mt',`TVL ${U(r.tvl_base_usd)}&times;Cat ${F2(r.category_mult)}x&times;7d ${F2(r.growth_mult)}x&times;Age ${F2(r.maturity_mult)}x`))}</td><td class="oc">${dv('ot',sp(`op o${o}`,`${r.token_odds_pct}% ${r.odds_tier}`))+dv('ob',`<div class="of of${o}" style="width:${r.token_odds_pct}%"></div>`)+dv('mt',`Cap ${U(fm.cap)} · ${fm.hor}d`)}</td><td class="fc">${dv('ft2',bdg(vCls(r.verdict),E(r.verdict))+sp('fco',H(r.dollars_per_hr)))}${dv('fs',`Net ${S(r.net_ev_usd)} (P10 ${S(r.net_p10_usd)}) · ${E(fm.gLbl)}`)}</td></tr>`;
}).join('');
}

function dlFile(n,m,b){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([b],{type:m}));a.download=n;document.body.appendChild(a);a.click();a.remove();}
function exportCsv(){
const cs='rank|slug|name|cohort|category|tvl_usd|change_7d|age_days|tvl_base_usd|category_mult|growth_mult|maturity_mult|chain_mult|implied_value_usd|implied_p10_usd|implied_p90_usd|token_odds_pct|verdict|net_ev_usd|net_p10_usd|dollars_per_hr'.split('|');
dlFile(`meridian-${D.meta.as_of}.csv`,'text/csv',[cs.join(',')].concat(getFiltered().map((r)=>cs.map((k)=>{const v=r[k]??'';return/[, "\n]/.test(v)?`"${String(v).replace(/"/g,'""')}"`:v;}).join(','))).join('\n'));
}
function exportJson(){dlFile(`meridian-${D.meta.as_of}.json`,'application/json',JSON.stringify({as_of:D.meta.as_of,rows:getFiltered()},null,2));}

function buildScatterSvg(r){
const W=580,H=212,pL=46,pR=14,pT=12,pB=27,x0=6.5,x1=10.3,y0=5,y1=10.3,sx=(v)=>pL+((L10(MX(1e5,v))-x0)/(x1-x0))*(W-pL-pR),sy=(v)=>MX(pT,MN(H-pB,H-pB-((L10(MX(1e5,v))-y0)/(y1-y0))*(H-pT-pB)));
const{beta:[b0,b1],conformal_q10:q10,conformal_q90:q90}=D.model_evidence.value,cS=Math.log(MX(.05,r.category_mult*r.growth_mult*r.maturity_mult*r.chain_mult)),xL=10**x0,xH=10**x1,pr=(x,q)=>Math.exp(b0+b1*Math.log(x)+cS+q),ax=['$1M','$10M','$100M','$1B','$10B'];
const g=[7,8,9,10].map((e)=>sLn(sx(10**e),pT,sx(10**e),H-pB,'#EAE5DA')+sTx(sx(10**e),H-pB+12,ax[e-6],'middle','#6B7280',9,'sm')).join('')+[6,7,8,9,10].map((e)=>sLn(pL,sy(10**e),W-pR,sy(10**e),'#EAE5DA')+sTx(pL-5,sy(10**e)+3,ax[e-6],'end','#6B7280',9,'sm')).join('');
const px=sx(r.tvl_usd),py=sy(r.implied_value_usd),rt=px<W-176,lx=rt?px+13:px-13,an=rt?'start':'end',cy=(pT+H-pB)/2;
return dv('leg',[['#1D4ED8',`${r.peer_count} ${E(r.category)} peers`],['#B8C0CC',`${92-r.peer_count} other`],['#0D7A5F','80% conformal']].map(([c,t])=>`<span><i class="dot" style="background:${c}"></i>${t}</span>`).join(''))+`<svg class="ssvg" viewBox="0 0 ${W} ${H}">${g}<polygon points="${[[xL,q90],[xH,q90],[xH,q10],[xL,q10]].map(([x,q])=>`${F(sx(x))},${F(sy(pr(x,q)))}`).join(' ')}" fill="#0d7a5f1a"/>${sLn(sx(xL),sy(pr(xL,0)),sx(xH),sy(pr(xH,0)),'#0D7A5F',1.5,'4 3')}${D.scatter_peers.map((p)=>{const x=sx(p.tvl_usd),y=sy(p.mcap_usd);return p.category===r.category?sCi(x,y,4,'#1D4ED8',' stroke="#FFF"'):sCi(x,y,2.5,'#B8C0CC',' opacity=".7"');}).join('')}${sLn(px,sy(r.implied_p90_usd),px,sy(r.implied_p10_usd),'#0D7A5F',2)}${sCi(px,py,5.5,'#0D7A5F',' stroke="#FFF" stroke-width="2"')}<rect x="${F(rt?lx-4:lx-136)}" y="${F(py-16)}" width="140" height="30" rx="4" fill="#FFF" stroke="#0D7A5F"/>${sTx(rt?lx+3:lx-6,py-4,E(r.name.slice(0,18)),an,'#14181F',9.8,'sb7')}${sTx(rt?lx+3:lx-6,py+7,`Implied ${U(r.implied_value_usd)}`,an,'#0D7A5F',9,'sm')}${sTx((pL+W-pR)/2,H-4,'TVL (log)','middle','#475467',9,'sb6')}${sTx(11,cy,'Circ. MCap','middle','#475467',9,'sb6',` transform="rotate(-90 11 ${F(cy)})"`)}</svg>`;
}

function buildReliabilitySvg(odds){
const W=264,H=184,pL=32,pR=10,pT=12,pB=24,pw=W-pL-pR,ph=H-pT-pB,sx=(p)=>pL+(p/100)*pw,sy=(p)=>H-pB-(p/100)*ph,cy=pT+ph/2,tx=(x,y,t,a)=>sTx(x,y,t,a,'#6B7280',8.5,'sm');
const g=[0,25,50,75,100].map((v)=>sLn(sx(v),pT,sx(v),H-pB,'#EAE5DA')+sLn(pL,sy(v),W-pR,sy(v),'#EAE5DA')+(v?tx(sx(v),H-pB+11,v+'%','middle'):'')+tx(pL-4,sy(v)+3,v+'%','end')).join('');
const pts=odds.reliability_bins.map((b)=>[sx(b.pred_pct),sy(b.obs_pct),b]);
return`<svg class="ssvg" viewBox="0 0 ${W} ${H}">${g}${sLn(pL,H-pB,W-pR,pT,'#9CA3AF',1.2,'4 3')}<polyline points="${pts.map(([x,y])=>`${F(x)},${F(y)}`).join(' ')}" fill="none" stroke="#1D4ED8" stroke-width="2"/>${pts.map(([x,y,b],i)=>sCi(x,y,3.8,'#1D4ED8',' stroke="#FFF"')+sTx(x+(i===2?-6:i===3?6:0),y+(b.obs_pct>=b.pred_pct?-7:12),RD(b.obs_pct)+'%','middle','#14181F',8.5,'sm sb6 hl')).join('')}<rect x="${pL+4}" y="${pT+4}" width="126" height="16" rx="3" fill="#FFF" stroke="#EAE5DA"/>${sTx(pL+8,pT+14,`ECE ${F(odds.loo_ece*100)}% · OOT ${F2(odds.oot_auc)}`,'start','#1D4ED8',8.3,'sm sb7')}${sTx(pL+pw/2,H-3,'Predicted Odds','middle','#475467',8.5,'sb6')}${sTx(10,cy,'Observed %','middle','#475467',8.5,'sb6',` transform="rotate(-90 10 ${F(cy)})"`)}</svg>`;
}

function renderCalc(r){
const ec=M.computeFarmEconomics(r,r,r.token_odds_pct,st.cap),bx=(k,v,c='')=>dv('cs',dv('ck',k)+dv('cv '+c,v));
if($('cst'))$('cst').innerHTML=bx('Gas+Drag','$'+F(ec.cost))+bx('Net EV',S(ec.net_ev_usd),ec.net_ev_usd>=0?'fp':'fn')+bx('P10 Net',S(ec.net_p10_usd),ec.net_p10_usd>=0?'fp':'fn')+bx('$/hr · Verdict',`${H(ec.dollars_per_hr)} · ${ec.verdict.split(' ')[0]}`);
if($('clbl'))$('clbl').textContent=U(st.cap);
Q('#dsh [data-cap]').forEach((b)=>b.classList.toggle('cap',+b.dataset.cap===st.cap));
}

function renderDetail(){
const bd=$('dbd'),sh=$('dsh');if(!st.slug||!byS[st.slug]){bd.hidden=true;return;}
const r=byS[st.slug],fm=r.farm_meta,v=D.model_evidence.value,rl=v.ridge_lambda;st.cap=fm.cap;
const pv=r.rank>1?D.rows[r.rank-2].slug:null,nx=r.rank<D.rows.length?D.rows[r.rank].slug:null,pin=st.pins.includes(r.slug),oC='o'+r.odds_tier[0].toLowerCase(),fL={age:'Age',tvl:'TVL',growth:'7d Flow',catEB:'Category',chains:'Chains'};
const dms=[['Implied Value',sp('fp',U(r.implied_value_usd)),`80%: ${U(r.implied_p10_usd)}–${U(r.implied_p90_usd)}`,''],['Launch Odds',`${r.token_odds_pct}% ${r.odds_tier}`,'L2 Logit',oC],['Net Farm EV',S(r.net_ev_usd),`P10: ${S(r.net_p10_usd)}`,r.net_ev_usd>=0?'fp':'fn'],['Net $/hr',H(r.dollars_per_hr),`${fm.hrs}h / ${fm.hor}d`,r.dollars_per_hr>=0?'fp':'fn'],['TVL &amp; 7d',U(r.tvl_usd),`7d: ${P(r.change_7d)}`,''],['Tenure &amp; Chain',r.age_days===null?'n/a':r.age_days+'d',`${E(fm.ch)} · ${E(fm.gLbl)}`,'']].map(([l,val,s,c])=>dv('dm',dv('dl',l)+dv('dv '+c,val)+dv('ds',s))).join('');
const wfs=[[`Huber TVL (&beta;&#8321;=${F2(v.beta[1])})`,U(r.tvl_base_usd)],[`Cat EB (${r.peer_count})`,r.category_mult],[`Ridge 7d (${rl.lamG})`,r.growth_mult],[`Ridge Age (${rl.lamA})`,r.maturity_mult],[`Multi-Chain (${rl.lamM})`,r.chain_mult],['= Implied Value',sp('fp',U(r.implied_value_usd))]].map(([l,x],i)=>dv('wf',`<span>${i&&i<5?'&times; ':''}${l}</span>${sp('nm',typeof x==='number'?'&times;'+F3(x):x)}`)).join('');
const drvs=r.odds_drivers.map((d)=>{const x=d.delta_logit,w=MN(48,AB(x)*28),c=x>=0?'#1D4ED8':'#B91C1C';return dv('dr',`<span>${E(fL[d.feature]||d.feature)}</span>${dv('dbw',`<div class="dz"></div><div class="db" style="left:${F(x>=0?50:50-w)}%;width:${F(w)}%;background:${c}"></div>`)}<span class="rn" style="color:${c}">${x>=0?'+':''}${F2(x)}</span>`);}).join('');
const steps=r.farm_steps.map((txt,i)=>{const[tg,cs,tm]=fm.tags[i]||['Step '+(i+1),'',''];return`<li class="si">${dv('shd',sp('snm',`STEP ${i+1} · ${E(tg.toUpperCase())}`)+dv('sp',(cs?sp('pl plc',E(cs)):'')+(tm?sp('pl',E(tm)):'')))}${dv('sbd',E(txt))}</li>`;}).join('');
bd.hidden=false;
sh.innerHTML=dv('dh',dv('dhl',bt('bbk','id="bclose"','&larr; Board')+sp('rk','#'+r.rank)+`<h2 class="dti">${E(r.name)}</h2>`+bdg(r.in_watchlist?'wl':'ea',r.in_watchlist?'Watchlist':'Early')+bdg('ct',E(r.category))+bdg(vCls(r.verdict),E(r.verdict)))+dv('dn',bt('bbk',`data-pin="${E(r.slug)}"`,pin?'Pinned':'+ Pin')+(pv?bt('bbk',`data-jump="${E(pv)}"`,`&larr; #${r.rank-1}`):'')+(nx?bt('bbk',`data-jump="${E(nx)}"`,`#${r.rank+1} &rarr;`):'')))+dv('dms',dms)+
dv('dg',dv('ps',pnl('Peer Calibration &amp; 80% Conformal Band',`${v.peer_count} peers · Huber+EB+Ridge`,buildScatterSvg(r))+pnl('Multiplicative Value &amp; Odds Decomposition','TVL, 7d growth &amp; age active in value model',dv('dcg',dv('dcb',dv('dch','Value Waterfall')+wfs)+dv('dcb',dv('dch','Separate Odds Drivers')+drvs+dv('mt',`Prior ${F(D.model_evidence.odds.prior_pct)}% &rarr; <strong>${r.token_odds_pct}%</strong>`)))))+
dv('ps',pnl('5-Step Costed Playbook &amp; Exit Guard',`Ref ${U(fm.cap)} (${E(fm.capL)})`,`<ol class="sl">${steps}</ol>`+dv('exb'+(fm.out?' tr':''),`<strong>Exit Rule:</strong> ${E(r.exit_rule)}`))+pnl('Capital, Gas &amp; P10 Breakeven Calculator',`25% Circ. Pool (${U(r.implied_value_usd*.25)})`,dv('cctl',[1e3,4e3,1e4,25e3].map((x)=>bt('pbtn',`data-cap="${x}"`,U(x))).join('')+`<input id="csl" class="csl" type="range" min="500" max="100000" step="500" value="${st.cap}"><strong id="clbl" class="nm">${U(st.cap)}</strong>`)+'<div id="cst" class="cg"></div>')));
renderCalc(r);
}

function subTab(id,t,p,rt,cols,rh){renderIntegrityStrip();renderKpis(D.rows);$(id).innerHTML=dv('sbn',`<div><h2>${t}</h2><p>${p}</p></div>`+rt)+tbl(cols,rh);}

function renderSetAside(){
const c=D.meta.counts;
subTab('v-setaside',`Set-Aside (${c.set_aside})`,`${c.parent_inferred} umbrella (&gt;=$50M off watchlist) + ${c.excluded} derivatives (WBTC, Binance Staked ETH, USDT0, Bridges, LSTs, CEXs).`,seg('sa',st.saF,[['all',`All (${c.set_aside})`],['parent_inferred',`Umbrella (${c.parent_inferred})`],['excluded',`Derivatives (${c.excluded})`]]),['Protocol','Lane','Category','>TVL','>7d','Reason'],D.set_aside.filter((x)=>st.saF==='all'||x.cohort===st.saF).map((p)=>`<tr><td><strong>${E(p.name)}</strong>${dv('mt',E(p.slug))}</td><td>${bdg(p.cohort==='parent_inferred'?'pr':'ex',p.cohort==='parent_inferred'?'Umbrella':'Deriv/CEX')}</td><td>${bdg('ct',E(p.category))}</td>${tdR(U(p.tvl_usd))}${tdR(P(p.change_7d))}<td>${E(p.exclude_reason)}</td></tr>`).join(''));
}

function renderLive(){
const c=D.meta.counts,q=st.liveQ.trim().toLowerCase(),ps=new Set(D.scatter_peers.map((p)=>p.slug));
subTab('v-live',`Live Peers (${c.live})`,`${c.live_peers} standalone valued peers fit Huber + Cat EB + Ridge.`,dv('row',`<input id="live-q" class="inp li" placeholder="Filter..." value="${E(st.liveQ)}">`+seg('lf',st.liveF,[['peers','92 Peers'],['valued','128 Valued'],['all','All 416']])),['Protocol','Category','>TVL','>MCap','>Ratio','>7d'],D.live_benchmarks.filter((p)=>(st.liveF!=='peers'||ps.has(p.slug))&&(st.liveF!=='valued'||p.mcap_usd>0)&&(!q||`${p.name} ${p.symbol||''} ${p.category}`.toLowerCase().includes(q))).slice(0,150).map((p)=>`<tr><td><strong>${E(p.name)}</strong> ${p.symbol?sp('pl',E(p.symbol)):''}</td><td>${bdg('ct',E(p.category))}</td>${tdR(U(p.tvl_usd))}${tdR(U(p.mcap_usd))}${tdR(p.mcap_usd>0?F2(p.mcap_usd/p.tvl_usd)+'x':'—')}${tdR(P(p.change_7d))}</tr>`).join(''));
}

function renderEvidence(){
renderIntegrityStrip();renderKpis(D.rows);const{value:v,odds:o}=D.model_evidence,rl=v.ridge_lambda;
const r2C=dv('r2c',[['Starter',`${F3(v.ablation[1].loo_r2)} LOO`,22,'r','fn'],['Unreg. OLS',`+${F3(v.ablation[2].loo_r2)} LOO`,54,'a','fa'],['Huber+EB+Ridge',`+${F3(v.loo_r2)} / +${F3(v.cv5_r2)} 5F`,88,'e','fp']].map(([l,tx,w,cl,tc])=>dv('r2b',dv('vt',sp('kl',l)+sp('nm '+tc,tx))+dv('r2t',`<div class="r2f" style="width:${w}%;background:var(--${cl})"></div>`))).join(''));
const sbs=[['Capital','sbCap',0,1e5,1e3,(x)=>x?U(x):'Auto'],['TVL Slope','sbSlope',-.25,.3,.05,(x)=>(x>=0?'+':'')+F2(x)],['Cat EB','sbCat',0,2,.2,(x)=>F(x)+'x'],['7d Growth','sbGrowth',0,3,.25,(x)=>F2(x)+'x'],['Age Wt','sbAge',0,2.5,.25,(x)=>F2(x)+'x']].map(([l,k,mn,mx,s,fmt])=>dv('sb',`<label><span>${l}</span>${sp('nm',fmt(st[k]))}</label><input type="range" data-sb="${k}" min="${mn}" max="${mx}" step="${s}" value="${st[k]}">`)).join('');
$('v-evidence').innerHTML=
dv('ev2',pnl('Model A: Value (LOO, 5F &amp; Out-of-Time)',`${v.peer_count} peers · OOT ${v.oot_train_count}&rarr;${v.oot_test_count} (${v.oot_cutoff})`,r2C+tbl(['Spec','>LOO RMSE','>LOO R&sup2;','>5F R&sup2;','>OOT R&sup2;','Gate'],v.ablation.map((a)=>`<tr><td>${E(a.label)}</td>${[a.loo_rmse,a.loo_r2,a.cv5_r2,a.oot_r2].map((x)=>tdR(F4(x))).join('')}<td>${bdg(a.kept?'wl':a.term==='unreg'?'ea':'rj',a.kept?'KEPT':a.term==='unreg'?'OVERFIT':'BASE')}</td></tr>`).join(''),'et')+dv('efn',`All 3 briefed drivers (<strong>TVL</strong>, <strong>7d flow</strong>, <strong>age</strong>) + Cat EB &amp; Chain enter via LOO Ridge (&lambda;=${rl.lamA}/${rl.lamG}/${rl.lamM}).`))+
pnl('Model B: Separate Odds (Dual-CV &amp; OOT)',`${o.sample_count} standalone · OOT AUC ${F3(o.oot_auc)}, Brier ${F3(o.oot_brier)}`,dv('ev-od',tbl(['Term','>LOO Loss','>LOO AUC','>5F Loss','>OOT AUC','Gate'],o.ablation.map((a)=>`<tr><td>${E(a.label)}</td>${[a.loo_logloss,a.loo_auc,a.cv5_logloss,a.oot_auc].map((x)=>tdR(F4(x))).join('')}<td>${bdg(a.kept?'wl':'rj',a.kept?'KEPT':'PRUNED')}</td></tr>`).join(''),'et')+buildReliabilitySvg(o))+dv('efn',`Separate L2 logit; OOT cuts Brier from 0.3467 to <strong>${F4(o.oot_brier)}</strong>.`)))+
pnl('Formula &amp; Capital Sandbox — Live Re-Scoring',`${bt('pbtn '+(st.boardLive?'cap':''),'id="sb-apply"',st.boardLive?'Applied':'Apply to Board')} ${bt('pbtn rst','id="sb-rst"','Reset Huber+Ridge')}`,dv('sbc',sbs)+tbl(['Rank','Protocol','>Fitted','>Sandbox','>&Delta;%','>Cap','>Net EV','>$/hr','Verdict'],M.recomputeSandbox(D,sbOpts()).slice(0,6).map((s)=>`<tr><td class="nm">#${s.sim_rank} ${sp(s.rank_shift>0?'fp':s.rank_shift<0?'fn':'fa',`(${s.rank_shift===0?'—':(s.rank_shift>0?'+':'')+s.rank_shift})`)}</td><td><strong>${E(s.name)}</strong> ${bdg('ct',E(s.category))}</td>${tdR(U(s.base_val))}${tdR(`<strong>${U(s.sim_val)}</strong>`)}${tdR(P(s.delta_pct))}${tdR(U(s.cap))}${tdR(S(s.net_ev_usd),s.net_ev_usd>=0?'fp':'fn')}${tdR(H(s.dollars_per_hr))}<td>${bdg(vCls(s.verdict),E(s.verdict))}</td></tr>`).join(''),'et'));
}

function sync(){
['search','cohort','verdict','category','chain','sort'].forEach((k)=>{$('f-'+k).value=st[k];});
Q('.sbtn[data-flow]').forEach((b)=>b.classList.toggle('on',b.dataset.flow===st.flow));
Q('.pbtn[data-preset]').forEach((b)=>b.classList.toggle('on',b.dataset.preset===st.preset));
}
function switchTab(t){
st.tab=t;Q('.tbtn').forEach((b)=>b.classList.toggle('on',b.dataset.tab===t));
['board','setaside','live','evidence'].forEach((k)=>{$('v-'+k).hidden=k!==t;});
({board:renderBoard,setaside:renderSetAside,live:renderLive,evidence:renderEvidence})[t]();
}
function applyPreset(n){
Object.assign(st,{search:'',category:'all',chain:'all',cohort:'all',verdict:'all',flow:'all',sort:'rank',dir:1,preset:n||''});
if(n==='farm-now'){st.verdict='FARM NOW';st.sort='dph';}
else if(n==='early-inflow'){st.cohort='early';st.flow='inflow';}
else if(n==='high-odds-wl'){st.cohort='watchlist';st.sort='odds';}
else if(n==='low-gas')st.sort='gas';
sync();switchTab('board');
}
function togglePin(sl){const i=st.pins.indexOf(sl);if(i>=0)st.pins.splice(i,1);else{if(st.pins.length>=3)st.pins.shift();st.pins.push(sl);}}
function applyHash(){
const h=(window.location.hash||'').replace(/^#/,'');
if(h.startsWith('detail=')){const sl=decodeURIComponent(h.slice(7));if(byS[sl]){st.slug=sl;renderBoard();renderDetail();return;}}
st.slug=null;renderDetail();
if(h==='filter=farm-now-compare'){st.cmpOpen=true;applyPreset('farm-now');}
else if(h==='filter=early-compare'||h==='filter=early-inflow'){if(h.endsWith('compare'))st.cmpOpen=true;applyPreset('early-inflow');}
else if(h==='view=evidence'||h==='tab=evidence')switchTab('evidence');
else if(['tab=setaside','tab=live'].includes(h))switchTab(h.slice(4));
else switchTab('board');
}

const c=D.meta.counts,on=(ev,fn)=>document.addEventListener(ev,fn);
$('sub').textContent=`Snapshot ${D.meta.as_of} · ${D.meta.total_protocols} Protocols >=$5M (${c.ranked} Pre-Token · ${c.live} Live · ${c.set_aside} Set Aside)`;
$('c-board').textContent=c.ranked;$('c-sa').textContent=c.set_aside;$('c-live').textContent=c.live;
const addO=(id,arr)=>$(id).innerHTML=arr.map(([v,l])=>`<option value="${v}">${l}</option>`).join('');
addO('f-cohort',[['all',`All Ranked (${c.ranked})`],['watchlist',`Watchlist >=$50M (${c.watchlist})`],['early',`Early <$50M (${c.early})`]]);
addO('f-verdict',['all','FARM NOW','SIZE-CAPPED','WAIT — 7D OUTFLOW','GAS-GATED'].map((v)=>[v,v==='all'?'All Verdicts':v]));
addO('f-sort',[['rank','Sort: Implied Value'],['dph','Sort: Net $/hr'],['netev','Sort: Net EV'],['tvl','Sort: TVL'],['flow','Sort: 7d Flow'],['odds','Sort: Odds'],['gas','Sort: Gas']]);
const cats=O(),chs=O(),fill=(id,lbl,m)=>addO(id,[['all',lbl]].concat(Object.keys(m).sort((a,b)=>m[b]-m[a]||a.localeCompare(b)).map((k)=>[k,`${k} (${m[k]})`])));
D.rows.forEach((r)=>{cats[r.category]=(cats[r.category]||0)+1;r.chains.forEach((x)=>{chs[x]=(chs[x]||0)+1;});});
fill('f-category','All Categories',cats);fill('f-chain','All Chains',chs);

on('click',(e)=>{
const t=e.target,ds=t.dataset;
if(ds.pin){e.stopPropagation();togglePin(ds.pin);if(st.slug)renderDetail();renderBoard();return;}
if(ds.unpin){togglePin(ds.unpin);renderComparePanel();renderBoard();return;}
if(ds.open&&byS[ds.open]){st.slug=ds.open;renderDetail();return;}
if(t.id==='cmp-tog'){st.cmpOpen=!st.cmpOpen;renderComparePanel();return;}
if(t.id==='cmp-clr'){st.pins=[];st.cmpOpen=false;renderComparePanel();renderBoard();return;}
if(t.id==='x-csv')return exportCsv();
if(t.id==='x-json')return exportJson();
if(t.id==='sb-rst'){Object.assign(st,{sbCap:0,sbSlope:0,sbCat:1,sbGrowth:1,sbAge:1,boardLive:false});return renderEvidence();}
if(t.id==='sb-apply'){st.boardLive=!st.boardLive;return renderEvidence();}
const tab=t.closest('[data-tab]');if(tab){st.slug=null;renderDetail();return switchTab(tab.dataset.tab);}
const fl=t.closest('[data-flow]');if(fl){st.flow=fl.dataset.flow;st.preset='';sync();return renderBoard();}
const pr=t.closest('[data-preset]');if(pr)return applyPreset(pr.dataset.preset);
if(t.id==='f-reset'){st.boardLive=false;return applyPreset('');}
if(ds.clear){if(ds.clear==='live')st.boardLive=false;else st[ds.clear]=(ds.clear==='search'||ds.clear==='preset')?'':'all';sync();return renderBoard();}
const th=t.closest('#btbl th[data-col]');if(th){const col=th.dataset.col;if(st.sort===col)st.dir*=-1;else{st.sort=col;st.dir=1;}sync();return renderBoard();}
const tr=t.closest('#btbody tr[data-slug]');if(tr){st.slug=tr.dataset.slug;return renderDetail();}
if(t.id==='dbd'||t.id==='bclose'){st.slug=null;return renderDetail();}
if(ds.jump&&byS[ds.jump]){st.slug=ds.jump;return renderDetail();}
if(ds.cap&&st.slug){st.cap=+ds.cap;if($('csl'))$('csl').value=st.cap;return renderCalc(byS[st.slug]);}
if(ds.sa){st.saF=ds.sa;return renderSetAside();}
if(ds.lf){st.liveF=ds.lf;renderLive();}
});
on('input',(e)=>{
const t=e.target;
if(t.id==='f-search'){st.search=t.value;renderBoard();}
else if(t.id==='csl'&&st.slug){st.cap=+t.value;renderCalc(byS[st.slug]);}
else if(t.id==='live-q'){st.liveQ=t.value;renderLive();}
else if(t.dataset.sb){st[t.dataset.sb]=+t.value;renderEvidence();}
});
on('change',(e)=>{
const id=e.target.id;
if(['f-cohort','f-verdict','f-category','f-chain','f-sort'].includes(id)){st[id.slice(2)]=e.target.value;if(id==='f-cohort'||id==='f-verdict')st.preset='';if(id==='f-sort')st.dir=1;sync();renderBoard();}
});
on('keydown',(e)=>{if(e.key==='Escape'&&st.slug){st.slug=null;renderDetail();}});
window.addEventListener('hashchange',applyHash);
applyHash();
})();
