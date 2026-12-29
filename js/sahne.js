import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
const GUR=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*gn(p);p=p*2.03+7.1;a*=.5;}return s;}`;
let tk=11;const R=()=>(tk=(tk*16807)%2147483647)/2147483647;
const yuk=(x,z)=>{const r=Math.hypot(x,z+1);const k=THREE.MathUtils.smoothstep(r,7,26);return k*(1.4+1.5*Math.sin(x*.13+1.3)*Math.cos(z*.11)+.6*Math.sin(x*.37+z*.21))+.018*Math.sin(x*2.1+z)*Math.sin(z*1.7)};

export async function sahneKur(kap){
  const r=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
  r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.0;kap.append(r.domElement);
  const s=new THREE.Scene();s.fog=new THREE.FogExp2(0x16040a,.036);
  const kam=new THREE.PerspectiveCamera(42,1,.1,220);s.add(kam);
  const U={z:{value:0},guc:{value:0},vur:{value:0}};
  const tl=new THREE.TextureLoader();
  const [dif,nor,kok,kaya]=await Promise.all([tl.loadAsync('varlik/kar_diff.webp'),tl.loadAsync('varlik/kar_nor.webp'),tl.loadAsync('varlik/koknar.webp'),new GLTFLoader().loadAsync('varlik/kaya2.glb')]);
  dif.colorSpace=kok.colorSpace=THREE.SRGBColorSpace;for(const t of[dif,nor]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(26,26);t.anisotropy=8}
  // gökyüzü, hilal ve yıldız
  const gok=new THREE.Mesh(new THREE.SphereGeometry(180,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:U,
    vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;uniform float z,guc,vur;${GUR}
    float yil(vec2 p){float a=atan(p.x,p.y),k=6.28318/5.;a=abs(mod(a+k*.5,k)-k*.5);vec2 q=length(p)*vec2(sin(a),cos(a));vec2 e1=vec2(0.,1.),e2=.382*vec2(sin(k*.5),cos(k*.5));vec2 e=e2-e1,w=q-e1;float c=(e.x*w.y-e.y*w.x)/length(e);return c;}
    void main(){vec3 n=normalize(d);float y=n.y;vec2 g=n.xz/(abs(y)+.22);
      vec3 c=mix(vec3(.155,.010,.012),vec3(.006,.002,.007),smoothstep(-.02,.48,y));
      float bul=fbm(g*1.5+vec2(z*.012,0.));c+=vec3(.15,.012,.012)*pow(bul,2.4)*smoothstep(.0,.3,y)*1.4;
      float per=fbm(vec2(n.x*5.+z*.03,y*1.2-z*.02));c+=vec3(.34,.03,.022)*pow(per,3.)*smoothstep(.02,.25,y)*smoothstep(.75,.2,y)*(1.+guc*2.2);
      vec2 sg=n.xy*140./max(.3,-n.z);vec2 si=floor(sg);float sr=h2(si);vec2 sf=fract(sg)-.5-(vec2(h2(si+3.),h2(si+9.))-.5)*.6;c+=step(.972,sr)*smoothstep(.11,.0,length(sf))*vec3(1.,.85,.75)*(.5+.5*sin(z*2.+sr*900.))*smoothstep(.05,.3,y)*.9;
      if(n.z<0.){vec2 p=(n.xy/-n.z-vec2(-.215,.172))*2.55;float R=.235;
        float dis=length(p)-R,ic=length(p-vec2(.062,.0))-R*.80;float hil=smoothstep(.0035,-.0035,max(dis,-ic));
        vec2 q=(p-vec2(.150,.0));q=mat2(.951,.309,-.309,.951)*q.yx/.082;float ys=smoothstep(.05,-.05,yil(q))*step(length(q),1.02);
        float leke=.78+.35*fbm(p*16.);float ay=max(hil,ys);
        c=mix(c,vec3(1.35,.98,.80)*leke*(1.+guc*.9+vur*.12),ay);
        c+=vec3(1.,.22,.12)*(exp(-max(dis,0.)*6.)*.13+exp(-max(dis,0.)*1.6)*.035)*(1.+guc*2.+vur*.3)*(1.-ay);}
      gl_FragColor=vec4(c,1.);}`}));gok.renderOrder=-5;s.add(gok);
  // zemin
  const zg=new THREE.PlaneGeometry(130,130,150,150);zg.rotateX(-Math.PI/2);{const p=zg.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,yuk(p.getX(i),p.getZ(i)));zg.computeVertexNormals()}
  const zm=new THREE.MeshStandardMaterial({map:dif,normalMap:nor,normalScale:new THREE.Vector2(1.5,1.5),roughness:.74,color:0xa3a0b4});
  const zemin=new THREE.Mesh(zg,zm);zemin.receiveShadow=true;s.add(zemin);
  // köknarlar
  const am=[0,1,2].map(i=>{const g=new THREE.PlaneGeometry(1.2,1.8);g.translate(0,.88,0);const u=g.attributes.uv;for(let k=0;k<4;k++)u.setX(k,(i+u.getX(k))/3);
    const m=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({map:kok,alphaTest:.42,side:THREE.DoubleSide,color:0x5a5560}),64);let n=0;
    while(n<64){const a=R()*Math.PI*2,d=11+R()*30,x=Math.cos(a)*d,z=Math.sin(a)*d-2;if(z>3||(Math.abs(x)<7.5&&z>-24&&z<2)||(Math.abs(x)<4&&z<-10&&R()<.85))continue;const b=2.4+R()*3.4;
      m.setMatrixAt(n++,new THREE.Matrix4().compose(new THREE.Vector3(x,yuk(x,z)-.08*b,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.atan2(-x,5-z)+(R()-.5)*.5),new THREE.Vector3((R()<.5?-1:1)*b*(.9+R()*.3),b,b)))}
    s.add(m);return m});
  // kayalar
  kaya.scene.traverse(o=>{if(o.isMesh){for(const[x,z,b,a]of[[-5.9,-3.2,1.5,.4],[6.3,-4.4,1.9,2.1],[-7.6,-.6,1.1,4],[7.4,-.4,1.2,1.2],[-9,-8,2.6,3],[9.6,-9,2.9,5]]){const m=new THREE.Mesh(o.geometry,o.material);m.position.set(x,yuk(x,z)-.18*b,z);m.scale.setScalar(b);m.rotation.y=a;m.castShadow=m.receiveShadow=true;s.add(m)}}});
  // ateşler
  const atesM=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{...U,f:{value:R()*50}},
    vertexShader:'varying vec2 u;void main(){u=uv;vec4 m=modelMatrix*vec4(0.,0.,0.,1.);vec3 sg=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));vec3 p=m.xyz+sg*position.x+vec3(0.,position.y,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:`varying vec2 u;uniform float z,f,guc,vur;${GUR}void main(){vec2 p=vec2((u.x-.5)*2.,u.y);float n=fbm(vec2(p.x*2.2+f,p.y*2.4-z*2.3))-.5;p.x+=n*.9*p.y;float w=.62*pow(1.-p.y,.75)*smoothstep(-.02,.12,p.y);float k=smoothstep(w,w*.15,abs(p.x));k*=smoothstep(1.,.45,p.y+n*.7);
      vec3 c=mix(vec3(1.5,.16,.02),vec3(2.6,1.15,.32),smoothstep(.25,.95,k*(1.15-p.y)));gl_FragColor=vec4(c*k*(1.1+guc*.5+vur*.25),k);}`});
  const odun=new THREE.MeshStandardMaterial({color:0x1d110c,roughness:.95,emissive:0x5a1204,emissiveIntensity:.5}),isik=[];
  for(const x of[-3.55,3.55]){const z=-.75,y=yuk(x,z);for(let i=0;i<7;i++){const o=new THREE.Mesh(new THREE.CylinderGeometry(.045,.065,.85,7),odun);const a=i/7*6.283;o.position.set(x+Math.cos(a)*.2,y+.24,z+Math.sin(a)*.2);o.rotation.set(Math.sin(a)*-.75,0,Math.cos(a)*.75);o.castShadow=true;s.add(o)}
    const g=new THREE.PlaneGeometry(1.15,1.75);g.translate(0,.87,0);const m=new THREE.Mesh(g,atesM());m.position.set(x,y+.08,z);m.frustumCulled=false;s.add(m);
    const l=new THREE.PointLight(0xff8a48,6,13,1.8);l.position.set(x*.93,y+1.15,z+.45);s.add(l);isik.push(l)}
  // ana ışıklar: arkadan ay, önden sıcak
  s.add(new THREE.HemisphereLight(0x4a5a8c,0x1a1626,1.15));
  const ay=new THREE.DirectionalLight(0xffa08c,1.5);ay.position.set(-2.6,7,-8);s.add(ay);
  const on=new THREE.SpotLight(0xffe6cf,46,16,.36,.9,1.7);on.position.set(1.9,4.9,5.6);on.target.position.set(0,.8,0);on.castShadow=true;on.shadow.mapSize.set(2048,2048);on.shadow.bias=-.0006;on.shadow.normalBias=.025;on.shadow.camera.near=2;on.shadow.camera.far=16;s.add(on,on.target);
  // kar + köz
  const nokta=(n,renk,boy,koz)=>{const g=new THREE.BufferGeometry(),p=new Float32Array(n*3),e=new Float32Array(n);for(let i=0;i<n;i++){p.set(koz?[(i%2?1:-1)*3.55+(R()-.5)*.5,R()*4,-.75+(R()-.5)*.5]:[(R()-.5)*22,R()*9,(R()-.5)*20-2],i*3);e[i]=R()}
    g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('e',new THREE.BufferAttribute(e,1));
    const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:koz?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{...U,c:{value:new THREE.Color(renk)},b:{value:boy},px:{value:1}},
      vertexShader:`attribute float e;uniform float z,b,px,guc;varying float a;void main(){vec3 p=position;${koz?'float y=mod(p.y+z*(.7+e),4.);p.x+=sin(z*1.7+e*40.)*.16*y;p.z+=cos(z*1.3+e*30.)*.1*y;p.y=y+.2;a=(1.-y/4.)*(.6+.4*sin(z*9.+e*99.));':'p.y=mod(p.y-z*(.35+e*.4),9.);p.x+=sin(z*.6+e*30.)*.5;a=.35+.5*e;'}
        vec4 m=modelViewMatrix*vec4(p,1.);a*=smoothstep(.6,2.,-m.z);gl_Position=projectionMatrix*m;gl_PointSize=b*px*(.5+e)/-m.z;}`,
      fragmentShader:'uniform vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c,a*smoothstep(.5,.1,d));}'}));m.frustumCulled=false;s.add(m);return m};
  const kar=nokta(1500,0xf4dcd8,26),koz=nokta(150,0xff7a2a,20,true);koz.material.uniforms.c.value.multiplyScalar(2.6);
  // kar tozu patlamaları
  const PN=420,pg=new THREE.BufferGeometry(),pp=new Float32Array(PN*3).fill(-99),pa=new Float32Array(PN),pv=Array.from({length:PN},()=>[0,0,0,0]);pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('a',new THREE.BufferAttribute(pa,1));let pi=0;
  const toz=new THREE.Points(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{px:{value:1}},vertexShader:'attribute float a;uniform float px;varying float v;void main(){v=a;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=(1.6-a)*70.*px/-m.z;}',fragmentShader:'varying float v;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.95,.78,.74,v*.35*smoothstep(.5,.0,d));}'}));toz.frustumCulled=false;s.add(toz);
  const puf=(x,z,n=10,g=1)=>{while(n--){const i=pi++%PN,a=Math.random()*6.283,h=(.4+Math.random())*g;pp.set([x+Math.cos(a)*.08,.04,z+Math.sin(a)*.08],i*3);pa[i]=1;pv[i]=[Math.cos(a)*h,.5*g+Math.random()*.8*g,Math.sin(a)*h,.9+Math.random()*.8]}};
  // son işlem
  const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4});const bes=new EffectComposer(r,rt);bes.addPass(new RenderPass(s,kam));
  const blm=new UnrealBloomPass(new THREE.Vector2(4,4),.34,.5,.95);bes.addPass(blm);bes.addPass(new OutputPass());
  const son=new ShaderPass({uniforms:{tDiffuse:{value:null},z:U.z,guc:U.guc},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float z,guc;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec2 q=u-.5;vec2 k=q*dot(q,q)*(.006+.012*guc);vec3 c=vec3(texture2D(tDiffuse,u+k).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-k).b);c*=1.-.62*smoothstep(.28,.86,length(q*vec2(1.05,1.)));c+=(h(u*917.+fract(z)*31.)-.5)*.028;gl_FragColor=vec4(c,1.);}`});bes.addPass(son);
  let oran=Math.min(devicePixelRatio,1.5);
  const boyut=()=>{const w=innerWidth,h=innerHeight;r.setPixelRatio(oran);r.setSize(w,h);bes.setPixelRatio(oran);bes.setSize(w,h);kam.aspect=w/h;kam.fov=w/h<1?58:42;kam.updateProjectionMatrix();const px=h*oran/800;for(const m of[kar,koz,toz])m.material.uniforms.px.value=px};
  addEventListener('resize',boyut);boyut();
  return {r,s,kam,U,puf,bes,blm,isik,on,ay,get oran(){return oran},oranAyar(x){oran=x;boyut()},
    adim(dt,z){U.z.value=z%1000;for(const[i,l]of isik.entries())l.intensity=(6+1.2*Math.sin(z*11+i*3)+.9*Math.sin(z*23.7+i))*(1+U.guc.value*.6+U.vur.value*.25);
      ay.intensity=1.5+U.guc.value*2.4;
      for(let i=0;i<PN;i++)if(pa[i]>0){const v=pv[i];pa[i]=Math.max(0,pa[i]-dt*v[3]);v[1]-=2.6*dt;pp[i*3]+=v[0]*dt;pp[i*3+1]=Math.max(.02,pp[i*3+1]+v[1]*dt);pp[i*3+2]+=v[2]*dt}pg.attributes.position.needsUpdate=pg.attributes.a.needsUpdate=true},
    ciz(){bes.render()}};
}
