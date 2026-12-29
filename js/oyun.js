import * as THREE from 'three';
import {sahneKur} from './sahne.js?v=3';
import {kurtYukle,Iskelet,kurtGovde} from './kurt.js?v=3';
import {ornekle,dansT,VURUS,FAZ} from './dans.js';
import {harita,ZORLUK} from './nota.js';
import {Yol,RENK} from './yol.js';
import {Muzik} from './muzik.js';
// telefon: kürkün ve dokunun küçük sürümü iner, gerisi hiç indirilmez
const MOBIL=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<900;
const $=q=>document.querySelector(q),hal=h=>{document.body.dataset.hal=h},SON=76.2,KIRK=40;
const oku=(k,v)=>{try{return JSON.parse(localStorage.getItem('kurtdansi.'+k))??v}catch{return v}},yaz=(k,v)=>{try{localStorage.setItem('kurtdansi.'+k,JSON.stringify(v))}catch{}};
const ayar=oku('ayar',{ses:80,gec:0,kalite:'oto'}); let rekor=oku('rekor',{});
const pay=n=>$('#yukleme u').style.transform=`scaleX(${n})`;

let S,v,ana,anaG,yol,suru=[],isk=[],muzik,muzikHazir=false;
async function kur(){
  S=await sahneKur($('#sahne'));pay(.35); v=await kurtYukle(()=>pay(.6),MOBIL);
  ana=new Iskelet(v);anaG=kurtGovde(v,ana,MOBIL?{kalin:1.55}:{});S.s.add(anaG);pay(.8);
  isk=[0,1,2,3].map(()=>new Iskelet(v));
  // kırk kurt: yay biçiminde dört sıra
  [[7,-2.0,1.3,8000,2.7],[9,-3.35,1.28,5000,3.3],[11,-4.75,1.27,3200,4],[13,-6.2,1.26,2200,4.6]].forEach(([n,z,ar,tel,kal],s)=>{for(let i=0;i<n;i++){const u=i-(n-1)/2;
    const g=kurtGovde(v,isk[(i*3+s)%4],{tel:MOBIL?tel*.4|0:tel,kalin:MOBIL?kal*1.4:kal,golge:s<1});g.visible=false;g.scale.setScalar(.9+((i*37+s*17)%10)/70);suru.push({g,x:u*ar,z:z+u*u*.045,a:0,h:0,sira:s*20+Math.abs(u)*2+(u<0?.5:0)});S.s.add(g)}});
  suru.sort((a,b)=>a.sira-b.sira);
  yol=new Yol(S.kam,S.U);yol.g.visible=false;kaliteUygula();
  // gölgelendiricileri önceden derle: sürü katılırken takılma olmasın
  suru.forEach(k=>k.g.visible=true);for(const i of[ana,...isk])i.uygula(ornekle(0),0,.3,0);S.adim(.016,0);S.ciz();suru.forEach(k=>k.g.visible=false);pay(1);
  menuCiz();hal('menu');requestAnimationFrame(kare);
  muzik=new Muzik('yt','YAuNBJ3XAgE');muzik.ses=ayar.ses;muzik.on.durum=durumDegisti;muzik.on.hata=()=>muzikHata();
  try{await muzik.hazirla();muzikHazir=true;muzik.sesAyar(ayar.ses)}catch(e){muzikHata(e)}
}
function muzikHata(e){$('.giris').textContent='Müzik YouTube’dan yüklenemedi. İnternet bağlantını ve reklam engelleyicini denetle, sonra sayfayı yenile.';console.error('Müzik',e?.message||muzik.hata)}
function menuCiz(){const r=['--turk','--altin','--kizil'];$('#zorluk').innerHTML=Object.entries(ZORLUK).map(([k,z],i)=>`<button type="button" data-z="${k}" style="--r:var(${r[i]})"><b>${z.ad}</b><span>${z.alt}</span><em>${rekor[k]?rekor[k].puan.toLocaleString('tr')+'<br>'+rekor[k].kurt+' kurt':''}</em></button>`).join('')}

