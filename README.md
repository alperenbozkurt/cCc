# Kurt Dansı

three.js ile yazılmış, tarayıcıda çalışan bir ritim oyunu. Vuruşu tutturdukça kurt dans eder, sürüye yeni kurtlar katılır. Hedef 40 kurt.

## Çalıştırma

Derleme gerektirmez, ama `index.html` doğrudan dosyadan açılmaz; bir web sunucusu gerekir. Windows'ta `BASLAT.bat` dosyasına çift tıklayın ya da `node sunucu.js` çalıştırıp http://localhost:8128 adresini açın. Müzik YouTube'dan çaldığı için internet bağlantısı gerekir.

## Dosyalar

| Yol | Açıklama |
| --- | --- |
| `index.html`, `oyun.css`, `js/` | Oyun |
| `varlik/` | Model, kürk ve dokular |
| `lib/three/` | three.js 0.188 |
| `sunucu.js`, `BASLAT.bat` | Yerel sunucu |
| `eski/` | Sitenin önceki sayfası |
| `CNAME` | GitHub Pages alan adı ayarı |

## Kaynaklar

- Kurt modeli: [Grab3D](https://grab3d.com/models/animals/wolf/), CC0, yapay zeka destekli
- Kar, kaya ve köknar: [Poly Haven](https://polyhaven.com), CC0
- three.js: MIT (`lib/three/LICENSE`)
- Müzik: [YouTube, Türkçe Ezgiler](https://www.youtube.com/watch?v=YAuNBJ3XAgE), YouTube oynatıcısından çalar
- Dansın esin kaynağı: [YouTube Short](https://www.youtube.com/shorts/3Y6mghH9Uo8)
