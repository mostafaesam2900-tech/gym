// ===== 3D exercise viewer v2 — anatomical mannequin + Mostafa's real equipment =====
var V3 = (function(){
  var THREE_URL='assets/three.min.js';
  var S=110, st=null, loading=null, UP=null, R=null;
  var HANG=['pullup','chinup','negpull','assistpull','scappull','hlr'], DIP=['dipchest','dipup','negdip'], VKR=['vkr'];
  var PRONE=['dblegcurl','neckext'];
  var LAT={ ohband:{ze:[.2,.2],zw:[.08,.12]}, revnordic:{ze:[.24,.24],zw:[.04,.04]}, preacher:{ze:[.17,.17],zw:[.15,.15],ze2:[.27,.27],zw2:[.27,.27]}, pulldown1:{ze:[.3,.36],zw:[.36,.34],ze2:[.24,.24],zw2:[.17,.17]}, lowfly:{ze:[.5,.24],zw:[.68,.06]}, pulldown:{ze:[.3,.36],zw:[.36,.34]}, cablefly:{ze:[.72,.25],zw:[1.02,.07]}, pushdown:{ze:[.2,.2],zw:[.14,.16]}, facepull:{ze:[.22,.5],zw:[.1,.36]}, tubecurl:{ze:[.27,.27],zw:[.2,.2]}, dbbench:{ze:[.32,.32],zw:[.24,.22]}, incpress:{ze:[.32,.32],zw:[.24,.2]}, ohp:{ze:[.34,.34],zw:[.27,.24]},
    flyes:{ze:[.52,.24],zw:[.66,.12]}, revfly:{ze:[.22,.55],zw:[.2,.78]}, revcurl:{ze:[.22,.22],zw:[.22,.22]}, plank:{ze:[.21,.21],zw:[.16,.16]}, superman:{ze:[.24,.24],zw:[.26,.26]}, skull:{ze:[.17,.17],zw:[.15,.15]}, pushup:{ze:[.3,.33],zw:[.27,.27]},
    ohext:{ze:[.17,.17],zw:[.06,.06]}, goblet:{ze:[.17,.2],zw:[.08,.08]}, bbcurl:{ze:[.22,.22],zw:[.22,.22]}, bbrow:{ze:[.24,.27],zw:[.24,.24]},
    wristcurl:{ze:[.18,.18],zw:[.15,.15]}, scappull:{ze:[.38,.38],zw:[.44,.44]}, crunch:{ze:[.2,.2],zw:[.07,.07]}, conc:{ze:[.1,.12],zw:[.02,.13],zh:.23}, neckflex:{ze:[.2,.2],zw:[.08,.08]}, neckext:{ze:[.2,.2],zw:[.08,.08]},
    necklatp:{ze:[.2,.2],zw:[.17,.17],ze2:[.15,.15],zw2:[.12,.12]}, sliderlc:{ze:[.27,.27],zw:[.32,.32]}, bridge:{ze:[.27,.27],zw:[.32,.32]}, abduction:{ze:[.26,.26],zw:[.25,.25],ze2:[.16,.16],zw2:[.12,.12]}, sideplank:{flip:1,ze:[.21,.21],zw:[.2,.2]},
    hammer:{ze:[.25,.25],zw:[.31,.31]}, inccurl:{ze:[.25,.25],zw:[.33,.28]}, stepup:{ze:[.25,.25],zw:[.31,.31]}, revlunge:{ze:[.25,.25],zw:[.31,.31]},
    bulgarian:{ze:[.25,.25],zw:[.31,.31]}, slrdl:{ze:[.25,.24],zw:[.31,.27]}, calfsl:{ze:[.25,.25],zw:[.31,.31]}, csrow:{ze:[.25,.31],zw:[.3,.3]},
    dbkick:{ze:[.24,.24],zw:[.3,.31]}, onearmrow:{ze:[.24,.27],zw:[.27,.3]} };
  var FRONTZ={ pullapart:{ze:[.24,.03],zw:[.46,.05]}, dislocate:{ze:[.1,0],zw:[.2,0],arcE:.18,arcW:.42} };
  // both hands on one handle, moving across the body while the shoulders turn: [start, end] hand point and turn in degrees
  var ACROSS={ chop:{h:[[.44,1.62,.3],[-.36,.86,.34]],turn:[32,-32]} };
  var GRIPY=['goblet','ohext']; var NEUTRAL=['hammer','stepup','revlunge','bulgarian','slrdl','calfsl','csrow','dbkick','onearmrow','shrug','lunge']; var SIDE=['abduction','sideplank','necklatp'];
  function loadThree(){ if(window.THREE) return Promise.resolve(); if(loading) return loading;
    loading=new Promise(function(res,rej){ var s=document.createElement('script'); s.src=THREE_URL; s.onload=res; s.onerror=function(){loading=null;rej();}; document.head.appendChild(s); }); return loading; }

  function lerpP(a,b,t){
    if(typeof a==='number' && typeof b==='number') return a+(b-a)*t;
    if(Array.isArray(a)&&Array.isArray(b)) return a.map(function(x,i){return lerpP(x,b[i],t);});
    if(a&&b&&typeof a==='object'&&typeof b==='object'){ var o={},k; for(k in a) o[k]=(k in b)?lerpP(a[k],b[k],t):a[k]; for(k in b) if(!(k in a)) o[k]=b[k]; return o; }
    return t<0.5? a : b;
  }
  var DEF_F={t:180,hd:0,uar:10,far:5,ual:-10,fal:-5,thr:4,shr:0,thl:-4,shl:0,sel:0}, DEF_S={t:180,hd:0,ua1:0,fa1:0,ua2:0,fa2:0,th1:0,sh1:0,th2:0,sh2:0,ft1:90,ft2:90};
  function joints(ex,t){ var pa=Object.assign({},ex.view==='front'?DEF_F:DEF_S,ex.a), pb=ex.b?Object.assign({},ex.a,ex.b):ex.a;
    if(ex.b && ex.view!=='front'){ var miss=['ikA1','ikA2','ikW1','ikW2'].filter(function(k){return ex.b[k]&&!ex.a[k];});
      if(miss.length){ var j0=sideJoints(pa), M={ikA1:'A1',ikA2:'A2',ikW1:'W1',ikW2:'W2'}; miss.forEach(function(k){ var q=j0[M[k]]; pa[k]={x:q[0],y:q[1],hint:ex.b[k].hint}; }); } } var p=ex.b? lerpP(pa,pb,t): pa; return ex.view==='front'? frontJoints(p): sideJoints(p); }
  function V(p,z){ var o=st&&st.o; if(o&&o.side) return new THREE.Vector3((p[0]-st.cx)/S,(GROUND+2-p[1])/S+(z||0)*(o.lat&&o.lat.flip?-1:1)+o.lift,0); return new THREE.Vector3((p[0]-st.cx)/S,(GROUND+2-p[1])/S+((o&&o.lift)||0),z||0); }

  // ---------- materials ----------
  var M={};
  function mats(col){ var T=THREE, C=new T.Color(col).convertSRGBToLinear(), sm=function(c,r,m){ return new T.MeshStandardMaterial({color:c,roughness:r==null?.6:r,metalness:m||0}); };
    var K=function(h){ return new T.Color(h).convertSRGBToLinear(); }; M.body=sm(K(0xa9b1bd),.85); M.bodyD=M.body; M.hi=sm(C,.5); M.hi.emissive=C.clone().multiplyScalar(.25); M.hi2=sm(K(0x63b3ff),.55); M.hi2.emissive=K(0x63b3ff).multiplyScalar(.12); st.C2=K(0x63b3ff); var hl=function(o){ return new T.MeshBasicMaterial({color:C,transparent:true,opacity:o,side:T.BackSide,depthWrite:false}); }; M.halo=hl(.3); M.halo2=hl(.12); M.halo2.color=st.C2; st.C=C;
    M.skin=sm(K(0xdda87f),.7); M.skinD=sm(K(0xc48d64),.7); M.hair=sm(K(0x33261f),.9); M.shoe=sm(K(0x3a404a),.7); M.short=sm(K(0x49515f),.9); M.eye=sm(K(0x1a1512),.4);
    M.chrome=sm(K(0x9aa2ae),.35,.4); M.plate=sm(K(0x23272e),.6,.1); M.pad=sm(K(0x2d323a),.7); M.galv=sm(K(0x8a929e),.5,.3);
    M.frame=sm(K(0x2d323a),.6,.2); M.foam=sm(K(0x59616d),.9); M.wall=sm(K(0xe3e6eb),1); M.wood=sm(0xc9a26b,.7); M.yel=sm(0xffd54a,.5); M.tube=sm(K(0xe02d2d),.45); M.mini=sm(K(0xf2b600),.6); M.towel=sm(0x3d8bff,.9); M.chair=sm(0x5a3a22,.7);
  }
  // ---------- primitives ----------
  function cyl(rA,rB,mat,seg){ var g=new THREE.CylinderGeometry(rB,rA,1,seg||20); var m=new THREE.Mesh(g,mat); m.castShadow=true; m.receiveShadow=true; return m; } // rA at start, rB at end
  function lathe(pts,mat){ var g=new THREE.LatheGeometry(pts.map(function(q){ return new THREE.Vector2(q[0],q[1]); }),28); var m=new THREE.Mesh(g,mat); m.castShadow=true; m.receiveShadow=true; return m; }
  function placeT(m,a,b,lat,sl,sd){ var y=new THREE.Vector3().subVectors(b,a), len=y.length()||1e-4; y.normalize(); var x=lat.clone().addScaledVector(y,-lat.dot(y)); if(x.lengthSq()<1e-6) x=new THREE.Vector3(1,0,0); x.normalize(); var z=new THREE.Vector3().crossVectors(x,y); m.position.copy(a).addScaledVector(y,len*.5); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z)); m.scale.set(sl,len,sd); }
  // two halves: +z = front, -z = back
  function halves(mk,mF,mB){ var g=new THREE.Group(); [[-Math.PI/2,mF],[Math.PI/2,mB]].forEach(function(q){ var m=new THREE.Mesh(mk(q[0],Math.PI),q[1]); m.castShadow=true; m.receiveShadow=true; g.add(m); }); return g; }
  function lathe2(pts,mF,mB){ var P=pts.map(function(q){ return new THREE.Vector2(q[0],q[1]); }); return halves(function(a,l){ return new THREE.LatheGeometry(P,16,a,l); },mF,mB); }
  function cyl2(rA,rB,mF,mB){ return halves(function(a,l){ return new THREE.CylinderGeometry(rB,rA,1,12,1,false,a,l); },mF,mB); }
  function placeF(m,a,b,f,sl,sd){ var y=new THREE.Vector3().subVectors(b,a).normalize(); placeT(m,a,b,new THREE.Vector3().crossVectors(y,f),sl,sd); }
  function bend(a,b,c,key,fb){ var y=new THREE.Vector3().subVectors(b,a).normalize(), d=new THREE.Vector3().subVectors(c,b).normalize(), P=function(q){ return q.addScaledVector(y,-q.dot(y)); }; P(d); st.bd=st.bd||{}; var pv=st.bd[key], f; if(pv) f=P(pv.clone()); if(!f||f.length()<.05) f=P(fb.clone()); if(f.length()<.05) f=P(v(y.y,-y.x,.01)); f.normalize(); if(!pv&&d.length()>.12) f=d.clone(); else { if(d.dot(f)<0&&d.length()<.25) d.set(0,0,0); f.multiplyScalar(.6).add(d.multiplyScalar(.4)); } f.normalize(); st.bd[key]=f.clone(); return f; }
  function ball(r,mat){ var m=new THREE.Mesh(new THREE.SphereGeometry(r,22,16),mat); m.castShadow=true; return m; }
  function box(w,h,d,mat){ var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); m.castShadow=true; m.receiveShadow=true; return m; }
  function place(m,a,b,sx,sz){ var d=new THREE.Vector3().subVectors(b,a), len=d.length()||1e-4; m.position.copy(a).addScaledVector(d,.5); m.scale.set(sx||1,len,sz||1); m.quaternion.setFromUnitVectors(UP,d.normalize()); }
  function tube(a,b,r,mat,g){ var m=cyl(r,r,mat,14); place(m,a,b); g.add(m); return m; }
  function v(x,y,z){ return new THREE.Vector3(x,y,z); }

  // ---------- muscle highlight ----------
  var MN={chU:'صدر علوي',ch:'صدر',chL:'صدر سفلي',lat:'عريض الضهر',mid:'وسط الضهر',trap:'ترابيس',dF:'كتف أمامي',dS:'كتف جانبي',dR:'كتف خلفي',bi:'باي',br:'جنب الدراع',tri:'تراي',fa:'ساعد',abs:'بطن',obl:'جنب البطن',low:'أسفل الضهر',glu:'مؤخرة',gm:'مؤخرة جانبية',qu:'فخذ أمامية',ham:'فخذ خلفية',calf:'سمانة',neck:'رقبة'};
  var MM={pullup:'lat|mid bi br fa dR',chinup:'lat bi|mid br fa',negpull:'lat|mid bi br fa',assistpull:'lat bi|mid br fa',scappull:'mid|lat trap fa',
    dbbench:'ch|chU tri dF',incpress:'chU|ch dF tri',flyes:'ch|dF',pushup:'ch|tri dF abs',dipchest:'chL|ch tri dF',dipup:'tri|chL dF',negdip:'tri chL|dF',
    bbrow:'lat mid|dR bi low trap',onearmrow:'lat|mid dR bi fa',csrow:'mid lat|dR bi',ohp:'dF dS|tri trap',lateral:'dS|trap dF',revfly:'dR|mid trap',pullapart:'dR mid|trap',facepull:'dR|mid trap bi',dislocate:'dF dR|trap ch',
    bbcurl:'bi|br fa',inccurl:'bi|br',conc:'bi|br',hammer:'br|bi fa',wristcurl:'fa|',ohext:'tri|',skull:'tri|',dbkick:'tri|dR',pushdown:'tri|fa',ohband:'tri|',revnordic:'qu|',preacher:'bi|br',pulldown1:'lat|mid bi br dR',lowfly:'chU|ch dF',chop:'obl|abs',pulldown:'lat|mid bi br dR',superman:'low|glu ham mid',birddog:'low|glu abs dF',plank:'abs|obl low dF',revcurl:'br fa|bi',cablefly:'ch chL|dF',tubecurl:'ham|calf',shrug:'trap|fa',
    bulgarian:'qu glu|ham gm',goblet:'qu|glu low abs',stepup:'qu glu|ham calf',revlunge:'qu glu|ham',lunge:'qu glu|ham',bwsquat:'qu glu|ham',slrdl:'ham glu|low gm',rdl:'ham glu|low fa',hipthrust:'glu|ham qu',bridge:'glu|ham',sliderlc:'ham|glu calf',dblegcurl:'ham|calf',nordic:'ham|calf glu',abduction:'gm|glu',legswing:'ham|glu qu',
    calfsl:'calf|',seatcalf:'calf|',vkr:'abs|obl',hlr:'abs|obl fa',crunch:'abs|obl',sideplank:'obl|abs gm dS',catcow:'low|abs',jacks:'dS calf|qu',armcircle:'dS dF|dR',neckflex:'neck|',neckext:'neck|trap',necklatp:'neck|trap',chintuck:'neck|'};
  function hiSet(pose){ var h={}, q=(MM[pose]||'|').split('|'); q[1].split(' ').forEach(function(k){ if(k) h[k]=1; }); q[0].split(' ').forEach(function(k){ if(k) h[k]=2; }); return h; }
  // a glowing muscle belly, sitting on its body part and moving with it
  function belly(par,k,x,y,z,rx,ry,rz,tilt){ var L=st.hi[k]; if(!L) return; var g=new THREE.Group(), geo=new THREE.SphereGeometry(1,20,14), m=new THREE.Mesh(geo,L===2?M.hi:M.hi2), a=new THREE.Mesh(geo,L===2?M.halo:M.halo2); a.scale.setScalar(L===2?1.22:1.12); m.castShadow=false; g.add(m); g.add(a); g.position.set(x,y,z); g.scale.set(rx,ry,rz); if(tilt) g.rotation.z=tilt; par.add(g); }
  function pair(par,k,x,y,z,rx,ry,rz,tilt){ belly(par,k,x,y,z,rx,ry,rz,tilt); belly(par,k,-x,y,z,rx,ry,rz,-(tilt||0)); }

  // ---------- hand: wrist at origin, local +y = along forearm (distal), +x = toward thumb, +z = palm-facing ----------
  function seg(g,a,b,r,mat){ var c=cyl(r,r*.93,mat||M.skin,12); c.receiveShadow=false; place(c,a,b); g.add(c); var s=ball(r*.93,mat||M.skin); s.position.copy(b); g.add(s); return c; }
  function handG(gripR){ // gripR: handle radius when holding, null = open hand
    var g=new THREE.Group(), V3_=function(x,y,z){ return new THREE.Vector3(x,y,z); };
    var wr=ball(.031,M.skin); g.add(wr);
    var palm=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),M.skin); palm.scale.set(.044,.05,.018); palm.position.set(0,.045,0); palm.castShadow=true; g.add(palm);
    var thenar=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),M.skin); thenar.scale.set(.02,.03,.016); thenar.position.set(.024,.028,.006); g.add(thenar);
    var hypo=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),M.skin); hypo.scale.set(.017,.03,.014); hypo.position.set(-.028,.035,.004); g.add(hypo);
    // fingers: [x, knuckle y, lengths, radius]  (index on +x = thumb side)
    var F=[[.03,.088,[.042,.025,.02],.0094],[.01,.091,[.046,.028,.021],.0098],[-.01,.088,[.043,.027,.02],.0092],[-.029,.08,[.034,.021,.018],.0082]];
    var C=null;
    if(gripR){ var rf=.0095, rc=gripR+rf; C=V3_(0,.08,.018+gripR); }
    F.forEach(function(f){
      var x=f[0], P=V3_(x,f[1],0), kn=ball(f[3]*1.08,M.skin); kn.position.copy(P); g.add(kn);
      if(!gripR){ var a=0; [6,10,8].forEach(function(d,k){ a+=d*Math.PI/180; var Q=P.clone().add(V3_(0,Math.cos(a),Math.sin(a)).multiplyScalar(f[2][k])); seg(g,P,Q,f[3]*(1-k*.06)); P=Q; }); return; }
      // wrap around circle centred at C (in y-z plane), radius rc, going over the distal side toward the palm-facing side
      var cy=C.y, cz=C.z, ang=Math.atan2(P.z-cz,P.y-cy); // angle measured from +y toward +z
      f[2].forEach(function(L,k){ var best=ang, bd=1e9; for(var t=ang+.02; t<ang+3.2; t+=.01){ var Q=V3_(x,cy+rc*Math.cos(t),cz+rc*Math.sin(t)); var d=Math.abs(Q.distanceTo(P)-L); if(d<bd){ bd=d; best=t; } if(Q.distanceTo(P)>L) break; }
        ang=best; var Q=V3_(x,cy+rc*Math.cos(ang),cz+rc*Math.sin(ang)); seg(g,P,Q,f[3]*(1-k*.06)); P=Q; });
    });
    // thumb (2 segments + metacarpal) from the thenar side
    var B=V3_(.032,.018,.01), M1, T1, T2;
    if(gripR){ M1=V3_(.05,.05,.022); T1=V3_(.04,C.y+.012,C.z+gripR*.4+.016); T2=V3_(.014,C.y+.006,C.z+gripR+.014); }
    else { M1=V3_(.052,.042,.01); T1=V3_(.066,.068,.012); T2=V3_(.075,.092,.014); }
    seg(g,B,M1,.013); seg(g,M1,T1,.0115); seg(g,T1,T2,.0105);
    g.userData={C:C||V3_(0,.05,0), grip:!!gripR}; return g; }
  function gripRadius(ex,mode){ if(mode) return .03; var r=.02; (ex.eq||[]).forEach(function(q){ if(q.type==='bar'||q.type==='stick') r=.015; else if(q.type==='spring') r=.024; else if(q.type==='band') r=.019; }); (ex.fixed||[]).forEach(function(q){ if(q.type==='pullbar') r=.016; }); return r; }
  function gripSides(ex,mode){ var s={W1:0,W2:0}; if(mode) return {W1:1,W2:1};
    (ex.fixed||[]).forEach(function(q){ if(q.type==='pullbar'||q.type==='dip') s.W1=s.W2=1; });
    (ex.eq||[]).forEach(function(q){ var t=q.type, at=q.at;
      if(t==='bar'||t==='dbv'||t==='spring'||t==='stick'){ s.W1=s.W2=1; }
      else if(t==='db'){ (Array.isArray(at)?at:[at||'W1']).forEach(function(k){ if(k in s) s[k]=1; }); }
      else if(t==='band'){ [q.from,q.to].forEach(function(k){ if(typeof k==='string'&&k in s) s[k]=1; }); if(q.one&&ex.view==='front') s.W2=1; } });
    return s; }
  // ---------- body ----------
  function deltG(){ var g=new THREE.Group(), b=ball(.075,M.body); g.add(b); belly(g,'dF',.01,-.005,.05,.056,.064,.046); belly(g,'dS',.052,.008,0,.046,.066,.056); belly(g,'dR',.01,-.005,-.05,.056,.064,.046); return g; }
  function buildBody(hi){ st.hi=hi;
    var B={}, g=new THREE.Group(), add=function(m){ g.add(m); return m; };
    var mm=function(k,b){ return hi[k]===2? M.hi : hi[k]===1? M.hi2 : (b||M.body); };
    B.chest=add(lathe2([[0,-.5],[.108,-.5],[.118,-.3],[.136,-.05],[.15,.18],[.148,.32],[.132,.43],[.095,.49],[0,.5]],M.body,M.body)); B.abs=add(lathe2([[0,-.5],[.1,-.48],[.112,-.25],[.114,.2],[.11,.45],[.0,.5]],M.body,M.body)); B.pelvis=add(ball(.135,M.short));
    B.neck=add(cyl(hi.neck?.066:.05,hi.neck?.062:.045,mm('neck',M.skin))); B.trap=add(cyl(.07,.07,M.body));
    B.head=add(ball(.105,M.skin)); B.hair=add(new THREE.Mesh(new THREE.SphereGeometry(.108,22,16,0,Math.PI*2,0,Math.PI*.55),M.hair)); B.nose=add(ball(.02,M.skinD));
    B.eyeL=add(ball(.016,M.eye)); B.eyeR=add(ball(.016,M.eye));
    ['1','2'].forEach(function(s){
      B['delt'+s]=add(deltG()); B['ua'+s]=add(cyl2(.058,.044,M.body,M.body)); B['el'+s]=add(ball(.046,M.skin));
      B['fa'+s]=add(cyl(.045,.032,M.skin)); B['hand'+s]=add(handG(st.grip&&st.grip['W'+s]? st.gripR : null));
      B['hp'+s]=add(ball(.085,M.short)); B['th'+s]=add(cyl2(.088,.062,M.short,M.short)); B['kn'+s]=add(ball(.06,M.skin));
      B['sh'+s]=add(cyl2(.062,.04,M.skin,M.skin)); B['ft'+s]=add(box(.11,.075,.25,M.shoe)); B['lat'+s]=add(cyl(.07,.03,M.body)); B['lat'+s].visible=false;
    });
    var up=hi.chU===2; pair(B.chest,'ch',.066,up?.02:.12,.112,.074,up?.17:.23,.056); pair(B.chest,'chU',.064,.3,up?.112:.1,.074,up?.19:.12,.06); pair(B.chest,'chL',.063,-.08,.108,.066,.12,.05);
    pair(B.chest,'lat',.088,-.12,-.092,.062,.42,.058); pair(B.chest,'mid',.042,.2,-.122,.042,.24,.045);
    [-.24,.05,.34].forEach(function(y){ pair(B.abs,'abs',.034,y,.1,.033,.14,.03); }); pair(B.abs,'obl',.1,.05,.03,.034,.42,.06); pair(B.abs,'low',.04,.05,-.1,.034,.5,.036);
    B.nk=add(new THREE.Group()); belly(B.nk,'neck',0,0,0,.08,.075,.08); B.tz=add(new THREE.Group()); pair(B.tz,'trap',.075,0,0,.088,.05,.066,-.35);
    ['1','2'].forEach(function(s){ var u=B['ua'+s], t=B['th'+s], c=B['sh'+s], a=B['fa'+s], n=B['neck'];
      belly(u,'bi',0,.06,.032,.044,.34,.042); belly(u,'tri',0,.02,-.034,.05,.4,.044); pair(u,'br',.04,.2,.004,.024,.27,.034);
      belly(a,'fa',0,-.2,0,.053,.3,.052); pair(t,'qu',.038,.02,.046,.046,.42,.05); belly(t,'qu',0,-.05,.062,.04,.43,.044); pair(t,'ham',.034,.04,-.054,.04,.42,.044);
      pair(c,'calf',.026,-.2,-.036,.034,.26,.042);
      B['gl'+s]=add(new THREE.Group()); belly(B['gl'+s],'glu',0,0,0,.09,.098,.078); B['gm'+s]=add(new THREE.Group()); belly(B['gm'+s],'gm',0,0,0,.052,.075,.075); });
    B.g=g; return B;
  }
  function poseBody(B,j,o){
    var p={}, zs=.21, zh=(o.lat&&o.lat.zh)||.1;
    if(o.front){
      p.S=V(j.S); p.H=V(j.H); p.N=V(j.N); p.HD=V(j.HD);
      p.S1=V(j.Sr); p.S2=V(j.Sl); p.H1=V(j.Hr); p.H2=V(j.Hl);
      var FZ=FRONTZ[o.pose], fe=0, fw=0; if(FZ){ fe=FZ.ze[0]+(FZ.ze[1]-FZ.ze[0])*st.t; fw=FZ.zw[0]+(FZ.zw[1]-FZ.zw[0])*st.t; var sn=Math.sin(Math.PI*st.t); fe+=(FZ.arcE||0)*sn; fw+=(FZ.arcW||0)*sn; }
      p.E1=V(j.E1,fe); p.W1=V(j.W1,fw); p.E2=V(j.E2,fe); p.W2=V(j.W2,fw); p.K1=V(j.K1); p.A1=V(j.A1); p.K2=V(j.K2); p.A2=V(j.A2);
      if(FZ){ ['1','2'].forEach(function(k){ var Sh=p['S'+k], e=p['E'+k], w=p['W'+k], Lu=L.ua/S, Lf=L.fa/S; var du=e.clone().sub(Sh).normalize(); p['E'+k]=Sh.clone().addScaledVector(du,Lu); var df=w.clone().sub(e).normalize(); p['W'+k]=p['E'+k].clone().addScaledVector(df,Lf); }); }
      var AC=ACROSS[o.pose]; if(AC){ var mx=function(a,b){ return a+(b-a)*st.t; }, tn=mx(AC.turn[0],AC.turn[1])*Math.PI/180, hp=v(mx(AC.h[0][0],AC.h[1][0]),mx(AC.h[0][1],AC.h[1][1]),mx(AC.h[0][2],AC.h[1][2])+.16*Math.sin(Math.PI*st.t)); o.turn=tn;
        ['1','2'].forEach(function(k){ var d=p['S'+k].x-p.S.x, y=p['S'+k].y, Lu=L.ua/S, Lf=L.fa/S; p['S'+k]=v(p.S.x+d*Math.cos(tn),y,p.S.z-d*Math.sin(tn)); var w=hp.clone(); w.y+=(k==='1'?.03:-.03); var to=w.clone().sub(p['S'+k]), len=Math.min(to.length(),Lu+Lf-.004); to.normalize(); var al=(Lu*Lu-Lf*Lf+len*len)/(2*len), ht=Math.sqrt(Math.max(0,Lu*Lu-al*al)), dn=v(d>0?.4:-.4,-1,0); dn.addScaledVector(to,-dn.dot(to)).normalize(); p['E'+k]=p['S'+k].clone().addScaledVector(to,al).addScaledVector(dn,ht); p['W'+k]=p['S'+k].clone().addScaledVector(to,len); }); }
      p.T1=p.A1.clone().add(v(0,0,.16)); p.T2=p.A2.clone().add(v(0,0,.16));
    } else {
      p.S=V(j.S); p.H=V(j.H); p.N=V(j.N); p.HD=V(j.HD);
      p.S1=V(j.S,zs); p.S2=V(j.S,-zs); p.H1=V(j.H,zh); p.H2=V(j.H,-zh);
      var zw=o.zw, ze=o.ze, tt=st.t, lp=function(a){ return a[0]+(a[1]-a[0])*tt; }; if(o.lat){ ze=lp(o.lat.ze); zw=lp(o.lat.zw); }
      var ZE={'1':ze,'2':(o.lat&&o.lat.ze2)?lp(o.lat.ze2):ze}, ZW={'1':zw,'2':(o.lat&&o.lat.zw2)?lp(o.lat.zw2):zw};
      p.E1=V(j.E1,ZE['1']); p.W1=V(j.W1,ZW['1']); p.E2=V(j.E2,-ZE['2']); p.W2=V(j.W2,-ZW['2']);
      var Lu=L.ua/S, Lf=L.fa/S;
      [['1',1],['2',-1]].forEach(function(q){ var k=q[0], sg=q[1], Sh=p['S'+k];
        var e2=V(j['E'+k]), w2=V(j['W'+k]);
        var ze=ZE[k], zw=ZW[k], latV=o.side? v(0,(o.lat&&o.lat.flip)?-1:1,0) : v(0,0,1); var du=e2.clone().addScaledVector(latV,sg*ze).sub(Sh); if(du.lengthSq()<1e-6) du.set(0,-1,0); p['E'+k]=Sh.clone().addScaledVector(du.normalize(),Lu);
        var df=w2.clone().addScaledVector(latV,sg*zw).sub(e2.clone().addScaledVector(latV,sg*ze)); if(df.lengthSq()<1e-6) df.set(0,-1,0); p['W'+k]=p['E'+k].clone().addScaledVector(df.normalize(),Lf); });
      p.K1=V(j.K1,zh); p.A1=V(j.A1,zh); p.T1=V(j.T1,zh); p.K2=V(j.K2,-zh); p.A2=V(j.A2,-zh); p.T2=V(j.T2,-zh);
    }
    var spine=new THREE.Vector3().subVectors(p.S,p.H), sl=spine.length(), sd=spine.clone().normalize();
    var mid=p.H.clone().addScaledVector(sd,sl*.5);
    var wide=o.front||o.side;
    var chestA=mid.clone(), chestB=p.S.clone().addScaledVector(sd,-.02);
    var latA=o.front? v(1,0,0) : o.side? v(0,1,0) : v(0,0,1); 
    B.pelvis.position.copy(p.H); if(o.side) B.pelvis.scale.set(1,1.3,.8); else B.pelvis.scale.set(o.front?1.3:1,.8,o.front?1:1.3);
    // forward vector (face direction)
    var fwd = (o.front||o.side)? v(0,0,1) : v(sd.y,-sd.x,0); if(o.prone) fwd.negate(); if(o.turn) fwd.set(Math.sin(o.turn),0,Math.cos(o.turn)); fwd.normalize(); placeF(B.chest,chestA,chestB,fwd,1.22,.86); placeF(B.abs,p.H,mid,fwd,1.16,.84);
    // lats on sides of chest (for back highlight)
    ['1','2'].forEach(function(s,i){ var side=o.front? v(i?-.12:.12,0,0) : o.side? v(0,i?-.13:.13,0) : v(0,0,i?-.13:.13); place(B['lat'+s], p.H.clone().addScaledVector(sd,sl*.35).add(side).addScaledVector(fwd,-.04), p.S.clone().addScaledVector(sd,-.08).add(side).addScaledVector(fwd,-.05),1,1); });
    place(B.trap,p.S1,p.S2); place(B.neck,p.S,p.N);
    B.head.position.copy(p.HD); B.hair.position.copy(p.HD);
    var hdUp=new THREE.Vector3().subVectors(p.HD,p.N).normalize(); B.hair.quaternion.setFromUnitVectors(UP,hdUp.clone().addScaledVector(fwd,-.5).normalize());
    B.nose.position.copy(p.HD).addScaledVector(fwd,.105); st.fwd=fwd;
    var lat=o.front? v(1,0,0): o.side? v(0,1,0) : v(0,0,1);
    B.eyeL.position.copy(p.HD).addScaledVector(fwd,.09).addScaledVector(hdUp,.03).addScaledVector(lat,.04);
    B.eyeR.position.copy(p.HD).addScaledVector(fwd,.09).addScaledVector(hdUp,.03).addScaledVector(lat,-.04);
    ['1','2'].forEach(function(s){
      var outv=p['S'+s].clone().sub(p['S'+(s==='1'?'2':'1')]).normalize(), dz=fwd.clone().addScaledVector(outv,-fwd.dot(outv)).normalize(), dy=new THREE.Vector3().crossVectors(dz,outv); B['delt'+s].position.copy(p['S'+s]); B['delt'+s].quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(outv,dy,dz)); placeF(B['ua'+s],p['S'+s],p['E'+s],bend(p['S'+s],p['E'+s],p['W'+s],'a'+s,fwd),1,1); B['el'+s].position.copy(p['E'+s]); place(B['fa'+s],p['E'+s],p['W'+s]);
      var fd=new THREE.Vector3().subVectors(p['W'+s],p['E'+s]).normalize();
      var neu=o.neutral, side3=v(0,0,p['W'+s].z>=0?1:-1), sag=new THREE.Vector3().crossVectors(fd,v(0,0,1)); if(sag.lengthSq()<1e-4) sag=fwd.clone(); sag.normalize(); if(sag.dot(fwd)<0) sag.negate();
      var hk=(st.hk=st.hk||{})[s]=st.hk[s]||{}, ga=o.gripY? v(0,1,0) : (neu && !o.front)? sag : v(0,0,1);
      if(hk.ga&&ga.dot(hk.ga)<0) ga.negate(); hk.ga=ga.clone();
      var gx=ga.clone().addScaledVector(fd,-ga.dot(fd)), gl=gx.length(); if(hk.gx){ var pg=hk.gx.clone().addScaledVector(fd,-hk.gx.dot(fd)).normalize(), kk=Math.min(1,gl/.5); gx.multiplyScalar(kk*kk).addScaledVector(pg,(1-kk*kk)*.5); } if(gx.lengthSq()<1e-4) gx=fwd.clone().cross(fd); gx.normalize(); hk.gx=gx.clone();
      var pn=new THREE.Vector3().crossVectors(gx,fd).normalize(), ref=new THREE.Vector3().subVectors(p['S'+s],p['E'+s]); ref.addScaledVector(fd,-ref.dot(fd));
      if(neu && !o.front) ref=side3.clone().negate(); if(ref.lengthSq()<.0004) ref=fwd.clone(); hk.str=Math.abs(pn.dot(ref));
      if(pn.dot(hk.pn||ref)<0) pn.negate(); hk.pn=pn.clone(); // palm-facing direction, continuous between frames
      var gx2=new THREE.Vector3().crossVectors(fd,pn).normalize(); p['GA'+s]=gx2.clone();
      var H=B['hand'+s], ud=H.userData, W=p['W'+s];
      var mid3=o.front? v(p.S.x,W.y,W.z) : v(W.x,W.y,0); var tw=(neu&&!o.front)? gx2.dot(fwd)+gx2.dot(sag) : new THREE.Vector3().subVectors(mid3,W).dot(gx2);
      if(Math.abs(tw)<1e-3) tw=(s==='1'?1:-1)*(o.front?1:-1)*(gx2.x+gx2.z>=0?1:-1)*1e-3;
      hk.tw=tw; var xs=hk.xs||(tw>0?1:-1); if(hk.flat==null) hk.fl=W.y<.16||['dbkick','slrdl','conc','onearmrow'].indexOf(o.pose)>=0||(st.ex.fixed||[]).some(function(q){ return q.type==='bench'&&Math.abs(W.y-(GROUND+2-q.y)/S)<.07; });
      if(!ud.grip && (hk.flat==null?hk.fl:hk.flat)){ // open hand resting flat on floor / bench
        var hy=new THREE.Vector3(fd.x,0,fd.z); if(hy.lengthSq()<.01) hy=fwd.clone().setY(0); if(hy.lengthSq()<.01) hy=v(1,0,0); hy.normalize();
        var hz=v(0,-1,0), hx=new THREE.Vector3().crossVectors(hy,hz).multiplyScalar(xs);
        H.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(hx.clone().multiplyScalar(xs),hy,hz)); H.scale.set(xs,1,1);
        H.position.copy(W); H.position.y=Math.max(W.y,.021); p['G'+s]=H.position.clone();
      } else {
        H.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(gx2.clone().multiplyScalar(xs),fd,pn).multiply(new THREE.Matrix4().makeScale(xs,1,1)));
        H.scale.set(xs,1,1); H.position.copy(W);
        p['G'+s]=W.clone().addScaledVector(fd,ud.C.y).addScaledVector(pn,ud.C.z);
      }
      B['hp'+s].position.copy(p['H'+s]); placeF(B['th'+s],p['H'+s],p['K'+s],bend(p['H'+s],p['K'+s],p['A'+s],'t'+s,fwd.clone().negate()).negate(),1,1); B['kn'+s].position.copy(p['K'+s]); (function(){ var th=p['K'+s].clone().sub(p['H'+s]).normalize(), hb=st.bd['t'+s], ax=new THREE.Vector3().crossVectors(th,hb), sd2=p['A'+s].clone().sub(p['K'+s]).normalize(), bk=new THREE.Vector3().crossVectors(ax,sd2).normalize(); placeF(B['sh'+s],p['K'+s],p['A'+s],bk.negate(),1,1);
        var q=B['delt'+s].quaternion; if(s==='1'){ B.nk.position.copy(p.S).lerp(p.HD,.42); B.nk.quaternion.copy(q); B.tz.position.copy(p.S).addScaledVector(sd,.05).addScaledVector(fwd,-.03); B.tz.quaternion.copy(q); } B['gl'+s].position.copy(p['H'+s]).addScaledVector(fwd,-.062).addScaledVector(sd,-.015); B['gl'+s].quaternion.copy(q); B['gm'+s].position.copy(p['H'+s]).addScaledVector(outv,.062).addScaledVector(sd,.035); B['gm'+s].quaternion.copy(q); })();
      var fdir=new THREE.Vector3().subVectors(p['T'+s],p['A'+s]); var fc=p['A'+s].clone().addScaledVector(fdir,.45); B['ft'+s].position.copy(fc); fc.y-=0;
      var fz=fdir.clone().normalize(); B['ft'+s].quaternion.setFromUnitVectors(v(0,0,1),fz);
    });
    return p;
  }

  // ---------- equipment (from Mostafa's photos) ----------
  function dumbbell(axis){ // chrome spinlock handle + black plates + collars
    var g=new THREE.Group(); var h=cyl(.017,.017,M.chrome); h.scale.y=.36; g.add(h);
    var grip=cyl(.02,.02,M.chrome); grip.scale.y=.12; g.add(grip);
    [-1,1].forEach(function(sg){ [0,1].forEach(function(k){ var pl=new THREE.Mesh(new THREE.CylinderGeometry(.085,.085,.03,26),M.plate); pl.position.y=sg*(.085+k*.034); pl.castShadow=true; g.add(pl); });
      var col=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.025,14),M.chrome); col.position.y=sg*.15; g.add(col); });
    if(axis==='z') g.rotation.x=Math.PI/2; else if(axis==='x') g.rotation.z=Math.PI/2; return g; }
  function barbell(){ var g=new THREE.Group(), len=1.5; var h=cyl(.015,.015,M.chrome); h.scale.y=len; g.add(h);
    [-1,1].forEach(function(sg){ var pl=new THREE.Mesh(new THREE.CylinderGeometry(.165,.165,.04,32),M.plate); pl.position.y=sg*.5; pl.castShadow=true; g.add(pl);
      var hub=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.06,16),M.chrome); hub.position.y=sg*.5; g.add(hub); });
    g.rotation.x=Math.PI/2; return g; }
  function disc(r,flat){ var m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.03,28),M.plate); if(!flat) m.rotation.z=Math.PI/2; m.castShadow=true; return m; }
  function buildEquip(ex,front){
    var dyn=[], g=new THREE.Group();
    (ex.eq||[]).forEach(function(q){
      if(q.type==='db'){ (q.at||['W1']).forEach(function(w){ var d=dumbbell('y'); g.add(d); dyn.push(function(p){ if(w==='A1'||w==='A2'){ var sh=new THREE.Vector3().subVectors(p.A1,p.K1).normalize(); d.position.copy(p.A1).lerp(p.A2,.5).addScaledVector(sh,.2); d.quaternion.setFromUnitVectors(UP,sh); return; } var k=w==='W2'?'2':'1'; d.position.copy(p['G'+k]); if(p['GA'+k]) d.quaternion.setFromUnitVectors(UP,p['GA'+k]); }); }); }
            else if(q.type==='dbv'){ var d=dumbbell('y'); g.add(d); dyn.push(function(p){ var a=p.G1,b=p.G2; if(a.distanceTo(b)<.45){ d.position.copy(a).lerp(b,.5); if(!st.o.front) d.position.z=0; } else d.position.copy(a); d.position.y-=.055; if(st.o.pose==='goblet') d.position.addScaledVector(st.fwd||v(1,0,0),.045); }); }
      else if(q.type==='bar'){ var b=barbell(); g.add(b); var at=q.at||'W1'; dyn.push(function(p,j){ var o0=q.off||[0,0], o1=q.offb||o0, o=[o0[0]+(o1[0]-o0[0])*st.t, o0[1]+(o1[1]-o0[1])*st.t]; var base=at==='W1'? p.G1.clone() : V(j[at]); if(at==='W1'){ b.position.set(base.x, base.y, 0); return; } if(at==='H'){ b.position.set(base.x, base.y+.17, 0); return; } b.position.set(base.x+o[0]/S, base.y-o[1]/S, 0); }); }
      else if(q.type==='plate'){ var d2=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.026,28),M.plate); d2.castShadow=true; g.add(d2); dyn.push(function(p,j){ if(q.at==='HD'){ var f=(st.fwd||v(0,1,0)).clone(); if(q.side==='back') f.negate(); if(q.side==='up') f=v(0,1,0); d2.position.copy(p.HD).addScaledVector(f,.12); d2.quaternion.setFromUnitVectors(UP,f); } else { var f2=(st.fwd||UP).clone(), vv=(q.at==='W1'&&p.G1&&p.G2)? p.G1.clone().lerp(p.G2,.5) : (p[q.at]||V(j[q.at])); d2.position.copy(vv).addScaledVector(f2,-.03); d2.quaternion.setFromUnitVectors(UP,f2); } }); }
      else if(q.type==='spring'){ var gs=new THREE.Group(); g.add(gs); var hs=[box(.05,.14,.05,M.frame),box(.05,.14,.05,M.frame)]; hs.forEach(function(x){gs.add(x);}); var sp=[0,1,2].map(function(){ var c=cyl(.014,.014,M.chrome,8); gs.add(c); return c; });
        dyn.push(function(p){ hs[0].position.copy(p.G1); hs[1].position.copy(p.G2); sp.forEach(function(c,i){ var o=v(0,(i-1)*.035,0); place(c,p.G1.clone().add(o),p.G2.clone().add(o)); }); }); }
      else if(q.type==='stick'){ var c=cyl(.016,.016,M.wood); g.add(c); dyn.push(function(p){ var a=p.G1.clone(), b2=p.G2.clone(), d3=new THREE.Vector3().subVectors(b2,a).normalize().multiplyScalar(.25); a.sub(d3); b2.add(d3); place(c,a,b2); }); }
      else if(q.type==='mini'){ var ring=new THREE.Mesh(new THREE.TorusGeometry(1,.13,10,40),M.mini); ring.castShadow=true; g.add(ring); dyn.push(function(p){ var a=p.K1.clone().lerp(p.H1,.2), b=p.K2.clone().lerp(p.H2,.2), x=a.clone().sub(b), d=x.length(); x.normalize(); var z=p.K1.clone().add(p.K2).sub(p.H1).sub(p.H2); z.addScaledVector(x,-z.dot(x)).normalize(); var y=new THREE.Vector3().crossVectors(z,x); ring.position.copy(a).lerp(b,.5); ring.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z)); ring.scale.set(d/2+.082,.09,.22); }); }
      else if(q.type==='band'||q.type==='bandJ'){ var fr=q.from||'W1', two=(fr==='W1'||fr==='W2'), cs2=[cyl(.011,.011,M.tube,10)], hd=[]; if(two&&!q.one) cs2.push(cyl(.011,.011,M.tube,10)); cs2.forEach(function(c){ g.add(c); }); if(two&&q.h) hd=(q.one?[1]:[1,2]).map(function(){ var h=cyl(.021,.021,M.foam); h.scale.y=.13; g.add(h); return h; });
        dyn.push(function(p,j){ var b0= q.type==='bandJ'? V(j[q.to]) : V(q.to), end=function(w){ var e=b0.clone(); if(q.sp) e.z=w.z>=0?q.sp:-q.sp; return e; };
          if(two){ (q.one?[p.G1]:[p.G1,p.G2]).forEach(function(w,i){ place(cs2[i],w,end(w)); if(hd[i]){ hd[i].position.copy(w); hd[i].quaternion.setFromUnitVectors(UP,p['GA'+(i+1)]); } }); return; }
          var a; if(fr==='A1'||fr==='A2'){ a=p[fr].clone(); a.addScaledVector(b0.clone().sub(a).normalize(),.05); place(cs2[0],a,b0); return; } a=fr==='HD'? p.HD.clone() : V(j[fr]); place(cs2[0],a,b0); }); }
    });
    return {g:g,dyn:dyn};
  }
  // adjustable bench from photo: short seat pad + long back pad, silver square-tube frame, T feet, ladder bracket
  function benchFlat(x1,x2,top,g){
    var w=(x2-x1), seatL=Math.min(.38,w*.32), gap=.03, backL=w-seatL-gap, padT=.075, padW=.29;
    var seat=box(seatL,padT,padW,M.pad); seat.position.set(x2-seatL/2,top-padT/2,0); g.add(seat);
    var back=box(backL,padT,padW,M.pad); back.position.set(x1+backL/2,top-padT/2,0); g.add(back);
    var rail=box(w-.06,.05,.05,M.galv); rail.position.set((x1+x2)/2,top-padT-.03,0); g.add(rail);
    [x1+.1,x2-.1].forEach(function(lx){ var post=box(.05,top-padT-.03,.05,M.galv); post.position.set(lx,(top-padT-.03)/2,0); g.add(post); var foot=box(.06,.05,.46,M.galv); foot.position.set(lx,.025,0); g.add(foot); });
    var br=box(.18,.025,.06,M.frame); br.position.set(x2-seatL-.12,top-padT-.07,0); br.rotation.z=-.35; g.add(br);
  }
  function benchIncline(seatA,seatB,backA,backB,g){ // seat & back as given segments (3D points)
    [[seatA,seatB],[backA,backB]].forEach(function(s){ var d=new THREE.Vector3().subVectors(s[1],s[0]), len=d.length(); var m=box(.075,len,.29,M.pad), up=new THREE.Vector3(-d.y,d.x,0).normalize(); if(up.y<0) up.negate(); m.position.copy(s[0]).addScaledVector(d,.5).addScaledVector(up,.05); // the drawn line is the middle of a thicker pad, so lift it to touch the body
      m.quaternion.setFromUnitVectors(UP,d.clone().normalize()); g.add(m); });
    var lowY=Math.min(seatA.y,seatB.y)-.01; var minX=Math.min(seatA.x,seatB.x,backA.x,backB.x), maxX=Math.max(seatA.x,seatB.x,backA.x,backB.x);
    var rail=box(maxX-minX,.05,.05,M.galv); rail.position.set((minX+maxX)/2,lowY,0); g.add(rail);
    [minX+.08,maxX-.08].forEach(function(lx){ var post=box(.05,lowY,.05,M.galv); post.position.set(lx,lowY/2,0); g.add(post); var foot=box(.06,.05,.46,M.galv); foot.position.set(lx,.025,0); g.add(foot); });
    var top=backB.y>backA.y?backB:backA, low=backB.y>backA.y?backA:backB; var mid=low.clone().lerp(top,.55); var strut=cyl(.022,.022,M.galv); place(strut,v(mid.x+ (top.x>low.x?-.0:0),lowY,0),mid); g.add(strut);
  }
  // wall-mounted pull-up / dip / knee-raise station from photo
  // dir: +1 → wall is on +x side (user faces wall); -1 → wall on −x side (user's back to wall)
  function station(g, wallX, dir, ytop, ybot){
    var X=function(d){ return wallX - dir*d; }, half=.33;
    var wall=box(.06,2.6,2.4,M.wall.clone()); wall.position.set(wallX+dir*.03,1.3,0); wall.receiveShadow=true; g.add(wall); st.walls.push({m:wall,x:wallX,open:-dir});
    // frame verticals + top & bottom bars
    [-half,half].forEach(function(z){ var vt=box(.045,ytop-ybot+.06,.045,M.frame); vt.position.set(X(.03),(ytop+ybot)/2,z); g.add(vt); });
    tube(v(X(.05),ytop,-half-.02),v(X(.05),ytop,half+.02),.02,M.frame,g); tube(v(X(.05),ybot,-half),v(X(.05),ybot,half),.02,M.frame,g);
    // wall hooks
    [-.17,.17].forEach(function(z){ var hk=box(.07,.12,.03,M.frame); hk.position.set(X(.04),ytop+.05,z); g.add(hk); });
    // pull-up: angled forward grips with foam (wide, semi-neutral)
    [-1,1].forEach(function(sg){ var base=v(X(.05),ytop,sg*half), tip=v(X(.62),ytop+.02,sg*.46); tube(base,tip,.02,M.frame,g);
      var f0=base.clone().lerp(tip,.45); var foam=cyl(.033,.033,M.foam); place(foam,f0,tip); g.add(foam); });
    // short neutral foam handles hanging from top bar
    [-.12,.12].forEach(function(z){ var a=v(X(.06),ytop,z), b=v(X(.06),ytop-.2,z); var fh=cyl(.03,.03,M.foam); place(fh,a,b); g.add(fh); });
    // back pad on wall
    var bp=box(.07,.24,.3,M.pad); bp.position.set(X(.07),ybot+.17,0); g.add(bp);
    // dip arms + elbow pads + vertical grips
    [-1,1].forEach(function(sg){ var z=sg*.3; var a=v(X(.04),ybot,z), b=v(X(.58),ybot,z); tube(a,b,.022,M.frame,g);
      var foam=cyl(.034,.034,M.foam); place(foam,v(X(.36),ybot,z),b); g.add(foam);
      var brace=cyl(.018,.018,M.frame); place(brace,v(X(.04),ybot-.25,z),v(X(.3),ybot,z)); g.add(brace);
      var pad=box(.26,.06,.12,M.pad); pad.position.set(X(.18),ybot+.05,z); g.add(pad);
      var vg=cyl(.032,.032,M.foam); place(vg,v(X(.33),ybot+.02,sg*.38),v(X(.33),ybot+.26,sg*.38)); g.add(vg);
      tube(v(X(.33),ybot,z),v(X(.33),ybot+.02,sg*.38),.016,M.frame,g); });
  }
  function buildFixed(ex,o){
    var g=new THREE.Group(), j0=joints(ex,0), j1=ex.b?joints(ex,1):j0;
    if(o.mode==='hang'){ var w=st.p0.G1; station(g, w.x+.62, 1, w.y, w.y-.855); }
    else if(o.mode==='dip'){ var w2=st.p0.G1; station(g, w2.x-.4, -1, w2.y+.86, w2.y); }
    else if(o.mode==='vkr'){ var e=V(j0.E1), h=V(j0.H); station(g, h.x-.16, -1, e.y+.76, e.y-.09); }
    var pads=[];
    (ex.fixed||[]).forEach(function(q){
      if(o.mode && (q.type==='pullbar'||q.type==='dip'||q.type==='pad'||q.type==='wall')) return;
      if(q.type==='bench'){ var bg=new THREE.Group(); benchFlat((q.x1-st.cx)/S,(q.x2-st.cx)/S,(GROUND+2-q.y)/S,bg); bg.position.z=q.z||0; g.add(bg); }
      else if(q.type==='station'){ var ax=(q.x-st.cx)/S, ay=(GROUND+2-q.y)/S; station(g,ax+q.dir*.36,q.dir,q.low?ay+.855:ay,q.low?ay:ay-.855); }
      else if(q.type==='pad'){ pads.push(q); }
      else if(q.type==='step'){ var h2=(GROUND-q.y)/S; var m2=box(q.w/S,h2,.36,M.pad); m2.position.set((q.x+q.w/2-st.cx)/S,h2/2,0); g.add(m2); }
      else if(q.type==='box'){ var isTowel=q.c==='#ffd54a', isChair=o.pose==='assistpull'; var bm=box(q.w/S,isTowel?.02:q.h/S,isTowel?.3:.4,isTowel?M.towel:(isChair?M.chair:M.plate)); bm.position.set((q.x+q.w/2-st.cx)/S,isTowel?.01:(GROUND+2-q.y-q.h/2)/S,0); g.add(bm); }
      else if(q.type==='wall'){ var wx=(q.x-st.cx)/S; var wl=box(.06,2.2,1.4,M.wall.clone()); wl.position.set(wx,1.2,0); wl.receiveShadow=true; g.add(wl); st.walls.push({m:wl,x:wx,open:wx>0?-1:1}); }
      else if(q.type==='anchor'){ var an=ball(.03,M.yel); an.position.copy(V([q.x,q.y])); g.add(an); }
    });
    if(pads.length){ // incline bench: first pad = back, second = seat (if present)
      var back=pads[0], seat=pads[1]; if(back.z){ var g0=g; g=new THREE.Group(); g.position.z=back.z; g0.add(g); }
      if(seat){ benchIncline(V(seat.a),V(seat.b),V(back.a),V(back.b),g); }
      else { var a=V(back.a), b=V(back.b); var d=new THREE.Vector3().subVectors(b,a); var m=box(.075,d.length(),.29,M.pad); m.position.copy(a).addScaledVector(d,.5); m.quaternion.setFromUnitVectors(UP,d.clone().normalize()); g.add(m);
        if(back.leg){ var lg=V(back.leg); var post=box(.05,lg.y,.05,M.galv); post.position.set(lg.x,lg.y/2,0); g.add(post); var foot=box(.06,.05,.46,M.galv); foot.position.set(lg.x,.025,0); g.add(foot); } }
    }
    return g0||g;
  }

  // ---------- scene ----------
  function ease(x){ return x<.5? 4*x*x*x : 1-Math.pow(-2*x+2,3)/2; }
  function phaseT(ms){ var c=[300,700,350,1250], tot=2600, x=ms%tot; if(x<c[0]) return 0; x-=c[0]; if(x<c[1]) return ease(x/c[1]); x-=c[1]; if(x<c[2]) return 1; x-=c[2]; return 1-ease(x/c[3]); }
  function open(host, exDef, color, opts){
    opts=opts||{};
    return loadThree().then(function(){ close(); var T=THREE; UP=new T.Vector3(0,1,0);
      var pose=opts.pose||'', mode= HANG.indexOf(pose)>=0?'hang' : DIP.indexOf(pose)>=0?'dip' : VKR.indexOf(pose)>=0?'vkr' : null;
      st={ex:exDef, t:0, play:true, speed:1, clock:0, last:performance.now(), el:.2, dist:4.4, host:host,
        o:{lat:LAT[pose]||null, gripY:GRIPY.indexOf(pose)>=0, neutral:NEUTRAL.indexOf(pose)>=0, front:exDef.view==='front', side:SIDE.indexOf(pose)>=0, lift:(SIDE.indexOf(pose)>=0?.1:0), prone:PRONE.indexOf(pose)>=0, mode:mode, pose:pose, zs:.2, zw: mode==='hang'?.44: mode==='dip'?.3: (mode==='vkr'?.38:.22), ze: mode==='hang'?.36: mode==='dip'?.27:(mode==='vkr'?.3:.23)}};
      st.walls=[];
      st.az = exDef.view==='front'? .35 : (mode==='hang'? -.9 : .6);
      if(!mode && (exDef.fixed||[]).some(function(q){return q.type==='wall';})) st.az=-.75;
      var BK={ohband:[.75,.1],revnordic:[.75,.12],preacher:[.95,.3],pulldown1:[-.9,.15],lowfly:[1.05,.16],chop:[-.45,.12],superman:[-.6,.55],birddog:[-.6,.45],plank:[.7,.05],revcurl:[1.15],pulldown:[-.9,.15],cablefly:[1.05,.18],pushdown:[-.7,.15],tubecurl:[-.35,.15],dbbench:[1,.62],incpress:[1.1,.42],flyes:[1,.62],pushup:[1.1,-.05],dipchest:[1,.12],vkr:[1.25,.12],neckflex:[1.2,.75],necklatp:[.5,.5],bbcurl:[1.15],inccurl:[1.15,.3],ohp:[1.15],shrug:[2.6],pullapart:[2.6],revfly:[-.7,.5],bbrow:[-.5,.55],onearmrow:[-.3,.6],rdl:[-.9,.25],slrdl:[-.9,.25],dblegcurl:[-.4,.5],calfsl:[-2.2],seatcalf:[-.7,.05],hipthrust:[-.7,.02],sliderlc:[-.5,.02],bridge:[-.7,.02],crunch:[.7,.6],abduction:[-.5,.5],dbkick:[-.6,.3],skull:[-.5,.2],ohext:[-.7],neckext:[-.8,.4],facepull:[-.95,.2],legswing:[-.7],goblet:[.7],dipup:[-.8]}[pose]; if(BK){ st.az=BK[0]; if(BK[1]!=null) st.el=BK[1]; }
      var j0=joints(exDef,0), xs=[], ys=[]; var jb=exDef.b?joints(exDef,1):j0;
      [j0,jb].forEach(function(J){ for(var k in J){ xs.push(J[k][0]); ys.push(GROUND+2-J[k][1]); } });
      st.cx=(Math.min.apply(null,xs)+Math.max.apply(null,xs))/2;
      st.cy=Math.max(.7,(Math.min.apply(null,ys)+Math.max.apply(null,ys))/2/S); if(mode==='hang') st.cy+=.1; var bh=(Math.max.apply(null,ys)-Math.min.apply(null,ys))/S+.5, bw=(Math.max.apply(null,xs)-Math.min.apply(null,xs))/S+.75, asp=host.clientWidth/host.clientHeight; st.dist=Math.max(2.8,Math.min(6,Math.max(bh/2/.325,bw/2/(.325*asp))+(mode==='vkr'?1.7:mode?.75:.55))); if(mode==='vkr') st.cy+=.35; if((exDef.fixed||[]).some(function(q){ return q.type==='station'; })){ st.cy=Math.max(st.cy,.98); st.dist=Math.max(st.dist,3.6)+(pose==='tubecurl'||pose==='cablefly'?1:.7); }
      var w=host.clientWidth, h=host.clientHeight;
      if(!R){ R=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'}); R.shadowMap.enabled=true; R.shadowMap.type=T.PCFShadowMap; R.outputEncoding=T.sRGBEncoding; bindOrbit(R.domElement); }
      var r=R; r.setPixelRatio(Math.min(2,window.devicePixelRatio||1)); r.setSize(w,h);
      host.innerHTML=''; host.appendChild(r.domElement); st.r=r;
      var sc=new T.Scene(); sc.background=new T.Color(opts.dark?0x181b21:0xf2f3f5); st.sc=sc;
      st.cam=new T.PerspectiveCamera(36,w/h,.05,50);
      sc.add(new T.HemisphereLight(0xffffff,0xaab0ba,.62));
      var dl=new T.DirectionalLight(0xffffff,.62); dl.position.set(2.2,4.2,3.2); dl.castShadow=true; dl.shadow.mapSize.set(1024,1024); dl.shadow.radius=4; dl.shadow.bias=-.0006; var c=dl.shadow.camera; c.left=-2.6;c.right=2.6;c.top=2.8;c.bottom=-2.4; sc.add(dl);
      var fill=new T.DirectionalLight(0xffffff,.2); fill.position.set(-3,2.5,-2.5); sc.add(fill);
      var floor=new T.Mesh(new T.CircleGeometry(30,48),new T.ShadowMaterial({opacity:opts.dark?.45:.16})); floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; sc.add(floor);
      mats(color);
      st.grip=gripSides(exDef,mode); st.gripR=gripRadius(exDef,mode);
      st.body=buildBody(hiSet(pose)); sc.add(st.body.g);
      st.p0=settle();
      st.eq=buildEquip(exDef,st.o.front); sc.add(st.eq.g);
      sc.add(buildFixed(exDef,st.o));
      frame(); st.raf=requestAnimationFrame(loop);
      st.ro=function(){ if(!st) return; var w2=host.clientWidth,h2=host.clientHeight; r.setSize(w2,h2); st.cam.aspect=w2/h2; st.cam.updateProjectionMatrix(); }; window.addEventListener('resize',st.ro);
      return st;
    });
  }
  function settle(){ var ex=st.ex, T=ex.b?24:0, run=function(t){ st.t=t; return poseBody(st.body,joints(ex,t),st.o); }, best={1:[-1,0],2:[-1,0]}, i;
    for(i=0;i<=T;i++){ st.hk=null; st.bd=null; run(T?i/T:0); ['1','2'].forEach(function(s){ var h=st.hk[s]; if(h.str>best[s][0]+.02) best[s]=[h.str,i,h.pn.clone(),h.ga.clone(),h.gx.clone(),h.fl]; }); }
    var PALM={preacher:'u',revcurl:'b',bbrow:'b',rdl:'b',ohp:'f',dbbench:'d',incpress:'d',skull:'d',hipthrust:'d',bbcurl:'f',inccurl:'f',conc:'f',chinup:'b',assistpull:'b',wristcurl:'u',lateral:'i',pulldown:'f',pulldown1:'f',lowfly:'i',cablefly:'i',pushdown:'f',facepull:'n'}, rule=PALM[st.o.pose];
    var keep={}; ['1','2'].forEach(function(s){ var q=best[s], sum=0, k; st.hk=null; st.bd=null; run(T?q[1]/T:0); for(k=q[1];k<=T;k++){ run(T?k/T:0); sum+=st.hk[s].tw; } for(k=T;k>=0;k--){ run(T?k/T:0); sum+=st.hk[s].tw; } keep[s]=st.hk[s]; });
    var p0=run(0), up=p0.S.clone().sub(p0.H).normalize(), rt=new THREE.Vector3().crossVectors(st.fwd,up), one=p0.S1.clone().sub(p0.S2), r1=one.dot(rt)>0;
    ['1','2'].forEach(function(s){ var h=keep[s]; h.xs=(s==='1')===r1?1:-1; var want= rule==='f'?st.fwd.clone(): rule==='b'?st.fwd.clone().negate(): rule==='d'?up.clone().negate(): rule==='u'?UP.clone(): rule==='n'?UP.clone().negate(): rule==='i'?one.clone().multiplyScalar(s==='1'?-1:1): null;
      if(want&&h.pn.dot(want)<0){ h.pn.negate(); } });
    st.hk=keep; ['1','2'].forEach(function(s){ st.hk[s].flat=!!best[s][5]; });
    // seed limb fronts from the most bent moment, then walk back to the start
    var lim=[['S','E','W'],['H','K','A']], bk=[0,0]; for(i=0;i<=T;i++){ var p=run(T?i/T:0); lim.forEach(function(l,n){ var u=p[l[1]+'1'].clone().sub(p[l[0]+'1']).normalize(), w=p[l[2]+'1'].clone().sub(p[l[1]+'1']).normalize(), c=1-Math.abs(u.dot(w)); if(!bk[n]||c>bk[n][0]) bk[n]=[c,i]; }); }
    var seed={}; ['a','t'].forEach(function(k,n){ st.bd=null; for(i=bk[n][1];i>=0;i--) for(var z=0;z<3;z++) run(T?i/T:0); ['1','2'].forEach(function(s){ seed[k+s]=st.bd[k+s]; }); }); st.bd=seed; st.hk=keep; st.t=0; return run(0); }
  function pulse(){ var k=.5+.5*Math.sin(performance.now()/420), t=st.t; M.hi.emissive.copy(st.C).multiplyScalar(.22+.3*k); M.hi2.emissive.copy(st.C2).multiplyScalar(.1+.16*k); M.halo.opacity=.16+.26*k; M.halo2.opacity=.06+.1*k; }
  function frame(){ pulse();
    var j=joints(st.ex,st.t), p=poseBody(st.body,j,st.o);
    st.eq.dyn.forEach(function(f){ f(p,j); });
    var c=st.cam, tgt=st.focus? st.focus(p) : new THREE.Vector3(0,st.cy,0);
    c.position.set(st.dist*Math.cos(st.el)*Math.sin(st.az), tgt.y+st.dist*Math.sin(st.el), st.dist*Math.cos(st.el)*Math.cos(st.az)); c.lookAt(tgt);
    st.walls.forEach(function(w){ var behind=(c.position.x-w.x)*w.open<0; var m=w.m.material; m.transparent=behind; m.opacity=behind?.12:1; m.depthWrite=!behind; });
    st.r.render(st.sc,c);
  }
  function loop(now){ if(!st) return; var dt=Math.min(100,now-st.last); st.last=now; if(document.hidden){ st.raf=requestAnimationFrame(loop); return; }
    if(st.play && st.ex.b){ st.clock+=dt*st.speed; st.t=phaseT(st.clock); if(st.onPhase) st.onPhase(st.t); }
    frame(); st.raf=requestAnimationFrame(loop); }
  function bindOrbit(el){ var pts={}, pinch=null; el.style.touchAction='none';
    el.addEventListener('pointerdown',function(e){ pts[e.pointerId]={x:e.clientX,y:e.clientY}; try{el.setPointerCapture(e.pointerId);}catch(x){} });
    el.addEventListener('pointermove',function(e){ if(!pts[e.pointerId]||!st) return; var ids=Object.keys(pts);
      if(ids.length===1){ var p=pts[e.pointerId]; st.az-=(e.clientX-p.x)*.01; st.el=Math.max(-.1,Math.min(1.3,st.el+(e.clientY-p.y)*.008)); }
      pts[e.pointerId]={x:e.clientX,y:e.clientY};
      if(ids.length===2){ var a=pts[ids[0]],b=pts[ids[1]], d=Math.hypot(a.x-b.x,a.y-b.y); if(pinch) st.dist=Math.max(1.8,Math.min(8,st.dist*pinch/d)); pinch=d; } });
    var up=function(e){ delete pts[e.pointerId]; pinch=null; }; el.addEventListener('pointerup',up); el.addEventListener('pointercancel',up);
    el.addEventListener('wheel',function(e){ e.preventDefault(); if(!st) return; st.dist=Math.max(1.8,Math.min(8,st.dist*(1+e.deltaY*.001))); },{passive:false}); }
  function close(){ if(!st) return; cancelAnimationFrame(st.raf); window.removeEventListener('resize',st.ro); if(st.map){ var e0=st.r.domElement; if(e0.parentNode) e0.parentNode.removeChild(e0); st=null; return; }
    try{ st.sc.traverse(function(o){ if(o.geometry) o.geometry.dispose(); }); Object.keys(M).forEach(function(k){ M[k].dispose(); }); if(R.domElement.parentNode) R.domElement.parentNode.removeChild(R.domElement); R.renderLists.dispose(); }catch(e){}
    st=null; }

  // ---------- muscles screen: one anatomical body, every muscle can be tapped (shape comes from tools/build_body.py) ----------
  var BK_=['','chU','ch','chL','lat','mid','trap','dF','dS','dR','bi','br','tri','fa','abs','obl','low','glu','gm','qu','ham','calf','neck'], bodyBuf=null;
  // where to look from for each muscle: angle around, height, distance
  var BV={chU:[.25,1.3,2.1],ch:[.25,1.25,2.1],chL:[.25,1.2,2.1],lat:[2.65,1.2,2.4],mid:[2.95,1.25,2.2],trap:[2.85,1.35,2.1],dF:[.45,1.3,2.1],dS:[1.35,1.3,2.1],dR:[2.6,1.3,2.1],bi:[.35,1.2,2.2],br:[.95,1.1,2.2],tri:[2.55,1.2,2.2],fa:[.6,1.05,2.2],abs:[0,1.1,2.2],obl:[.75,1.1,2.2],low:[3.14,1.1,2.2],glu:[2.75,.95,2.4],gm:[1.9,.95,2.4],qu:[.3,.75,2.5],ham:[2.85,.75,2.5],calf:[2.8,.55,2.4],neck:[.5,1.45,1.8]};
  function loadBody(){ return bodyBuf? Promise.resolve(bodyBuf) : fetch('assets/body.bin').then(function(r){ if(!r.ok) throw new Error('body'); return r.arrayBuffer(); }).then(function(b){ return bodyBuf=b; }); }
  function bodyGeo(b){ var h=new DataView(b), n=h.getUint32(0,true), nf=h.getUint32(4,true), o=8, P=new Int16Array(b.slice(o,o+=n*6)), I=new Uint16Array(b.slice(o,o+=nf*6)), N=new Int8Array(b.slice(o,o+=n*3)), Lb=new Uint8Array(b.slice(o,o+=n)), G=new Uint8Array(b.slice(o,o+=n)), Eg=new Int8Array(b.slice(o,o+=n));
    var p=new Float32Array(n*6), q=new Float32Array(n*6), lab=new Uint8Array(n*2), gr=new Uint8Array(n*2), ed=new Float32Array(n*2), ix=new Uint16Array(nf*6), i,k; // the second half is the mirrored side
    for(i=0;i<n;i++){ for(k=0;k<3;k++){ var s=k?1:-1; p[i*3+k]=P[i*3+k]/17000; p[(n+i)*3+k]=s*P[i*3+k]/17000; q[i*3+k]=N[i*3+k]/127; q[(n+i)*3+k]=s*N[i*3+k]/127; } lab[i]=lab[n+i]=Lb[i]; gr[i]=gr[n+i]=G[i]; ed[i]=ed[n+i]=Eg[i]/127; }
    for(i=0;i<nf;i++){ ix[i*3]=I[i*3]; ix[i*3+1]=I[i*3+1]; ix[i*3+2]=I[i*3+2]; k=(nf+i)*3; ix[k]=I[i*3]+n; ix[k+1]=I[i*3+2]+n; ix[k+2]=I[i*3+1]+n; }
    var g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(p,3)); g.setAttribute('normal',new THREE.BufferAttribute(q,3)); g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*6),3)); g.setIndex(new THREE.BufferAttribute(ix,1)); g.setAttribute('edge',new THREE.BufferAttribute(ed,1)); g.userData={lab:lab,gr:gr,ed:ed}; return g; }
  // the body, its scene and its renderer are made once and shared by the muscles screen and the small pictures
  var BD=null, IDLE=0x59647d;
  function makeBody(){ return Promise.all([loadThree(),loadBody()]).then(function(q){ if(BD) return BD; var T=THREE; UP=new T.Vector3(0,1,0);
      var r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'}); r.outputEncoding=T.sRGBEncoding; bindMap(r.domElement);
      var sc=new T.Scene(), key=new T.DirectionalLight(0xffffff,.8), rim=new T.DirectionalLight(0x9db8ff,.55); sc.add(new T.HemisphereLight(0xffffff,0x6b7690,.6)); sc.add(key); sc.add(rim);
      var mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.5}), bone=new T.Color(0xaab3c6).convertSRGBToLinear();
      mat.onBeforeCompile=function(sh){ sh.uniforms.bone={value:bone}; sh.vertexShader='attribute float edge; varying float vEdge;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvEdge=edge;'); sh.fragmentShader='varying float vEdge; uniform vec3 bone;\n'+sh.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=mix(bone*(1.-.25*smoothstep(-.35,0.,vEdge)), vColor*(.7+.3*smoothstep(0.,.3,vEdge)), smoothstep(-.06,.06,vEdge));'); };
      var mesh=new T.Mesh(bodyGeo(q[1]),mat); sc.add(mesh); return BD={r:r,sc:sc,key:key,rim:rim,mesh:mesh,cam:new T.PerspectiveCamera(28,1,.05,50)}; }); }
  function paint(col,sel){ var g=BD.mesh.geometry, L=g.userData.lab, G=g.userData.gr, c=g.attributes.color, a=c.array, idle=new THREE.Color(IDLE).convertSRGBToLinear(), t=BK_.map(function(k){ var x=new THREE.Color(col[k]||IDLE).convertSRGBToLinear(); return sel&&k!==sel? x.lerp(idle,.9) : x; });
    for(var i=0;i<L.length;i++){ var x=t[L[i]], d=.5+.5*G[i]/255; a[i*3]=x.r*d; a[i*3+1]=x.g*d; a[i*3+2]=x.b*d; } c.needsUpdate=true; if(st&&st.map) st.dirty=1; }
  function shoot(az,el,cy,dist){ var c=BD.cam; c.position.set(dist*Math.cos(el)*Math.sin(az),cy+dist*Math.sin(el),dist*Math.cos(el)*Math.cos(az)); c.lookAt(0,cy,0); var x=c.position.x, z=c.position.z; BD.key.position.set(x*.6+z*.5,4,z*.6-x*.5); BD.rim.position.set(-x-z*.6,2,-z+x*.6); BD.r.render(BD.sc,c); }
  // small still pictures of the body: jobs=[{w,h,col,az,cy,dist}] -> data urls
  function snaps(jobs){ return makeBody().then(function(){ var r=BD.r, cv=document.createElement('canvas'), out=jobs.map(function(j){ r.setPixelRatio(1); r.setSize(j.w,j.h,false); BD.cam.aspect=j.w/j.h; BD.cam.updateProjectionMatrix(); paint(j.col); shoot(j.az,.06,j.cy,j.dist); cv.width=j.w; cv.height=j.h; cv.getContext('2d').drawImage(r.domElement,0,0); return cv.toDataURL('image/png'); });
      if(st&&st.map){ paint(st.colors,st.sel); fit(); bodyFrame(); } return out; }); }
  function look(k,now){ var q=BV[k]||[.35,.9,3.85], t={az:q[0],cy:q[1],dist:q[2]}; if(k&&st.az<0&&t.az>.1&&t.az<3.1) t.az=-t.az; // stay on the side he is looking at
    var tw=Math.PI*2; while(t.az-st.az>Math.PI) t.az-=tw; while(t.az-st.az<-Math.PI) t.az+=tw; if(now){ st.az=t.az; st.cy=t.cy; st.dist=t.dist; st.to=null; } else st.to=t; st.dirty=1; }
  function pick(cx,cy){ var b=st.r.domElement.getBoundingClientRect(), g=st.mesh.geometry, L=g.userData.lab, rc=new THREE.Raycaster(), at=function(x,y){ rc.setFromCamera({x:(x-b.left)/b.width*2-1,y:1-(y-b.top)/b.height*2},st.cam); var h=rc.intersectObject(st.mesh)[0]; if(!h) return 0; var f=h.face, E=g.userData.ed, m=[f.a,f.b,f.c].sort(function(i,j){ return E[j]-E[i]; })[0]; return E[m]>0? L[m] : 0; };
    var k=at(cx,cy); if(!k) for(var R1=8;R1<=24&&!k;R1+=8) for(var i=0;i<8&&!k;i++) k=at(cx+R1*Math.cos(i*Math.PI/4),cy+R1*Math.sin(i*Math.PI/4)); // a finger is wider than a small muscle
    return BK_[k]||null; }
  function bodyFrame(){ shoot(st.az,st.el,st.cy,st.dist); st.dirty=0; }
  function bodyLoop(){ if(!st||!st.map) return; st.raf=requestAnimationFrame(bodyLoop); if(document.hidden) return; if(st.to){ var d=0; ['az','cy','dist'].forEach(function(k){ var e=st.to[k]-st[k]; st[k]+=e*(st.calm?1:.16); d+=Math.abs(st.to[k]-st[k]); }); if(d<.004) st.to=null; st.dirty=1; } if(st.dirty) bodyFrame(); }
  function fit(){ var w=st.host.clientWidth, h=st.host.clientHeight; if(!w||!h) return; st.r.setPixelRatio(Math.min(2,window.devicePixelRatio||1)); st.r.setSize(w,h); st.cam.aspect=w/h; st.cam.updateProjectionMatrix(); st.dirty=1; }
  // host is redrawn by the app all the time, so a living body just moves into the new host
  function body(host,o){ var k=JSON.stringify(o.colors)+o.sel; if(st&&st.map){ var ch=st.sel!==o.sel; st.host=host; st.onPick=o.onPick; if(st.r.domElement.parentNode!==host){ host.innerHTML=''; host.appendChild(st.r.domElement); fit(); } if(st.k!==k){ st.k=k; st.sel=o.sel; st.colors=o.colors; paint(o.colors,o.sel); } if(ch) look(o.sel); return Promise.resolve(st); }
    return makeBody().then(function(){ if(!host.isConnected) return null; close();
      st={map:true,k:k,host:host,sel:o.sel,colors:o.colors,onPick:o.onPick,az:.35,el:.06,cy:.9,dist:3.85,dirty:1,r:BD.r,sc:BD.sc,cam:BD.cam,mesh:BD.mesh,calm:window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches};
      host.innerHTML=''; host.appendChild(BD.r.domElement); paint(o.colors,o.sel); look(o.sel,true); fit(); bodyFrame(); st.ro=fit; window.addEventListener('resize',fit); st.raf=requestAnimationFrame(bodyLoop); return st; }); }
  function look2(back){ var t={az:back?Math.PI-.3:.3,cy:.9,dist:3.85}; while(t.az-st.az>Math.PI) t.az-=2*Math.PI; while(t.az-st.az<-Math.PI) t.az+=2*Math.PI; st.to=t; st.dirty=1; }
  function bindMap(el){ var s=null, moved=0; el.style.touchAction='pan-y'; el.style.cursor='pointer'; // up/down keeps scrolling the page, left/right turns the body
    el.addEventListener('pointerdown',function(e){ s={x:e.clientX,y:e.clientY,id:e.pointerId}; moved=0; });
    el.addEventListener('pointermove',function(e){ if(!s||!st||!st.map||e.pointerId!==s.id) return; var d=e.clientX-s.x; moved+=Math.abs(d)+Math.abs(e.clientY-s.y); if(moved<7) { s.x=e.clientX; s.y=e.clientY; return; } try{ el.setPointerCapture(e.pointerId); }catch(x){} st.to=null; st.az-=d*.011; st.dirty=1; s.x=e.clientX; s.y=e.clientY; });
    el.addEventListener('pointerup',function(e){ if(s&&moved<7&&st&&st.map){ var k=pick(e.clientX,e.clientY); if(k&&st.onPick) st.onPick(k); } s=null; }); el.addEventListener('pointercancel',function(){ s=null; }); }
  return {open:open, close:close, body:body, snaps:snaps, spot:function(k){ return BV[k]; }, face:function(back){ if(st&&st.map) look2(back); }, names:MN, map:function(pose){ return hiSet(pose); }, keys:function(pose){ return (MM[pose]||'|').split('|')[0].split(' ').filter(Boolean); }, muscles:function(pose){ var q=(MM[pose]||'|').split('|').map(function(x){ return x.split(' ').filter(Boolean).map(function(k){ return MN[k]; }); }); return {main:q[0],help:q[1]}; }, state:function(){return st;},
    setView:function(n){ if(!st) return; var side=!st.o.front; st.az = n==='side'? (side?0:Math.PI/2) : n==='front'? (side?Math.PI/2:0) : n==='back'? (side?-Math.PI/2:Math.PI) : (side?.6:.5); st.el= n==='top'?1.1:.2; },
    toggle:function(){ if(st){ st.play=!st.play; return st.play; } }, speed:function(s){ if(st) st.speed=s; },
    seek:function(t){ if(st){ st.play=false; st.t=t; frame(); } } };
})();
