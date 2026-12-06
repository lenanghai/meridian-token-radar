/* Meridian v6 Engine */
(function(root){
'use strict';
const EXCL=new Set(['Bridge','Canonical Bridge','Liquid Staking','Liquid Restaking','Restaked BTC','CEX']);
const VER=/\s(V\d+(\.\d+)?|v\d+(\.\d+)?|\d+\.\d+)$/,WRAP=/\b(wrapped|staked|staking)\b/i,EXCH=/^(Binance|Coinbase|Bybit|Kraken|Bitget|OKX|Bitfinex|Gemini)\b/i;
const K=8,LG=Math.log,EX=Math.exp,SQ=Math.sqrt,MX=Math.max,MN=Math.min,RD=Math.round,AB=Math.abs,O=()=>Object.create(null),zV=(n)=>Array(n).fill(0),zM=(n)=>Array.from({length:n},()=>zV(n));
const DEF_CH=[.25,'~2s',2.5,'USDC/WETH'],CHAINS=Object.fromEntries('Solana|.05|1s|1.5|SOL;Sui|.05|1s|2|SUI;Aptos|.05|1s|2|APT;Sei|.08|1s|2|SEI;Sonic|.1|1s|2|S;Hyperliquid L1|.1|1s|2.5|HYPE;Bittensor|.12|12s|2|TAO;Base|.15|2s|2;Monad|.15|1s|2.5;Unichain|.15|1s|2;Polygon|.15|3s|2;Plasma|.15|2s|2.5;Optimism|.2|2s|2;Arbitrum|.25|1s|2;Binance|.25|3s|2|BNB;Avalanche|.35|2s|3|AVAX;Tron|1.5|3s|2|TRX;Bitcoin|8|10m|0|BTC;Ethereum|12|15s|0'.split(';').map((s)=>{const[c,g,t,b,u]=s.split('|');return[c,[+g,'~'+t,+b,u==='BTC'?'BTC':u==='TRX'?'USDT/TRX':'USDC/'+(u||'WETH')]];}));
const cl=(v,a,b)=>v<a?a:v>b?b:v,r4=(v)=>RD(v*1e4)/1e4,r2=(v)=>RD(v*100)/100,sum=(a,f)=>a.reduce((s,x,i)=>s+(f?f(x,i):x),0);
const qnt=(s,q)=>{if(!s.length)return 0;const p=(s.length-1)*q,l=p|0,h=Math.ceil(p);return l===h?s[l]:s[l]+(s[h]-s[l])*(p-l);};
const srt=(a)=>a.slice().sort((x,y)=>x-y),med=(a)=>a.length?qnt(srt(a),.5):0,dot=(a,b)=>sum(a,(v,i)=>v*b[i]),ci90=(a)=>{const s=srt(a);return[r4(qnt(s,.05)),r4(qnt(s,.95))];};
const excl=(p)=>p.category&&EXCL.has(p.category)?'Category: '+p.category:VER.test(p.name)?'Versioned ('+p.name.split(/\s+/).pop()+')':WRAP.test(p.name)?'Wrapped/staked':EXCH.test(p.name)?'Exchange wrapper':null;
const fU=(n)=>n>=1e9?`$${(n/1e9).toFixed(2)}B`:n>=1e6?`$${(n/1e6).toFixed(1)}M`:n>=1e3?`$${RD(n/1e3)}K`:`$${RD(n)}`;
const oSp=(a,g)=>{const d=(x)=>g(x).listed_at||'2020-01-01',c=a.slice().sort((x,y)=>d(x).localeCompare(d(y))||g(x).slug.localeCompare(g(y).slug)),k=(a.length*.7)|0,tr=c.slice(0,k),te=c.slice(k),f=tr.filter((x)=>g(x).listed_at),mx=f.length?g(f[f.length-1]).listed_at:'2025-01-23',t0=te.find((x)=>g(x).listed_at);return[c,tr,te,mx,(t0?g(t0).listed_at:mx)>=mx];};
const zSt=(rX,n,q)=>{const d=MX(1,n),mn=Array.from({length:q},(_,j)=>sum(rX,(r)=>r[j])/d);return[mn,Array.from({length:q},(_,j)=>SQ(sum(rX,(r)=>(r[j]-mn[j])**2)/d)||1)];};
const hN=(s)=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return((h%2000)/1000)-1;};
const prng=(sd)=>{let s=sd>>>0;return()=>{s=(s+0x6d2b79f5)>>>0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};};
const rKey=(p)=>{const k=p.slug.includes('-')?p.slug.split('-')[0]:'';return k.length>=4&&(p.name.split(/\s+/)[0]||'').toLowerCase()===k?k:'';};
const pAtK=(ys,ps,k,fn)=>{const ix=ps.map((p,i)=>[p,i]).sort((a,b)=>b[0]-a[0]).slice(0,MN(k,ps.length));return ix.length?r4(ix.filter(([,i])=>fn(ys[i])).length/ix.length):0;};
const bBoot=(a,bl,rnd)=>{const n=a.length,o=[];while(o.length<n){const s=(rnd()*n)|0;for(let k=0;k<bl&&o.length<n;k++)o.push(a[(s+k)%n]);}return o;};

function partitionUniverse(snap){
const asOf=Date.parse(snap.as_of),fl=snap.floor_usd,wl=new Set(snap.watchlist||[]),ct={watchlist:[],early:[],parent_inferred:[],excluded:[],live:[]},vP=[],oS=[],lB=O(),uB=O(),fC=O(),fN=O();
snap.protocols.forEach((p)=>{const k=rKey(p);if(!k)return;const h=!!(p.gecko_id||p.symbol||p.mcap_usd>0),rs=excl(p);if(h&&!lB[k])lB[k]=`${p.name} (${p.symbol||p.gecko_id||'live'})`;else if(!h&&((!rs&&!wl.has(p.slug)&&p.tvl_usd>=fl)||VER.test(p.name))&&!uB[k])uB[k]=p.name;if(!h&&!rs){fC[k]=(fC[k]||0)+1;(fN[k]||=[]).push(p.name);}});
for(const p of snap.protocols){
const h=!!(p.gecko_id||p.symbol||p.mcap_usd>0),rs=excl(p),ms=p.listed_at?Date.parse(p.listed_at):NaN,k=rKey(p),sL=!h&&!wl.has(p.slug)&&k&&lB[k],sU=!h&&!wl.has(p.slug)&&p.tvl_usd<fl&&k&&uB[k];
const r={...p,category:p.category||'Uncategorized',chains:p.chains?[...p.chains]:[],age_days:isFinite(ms)?MX(0,RD((asOf-ms)/864e5)):null,why:rs,wl:wl.has(p.slug),lk:k||null,cohort:''},put=(c,y)=>{r.cohort=c;ct[c].push(r);if(y!=null)oS.push({rec:r,y});};
if(h){put('live');if(!rs&&r.tvl_usd>0){oS.push({rec:r,y:1});if(r.mcap_usd>0)vP.push(r);}}
else if(r.wl)put('watchlist',0);
else if(rs)put('excluded');
else if(r.tvl_usd>=fl||sL||sU){r.why=r.tvl_usd>=fl?`Umbrella (${sL||'parentProtocol'}; >=$50M)`:sL?`Live decoy: ${sL}`:`Lineage decoy: ${sU}`;put('parent_inferred');}
else put('early',0);
}
return{as_of:snap.as_of,floor_usd:fl,total:snap.protocols.length,cohorts:ct,vP,oS,fC,fN};
}

function solve(A,b){
const n=b.length,M=A.map((r,i)=>r.concat(b[i])),x=zV(n);
for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(AB(M[r][c])>AB(M[p][c]))p=r;[M[c],M[p]]=[M[p],M[c]];const d=M[c][c]||1e-12;for(let r=c+1;r<n;r++){const f=M[r][c]/d;for(let k=c;k<=n;k++)M[r][k]-=f*M[c][k];}}
for(let r=n-1;r>=0;r--){let s=M[r][n];for(let c=r+1;c<n;c++)s-=M[r][c]*x[c];x[r]=M[r][r]?s/M[r][r]:0;}return x;
}
function wlsPen(X,y,w,pen){
const p=X[0].length,A=zM(p),b=zV(p);
X.forEach((x,i)=>{const wi=w?w[i]:1;for(let j=0;j<p;j++){b[j]+=wi*x[j]*y[i];for(let k=j;k<p;k++)A[j][k]+=wi*x[j]*x[k];}});
for(let j=0;j<p;j++){A[j][j]+=pen[j]||0;for(let k=0;k<j;k++)A[j][k]=A[k][j];}return solve(A,b);
}
function fitHuber(X,y,d=1.345){
const pen=[0,...Array(X[0].length-1).fill(1e-5)];let beta=wlsPen(X,y,null,pen),w=null;
for(let i=0;i<12;i++){const rs=y.map((v,k)=>v-dot(X[k],beta)),md=med(rs.map(AB))*1.4826||1;w=rs.map((r)=>{const u=AB(r)/(md*d);return u<=1?1:1/u;});beta=wlsPen(X,y,w,pen);}
return{beta,w};
}

