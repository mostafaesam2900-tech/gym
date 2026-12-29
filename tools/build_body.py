"""Builds assets/body.bin: the anatomical body of the muscles screen.
Half a body (x >= 0) from smooth-joined shapes; the app mirrors it. Every vertex knows its muscle.
Run by hand after changing a shape:  python3 tools/build_body.py   (needs numpy, scikit-image)"""
import struct, pathlib, numpy as np
from skimage.measure import marching_cubes
KEYS=['','chU','ch','chL','lat','mid','trap','dF','dS','dR','bi','br','tri','fa','abs','obl','low','glu','gm','qu','ham','calf','neck']  # same order as V3 BK_
V=lambda *a: np.array(a,float)
def cap(P,a,b,ra,rb=None):
    rb=ra if rb is None else rb; ab=b-a; t=np.clip(((P-a)@ab)/(ab@ab),0,1); return np.linalg.norm(P-a-t[...,None]*ab,axis=-1)-(ra+(rb-ra)*t)
def ell(P,c,r,up=None,front=None):
    """ellipsoid; r=(side, along, depth); up = long axis, front = depth axis"""
    y=V(0,1,0) if up is None else up/np.linalg.norm(up); z=V(0,0,1) if front is None else front; z=z-(z@y)*y; z/=np.linalg.norm(z); x=np.cross(y,z)
    q=(P-c)@np.stack([x,y,z],1); r=V(*r); k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/r**2,axis=-1)+1e-9; return k0*(k0-1)/k1
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)

SH,EL,WR=V(.188,1.425,-.012),V(.292,1.135,-.018),V(.372,.895,.012); ua=EL-SH; fa=WR-EL; hd=V(.05,-.17,.02)
HI,KN,AN=V(.088,.92,0),V(.112,.505,.004),V(.118,.095,-.022)
def at(a,b,t,off): return a+(b-a)*t+V(*off)
def base(P):
    s=[ell(P,V(0,1.672,.004),(.074,.103,.092)), ell(P,V(0,1.607,.036),(.052,.05,.056)), ell(P,V(0,1.648,.094),(.011,.024,.016)), ell(P,V(.076,1.655,-.004),(.011,.03,.018)),
       ell(P,V(0,1.27,-.002),(.142,.215,.098)), ell(P,V(0,1.08,.002),(.118,.17,.083)), ell(P,V(0,.945,-.004),(.142,.1,.088)),
       cap(P,V(0,1.43,-.012),V(.15,1.43,-.014),.045,.04), cap(P,SH,EL,.042,.034), cap(P,EL,WR,.034,.024),
       cap(P,HI,KN,.075,.047), cap(P,KN,AN,.046,.031), ell(P,KN+V(0,.005,.03),(.032,.036,.026)),
       cap(P,AN+V(0,-.03,-.005),AN+V(.012,-.055,.1),.036,.03), cap(P,AN+V(.002,-.058,-.03),AN+V(.018,-.068,.155),.03,.022)]
    d=s[0]
    for i,x in enumerate(s[1:],1): d=smin(d,x,.012 if i in (2,3) else .035)
    n=hd/np.linalg.norm(hd); pal=ell(P,WR+hd*.36,(.036,.062,.017),hd,V(-.55,0,.83)); side=np.cross(n,V(-.55,0,.83)); side/=np.linalg.norm(side); h=pal
    for o,l in ((-.028,.86),(-.0095,1.),(.0095,1.03),(.028,.96)): h=smin(h,cap(P,WR+hd*.55+side*o,WR+hd*l+side*o*1.15+V(-.004,0,.008),.0098,.0078),.006)
    sg=1 if side[2]>0 else -1; h=smin(h,cap(P,WR+hd*.18+side*.026*sg,WR+hd*.55+side*.058*sg+V(-.008,0,.01),.0125,.009),.012)
    return smin(d,h,.02)