// --- oyun durumu
let mod='menu',o=null,t=0,bekle=0;
const bas=[0,0,0,0]; const g={enerji:.25,hedef:.25,sendele:0,basEg:0,cok:0,guc:0,kombo:0};
function basla(z){ if(!muzikHazir)return; mod=z?'oyna':'izle';
  o={z,n:z?harita(z):[],p:0,puan:0,seri:0,enSeri:0,ulu:0,uluBit:-1,surus:0,say:[0,0,0,0],kay:[],i:0,hiz:z?ZORLUK[z].hiz:1};
  o.top=o.n.length; suru.forEach(k=>{k.a=0;k.h=0;k.g.visible=false});t=0;bekle=0;g.sendele=0;
  yol.g.visible=!!z;['#durak','#sonuc','#ayar'].forEach(q=>$(q).hidden=true);hal(mod);goster();$('#kombo').style.opacity=0;muzik.basla();document.activeElement?.blur?.();window.focus()}
function menuye(){mod='menu';o=null;yol.g.visible=false;muzik?.dur();suru.forEach(k=>k.h=0);['#durak','#sonuc'].forEach(q=>$(q).hidden=true);menuCiz();hal('menu')}
function duraklat(){if((mod==='oyna'||mod==='izle')&&$('#durak').hidden){bas.fill(0);$('#durak').hidden=false;muzik.dur();$('#devam').focus()}}
function surdur(){$('#durak').hidden=true;muzik.devam();document.activeElement?.blur?.();window.focus()}
function durumDegisti(d){ if(mod==='menu'){return} if(d===2&&t>.5&&t<SON-.3)duraklat(); if(d===1&&!$('#durak').hidden)$('#durak').hidden=true; if(d===0)bitir()}
const AD=['Mükemmel','İyi','Eh','Kaçtı'],YR=['#28c2b4','#f0b13c','#f3e7d6','#e8452f'];
function yargi(k,y,sapma){ o.say[k]++; const e=$('#yargi');e.textContent=AD[k]+(k&&k<3&&sapma?(sapma>0?', geç':', erken'):'');e.style.color=YR[k];e.getAnimations().forEach(a=>a.cancel());e.animate([{opacity:1,transform:'translateY(6px) scale(1.12)'},{opacity:1,transform:'none',offset:.18},{opacity:1,offset:.6},{opacity:0,transform:'translateY(-8px)'}],{duration:620});
  if(k<3){o.seri++;o.enSeri=Math.max(o.enSeri,o.seri);const c=carpan();o.puan+=[300,180,80][k]*c;o.surus=Math.min(KIRK,o.surus+[1.32,1.05,.5][k]*KIRK/o.top);if(t>o.uluBit)o.ulu=Math.min(1,o.ulu+[1.5,1,.4][k]/Math.max(26,o.top*.24));
    yol.parla(y,[1,.75,.45][k]);const a=['R','L','R','L'][y],f=son['f'+a];if(f)S.puf(f[0],f[1],[11,7,3][k],k?1:1.35);g.hedef=Math.min(1,.62+o.seri*.02)}
  else{if(o.seri>9)g.sendele=1;else g.sendele=Math.max(g.sendele,.5);o.seri=0;o.surus=Math.max(0,o.surus-.9*KIRK/o.top);g.hedef=.38}
  goster()}
const carpan=()=>Math.min(4,1+Math.floor(o.seri/10))*(t<o.uluBit?2:1);
function goster(){$('#puan').textContent=Math.round(o.puan).toLocaleString('tr');const c=o.z?carpan():1;$('#carp').textContent=c>1?'×'+c:'';$('#kombo b').textContent=o.seri;$('#kombo').style.opacity=o.seri>4?1:0;$('#suru').textContent=Math.floor(o.surus);$('#ulu').style.setProperty('--d',o.ulu);$('#ulu').classList.toggle('hazir',o.ulu>=1);
  suru.forEach((k,i)=>k.h=i<Math.floor(o.surus)?1:0)}
function vur(y){ if(mod!=='oyna'||!$('#durak').hidden)return; bas[y]=1; const z=t-ayar.gec/1000; let en=null,ed=.14;
  for(let i=o.i;i<o.n.length;i++){const n=o.n[i];if(n.t-z>.14)break;if(n.bitti||n.kac||n.tut||n.y!==y)continue;const d=Math.abs(n.t-z);if(d<ed){ed=d;en=n}}
  if(!en)return; const sap=z-en.t;o.kay.push(sap); if(en.uz){en.tut=1}else en.bitti=1; yargi(ed<.05?0:ed<.095?1:2,y,sap)}