function fitValFold(tr,sp){
const n=tr.length,X0=tr.map((p)=>[1,LG(MX(1,p.tvl_usd))]),y=tr.map((p)=>LG(p.mcap_usd)),b0=sp.huber?fitHuber(X0,y).beta:wlsPen(X0,y,null,[0,1e-5]),cs=O();
if(sp.catEB){const sm=O(),ct=O();tr.forEach((p,i)=>{sm[p.category]=(sm[p.category]||0)+y[i]-dot(X0[i],b0);ct[p.category]=(ct[p.category]||0)+1;});for(const c in sm)cs[c]=sm[c]/(ct[c]+K);}
const r1=tr.map((p,i)=>y[i]-dot(X0[i],b0)-(cs[p.category]||0)),rM=sum(r1)/MX(1,n),rc=sp.unreg?r1:r1.map((v)=>cl(v-rM,-2.8,2.8));
const dA=tr.filter((p)=>p.age_days!==null).map((p)=>p.age_days),mxA=dA.length?MX(...dA):1850,mdA=med(dA)||500,aux=[];
[['age','a',sp.lamA,(r)=>LG(1+(r.age_days??(r.mcap_usd>0?mxA+90:mdA)))],['growth','g',sp.lamG,(r)=>Math.asinh(cl(r.change_7d??0,-80,150)/10)],['multi','m',sp.lamM,(r)=>r.chains.length>=2?1:0],['noise','n',1e-4,(r)=>hN(r.slug)]].forEach(([k,t,lm,fn])=>{if(sp[k])aux.push([t,sp.unreg?1e-6:lm,fn]);});
let mn=[],sd=[],gm=[];
if(aux.length){const rX=tr.map((r)=>aux.map((d)=>d[2](r)));[mn,sd]=zSt(rX,n,aux.length);gm=wlsPen(rX.map((w)=>w.map((v,j)=>(v-mn[j])/sd[j])),rc,null,aux.map((d)=>d[1]));}
const cv=Object.values(cs),catSd=cv.length?SQ(sum(cv,(v)=>v*v)/cv.length):0;
return{beta:b0,gamma:gm,catSd,pr(r){const tL=b0[0]+b0[1]*LG(MX(1,r.tvl_usd)),cL=cs[r.category]||0,m={g:0,a:0,m:0,n:0};aux.forEach((d,j)=>{m[d[0]]=gm[j]*((d[2](r)-mn[j])/sd[j]);});return{tot:tL+cL+m.g+m.a+m.m+m.n,tL,cL,gL:m.g,aL:m.a,mL:m.m};}};
}

