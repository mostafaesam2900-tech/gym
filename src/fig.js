// Pictogram figure engine — side & front views, start (ghost) + end (solid) phases
const L = {torso:62, neck:7, head:13, ua:34, fa:31, th:44, sh:42, ft:13};
const GROUND = 222;
const R = Math.PI/180;
const dir = a => [Math.sin(a*R), Math.cos(a*R)];
const add = (p,a,len) => { const d=dir(a); return [p[0]+d[0]*len, p[1]+d[1]*len]; };

function sideJoints(p){
  p = Object.assign({t:180,hd:0,ua1:0,fa1:0,ua2:0,fa2:0,th1:0,sh1:0,th2:0,sh2:0}, p);
  if(p.ft1===undefined) p.ft1 = 90; if(p.ft2===undefined) p.ft2 = 90;
  const j = {}; j.H=[0,0];
  j.S = add(j.H,p.t,L.torso);
  j.N = add(j.S,p.t,L.neck);
  j.HD = add(j.N,p.t+p.hd,L.head);
  j.E1=add(j.S,p.ua1,L.ua); j.W1=add(j.E1,p.fa1,L.fa);
  j.E2=add(j.S,p.ua2,L.ua); j.W2=add(j.E2,p.fa2,L.fa);
  j.K1=add(j.H,p.th1,L.th); j.A1=add(j.K1,p.sh1,L.sh); j.T1=add(j.A1,p.ft1,L.ft);
  j.K2=add(j.H,p.th2,L.th); j.A2=add(j.K2,p.sh2,L.sh); j.T2=add(j.A2,p.ft2,L.ft);
  const jj=translate(j,p.anchor);
  ik(jj,p,'ikA1','H','K1','A1',L.th,L.sh,'T1',p.ft1);
  ik(jj,p,'ikA2','H','K2','A2',L.th,L.sh,'T2',p.ft2);
  ik(jj,p,'ikW1','S','E1','W1',L.ua,L.fa);
  ik(jj,p,'ikW2','S','E2','W2',L.ua,L.fa);
  return jj;
}
function ik(j,p,key,root,mid,end,a,b,toe,ft){
  const spec=p[key]; if(!spec) return;
  let T;
  if(spec.toe){ const d=dir(ft); T=[spec.toe[0]-d[0]*L.ft, spec.toe[1]-d[1]*L.ft]; }
  else if(spec.j){ T=[j[spec.j][0]+(spec.dx||0), j[spec.j][1]+(spec.dy||0)]; }
  else T=[spec.x,spec.y];
  const P=j[root]; let vx=T[0]-P[0], vy=T[1]-P[1]; let d=Math.hypot(vx,vy);
  const maxd=a+b-0.5; if(d>maxd){ T=[P[0]+vx/d*maxd,P[1]+vy/d*maxd]; vx=T[0]-P[0]; vy=T[1]-P[1]; d=maxd; }
  const al=Math.acos(Math.max(-1,Math.min(1,(a*a+d*d-b*b)/(2*a*d))));
  const ux=vx/d, uy=vy/d; const h=spec.hint||[0,-1];
  let best=null,bs=-1e9;
  for(const sg of [1,-1]){ const c=Math.cos(sg*al), s2=Math.sin(sg*al);
    const m=[P[0]+a*(ux*c-uy*s2), P[1]+a*(ux*s2+uy*c)];
    const sc=(m[0]-P[0])*h[0]+(m[1]-P[1])*h[1]; if(sc>bs){bs=sc;best=m;} }
  j[mid]=best; j[end]=T;
  if(toe){ j[toe]=add(T,ft,L.ft); }
}
function frontJoints(p){
  p = Object.assign({t:180,hd:0,uar:10,far:5,ual:-10,fal:-5,thr:4,shr:0,thl:-4,shl:0,sel:0}, p);
  const j={}; j.H=[0,0];
  j.S = add(j.H,p.t,L.torso); j.N=add(j.S,p.t,L.neck); j.HD=add(j.N,p.t+p.hd,L.head);
  j.Sr=[j.S[0]+21,j.S[1]+4-p.sel]; j.Sl=[j.S[0]-21,j.S[1]+4-p.sel];
  j.Hr=[j.H[0]+11,j.H[1]]; j.Hl=[j.H[0]-11,j.H[1]];
  j.E1=add(j.Sr,p.uar,L.ua); j.W1=add(j.E1,p.far,L.fa);
  j.E2=add(j.Sl,p.ual,L.ua); j.W2=add(j.E2,p.fal,L.fa);
  j.K1=add(j.Hr,p.thr,L.th); j.A1=add(j.K1,p.shr,L.sh); j.T1=add(j.A1,80,10);
  j.K2=add(j.Hl,p.thl,L.th); j.A2=add(j.K2,p.shl,L.sh); j.T2=add(j.A2,-80,10);
  return translate(j,p.anchor);
}
function translate(j,anchor){
  if(!anchor) anchor={j:'A1',x:130,y:GROUND-8};
  const dx=anchor.x-j[anchor.j][0], dy=anchor.y-j[anchor.j][1];
  for(const k in j) j[k]=[j[k][0]+dx,j[k][1]+dy];
  return j;
}
const ln=(a,b,w,c,extra='')=>`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const circ=(p,r,f,extra='')=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="${f}" ${extra}/>`;