function birak(y){bas[y]=0;if(!o)return;const z=t-ayar.gec/1000;for(const n of o.n)if(n.tut&&!n.bitti&&n.y===y){n.bitti=1;const or=Math.min(1,(z-n.t)/n.uz);if(or>.8){o.puan+=200*carpan();o.ulu=Math.min(1,o.ulu+.08);yol.parla(y,1)}goster()}}
function uluma(){if(mod!=='oyna'||o.ulu<1)return;o.ulu=0;o.uluBit=t+VURUS*16;goster();const f=son.fL;S.puf(f[0],f[1],40,2.4)}
function bitir(){ if(mod==='izle')return menuye(); if(mod!=='oyna')return; mod='son';muzik.dur();yol.g.visible=false;hal('son');
  const k=Math.floor(o.surus),isb=o.top?(o.say[0]+o.say[1]*.65+o.say[2]*.3)/o.top:0;
  const [u,s]=k>=40?['Kırk kurt toplandı','Sürü tamam. Bu dansın lideri sensin.']:k>=28?['Sürü seninle','Kırka az kaldı. Bir daha denersen gelirler.']:k>=14?['Sürü kulak kesildi','Ritmi yakaladın, şimdi seriyi uzat.']:['Yalnız kurt','Vuruşu dinle, ok çizgiye değince bas.'];
  $('#unvan').textContent=u;$('#sozu').textContent=s; const e=rekor[o.z],yeni=!e||o.puan>e.puan; if(yeni){rekor[o.z]={puan:Math.round(o.puan),kurt:k};yaz('rekor',rekor)}
  const st=[['Puan'+(yeni?' (yeni rekor)':''),Math.round(o.puan).toLocaleString('tr'),1],['Sürü',k+' / 40'],['İsabet','%'+Math.round(isb*100)],['En uzun seri',o.enSeri],...AD.map((a,i)=>[a,o.say[i]])];
  $('#dokum').innerHTML=st.map(([a,b,c])=>`<dt>${a}</dt><dd class="${c?'b':''}">${b}</dd>`).join('');
  const q=[...o.kay].sort((a,b)=>a-b),m=q.length>15?Math.round(q[q.length>>1]*1000):0,ky=$('#kayma');ky.innerHTML='';
  if(Math.abs(m)>=25){ky.append(`Vuruşların ortalama ${Math.abs(m)} ms ${m>0?'geç':'erken'} geldi. `);const b=document.createElement('button');b.className='yazi';b.textContent='Gecikmeyi düzelt';b.onclick=()=>{ayar.gec=Math.max(-200,Math.min(300,Math.round((ayar.gec+m)/5)*5));yaz('ayar',ayar);ky.textContent=`Gecikme ${ayar.gec} ms yapıldı.`};ky.append(b)}
  $('#sonuc').hidden=false;$('#tekrar').focus();}