function fitValueModel(peers){
const n=peers.length,act=peers.map((p)=>LG(p.mcap_usd)),yM=sum(act)/n,fold=Array(n);
peers.map((_,i)=>({i,y:act[i]})).sort((a,b)=>a.y-b.y||a.i-b.i).forEach((o,rk)=>{fold[o.i]=rk%5;});
const[chr,oTr,oTe,mxD,zL]=oSp(peers,(x)=>x),trM=sum(oTr,(p)=>LG(p.mcap_usd))/oTr.length,oAct=oTe.map((p)=>LG(p.mcap_usd)),oMed=med(oAct);
const sc=(ys,ps,m)=>{let se=0,st=0;const ae=ys.map((y,i)=>{const d=y-ps[i];se+=d*d;st+=(y-m)**2;return AB(d);});return{rm:r4(SQ(se/ys.length)),mx:r2(EX(med(ae))),r2:r4(st>0?1-se/st:0)};};
const pk=(a,b,o,oP)=>({rm:a.rm,r2:a.r2,mx:a.mx,c5:b.r2,or2:o.r2,p5:pAtK(oAct,oP,5,(y)=>y>=oMed),p10:pAtK(oAct,oP,10,(y)=>y>=oMed)});
const ev=(sp)=>{const lo=peers.map((p,i)=>fitValFold(peers.filter((_,j)=>j!==i),sp).pr(p).tot),c5=Array(n);for(let f=0;f<5;f++){const m=fitValFold(peers.filter((_,j)=>fold[j]!==f),sp);for(let j=0;j<n;j++)if(fold[j]===f)c5[j]=m.pr(peers[j]).tot;}const mO=fitValFold(oTr,sp),oP=oTe.map((p)=>mO.pr(p).tot),a=sc(act,lo,yM),b=sc(act,c5,yM);return{obj:a.rm+b.rm,...pk(a,b,sc(oAct,oP,trM),oP),res:act.map((v,i)=>v-lo[i])};};
const mkB=(label,fn)=>{const l=sc(act,peers.map(fn),yM),oP=oTe.map(fn);return{label,...pk(l,l,sc(oAct,oP,trM),oP),gate:'BASE'};};
let bP={lamA:120,lamG:340,lamM:300},bO=1e9;
for(const[lamA,lamG,lamM]of[[90,180,200],[110,280,260],[120,340,300]]){const t=ev({huber:1,catEB:1,age:1,growth:1,multi:1,lamA,lamG,lamM});if(t.obj<bO){bO=t.obj;bP={lamA,lamG,lamM};}}
const stp=({res:_r,obj:_o,...r})=>r,mkA=(label,s,gate='KEPT')=>({label,...stp(ev({...bP,...s})),gate}),sp={huber:1,catEB:1,age:1,growth:1,multi:1,...bP},best=ev(sp);
let cu={};const ablation=[mkB('Flat 0.25*TVL',(p)=>LG(MX(1,.25*p.tvl_usd))),mkB('Starter 0.25*TVL*g*a',(p)=>LG(MX(1,.25*p.tvl_usd*(1+cl(p.change_7d??0,-50,100)/200)*(.8+.4*MN(1,(p.age_days??180)/730))))),mkA('Unreg. OLS',{catEB:1,age:1,growth:1,multi:1,unreg:1},'OVERFIT'),...[['OLS ln(TVL)',{}],['+ Huber IRLS',{huber:1}],['+ Category EB',{catEB:1}],[`+ Ridge Age (${bP.lamA})`,{age:1}],[`+ Ridge 7d (${bP.lamG})`,{growth:1}]].map(([l,d])=>{cu={...cu,...d};return mkA(l,cu);}),{label:`+ Multi-Chain (${bP.lamM})`,...stp(best),gate:'KEPT'},mkA('+ Noise',{...sp,noise:1},'REJECTED')];
const walk_forward=[[44,68],[56,78],[oTr.length,n]].map(([e0,e1],i)=>{const trW=chr.slice(0,e0),teW=chr.slice(e0,e1),mW=fitValFold(trW,sp),ysW=teW.map((p)=>LG(p.mcap_usd)),psW=teW.map((p)=>mW.pr(p).tot),mdW=med(ysW),sW=sc(ysW,psW,sum(trW,(p)=>LG(p.mcap_usd))/e0),f=trW.filter((x)=>x.listed_at);return{fold:`WF-${i+1}`,tr:e0,te:teW.length,cut:f.length?f[f.length-1].listed_at:mxD,r2:sW.r2,mx:sW.mx,p5:pAtK(ysW,psW,5,(y)=>y>=mdW),p10:pAtK(ysW,psW,10,(y)=>y>=mdW)};});
const fit=fitValFold(peers,sp),rnd=prng(0x4d524436),bS=[[],[],[],[],[]],p10B=[],mOot=fitValFold(oTr,sp);
for(let b=0;b<200;b++){const bf=fitValFold(bBoot(chr,8,rnd),sp);[bf.beta[1],bf.catSd,bf.gamma[0]||0,bf.gamma[1]||0,bf.gamma[2]||0].forEach((v,k)=>bS[k].push(v));const tb=bBoot(oTe,5,rnd);p10B.push(pAtK(tb.map((p)=>LG(p.mcap_usd)),tb.map((p)=>mOot.pr(p).tot),10,(y)=>y>=oMed));}
const bootstrap=[['TVL Slope \u03b2\u2081',fit.beta[1]],['Cat EB \u03c3',fit.catSd],['Tenure \u03b3',fit.gamma[0]||0],['7d Flow \u03b3',fit.gamma[1]||0],['Chain \u03b3',fit.gamma[2]||0]].map(([param,pt],k)=>{const[lo,hi]=ci90(bS[k]),sg=pt>=0?1:-1;return{param,est:r4(pt),lo,hi,sp:r2((bS[k].filter((v)=>v*sg>0).length/200)*100)};});
const sR=srt(best.res),q10=qnt(sR,.1),q90=qnt(sR,.9),cR=O();peers.forEach((p)=>{cR[p.category]=(cR[p.category]||0)+1;});
return{beta:fit.beta.map(r4),rl:bP,q10:r4(q10),q90:r4(q90),nP:n,cut:mxD,zero_lookahead:zL,p10_ci:ci90(p10B),walk_forward,bootstrap,...stp(best),ablation,
predict(rec){const o=fit.pr(rec),imp=cl(RD(EX(o.tot)),1,1e14);return{implied_value_usd:imp,p10:MX(1,RD(EX(o.tot+q10))),p90:MX(imp,RD(EX(o.tot+q90))),tvl_base_usd:MX(1,RD(EX(o.tL))),category_mult:r4(EX(o.cL)),growth_mult:r4(EX(o.gL)),maturity_mult:r4(EX(o.aL)),chain_mult:r4(EX(o.mL)),nP:cR[rec.category]||0};}};
}

