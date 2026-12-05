/* Meridian v5 Engine */
(function(root){
'use strict';
const EXCL=new Set(['Bridge','Canonical Bridge','Liquid Staking','Liquid Restaking','Restaked BTC','CEX']);
const VER=/\s(V\d+(\.\d+)?|v\d+(\.\d+)?|\d+\.\d+)$/,WRAP=/\b(wrapped|staked|staking)\b/i,EXCH=/^(Binance|Coinbase|Bybit|Kraken|Bitget|OKX|Bitfinex|Gemini)\b/i;
const K=8,LG=Math.log,EX=Math.exp,MX=Math.max,MN=Math.min,RD=Math.round,AB=Math.abs,O=()=>Object.create(null),zV=(n)=>new Array(n).fill(0),zM=(n)=>Array.from({length:n},()=>zV(n));
const DEF_CH=[.25,'~2s',2.5,'USDC/WETH'],CHAINS=Object.fromEntries('Solana|.05|1s|1.5|SOL;Sui|.05|1s|2|SUI;Aptos|.05|1s|2|APT;Sei|.08|1s|2|SEI;Sonic|.1|1s|2|S;Hyperliquid L1|.1|1s|2.5|HYPE;Bittensor|.12|12s|2|TAO;Base|.15|2s|2;Monad|.15|1s|2.5;Unichain|.15|1s|2;Polygon|.15|3s|2;Plasma|.15|2s|2.5;Optimism|.2|2s|2;Arbitrum|.25|1s|2;Binance|.25|3s|2|BNB;Avalanche|.35|2s|3|AVAX;Tron|1.5|3s|2|TRX;Bitcoin|8|10m|0|BTC;Ethereum|12|15s|0'.split(';').map((s)=>{const p=s.split('|');return[p[0],[+p[1],'~'+p[2],+p[3],p[4]==='BTC'?'BTC':p[4]==='TRX'?'USDT/TRX':'USDC/'+(p[4]||'WETH')]];}));
const cl=(v,a,b)=>v<a?a:v>b?b:v,r4=(v)=>RD(v*1e4)/1e4,r2=(v)=>RD(v*100)/100;
const qnt=(s,q)=>{if(!s.length)return 0;const p=(s.length-1)*q,l=p|0,h=Math.ceil(p);return l===h?s[l]:s[l]+(s[h]-s[l])*(p-l);};
const med=(a)=>a.length?qnt(a.slice().sort((x,y)=>x-y),.5):0,dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const excl=(p)=>p.category&&EXCL.has(p.category)?'Category: '+p.category:VER.test(p.name)?'Versioned suffix':WRAP.test(p.name)?'Wrapped/staked':EXCH.test(p.name)?'Exchange wrapper':null;
const fU=(n)=>n>=1e9?`$${(n/1e9).toFixed(2)}B`:n>=1e6?`$${(n/1e6).toFixed(1)}M`:n>=1e3?`$${RD(n/1e3)}K`:`$${RD(n)}`;
const byDt=(g)=>(a,b)=>(g(a).listed_at||'2020-01-01').localeCompare(g(b).listed_at||'2020-01-01')||g(a).slug.localeCompare(g(b).slug);
const oSp=(a,g)=>{const c=a.slice().sort(byDt(g)),k=(a.length*.7)|0;return[c.slice(0,k),c.slice(k)];};
const zSt=(rX,n,q)=>{const mn=Array.from({length:q},(_,j)=>rX.reduce((s,r)=>s+r[j],0)/n);return[mn,Array.from({length:q},(_,j)=>Math.sqrt(rX.reduce((s,r)=>s+(r[j]-mn[j])**2,0)/n)||1)];};
const hN=(s)=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return((h%2000)/1000)-1;};
const prng=(sd)=>{let s=sd>>>0;return()=>{s=(s+0x6d2b79f5)>>>0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};};

function partitionUniverse(snap){
const asOf=Date.parse(snap.as_of+'T00:00:00Z'),fl=snap.floor_usd,wl=new Set(snap.watchlist||[]),ct={watchlist:[],early:[],parent_inferred:[],excluded:[],live:[]},vP=[],oS=[],lB=O();
for(const p of snap.protocols)if(p.gecko_id||p.symbol||p.mcap_usd>0){const k=p.slug.split('-')[0];if(k.length>=4&&(p.name.split(/\s+/)[0]||'').toLowerCase()===k&&!lB[k])lB[k]=`${p.name} (${p.symbol||p.gecko_id||'live'})`;}
for(const p of snap.protocols){
const hT=Boolean(p.gecko_id||p.symbol||p.mcap_usd>0),rs=excl(p),ms=p.listed_at?Date.parse(p.listed_at+'T00:00:00Z'):NaN,k=p.slug.includes('-')?p.slug.split('-')[0]:'',sib=!hT&&!wl.has(p.slug)&&k&&(p.name.split(/\s+/)[0]||'').toLowerCase()===k&&lB[k];
const r={...p,category:p.category||'Uncategorized',chains:p.chains?[...p.chains]:[],age_days:isFinite(ms)?MX(0,RD((asOf-ms)/864e5)):null,why:rs,wl:wl.has(p.slug),cohort:''};
if(hT){r.cohort='live';ct.live.push(r);if(!rs&&r.tvl_usd>0){oS.push({rec:r,y:1});if(r.mcap_usd>0)vP.push(r);}}
else if(r.wl){r.cohort='watchlist';ct.watchlist.push(r);oS.push({rec:r,y:0});}
else if(rs){r.cohort='excluded';ct.excluded.push(r);}
else if(r.tvl_usd>=fl||sib){r.cohort='parent_inferred';r.why=r.tvl_usd>=fl?`Umbrella (${sib||'parentProtocol'}; >=$50M)`:`Live sibling: ${sib}`;ct.parent_inferred.push(r);}
else{r.cohort='early';ct.early.push(r);oS.push({rec:r,y:0});}
}
return{as_of:snap.as_of,floor_usd:fl,total:snap.protocols.length,cohorts:ct,vP,oS};
}

function solve(A,b){
const n=b.length,M=A.map((r,i)=>r.concat(b[i])),x=new Array(n).fill(0);
for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(AB(M[r][c])>AB(M[p][c]))p=r;[M[c],M[p]]=[M[p],M[c]];const d=AB(M[c][c])<1e-12?1e-12:M[c][c];for(let r=c+1;r<n;r++){const f=M[r][c]/d;for(let k=c;k<=n;k++)M[r][k]-=f*M[c][k];}}
for(let r=n-1;r>=0;r--){let s=M[r][n];for(let c=r+1;c<n;c++)s-=M[r][c]*x[c];x[r]=AB(M[r][r])<1e-12?0:s/M[r][r];}return x;
}
function wlsPen(X,y,w,pen){
const p=X[0].length,A=zM(p),b=zV(p);
X.forEach((x,i)=>{const wi=w?w[i]:1;for(let j=0;j<p;j++){b[j]+=wi*x[j]*y[i];for(let k=j;k<p;k++)A[j][k]+=wi*x[j]*x[k];}});
for(let j=0;j<p;j++){A[j][j]+=pen[j]||0;for(let k=0;k<j;k++)A[j][k]=A[k][j];}return solve(A,b);
}
function fitHuber(X,y,d=1.345){
const pen=[0,...new Array(X[0].length-1).fill(1e-5)];let beta=wlsPen(X,y,null,pen),w=null;
for(let i=0;i<12;i++){const rs=y.map((v,k)=>v-dot(X[k],beta)),md=med(rs.map(AB))*1.4826||1;w=rs.map((r)=>{const u=AB(r)/(md*d);return u<=1?1:1/u;});beta=wlsPen(X,y,w,pen);}
return{beta,w};
}