def muscles(P):
    m={}; add=lambda k,d: m.setdefault(k,[]).append(d)
    # chest: three bands fanning from the breastbone to the shoulder
    add('chU',ell(P,V(.083,1.39,.062),(.032,.092,.033),V(1,.34,-.3),V(0,.35,1))); add('ch',ell(P,V(.083,1.333,.074),(.04,.092,.037),V(1,.2,-.3),V(0,.08,1))); add('chL',ell(P,V(.077,1.28,.073),(.034,.08,.034),V(1,.04,-.28),V(0,-.15,1)))
    add('dF',ell(P,at(SH,EL,.17,(.0,.006,.026)),(.036,.084,.034),ua+V(.05,0,-.05))); add('dS',ell(P,at(SH,EL,.17,(.026,.012,-.002)),(.032,.09,.034),ua+V(-.05,0,0))); add('dR',ell(P,at(SH,EL,.17,(-.002,.006,-.028)),(.036,.082,.034),ua+V(.05,0,.05)))
    add('trap',cap(P,V(.018,1.56,-.036),V(.165,1.462,-.022),.03,.02)); add('trap',ell(P,V(.05,1.435,-.066),(.055,.075,.034),V(.55,1,.2),V(0,.3,-1)))
    add('mid',ell(P,V(.05,1.315,-.078),(.05,.092,.035),V(.12,1,0),V(.2,0,-1)))
    add('lat',ell(P,V(.108,1.245,-.042),(.054,.158,.058),V(.3,1,.05),V(.6,0,-1))); add('lat',ell(P,V(.074,1.16,-.062),(.055,.13,.034),V(.5,1,0),V(.3,0,-1)))
    add('low',ell(P,V(.034,1.05,-.068),(.032,.13,.032),V(0,1,0),V(.1,0,-1)))
    for y,z,h in ((1.218,.08,.036),(1.152,.079,.035),(1.086,.074,.036)): add('abs',ell(P,V(.032,y,z),(.034,h,.022)))
    add('abs',ell(P,V(.029,.99,.066),(.032,.074,.025),V(-.02,1,.06)))
    add('obl',ell(P,V(.088,1.085,.022),(.05,.125,.064),V(.08,1,0),V(.6,0,1)))
    add('glu',ell(P,V(.072,.912,-.052),(.074,.094,.062),V(.25,1,0),V(.1,0,-1))); add('gm',ell(P,V(.12,.965,-.012),(.038,.066,.066),V(-.2,1,0)))
    th=KN-HI
    add('qu',ell(P,at(HI,KN,.46,(.032,.0,.018)),(.042,.2,.05),th)); add('qu',ell(P,at(HI,KN,.41,(-.004,0,.04)),(.04,.2,.04),th)); add('qu',ell(P,at(HI,KN,.76,(-.026,0,.026)),(.032,.09,.036),th))
    add('ham',ell(P,at(HI,KN,.52,(.024,0,-.036)),(.038,.185,.04),th)); add('ham',ell(P,at(HI,KN,.52,(-.022,0,-.036)),(.038,.185,.04),th))
    sh=AN-KN; add('calf',ell(P,at(KN,AN,.3,(-.018,0,-.028)),(.034,.115,.036),sh)); add('calf',ell(P,at(KN,AN,.27,(.02,0,-.026)),(.033,.11,.035),sh)); add('calf',ell(P,at(KN,AN,.5,(.0,0,-.02)),(.038,.14,.024),sh))
    add('neck',cap(P,V(.056,1.6,-.018),V(.014,1.448,.036),.017,.015)); add('neck',cap(P,V(.012,1.6,-.012),V(.016,1.45,-.008),.048,.052))
    add('bi',ell(P,at(SH,EL,.6,(-.004,0,.022)),(.035,.112,.031),ua)); add('tri',ell(P,at(SH,EL,.52,(.011,0,-.026)),(.031,.135,.03),ua)); add('tri',ell(P,at(SH,EL,.54,(-.016,0,-.021)),(.028,.12,.03),ua))
    add('br',ell(P,at(SH,EL,.76,(.024,0,.004)),(.02,.08,.024),ua)); add('br',ell(P,at(EL,WR,.16,(.022,.01,.014)),(.021,.095,.024),fa+V(0,0,.02)))
    add('fa',ell(P,at(EL,WR,.34,(-.011,0,.01)),(.03,.125,.027),fa)); add('fa',ell(P,at(EL,WR,.35,(.012,0,-.01)),(.029,.13,.027),fa))
    return m