const sig=(z)=>z>30?1-1e-13:z<-30?1e-13:1/(1+EX(-z));
function clsScore(ys,ps,refP){
let br=0,brR=0,ll=0,pos=0,neg=0,rs=0;const bP=refP??sum(ys)/MX(1,ys.length);
ys.forEach((y,i)=>{const p=cl(ps[i],1e-6,1-1e-6);br+=(y-p)**2;brR+=(y-bP)**2;ll-=y*LG(p)+(1-y)*LG(1-p);});
const pr=ys.map((y,i)=>[ps[i],y]).sort((a,b)=>a[0]-b[0]);
for(let i=0;i<pr.length;){let j=i;while(j<pr.length&&pr[j][0]===pr[i][0])j++;const av=(i+1+j)/2;for(let k=i;k<j;k++)if(pr[k][1]){pos++;rs+=av;}else neg++;i=j;}
return{br:r4(br/ys.length),bss:r4(brR>0?1-br/brR:0),ll:r4(ll/ys.length),auc:r4(pos&&neg?(rs-pos*(pos+1)/2)/(pos*neg):.5),p10:pAtK(ys,ps,10,(y)=>y===1)};
}
function fitLogitFold(tr,sp){
const n=tr.length,cP=O(),cC=O(),ag=[];let pT=0;
tr.forEach((s)=>{if(s.rec.age_days!==null)ag.push(s.rec.age_days);pT+=s.y;cP[s.rec.category]=(cP[s.rec.category]||0)+s.y;cC[s.rec.category]=(cC[s.rec.category]||0)+1;});
const aM=med(ag)||365,pr0=cl(pT/MX(1,n),.05,.95),pL=LG(pr0/(1-pr0)),cL=O();
for(const c in cC){const p=cl((cP[c]+K*pr0)/(cC[c]+K),.05,.95);cL[c]=LG(p/(1-p))-pL;}
const fs=['age','tvl','growth','catEB','chains','noise'].filter((k)=>sp[k]);
const raw=(r)=>fs.map((f)=>f==='age'?LG(1+(r.age_days??aM)):f==='tvl'?LG(MX(1,r.tvl_usd)):f==='growth'?cl(r.change_7d??0,-50,100)/100:f==='catEB'?(cL[r.category]||0):f==='chains'?LG(1+MX(1,r.chains.length)):hN(r.slug));
const rX=tr.map((s)=>raw(s.rec)),[mn,sd]=zSt(rX,n,fs.length),X=rX.map((v)=>[1,...v.map((x,j)=>(x-mn[j])/sd[j])]),d=fs.length+1,w=zV(d);w[0]=pL;
for(let it=0;it<12;it++){const g=zV(d),H=zM(d);for(let i=0;i<n;i++){const x=X[i],p=sig(dot(x,w)),e=p-tr[i].y,wt=MX(1e-5,p*(1-p));for(let j=0;j<d;j++){g[j]+=e*x[j];for(let k=j;k<d;k++)H[j][k]+=wt*x[j]*x[k];}}for(let j=0;j<d;j++){if(j){g[j]+=1.2*w[j];H[j][j]+=1.2;}else H[0][0]+=1e-6;for(let k=0;k<j;k++)H[j][k]=H[k][j];}const s=solve(H,g);let mx=0;for(let j=0;j<d;j++){w[j]-=s[j];mx=MX(mx,AB(s[j]));}if(mx<1e-6)break;}
return{w,feats:fs,mn,sd,prior:pr0,raw};
}
function fitOddsModel(sm){
const n=sm.length,ys=sm.map((s)=>s.y),[_,oTr,oTe,mxD,zL]=oSp(sm,(x)=>x.rec),oY=oTe.map((s)=>s.y),trP=sum(oTr,(x)=>x.y)/MX(1,oTr.length);
const pred=(m,r)=>{const rv=m.raw(r);let z=m.w[0];const od=m.feats.map((f,j)=>{const d=r4(m.w[j+1]*((rv[j]-m.mn[j])/m.sd[j]));z+=d;return{f,dl:d};}),prob=sig(z),op=cl(RD(prob*100),1,99);return{prob,op,ot:op>=65?'High':op>=40?'Moderate':'Early',od};};
const ev=(sp)=>{const c5=Array(n),lo=sm.map((s,i)=>pred(fitLogitFold(sm.filter((_,j)=>j!==i),sp),s.rec).prob);for(let f=0;f<5;f++){const m=fitLogitFold(sm.filter((_,i)=>i%5!==f),sp);for(let i=f;i<n;i+=5)c5[i]=pred(m,sm[i].rec).prob;}const mO=fitLogitFold(oTr,sp),oP=oTe.map((s)=>pred(mO,s.rec).prob),a=clsScore(ys,lo),b=clsScore(ys,c5),o=clsScore(oY,oP,trP),isP=!Object.values(sp).some(Boolean);return{ll:a.ll,br:a.br,auc:isP?.5:a.auc,cl:b.ll,obss:o.bss,oauc:isP?.5:o.auc,p10:o.p10,lo,oP};};
let sp=O(),best=ev(sp);const stp=({lo:_l,cl:_c,oP:_p,...r})=>r,ablation=[{label:'Base Prior',...stp(best),kept:true,gate:'KEPT'}];
for(const[k,label]of[['age','+ Age'],['tvl','+ TVL'],['growth','+ 7d'],['catEB','+ Cat EB'],['chains','+ Chains'],['noise','+ Noise']]){const t={...sp,[k]:true},e=ev(t),kept=e.ll<best.ll-5e-4&&e.cl<best.cl-5e-4;ablation.push({label,...stp(e),kept,gate:kept?'KEPT':k==='noise'?'REJECTED':'PRUNED'});if(kept){sp=t;best=e;}}
const pr=best.lo.map((p,i)=>[p,ys[i]]).sort((a,b)=>a[0]-b[0]),bins=[];let ece=0;
for(let b=0;b<5;b++){const sl=pr.slice((b*n/5)|0,((b+1)*n/5)|0),c=sl.length,pm=sum(sl,(x)=>x[0])/c,om=sum(sl,(x)=>x[1])/c;ece+=(c/n)*AB(pm-om);bins.push({pp:r2(pm*100),op:r2(om*100)});}
const rnd=prng(0x4f444453),aB=[],bB=[],pB=[],oPrs=oY.map((y,i)=>[y,best.oP[i]]);
for(let b=0;b<200;b++){const s=bBoot(oPrs,14,rnd),m=clsScore(s.map((x)=>x[0]),s.map((x)=>x[1]),trP);aB.push(m.auc);bB.push(m.bss);pB.push(m.p10);}
const fit=fitLogitFold(sm,sp);return{nS:n,p0:r2(fit.prior*100),cut:mxD,zero_lookahead:zL,ci:{auc:ci90(aB),bss:ci90(bB),p10:ci90(pB)},...stp(best),ece:r4(ece),bins,ablation,predict:(r)=>pred(fit,r)};
}