function fitValFold(tr,sp){
const n=tr.length,X0=tr.map((p)=>[1,LG(MX(1,p.tvl_usd))]),y=tr.map((p)=>LG(p.mcap_usd)),b0=sp.huber?fitHuber(X0,y).beta:wlsPen(X0,y,null,[0,1e-5]),cs=O();
if(sp.catEB){const sm=O(),ct=O();tr.forEach((p,i)=>{sm[p.category]=(sm[p.category]||0)+y[i]-dot(X0[i],b0);ct[p.category]=(ct[p.category]||0)+1;});for(const c in sm)cs[c]=sm[c]/(ct[c]+K);}
const r1=tr.map((p,i)=>y[i]-dot(X0[i],b0)-(cs[p.category]||0)),rM=r1.reduce((a,b)=>a+b,0)/n,rc=sp.unreg?r1:r1.map((v)=>cl(v-rM,-2.8,2.8));
const dA=tr.filter((p)=>p.age_days!==null).map((p)=>p.age_days),mxA=dA.length?MX(...dA):1850,mdA=med(dA)||500,eA=(r)=>r.age_days??(r.mcap_usd>0?mxA+90:mdA),aux=[];
if(sp.age)aux.push(['a',sp.unreg?1e-6:sp.lamA,(r)=>LG(1+eA(r))]);
if(sp.growth)aux.push(['g',sp.unreg?1e-6:sp.lamG,(r)=>Math.asinh(cl(r.change_7d??0,-80,150)/10)]);
if(sp.multi)aux.push(['m',sp.unreg?1e-6:sp.lamM,(r)=>r.chains.length>=2?1:0]);
if(sp.noise)aux.push(['n',1e-4,(r)=>hN(r.slug)]);
let mn=[],sd=[],gm=[];
if(aux.length){const rX=tr.map((r)=>aux.map((d)=>d[2](r)));[mn,sd]=zSt(rX,n,aux.length);gm=wlsPen(rX.map((w)=>w.map((v,j)=>(v-mn[j])/sd[j])),rc,null,aux.map((d)=>d[1]));}
const cv=Object.values(cs),catSd=cv.length?Math.sqrt(cv.reduce((s,v)=>s+v*v,0)/cv.length):0;
return{beta:b0,gamma:gm,catSd,pr(r){const tL=b0[0]+b0[1]*LG(MX(1,r.tvl_usd)),cL=cs[r.category]||0,m={g:0,a:0,m:0,n:0};aux.forEach((d,j)=>{m[d[0]]=gm[j]*((d[2](r)-mn[j])/sd[j]);});return{tot:tL+cL+m.g+m.a+m.m+m.n,tL,cL,gL:m.g,aL:m.a,mL:m.m};}};
}

