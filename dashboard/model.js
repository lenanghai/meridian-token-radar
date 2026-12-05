/* Meridian v3 Engine */
(function(root){
'use strict';
const EXCL=new Set(['Bridge','Canonical Bridge','Liquid Staking','Liquid Restaking','Restaked BTC','CEX']);
const VER=/\s(V\d+(\.\d+)?|v\d+(\.\d+)?|\d+\.\d+)$/,WRAP=/\b(wrapped|staked|staking)\b/i,EXCH=/^(Binance|Coinbase|Bybit|Kraken|Bitget|OKX|Bitfinex|Gemini)\b/i,K=8,LG=Math.log,EX=Math.exp,MX=Math.max,RD=Math.round;
const TIERS=['sub-cent','ultra-low','low','moderate','mainnet'],DEF_CH=[.25,'low','~2s',2.5,'USDC/WETH'];
const CHAINS=Object.fromEntries('Solana|.05|0|1s|1.5|SOL;Sui|.05|0|1s|2|SUI;Aptos|.05|0|1s|2|APT;Sei|.08|0|1s|2|SEI;Sonic|.1|1|1s|2|S;Hyperliquid L1|.1|1|1s|2.5|HYPE;Base|.15|1|2s|2;Monad|.15|1|1s|2.5;Unichain|.15|1|1s|2;Polygon|.15|1|3s|2;Plasma|.15|1|2s|2.5;Optimism|.2|1|2s|2;Arbitrum|.25|1|1s|2;Binance|.25|1|3s|2|BNB;Avalanche|.35|2|2s|3|AVAX;Tron|1.5|3|3s|2|TRX;Bitcoin|8|4|10m|0|BTC;Ethereum|12|4|15s|0'.split(';').map((s)=>{const p=s.split('|');return[p[0],[+p[1],TIERS[+p[2]],'~'+p[3],+p[4],p[5]==='BTC'?'BTC':p[5]==='TRX'?'USDT/TRX':'USDC/'+(p[5]||'WETH')]];}));
const cl=(v,a,b)=>v<a?a:v>b?b:v,r4=(v)=>RD(v*1e4)/1e4,r2=(v)=>RD(v*100)/100,O=()=>Object.create(null),AB=Math.abs;
const qnt=(s,q)=>{if(!s.length)return 0;const p=(s.length-1)*q,l=p|0,h=Math.ceil(p);return l===h?s[l]:s[l]+(s[h]-s[l])*(p-l);};
const med=(a)=>a.length?qnt(a.slice().sort((x,y)=>x-y),.5):0,dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const excl=(p)=>p.category&&EXCL.has(p.category)?'Category: '+p.category:VER.test(p.name)?'Versioned suffix':WRAP.test(p.name)?'Wrapped/staked':EXCH.test(p.name)?'Exchange prefix':null;
const fU=(n)=>n>=1e9?`$${(n/1e9).toFixed(2)}B`:n>=1e6?`$${(n/1e6).toFixed(1)}M`:n>=1e3?`$${RD(n/1e3)}K`:`$${RD(n)}`;
const PN={'sentora-curator':'Sentora','polymarket-international':'Polymarket','cian-yield-layer':'CIAN','defi-saver-asset-management':'DeFi Saver','mellow-core':'Mellow','ipor-fusion':'IPOR','solv-strategies':'SOLV','circle-gateway':'Circle','usdcx':'Circle'};
const byDt=(g)=>(a,b)=>(g(a).listed_at||'2020-01-01').localeCompare(g(b).listed_at||'2020-01-01')||g(a).slug.localeCompare(g(b).slug);
const zSt=(rX,n,q)=>{const mn=Array.from({length:q},(_,j)=>rX.reduce((s,r)=>s+r[j],0)/n);return[mn,Array.from({length:q},(_,j)=>Math.sqrt(rX.reduce((s,r)=>s+(r[j]-mn[j])**2,0)/n)||1)];};

function partitionUniverse(snap){
const asOf=Date.parse(snap.as_of+'T00:00:00Z'),fl=snap.floor_usd,wl=new Set(snap.watchlist||[]),ct={watchlist:[],early:[],parent_inferred:[],excluded:[],live:[]},vP=[],oS=[];
for(const p of snap.protocols){
const hT=Boolean(p.gecko_id||p.symbol||p.mcap_usd>0),rs=excl(p),ms=p.listed_at?Date.parse(p.listed_at+'T00:00:00Z'):NaN;
const r={...p,category:p.category||'Uncategorized',chains:Array.isArray(p.chains)?p.chains.slice():[],age_days:Number.isFinite(ms)?MX(0,RD((asOf-ms)/864e5)):null,exclude_reason:rs,in_watchlist:wl.has(p.slug),cohort:''};
if(hT){r.cohort='live';ct.live.push(r);if(!rs&&r.tvl_usd>0){oS.push({rec:r,y:1});if(r.mcap_usd>0)vP.push(r);}}
else if(r.in_watchlist){r.cohort='watchlist';ct.watchlist.push(r);oS.push({rec:r,y:0});}
else if(rs){r.cohort='excluded';ct.excluded.push(r);}
else if(r.tvl_usd>=fl){r.cohort='parent_inferred';r.exclude_reason=`Umbrella sub-protocol (${PN[r.slug]||'parentProtocol set'}; >=$50M off watchlist)`;ct.parent_inferred.push(r);}
else{r.cohort='early';ct.early.push(r);oS.push({rec:r,y:0});}
}
return{as_of:snap.as_of,floor_usd:fl,total:snap.protocols.length,cohorts:ct,valuePeers:vP,oddsSamples:oS};
}

function solve(A,b){
const n=b.length,M=A.map((r,i)=>r.concat(b[i]));
for(let c=0;c<n;c++){let pv=c;for(let r=c+1;r<n;r++)if(AB(M[r][c])>AB(M[pv][c]))pv=r;[M[c],M[pv]]=[M[pv],M[c]];const d=AB(M[c][c])<1e-12?1e-12:M[c][c];for(let r=c+1;r<n;r++){const f=M[r][c]/d;for(let k=c;k<=n;k++)M[r][k]-=f*M[c][k];}}
const x=new Array(n).fill(0);for(let r=n-1;r>=0;r--){let s=M[r][n];for(let c=r+1;c<n;c++)s-=M[r][c]*x[c];x[r]=AB(M[r][r])<1e-12?0:s/M[r][r];}return x;
}
function wlsPen(X,y,w,pen){
const p=X[0].length,A=Array.from({length:p},()=>new Array(p).fill(0)),b=new Array(p).fill(0);
for(let i=0;i<X.length;i++){const wi=w?w[i]:1;for(let j=0;j<p;j++){b[j]+=wi*X[i][j]*y[i];for(let k=j;k<p;k++)A[j][k]+=wi*X[i][j]*X[i][k];}}
for(let j=0;j<p;j++){A[j][j]+=pen[j]||0;for(let k=0;k<j;k++)A[j][k]=A[k][j];}return solve(A,b);
}
function fitHuber(X,y,d=1.345){
const pen=[0,...new Array(X[0].length-1).fill(1e-5)];let beta=wlsPen(X,y,null,pen),w=null;
for(let it=0;it<12;it++){const res=y.map((yi,i)=>yi-dot(X[i],beta)),mad=med(res.map(AB))*1.4826||1;w=res.map((r)=>{const u=AB(r)/(mad*d);return u<=1?1:1/u;});beta=wlsPen(X,y,w,pen);}
return{beta,w};
}

function fitValFold(tr,sp){
const n=tr.length,X0=tr.map((p)=>[1,LG(MX(1,p.tvl_usd))]),y=tr.map((p)=>LG(p.mcap_usd));
const b0=sp.huber?fitHuber(X0,y).beta:wlsPen(X0,y,null,[0,1e-5]),cs=O();
if(sp.catEB){const sm=O(),ct=O();tr.forEach((p,i)=>{sm[p.category]=(sm[p.category]||0)+(y[i]-dot(X0[i],b0));ct[p.category]=(ct[p.category]||0)+1;});for(const c in sm)cs[c]=sm[c]/(ct[c]+K);}
const r1=tr.map((p,i)=>y[i]-(dot(X0[i],b0)+(sp.catEB?(cs[p.category]||0):0))),rM=r1.reduce((a,b)=>a+b,0)/n,rc=sp.unreg?r1:r1.map((v)=>cl(v-rM,-2.8,2.8));
const dA=tr.filter((p)=>p.age_days!==null).map((p)=>p.age_days),mxA=dA.length?MX(...dA):1850,mdA=med(dA)||500,effA=(r)=>r.age_days!==null?r.age_days:(r.mcap_usd>0?mxA+90:mdA),aux=[];
if(sp.age)aux.push(['a',sp.unreg?1e-6:sp.lamA,(r)=>LG(1+effA(r))]);
if(sp.growth)aux.push(['g',sp.unreg?1e-6:sp.lamG,(r)=>Math.asinh(cl(r.change_7d??0,-80,150)/10)]);
if(sp.multi)aux.push(['m',sp.unreg?1e-6:sp.lamM,(r)=>r.chains.length>=2?1:0]);
let mn=[],sd=[],gm=[];
if(aux.length){const rX=tr.map((r)=>aux.map((d)=>d[2](r)));[mn,sd]=zSt(rX,n,aux.length);gm=wlsPen(rX.map((rw)=>rw.map((v,j)=>(v-mn[j])/sd[j])),rc,null,aux.map((d)=>d[1]));}
return{beta:b0,gamma:gm,pr(r){
const tL=b0[0]+b0[1]*LG(MX(1,r.tvl_usd)),cL=sp.catEB?(cs[r.category]||0):0;let gL=0,aL=0,mL=0;
aux.forEach((d,j)=>{const c=gm[j]*((d[2](r)-mn[j])/sd[j]);if(d[0]==='g')gL=c;else if(d[0]==='a')aL=c;else mL=c;});
return{tot:tL+cL+gL+aL+mL,tL,cL,gL,aL,mL};
}};
}

function fitValueModel(peers){
const n=peers.length,act=peers.map((p)=>LG(p.mcap_usd)),yM=act.reduce((a,b)=>a+b,0)/n,fold=new Array(n);
peers.map((_,i)=>({i,y:act[i]})).sort((a,b)=>a.y-b.y||a.i-b.i).forEach((o,rk)=>{fold[o.i]=rk%5;});
const chr=peers.slice().sort(byDt((x)=>x)),oCut=(n*.7)|0,oTr=chr.slice(0,oCut),oTe=chr.slice(oCut),trM=oTr.reduce((s,p)=>s+LG(p.mcap_usd),0)/oTr.length,oAct=oTe.map((p)=>LG(p.mcap_usd));
const sc=(ys,ps,m)=>{let se=0,st=0;for(let i=0;i<ys.length;i++){se+=(ys[i]-ps[i])**2;st+=(ys[i]-m)**2;}return{rmse:r4(Math.sqrt(se/ys.length)),r2:r4(st>0?1-se/st:0)};};
const pkV=(a,b,o)=>({loo_rmse:a.rmse,loo_r2:a.r2,cv5_rmse:b.rmse,cv5_r2:b.r2,oot_rmse:o.rmse,oot_r2:o.r2});
const ev=(sp)=>{
const lo=peers.map((p,i)=>fitValFold(peers.filter((_,j)=>j!==i),sp).pr(p).tot),c5=new Array(n);
for(let f=0;f<5;f++){const m=fitValFold(peers.filter((_,j)=>fold[j]!==f),sp);for(let j=0;j<n;j++)if(fold[j]===f)c5[j]=m.pr(peers[j]).tot;}
const mO=fitValFold(oTr,sp);return{...pkV(sc(act,lo,yM),sc(act,c5,yM),sc(oAct,oTe.map((p)=>mO.pr(p).tot),trM)),res:act.map((v,i)=>v-lo[i])};
};
const mkB=(label,term,fn)=>{const l=sc(act,peers.map(fn),yM);return{label,term,...pkV(l,l,sc(oAct,oTe.map(fn),trM)),kept:false};};
let bP={lamA:110,lamG:280,lamM:260},bObj=1e9;
for(const[lamA,lamG,lamM]of[[90,180,200],[110,280,260],[120,340,300]]){const t=ev({huber:true,catEB:true,age:true,growth:true,multi:true,lamA,lamG,lamM});if(t.loo_rmse+t.cv5_rmse<bObj){bObj=t.loo_rmse+t.cv5_rmse;bP={lamA,lamG,lamM};}}
const strip=({res:_r,...rest})=>rest,mkA=(label,term,sp,kept=true)=>({label,term,...strip(ev(sp)),kept}),sp={huber:true,catEB:true,age:true,growth:true,multi:true,...bP},best=ev(sp);
const ablation=[mkB('Flat 0.25 * TVL','flat',(p)=>LG(MX(1,.25*p.tvl_usd))),mkB('Starter (0.25*TVL*g*age)','starter',(p)=>LG(MX(1,.25*p.tvl_usd*(1+cl(p.change_7d??0,-50,100)/200)*(.8+.4*Math.min(1,(p.age_days??180)/730))))),mkA('Unreg. OLS (5 Terms)','unreg',{huber:false,catEB:true,age:true,growth:true,multi:true,unreg:true},false),mkA('Base OLS: ln(TVL)','base',{huber:false,catEB:false}),mkA('+ Huber IRLS','huber',{huber:true,catEB:false}),mkA('+ Category EB (k=8)','catEB',{huber:true,catEB:true}),mkA(`+ Ridge Age (${bP.lamA})`,'age',{huber:true,catEB:true,age:true,...bP}),mkA(`+ Ridge 7d Flow (${bP.lamG})`,'growth',{huber:true,catEB:true,age:true,growth:true,...bP}),{label:`+ Ridge Multi-Chain (${bP.lamM})`,term:'multi',...strip(best),kept:true}];
const fit=fitValFold(peers,sp),sR=best.res.slice().sort((a,b)=>a-b),q10=qnt(sR,.1),q90=qnt(sR,.9),cR=Object.create(null),gM=med(peers.map((p)=>{const rt=p.mcap_usd/p.tvl_usd;(cR[p.category]||=[]).push(rt);return rt;}));
return{spec:sp,beta:fit.beta.map(r4),gamma:fit.gamma.map(r4),ridge_lambda:bP,conformal_q10:r4(q10),conformal_q90:r4(q90),conformal_mult_lo:r4(EX(q10)),conformal_mult_hi:r4(EX(q90)),peer_count:n,oot_train_count:oTr.length,oot_test_count:oTe.length,oot_cutoff:oTr[oTr.length-1].listed_at,global_median_ratio:r4(gM),...strip(best),ablation,
predict(rec){const o=fit.pr(rec),imp=cl(RD(EX(o.tot)),1,1e14),cp=cR[rec.category]||[];return{implied_value_usd:imp,implied_p10_usd:MX(1,RD(EX(o.tot+q10))),implied_p90_usd:MX(imp,RD(EX(o.tot+q90))),tvl_base_usd:MX(1,RD(EX(o.tL))),category_mult:r4(EX(o.cL)),growth_mult:r4(EX(o.gL)),maturity_mult:r4(EX(o.aL)),chain_mult:r4(EX(o.mL)),peer_count:cp.length,peer_median_ratio:r4(cp.length?med(cp):gM)};}};
}

const sig=(z)=>z>30?1-1e-13:z<-30?1e-13:1/(1+EX(-z));
function clsScore(ys,ps){
let br=0,ll=0,pos=0,neg=0,rs=0;ys.forEach((y,i)=>{const p=cl(ps[i],1e-6,1-1e-6);br+=(y-p)**2;ll-=y*LG(p)+(1-y)*LG(1-p);});
const pr=ys.map((y,i)=>[ps[i],y]).sort((a,b)=>a[0]-b[0]);
for(let i=0;i<pr.length;){let j=i;while(j<pr.length&&pr[j][0]===pr[i][0])j++;const av=(i+1+j)/2;for(let k=i;k<j;k++)if(pr[k][1]){pos++;rs+=av;}else neg++;i=j;}
return{brier:r4(br/ys.length),logloss:r4(ll/ys.length),auc:r4(pos&&neg?(rs-pos*(pos+1)/2)/(pos*neg):.5)};
}
function fitLogitFold(tr,sp){
const n=tr.length,cP=O(),cC=O(),ages=[];let pT=0;
for(const s of tr){if(s.rec.age_days!==null)ages.push(s.rec.age_days);pT+=s.y;cP[s.rec.category]=(cP[s.rec.category]||0)+s.y;cC[s.rec.category]=(cC[s.rec.category]||0)+1;}
const aM=med(ages)||365,prior=cl(pT/MX(1,n),.05,.95),pL=LG(prior/(1-prior)),cLO=O();
for(const c in cC){const pr=cl((cP[c]+K*prior)/(cC[c]+K),.05,.95);cLO[c]=LG(pr/(1-pr))-pL;}
const feats=['age','tvl','growth','catEB','chains'].filter((k)=>sp[k]);
const raw=(r)=>feats.map((f)=>f==='age'?LG(1+(r.age_days??aM)):f==='tvl'?LG(MX(1,r.tvl_usd)):f==='growth'?cl(r.change_7d??0,-50,100)/100:f==='catEB'?(cLO[r.category]||0):LG(1+MX(1,r.chains.length)));
const rX=tr.map((s)=>raw(s.rec)),[mn,sd]=zSt(rX,n,feats.length),X=rX.map((rv)=>[1].concat(rv.map((v,j)=>(v-mn[j])/sd[j]))),d=feats.length+1,w=new Array(d).fill(0);w[0]=pL;
for(let it=0;it<12;it++){
const g=new Array(d).fill(0),H=Array.from({length:d},()=>new Array(d).fill(0));
for(let i=0;i<n;i++){const xr=X[i],pr=sig(dot(xr,w)),e=pr-tr[i].y,wt=MX(1e-5,pr*(1-pr));for(let j=0;j<d;j++){g[j]+=e*xr[j];for(let k=j;k<d;k++)H[j][k]+=wt*xr[j]*xr[k];}}
for(let j=0;j<d;j++){if(j>0){g[j]+=1.2*w[j];H[j][j]+=1.2;}else H[0][0]+=1e-6;for(let k=0;k<j;k++)H[j][k]=H[k][j];}
const st=solve(H,g);let mx=0;for(let j=0;j<d;j++){w[j]-=st[j];mx=MX(mx,AB(st[j]));}if(mx<1e-6)break;
}
return{w,feats,mn,sd,prior,raw};
}
function fitOddsModel(sm){
const n=sm.length,ys=sm.map((s)=>s.y),chr=sm.slice().sort(byDt((x)=>x.rec)),oCut=(n*.7)|0,oTr=chr.slice(0,oCut),oTe=chr.slice(oCut),oYs=oTe.map((s)=>s.y);
const pred=(m,r)=>{const rv=m.raw(r);let z=m.w[0];const drivers=m.feats.map((feature,j)=>{const d=r4(m.w[j+1]*((rv[j]-m.mn[j])/m.sd[j]));z+=d;return{feature,delta_logit:d};});const prob=sig(z),pct=cl(RD(prob*100),1,99);return{prob,pct,tier:pct>=65?'High':pct>=40?'Moderate':'Early',drivers};};
const ev=(sp)=>{
const c5=new Array(n),lo=sm.map((s,i)=>pred(fitLogitFold(sm.filter((_,j)=>j!==i),sp),s.rec).prob);
for(let f=0;f<5;f++){const m=fitLogitFold(sm.filter((_,i)=>i%5!==f),sp);for(let i=f;i<n;i+=5)c5[i]=pred(m,sm[i].rec).prob;}
const mO=fitLogitFold(oTr,sp),a=clsScore(ys,lo),b=clsScore(ys,c5),o=clsScore(oYs,oTe.map((s)=>pred(mO,s.rec).prob)),isP=!sp.age&&!sp.tvl&&!sp.growth&&!sp.catEB&&!sp.chains;
return{loo_logloss:a.logloss,loo_brier:a.brier,loo_auc:isP?.5:a.auc,cv5_logloss:b.logloss,cv5_brier:b.brier,cv5_auc:isP?.5:b.auc,oot_logloss:o.logloss,oot_brier:o.brier,oot_auc:isP?.5:o.auc,lo};
};
let sp={age:false,tvl:false,growth:false,catEB:false,chains:false},best=ev(sp);
const strip=({lo:_l,...r})=>r,ablation=[{label:'Base Rate Prior',term:'prior',...strip(best),kept:true}];
for(const[k,label]of[['age','+ Age ln(1+d)'],['tvl','+ Scale ln(TVL)'],['growth','+ 7d Growth'],['catEB','+ Category EB'],['chains','+ Chain Breadth']]){const t={...sp,[k]:true},e=ev(t),kept=e.loo_logloss<best.loo_logloss-5e-4&&e.cv5_logloss<best.cv5_logloss-5e-4;ablation.push({label,term:k,...strip(e),kept});if(kept){sp=t;best=e;}}
const pairs=best.lo.map((p,i)=>[p,ys[i]]).sort((a,b)=>a[0]-b[0]),reliability_bins=[];let ece=0;
for(let b=0;b<5;b++){const sl=pairs.slice((b*n/5)|0,((b+1)*n/5)|0),cnt=sl.length,pm=sl.reduce((s,x)=>s+x[0],0)/cnt,om=sl.reduce((s,x)=>s+x[1],0)/cnt;ece+=(cnt/n)*AB(pm-om);reliability_bins.push({bin:b+1,count:cnt,pred_pct:r2(pm*100),obs_pct:r2(om*100)});}
const fit=fitLogitFold(sm,sp);
return{spec:sp,sample_count:n,live_count:sm.filter((s)=>s.y===1).length,pre_count:sm.filter((s)=>!s.y).length,oot_train_count:oTr.length,oot_test_count:oTe.length,oot_cutoff:oTr[oTr.length-1].rec.listed_at,prior_pct:r2(fit.prior*100),...strip(best),loo_ece:r4(ece),reliability_bins,ablation,predict:(r)=>pred(fit,r)};
}

const ACT={cur:'curated vault',dex:'LP + swaps',lend:'supply + borrow',perp:'maker + vault LP',rwa:'RWA mint/hold',yld:'yield vault',pred:'hedged orders'};
const CAD={cur:'rebalance biweekly',dex:'weekly swaps & re-range',lend:'health >1.8 biweekly',perp:'weekly maker volume',rwa:'hold epochs & 20% LP',yld:'roll epochs biweekly',pred:'3-5 hedged positions'};
const CMAP={'Risk Curators':'cur','Onchain Capital Allocator':'cur',Dexs:'dex','Liquidity Manager':'dex',Lending:'lend',CDP:'lend','CDP Manager':'lend',Derivatives:'perp','Basis Trading':'perp',RWA:'rwa',Yield:'yld','Yield Aggregator':'yld','Leveraged Farming':'yld','Prediction Market':'pred'};

function computeFarmEconomics(rec,val,oddsPct,oc){
const rCh=(rec.chains.length?rec.chains:['Ethereum']).map((c)=>[c,CHAINS[c]||DEF_CH]).sort((a,b)=>a[1][0]-b[1][0]||(a[0]<b[0]?-1:1));
const[ch,[txG,tier,conf,br,pair]]=rCh[0],alt=rCh.length>1?rCh[1][0]:null,tvl=rec.tvl_usd;
const lg=tvl>=300e6,md=tvl>=50e6&&!lg,cap=oc>0?oc:(lg?1e4:md?4e3:1500),capL=lg?'$5k-$15k':md?'$2.5k-$6k':'$1k-$2.5k';
const hor=oddsPct>=65?45:oddsPct>=40?60:90,setup=(rec.category==='RWA'?18:rec.category==='Derivatives'?15:10)+5,wkM=CMAP[rec.category]==='perp'?10:5,hrs=r2((setup+wkM*(hor/7))/60);
const gas=r2(br*2+txG*(3+MX(3,RD(hor/14)))),cost=r2(gas+cap*.01*(hor/365)),sh=.6*(cap/(tvl+cap))+.4*(cl(Math.sqrt(cap/2000),.35,2.8)/MX(500,Math.pow(tvl/1e6,.62)*380));
const prob=oddsPct/100,gEv=prob*(.25*val.implied_value_usd*sh),net_ev_usd=RD(gEv-cost),net_p10_usd=RD(prob*(.25*val.implied_p10_usd*sh)-cost),dollars_per_hr=r2(net_ev_usd/MX(.25,hrs));
const c7=rec.change_7d,out=c7!==null&&c7<=-15,verdict=out?'WAIT — 7D OUTFLOW':((gas>=18&&(gas>gEv*.32||net_ev_usd<=0))||net_ev_usd<=0)?'GAS-GATED':(net_p10_usd>0&&dollars_per_hr>=35&&tvl<450e6)?'FARM NOW':'SIZE-CAPPED';
const exit_rule=out?`ACTIVE GUARD: 7d TVL fell ${c7.toFixed(1)}% (<=-15% limit); pause & test $50 ${ch} exit.`:`Exit on ${ch} (~$${txG<.5?txG.toFixed(2):RD(txG)} gas) if 7d TVL <= -15% (now ${c7===null?'n/a':(c7>=0?'+':'')+c7.toFixed(1)+'%'}), util >92%, or snapshot locks.`;
return{ch,alt,tier,conf,pair,txG,gas,cost,cap,capL,setup,wkM,hrs,hor,net_ev_usd,net_p10_usd,dollars_per_hr,verdict,out,exit_rule};
}

function buildFarmPlan(rec,val,oddsPct){
const e=computeFarmEconomics(rec,val,oddsPct,0),ck=CMAP[rec.category],gS=e.txG<.5?`~$${e.txG.toFixed(2)}/tx`:`~$${RD(e.txG)}/tx`,gL=`$${MX(1,RD(e.gas))} gas`;
const bv=(e.cap/MX(1,rec.tvl_usd))*1e4,bps=bv<.01?'<0.01 bps':bv<1?`${bv.toFixed(2)} bps`:`${bv.toFixed(1)} bps`,sg=(v)=>`${v>=0?'+':'-'}${fU(AB(v))}`;
return{verdict:e.verdict,net_ev_usd:e.net_ev_usd,net_p10_usd:e.net_p10_usd,dollars_per_hr:e.dollars_per_hr,exit_rule:e.exit_rule,
farm_steps:[
`Route ${e.capL} (ref ${fU(e.cap)} ${e.pair}) to ${e.ch} (${e.tier}: ${gS}, ${e.conf}${e.alt?`, alt ${e.alt}`:''}; ${gL}, ~5m).`,
`Deploy ${fU(e.cap)} into ${rec.name} ${ACT[ck]||`core ${rec.category} pool`} on ${e.ch} (${gS}, ~${e.setup-5}m) for ~${bps} of ${fU(rec.tvl_usd)} TVL.`,
`${e.alt?`Split 20% on ${e.alt}; `:''}${CAD[ck]||'compound biweekly'} on ${rec.name} (~${e.wkM}m/wk, ${gS}) over ${e.hor}d (${e.hrs}h).`,
`Verdict [${e.verdict}] (${rec.age_days===null?'n/a':rec.age_days+'d'}, ${oddsPct}% odds): Net EV ${sg(e.net_ev_usd)} (${e.dollars_per_hr>=0?'+':'-'}$${AB(e.dollars_per_hr).toFixed(0)}/hr; P10 ${sg(e.net_p10_usd)} after $${e.cost.toFixed(0)} cost).`,
`Exit: ${e.exit_rule} (~${e.setup}m + ${e.wkM}m/wk, cap ${e.capL}).`
],
farm_meta:{...e,gLbl:`~$${e.gas.toFixed(e.gas<10?1:0)}`,tags:[['Route',gL,'~5m'],['Deploy',gS,`~${e.setup-5}m`],['Cadence',gS,`~${e.wkM}m/wk`],[e.verdict,`$${e.cost.toFixed(0)} cost`,`${e.hor}d (${e.hrs}h)`],['Exit','<=-15% 7d',`~${e.setup}m`]]}};
}

function buildRadar(snap){
const part=partitionUniverse(snap),vM=fitValueModel(part.valuePeers),oM=fitOddsModel(part.oddsSamples),ct=part.cohorts;
const rows=ct.watchlist.concat(ct.early).map((r)=>{const v=vM.predict(r),o=oM.predict(r),{gecko_id:_g,symbol:_s,mcap_usd:_m,exclude_reason:_e,...b}=r;return{...b,rank:0,...v,token_odds_pct:o.pct,odds_tier:o.tier,odds_drivers:o.drivers,odds_weighted_ev_usd:RD(v.implied_value_usd*o.pct/100),...buildFarmPlan(r,v,o.pct)};}).sort((a,b)=>b.implied_value_usd-a.implied_value_usd||b.tvl_usd-a.tvl_usd||(a.slug<b.slug?-1:1));
rows.forEach((r,i)=>{r.rank=i+1;});
const set_aside=ct.parent_inferred.concat(ct.excluded).sort((a,b)=>a.cohort!==b.cohort?(a.cohort==='parent_inferred'?-1:1):b.tvl_usd-a.tvl_usd),vC={'FARM NOW':0,'SIZE-CAPPED':0,'WAIT — 7D OUTFLOW':0,'GAS-GATED':0};
rows.forEach((r)=>{vC[r.verdict]=(vC[r.verdict]||0)+1;});
const{predict:_v,...value}=vM,{predict:_o,...odds}=oM;
return{meta:{as_of:snap.as_of,floor_usd:snap.floor_usd,total_protocols:part.total,counts:{watchlist:ct.watchlist.length,early:ct.early.length,ranked:rows.length,parent_inferred:ct.parent_inferred.length,excluded:ct.excluded.length,set_aside:set_aside.length,live:ct.live.length,live_valued:ct.live.filter((x)=>x.mcap_usd>0).length,live_peers:part.valuePeers.length},verdicts:vC},model_evidence:{value,odds},rows,set_aside,live_benchmarks:ct.live.slice().sort((a,b)=>(b.mcap_usd||0)-(a.mcap_usd||0)||b.tvl_usd-a.tvl_usd),scatter_peers:part.valuePeers.map((p)=>({slug:p.slug,name:p.name,symbol:p.symbol,category:p.category,tvl_usd:p.tvl_usd,mcap_usd:p.mcap_usd,ratio:r4(p.mcap_usd/p.tvl_usd)}))};
}

function recomputeSandbox(data,opts){
const{capitalUsd:cU=0,slopeDelta:sD=0,catWeight:cW=1,growthWeight:gW=1,ageWeight:aW=1}=opts||{},LM=(x)=>LG(MX(.05,x));
const out=data.rows.map((r)=>{const dL=sD*(LG(MX(1,r.tvl_usd))-LG(50e6))+LM(r.category_mult)*(cW-1)+LM(r.growth_mult)*(gW-1)+LM(r.maturity_mult)*(aW-1),sv=dL?cl(RD(r.implied_value_usd*EX(dL)),1,1e14):r.implied_value_usd,p1=dL?MX(1,RD(r.implied_p10_usd*EX(dL))):r.implied_p10_usd,ec=computeFarmEconomics(r,{implied_value_usd:sv,implied_p10_usd:p1},r.token_odds_pct,cU);return{slug:r.slug,name:r.name,category:r.category,base_rank:r.rank,base_val:r.implied_value_usd,sim_val:sv,sim_p10:p1,sim_p90:dL?MX(sv,RD(r.implied_p90_usd*EX(dL))):r.implied_p90_usd,delta_pct:r2(((sv-r.implied_value_usd)/r.implied_value_usd)*100),net_ev_usd:ec.net_ev_usd,net_p10_usd:ec.net_p10_usd,dollars_per_hr:ec.dollars_per_hr,verdict:ec.verdict,cap:ec.cap};}).sort((a,b)=>b.sim_val-a.sim_val||a.base_rank-b.base_rank);
out.forEach((o,i)=>{o.sim_rank=i+1;o.rank_shift=o.base_rank-o.sim_rank;});return out;
}

const api={partitionUniverse,fitHuber,fitValueModel,fitOddsModel,computeFarmEconomics,buildFarmPlan,buildRadar,recomputeSandbox};
root.RadarModel=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:window);