function auditSybilProto(rec,pt){
const c7=rec.change_7d,fN=rec.lk?(pt.fC[rec.lk]||1):1,prs=fN>1?(pt.fN[rec.lk]||[]).filter((x)=>x!==rec.name):[];
const wash=c7!==null&&c7>=85&&(rec.chains.length<=2||(rec.age_days!==null&&rec.age_days<210)),dr=c7!==null&&c7<=-15,sLp=rec.chains.length<=1&&rec.tvl_usd<35e6;
const lp=rec.category==='RWA'?'KYC/epoch':rec.category==='Prediction Market'?'CLOB escrow':rec.chains.length>=3?`Multi-chain (${rec.chains.length}ch)`:'1-venue pool';
const sybil_flag=dr?'DRAIN-TRAP':wash?'WASH-SPIKE':fN>1?'SHARED-TGE':sLp?'SINGLE-LP':'CLEAN';
const integrity_score=cl(100-(dr?42:0)-(wash?34:0)-(fN>1?16:0)-(sLp?12:0)-(rec.age_days!==null&&rec.age_days<60?8:0),18,98);
return{sybil_flag,integrity_score,lp_lock_mode:lp,sybil_note:dr?`7d ${c7.toFixed(1)}% drain; pause`:wash?`+${c7.toFixed(0)}% spike; cap`:fN>1?`Shared TGE: ${prs.slice(0,2).join(', ')}`:sLp?`1-chain LP (${rec.chains[0]||'L1'})`:`Verified ${lp}`,wash_spike:wash};
}