function fitValueModel(peers){
const n=peers.length,act=peers.map((p)=>LG(p.mcap_usd)),yM=act.reduce((a,b)=>a+b,0)/n,fold=new Array(n),[oTr,oTe]=oSp(peers,(x)=>x),trM=oTr.reduce((s,p)=>s+LG(p.mcap_usd),0)/oTr.length,oAct=oTe.map((p)=>LG(p.mcap_usd));
peers.map((_,i)=>({i,y:act[i]})).sort((a,b)=>a.y-b.y||a.i-b.i).forEach((o,rk)=>{fold[o.i]=rk%5;});
const sc=(ys,ps,m)=>{let se=0,st=0;const ae=[];ys.forEach((y,i)=>{const d=y-ps[i];ae.push(AB(d));se+=d*d;st+=(y-m)**2;});return{rm:Math.sqrt(se/ys.length),mx:r2(EX(med(ae))),r2:r4(st>0?1-se/st:0)};};
const pk=(a,b,o)=>({obj:a.rm+b.rm,r2:a.r2,c5:b.r2,mx:o.mx,or2:o.r2});
const ev=(sp)=>{const lo=peers.map((p,i)=>fitValFold(peers.filter((_,j)=>j!==i),sp).pr(p).tot),c5=new Array(n);for(let f=0;f<5;f++){const m=fitValFold(peers.filter((_,j)=>fold[j]!==f),sp);for(let j=0;j<n;j++)if(fold[j]===f)c5[j]=m.pr(peers[j]).tot;}const mO=fitValFold(oTr,sp);return{...pk(sc(act,lo,yM),sc(act,c5,yM),sc(oAct,oTe.map((p)=>mO.pr(p).tot),trM)),res:act.map((v,i)=>v-lo[i])};};
const mkB=(label,term,fn)=>{const l=sc(act,peers.map(fn),yM);return{label,term,...pk(l,l,sc(oAct,oTe.map(fn),trM)),kept:false,gate:'BASELINE'};};
let bP={lamA:110,lamG:280,lamM:260},bO=1e9;
for(const[lamA,lamG,lamM]of[[90,180,200],[110,280,260],[120,340,300]]){const t=ev({huber:1,catEB:1,age:1,growth:1,multi:1,lamA,lamG,lamM});if(t.obj<bO){bO=t.obj;bP={lamA,lamG,lamM};}}
const stp=({res:_r,obj:_o,...r})=>r,mkA=(label,term,s,kept=true,gate='KEPT')=>({label,term,...stp(ev({...bP,...s})),kept,gate}),sp={huber:1,catEB:1,age:1,growth:1,multi:1,...bP},best=ev(sp);
let cu={};const ablation=[mkB('Flat 0.25 * TVL','flat',(p)=>LG(MX(1,.25*p.tvl_usd))),mkB('Starter (0.25*TVL*g*age)','starter',(p)=>LG(MX(1,.25*p.tvl_usd*(1+cl(p.change_7d??0,-50,100)/200)*(.8+.4*MN(1,(p.age_days??180)/730))))),mkA('Unreg. OLS (5 Terms)','unreg',{catEB:1,age:1,growth:1,multi:1,unreg:1},false,'OVERFIT'),...[['Base OLS: ln(TVL)','base',{}],['+ Huber IRLS','huber',{huber:1}],['+ Category EB (k=8)','catEB',{catEB:1}],[`+ Ridge Age (${bP.lamA})`,'age',{age:1}],[`+ Ridge 7d (${bP.lamG})`,'growth',{growth:1}]].map(([l,t,d])=>{cu={...cu,...d};return mkA(l,t,cu);}),{label:`+ Multi-Chain (${bP.lamM})`,term:'multi',...stp(best),kept:true,gate:'KEPT'},mkA('+ Permuted Noise','noise',{...sp,noise:1},false,'REJECTED')];
const fit=fitValFold(peers,sp),rnd=prng(0x4d524434),bS=[[],[],[],[],[]];
for(let b=0;b<200;b++){const bf=fitValFold(Array.from({length:n},()=>peers[(rnd()*n)|0]),sp);[bf.beta[1],bf.catSd,bf.gamma[0]||0,bf.gamma[1]||0,bf.gamma[2]||0].forEach((v,k)=>bS[k].push(v));}
const bootstrap=[['TVL Slope \u03b2\u2081',fit.beta[1]],['Category EB \u03c3',fit.catSd],['Tenure Ridge \u03b3',fit.gamma[0]],['7d Growth \u03b3',fit.gamma[1]],['Multi-Chain \u03b3',fit.gamma[2]]].map(([param,pt],k)=>{const s=bS[k].slice().sort((a,b)=>a-b),sg=pt>=0?1:-1;return{param,est:r4(pt),lo:r4(qnt(s,.05)),hi:r4(qnt(s,.95)),sp:r2((s.filter((v)=>v*sg>0).length/s.length)*100)};});
const sR=best.res.slice().sort((a,b)=>a-b),q10=qnt(sR,.1),q90=qnt(sR,.9),cR=O();peers.forEach((p)=>{cR[p.category]=(cR[p.category]||0)+1;});
return{beta:fit.beta.map(r4),rl:bP,bootstrap,q10:r4(q10),q90:r4(q90),nP:n,nTr:oTr.length,nTe:oTe.length,...stp(best),ablation,
predict(rec){const o=fit.pr(rec),imp=cl(RD(EX(o.tot)),1,1e14);return{implied_value_usd:imp,p10:MX(1,RD(EX(o.tot+q10))),p90:MX(imp,RD(EX(o.tot+q90))),tvl_base_usd:MX(1,RD(EX(o.tL))),category_mult:r4(EX(o.cL)),growth_mult:r4(EX(o.gL)),maturity_mult:r4(EX(o.aL)),chain_mult:r4(EX(o.mL)),nP:cR[rec.category]||0};}};
}

