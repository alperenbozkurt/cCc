// YouTube oynatıcısı + yumuşatılmış şarkı saati. Ses indirilmez; oyun oynatıcının zamanını izler.
export class Muzik{
  constructor(kap,id){this.kap=kap;this.id=id;this.t=0;this.durum=-1;this.hata=null;this.on={};this.gec=0;}
  hazirla(){return new Promise((ok,no)=>{
    const kur=()=>{this.p=new YT.Player(this.kap,{videoId:this.id,width:'100%',height:'100%',
      playerVars:{playsinline:1,rel:0,controls:1,disablekb:1,fs:0,iv_load_policy:3,origin:location.origin},
      events:{onReady:()=>ok(),onError:e=>{this.hata=e.data;this.on.hata?.(e.data);no(Error('YouTube '+e.data))},onStateChange:e=>{this.durum=e.data;this.on.durum?.(e.data)}}})};
    if(window.YT?.Player)return kur(); window.onYouTubeIframeAPIReady=kur;
    const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>no(Error('YouTube yüklenemedi'));document.head.append(s);
    setTimeout(()=>{if(!this.p?.getCurrentTime)no(Error('YouTube yanıt vermedi'))},15000);});}
  basla(){this.t=0;this.fark=0;this.p.setVolume(this.ses??80);this.p.unMute();this.p.seekTo(0,true);this.p.playVideo();}
  sesAyar(v){this.ses=v;this.p?.setVolume?.(v)}
  dur(){this.p?.pauseVideo?.()} devam(){this.p?.playVideo?.()}
  get caliyor(){return this.durum===1}
  adim(){ const n=performance.now(),dt=Math.min(1,(n-(this.sonA??n))/1000); this.sonA=n; if(!this.p?.getCurrentTime||this.durum!==1)return this.t;
    // Çalmaya geçişte YouTube, bayat zaman damgası yüzünden kısa süre saniyelerce ileri değer verebilir.
    // Bu yüzden kendi saatimiz yürür; büyük fark ancak 0,35 sn boyunca sürerse kabul edilir.
    this.t+=dt; const f=(this.p.getCurrentTime()||0)-this.t;
    if(Math.abs(f)>.12){this.fark=(this.fark||0)+dt; if(this.fark>.35){this.t+=f;this.fark=0}}
    else{this.fark=0;this.t+=f*Math.min(1,dt*3)}
    return this.t; }
}