function buildFalsificationMatrix(rows,sa){
const c={wrappers:0,umbrellas:0,decoys:0,wash:0,shared:0,drain:0,single_lp:0,clean:0};
sa.forEach((p)=>{c[p.cohort<'p'?'wrappers':p.tvl_usd>=5e7?'umbrellas':'decoys']++;});
rows.forEach((r)=>{const f=r.sybil_flag;c[f==='WASH-SPIKE'?'wash':f==='DRAIN-TRAP'?'drain':f==='SHARED-TGE'?'shared':f==='SINGLE-LP'?'single_lp':'clean']++;});
const pm=[sa.find((p)=>p.cohort<'p'&&p.category!=='CEX'&&p.tvl_usd>1e9),sa.find((p)=>p.cohort>'p'&&p.tvl_usd>=5e7),sa.find((p)=>p.why?.startsWith('Live')),sa.find((p)=>p.why?.startsWith('Lineage')),rows.find((r)=>r.wash_spike),rows.find((r)=>r.fm.out)].filter(Boolean).map((p)=>{const q=!!p.why;return{slug:p.slug,name:p.name,tvl_usd:p.tvl_usd,naive_usd:RD(.25*p.tvl_usd),vector:p.cohort<'p'?'Wrapper':q?(p.tvl_usd>=5e7?'Umbrella':'Decoy'):p.sybil_flag,action:q?'QUARANTINED':p.verdict,note:p.why||p.sybil_note};});
return{counts:c,post_mortems:pm};
}

function computeCohortSurvival(oS,rows){
return'0-90d|0–90d Genesis|0|90|75;91-180d|91–180d Seeding|91|180|65;181-365d|181–365d Points|181|365|50;1-2y|1–2y Maturing|366|730|45;2y+|2y+ Holdout|731|99999|35'.split(';').map((s)=>{
const[key,label,a,b,l]=s.split('|'),mn=+a,mx=+b,all=oS.filter((x)=>x.rec.age_days!==null&&x.rec.age_days>=mn&&x.rec.age_days<=mx),pre=rows.filter((r)=>r.age_days!==null&&r.age_days>=mn&&r.age_days<=mx),tok=all.length?r2((all.filter((x)=>x.y).length/all.length)*100):0;
return{key,label,mn,mx,pre_n:pre.length,surv:r2(100-tok),tok,lead:+l,dph:r2(med(pre.map((r)=>r.dollars_per_hr))),fn_n:pre.filter((r)=>r.verdict==='FARM NOW').length};
});
}

const ACT={cur:'curated vault',dex:'CLMM LP+swap',lend:'supply+borrow',perp:'maker+LP',rwa:'RWA pool',yld:'epoch vault',pred:'hedged book'};
const CAD={cur:'rebalance 2w',dex:'re-range 1w',lend:'health >1.85',perp:'maker vol 1w',rwa:'hold+20% LP',yld:'roll epochs',pred:'3-5 hedges'};
const CMAP=O();'cur:Risk Curators,Onchain Capital Allocator;dex:Dexs,Liquidity Manager;lend:Lending,CDP,CDP Manager;perp:Derivatives,Basis Trading;rwa:RWA;yld:Yield,Yield Aggregator,Leveraged Farming;pred:Prediction Market'.split(';').forEach((g)=>{const[k,vs]=g.split(':');vs.split(',').forEach((v)=>{CMAP[v]=k;});});