// --- kare
const son={},on={},hedefK=new THREE.Vector3(),bak=new THREE.Vector3(0,.78,0); let once=performance.now(),z0=0,fps=60,fpsS=0;
function kare(simdi){ requestAnimationFrame(kare); const dt=Math.min(.05,(simdi-once)/1000);const ham=(simdi-once)/1000;once=simdi;z0+=dt; kos(dt,ham)}
function kos(dt,ham){
  const oyn=mod==='oyna'||mod==='izle', dur=!$('#durak').hidden;
  if(oyn&&!dur){t=muzik.adim();if(t>=SON)bitir()}
  const zt=oyn?t-ayar.gec/1000:0;
  if(mod==='oyna'&&o){
    while(o.i<o.n.length&&(o.n[o.i].bitti||(o.n[o.i].kac&&o.n[o.i].t+(o.n[o.i].uz||0)<zt-.4)))o.i++;
    if(!dur)for(let i=o.i;i<o.n.length;i++){const n=o.n[i];if(n.t>zt)break;if(n.tut&&!n.bitti){o.puan+=dt*220*carpan();$('#puan').textContent=Math.round(o.puan).toLocaleString('tr');if(Math.random()<dt*14)yol.parla(n.y,.6);if(zt>n.t+n.uz)birakUz(n)}else if(!n.bitti&&!n.kac&&zt-n.t>.14){n.kac=1;yargi(3,n.y)}}
  }
  if(mod==='izle'){g.hedef=1;const k=Math.min(KIRK,Math.max(0,(t-3)/60*KIRK));if(Math.floor(k)!==Math.floor(o.surus)){o.surus=k;goster()}}
  if(!oyn)g.hedef=mod==='son'?(o?.surus>=28?.8:.45):.5;
  const uluyor=mod==='oyna'&&t<o.uluBit; S.U.guc.value+=((uluyor?1:mod==='izle'?.25:0)-S.U.guc.value)*Math.min(1,dt*3.5);
  g.enerji+=(g.hedef-g.enerji)*Math.min(1,dt*3); g.sendele=Math.max(0,g.sendele-dt*2.2);
  // dans zamanı: oyunda şarkıya kilitli, menüde kendi saati
  const st=oyn||mod==='son'?(mod==='son'?t+(sonZ+=dt):zt):22.77+z0; if(oyn)sonZ=0;
  const faz=((st-FAZ)/VURUS)%1, vurus=Math.pow(1-((faz+1)%1),3)*(oyn&&muzik.caliyor?1:.4); S.U.vur.value=vurus;
  ornekle(dansT(st),son); if(mod!=='izle'){son.z*=.45;son.fR[1]*=.45;son.fL[1]*=.45} const sd=g.sendele, uluBas=uluyor?Math.sin(Math.min(1,(t-(o.uluBit-VURUS*16))/.9)*Math.PI)*-34:0;
  ana.uygula(son,dt,g.enerji,(faz+1)%1,{sendele:Math.sin(sd*11)*.2*sd,cok:sd*.09,basEg:sd*20+uluBas,basYan:Math.sin(sd*17)*12*sd,kulak:sd});
  if(suru.some(k=>k.a>0||k.h>0))isk.forEach((s,i)=>{ornekle(dansT(st-.02-i*.024),on);on.z*=.55;on.fR[1]*=.55;on.fL[1]*=.55;on.hp+=uluBas+Math.sin(z0*.9+i*2)*3;on.hy+=Math.sin(z0*.7+i*1.7)*5;s.uygula(on,dt,Math.min(1,g.enerji*.9+.1-i*.03),(faz+1)%1)});
  for(const k of suru){k.a+=(k.h?1:-1.6)*dt/.85;k.a=Math.max(0,Math.min(1,k.a));k.g.visible=k.a>0;if(k.a>0){const e=1-Math.pow(1-k.a,3);k.g.position.set(k.x*(1+(1-e)*.35),Math.sin(Math.min(1,e)*Math.PI)*.42,k.z-(1-e)*5.5);if(k.h&&k.a===1&&!k.p){k.p=1;S.puf(k.x+on.x,k.z,12,1.2)}}if(!k.h)k.p=0}
  // kamera
  const gen=S.kam.aspect>1.15; if(mod==='menu'){hedefK.set(gen?-.2:.2,1.15,4.7);bak.lerp(new THREE.Vector3(gen?-1.05:0,gen?.98:.45,0),Math.min(1,dt*3))}
  else if(mod==='izle'){const a=Math.sin(st*.11)*.62,r=4.5+Math.sin(st*.17)*1.0+Math.min(1.6,o.surus*.04);hedefK.set(Math.sin(a)*r,1.05+.5*Math.sin(st*.13+1),Math.cos(a)*r);bak.lerp(new THREE.Vector3(son.x*.4,1.02,0),Math.min(1,dt*3))}
  else{const u=S.U.guc.value;hedefK.set(Math.sin(st*.21)*.42+son.x*.45,1.34+.06*Math.sin(st*.3),(gen?5.25:6.6)-u*.35);bak.lerp(new THREE.Vector3(son.x*.55,gen?.66:.35,0),Math.min(1,dt*3))}
  S.kam.position.lerp(hedefK,Math.min(1,dt*2.6));S.kam.lookAt(bak);S.kam.position.z-=vurus*.03;
  if(!gen)yol.g.scale.setScalar(.66);else yol.g.scale.setScalar(1);
  if(yol.g.visible&&o)yol.ciz(zt,o.i?o.n.slice(o.i,o.i+70):o.n,o.hiz,bas,dt,VURUS,FAZ);
  if(oyn)$('#ilerle i').style.transform=`scaleX(${Math.min(1,t/SON)})`;
  v.zaman.value=z0;S.adim(dt,z0);S.ciz();
  if(ham<.25)fps+=(1/Math.max(.001,ham)-fps)*.02; fpsS+=dt; if(ayar.kalite==='oto'&&fpsS>2.5){fpsS=0;if(fps<48&&S.oran>.7)S.oranAyar(Math.max(.7,S.oran-.2));else if(fps<40&&anaG.userData.kurk.geometry.drawRange.count>5e5)kurkSay(32000)}
}
let sonZ=0; const birakUz=n=>{n.bitti=1;o.puan+=200*carpan();o.ulu=Math.min(1,o.ulu+.08);yol.parla(n.y,1);goster()};
const kurkSay=n=>anaG.userData.kurk.geometry.setDrawRange(0,n*15);
function kaliteUygula(){const h=ayar.kalite==='hafif'||(MOBIL&&ayar.kalite==='oto');S.oranAyar(h?(MOBIL?1.1:.8):Math.min(devicePixelRatio,ayar.kalite==='yuksek'?2:1.5));kurkSay(h?26000:65000);S.blm.enabled=!h;S.on.castShadow=true}

