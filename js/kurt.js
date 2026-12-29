import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as iskeletKopya} from 'three/addons/utils/SkeletonUtils.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), Q=()=>new THREE.Quaternion(), D=Math.PI/180;
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),BIR=Q();
const aci=(e,d)=>Q().setFromAxisAngle(e,d*D);
const _m=new THREE.Matrix4();
/** yon + bukulme tarafindan cerceve */
function cerceve(yon,yan){const y=yon.clone().normalize(),z=yan.clone().addScaledVector(y,-yan.dot(y));
  if(z.lengthSq()<1e-8)z.copy(Math.abs(y.x)<.9?X:Z).addScaledVector(y,-(Math.abs(y.x)<.9?y.x:y.z)); z.normalize();
  return Q().setFromRotationMatrix(_m.makeBasis(V().crossVectors(y,z),y,z));}

export async function kurtYukle(ilerle=()=>{},hafif=false){
  const al2=y=>fetch(y).then(r=>{if(!r.ok)throw Error(y+' yüklenemedi');return r.arrayBuffer()});
  const [g,paket,j,renk]=await Promise.all([
    new GLTFLoader().loadAsync('varlik/kurt.glb'),
    Promise.all((hafif?['a']:['a','b']).map(k=>al2(`varlik/kurk_${k}.bin`))),
    fetch('varlik/kurk.json').then(r=>r.json()),
    new THREE.TextureLoader().loadAsync(hafif?'varlik/kurt_renk_k.webp':'varlik/kurt_renk.webp')]);
  renk.colorSpace=THREE.SRGBColorSpace; renk.flipY=false; renk.anisotropy=8;
  g.scene.updateMatrixWorld(true); ilerle();
  let deri; g.scene.traverse(o=>{if(o.isSkinnedMesh)deri=o});
  // paketli kürk: tel başına 57 bayt, sütun sütun; burada 7 noktalı açık diziye çevrilir
  const TEL=paket.reduce((x,k)=>x+k.byteLength/57,0),n=TEL*7;
  const p=new Uint16Array(n*4),nr=new Int8Array(n*4),c=new Uint8Array(n*4),t=new Uint8Array(n*4),ji=new Uint8Array(n*4),w=new Uint8Array(n*4),UC=[0,0,97,97,189,189,255];
  let s0=0; for(const k of paket){ const u=new Uint8Array(k),T=k.byteLength/57,sut=i=>u.subarray(i*T,i*T+T),kon=[...Array(42)].map((_,i)=>sut(i)),ek=[...Array(15)].map((_,i)=>sut(42+i));
    for(let q=0;q<T;q++){const v=[0,0,0]; for(let e=0;e<7;e++){const i=((s0+q)*7+e)*4;
      for(let d=0;d<3;d++){const y=e*3+d;v[d]=(v[d]+kon[y][q]+kon[21+y][q]*256)&65535;p[i+d]=v[d];nr[i+d]=ek[d][q];c[i+d]=ek[3+d][q]}
      c[i+3]=UC[e];t[i]=ek[6][q];for(let d=0;d<4;d++){ji[i+d]=ek[7+d][q];w[i+d]=ek[11+d][q]}}} s0+=T; }
  const ad=deri.skeleton.bones.map(x=>x.name), es=j.kemik.map(k=>Math.max(0,ad.indexOf(k)));
  const jr=new Uint8Array(ji.length); for(let i=0;i<ji.length;i++)jr[i]=es[ji[i]];
  const mn=j.min,ol=j.max.map((x,i)=>x-j.min[i]);
  const tri=[0,1,3,0,3,2,2,3,5,2,5,4,4,5,6];
  const kurkGeo=(tel,kalin)=>{ tel=Math.min(tel,TEL); const m=tel*7,g=new THREE.BufferGeometry(),pp=p.slice(0,m*4);
    if(kalin!==1)for(let s=0;s<tel;s++)for(let e=0;e<3;e++)for(let d=0;d<3;d++){const a=(s*7+e*2)*4+d,b2=a+4,or=(p[a]+p[b2])/2,f=(p[b2]-p[a])/2*kalin;pp[a]=Math.max(0,Math.min(65535,or-f));pp[b2]=Math.max(0,Math.min(65535,or+f))}
    const ek=(ad,a,no)=>g.setAttribute(ad,new THREE.BufferAttribute(a,4,no));
    ek('konum4',pp,true);ek('normal4',nr.slice(0,m*4),true);ek('renk4',c.slice(0,m*4),true);ek('ton4',t.slice(0,m*4),true);ek('skinIndex',jr.slice(0,m*4),false);ek('skinWeight',w.slice(0,m*4),true);
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(m*3),3)); g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(m*4),4,true));
    const ix=new Uint32Array(tel*15);for(let s=0;s<tel;s++)for(let q=0;q<15;q++)ix[s*15+q]=s*7+tri[q];
    g.setIndex(new THREE.BufferAttribute(ix,1)); return g};
  const zaman={value:0};
  const kurkMat=new THREE.MeshStandardMaterial({roughness:.82,metalness:0,side:THREE.DoubleSide});
  kurkMat.onBeforeCompile=s=>{ s.uniforms.uMin={value:V(...mn)};s.uniforms.uOl={value:V(...ol)};s.uniforms.uZ=zaman;
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      attribute vec4 konum4,normal4,renk4,ton4; uniform vec3 uMin,uOl; uniform float uZ; varying vec3 vK;`)
     .replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(normal4.xyz);')
     .replace('#include <begin_vertex>',`vec3 transformed=uMin+konum4.xyz*uOl; float tt=renk4.a;
       transformed+=sin(uZ*vec3(3.1,2.3,2.7)+transformed.zxy*vec3(9.,7.,8.))*.004*tt*tt;
       vK=pow(renk4.rgb,vec3(2.2))*(.55+.9*ton4.x)*mix(.38,1.12,smoothstep(0.,.75,tt));`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vK;')
     .replace('#include <color_fragment>','diffuseColor.rgb=vK;')
     .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');};
  const deriMat=new THREE.MeshStandardMaterial({map:renk,roughness:.78});
  return {sahne:g.scene,deri,kurkGeo,kurkMat,deriMat,zaman};
}

export class Iskelet{
  constructor(v){
    const s=iskeletKopya(v.sahne); s.updateMatrixWorld(true); let d; s.traverse(o=>{if(o.isSkinnedMesh)d=o});
    this.kok=s; this.sk=d.skeleton; this.b={}; this.q0={}; this.p0={}; this.yer={};
    for(const b of this.sk.bones){this.b[b.name]=b;this.q0[b.name]=b.getWorldQuaternion(Q());this.p0[b.name]=b.getWorldPosition(V());}
    for(const b of this.sk.bones){const a=b.parent?.isBone?b.parent.name:null;b.userData.a=a;this.yer[b.name]=a?this.p0[b.name].clone().sub(this.p0[a]).applyQuaternion(this.q0[a].clone().invert()):V()}
    this.wq={};this.wp={}; const p=this.p0;
    // kemik uclari (yaprak olanlar Blender'daki kuyruk noktasi)
    this.uc={Bas:V(0,.865,.849),PatiOnSol:V(.12,.019,.432),PatiOnSag:V(-.12,.019,.432),PatiArkaSol:V(.143,.019,-.366),PatiArkaSag:V(-.143,.019,-.366)};
    this.uz={}; const L=(a,b2)=>a.distanceTo(b2);
    this.uz={ust:L(p.UstOnSol,p.AltOnSol),alt:L(p.AltOnSol,p.BilekOnSol),el:L(p.BilekOnSol,p.PatiOnSol)+.05,uyluk:L(p.UylukSol,p.BaldirSol),baldir:L(p.BaldirSol,p.TarakSol),tarak:L(p.TarakSol,p.PatiArkaSol)};
    this.c0={}; for(const y of['Sol','Sag']){
      const f=(ad,a,b2,yan)=>this.c0[ad+y]=cerceve(b2.clone().sub(a),yan).invert();
      const om=p['UstOn'+y],di=p['AltOn'+y],bi=p['BilekOn'+y],pa=p['PatiOn'+y]; const dy=di.clone().sub(om.clone().lerp(bi,.36));
      f('UstOn',om,di,dy);f('AltOn',di,bi,dy);f('BilekOn',bi,pa,dy);f('PatiOn',pa,this.uc['PatiOn'+y],Y);
      const ka=p['Uyluk'+y],dz=p['Baldir'+y],ta=p['Tarak'+y],pt=p['PatiArka'+y]; const dd=dz.clone().sub(ka.clone().lerp(ta,.45));
      f('Uyluk',ka,dz,dd);f('Baldir',dz,ta,dd);f('Tarak',ta,pt,Z);
    }
    this.kuy=[0,0,0,0].map(()=>({s:0,v:0})); this.eskiX=0; this.kulak=0;
  }
  /** ad kemigine dunya donusu (baglanma pozuna gore fark) ver */
  koy(ad,dq,poz){const b=this.b[ad],a=b.userData.a,wq=dq.clone().multiply(this.q0[ad]);
    const wp=poz?poz.clone():(a?this.yer[ad].clone().applyQuaternion(this.wq[a]).add(this.wp[a]):V());
    this.wq[ad]=wq;this.wp[ad]=wp; const ai=a?this.wq[a].clone().invert():null;
    b.quaternion.copy(ai?ai.clone().multiply(wq):wq); if(poz&&a)b.position.copy(wp.clone().sub(this.wp[a]).applyQuaternion(ai)); }
  /** o: dans.js ornegi, dt, e: enerji 0..1, vurus: 0..1 vurus fazi */
  uygula(o,dt=0,e=1,faz=0,mod={}){
    const yaw=o.yaw, c=.35+.65*e, sek=Math.pow(Math.abs(Math.cos(faz*Math.PI)),2)*.018*e;
    const tx=o.tx*c+(mod.sendele||0), tz=o.tz*c, T=V(tx,1,tz).normalize(), eg=Q().setFromUnitVectors(Y,T);
    const egk=k=>Q().slerp(eg,k), yq=d=>aci(Y,d);
    this.koy('Kok',BIR,V());
    // kalca yuksekligi: ayaklar yetismeli
    const pel=egk(.35).multiply(yq(yaw)).multiply(aci(X,-64)), kalcaYer={};
    const cok=o.cr*(.4+.6*e)+sek+(mod.cok||0); let hy=.80-cok;
    const kx=o.x-tx*.16, kz=o.z-tz*.16; const ayak={};
    for(const[y,k]of[['Sag','R'],['Sol','L']]){const f=o['f'+k];ayak[y]={p:V(f[0],.05+f[3]*c,f[1]),yaw:f[2],kal:f[3]*c};
      kalcaYer[y]=this.yer['Uyluk'+y].clone().applyQuaternion(pel.clone().multiply(this.q0.Kalca));}
    const Lm=(this.uz.uyluk+this.uz.baldir)*.985;
    for(const y of['Sag','Sol']){const a=ayak[y],yon=V(kx+kalcaYer[y].x-a.p.x,0,kz+kalcaYer[y].z-a.p.z);
      const gb=V(Math.sin(a.yaw*D),0,Math.cos(a.yaw*D)); // topuk: hafif geride, uzak ayakta kalcaya dogru yatar
      a.gb=gb; const uz=yon.length(); const m=V(0,1,0).addScaledVector(gb,-.16-a.kal*2.2).addScaledVector(yon,Math.min(1.1,.9*uz/.5)).normalize(); a.m=m;
      a.top=a.p.clone().addScaledVector(m,this.uz.tarak);
      const dx=kx+kalcaYer[y].x-a.top.x,dz=kz+kalcaYer[y].z-a.top.z,h=Math.sqrt(Math.max(.01,Lm*Lm-dx*dx-dz*dz));
      if(a.kal<.03)hy=Math.min(hy,a.top.y+h-kalcaYer[y].y);}
    const kp=V(kx,hy,kz); this.koy('Kalca',pel,kp);
    const gt=yaw+o.tw*c;
    this.koy('Bel',egk(.7).multiply(yq(yaw+o.tw*.5*c)).multiply(aci(X,-81)));
    const gov=egk(1).multiply(yq(gt)); this.koy('Gogus',gov.clone().multiply(aci(X,-90)));
    const hp=o.hp+(mod.basEg||0),hy2=o.hy;
    this.koy('Boyun',egk(.85).multiply(yq(gt+hy2*.5)).multiply(aci(X,-46+hp*.5)));
    const bas=egk(.55).multiply(yq(gt+hy2)).multiply(aci(Z,-o.hr-(mod.basYan||0))).multiply(aci(X,-4+hp)); this.koy('Bas',bas);
    this.koy('KulakSol',bas.clone().multiply(aci(X,-(mod.kulak||0)*45)));this.koy('KulakSag',bas.clone().multiply(aci(X,-(mod.kulak||0)*45)));
    // kollar
    const om0=this.p0.UstOnSol, gm=this.p0.Gogus, omM=V(0,om0.y,om0.z).sub(gm).applyQuaternion(aci(X,-90)).applyQuaternion(gov).add(this.wp.Gogus);
    for(const[y,k,s]of[['Sag','R',-1],['Sol','L',1]]){
      const d=V(s*.2,-.48,.1); const hy3=V(o[k+'0'],o[k+'1'],o[k+'2']).lerp(d,(1-e)*.55);
      const H=hy3.clone().applyQuaternion(gov).add(omM);
      // kurek hedefe biraz uzanir
      const yk=Math.max(0,hy3.y+.1), dis=Math.max(0,s*hy3.x-.2);
      this.koy('Kurek'+y,gov.clone().multiply(aci(Z,s*(yk*62+dis*28))).multiply(aci(X,-90-yk*16)));
      const S=this.yer['UstOn'+y].clone().applyQuaternion(this.wq['Kurek'+y]).add(this.wp['Kurek'+y]);
      const sh=H.clone().sub(S),L=sh.length(),a=this.uz.ust,b=this.uz.alt; const w=S.clone().addScaledVector(sh,Math.max(.25,(L-this.uz.el*.8)/L));
      const pole=V(s*(.75+Math.max(0,.3-dis)),-.55+yk*.6,-.5).applyQuaternion(gov);
      const [E,W]=ik2(S,w,a,b,pole); const yan=E.clone().sub(S.clone().lerp(W,.36)); if(yan.lengthSq()<1e-5)yan.copy(pole);
      const u=E.clone().sub(S),f=W.clone().sub(E);
      const yaz=(ad,yon)=>this.koy(ad+y,cerceve(yon,yan).multiply(this.c0[ad+y]));
      yaz('UstOn',u);yaz('AltOn',f); const el=f.clone().normalize().lerp(sh.clone().normalize(),.35); yaz('BilekOn',el);
      this.koy('PatiOn'+y,cerceve(el,yan).multiply(this.c0['BilekOn'+y]).multiply(aci(X,28)));
    }
    // bacaklar
    for(const[y,s]of[['Sag',-1],['Sol',1]]){const a=ayak[y];
      const H=this.yer['Uyluk'+y].clone().applyQuaternion(this.wq.Kalca).add(kp);
      const one=a.gb.clone().multiplyScalar(.7).add(V(s*.28,0,1).applyQuaternion(yq(yaw))).normalize();
      const [K,T2]=ik2(H,a.top,this.uz.uyluk,this.uz.baldir,one); const yan=K.clone().sub(H.clone().lerp(T2,.45)); if(yan.lengthSq()<1e-5)yan.copy(one);
      this.koy('Uyluk'+y,cerceve(K.clone().sub(H),yan).multiply(this.c0['Uyluk'+y]));
      this.koy('Baldir'+y,cerceve(T2.clone().sub(K),yan).multiply(this.c0['Baldir'+y]));
      this.koy('Tarak'+y,cerceve(a.m.clone().negate(),a.gb).multiply(this.c0['Tarak'+y]));
      this.koy('PatiArka'+y,yq(a.yaw).multiply(aci(X,Math.min(60,a.kal*330))));
    }
    // kuyruk: kalcanin yanal hizini yayla izler
    if(dt>0){const yanH=(kx*Math.cos(yaw*D)-kz*Math.sin(yaw*D)); let vv=THREE.MathUtils.clamp((yanH-this.eskiX)/dt,-3,3);this.eskiX=yanH;
      const dy=THREE.MathUtils.clamp((yaw-(this.eskiYaw??yaw))/dt,-500,500);this.eskiYaw=yaw; let h=-vv*16-dy*.075+Math.sin(faz*Math.PI)*16*e;
      const ad=Math.min(4,Math.ceil(dt/.012)),q=Math.min(dt,.05)/ad; for(let r=0;r<ad;r++)this.kuy.forEach((k,i)=>{const he=i?this.kuy[i-1].s*1.25:h;k.v+=((he-k.s)*(150-i*22)-k.v*(13-i*1.5))*q;k.s+=k.v*q});}
    const ky=egk(.35).multiply(yq(yaw));
    ['Kuyruk1','Kuyruk2','Kuyruk3','Kuyruk4'].forEach((ad,i)=>this.koy(ad,ky.clone().multiply(aci(Y,-THREE.MathUtils.clamp(this.kuy[i].s,-60,60)*(.5+.25*i))).multiply(aci(X,[34,48,57,62][i]))));
    this.kok.updateMatrixWorld(true);
  }
}
function ik2(A,B,a,b,pole){const d=B.clone().sub(A);let L=d.length();const m=(a+b)*.997;const y=d.normalize();L=Math.min(m,Math.max(Math.abs(a-b)+.02,L));
  const p=pole.clone().addScaledVector(y,-pole.dot(y)).normalize(),x=(a*a-b*b+L*L)/(2*L),h=Math.sqrt(Math.max(0,a*a-x*x));
  return[A.clone().addScaledVector(y,x).addScaledVector(p,h),A.clone().addScaledVector(y,L)];}

/** ayni iskeleti paylasan govde: konumu grup belirler */
export function kurtGovde(v,isk,{tel=65000,kalin=1,golge=true}={}){
  const g=new THREE.Group(),bir=new THREE.Matrix4();
  const ekle=(geo,mat)=>{const m=new THREE.SkinnedMesh(geo,mat);m.bindMode=THREE.DetachedBindMode;m.bind(isk.sk,bir);m.frustumCulled=false;g.add(m);return m};
  const d=ekle(v.deri.geometry,v.deriMat);d.castShadow=golge;d.receiveShadow=true;
  v._kg??={}; const f=ekle(v._kg[tel+'_'+kalin]??=v.kurkGeo(tel,kalin),v.kurkMat);f.receiveShadow=true; g.userData={deri:d,kurk:f}; return g;
}