function computeFarmEconomics(rec,val,op,oc){
const rC=(rec.chains.length?rec.chains:['Ethereum']).map((c)=>[c,CHAINS[c]||DEF_CH]).sort((a,b)=>a[1][0]-b[1][0]||(a[0]<b[0]?-1:1));
const[ch,[txG,conf,br,pair]]=rC[0],alt=rC[1]?rC[1][0]:null,tvl=rec.tvl_usd,lg=tvl>=3e8,md=tvl>=5e7&&!lg;
const cap=oc>0?oc:(lg?1e4:md?4e3:1500),capL=lg?'$5k-$15k':md?'$2.5k-$6k':'$1k-$2.5k',hor=op>=65?45:op>=40?60:90,ep=MX(3,RD(hor/14)),setup=(rec.category==='RWA'?23:rec.category==='Derivatives'?20:15),wkM=CMAP[rec.category]==='perp'?10:5,hrs=r2((setup+wkM*(hor/7)+5)/60);
const gas=r2(br*2+txG*(3+ep)),cost=r2(gas+cap*.01*(hor/365)),sh=(rec.wash_spike?.65:1)*(.6*(cap/(tvl+cap))+.4*(cl(SQ(cap/2e3),.35,2.8)/MX(500,(tvl/1e6)**.62*380)));
const gEv=(op/100)*(.25*val.implied_value_usd*sh),net_ev_usd=RD(gEv-cost),net_p10_usd=RD((op/100)*(.25*val.p10*sh)-cost),dollars_per_hr=r2(net_ev_usd/MX(.25,hrs));
const c7=rec.change_7d,out=c7!==null&&c7<=-15,verdict=out?'WAIT — 7D OUTFLOW':((gas>=18&&(gas>gEv*.32||net_ev_usd<=0))||net_ev_usd<=0)?'GAS-GATED':(!rec.wash_spike&&net_p10_usd>0&&dollars_per_hr>=35&&tvl<45e7)?'FARM NOW':'SIZE-CAPPED';
const txS=txG<.5?`$${txG.toFixed(2)}`:`$${RD(txG)}`,exit_rule=out?`GUARD: 7d ${c7.toFixed(1)}% (<=-15%); pause & test $50 ${ch} exit.`:`Exit on ${ch} (~${txS}) if 7d <= -15% (now ${c7===null?'n/a':(c7>=0?'+':'')+c7.toFixed(1)+'%'}), util >92%, or snapshot.`;
return{ch,alt,conf,pair,txG,txS,gas,cost,cap,capL,setup,wkM,hrs,hor,ep,net_ev_usd,net_p10_usd,dollars_per_hr,verdict,out,exit_rule};
}

function buildFarmPlan(rec,val,op){
const e=computeFarmEconomics(rec,val,op,0),ck=CMAP[rec.category],gS=`~${e.txS}/tx`,gL=`$${MX(1,RD(e.gas))} gas`;
const bv=(e.cap/MX(1,rec.tvl_usd))*1e4,bps=bv<.01?'<0.01bp':bv<1?`${bv.toFixed(2)}bp`:`${bv.toFixed(1)}bp`,sg=(v)=>`${v>=0?'+':'-'}${fU(AB(v))}`;
return{verdict:e.verdict,net_ev_usd:e.net_ev_usd,net_p10_usd:e.net_p10_usd,dollars_per_hr:e.dollars_per_hr,exit_rule:e.exit_rule,
farm_steps:[
`Route ${e.capL} (${fU(e.cap)} ${e.pair}) via clean wallet to ${e.ch} (${gS}, ${e.conf}${e.alt?`, alt ${e.alt}`:''}; ${gL}, 5m).`,
`Verify ${rec.lp_lock_mode} & $50 exit; deploy ${fU(e.cap)} in ${rec.name} ${ACT[ck]||rec.category} (${bps} of ${fU(rec.tvl_usd)}; ${gS}, ${e.setup-5}m).`,
`${e.alt?`20% ${e.alt}; `:''}${CAD[ck]||'compound 2w'} x${e.ep} ep (~${e.wkM}m/wk, ${gS}) over ${e.hor}d (${e.hrs}h).`,
`[${e.verdict}·${rec.sybil_flag} ${rec.integrity_score}] ${rec.sybil_note} (${op}% odds, Net ${sg(e.net_ev_usd)}, ${e.dollars_per_hr>=0?'+':'-'}$${AB(e.dollars_per_hr).toFixed(0)}/h, P10 ${sg(e.net_p10_usd)}, $${e.cost.toFixed(0)} cost).`,
`Exit: ${e.exit_rule} Revoke (~${e.txS}, 5m).`
],fm:{...e,bps,gLbl:`~$${e.gas.toFixed(e.gas<10?1:0)}`,tags:[['Route',gL,'5m'],['Deploy',gS,`${e.setup-5}m`],['Cadence',gS,`${e.wkM}m/w`],[e.verdict,`$${e.cost.toFixed(0)}`,`${e.hor}d`],['Exit','<=-15%','5m']]}};
}