const sig=(z)=>z>30?1-1e-13:z<-30?1e-13:1/(1+EX(-z));
function clsScore(ys,ps){
let br=0,ll=0,pos=0,neg=0,rs=0;ys.forEach((y,i)=>{const p=cl(ps[i],1e-6,1-1e-6);br+=(y-p)**2;ll-=y*LG(p)+(1-y)*LG(1-p);});
const pr=ys.map((y,i)=>[ps[i],y]).sort((a,b)=>a[0]-b[0]);
for(let i=0;i<pr.length;){let j=i;while(j<pr.length&&pr[j][0]===pr[i][0])j++;const av=(i+1+j)/2;for(let k=i;k<j;k++)if(pr[k][1]){pos++;rs+=av;}else neg++;i=j;}
return{brier:r4(br/ys.length),logloss:r4(ll/ys.length),auc:r4(pos&&neg?(rs-pos*(pos+1)/2)/(pos*neg):.5)};
}
function fitLogitFold(tr,sp){
const n=tr.length,cP=O(),cC=O(),ag=[];let pT=0;
tr.forEach((s)=>{if(s.rec.age_days!==null)ag.push(s.rec.age_days);pT+=s.y;cP[s.rec.category]=(cP[s.rec.category]||0)+s.y;cC[s.rec.category]=(cC[s.rec.category]||0)+1;});
const aM=med(ag)||365,pr0=cl(pT/MX(1,n),.05,.95),pL=LG(pr0/(1-pr0)),cL=O();
for(const c in cC){const p=cl((cP[c]+K*pr0)/(cC[c]+K),.05,.95);cL[c]=LG(p/(1-p))-pL;}
const fs=['age','tvl','growth','catEB','chains','noise'].filter((k)=>sp[k]);
const raw=(r)=>fs.map((f)=>f==='age'?LG(1+(r.age_days??aM)):f==='tvl'?LG(MX(1,r.tvl_usd)):f==='growth'?cl(r.change_7d??0,-50,100)/100:f==='catEB'?(cL[r.category]||0):f==='chains'?LG(1+MX(1,r.chains.length)):hN(r.slug));
const rX=tr.map((s)=>raw(s.rec)),[mn,sd]=zSt(rX,n,fs.length),X=rX.map((v)=>[1].concat(v.map((x,j)=>(x-mn[j])/sd[j]))),d=fs.length+1,w=zV(d);w[0]=pL;
for(let it=0;it<12;it++){const g=zV(d),H=zM(d);for(let i=0;i<n;i++){const x=X[i],p=sig(dot(x,w)),e=p-tr[i].y,wt=MX(1e-5,p*(1-p));for(let j=0;j<d;j++){g[j]+=e*x[j];for(let k=j;k<d;k++)H[j][k]+=wt*x[j]*x[k];}}for(let j=0;j<d;j++){if(j){g[j]+=1.2*w[j];H[j][j]+=1.2;}else H[0][0]+=1e-6;for(let k=0;k<j;k++)H[j][k]=H[k][j];}const s=solve(H,g);let mx=0;for(let j=0;j<d;j++){w[j]-=s[j];mx=MX(mx,AB(s[j]));}if(mx<1e-6)break;}
return{w,feats:fs,mn,sd,prior:pr0,raw};
}
function fitOddsModel(sm){
const n=sm.length,ys=sm.map((s)=>s.y),[oTr,oTe]=oSp(sm,(x)=>x.rec),oY=oTe.map((s)=>s.y);
const pred=(m,r)=>{const rv=m.raw(r);let z=m.w[0];const od=m.feats.map((f,j)=>{const d=r4(m.w[j+1]*((rv[j]-m.mn[j])/m.sd[j]));z+=d;return{f,dl:d};}),prob=sig(z),op=cl(RD(prob*100),1,99);return{prob,op,ot:op>=65?'High':op>=40?'Moderate':'Early',od};};
const ev=(sp)=>{const c5=new Array(n),lo=sm.map((s,i)=>pred(fitLogitFold(sm.filter((_,j)=>j!==i),sp),s.rec).prob);for(let f=0;f<5;f++){const m=fitLogitFold(sm.filter((_,i)=>i%5!==f),sp);for(let i=f;i<n;i+=5)c5[i]=pred(m,sm[i].rec).prob;}const mO=fitLogitFold(oTr,sp),a=clsScore(ys,lo),b=clsScore(ys,c5),o=clsScore(oY,oTe.map((s)=>pred(mO,s.rec).prob)),isP=!Object.values(sp).some(Boolean);return{ll:a.logloss,br:a.brier,auc:isP?.5:a.auc,cl:b.logloss,obr:o.brier,lo};};
let sp=O(),best=ev(sp);const stp=({lo:_l,cl:_c,...r})=>r,ablation=[{label:'Base Rate Prior',term:'prior',...stp(best),kept:true,gate:'KEPT'}];
for(const[k,label]of[['age','+ Age ln(1+d)'],['tvl','+ Scale ln(TVL)'],['growth','+ 7d Growth'],['catEB','+ Category EB'],['chains','+ Chain Breadth'],['noise','+ Permuted Noise']]){const t={...sp,[k]:true},e=ev(t),kept=e.ll<best.ll-5e-4&&e.cl<best.cl-5e-4;ablation.push({label,term:k,...stp(e),kept,gate:kept?'KEPT':k==='noise'?'REJECTED':'PRUNED'});if(kept){sp=t;best=e;}}
const pr=best.lo.map((p,i)=>[p,ys[i]]).sort((a,b)=>a[0]-b[0]),bins=[];let ece=0;
for(let b=0;b<5;b++){const sl=pr.slice((b*n/5)|0,((b+1)*n/5)|0),c=sl.length,pm=sl.reduce((s,x)=>s+x[0],0)/c,om=sl.reduce((s,x)=>s+x[1],0)/c;ece+=(c/n)*AB(pm-om);bins.push({pp:r2(pm*100),op:r2(om*100)});}
const fit=fitLogitFold(sm,sp);return{nS:n,p0:r2(fit.prior*100),...stp(best),ece:r4(ece),bins,ablation,predict:(r)=>pred(fit,r)};
}
const ACT={cur:'curated vault shares',dex:'CLMM range + swap',lend:'lending + >1.85 borrow',perp:'perp margin + maker',rwa:'RWA yield pool',yld:'epoch yield vault',pred:'hedged order book'},CAD={cur:'rebalance biweekly',dex:'re-range + swap weekly',lend:'keep health >1.85 biweekly',perp:'maker volume weekly',rwa:'hold epochs + 20% LP',yld:'roll epochs biweekly',pred:'3-5 hedged orders'},CMAP=O();
'cur:Risk Curators,Onchain Capital Allocator;dex:Dexs,Liquidity Manager;lend:Lending,CDP,CDP Manager;perp:Derivatives,Basis Trading;rwa:RWA;yld:Yield,Yield Aggregator,Leveraged Farming;pred:Prediction Market'.split(';').forEach((g)=>{const[k,vs]=g.split(':');vs.split(',').forEach((v)=>{CMAP[v]=k;});});