function drawFigure(j,view,col,far){
  let s='';
  if(view==='front'){
    s+=ln(j.Hl,j.K2,15,col)+ln(j.K2,j.A2,13,col)+ln(j.A2,j.T2,9,col);
    s+=ln(j.Hr,j.K1,15,col)+ln(j.K1,j.A1,13,col)+ln(j.A1,j.T1,9,col);
    s+=`<path d="M${j.Sl[0]-4},${j.Sl[1]-6} L${j.Sr[0]+4},${j.Sr[1]-6} L${j.Hr[0]+5},${j.Hr[1]+6} L${j.Hl[0]-5},${j.Hl[1]+6} Z" fill="${col}" stroke="${col}" stroke-width="10" stroke-linejoin="round"/>`;
    s+=ln(j.S,j.N,11,col)+circ(j.HD,L.head,col);
    s+=ln(j.Sl,j.E2,13,col)+ln(j.E2,j.W2,11,col)+circ(j.W2,6,col);
    s+=ln(j.Sr,j.E1,13,col)+ln(j.E1,j.W1,11,col)+circ(j.W1,6,col);
    return s;
  }
  s+=ln(j.S,j.E2,13,far)+ln(j.E2,j.W2,11,far)+circ(j.W2,6,far);
  s+=ln(j.H,j.K2,16,far)+ln(j.K2,j.A2,13,far)+ln(j.A2,j.T2,9,far);
  s+=ln(j.H,j.S,25,col)+ln(j.S,j.N,11,col)+circ(j.HD,L.head,col);
  s+=ln(j.H,j.K1,16,col)+ln(j.K1,j.A1,13,col)+ln(j.A1,j.T1,9,col);
  s+=ln(j.S,j.E1,13,col)+ln(j.E1,j.W1,11,col)+circ(j.W1,6,col);
  return s;
}
const EQ='#cfd6de', EQD='#8a96a3';
function drawEquipPhase(e,j,op){
  let s='';
  for(const q of e){
    if(q.type==='db'){ for(const w of (q.at||['W1'])) s+=circ(j[w],10,EQ,`stroke="#1b2129" stroke-width="2" opacity="${op}"`); }
    if(q.type==='dbv'){ const w=j[q.at||'W1']; s+=`<rect x="${w[0]-6}" y="${w[1]-22}" width="12" height="44" rx="4" fill="${EQ}" opacity="${op}" stroke="#1b2129" stroke-width="2"/>`; }
    if(q.type==='bar'){ const w=j[q.at||'W1']; const o=q.off||[0,0]; const p=[w[0]+o[0],w[1]+o[1]]; s+=circ(p,18,EQD,`opacity="${op}" stroke="${EQ}" stroke-width="3"`)+circ(p,4,EQ,`opacity="${op}"`); }
    if(q.type==='plate'){ const w=j[q.at]; const o=q.off||[0,0]; s+=`<ellipse cx="${w[0]+o[0]}" cy="${w[1]+o[1]}" rx="${q.rx||5}" ry="${q.ry||16}" transform="rotate(${q.rot||0} ${w[0]+o[0]} ${w[1]+o[1]})" fill="${EQ}" opacity="${op}"/>`; }
    if(q.type==='band'){ const a=j[q.from||'W1']; const b=q.to; s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#ffd54a" stroke-width="5" stroke-dasharray="9 5" stroke-linecap="round" opacity="${op}"/>`; }
    if(q.type==='stick'){ const a=j[q.from], b=j[q.to]; s+=`<line x1="${a[0]-20}" y1="${a[1]}" x2="${b[0]+20}" y2="${b[1]}" stroke="#c9a26b" stroke-width="6" stroke-linecap="round" opacity="${op}"/>`; }
    if(q.type==='bandJ'){ const a=j[q.from], b=j[q.to]; s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#ffd54a" stroke-width="5" stroke-dasharray="9 5" stroke-linecap="round" opacity="${op}"/>`; }
    if(q.type==='spring'){ const a=j.W1,b=j.W2; const n=10; let d=`M${a[0]},${a[1]}`; for(let i=1;i<n;i++){const t=i/n; const x=a[0]+(b[0]-a[0])*t, y=a[1]+(b[1]-a[1])*t+(i%2?-6:6); d+=` L${x},${y}`;} d+=` L${b[0]},${b[1]}`; s+=`<path d="${d}" fill="none" stroke="#ffd54a" stroke-width="3" opacity="${op}"/>`; }
    if(q.type==='sandbag'){ const w=j[q.at||'W1']; s+=`<rect x="${w[0]-18}" y="${w[1]-12}" width="36" height="24" rx="10" fill="#a88a5e" opacity="${op}"/>`; }
    if(q.type==='grip'){ const w=j[q.at||'W1']; s+=`<path d="M${w[0]-6},${w[1]-14} L${w[0]},${w[1]+12} L${w[0]+6},${w[1]-14}" fill="none" stroke="${EQ}" stroke-width="4" opacity="${op}"/>`; }
  }
  return s;
}
function drawFixed(f){
  let s='';
  for(const q of f||[]){
    if(q.type==='bench'){ s+=`<rect x="${q.x1}" y="${q.y}" width="${q.x2-q.x1}" height="10" rx="4" fill="${EQD}"/>`+ln([q.x1+14,q.y+10],[q.x1+14,GROUND],6,EQD,'stroke-linecap="butt"')+ln([q.x2-14,q.y+10],[q.x2-14,GROUND],6,EQD,'stroke-linecap="butt"'); }
    if(q.type==='pad'){ s+=ln(q.a,q.b,10,EQD); if(q.leg) s+=ln(q.leg,[q.leg[0],GROUND],6,EQD,'stroke-linecap="butt"'); }
    if(q.type==='pullbar'){ s+=ln([q.x1,q.y],[q.x2,q.y],7,EQ)+ln([q.x1,q.y],[q.x1,4],5,EQD)+ln([q.x2,q.y],[q.x2,4],5,EQD); }
    if(q.type==='dip'){ s+=ln([q.x-16,q.y],[q.x+16,q.y],8,EQ)+ln([q.x,q.y],[q.x,GROUND],6,EQD,'stroke-linecap="butt"'); }
    if(q.type==='step'){ s+=`<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${GROUND-q.y}" rx="3" fill="${EQD}"/>`; }
    if(q.type==='box'){ s+=`<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" rx="5" fill="${q.c||EQD}"/>`; }
    if(q.type==='anchor'){ s+=circ([q.x,q.y],6,'#ffd54a'); }
    if(q.type==='wall'){ s+=ln([q.x,GROUND],[q.x,10],8,'#3a434e','stroke-linecap="butt"'); }
  }
  return s;
}
function renderEx(ex,accent,farc,w=300,h=270){
  const view=ex.view||'side';
  const J = view==='front'?frontJoints:sideJoints;
  let body='';
  if(!ex.noGround) body+=ln([0,GROUND+2],[260,GROUND+2],3,'#2c343e');
  body+=drawFixed(ex.fixed);
  if(ex.b){
    const ja=J(ex.a), jb=J(Object.assign({},ex.a,ex.b));
    body+=`<g opacity="0.33">${drawFigure(ja,view,'#9aa6b4','#7d8896')}${drawEquipPhase(eqFor(ex.eq,'a'),ja,1)}</g>`;
    body+=drawFigure(jb,view,accent,farc)+drawEquipPhase(eqFor(ex.eq,'b'),jb,1);
  } else {
    const ja=J(ex.a); body+=drawFigure(ja,view,accent,farc)+drawEquipPhase(eqFor(ex.eq,'a'),ja,1);
  }
  if(ex.arrow){ const a=ex.arrow; body+=`<path d="${a}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round" marker-end="url(#ah)" opacity=".85"/>`; }
  const vb=ex.vb||'0 0 260 235';
  return `<svg viewBox="${vb}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg"><defs><marker id="ah" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#fff"/></marker></defs>${body}</svg>`;
}

function eqFor(eq,ph){ return (eq||[]).map(q=>{ const c=Object.assign({},q); if(ph==='b'&&q.offb) c.off=q.offb; return c; }); }
// Pose library
const BENCH_LY = {type:'bench',x1:60,x2:182,y:176};
const F = {
pullup:{a:{ua1:176,fa1:178,ua2:184,fa2:182,th1:14,sh1:-70,th2:8,sh2:-76,ft1:20,ft2:14,anchor:{j:'W1',x:140,y:36}},
  b:{ua1:20,fa1:172,ua2:28,fa2:176,th1:20,th2:14}, fixed:[{type:'pullbar',y:36,x1:40,x2:230}], noGround:true},
chinup:{a:{ua1:178,fa1:180,ua2:182,fa2:182,th1:4,sh1:-80,th2:-2,sh2:-86,ft1:10,ft2:4,anchor:{j:'W1',x:140,y:36}},
  b:{ua1:12,fa1:175,ua2:18,fa2:178}, fixed:[{type:'pullbar',y:36,x1:40,x2:230}], noGround:true},
dbbench:{a:{t:270,ua1:70,fa1:178,ua2:80,fa2:180,th1:80,sh1:2,th2:84,sh2:4,anchor:{j:'H',x:172,y:163}},
  b:{ua1:180,fa1:180,ua2:181,fa2:181}, eq:[{type:'db',at:['W1','W2']}], fixed:[BENCH_LY]},
bbrow:{a:{t:118,ua1:0,fa1:0,ua2:4,fa2:2,th1:16,sh1:-12,th2:20,sh2:-10},
  b:{ua1:-60,fa1:-4,ua2:-56,fa2:-2}, eq:[{type:'bar'}]},
ohp:{a:{t:186,ua1:60,fa1:172,ua2:66,fa2:176,th1:90,sh1:0,th2:92,sh2:2,anchor:{j:'A1',x:172,y:214}},
  b:{ua1:178,fa1:180,ua2:180,fa2:182}, eq:[{type:'db',at:['W1','W2']}],
  fixed:[{type:'bench',x1:96,x2:152,y:182},{type:'pad',a:[112,180],b:[103,104]}]},
dipchest:{a:{t:162,ua1:4,fa1:0,ua2:8,fa2:2,th1:22,sh1:-62,th2:28,sh2:-68,ft1:28,ft2:22,anchor:{j:'W1',x:140,y:118}},
  b:{t:148,ua1:-95,fa1:0,ua2:-90,fa2:4,th1:30,th2:36}, fixed:[{type:'dip',x:140,y:124}]},
dipup:{a:{t:180,ua1:2,fa1:0,ua2:6,fa2:2,th1:14,sh1:-75,th2:20,sh2:-80,ft1:15,ft2:10,anchor:{j:'W1',x:140,y:118}},
  b:{t:176,ua1:-75,fa1:0,ua2:-70,fa2:3}, fixed:[{type:'dip',x:140,y:124}]},
lateral:{view:'front',a:{uar:12,far:8,ual:-12,fal:-8,anchor:{j:'A1',x:142,y:214}},
  b:{uar:86,far:80,ual:-86,fal:-80}, eq:[{type:'db',at:['W1','W2']}]},
bbcurl:{a:{ua1:6,fa1:12,ua2:8,fa2:14}, b:{ua1:2,fa1:152,ua2:4,fa2:154}, eq:[{type:'bar'}]},
hammer:{a:{ua1:4,fa1:8,ua2:6,fa2:10}, b:{ua1:2,fa1:140,ua2:4,fa2:10}, eq:[{type:'db',at:['W1','W2']}]},
ohext:{a:{t:182,ua1:172,fa1:-90,ua2:176,fa2:-86,th1:90,sh1:0,th2:92,sh2:2,anchor:{j:'A1',x:172,y:214}},
  b:{fa1:-184,fa2:-182}, eq:[{type:'dbv'}], fixed:[{type:'bench',x1:96,x2:152,y:182}]},
bulgarian:{a:{t:176,ua1:0,fa1:0,ua2:3,fa2:2,th1:15,sh1:-5,ft2:-100,ikA2:{x:90,y:166,hint:[0,1]},anchor:{j:'A1',x:165,y:214}},
  b:{t:166,th1:80,sh1:-12}, eq:[{type:'db',at:['W1','W2']}], fixed:[{type:'bench',x1:20,x2:94,y:178}]},
goblet:{a:{t:180,ua1:20,fa1:165,ua2:24,fa2:168}, b:{t:150,th1:98,sh1:-28,th2:100,sh2:-26,ua1:40,fa1:170,ua2:44,fa2:172}, eq:[{type:'dbv'}]},
stepup:{a:{t:168,th1:80,sh1:-15,ua1:0,fa1:0,ua2:3,fa2:2,ft2:60,ikA2:{x:118,y:206,hint:[1,0]},anchor:{j:'A1',x:162,y:178}},
  b:{t:180,th1:0,sh1:0,th2:50,sh2:-30,ft2:60,ikA2:{x:174.7,y:156.7,hint:[1,0]}}, eq:[{type:'db',at:['W1','W2']}], fixed:[{type:'step',x:135,w:90,y:186}]},
slrdl:{a:{t:178,th1:4,sh1:-2,th2:-6,sh2:-10,ua1:0,fa1:0,ua2:2,fa2:1}, b:{t:98,th1:12,sh1:-6,th2:-84,sh2:-86,ft2:0,ua1:0,fa1:0,ua2:0,fa2:0}, eq:[{type:'db',at:['W1']}]},
calfsl:{a:{ft1:125,th2:-5,sh2:-80,ft2:0,ua1:0,fa1:0,ua2:92,fa2:88,anchor:{j:'T1',x:168,y:198}},
  b:{ft1:45}, eq:[{type:'db',at:['W1']}], fixed:[{type:'box',x:163,y:202,w:50,h:20},{type:'wall',x:238}]},
hlr:{a:{ua1:178,fa1:180,ua2:182,fa2:182,th1:3,sh1:0,th2:-2,sh2:0,ft1:30,ft2:24,anchor:{j:'W1',x:110,y:16}},
  b:{th1:95,sh1:92,th2:93,sh2:90,ft1:180,ft2:178}, fixed:[{type:'pullbar',y:16,x1:30,x2:220}], noGround:true},
neckflex:{a:{t:270,hd:18,ua1:200,fa1:260,ua2:205,fa2:262,ikW1:{j:'HD',dx:-2,dy:-15,hint:[1,0]},ikW2:{j:'HD',dx:2,dy:-15,hint:[1,0]},th1:80,sh1:2,th2:84,sh2:4,anchor:{j:'H',x:172,y:163}},
  b:{hd:-45}, eq:[{type:'plate',at:'HD',off:[-2,-15],rx:15,ry:4}], fixed:[{type:'bench',x1:104,x2:200,y:176}]},
neckext:{a:{t:270,hd:24,ua1:200,fa1:260,ua2:205,fa2:262,ikW1:{j:'HD',dx:-2,dy:-15,hint:[1,0]},ikW2:{j:'HD',dx:2,dy:-15,hint:[1,0]},ft1:-60,ft2:-60,ikA1:{x:228,y:212,hint:[0,1]},ikA2:{x:232,y:212,hint:[0,1]},anchor:{j:'H',x:168,y:163}},
  b:{hd:-30}, eq:[{type:'plate',at:'HD',side:'back',off:[2,-15],rx:15,ry:4}], fixed:[{type:'bench',x1:100,x2:174,y:176}]},
rdl:{a:{t:178,th1:3,sh1:-2,th2:5,sh2:-1,ua1:2,fa1:2,ua2:4,fa2:3}, b:{t:112,th1:14,sh1:-6,th2:16,sh2:-5,ua1:0,fa1:0,ua2:2,fa2:1}, eq:[{type:'bar'}]},
hipthrust:{a:{t:233,ikA1:{x:200,y:214,hint:[0,-1]},ikA2:{x:204,y:214,hint:[0,-1]},ikW1:{j:'H',dx:4,dy:-14,hint:[0,-1]},ikW2:{j:'H',dx:8,dy:-14,hint:[0,-1]},anchor:{j:'H',x:142,y:203}},
  b:{t:270,anchor:{j:'H',x:159,y:172}}, eq:[{type:'mini'},{type:'bar',at:'H',off:[0,-24]}], fixed:[{type:'bench',x1:50,x2:110,y:185}]},
revlunge:{a:{t:180,ua1:0,fa1:0,ua2:3,fa2:2}, b:{t:176,th1:85,sh1:-8,ft2:50,ikA2:{x:40,y:205,hint:[0,1]}}, eq:[{type:'db',at:['W1','W2']}]},
nordic:{a:{t:180,th1:0,sh1:-90,ft1:0,th2:2,sh2:-90,ft2:0,ua1:20,fa1:150,ua2:25,fa2:155,anchor:{j:'K1',x:92,y:212}},
  b:{t:142,th1:-38,th2:-36,ua1:110,fa1:100,ua2:115,fa2:104}, fixed:[{type:'bench',x1:0,x2:64,y:192},{type:'box',x:78,y:216,w:30,h:6,c:'#5b6573'}]},
kickback:{a:{t:170,th1:2,sh1:0,th2:-2,sh2:0,ikW1:{x:214,y:112,hint:[0,1]},ikW2:{x:212,y:118,hint:[0,1]},anchor:{j:'A2',x:132,y:214}},
  b:{th1:-38,sh1:-42,t:164}, eq:[{type:'band',from:'A1',to:[210,216]}], fixed:[{type:'wall',x:222},{type:'anchor',x:210,y:216}]},
seatcalf:{a:{t:178,ft1:125,ft2:125,ikA1:{toe:[172,202],hint:[0,-1]},ikA2:{toe:[176,202],hint:[0,-1]},ikW1:{j:'K1',dx:-2,dy:-21,hint:[0,1]},ikW2:{j:'K1',dx:2,dy:-21,hint:[0,1]},anchor:{j:'H',x:96,y:168}},
  b:{ft1:45,ft2:45}, eq:[{type:'db',at:['W1']}], fixed:[{type:'bench',x1:56,x2:122,y:180},{type:'box',x:167,y:204,w:45,h:18}]},
crunch:{a:{t:270,ua1:90,fa1:200,ua2:95,fa2:205,ikA1:{x:182,y:212,hint:[0,-1]},ikA2:{x:186,y:212,hint:[0,-1]},ikW1:{j:'S',dx:8,dy:-20,hint:[0,-1]},ikW2:{j:'S',dx:12,dy:-20,hint:[0,-1]},anchor:{j:'H',x:128,y:206}},
  b:{t:243,hd:-12}, eq:[{type:'plate',at:'W1',off:[0,-2],rx:5,ry:15,rot:0}]},
incpress:{a:{t:240,ua1:35,fa1:178,ua2:42,fa2:180,th1:85,sh1:0,th2:88,sh2:2,anchor:{j:'H',x:152,y:168}},
  b:{ua1:180,fa1:180,ua2:181,fa2:181}, eq:[{type:'db',at:['W1','W2']}],
  fixed:[{type:'pad',a:[143,183],b:[80,147],leg:[100,158]},{type:'pad',a:[143,184],b:[184,184],leg:[178,186]}]},
csrow:{a:{t:135,ua1:0,fa1:0,ua2:4,fa2:2,ikA1:{x:76,y:214,hint:[1,0]},ikA2:{x:70,y:214,hint:[1,0]},anchor:{j:'H',x:110,y:168}},
  b:{ua1:-62,fa1:0,ua2:-58,fa2:2}, eq:[{type:'db',at:['W1']}], fixed:[{type:'pad',a:[124,184],b:[188,120],leg:[150,158]}]},
flyes:{a:{t:270,ua1:12,fa1:60,ua2:18,fa2:64,th1:80,sh1:2,th2:84,sh2:4,anchor:{j:'H',x:172,y:163}},
  b:{ua1:178,fa1:186,ua2:180,fa2:188}, eq:[{type:'db',at:['W1','W2']}], fixed:[BENCH_LY]},
facepull:{a:{t:180,ua1:112,fa1:114,ua2:112,fa2:114,anchor:{j:'A1',x:110,y:214}}, b:{ua1:-88,fa1:162,ua2:-88,fa2:162}, eq:[{type:'band',from:'W1',to:[214,20],h:1}], fixed:[{type:'station',x:214,y:20,dir:1}]},
inccurl:{a:{t:218,ua1:0,fa1:0,ua2:4,fa2:3,th1:85,sh1:0,th2:88,sh2:2,anchor:{j:'H',x:152,y:170}},
  b:{fa1:145,fa2:145}, eq:[{type:'db',at:['W1','W2']}],
  fixed:[{type:'pad',a:[139,182],b:[92,124],leg:[112,150]},{type:'pad',a:[139,184],b:[182,184],leg:[176,186]}]},
skull:{a:{t:270,ua1:200,fa1:250,ua2:203,fa2:252,th1:80,sh1:2,th2:84,sh2:4,anchor:{j:'H',x:172,y:163}},
  b:{fa1:200,fa2:203}, eq:[{type:'bar'}], fixed:[BENCH_LY]},
pushdown:{a:{t:174,ua1:6,fa1:150,ua2:6,fa2:150}, b:{fa1:4,fa2:4}, eq:[{type:'band',from:'W1',to:[178,14],h:1}], fixed:[{type:'station',x:178,y:14,dir:1}]},
superman:{a:{t:91,hd:-6,ua1:92,fa1:92,ua2:92,fa2:92,th1:-90,sh1:-90,th2:-90,sh2:-90,ft1:-80,ft2:-80,anchor:{j:'H',x:128,y:209}}, b:{t:110,hd:4,ua1:112,fa1:114,ua2:112,fa2:114,th1:-103,sh1:-104,th2:-103,sh2:-104}},
birddog:{a:{t:104,hd:6,th1:0,sh1:-90,ft1:-90,th2:0,sh2:-90,ft2:-90,ua1:0,fa1:0,ua2:0,fa2:0,anchor:{j:'K1',x:104,y:212}}, b:{ua1:98,fa1:99,th2:-94,sh2:-93,ft2:-20}},
plank:{a:{t:102,hd:-4,ua1:0,fa1:90,ua2:0,fa2:90,th1:-80,sh1:-81,th2:-80,sh2:-81,ft1:8,ft2:8,anchor:{j:'E1',x:186,y:213}}, b:{t:101}},
revcurl:{a:{ua1:6,fa1:12,ua2:8,fa2:14}, b:{ua1:2,fa1:146,ua2:4,fa2:148}, eq:[{type:'bar'}]},
pulldown:{a:{t:184,th1:0,sh1:-88,th2:0,sh2:-88,ft1:-80,ft2:-80,ua1:158,fa1:156,ua2:158,fa2:156,anchor:{j:'H',x:116,y:170}}, b:{ua1:-14,fa1:160,ua2:-14,fa2:160}, eq:[{type:'band',from:'W1',to:[168,14],sp:.42,h:1}], fixed:[{type:'station',x:168,y:14,dir:1}]},
cablefly:{a:{t:172,ua1:76,fa1:84,ua2:76,fa2:84,th1:14,sh1:-6,th2:-14,sh2:-22,ft2:60,anchor:{j:'H',x:140,y:130}}, b:{ua1:64,fa1:72,ua2:64,fa2:72}, eq:[{type:'band',from:'W1',to:[92,18],sp:.42,h:1}], fixed:[{type:'station',x:92,y:18,dir:-1}]},
ohband:{a:{t:166,hd:6,ua1:158,fa1:284,ua2:158,fa2:284,th1:20,sh1:4,th2:-16,sh2:-26,ft2:55,anchor:{j:'H',x:146,y:131}}, b:{fa1:150,fa2:150}, eq:[{type:'band',from:'W1',to:[78,16],h:1}], fixed:[{type:'station',x:78,y:16,dir:-1}]},
revnordic:{a:{t:180,th1:0,sh1:-90,ft1:-90,th2:0,sh2:-90,ft2:-90,ua1:22,fa1:150,ua2:22,fa2:150,anchor:{j:'K1',x:140,y:214}}, b:{t:222,hd:-14,th1:42,th2:42,ua1:64,fa1:192,ua2:64,fa2:192}},
preacher:{a:{t:172,hd:-6,ua1:46,fa1:54,ua2:2,fa2:6,th1:4,sh1:-6,th2:-10,sh2:-16,ft2:75,anchor:{j:'A1',x:92,y:214}}, b:{fa1:160}, eq:[{type:'db',at:['W1']}], fixed:[{type:'pad',a:[150,132],b:[110,92],leg:[132,114],z:.1}]},
pulldown1:{a:{t:184,th1:0,sh1:-88,th2:0,sh2:-88,ft1:-80,ft2:-80,ua1:158,fa1:156,ua2:8,fa2:22,anchor:{j:'H',x:116,y:170}}, b:{ua1:-14,fa1:160}, eq:[{type:'band',from:'W1',to:[168,14],sp:.42,h:1,one:1}], fixed:[{type:'station',x:168,y:14,dir:1}]},
lowfly:{a:{t:174,ua1:6,fa1:14,ua2:6,fa2:14,th1:14,sh1:-6,th2:-14,sh2:-22,ft2:60,anchor:{j:'H',x:140,y:130}}, b:{ua1:102,fa1:112,ua2:102,fa2:112}, eq:[{type:'band',from:'W1',to:[92,112],sp:.3,h:1}], fixed:[{type:'station',x:92,y:112,dir:-1,low:1}]},
chop:{view:'front',a:{uar:120,far:120,ual:120,fal:120,thr:12,shr:4,thl:-12,shl:-4,anchor:{j:'H',x:130,y:131}}, b:{uar:-40,far:-40,ual:-40,fal:-40}, eq:[{type:'band',from:'W1',to:[212,14],one:1}], fixed:[{type:'station',x:212,y:14,dir:1}]},
tubecurl:{a:{t:184,th1:88,sh1:66,th2:88,sh2:66,ft1:150,ft2:150,ikW1:{j:'H',dx:-6,dy:10,hint:[-1,0]},ikW2:{j:'H',dx:-6,dy:10,hint:[-1,0]},anchor:{j:'H',x:92,y:168}}, b:{sh1:-20,sh2:-20,ft1:70,ft2:70}, eq:[{type:'band',from:'A1',to:[232,112]},{type:'band',from:'A2',to:[232,112]}], fixed:[{type:'bench',x1:44,x2:116,y:180},{type:'station',x:232,y:112,dir:1,low:1}]},
conc:{a:{t:140,th1:88,sh1:-4,th2:92,sh2:-2,ua1:-4,fa1:-6,ua2:60,fa2:40,anchor:{j:'H',x:96,y:168}},
  b:{fa1:140}, eq:[{type:'db',at:['W1']}], fixed:[{type:'bench',x1:52,x2:118,y:180}]},
pullapart:{view:'front',a:{uar:100,far:-100,ual:-100,fal:100,anchor:{j:'A1',x:142,y:214}},
  b:{uar:90,far:90,ual:-90,fal:-90}, eq:[{type:'spring'}]},
wristcurl:{a:{t:150,th1:88,sh1:-4,th2:92,sh2:-2,ua1:10,fa1:84,ua2:14,fa2:86,anchor:{j:'H',x:92,y:168}},
  eq:[{type:'bar',off:[12,14],offb:[12,-12]}], b:{fa1:62,fa2:64}, fixed:[{type:'bench',x1:48,x2:114,y:180}]},
necklat:{view:'front',a:{hd:18,uar:8,far:4,ual:-30,fal:-30,anchor:{j:'A1',x:150,y:214}},
  b:{hd:-26}, eq:[{type:'band',from:'HD',to:[30,34]}], fixed:[{type:'anchor',x:30,y:34},{type:'wall',x:22}]},
// ---- warm-up
jacks:{view:'front',a:{anchor:{j:'H',x:130,y:128}}, b:{uar:160,far:168,ual:-160,fal:-168,thr:18,shr:18,thl:-18,shl:-18}},
armcircle:{view:'front',a:{uar:60,far:60,ual:-60,fal:-60,anchor:{j:'A1',x:142,y:214}}, b:{uar:125,far:125,ual:-125,fal:-125}, arrow:'M206,92 a14,14 0 1,1 -1,0'},
catcow:{a:{t:110,hd:40,th1:0,sh1:-90,ft1:-90,th2:2,sh2:-90,ft2:-90,ua1:0,fa1:0,ua2:3,fa2:2,anchor:{j:'K1',x:92,y:212}}, b:{hd:-35}},
dislocate:{view:'front',a:{uar:25,far:25,ual:-25,fal:-25,anchor:{j:'A1',x:142,y:214}}, b:{uar:178,far:178,ual:-178,fal:-178}, eq:[{type:'stick',from:'W1',to:'W2'}], arrow:'M200,40 q20,60 0,110'},
scappull:{a:{ua1:178,fa1:178,ua2:182,fa2:182,th1:8,sh1:-60,th2:2,sh2:-66,ft1:30,ft2:24,anchor:{j:'W1',x:140,y:16}}, b:{anchor:{j:'W1',x:140,y:5}}, fixed:[{type:'pullbar',y:16,x1:40,x2:230}], noGround:true, arrow:'M190,110 l0,-30'},
pushup:{a:{t:116,th1:-64,sh1:-64,th2:-62,sh2:-62,ft1:0,ft2:0,ua1:0,fa1:0,ua2:2,fa2:1,anchor:{j:'W1',x:200,y:212}},
  b:{t:100,th1:-80,sh1:-80,th2:-78,sh2:-78,ua1:-58,fa1:-2,ua2:-55,fa2:0}},
bwsquat:{a:{t:180,ua1:90,fa1:90,ua2:92,fa2:92}, b:{t:150,th1:98,sh1:-28,th2:100,sh2:-26,ua1:118,fa1:115,ua2:120,fa2:117}},
bridge:{a:{t:270,ua1:90,fa1:90,ua2:92,fa2:92,ikA1:{x:178,y:214,hint:[0,-1]},ikA2:{x:182,y:214,hint:[0,-1]},anchor:{j:'H',x:124,y:206}},
  b:{t:288,anchor:{j:'H',x:122,y:185}}},
legswing:{a:{t:180,th1:-38,sh1:-10,ua2:90,fa2:88,ua1:70,fa1:70,anchor:{j:'A2',x:120,y:214}}, b:{th1:62,sh1:5}},
lunge:{a:{t:180,ua1:178,fa1:180,ua2:182,fa2:184}, b:{th1:85,sh1:-8,ft2:50,ikA2:{x:40,y:205,hint:[0,1]}}},
chintuck:{a:{t:180,hd:0,ua1:0,fa1:0,ua2:3,fa2:2}, b:{hd:-22}, arrow:'M178,40 l-20,0'},
};

Object.assign(F,{
onearmrow:{a:{t:100,ua1:0,fa1:0,ua2:-2,fa2:0,th1:4,sh1:-4,ikA2:{x:96,y:172,hint:[0,1]},ft2:-90,ikW2:{x:178,y:172,hint:[1,0]},anchor:{j:'A1',x:118,y:214}},
  b:{ua1:-70,fa1:4}, eq:[{type:'db',at:['W1']}], fixed:[{type:'bench',x1:70,x2:200,y:178,z:-.16}]},
revfly:{a:{t:135,ua1:0,fa1:0,ua2:4,fa2:2,ikA1:{x:76,y:214,hint:[1,0]},ikA2:{x:70,y:214,hint:[1,0]},anchor:{j:'H',x:110,y:168}},
  b:{ua1:-48,fa1:-44,ua2:-44,fa2:-40}, eq:[{type:'db',at:['W1','W2']}], fixed:[{type:'pad',a:[124,184],b:[188,120],leg:[150,158]}]},
dbkick:{a:{t:108,ua1:-78,fa1:0,ua2:30,fa2:20,th1:18,sh1:-10,th2:22,sh2:-8}, b:{fa1:-80}, eq:[{type:'db',at:['W1']}], fixed:[{type:'bench',x1:174,x2:258,y:173}]},
shrug:{view:'front',a:{uar:7,far:5,ual:-7,fal:-5,sel:0,anchor:{j:'A1',x:142,y:214}}, b:{sel:9}, eq:[{type:'db',at:['W1','W2']}], arrow:'M196,74 l0,-26'},
sliderlc:{a:{t:268,ua1:90,fa1:90,ua2:92,fa2:92,ikA1:{x:226,y:206,hint:[0,-1]},ikA2:{x:230,y:206,hint:[0,-1]},ft1:-10,ft2:-10,anchor:{j:'H',x:136,y:196}},
  b:{t:292,ikA1:{x:182,y:206,hint:[0,-1]},ikA2:{x:186,y:206,hint:[0,-1]},anchor:{j:'H',x:132,y:180}}, fixed:[{type:'box',x:168,y:214,w:70,h:8,c:'#ffd54a'}]},
dblegcurl:{a:{t:270,hd:-10,ua1:-10,fa1:60,ua2:-14,fa2:56,th1:90,sh1:90,th2:92,sh2:92,ft1:180,ft2:180,anchor:{j:'H',x:150,y:166}},
  b:{sh1:200,sh2:202,ft1:110,ft2:110}, eq:[{type:'db',at:['A1']}], fixed:[{type:'bench',x1:56,x2:170,y:178}]},
abduction:{a:{t:270,hd:-20,ua1:100,fa1:80,ua2:270,fa2:270,ikW1:{j:'H',dx:-16,dy:0,hint:[0,-1]},th1:90,sh1:90,th2:92,sh2:92,ft1:180,ft2:180,anchor:{j:'H',x:136,y:196}},
  b:{th1:122,sh1:122,ft1:212}, eq:[{type:'mini'}], arrow:'M232,170 l0,-30'},
sideplank:{b:{t:250}, a:{t:236,ua1:5,fa1:-88,ua2:160,fa2:160,th1:70,sh1:70,th2:72,sh2:72,ft1:160,ft2:160,anchor:{j:'E1',x:80,y:206}}},
vkr:{a:{t:180,ua1:0,fa1:92,ua2:4,fa2:94,th1:6,sh1:-2,th2:2,sh2:-4,ft1:80,ft2:80,anchor:{j:'E1',x:126,y:110}},
  b:{th1:100,sh1:-2,th2:96,sh2:-6}, fixed:[{type:'pad',a:[94,40],b:[94,170]},{type:'pad',a:[94,112],b:[170,112]}]},
assistpull:{a:{ua1:178,fa1:180,ua2:182,fa2:182,ft1:90,ft2:90,ikA1:{x:196,y:166,hint:[1,0]},ikA2:{x:200,y:166,hint:[1,0]},anchor:{j:'W1',x:140,y:36}},
  b:{ua1:20,fa1:172,ua2:28,fa2:176,anchor:{j:'W1',x:140,y:36}}, fixed:[{type:'pullbar',y:36,x1:40,x2:230},{type:'box',x:180,y:172,w:60,h:50,c:'#5b6573'}], noGround:false},
negpull:{a:{ua1:20,fa1:172,ua2:28,fa2:176,th1:14,sh1:-70,th2:8,sh2:-76,ft1:20,ft2:14,anchor:{j:'W1',x:140,y:36}},
  b:{ua1:176,fa1:178,ua2:184,fa2:182}, fixed:[{type:'pullbar',y:36,x1:40,x2:230}], noGround:true, arrow:'M200,80 l0,60'},
negdip:{a:{t:180,ua1:2,fa1:0,ua2:6,fa2:2,th1:14,sh1:-75,th2:20,sh2:-80,ft1:15,ft2:10,anchor:{j:'W1',x:140,y:118}},
  b:{t:176,ua1:-75,fa1:0,ua2:-70,fa2:3}, fixed:[{type:'dip',x:140,y:124}], arrow:'M196,60 l0,50'},
necklatp:{a:{t:270,hd:12,ua1:200,fa1:250,ua2:270,fa2:270,ikW1:{j:'HD',dx:2,dy:0,hint:[0,-1]},th1:90,sh1:90,th2:92,sh2:92,ft1:180,ft2:180,anchor:{j:'H',x:168,y:163}},
  b:{hd:-30}, eq:[{type:'plate',at:'HD',side:'up',off:[0,-15],rx:15,ry:4}], fixed:[{type:'bench',x1:80,x2:240,y:182}]},
});
