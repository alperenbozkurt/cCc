// Vuruş haritası: şarkının ses akışından ölçülen vuruş gücü (0-9), 4 onaltılık x 164 vuruş.
// 10. ve 28. ölçülerin ölçümü kayıp; aynı ezginin tekrarı olan 26. ve 12. ölçülerden tamamlandı.
import {ornekle,dansT,VURUS,FAZ} from './dans.js';
const G=`1222 9210 1041 2012|2041 1033 5311 2012|4221 2321 2041 3022|1191 1022 5110 3114|4130 5310 2041 4013|1152 2042 4211 3021|4211 2320 2141 5021|2191 1021 5110 2125|3120 3111 2101 5313|2111 4011 9210 2102|4211 3221 1031 4022|2192 1001 3310 2102|5000 2111 2001 5114|2112 2111 1221 2102|4221 4211 1100 3001|0093 1001 4110 2102|3100 2111 1110 3101|0111 0210 8110 1000|0020 2110 1011 3112|1131 2322 4111 1011|2101 3200 1000 5001|0021 0001 2300 3010|1030 2011 1000 5011|0360 0110 4111 1101|3100 4200 1030 3012|1073 1032 5311 2012|4211 3221 1031 4022|1092 1042 4110 2104|5000 2111 2001 5114|1072 2051 5211 2022|4311 4320 1042 5021|2093 1041 5210 2124|4120 3101 6001 9126|1110 3103 9200 2000|4210 4300 1110 3112|1092 2001 4110 1101|4100 3101 6001 9115|1101 2103 5100 2010|5310 4201 1000 3022|1092 2001 3210 1001|5100 3110 1100 2000`
 .replace(/[ |]/g,'').split('').map(Number);
export const ZORLUK={
  yavru:{ad:'Yavru',alt:'Yalnız ana vuruşlar',ara:4,esik:[3,9,4,9],hiz:2.1},
  bozkurt:{ad:'Bozkurt',alt:'Ezgiyi izleyen adımlar',ara:2,esik:[2,9,3,9],hiz:1.75},
  alfa:{ad:'Alfa',alt:'Ara vuruşlar, çift basışlar',ara:1,esik:[1,3,2,3],hiz:1.4}};
const SOL=0,ASAGI=1,YUKARI=2,SAG=3;
export function harita(z){
  const a=ZORLUK[z],n=[]; let son=-99,o={},p={},tek=7,ust=0;
  const rast=()=>(tek=(tek*16807)%2147483647)/2147483647;
  const say=[0,0,0,0];
  for(let i=16;i<G.length-14;i++){
    const alt=i%4, g=G[i]; if(g<a.esik[alt]||i-son<a.ara)continue;
    if(a.ara===1&&i-son===1&&ust++>=2){continue} if(i-son>1)ust=0;
    const t=FAZ+i*VURUS/4; ornekle(dansT(t),o); ornekle(dansT(t-.18),p);
    const yan=(o.x-p.x)*3+o.tx*1.3+Math.sin(o.yaw*Math.PI/180)*.55+Math.max(0,o.L0-.35)*2+Math.min(0,o.R0+.35)*2;
    const puan=[-yan,(o.cr-.05)*6,(Math.max(o.R1,o.L1)+.12)*1.5-o.hp*.02,yan].map(x=>x+rast()*.35);
    const s1=n.at(-1)?.y,s2=n.at(-2)?.y; if(s1!=null){puan[s1]-=i-son<=2?.9:.25; if(s1===s2)puan[s1]-=2;}
    for(let y=0;y<4;y++)puan[y]-=(say[y]/Math.max(1,n.length)-.25)*3.2;
    const sira=[0,1,2,3].sort((x,y)=>puan[y]-puan[x]);
    n.push({i,t,y:sira[0],g}); if(z==='alfa'&&g>=9)n.push({i,t,y:sira[0]===SOL?SAG:sira[0]===SAG?SOL:rast()<.5?SOL:SAG,g,cift:1});
    say[sira[0]]++; son=i;
  }
  // uzun boşluklar uluma notasına döner
  let sonUz=-99;
  for(let k=0;k<n.length;k++){const s=n.find((m,j)=>j>k&&m.i>n[k].i),bos=(s?s.i:n[k].i+8)-n[k].i;
    if(bos>=(z==='yavru'?8:6)&&!n[k].cift&&n[k+1]?.i!==n[k].i&&n[k].i-sonUz>=32){sonUz=n[k].i;n[k].uz=(bos-(z==='alfa'?2:3))*VURUS/4;}}
  return n;
}