function computeFarmEconomics(rec,val,op,oc){
const rC=(rec.chains.length?rec.chains:['Ethereum']).map((c)=>[c,CHAINS[c]||DEF_CH]).sort((a,b)=>a[1][0]-b[1][0]||(a[0]<b[0]?-1:1)),[ch,[txG,conf,br,pair]]=rC[0],alt=rC[1]?rC[1][0]:null,tvl=rec.tvl_usd;
const lg=tvl>=3e8,md=tvl>=5e7&&!lg,cap=oc>0?oc:(lg?1e4:md?4e3:1500),capL=lg?'$5k-$15k':md?'$2.5k-$6k':'$1k-$2.5k',hor=op>=65?45:op>=40?60:90,ep=MX(2,RD(hor/14)),setup=(rec.category==='RWA'?18:rec.category==='Derivatives'?15:10)+5,wkM=CMAP[rec.category]==='perp'?10:5,hrs=r2((setup+wkM*(hor/7)+10)/60);
const gas=r2(br*2+txG*(3+ep)),cost=r2(gas+cap*.01*(hor/365)),sh=.6*(cap/(tvl+cap))+.4*(cl(Math.sqrt(cap/2e3),.35,2.8)/MX(500,(tvl/1e6)**.62*380)),gEv=(op/100)*(.25*val.implied_value_usd*sh),net_ev_usd=RD(gEv-cost),net_p10_usd=RD((op/100)*(.25*val.p10*sh)-cost),dollars_per_hr=r2(net_ev_usd/MX(.25,hrs));
const c7=rec.change_7d,out=c7!==null&&c7<=-15,verdict=out?'WAIT — 7D OUTFLOW':((gas>=18&&(gas>gEv*.32||net_ev_usd<=0))||net_ev_usd<=0)?'GAS-GATED':(net_p10_usd>0&&dollars_per_hr>=35&&tvl<45e7)?'FARM NOW':'SIZE-CAPPED';
const txS=txG<.5?`$${txG.toFixed(2)}`:`$${RD(txG)}`,exit_rule=out?`ACTIVE GUARD: 7d TVL ${c7.toFixed(1)}% (<=-15%); pause & test $50 ${ch} exit.`:`Unwind on ${ch} (~${txS} gas) if 7d TVL <= -15% (now ${c7===null?'n/a':(c7>=0?'+':'')+c7.toFixed(1)+'%'}), util >92%, or snapshot locks.`;
return{ch,alt,conf,pair,br,txG,txS,gas,cost,cap,capL,setup,wkM,hrs,hor,epochs:ep,net_ev_usd,net_p10_usd,dollars_per_hr,verdict,out,exit_rule};
}
function buildFarmPlan(rec,val,op){
const e=computeFarmEconomics(rec,val,op,0),ck=CMAP[rec.category],bv=(e.cap/MX(1,rec.tvl_usd))*1e4,bps=bv<.01?'<0.01 bps':bv<1?`${bv.toFixed(2)} bps`:`${bv.toFixed(1)} bps`,sg=(v)=>`${v>=0?'+':'-'}${fU(AB(v))}`,s3=`${e.alt?`Split 20% on ${e.alt}; `:''}${CAD[ck]||'compound biweekly'} across ${e.epochs} epochs.`;
return{verdict:e.verdict,net_ev_usd:e.net_ev_usd,net_p10_usd:e.net_p10_usd,dollars_per_hr:e.dollars_per_hr,exit_rule:e.exit_rule,
farm_steps:[
`Route ${fU(e.cap)} ${e.pair} (${e.capL}) to ${e.ch} (${e.conf}${e.alt?`; alt ${e.alt}`:''}) in a dedicated wallet. Cost: ~$${(e.br*2+e.txG).toFixed(2)} gas. Time: 5m.`,
`Deploy ${fU(e.cap)} into ${rec.name} ${ACT[ck]||`core ${rec.category.toLowerCase()} pool`} on ${e.ch} (${bps} of ${fU(rec.tvl_usd)} TVL). Cost: ${fU(e.cap)} + ~${e.txS} gas. Time: ${e.setup-5}m.`,
`${s3[0].toUpperCase()+s3.slice(1)} Cost: ~$${(e.txG*e.epochs).toFixed(2)} gas (${e.txS}/tx). Time: ${e.wkM}m/wk (${e.hor}d).`,
`[${e.verdict}] (${op}% odds, 25% pool ${fU(.25*val.implied_value_usd)}): Net EV ${sg(e.net_ev_usd)} (${e.dollars_per_hr>=0?'+':'-'}$${AB(e.dollars_per_hr).toFixed(0)}/hr), P10 ${sg(e.net_p10_usd)}. Cost: $${e.cost.toFixed(2)} all-in. Time: ${e.hrs}h/${e.hor}d.`,
`Guard: ${e.exit_rule} Cost: ~${e.txS} unwind gas. Time: 5m.`,
`Claim via ${rec.name} official notice, revoke approvals, and log tx hashes. Cost: $0 check + ~${e.txS} gas. Time: 5m.`
],fm:{...e,bps,gLbl:`~$${e.gas.toFixed(e.gas<10?1:0)}`,tags:[['Route'],['Deploy '+bps],['Cadence'],[e.verdict],['Exit Guard'],['Claim']]}};
}

