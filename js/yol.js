// Kameraya bağlı nota yolu: 4 şerit, ok biçimli notalar, uzun uluma notaları.
import * as THREE from 'three';
export const RENK=['#e8452f','#f0b13c','#28c2b4','#f1e4cf'];
const GEN=.27,BOY=4.6,DON=[Math.PI/2,Math.PI,0,-Math.PI/2];
function okDoku(dolu){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.translate(128,128);
  const yol=(k)=>{g.beginPath();[[0,-92],[88,2],[52,38],[30,16],[30,88],[-30,88],[-30,16],[-52,38],[-88,2]].forEach(([x,y],i)=>i?g.lineTo(x*k,y*k):g.moveTo(x*k,y*k));g.closePath()};g.lineJoin='round';
  if(dolu){g.shadowColor='#000';g.shadowBlur=14;yol(1);g.fillStyle='#fff';g.fill();g.shadowBlur=0;yol(1);g.lineWidth=9;g.strokeStyle='#2a0c0a';g.stroke();yol(.60);g.lineWidth=7;g.strokeStyle='rgba(30,8,8,.55)';g.stroke();}
  else{yol(1);g.lineWidth=13;g.strokeStyle='#fff';g.stroke();g.globalAlpha=.16;g.fillStyle='#fff';g.fill();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
export class Yol{
  constructor(kam,U){
    const g=this.g=new THREE.Group();g.position.set(0,-.60,-2.1);kam.add(g); this.U=U;
    const M=(o)=>new THREE.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false,...o});
    const egim=this.egim=.092; this.yer=(ob,x,d)=>ob.position.set(x,-d*egim,-d);
    const zem=new THREE.Mesh(new THREE.PlaneGeometry(GEN*4+.05,BOY+.42),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,fog:false,uniforms:{...U,bas:this.bas={value:new THREE.Vector4()},r:{value:RENK.map(c=>new THREE.Color(c))}},
      vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 u;uniform vec4 bas;uniform vec3 r[4];uniform float guc,vur;void main(){float s=u.x*4.;int i=int(clamp(floor(s),0.,3.));float f=fract(s);float ke=smoothstep(.035,.0,min(f,1.-f));vec3 c=r[i];float b=i==0?bas.x:i==1?bas.y:i==2?bas.z:bas.w;
        float so=smoothstep(1.,.52,u.y)*smoothstep(0.,.05,u.y);vec3 k=vec3(.035,.012,.016)+c*ke*.30+c*b*.42*smoothstep(.75,.05,u.y)+vec3(.5,.12,.06)*guc*.16;gl_FragColor=vec4(k,(.8+ke*.2+b*.1)*so);}`}));
    zem.rotation.x=-Math.PI/2+Math.atan(egim)*-1;zem.position.set(0,-(BOY/2-.21)*egim-.004,-(BOY/2-.21));zem.renderOrder=20;g.add(zem);
    this.dol=okDoku(true);this.bosd=okDoku(false);const pg=new THREE.PlaneGeometry(GEN*.92,GEN*.92);this.pg=pg;
    this.al=[];this.flas=[];
    for(let y=0;y<4;y++){const a=new THREE.Mesh(pg,M({map:this.bosd,color:new THREE.Color(RENK[y]).multiplyScalar(1.5)}));this.yer(a,(y-1.5)*GEN,0);a.rotation.set(-Math.PI/2+.42,0,DON[y],'XYZ');a.renderOrder=22;g.add(a);this.al.push(a);
      const f=new THREE.Mesh(new THREE.RingGeometry(GEN*.40,GEN*.52,40),M({color:new THREE.Color(RENK[y]).multiplyScalar(2.6),opacity:0,blending:THREE.AdditiveBlending}));f.position.copy(a.position);f.rotation.x=-Math.PI/2+.42;f.renderOrder=26;f.userData.a=0;g.add(f);this.flas.push(f)}
    this.bar=[...Array(6)].map(()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(GEN*4,.012),M({color:0xf1c9b0,opacity:.2}));m.rotation.x=-Math.PI/2;m.renderOrder=21;g.add(m);return m});
    this.hav=[];this.uz=[];
    for(let i=0;i<56;i++){const m=new THREE.Mesh(pg,M({map:this.dol}));m.rotation.order='XYZ';m.renderOrder=24;m.visible=false;g.add(m);this.hav.push(m)}
    for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(GEN*.34,1),M({}));m.rotation.x=-Math.PI/2+Math.atan(egim)*-1;m.renderOrder=23;m.visible=false;g.add(m);this.uz.push(m)}
    this.renk=RENK.map(c=>new THREE.Color(c));
  }
  parla(y,g){const f=this.flas[y];f.userData.a=g;}
  ciz(t,notalar,hiz,bas,dt,vurus,faz){
    const D=s=>(s-t)/hiz*BOY; let h=0,u=0; this.bas.value.set(...bas.map((b,i)=>{const v=this.bas.value.getComponent(i);return b?1:Math.max(0,v-dt*7)}));
    for(let y=0;y<4;y++){const a=this.al[y],k=bas[y]?.88:1+this.U.vur.value*.05;a.scale.setScalar(a.scale.x+(k-a.scale.x)*Math.min(1,dt*28));const f=this.flas[y];f.userData.a=Math.max(0,f.userData.a-dt*3.6);f.material.opacity=f.userData.a;f.scale.setScalar(1+(1-f.userData.a)*.85)}
    for(const n of notalar){ if(n.bitti)continue; const d=D(n.t); if(d>BOY)break;
      const x=(n.y-1.5)*GEN, sol=1-THREE.MathUtils.smoothstep(d,BOY*.72,BOY*.98);
      if(n.uz&&u<8){const b=n.tut?0:Math.max(d,-.25),e=Math.min(BOY*.95,D(n.t+n.uz));if(e>b){const m=this.uz[u++];m.visible=true;m.scale.set(n.tut?1.25:1,e-b,1);this.yer(m,x,(b+e)/2);m.material.color.copy(this.renk[n.y]).multiplyScalar(n.tut?1.9:n.kac?.25:.8);m.material.opacity=.72*sol}}
      if(n.tut||h>=56||d<-.42)continue; const m=this.hav[h++];m.visible=true;this.yer(m,x,d);m.position.y+=.012;m.rotation.set(-Math.PI/2+.42,0,DON[n.y]);m.material.color.copy(this.renk[n.y]).multiplyScalar(n.kac?.25:1.6+this.U.guc.value*.35);m.material.opacity=n.kac?.35:sol;m.scale.setScalar(n.i%4===0?1:.86)}
    for(;h<56;h++)this.hav[h].visible=false; for(;u<8;u++)this.uz[u].visible=false;
    const ilk=Math.ceil((t-faz)/(vurus*4)); this.bar.forEach((b,i)=>{const d=D(faz+(ilk+i)*vurus*4);b.visible=d<BOY*.9;this.yer(b,0,d);b.material.opacity=.3*(1-THREE.MathUtils.smoothstep(d,BOY*.6,BOY*.9))});
  }
}