// --- gizli oynatıcı: şarkı 3 sn ilerlemezse videoyu göster
let durgun=0,sonYt=-1;
setInterval(()=>{const c=$('#calar'),h=muzik?.p?.getCurrentTime?.()??0,bekliyor=(mod==='oyna'||mod==='izle')&&$('#durak').hidden;
  durgun=bekliyor&&!(muzik.caliyor&&h!==sonYt)?durgun+.5:0;sonYt=h; const g=durgun>=3;c.classList.toggle('goster',g);$('#ytk').inert=!g},500);

// --- girdi
const TUS={ArrowLeft:0,ArrowDown:1,ArrowUp:2,ArrowRight:3,KeyD:0,KeyF:1,KeyJ:2,KeyK:3};
addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey)return;const y=TUS[e.code];if(mod==='oyna'&&$('#durak').hidden){if(y!=null){e.preventDefault();if(!e.repeat)vur(y);return}if(e.code==='Space'){e.preventDefault();if(!e.repeat)uluma();return}}
  if(e.code==='Escape'){if(!$('#ayar').hidden)$('#ayar').hidden=true;else if(!$('#durak').hidden)surdur();else duraklat()}});
addEventListener('keyup',e=>{const y=TUS[e.code];if(y!=null)birak(y)});
const dok=new Map();addEventListener('pointerdown',e=>{if(mod!=='oyna'||e.target.closest('button,.kutu,#calar'))return;const w=Math.min(innerWidth,innerHeight*.9),y=Math.floor((e.clientX-(innerWidth-w)/2)/w*4);if(y>=0&&y<4&&e.clientY>innerHeight*.45){dok.set(e.pointerId,y);vur(y)}});
for(const a of['pointerup','pointercancel'])addEventListener(a,e=>{if(dok.has(e.pointerId)){birak(dok.get(e.pointerId));dok.delete(e.pointerId)}});
addEventListener('blur',()=>setTimeout(()=>{bas.fill(0);if(document.activeElement?.tagName==='IFRAME'&&mod!=='menu')setTimeout(()=>{document.activeElement.blur();window.focus()},150)},0));
document.addEventListener('visibilitychange',()=>{if(document.hidden)duraklat()});
$('#zorluk').onclick=e=>{const b=e.target.closest('[data-z]');if(b)basla(b.dataset.z)};$('#izle').onclick=()=>basla(null);$('#ulu').onclick=uluma;
$('#devam').onclick=surdur;$('#bastan').onclick=()=>basla(o.z);$('#cik').onclick=$('#menuye').onclick=menuye;$('#tekrar').onclick=()=>basla(o.z);
$('#ayarAc').onclick=()=>{$('#ses').value=ayar.ses;$('#gec').value=ayar.gec;$('#kalite').value=ayar.kalite;ayarYaz();$('#ayar').hidden=false};$('#ayarKapa').onclick=()=>$('#ayar').hidden=true;
const ayarYaz=()=>{$('#sesO').textContent=ayar.ses;$('#gecO').textContent=ayar.gec+' ms';yaz('ayar',ayar)};
$('#ses').oninput=e=>{ayar.ses=+e.target.value;muzik?.sesAyar(ayar.ses);ayarYaz()};$('#gec').oninput=e=>{ayar.gec=+e.target.value;ayarYaz()};$('#kalite').onchange=e=>{ayar.kalite=e.target.value;kaliteUygula();ayarYaz()};
window.__oyun={kos,get t(){return t},get o(){return o},get mod(){return mod},get fps(){return fps},get S(){return S},get muzik(){return muzik},ayar,vur,birak};
kur().catch(e=>{console.error(e);$('#yukleme b').textContent='Oyun açılamadı';$('#yukleme p').textContent=e.message});