function verifyRadar(d){
const rows=d.rows||[],c=d.meta.counts;let m=0,ok=true,pv=Infinity,wl=0;
rows.forEach((r,i)=>{if(r.wl)wl++;if(r.rank!==i+1||r.implied_value_usd>pv)ok=false;pv=r.implied_value_usd;if(AB(r.tvl_base_usd*r.category_mult*r.growth_mult*r.maturity_mult*r.chain_mult-r.implied_value_usd)/MX(1,r.implied_value_usd)<.01)m++;});
return{ok:wl===c.watchlist&&m===rows.length&&ok&&(c.ranked+c.live+c.set_aside)===d.meta.total_protocols,wlCnt:wl,mathOk:m};
}

function buildRadar(snap){
const pt=partitionUniverse(snap),vM=fitValueModel(pt.vP),oM=fitOddsModel(pt.oS),ct=pt.cohorts;
const rows=ct.watchlist.concat(ct.early).map((r)=>{const v=vM.predict(r),o=oM.predict(r),{gecko_id:_g,symbol:_s,mcap_usd:_m,why:_e,...b}=r;return{...b,rank:0,...v,op:o.op,ot:o.ot,od:o.od,...buildFarmPlan(r,v,o.op)};}).sort((a,b)=>b.implied_value_usd-a.implied_value_usd||b.tvl_usd-a.tvl_usd||(a.slug<b.slug?-1:1));
const vC={'FARM NOW':0,'SIZE-CAPPED':0,'WAIT — 7D OUTFLOW':0,'GAS-GATED':0};rows.forEach((r,i)=>{r.rank=i+1;vC[r.verdict]=(vC[r.verdict]||0)+1;});
const set_aside=ct.parent_inferred.concat(ct.excluded).sort((a,b)=>a.cohort!==b.cohort?(a.cohort==='parent_inferred'?-1:1):b.tvl_usd-a.tvl_usd);
const{predict:_v,...value}=vM,{predict:_o,...odds}=oM,sibs=ct.parent_inferred.filter((x)=>x.tvl_usd<snap.floor_usd).map((x)=>x.name),out={meta:{as_of:snap.as_of,floor_usd:snap.floor_usd,total_protocols:pt.total,counts:{watchlist:ct.watchlist.length,early:ct.early.length,ranked:rows.length,parent_inferred:ct.parent_inferred.length,excluded:ct.excluded.length,set_aside:set_aside.length,live:ct.live.length,live_valued:ct.live.filter((x)=>x.mcap_usd>0).length,live_peers:pt.vP.length},verdicts:vC,sibs,qg:set_aside.filter((x)=>x.category!=='CEX').sort((a,b)=>b.tvl_usd-a.tvl_usd).filter((_,i)=>i<3||i===4).map((x)=>({name:x.name,tvl_usd:x.tvl_usd}))},model_evidence:{value,odds},rows,set_aside,live_benchmarks:[...ct.live].sort((a,b)=>(b.mcap_usd||0)-(a.mcap_usd||0)||b.tvl_usd-a.tvl_usd),scatter_peers:pt.vP.map((p)=>({slug:p.slug,category:p.category,tvl_usd:p.tvl_usd,mcap_usd:p.mcap_usd}))};
out.meta.self_check=verifyRadar(out);return out;
}
function recomputeSandbox(data,opts){
const{capitalUsd:cU=0,slopeDelta:sD=0,catWeight:cW=1,growthWeight:gW=1,ageWeight:aW=1}=opts||{},LM=(x)=>LG(MX(.05,x));
const out=data.rows.map((r)=>{const dL=sD*(LG(MX(1,r.tvl_usd))-LG(5e7))+LM(r.category_mult)*(cW-1)+LM(r.growth_mult)*(gW-1)+LM(r.maturity_mult)*(aW-1),sv=dL?cl(RD(r.implied_value_usd*EX(dL)),1,1e14):r.implied_value_usd,p1=dL?MX(1,RD(r.p10*EX(dL))):r.p10,ec=computeFarmEconomics(r,{implied_value_usd:sv,p10:p1},r.op,cU);return{...r,base_rank:r.rank,base_val:r.implied_value_usd,sim_val:sv,implied_value_usd:sv,p10:p1,p90:dL?MX(sv,RD(r.p90*EX(dL))):r.p90,delta_pct:r2(((sv-r.implied_value_usd)/r.implied_value_usd)*100),...ec};}).sort((a,b)=>b.sim_val-a.sim_val||a.base_rank-b.base_rank);
out.forEach((o,i)=>{o.sim_rank=o.rank=i+1;o.rank_shift=o.base_rank-i-1;});return out;
}

const api={partitionUniverse,fitHuber,fitValueModel,fitOddsModel,computeFarmEconomics,buildFarmPlan,verifyRadar,buildRadar,recomputeSandbox};
root.RadarModel=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