function verifyRadar(d){
const rows=d.rows||[],c=d.meta.counts;let m=0,ok=true,pv=Infinity,wl=0;
rows.forEach((r,i)=>{const iv=r.implied_value_usd;if(r.wl)wl++;if(r.rank!==i+1||iv>pv)ok=false;pv=iv;if(AB(r.tvl_base_usd*r.category_mult*r.growth_mult*r.maturity_mult*r.chain_mult-iv)/MX(1,iv)<.01)m++;});
const zL=!!(d.model_evidence?.value?.zero_lookahead&&d.model_evidence?.odds?.zero_lookahead);
return{ok:wl===c.watchlist&&m===rows.length&&ok&&zL&&(c.ranked+c.live+c.set_aside)===d.meta.total_protocols,wlCnt:wl,mathOk:m,zeroLeak:zL};
}

function buildRadar(snap){
const pt=partitionUniverse(snap),vM=fitValueModel(pt.vP),oM=fitOddsModel(pt.oS),ct=pt.cohorts;
const rows=ct.watchlist.concat(ct.early).map((r)=>{const rS={...r,...auditSybilProto(r,pt)},v=vM.predict(rS),o=oM.predict(rS),{gecko_id:_g,symbol:_s,mcap_usd:_m,why:_e,...b}=rS;return{...b,rank:0,...v,op:o.op,ot:o.ot,od:o.od,...buildFarmPlan(rS,v,o.op)};}).sort((a,b)=>b.implied_value_usd-a.implied_value_usd||b.tvl_usd-a.tvl_usd||(a.slug<b.slug?-1:1));
const vC={'FARM NOW':0,'SIZE-CAPPED':0,'WAIT — 7D OUTFLOW':0,'GAS-GATED':0};rows.forEach((r,i)=>{r.rank=i+1;vC[r.verdict]=(vC[r.verdict]||0)+1;});
const set_aside=ct.parent_inferred.concat(ct.excluded).sort((a,b)=>a.cohort!==b.cohort?(a.cohort>'p'?-1:1):b.tvl_usd-a.tvl_usd),{predict:_v,...value}=vM,{predict:_o,...odds}=oM,N=(a)=>a.length;
const out={meta:{as_of:snap.as_of,floor_usd:snap.floor_usd,total_protocols:pt.total,counts:{watchlist:N(ct.watchlist),early:N(ct.early),ranked:N(rows),parent_inferred:N(ct.parent_inferred),excluded:N(ct.excluded),set_aside:N(set_aside),live:N(ct.live),live_valued:N(ct.live.filter((x)=>x.mcap_usd>0)),live_peers:N(pt.vP)},verdicts:vC},model_evidence:{value,odds,cohort_survival:computeCohortSurvival(pt.oS,rows),falsification:buildFalsificationMatrix(rows,set_aside)},rows,set_aside,live_benchmarks:ct.live.slice().sort((a,b)=>(b.mcap_usd||0)-(a.mcap_usd||0)||b.tvl_usd-a.tvl_usd),scatter_peers:pt.vP.map((p)=>({slug:p.slug,category:p.category,tvl_usd:p.tvl_usd,mcap_usd:p.mcap_usd}))};
out.meta.self_check=verifyRadar(out);return out;
}

function recomputeSandbox(data,opts){
const{capitalUsd:cU=0,slopeDelta:sD=0,catWeight:cW=1,growthWeight:gW=1,ageWeight:aW=1}=opts||{},LM=(x)=>LG(MX(.05,x));
const out=data.rows.map((r)=>{const iv=r.implied_value_usd,dL=sD*(LG(MX(1,r.tvl_usd))-LG(5e7))+LM(r.category_mult)*(cW-1)+LM(r.growth_mult)*(gW-1)+LM(r.maturity_mult)*(aW-1),ex=EX(dL),sv=dL?cl(RD(iv*ex),1,1e14):iv,p1=dL?MX(1,RD(r.p10*ex)):r.p10;return{...r,base_rank:r.rank,base_val:iv,sim_val:sv,implied_value_usd:sv,p10:p1,p90:dL?MX(sv,RD(r.p90*ex)):r.p90,delta_pct:r2(((sv-iv)/iv)*100),...computeFarmEconomics(r,{implied_value_usd:sv,p10:p1},r.op,cU)};}).sort((a,b)=>b.sim_val-a.sim_val||a.base_rank-b.base_rank);
out.forEach((o,i)=>{o.sim_rank=o.rank=i+1;o.rank_shift=o.base_rank-i-1;});return out;
}

const api={partitionUniverse,fitHuber,fitValueModel,fitOddsModel,auditSybilProto,buildFalsificationMatrix,computeCohortSurvival,computeFarmEconomics,buildFarmPlan,verifyRadar,buildRadar,recomputeSandbox};
root.RadarModel=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:window);