def field(P):
    b=base(P); m=muscles(P); per=[]; 
    for k in KEYS[1:]:
        d=m[k][0]
        for x in m[k][1:]: d=smin(d,x,.014 if k!='abs' else .005)
        per.append(d)
    per=np.stack(per); d=per[0]
    for x in per[1:]: d=smin(d,x,.012)
    return smin(d,b,.02),per,b
H=.0085; xs=np.arange(0,.52,H); ys=np.arange(-.02,1.82,H); zs=np.arange(-.2,.24,H)
F=np.empty((len(xs),len(ys),len(zs)),np.float32)
for i,x in enumerate(xs): Y,Z=np.meshgrid(ys,zs,indexing='ij'); F[i]=field(np.stack([np.full_like(Y,x),Y,Z],-1))[0]
v,f,_,_=marching_cubes(F,0,spacing=(H,H,H),gradient_direction='ascent'); v=v+V(0,-.02,-.2)
e=1e-3; mir=lambda q: np.stack([np.abs(q[:,0]),q[:,1],q[:,2]],1)
n=np.stack([field(mir(v+e*np.eye(3)[a]))[0]-field(mir(v-e*np.eye(3)[a]))[0] for a in range(3)],1)
n[v[:,0]<1e-6,0]=0; n/=np.linalg.norm(n,axis=1)[:,None]
_,per,b=field(v); o=np.sort(per,0); lab=per.argmin(0)+1; gap=o[1]-o[0]
groove=np.clip((o[1]-o[0])/.012,0,1)  # 0 on the border between two muscles, 1 inside
edge=np.clip((b+.005-o[0])/.02,-1,1)  # above 0 = muscle, below 0 = skin/bone; the app cuts the line at 0
t=v[f]; bad=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1)<1e-9; f=f[~bad]; t=v[f]
if (np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])*n[f].mean(1)).sum()<0: f=f[:,::-1]
# cut every triangle that crosses a border exactly on the line, so two colours meet in a clean edge
A=[list(v),list(n),list(groove),list(edge),list(lab)]; seen={}; F2=[]
def vert(key,ids,w,l):
    if (key,l) not in seen:
        seen[(key,l)]=len(A[0]); q=lambda X: sum(X[i]*t for i,t in zip(ids,w)); m=q(n); A[0].append(q(v)); A[1].append(m/np.linalg.norm(m)); A[2].append(0.); A[3].append(q(edge)); A[4].append(l)
    return seen[(key,l)]
def cut(i,j,l):
    if i>j: i,j=j,i
    t=gap[i]/(gap[i]+gap[j]+1e-9); return vert((i,j),(i,j),(1-t,t),l)
for a,b,c in f:
    L=[lab[a],lab[b],lab[c]]
    if L[0]==L[1]==L[2]: F2.append((a,b,c)); continue
    if len(set(L))==3:
        for i,j,k in ((a,b,c),(b,c,a),(c,a,b)):
            l=lab[i]; m=vert(tuple(sorted((a,b,c))),(a,b,c),(1/3,)*3,l); x,y=cut(i,j,l),cut(i,k,l); F2+=[(i,x,m),(i,m,y)]
        continue
    if L[0]==L[1]: a,b,c=c,a,b
    elif L[0]==L[2]: a,b,c=b,c,a
    F2+=[(a,cut(a,b,lab[a]),cut(a,c,lab[a]))]; l=lab[b]; x,y=cut(a,b,l),cut(a,c,l); F2+=[(x,b,c),(x,c,y)]
v,n,groove,edge,lab=map(np.array,A); f=np.array(F2)
assert len(v)*2<65536; miss=[k for i,k in enumerate(KEYS) if i and not ((lab==i)&(edge>0)).any()]; assert not miss,miss
out=struct.pack('<II',len(v),len(f))+np.round(v*17000).astype('<i2').tobytes()+f.astype('<u2').tobytes()+np.round(n*127).astype('i1').tobytes()+lab.astype('u1').tobytes()+np.round(groove*255).astype('u1').tobytes()+np.round(edge*127).astype('i1').tobytes()
p=pathlib.Path(__file__).resolve().parent.parent/'assets'/'body.bin'; p.write_bytes(out); print(len(v),'verts',len(f),'faces',len(out)//1024,'KB'); print({k:int(((lab==i)&(edge>0)).sum()) for i,k in enumerate(KEYS)})
