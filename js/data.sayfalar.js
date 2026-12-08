/* İç sayfaların mock verisi. Ana sayfa verisinden (data.mock.js) ayrı durur; canlıda her bölüm kendi API ucundan gelir.
   Kişi, kurum, firma ve rakamlar kurgudur; gerçek kurum ya da firma hakkında bilgi içermez. */
(function () {
  "use strict";
  var G = function (n) { return "assets/foto/demo-" + ("0" + (((n - 1) % 16) + 1)).slice(-2) + ".jpg"; };
  function sira(n, f) { var a = []; for (var i = 1; i <= n; i += 1) { a.push(f(i)); } return a; }

  window.MM_SAYFALAR = {
    /* Sayfa başlıklarının arkasındaki görseller */
    kapak: { gundem: G(2), envanter: "assets/foto/hangar-altay.jpg", hangar: "assets/foto/hangar-kizilelma.jpg", firmalar: G(5), etkinlikler: G(1), medya: G(12), akademi: "assets/foto/hangar-anadolu.jpg", hafiza: G(7), veri: G(12), oduller: G(3), metin: "assets/foto/footer.jpg" },

    /* Haber ayrıntısı gövdesi: gerçek metin panelden gelir */
    haberGovde: [
      "Program yetkililerinin paylaştığı bilgilere göre çalışmalar planlanan takvime uygun ilerliyor. Bu aşamanın tamamlanmasıyla birlikte bir sonraki kilometre taşı için hazırlıklar başlayacak.",
      "Süreç boyunca alt sistemlerin entegrasyonu, yer testleri ve kabul adımları sırasıyla yürütülüyor. Test sonuçları, kullanıcı makamın belirlediği ölçütlere göre değerlendiriliyor.",
      "Programın sonraki aşamalarına ilişkin takvim, ilgili kurumların açıklamalarıyla birlikte bu sayfada güncellenecek."
    ],

    /* Haber kategorileri: ana sayfadaki altı kategoriye ek olarak tam liste. Her kategorinin ikonu vardır. */
    /* Kategori sayfasının üst alanında başlığın üstünde görünen açıklama; panelden yönetilir. */
    haberKategoriAciklama: { "Tümü": "Savunma sanayisinden günün haberleri", "Hava": "Savaş uçakları, helikopterler ve hava platformları", "Kara": "Tanklar, zırhlı araçlar ve kara sistemleri", "Deniz": "Savaş gemileri, denizaltılar ve deniz sistemleri", "Uzay ve Uydu": "Uydular, fırlatma sistemleri ve uzay programları", "Uzay": "Uydular, fırlatma sistemleri ve uzay programları", "İnsansız Sistemler": "İnsansız hava, kara ve deniz araçları", "Füze ve Mühimmat": "Füzeler, roketler ve akıllı mühimmat", "Hava Savunma": "Hava ve füze savunma sistemleri", "Elektronik ve Radar": "Radar, elektronik harp ve haberleşme sistemleri", "Siber ve Yazılım": "Siber güvenlik, komuta kontrol ve yazılım", "Siber": "Siber güvenlik, komuta kontrol ve yazılım", "Motor ve Güç": "Motorlar, güç grupları ve itki sistemleri", "Tedarik ve İhracat": "Sözleşmeler, teslimatlar ve ihracat", "İhracat": "Sözleşmeler, teslimatlar ve ihracat", "Kurumlar": "Kurum ve firma açıklamaları", "Ar-Ge ve Teknoloji": "Araştırma, geliştirme ve yeni teknolojiler", "Dünyadan": "Dünya savunma sanayisinden gelişmeler" },
    haberKategorileri: [["Hava", "ucak"], ["Kara", "kara"], ["Deniz", "deniz"], ["Uzay ve Uydu", "uzay"], ["İnsansız Sistemler", "insansiz"], ["Füze ve Mühimmat", "hedef"], ["Hava Savunma", "asker"], ["Elektronik ve Radar", "yayin"], ["Siber ve Yazılım", "dosya"], ["Motor ve Güç", "disli"], ["Tedarik ve İhracat", "grafik"], ["Kurumlar", "firmalar"], ["Ar-Ge ve Teknoloji", "akademi"], ["Dünyadan", "dunya"]],
    ekHaberler: (function () {
      var K = { "Füze ve Mühimmat": ["ÖRNEK-7 füzesinde atış testleri tamamlandı", "Yeni nesil mühimmat hattı üretime geçti", "Güdüm kitinde seri teslimat başladı"], "Hava Savunma": ["Alçak irtifa hava savunma sisteminde kabul testleri", "Katmanlı hava savunmada yeni radar entegrasyonu", "Mobil hava savunma aracı ilk kez görüntülendi"], "Elektronik ve Radar": ["Elektronik harp podunda uçuş testleri", "AESA radar modülünde yerli üretim artıyor", "Sınır gözetleme radarı için yeni sözleşme"], "Siber ve Yazılım": ["Komuta kontrol yazılımında yeni sürüm", "Siber tatbikatta kırmızı takım sonuçları", "Görev planlama yazılımı sahada"], "Motor ve Güç": ["Turboşaft motorda dayanım testi", "Zırhlı araç güç grubunda entegrasyon", "Gemi tahrik sisteminde yerli dişli kutusu"], "Tedarik ve İhracat": ["İhracat lisanslarında yeni dönem", "Offset uygulamalarında güncelleme", "Kasım ayı sözleşme özeti yayımlandı"], "Kurumlar": ["Tedarik makamından yıl sonu değerlendirmesi", "Test merkezinde yeni altyapı açıldı", "Üniversite ve sanayi iş birliğinde yeni protokol"], "Ar-Ge ve Teknoloji": ["Kompozit malzemede yeni üretim yöntemi", "Yapay zekâ destekli hedef tanıma çalışması", "Kuantum haberleşmede saha denemesi"] };
      var liste = [], n = 30;
      Object.keys(K).forEach(function (k) { K[k].forEach(function (b, i) { n += 1; liste.push({ id: "h" + n, kategori: k, baslik: b, ozet: "Programın bu aşaması ve sonraki adımlar iki satırda.", tarih: (5 - (i % 4)) + " Aralık", okuma: (2 + (n % 4)) + " dk", goruntulenme: 900 + ((n * 713) % 8600), gorsel: G(n), video: n % 5 === 0 ? "1:" + (10 + n % 40) : undefined, dinle: n % 4 === 0 ? (2 + n % 4) + " dk" : undefined }); }); });
      return liste;
    })(),

    /* Envanter sınıflandırması: ana kategori, ikon ve alt kategoriler */
    envanterAtlasi: [
      ["Hava", "ucak", ["Savaş uçakları", "Eğitim uçakları", "Helikopterler", "Nakliye uçakları", "Özel görev uçakları"]],
      ["Kara", "kara", ["Ana muharebe tankları", "Zırhlı muharebe araçları", "Taktik tekerlekli araçlar", "Topçu sistemleri", "İstihkâm araçları"]],
      ["Deniz", "deniz", ["Fırkateynler", "Korvetler", "Denizaltılar", "Amfibi gemiler", "Karakol gemileri"]],
      ["İnsansız", "insansiz", ["İnsansız hava araçları", "Silahlı insansız hava araçları", "İnsansız deniz araçları", "İnsansız kara araçları"]],
      ["Füze ve Mühimmat", "hedef", ["Havadan havaya füzeler", "Seyir füzeleri", "Tanksavar füzeleri", "Güdümlü mühimmat", "Roketler"]],
      ["Hava Savunma", "asker", ["Alçak irtifa sistemleri", "Orta irtifa sistemleri", "Yüksek irtifa sistemleri", "Yakın hava savunma"]],
      ["Elektronik Harp", "yayin", ["Karıştırma sistemleri", "Elektronik destek", "Öz savunma sistemleri"]],
      ["Radar ve Sensör", "goz", ["Hava radarları", "Deniz radarları", "Elektro-optik sistemler", "Sonarlar"]],
      ["Uzay", "uzay", ["Gözlem uyduları", "Haberleşme uyduları", "Fırlatma araçları"]],
      ["Motor ve Güç", "disli", ["Turbofan motorlar", "Turboşaft motorlar", "Dizel güç grupları", "Transmisyonlar"]],
      ["Silah Sistemleri", "hedef", ["Uzaktan komutalı silah sistemleri", "Top sistemleri", "Piyade silahları"]],
      ["Simülasyon ve Eğitim", "akademi", ["Uçuş simülatörleri", "Sürücü simülatörleri", "Taktik eğitim sistemleri"]]
    ],
    /* Atlası doldurmak için üretilen ürün kayıtları: her alt kategoriye en az bir kart */
    atlasUrunleri: (function () {
      var OZ = { "Hava": [["Uzunluk", "m", 9, 22], ["Azami hız", "km/sa", 280, 2100]], "Kara": [["Muharebe ağırlığı", "t", 8, 65], ["Azami hız", "km/sa", 55, 110]], "Deniz": [["Boy", "m", 45, 230], ["Deplasman", "t", 400, 27000]], "İnsansız": [["Kanat açıklığı", "m", 3, 24], ["Havada kalış", "saat", 6, 40]], "Füze ve Mühimmat": [["Menzil", "km", 4, 280], ["Ağırlık", "kg", 20, 1300]], "Hava Savunma": [["Etkili menzil", "km", 4, 150], ["Önleme irtifası", "km", 3, 30]], "Elektronik Harp": [["Frekans bandı", "GHz", 2, 18], ["Çıkış gücü", "kW", 1, 40]], "Radar ve Sensör": [["Tespit menzili", "km", 20, 450], ["Takip kapasitesi", "hedef", 50, 600]], "Uzay": [["Kütle", "kg", 80, 4500], ["Görev ömrü", "yıl", 5, 15]], "Motor ve Güç": [["Güç", "beygir", 400, 6000], ["Kuru ağırlık", "kg", 150, 2400]], "Silah Sistemleri": [["Kalibre", "mm", 7, 155], ["Atım hızı", "atım/dk", 6, 900]], "Simülasyon ve Eğitim": [["Serbestlik derecesi", "eksen", 3, 6], ["Görüş alanı", "derece", 120, 300]] };
      var DURUM = ["Envanterde", "Seri üretim", "Test", "Prototip", "Tasarım"], URETICI = ["Örnek Havacılık A.Ş.", "Örnek Kara Sistemleri A.Ş.", "Örnek Tersanesi", "Örnek Elektronik Ltd.", "Örnek Roket A.Ş.", "Örnek Aerospace", "Örnek Defence", "Örnek Naval", "Örnek Systems"], MENSE = ["Türkiye", "Türkiye", "Türkiye", "Türkiye", "Türkiye", "Örnek Ülke A", "Örnek Ülke B", "Örnek Ülke A", "Örnek Ülke C"];
      var liste = [], n = 10;
      return function (atlas) {
        atlas.forEach(function (k) { k[2].forEach(function (alt, i) { n += 1; var u = (n * 7) % URETICI.length, o = OZ[k[0]];
          liste.push({ id: "a" + n, ad: "ÖRNEK-" + (n + 10), tur: alt, alt: alt, sinif: k[0], uretici: URETICI[u], mense: MENSE[u], durum: DURUM[(n + i) % DURUM.length], gorsel: G(n), guncelleme: (1 + (n % 5)) + " Ara 2026",
            ozellikler: o.map(function (x, j) { var d = x[2] + ((n * (37 + j * 11)) % (x[3] - x[2] + 1)); return [x[0], d.toLocaleString("tr-TR"), x[1]]; }) }); }); });
        return liste;
      };
    })(),

    gundem: {
      roportajlar: sira(6, function (i) { return { ust: ["Mühendis", "Yönetici", "Test pilotu", "Akademisyen", "Girişimci", "Öğrenci takımı"][i - 1], baslik: ["Bir radar nasıl tasarlanır", "İhracatta ilk yüz gün", "Kokpitten notlar", "Malzeme biliminde sıradaki adım", "Garajdan tedarik zincirine", "Yarışmadan sektöre uzanan yol"][i - 1], metin: "Örnek Konuk ile söyleşi", gorsel: G(i + 3), sure: (6 + i) + " dk" }; }),
      basin: sira(6, function (i) { return { ust: (8 - i) + " Aralık 2026", baslik: ["Örnek Havacılık A.Ş. yeni tesis yatırımını duyurdu", "Örnek Tersanesi teslimat takvimini açıkladı", "Örnek Elektronik Ltd. kalite belgesini yeniledi", "Örnek Yazılım yeni sürümünü yayımladı", "Örnek Kompozit üretim hattını genişletti", "Örnek Test Merkezi akreditasyon kapsamını büyüttü"][i - 1], alt: "Firma açıklaması", sag: "Basın bülteni" }; }),
      ozetArsiv: sira(6, function (i) { var g = new Date(); g.setDate(g.getDate() - i); return { ust: g.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }), baslik: "Günün Özeti: Beş Gelişme", alt: "5 Dakikalık Okuma ve Sesli Özet", sag: "5 dk" }; })
    },

    /* Envanter: ana sayfadaki ürünlere sınıf ve menşe bilgisi eklenir; dünya envanteri için ek kayıtlar */
    urunEk: { "ÖRNEK-1": ["İnsansız", "Türkiye"], "ÖRNEK-2": ["Kara", "Türkiye"], "ÖRNEK-3": ["Deniz", "Türkiye"], "ÖRNEK-4": ["Hava", "Türkiye"], "ÖRNEK-5": ["Uzay", "Türkiye"], "ÖRNEK-6": ["Uzay", "Türkiye"] },
    dunyaUrunleri: [
      { ad: "ÖRNEK-D1", tur: "Çok rollü savaş uçağı", uretici: "Örnek Aerospace", durum: "Envanterde", sinif: "Hava", mense: "Örnek Ülke A", ozellikler: [["Uzunluk", "15,2", "m"], ["Azami hız", "1,8", "Mach"]], guncelleme: "1 Ara 2026" },
      { ad: "ÖRNEK-D2", tur: "Ana muharebe tankı", uretici: "Örnek Defence", durum: "Envanterde", sinif: "Kara", mense: "Örnek Ülke B", ozellikler: [["Muharebe ağırlığı", "62", "t"], ["Azami hız", "68", "km/sa"]], guncelleme: "27 Kas 2026" },
      { ad: "ÖRNEK-D3", tur: "Fırkateyn", uretici: "Örnek Naval", durum: "Seri üretim", sinif: "Deniz", mense: "Örnek Ülke A", ozellikler: [["Boy", "140", "m"], ["Deplasman", "6.000", "t"]], guncelleme: "22 Kas 2026" },
      { ad: "ÖRNEK-D4", tur: "Silahlı insansız hava aracı", uretici: "Örnek Systems", durum: "Test", sinif: "İnsansız", mense: "Örnek Ülke C", ozellikler: [["Kanat açıklığı", "20", "m"], ["Havada kalış", "30", "saat"]], guncelleme: "18 Kas 2026" }
    ],
    olcek: [["ÖRNEK-3 korvet", 99.5], ["ÖRNEK-D3 fırkateyn", 140], ["ÖRNEK-D1 savaş uçağı", 15.2], ["ÖRNEK-1 insansız hava aracı", 12], ["ÖRNEK-2 zırhlı araç", 7.4], ["ÖRNEK-D2 tank", 10.8]],

    /* Röportaj listesinde her söyleşinin öne çıkan cümlesi; yerleşim için doldurma metindir. */
    roportajAlinti: ["Bir radarı tasarlamak kadar, onu sahada doğru çalıştırmak da ayrı bir mühendislik işi.", "İhracatta ilk yüz gün, ürünün değil ekibin sınandığı dönemdir.", "Kokpitte geçen her test saati, tasarım masasına geri dönen bir not demek.", "Malzeme bilimi, sahadaki sistemin ne kadar dayanacağını belirleyen sessiz kahraman.", "Küçük bir atölyede başlayan işin tedarik zincirine girmesi sabır ve belge ister.", "Yarışmada kazandığın deneyim, sektöre girdiğinde en çok işine yarayan şey oluyor."],
    /* Analiz ve Dosyalar: her dosyanın adım adım anlatımı. Genel bilgi düzeyinde, kurum ya da kişi iddiası içermez. */
    dosyaAdimlar: [
      [["Gereksinim ve tasarım", "Deniz kuvvetlerinin ihtiyaçları belirlenir, gemi boyutu, silah ve sensör yerleşimi tasarlanır."], ["Sac kesimi ve blok üretimi", "Gövde, bloklar hâlinde ayrı ayrı üretilir; her blok içindeki boru ve kablo yolları önceden döşenir."], ["Blokların birleştirilmesi", "Bloklar kızakta birleştirilir, gövde tamamlanınca gemi denize indirilir."], ["Sistemlerin yerleştirilmesi", "Makine, elektrik, sensör ve silah sistemleri gemiye monte edilir ve birbirine bağlanır."], ["Liman ve deniz kabul testleri", "Sistemler önce limanda, ardından açık denizde test edilir; testleri geçen gemi teslim alınır."]],
      [["Müşteri talebi", "Yurt dışındaki kullanıcı ürünle ilgilenir; teknik ve ticari ön görüşmeler başlar."], ["Lisans başvurusu", "Firma, ürünün ihracatı için yetkili kurumlara başvurur ve son kullanıcı bilgilerini sunar."], ["Değerlendirme", "Başvuru; dış politika, güvenlik ve teknoloji koruma açısından incelenir."], ["Sözleşme", "İzin çıkarsa sözleşme imzalanır; son kullanıcı belgesi ürünün kimde kalacağını güvenceye alır."], ["Teslimat ve izleme", "Ürün teslim edilir; eğitim, yedek parça ve bakım desteği yıllarca sürer."]],
      [["Darbe gönderimi", "Radar, anten üzerinden çok kısa süreli elektromanyetik darbeler yollar."], ["Yansıma", "Darbe bir hedefe çarptığında enerjinin küçük bir kısmı radara geri döner."], ["Alma ve işleme", "Alıcı bu zayıf yankıyı yakalar; sinyal işleme gürültüyü ayıklar."], ["Mesafe ve hız", "Yankının dönüş süresinden mesafe, frekans kaymasından hız hesaplanır."], ["Ekrandaki iz", "Hesaplanan konum ekrana nokta olarak düşer; ardışık noktalar hedefin izini oluşturur."]],
      [["Neden sınıflandırılır", "Sınıflar; görev süresi, irtifa ve menzile göre doğru aracın seçilmesini kolaylaştırır."], ["Taktik sınıf", "Kısa menzilli, alçak irtifada uçan, sahadaki birliğe yakın destek veren araçlardır."], ["Operatif sınıf", "Orta irtifada uzun süre havada kalan, keşif ve gözetleme yapan araçlardır."], ["Stratejik sınıf", "Yüksek irtifada çok uzun süre uçabilen, geniş alanı izleyen araçlardır."], ["Seçim ölçütleri", "Görevin süresi, faydalı yük ihtiyacı ve kullanılacak kara altyapısı sınıf seçimini belirler."]],
      [["Tanım", "Offset, yurt dışından yapılan savunma alımında satıcı firmanın alıcı ülkeye geri yatırım yapma yükümlülüğüdür."], ["Doğrudan offset", "Satın alınan sistemin parçalarının alıcı ülkedeki firmalarda üretilmesidir."], ["Dolaylı offset", "Satılan sistemle ilgisi olmayan alanlarda yatırım, eğitim ya da alım yapılmasıdır."], ["Takip", "Yükümlülükler kalemlere ayrılır; her kalem belge ile doğrulanarak kapatılır."], ["Sanayiye etkisi", "İyi kurgulanan offset, yerli firmaların tedarik zincirine girmesini sağlar."]],
      [["Gereksinim doğrulama", "Sistemin karşılaması gereken her özellik ölçülebilir bir gereksinime dönüştürülür."], ["Laboratuvar testleri", "Alt sistemler tek tek, kontrollü ortamda test edilir."], ["Çevresel testler", "Sıcaklık, titreşim, nem ve elektromanyetik uyumluluk koşullarında dayanım ölçülür."], ["Saha testleri", "Sistem gerçek kullanım koşullarında, kullanıcı ile birlikte denenir."], ["Kabul ve envanter", "Tüm testleri geçen sistem kalifiye edilir ve envantere girer."]]
    ],
    /* Basın bülteni gövdesi: kurum açıklamasının yerleşimi için doldurma metin. */
    bultenGovde: ["{kurum}, bugün yaptığı açıklamada {konu} olduğunu duyurdu.", "Açıklamaya göre çalışma, kurumun önümüzdeki dönem planlarının bir parçası. Ayrıntılı takvim ve teknik bilgiler kurumun kendi kanallarından paylaşılacak.", "Kurum, gelişmenin tedarikçileri ve çalışanları için yeni olanaklar yaratmasını beklediğini belirtti."],
    /* Röportaj gövdesi: giriş paragrafları ve soru cevap çiftleri. Yerleşim için doldurma metindir; gerçek kişi ya da kurum sözü içermez. */
    roportajGovde: {
      giris: ["Örnek Konuk ile çalışma alanını, bir programın günlük işleyişini ve sektöre yeni girenlere önerilerini konuştuk.", "Söyleşi, soruların sırasıyla yayımlanmıştır; yanıtlar konuğun kendi anlatımıdır."],
      sc: [
        ["Çalıştığınız alanda bir gün nasıl geçiyor?", "Güne ekip toplantısıyla başlıyoruz; önceki günün test sonuçlarına bakıp o günün önceliklerini belirliyoruz. Zamanın büyük kısmı tasarım incelemeleri ve test hazırlıklarıyla geçiyor."],
        ["Bir programda en çok zaman alan aşama hangisi?", "Dışarıdan bakınca üretim gibi görünür ama asıl zaman doğrulama ve testlerde geçer. Bir alt sistemin tek başına çalışması yetmez; diğerleriyle birlikte, farklı koşullarda aynı sonucu vermesi gerekir."],
        ["Yerli tedarikçilerle çalışmak süreci nasıl etkiliyor?", "İletişim hızlanıyor, değişiklikler daha kısa sürede uygulanıyor. Buna karşılık tedarikçinin de belgelendirme ve kalite süreçlerini aynı düzeyde yürütmesi gerekiyor; bunun için birlikte çalışıyoruz."],
        ["Sektöre girmek isteyen gençlere ne önerirsiniz?", "Bölüm seçimi kadar proje deneyimi de önemli. Öğrenci takımlarında çalışmak, staj yapmak ve bir işi baştan sona bitirmiş olmak görüşmelerde fark yaratıyor."],
        ["Önümüzdeki dönemde sizi en çok ne heyecanlandırıyor?", "Uzun süredir üzerinde çalıştığımız sistemlerin sahaya çıkmasını görmek. Kâğıt üzerindeki bir tasarımın kullanıcıdan geri bildirim almaya başlaması bu işin en öğretici kısmı."]
      ]
    },
    /* Yorum alanı yerleşimi için doldurma kayıtları; canlıda yorumlar üyelik ve yorum servisinden gelir. */
    haberYorumlari: [
      { ad: "Örnek Okur 1", zaman: "2 saat önce", metin: "Takvimin açıklanması iyi oldu; teslimat aşamasında da aynı açıklıkla bilgi verilmesini bekliyoruz.", begeni: 4 },
      { ad: "Milli Müdafaa", editor: true, zaman: "1 saat önce", metin: "Teslimat takvimi açıklandığında haberi güncelleyeceğiz.", begeni: 2 },
      { ad: "Örnek Okur 2", zaman: "40 dakika önce", metin: "Test sonuçlarının hangi ölçütlere göre değerlendirildiği de ayrı bir dosyada anlatılabilir.", begeni: 1 }
    ],
    ekFirmalar: ["Aviyonik", "Balistik", "Cam Optik", "Çelik Döküm", "Dalgıç Sistemleri", "Füze Teknolojileri", "Gemi Makine", "Hidrolik", "Isıl Sistemler", "İnsansız Sistemler", "Jeneratör", "Kablo Sistemleri", "Lazer", "Mikro Elektronik", "Navigasyon", "Optik", "Paraşüt", "Radar Sistemleri", "Sensör", "Şasi Sanayi", "Tersanecilik", "Uydu Sistemleri", "Yazılım Evi", "Zırh Teknolojileri"],
    firmalar: {
      sehirler: ["Ankara", "İstanbul", "Eskişehir", "İzmir", "Kocaeli", "Bursa", "Konya", "Gaziantep"],
      alanlar: ["Havacılık", "Elektronik", "Kompozit", "Kümelenme", "Gemi inşa", "Kara sistemleri", "Yazılım", "Test ve belgelendirme"],
      kumeler: sira(6, function (i) { return { ikon: "firmalar", ust: ["Ankara", "İstanbul", "Eskişehir", "İzmir", "Bursa", "Konya"][i - 1], baslik: "Örnek Savunma Kümesi " + i, metin: (18 + i * 7) + " üye firma; ortak test altyapısı ve eğitim programları." }; }),
      /* Resmi kurumlar: adlar ve adresler kurumların kendi siteleridir. Logolar kurumlardan ya da panelden eklenecek; o zamana kadar kısaltma gösterilir. */
      kurumlar: [
        { ad: "Savunma Sanayii Başkanlığı", kisa: "SSB", tur: "Tedarik makamı", gorev: "Savunma sanayisi projelerini ve tedarik süreçlerini yürütür.", url: "https://www.ssb.gov.tr" },
        { ad: "Millî Savunma Bakanlığı", kisa: "MSB", tur: "Bakanlık", gorev: "Türk Silahlı Kuvvetlerinin bağlı olduğu bakanlık.", url: "https://www.msb.gov.tr" },
        { ad: "TÜBİTAK Savunma Sanayii Araştırma ve Geliştirme Enstitüsü", kisa: "SAGE", tur: "Araştırma kurumu", gorev: "Savunma alanında araştırma ve geliştirme yapan enstitü.", url: "https://sage.tubitak.gov.tr" },
        { ad: "Makina ve Kimya Endüstrisi", kisa: "MKE", tur: "Kamu kuruluşu", gorev: "Silah, mühimmat ve makine üretimi yapan kamu kuruluşu.", url: "https://www.mke.gov.tr" },
        { ad: "ASFAT", kisa: "ASFAT", tur: "Kamu kuruluşu", gorev: "Askerî fabrika ve tersanelerin işletmesinden sorumlu kuruluş.", url: "https://www.asfat.com.tr" },
        { ad: "Türk Standardları Enstitüsü", kisa: "TSE", tur: "Belgelendirme kuruluşu", gorev: "Standart hazırlama ve belgelendirme yapan kurum.", url: "https://www.tse.org.tr" },
        { ad: "Türk Akreditasyon Kurumu", kisa: "TÜRKAK", tur: "Akreditasyon kurumu", gorev: "Laboratuvar ve belgelendirme kuruluşlarını akredite eden kurum.", url: "https://www.turkak.org.tr" },
        { ad: "TÜBİTAK", kisa: "TÜBİTAK", tur: "Araştırma kurumu", gorev: "Bilim ve teknoloji politikalarını ve araştırma desteklerini yürüten kurum.", url: "https://www.tubitak.gov.tr" }
      ],
      turlar: sira(6, function (i) { return { ust: "Fabrika turu", baslik: ["Kompozit kanat nasıl üretilir", "Bir tersanede bir gün", "Temiz odada uydu montajı", "Zırh çeliğinin yolculuğu", "Test pistinde ilk sürüş", "Elektronik kart hattı"][i - 1], metin: "Örnek tesisinden görüntülü tur", gorsel: G(i + 8), sure: (4 + i) + ":00" }; }),
      rozet: [["Başvuru", "Firma yetkilisi açık formu doldurur; vergi numarası ve yetki belgesi eklenir."], ["Doğrulama", "Editör ekibi bilgileri resmî kayıtlarla ve firma ile karşılıklı doğrular."], ["Rozet", "Profilde doğrulanmış firma rozeti görünür; bilgiler yılda bir kez yeniden onaylanır."]]
    },

    etkinlik: {
      gecmis: sira(6, function (i) { return { ust: ["Kasım 2026", "Ekim 2026", "Eylül 2026", "Haziran 2026", "Mayıs 2026", "Mart 2026"][i - 1], baslik: ["Örnek Savunma Fuarı", "Örnek Teknoloji Zirvesi", "Örnek İnsansız Sistemler Yarışması", "Örnek Havacılık Günleri", "Örnek Kariyer Buluşması", "Örnek Teslimat Töreni"][i - 1], alt: ["İstanbul / Türkiye", "Ankara / Türkiye", "Eskişehir / Türkiye", "Antalya / Türkiye", "İzmir / Türkiye", "Ankara / Türkiye"][i - 1], sag: "Arşiv" }; }),
      program: [["09.30", "Açılış ve protokol konuşmaları"], ["11.00", "Stant ziyaretleri ve ürün tanıtımları"], ["14.00", "Panel: tedarik zincirinde yerlileşme"], ["16.00", "İmza törenleri"], ["17.30", "Günün kapanışı"]]
    },

    medya: {
      dergi: sira(6, function (i) { return { ust: ["Aralık 2026", "Kasım 2026", "Ekim 2026", "Eylül 2026", "Ağustos 2026", "Temmuz 2026"][i - 1], baslik: "Müdafaa Dergi, sayı " + (25 - i), metin: ["Kapak: insansız sistemlerde yeni dönem", "Kapak: tersanelerde yoğun takvim", "Kapak: uzayda yerli imza", "Kapak: fuar sezonu", "Kapak: genç mühendisler", "Kapak: ihracatta yarı yıl"][i - 1], gorsel: G(i * 2) }; })
    },

    akademi: {
      meslekler: [["ucak", "Havacılık ve uzay mühendisi", "Aerodinamik, yapı ve uçuş mekaniği üzerinde çalışır."], ["yayin", "Elektronik ve haberleşme mühendisi", "Radar, haberleşme ve elektronik harp sistemlerini tasarlar."], ["dosya", "Yazılım mühendisi", "Görev bilgisayarı, simülasyon ve komuta kontrol yazılımı geliştirir."], ["kara", "Makine mühendisi", "Güç grubu, süspansiyon ve mekanik alt sistemleri tasarlar."], ["deniz", "Gemi inşa mühendisi", "Tekne formu, yapı ve donatım süreçlerini yürütür."], ["grafik", "Malzeme mühendisi", "Zırh, kompozit ve yüksek sıcaklık alaşımları geliştirir."], ["insansiz", "Test mühendisi", "Yer ve uçuş testlerini planlar, sonuçları raporlar."], ["firmalar", "Tedarik ve program uzmanı", "Sözleşme, takvim ve alt yüklenici yönetimini yürütür."]],
      programlar: [["Örnek Yetenek Programı", "Uzun dönem staj", "3. ve 4. sınıf", "15 Ocak 2027"], ["Örnek Lisansüstü Bursu", "Burs", "Yüksek lisans ve doktora", "1 Şubat 2027"], ["Örnek Yaz Stajı", "Staj", "2. sınıf ve üzeri", "1 Mart 2027"], ["Örnek Araştırmacı Programı", "Tam zamanlı", "Yeni mezun", "20 Mart 2027"], ["Örnek Lise Kampı", "Kamp", "Lise öğrencileri", "10 Nisan 2027"], ["Örnek Takım Desteği", "Destek", "Öğrenci takımları", "Sürekli açık"]],
      takimlar: sira(6, function (i) { return { ust: ["Roket", "İnsansız hava aracı", "Su altı aracı", "Model uydu", "İnsansız kara aracı", "Yapay zekâ"][i - 1], baslik: "Örnek Takım " + i, metin: "Örnek Üniversitesi; " + (12 + i * 3) + " üye, sponsor arıyor.", gorsel: G(i + 5) }; }),
      sozluk: [["AESA", "Aktif elektronik taramalı dizi; ışınını elektronik olarak yönlendiren radar anten yapısı."], ["Aviyonik", "Hava aracındaki elektronik sistemlerin tümü."], ["Deplasman", "Bir geminin yüzerken yerinden ettiği suyun ağırlığı; geminin büyüklük ölçüsü."], ["Elektronik harp", "Elektromanyetik tayfı kullanarak karşı tarafın sistemlerini etkileme ve kendi sistemlerini koruma faaliyetleri."], ["Faydalı yük", "Bir platformun görevini yerine getirmek için taşıdığı kamera, sensör ya da mühimmat."], ["İHA", "İnsansız hava aracı."], ["Kalifikasyon", "Bir sistemin tasarım gereksinimlerini karşıladığının testlerle gösterilmesi."], ["Mach", "Hızın ses hızına oranı."], ["Offset", "Savunma alımlarında tedarikçinin alıcı ülke sanayisine sağladığı katılım ve geri dönüş yükümlülüğü."], ["Seri üretim", "Tasarımı dondurulmuş bir ürünün tekrarlı ve planlı biçimde üretilmesi."], ["SİHA", "Silahlı insansız hava aracı."], ["Yerlilik oranı", "Bir üründe yerli katkının toplam değere oranı."]]
    },

    hafiza: {
      zaman: [["1920'ler", "İlk havacılık girişimleri", "Uçak ve motor üretimi için ilk fabrikaların kurulduğu, kadroların yurt dışında eğitildiği dönem."], ["1930'lar ve 1940'lar", "Özgün tasarım denemeleri", "Yerli tasarım uçakların ve özel girişimlerin öne çıktığı yıllar."], ["1950'ler ve 1960'lar", "Dış kaynaklı tedarik dönemi", "İhtiyaçların ağırlıklı olarak yurt dışından karşılandığı, yerli üretimin yavaşladığı dönem."], ["1970'ler", "Vakıf şirketlerinin kuruluşu", "Kendi imkânlarıyla üretme kararının kurumsal yapılara dönüştüğü yıllar."], ["1980'ler ve 1990'lar", "Kurumsallaşma ve ortak üretim", "Tedarik makamının kurulduğu, lisans altında üretimle altyapının geliştiği dönem."], ["2000'ler", "Özgün tasarım programları", "Ana platformlarda tasarım sorumluluğunun yerli sanayiye geçtiği yıllar."], ["2010'lar ve sonrası", "İhracat ve insansız sistemler", "Yerli ürünlerin dünya pazarına açıldığı dönem."]],
      kisiler: sira(6, function (i) { return { ust: ["Kurucu", "Tasarımcı", "Mühendis", "Pilot", "Girişimci", "Yönetici"][i - 1], baslik: "Örnek Öncü " + i, metin: "Hayatı, çalışmaları ve bıraktığı miras.", gorsel: G(i + 6) }; }),
      projeler: sira(6, function (i) { return { ust: ["Uçak", "Motor", "Gemi", "Araç", "Roket", "Elektronik"][i - 1], baslik: "Örnek İlk Proje " + i, metin: "Tasarımdan ilk teste uzanan hikâye, belgeler ve fotoğraflarla.", gorsel: G(i + 10) }; }),
      muzeler: sira(5, function (i) { return { ust: ["Ankara", "İstanbul", "Eskişehir", "İzmir", "Çanakkale"][i - 1], baslik: "Örnek " + ["Havacılık", "Deniz", "Uçak", "Kara Araçları", "Tarih"][i - 1] + " Müzesi", alt: "Ziyaret saatleri, ulaşım ve öne çıkan parçalar", sag: "Müze" }; })
    },

    veri: {
      siralama: sira(8, function (i) { return [String(i), ["Örnek Havacılık A.Ş.", "Örnek Elektronik A.Ş.", "Örnek Tersanesi", "Örnek Kara Sistemleri A.Ş.", "Örnek Roket A.Ş.", "Örnek Yazılım", "Örnek Kompozit", "Örnek Test Merkezi"][i - 1], ["Havacılık", "Elektronik", "Gemi inşa", "Kara sistemleri", "Roket ve füze", "Yazılım", "Malzeme", "Test"][i - 1], (980 - i * 97).toLocaleString("tr-TR"), (i % 3 === 0 ? "−" : "+") + "%" + (12 - i) ]; }),
      sozlesme: sira(8, function (i) { return [(22 - i * 2) + " Kas 2026", "ÖRNEK-" + ((i % 6) + 1), ["Orta Doğu", "Avrupa", "Afrika", "Asya", "Amerika"][i % 5], ["Anlaşma", "Teslimat", "Kullanımda"][i % 3], "Firma açıklaması"]; }),
      cizelge: [["ÖRNEK-1 insansız hava aracı", 5, 90, "Seri üretim"], ["ÖRNEK-2 zırhlı araç", 20, 62, "Test"], ["ÖRNEK-3 korvet", 10, 100, "Envanterde"], ["ÖRNEK-4 eğitim uçağı", 35, 55, "Prototip"], ["ÖRNEK-5 gözlem uydusu", 45, 40, "Tasarım"], ["ÖRNEK-6 haberleşme uydusu", 55, 30, "Tasarım"]],
      ulkeler: sira(8, function (i) { return { ikon: "dunya", ust: ["Orta Doğu", "Avrupa", "Afrika", "Asya", "Asya", "Amerika", "Avrupa", "Afrika"][i - 1], baslik: "Örnek Ülke " + "ABCDEFGH".charAt(i - 1), metin: (2 + i) + " ürün, " + (1 + (i % 4)) + " açık sözleşme kaydı." }; }),
      harcama: sira(8, function (i) { return ["Örnek Ülke " + "ABCDEFGH".charAt(i - 1), (860 - i * 92).toLocaleString("tr-TR"), "%" + (3.6 - i * 0.3).toFixed(1).replace(".", ","), (i % 2 ? "+" : "−") + "%" + (i + 1)]; }),
      kit: [["İhracat serisi", "Aylık savunma ve havacılık ihracatı, son 10 yıl", "CSV"], ["Sözleşme kayıtları", "Açıklanan sözleşmeler, ülke ve ürün kırılımıyla", "CSV"], ["Envanter kartları", "Ürün künyeleri ve kaynakları", "JSON"], ["Etkinlik takvimi", "Yaklaşan ve geçmiş etkinlikler", "ICS"]]
    },

    oduller: {
      juri: sira(6, function (i) { return { ust: ["Akademisyen", "Emekli mühendis", "Gazeteci", "Sektör temsilcisi", "Öğrenci temsilcisi", "Editör"][i - 1], baslik: "Örnek Jüri Üyesi " + i, metin: "Değerlendirme ölçütlerine göre bağımsız oy kullanır.", gorsel: G(i + 2) }; }),
      liste: [["Yılın KOBİ'si", "Örnek Kompozit", "Üretim hattını iki katına çıkardı"], ["Yılın Genç Mühendisi", "Örnek Aday", "Test otomasyonu çalışması"], ["Yılın Öğrenci Takımı", "Örnek Takım 3", "Su altı aracı yarışması birinciliği"], ["Yılın İhracat Başarısı", "Örnek Havacılık A.Ş.", "Üç yeni pazara giriş"], ["Yılın Yeni Ürünü", "ÖRNEK-4", "Eğitim uçağı prototipi"]],
      gecmis: sira(4, function (i) { return { ust: String(2026 - i), baslik: (2026 - i) + " Yılın Listesi", alt: "Beş kategoride kazananlar ve jüri değerlendirmesi", sag: "Arşiv" }; })
    },

    /* Kurumsal ve yasal sayfalar. Yasal metinler yayın öncesinde hukuk danışmanının onayladığı sürümle değiştirilir. */
    metin: {
      "hakkimizda": { ad: "Hakkımızda", ikon: "asker", bloklar: [["p", "Milli Müdafaa, savunma sektörünü tek yerden izlemek isteyen herkes için kurulmuş bağımsız bir yayın ve başvuru merkezidir. Haberleri, ürün envanterini, firmaları, verileri ve etkinlikleri birbirine bağlı biçimde sunar."], ["h", "Ne yapıyoruz"], ["l", ["Sektördeki gelişmeleri kaynağıyla birlikte haberleştiriyoruz.", "Türk ve dünya savunma ürünlerini karşılaştırılabilir kartlarla derliyoruz.", "Firmaların kendi onayladığı bir rehber tutuyoruz.", "Gençlere sektörün mesleklerini, programlarını ve takımlarını tanıtıyoruz."]], ["h", "Nasıl çalışıyoruz"], ["p", "Her veri alanında kaynak ve güncelleme tarihi yer alır. Doğrulayamadığımız bilgiyi yayımlamayız; hata bildirimlerini açık biçimde düzeltiriz."]] },
      "kunye": { ad: "Künye", ikon: "dosya", tablo: [["Yayın adı", "Milli Müdafaa"], ["Yayın türü", "İnternet yayını"], ["Yayın dili", "Türkçe"], ["İmtiyaz sahibi", "Panelden girilecek"], ["Sorumlu yazı işleri müdürü", "Panelden girilecek"], ["Yönetim yeri", "Panelden girilecek"], ["İletişim", "İletişim sayfasındaki form"], ["Yer sağlayıcı", "Panelden girilecek"]] },
      "yayin-ilkeleri": { ad: "Yayın İlkeleri", ikon: "gundem", bloklar: [["h", "Doğruluk"], ["p", "Yayımlanan her bilgi en az bir açık kaynağa dayanır. Kaynak, haberin ve veri kartının üzerinde gösterilir."], ["h", "Bağımsızlık"], ["p", "Milli Müdafaa resmî kurum yayını değildir. Reklam ve sponsorluk içerikleri açıkça işaretlenir; yayın kararlarını etkilemez."], ["h", "Düzeltme"], ["p", "Hatalı bilgi fark edildiğinde düzeltilir ve düzeltme notu sayfaya eklenir."], ["h", "Güvenlik"], ["p", "Gizlilik dereceli bilgi, belge ya da görüntü yayımlanmaz."]] },
      "duzeltme-bildir": { ad: "Düzeltme Bildir", ikon: "bilgi", bloklar: [["p", "Bir haberde, ürün kartında ya da veri kaydında hata gördüysen bize bildir. İnceleyip sonucu sana e-postayla iletiriz."]], form: "duzeltme" },
      "iletisim": { ad: "İletişim", ikon: "zarf", bloklar: [["p", "Haber önerisi, iş birliği ve genel sorular için formu kullanabilirsin."]], form: "iletisim" },
      "reklam-ve-sponsorluk": { ad: "Reklam ve Sponsorluk", ikon: "grafik", bloklar: [["p", "Milli Müdafaa'da reklam alanları, bölüm sponsorlukları ve etkinlik iş birlikleri için seçenekler sunuyoruz. Tüm ticari içerikler açıkça işaretlenir."], ["h", "Seçenekler"], ["l", ["Ana sayfa ve bölüm sayfalarında görsel alanlar", "Bülten ve podcast sponsorluğu", "Fuar Modu içinde stant ve program duyuruları", "Firma Rehberi'nde öne çıkan profil"]]], form: "reklam" },
      "kullanim-kosullari": { ad: "Kullanım Koşulları", ikon: "dosya", yasal: true, bloklar: [["h", "Kapsam"], ["p", "Bu koşullar millimudafaa.com adresindeki içeriklerin ve hizmetlerin kullanımını düzenler."], ["h", "İçeriklerin kullanımı"], ["p", "Sitedeki yazı, görsel ve veriler kaynak gösterilmeden ve izin alınmadan kopyalanamaz, yeniden yayımlanamaz."], ["h", "Sorumluluk"], ["p", "İçerikler bilgilendirme amaçlıdır. Piyasa verileri yatırım tavsiyesi değildir."], ["h", "Değişiklikler"], ["p", "Koşullar güncellendiğinde bu sayfada yayımlanır."]] },
      "gizlilik-ve-kvkk": { ad: "Gizlilik ve KVKK", ikon: "asker", yasal: true, bloklar: [["h", "Hangi verileri işliyoruz"], ["p", "Formlarda kendi isteğinle paylaştığın ad, e-posta ve mesaj bilgileri ile bülten aboneliği için e-posta adresin işlenir."], ["h", "Hangi amaçla"], ["p", "Başvurunu yanıtlamak, bülten göndermek ve hizmeti geliştirmek için."], ["h", "Haklarını nasıl kullanırsın"], ["p", "Verilerine erişme, düzeltme ve silme taleplerini İletişim sayfasındaki formla iletebilirsin."]] },
      "aydinlatma-metni": { ad: "Aydınlatma Metni", ikon: "bilgi", yasal: true, bloklar: [["h", "Veri sorumlusu"], ["p", "Veri sorumlusunun unvanı ve iletişim bilgileri künyede yer alır."], ["h", "İşleme amaçları ve hukuki sebep"], ["p", "Kişisel veriler, açık rızana ya da sözleşmenin kurulmasına dayanarak, başvuru ve bülten süreçlerini yürütmek amacıyla işlenir."], ["h", "Aktarım"], ["p", "Veriler, hizmet aldığımız altyapı sağlayıcıları dışında üçüncü kişilerle paylaşılmaz."], ["h", "Saklama süresi"], ["p", "Veriler, amaç için gereken süre boyunca saklanır ve süre sonunda silinir."]] },
      "cerez-politikasi": { ad: "Çerez Politikası", ikon: "bilgi", yasal: true, bloklar: [["h", "Çerez nedir"], ["p", "Çerezler, sitenin çalışması ve tercihlerinin hatırlanması için tarayıcına kaydedilen küçük dosyalardır."], ["h", "Hangi çerezleri kullanıyoruz"], ["l", ["Zorunlu çerezler: sitenin çalışması için gerekir.", "Tercih çerezleri: dil ve görünüm seçimlerini hatırlar.", "Ölçüm çerezleri: yalnızca onay verirsen kullanılır."]], ["h", "Tercihini nasıl değiştirirsin"], ["p", "Tarayıcı ayarlarından çerezleri silebilir ya da engelleyebilirsin."]] }
    },

    /* Açık formlar: üyelik gerekmez. Alan sınırları backend doğrulamasıyla aynı olmalıdır. */
    formlar: {
      firma: { giris: "Firmayı öneriyor ya da kendi firmanı ekliyorsan bilgileri doldur. Editör ekibi doğruladıktan sonra profil yayımlanır.", alanlar: [["basvuran", "Başvuru türü", "select", ["Bir firmayı öneriyorum", "Bu firmanın yetkilisiyim"], true], ["firma", "Firma adı", "text", 120, true], ["tur", "Firma türü", "select", ["Ana yüklenici", "KOBİ", "Girişim", "Küme", "Kurum"], true], ["sehir", "Şehir", "text", 60, true], ["web", "Web sitesi", "url", 200, false], ["yetkili", "Yetkili adı soyadı", "text", 80, true], ["eposta", "E-posta", "email", 120, true], ["not", "Faaliyet alanı ve ürünler", "textarea", 600, true]], dugme: "Gönder", basari: "Başvurun alındı. Doğrulama için sana e-postayla ulaşacağız." },
      etkinlik: { giris: "Etkinliğin bilgilerini doldur; editör onayından sonra takvimde yayımlanır.", alanlar: [["ad", "Etkinlik adı", "text", 140, true], ["tur", "Tür", "select", ["Fuar", "Zirve", "Yarışma", "Kariyer", "Tören"], true], ["tarih", "Başlangıç tarihi", "date", 10, true], ["sehir", "Şehir / Ülke", "text", 80, true], ["web", "Etkinlik sayfası", "url", 200, false], ["eposta", "E-posta", "email", 120, true], ["not", "Kısa açıklama", "textarea", 500, false]], dugme: "Etkinliği öner", basari: "Bildirimin alındı. İncelendikten sonra takvime eklenecek." },
      temsilci: { giris: "Kampüsünde Milli Müdafaa temsilcisi olmak için başvur.", alanlar: [["ad", "Adın soyadın", "text", 80, true], ["okul", "Üniversite", "text", 120, true], ["bolum", "Bölüm ve sınıf", "text", 80, true], ["eposta", "E-posta", "email", 120, true], ["not", "Neden temsilci olmak istiyorsun", "textarea", 500, true]], dugme: "Başvur", basari: "Başvurun alındı. Değerlendirme sonucunu e-postayla bildireceğiz." },
      odul: { giris: "Yılın Listesi için aday göster. Kendi firman, takımın ya da tanıdığın bir aday olabilir.", alanlar: [["kategori", "Kategori", "select", ["Yılın KOBİ'si", "Yılın Genç Mühendisi", "Yılın Öğrenci Takımı", "Yılın İhracat Başarısı", "Yılın Yeni Ürünü"], true], ["aday", "Aday adı", "text", 120, true], ["gerekce", "Gerekçe", "textarea", 800, true], ["ad", "Adın soyadın", "text", 80, true], ["eposta", "E-posta", "email", 120, true]], dugme: "Adayı gönder", basari: "Aday önerin alındı. Jüri değerlendirmesine sunulacak." },
      duzeltme: { alanlar: [["adres", "Hatanın olduğu sayfa adresi", "url", 200, true], ["hata", "Hatalı bilgi ve doğrusu", "textarea", 800, true], ["kaynak", "Doğru bilginin kaynağı", "text", 200, false], ["eposta", "E-posta", "email", 120, true]], dugme: "Bildirimi gönder", basari: "Bildirimin alındı. İnceleyip sonucu e-postayla ileteceğiz." },
      iletisim: { alanlar: [["ad", "Adın soyadın", "text", 80, true], ["eposta", "E-posta", "email", 120, true], ["konu", "Konu", "select", ["Haber önerisi", "İş birliği", "Basın", "Diğer"], true], ["mesaj", "Mesajın", "textarea", 1000, true]], dugme: "Mesajı gönder", basari: "Mesajın alındı. En kısa sürede dönüş yapacağız." },
      reklam: { alanlar: [["firma", "Firma adı", "text", 120, true], ["yetkili", "Yetkili adı soyadı", "text", 80, true], ["eposta", "E-posta", "email", 120, true], ["ilgi", "İlgilendiğin seçenek", "select", ["Görsel alanlar", "Bülten ve podcast sponsorluğu", "Fuar Modu", "Öne çıkan firma profili"], true], ["mesaj", "Kısa not", "textarea", 600, false]], dugme: "Bilgi iste", basari: "Talebin alındı. Medya kiti e-postayla gönderilecek." }
    }
  };
})();

/* Envanter, Harita ve Veri sayfalarının ek kayıtları.
   envanterTR: gerçek yerli ürünlerde yalnızca ad, tür, sınıf ve üretici yazılıdır. Teknik değer, adet ve tarihçe
   resmî kaynak bağlanınca panelden girilir; o alanlar arayüzde "kaynak bekleniyor" olarak görünür.
   Örnek ürünlerin tarihçe, adet ve kullanıcı bilgileri kurgudur. Harita ve veri sayıları örnektir; panelden kaynağıyla girilir. */
(function (S) {
  "use strict";
  S.envanterTR = [
    ["Altay", "Ana muharebe tankı", "Kara", "Ana muharebe tankları", "BMC", "assets/foto/hangar-altay.jpg"],
    ["Kızılelma", "İnsansız savaş uçağı", "İnsansız", "Silahlı insansız hava araçları", "Baykar", "assets/foto/hangar-kizilelma.jpg"],
    ["TCG Anadolu", "Çok maksatlı amfibi hücum gemisi", "Deniz", "Amfibi gemiler", "Sedef Gemi İnşaatı", "assets/foto/hangar-anadolu.jpg"],
    ["Bayraktar TB2", "Taktik insansız hava aracı", "İnsansız", "Silahlı insansız hava araçları", "Baykar"],
    ["Bayraktar Akıncı", "Taarruzi insansız hava aracı", "İnsansız", "Silahlı insansız hava araçları", "Baykar"],
    ["ANKA", "Orta irtifa uzun havada kalış İHA", "İnsansız", "İnsansız hava araçları", "TUSAŞ"],
    ["Hürjet", "Jet eğitim ve hafif taarruz uçağı", "Hava", "Eğitim uçakları", "TUSAŞ"],
    ["Gökbey", "Genel maksat helikopteri", "Hava", "Helikopterler", "TUSAŞ"],
    ["Kirpi", "Mayına karşı korumalı araç", "Kara", "Taktik tekerlekli araçlar", "BMC"],
    ["TCG İstanbul", "Fırkateyn", "Deniz", "Fırkateynler", "İstanbul Tersanesi"],
    ["Atmaca", "Gemisavar seyir füzesi", "Füze ve Mühimmat", "Seyir füzeleri", "Roketsan"],
    ["Hisar-O", "Orta irtifa hava savunma sistemi", "Hava Savunma", "Orta irtifa sistemleri", "ASELSAN"],
    ["İMECE", "Yer gözlem uydusu", "Uzay", "Gözlem uyduları", "TÜBİTAK UZAY"],
    ["TF6000", "Turbofan motor", "Motor ve Güç", "Turbofan motorlar", "TEI"]
  ];
  /* Örnek ürünlerin tarihçe adımları: durumuna göre bu sırayla dizilir */
  S.tarihceAdim = [
    ["Proje başlangıcı", "İhtiyaç belgesi ve ön tasarım çalışmaları başladı.", ["Örnek Test Merkezi"]],
    ["Tasarım ve geliştirme", "Ayrıntılı tasarım tamamlandı; alt sistem tedarikçileri seçildi.", ["Örnek Elektronik Ltd.", "Örnek Kompozit"]],
    ["İlk prototip", "İlk prototip üretildi ve kamuoyuna tanıtıldı.", []],
    ["Test ve kalifikasyon", "Yer ve saha testleri yürütüldü; kalifikasyon süreci tamamlandı.", ["Örnek Test Merkezi"]],
    ["Seri üretim sözleşmesi", "Seri üretim sözleşmesi imzalandı, üretim hattı kuruldu.", ["Örnek Yazılım"]],
    ["Envantere giriş", "İlk teslimatlar yapıldı ve ürün envantere girdi.", []]
  ];
  S.harita = {
    /* Haritadaki ülke kayıtları: kurgu ülke adları, yaklaşık konumlar */
    /* Harita kayıtları: kamuya açık açıklamalarla bilinen ihracat ilişkileri; yalnızca ülke, bölge ve alan.
       Sözleşme, adet ve teslimat ayrıntısı panelden kaynağıyla eklenir. */
    ulkeler: [
      { iso: "UKR", ad: "Ukrayna", bolge: "Avrupa", iliski: "İhracat", alanlar: ["İnsansız"] },
      { iso: "POL", ad: "Polonya", bolge: "Avrupa", iliski: "İhracat", alanlar: ["İnsansız"] },
      { iso: "ROU", ad: "Romanya", bolge: "Avrupa", iliski: "İhracat", alanlar: ["İnsansız"] },
      { iso: "ALB", ad: "Arnavutluk", bolge: "Avrupa", iliski: "İhracat", alanlar: ["İnsansız"] },
      { iso: "AZE", ad: "Azerbaycan", bolge: "Kafkasya", iliski: "İhracat", alanlar: ["İnsansız"] },
      { iso: "QAT", ad: "Katar", bolge: "Orta Doğu", iliski: "İhracat", alanlar: ["İnsansız"] },
      { iso: "KWT", ad: "Kuveyt", bolge: "Orta Doğu", iliski: "İhracat", alanlar: ["İnsansız"] },
      { iso: "MAR", ad: "Fas", bolge: "Afrika", iliski: "İhracat", alanlar: ["İnsansız"] },
      { iso: "PAK", ad: "Pakistan", bolge: "Asya", iliski: "İhracat", alanlar: ["Deniz"] },
      { iso: "MYS", ad: "Malezya", bolge: "Asya", iliski: "İhracat", alanlar: ["Deniz"] },
      { iso: "IDN", ad: "Endonezya", bolge: "Asya", iliski: "İhracat", alanlar: ["İnsansız"] }
    ],
    /* Türkiye'nin öne çıktığı alanlar: değerler örnektir */
    alanlar: [
      { ad: "İnsansız Sistemler", ikon: "insansiz", deger: "24", birim: "ülkeye ihracat", metin: "Taktik, taarruzi ve savaş sınıfı insansız hava araçlarıyla en geniş ihracat ağı.", alan: "İnsansız" },
      { ad: "Kara Sistemleri", ikon: "kara", deger: "18", birim: "ülkeye ihracat", metin: "Zırhlı ve korumalı araçlar, tanktan taktik tekerlekliye uzanan ürün ailesi.", alan: "Kara" },
      { ad: "Deniz Platformları", ikon: "deniz", deger: "9", birim: "ülkeye ihracat", metin: "Korvet, fırkateyn ve karakol gemisinde tasarımdan teslimata yerli tersaneler.", alan: "Deniz" },
      { ad: "Hava Savunma", ikon: "asker", deger: "6", birim: "katmanlı sistem", metin: "Alçak, orta ve yüksek irtifayı kapsayan katmanlı hava savunma mimarisi.", alan: "Hava Savunma" },
      { ad: "Elektronik ve Radar", ikon: "yayin", deger: "40", birim: "ülkede kullanımda", metin: "Radar, elektro-optik ve elektronik harp sistemlerinde yaygın kullanım.", alan: "Radar ve Sensör" },
      { ad: "Uzay", ikon: "uzay", deger: "3", birim: "yerli uydu", metin: "Gözlem ve haberleşme uydularında yerli tasarım ve üretim.", alan: "Uzay" }
    ],
    rakamlar: [["Ülke", "harita üzerindeki kayıt"], ["Ürün", "ihraç edilen ürün ailesi"], ["Firma", "ihracat yapan firma"]]
  };
  S.veriEk = {
    /* Yıllık seri ve alan payları örnek değerlerdir */
    yillik: [["2019", 3.1], ["2020", 2.3], ["2021", 3.2], ["2022", 4.4], ["2023", 5.5], ["2024", 7.1], ["2025", 8.4], ["2026", 9.6]],
    yillikBirim: "milyar dolar",
    alanPayi: [["İnsansız Sistemler", 31], ["Kara Sistemleri", 22], ["Deniz Platformları", 15], ["Elektronik ve Radar", 13], ["Füze ve Mühimmat", 11], ["Diğer", 8]],
    bolgePayi: [["Orta Doğu", 34], ["Avrupa", 24], ["Asya", 21], ["Afrika", 14], ["Amerika", 7]]
  };
  /* Medya: video kategorileri ve infografik konuları */
  S.videoTurleri = ["Tümü", "60 Saniyede", "Röportaj", "Fuar", "Belgesel", "Tatbikat"];
  S.infografikKonu = ["Tümü", "Hava", "Kara", "Deniz", "İhracat", "Uzay"];
})(window.MM_SAYFALAR);

/* Revize 7 Aralık (2): ülke profilleri, etkinlik ayrıntıları, fuar ekranı, medya ve bülten kayıtları.
   Ülke adı, bölge ve başkent genel bilgidir; profil rakamları panelden kaynağıyla girilir.
   Etkinlik adresleri, fuar holleri ve oturumlar kurgudur; gerçek bilgi panelden girilir. */
(function (S) {
  "use strict";
  var G = function (n) { return "assets/foto/demo-" + ("0" + (((n - 1) % 16) + 1)).slice(-2) + ".jpg"; };
  S.ulkeProfil = [
    { iso: "USA", ad: "Amerika Birleşik Devletleri", bolge: "Kuzey Amerika", baskent: "Washington" },
    { iso: "GBR", ad: "Birleşik Krallık", bolge: "Avrupa", baskent: "Londra" },
    { iso: "FRA", ad: "Fransa", bolge: "Avrupa", baskent: "Paris" },
    { iso: "DEU", ad: "Almanya", bolge: "Avrupa", baskent: "Berlin" },
    { iso: "ITA", ad: "İtalya", bolge: "Avrupa", baskent: "Roma" },
    { iso: "POL", ad: "Polonya", bolge: "Avrupa", baskent: "Varşova" },
    { iso: "UKR", ad: "Ukrayna", bolge: "Avrupa", baskent: "Kiev" },
    { iso: "RUS", ad: "Rusya", bolge: "Avrasya", baskent: "Moskova" },
    { iso: "AZE", ad: "Azerbaycan", bolge: "Kafkasya", baskent: "Bakü" },
    { iso: "PAK", ad: "Pakistan", bolge: "Asya", baskent: "İslamabad" },
    { iso: "IND", ad: "Hindistan", bolge: "Asya", baskent: "Yeni Delhi" },
    { iso: "CHN", ad: "Çin", bolge: "Asya", baskent: "Pekin" },
    { iso: "KOR", ad: "Güney Kore", bolge: "Asya", baskent: "Seul" },
    { iso: "JPN", ad: "Japonya", bolge: "Asya", baskent: "Tokyo" },
    { iso: "BRA", ad: "Brezilya", bolge: "Güney Amerika", baskent: "Brasília" }
  ];
  S.etkinlikMekan = {
    "Ankara": ["Örnek Kongre ve Fuar Merkezi", "Örnek Mahallesi, Fuar Caddesi No: 1, Çankaya"],
    "İstanbul": ["Örnek Fuar ve Kongre Merkezi", "Örnek Mahallesi, Sahil Yolu No: 12, Bakırköy"],
    "Abu Dabi": ["Örnek Uluslararası Fuar Merkezi", "Örnek Bulvarı No: 4"],
    "İzmir": ["Örnek Fuar Alanı", "Örnek Mahallesi, Kongre Caddesi No: 7, Gaziemir"],
    "Eskişehir": ["Örnek Kongre Merkezi", "Örnek Mahallesi, Havacılık Bulvarı No: 3, Tepebaşı"]
  };
  S.etkinlikTanitim = [
    "Etkinlik, savunma sanayisinin ana yüklenicilerini, KOBİ'lerini, kullanıcı makamlarını ve akademiyi aynı çatı altında buluşturur. Yeni ürün tanıtımları, paneller ve iş birliği görüşmeleri program boyunca sürer.",
    "Katılımcılar; tedarik zinciri, yerlileşme, ihracat ve yeni teknolojiler başlıklarındaki oturumları izleyebilir, sergi alanında ürünleri yakından inceleyebilir.",
    "Etkinlik bilgileri düzenleyicinin resmî duyurularına göre güncellenir; tarih ve programdaki değişiklikler bu sayfada yayımlanır."
  ];
  S.etkinlikProgram = [
    ["1. gün", [["09.30", "Açılış ve protokol konuşmaları", "Ana salon"], ["11.00", "Sergi alanı ziyaretleri", "Sergi holleri"], ["14.00", "Panel: tedarik zincirinde yerlileşme", "Konferans salonu"], ["17.30", "Günün kapanışı", "Ana salon"]]],
    ["2. gün", [["10.00", "Ürün tanıtımları", "Sergi holleri"], ["13.30", "Panel: ihracatta yeni pazarlar", "Konferans salonu"], ["15.30", "İkili iş görüşmeleri", "Toplantı odaları"]]],
    ["3. gün", [["10.00", "Genç mühendisler buluşması", "Konferans salonu"], ["14.00", "İmza törenleri", "Ana salon"], ["16.30", "Kapanış", "Ana salon"]]]
  ];
  S.fuarHoller = [
    { ad: "Hol 1", alan: ["Hava platformları", "İnsansız sistemler"] },
    { ad: "Hol 2", alan: ["Kara sistemleri", "Zırh ve koruma"] },
    { ad: "Hol 3", alan: ["Deniz platformları", "Sensörler"] },
    { ad: "Hol 4", alan: ["Elektronik harp", "Yazılım ve siber"] },
    { ad: "Hol 5", alan: ["Üniversiteler", "Girişimler"] },
    { ad: "Dış alan", alan: ["Araç sergisi", "Gösteriler"] }
  ];
  S.kumeDetay = { amac: "Üye firmaların ortak test altyapısı, eğitim programları, fuar katılımı ve ihracat hazırlığında birlikte hareket etmesini sağlar.", hizmet: [["hedef", "Ortak test altyapısı"], ["akademi", "Eğitim programları"], ["takvim", "Fuar ve etkinlik katılımı"], ["dunya", "İhracat hazırlığı"], ["firmalar", "Tedarikçi eşleştirme"], ["dosya", "Belgelendirme desteği"]] };
  S.videoRaf = [["60 Saniyede", "oynat"], ["Röportajlar", "mikrofon"], ["Fuarlardan", "takvim"], ["Tatbikat", "asker"], ["Belgesel", "medya"]];
  S.dikeyVideo = ["Kızılelma pistte", "Bir korvetin güvertesi", "Hangar kapısı açılıyor", "Atış testinden kare", "Fuarda bir gün", "Simülatörde uçuş", "Tank sürüşü", "Radar dönerken"].map(function (b, i) { return { id: "s" + (i + 1), baslik: b, gorsel: G(i + 2), sure: "0:" + (20 + i * 4), dikey: true, izlenme: 5200 + i * 1730 }; });
  /* Dünya ülkeleri: [ISO3, ISO2, kıta, başkent]; adlar tarayıcının Türkçe bölge adlarından gelir. Başkentler editör kontrolünden geçmeli. */
  S.dunyaUlkeler = [["AFG", "AF", "Asya", "Kabil"], ["AGO", "AO", "Afrika", "Luanda"], ["ALB", "AL", "Avrupa", "Tiran"], ["ARE", "AE", "Orta Doğu", "Abu Dabi"], ["ARG", "AR", "Güney Amerika", "Buenos Aires"], ["ARM", "AM", "Asya", "Erivan"], ["AUS", "AU", "Okyanusya", "Kanberra"], ["AUT", "AT", "Avrupa", "Viyana"], ["AZE", "AZ", "Asya", "Bakü"], ["BDI", "BI", "Afrika", "Gitega"], ["BEL", "BE", "Avrupa", "Brüksel"], ["BEN", "BJ", "Afrika", "Porto-Novo"], ["BFA", "BF", "Afrika", "Vagadugu"], ["BGD", "BD", "Asya", "Dakka"], ["BGR", "BG", "Avrupa", "Sofya"], ["BHS", "BS", "Kuzey ve Orta Amerika", "Nassau"], ["BIH", "BA", "Avrupa", "Saraybosna"], ["BLR", "BY", "Avrupa", "Minsk"], ["BLZ", "BZ", "Kuzey ve Orta Amerika", "Belmopan"], ["BOL", "BO", "Güney Amerika", "Sucre"], ["BRA", "BR", "Güney Amerika", "Brasilia"], ["BRN", "BN", "Asya", "Bandar Seri Begawan"], ["BTN", "BT", "Asya", "Thimphu"], ["BWA", "BW", "Afrika", "Gaborone"], ["CAF", "CF", "Afrika", "Bangui"], ["CAN", "CA", "Kuzey ve Orta Amerika", "Ottawa"], ["CHE", "CH", "Avrupa", "Bern"], ["CHL", "CL", "Güney Amerika", "Santiago"], ["CHN", "CN", "Asya", "Pekin"], ["CIV", "CI", "Afrika", "Yamusukro"], ["CMR", "CM", "Afrika", "Yaunde"], ["COD", "CD", "Afrika", "Kinşasa"], ["COG", "CG", "Afrika", "Brazzaville"], ["COL", "CO", "Güney Amerika", "Bogota"], ["CRI", "CR", "Kuzey ve Orta Amerika", "San José"], ["CUB", "CU", "Kuzey ve Orta Amerika", "Havana"], ["CYP", "CY", "Avrupa", "Lefkoşa"], ["CZE", "CZ", "Avrupa", "Prag"], ["DEU", "DE", "Avrupa", "Berlin"], ["DJI", "DJ", "Afrika", "Cibuti"], ["DNK", "DK", "Avrupa", "Kopenhag"], ["DOM", "DO", "Kuzey ve Orta Amerika", "Santo Domingo"], ["DZA", "DZ", "Afrika", "Cezayir"], ["ECU", "EC", "Güney Amerika", "Quito"], ["EGY", "EG", "Orta Doğu", "Kahire"], ["ERI", "ER", "Afrika", "Asmara"], ["ESP", "ES", "Avrupa", "Madrid"], ["EST", "EE", "Avrupa", "Tallinn"], ["ETH", "ET", "Afrika", "Addis Ababa"], ["FIN", "FI", "Avrupa", "Helsinki"], ["FJI", "FJ", "Okyanusya", "Suva"], ["FRA", "FR", "Avrupa", "Paris"], ["GAB", "GA", "Afrika", "Libreville"], ["GBR", "GB", "Avrupa", "Londra"], ["GEO", "GE", "Asya", "Tiflis"], ["GHA", "GH", "Afrika", "Akra"], ["GIN", "GN", "Afrika", "Konakri"], ["GMB", "GM", "Afrika", "Banjul"], ["GNB", "GW", "Afrika", "Bissau"], ["GNQ", "GQ", "Afrika", "Malabo"], ["GRC", "GR", "Avrupa", "Atina"], ["GTM", "GT", "Kuzey ve Orta Amerika", "Guatemala"], ["GUY", "GY", "Güney Amerika", "Georgetown"], ["HND", "HN", "Kuzey ve Orta Amerika", "Tegucigalpa"], ["HRV", "HR", "Avrupa", "Zagreb"], ["HTI", "HT", "Kuzey ve Orta Amerika", "Port-au-Prince"], ["HUN", "HU", "Avrupa", "Budapeşte"], ["IDN", "ID", "Asya", "Cakarta"], ["IND", "IN", "Asya", "Yeni Delhi"], ["IRL", "IE", "Avrupa", "Dublin"], ["IRN", "IR", "Orta Doğu", "Tahran"], ["IRQ", "IQ", "Orta Doğu", "Bağdat"], ["ISL", "IS", "Avrupa", "Reykjavik"], ["ISR", "IL", "Orta Doğu", "Kudüs (statüsü tartışmalı)"], ["ITA", "IT", "Avrupa", "Roma"], ["JAM", "JM", "Kuzey ve Orta Amerika", "Kingston"], ["JOR", "JO", "Orta Doğu", "Amman"], ["JPN", "JP", "Asya", "Tokyo"], ["KAZ", "KZ", "Asya", "Astana"], ["KEN", "KE", "Afrika", "Nairobi"], ["KGZ", "KG", "Asya", "Bişkek"], ["KHM", "KH", "Asya", "Phnom Penh"], ["KOR", "KR", "Asya", "Seul"], ["CS-KM", "XK", "Avrupa", "Priştine"], ["KWT", "KW", "Orta Doğu", "Kuveyt"], ["LAO", "LA", "Asya", "Vientiane"], ["LBN", "LB", "Orta Doğu", "Beyrut"], ["LBR", "LR", "Afrika", "Monrovia"], ["LBY", "LY", "Afrika", "Trablus"], ["LKA", "LK", "Asya", "Sri Jayawardenepura Kotte"], ["LSO", "LS", "Afrika", "Maseru"], ["LTU", "LT", "Avrupa", "Vilnius"], ["LUX", "LU", "Avrupa", "Lüksemburg"], ["LVA", "LV", "Avrupa", "Riga"], ["MAR", "MA", "Afrika", "Rabat"], ["MDA", "MD", "Avrupa", "Kişinev"], ["MDG", "MG", "Afrika", "Antananarivo"], ["MEX", "MX", "Kuzey ve Orta Amerika", "Meksiko"], ["MKD", "MK", "Avrupa", "Üsküp"], ["MLI", "ML", "Afrika", "Bamako"], ["MLT", "MT", "Avrupa", "Valletta"], ["MMR", "MM", "Asya", "Naypyidaw"], ["MNE", "ME", "Avrupa", "Podgorica"], ["MNG", "MN", "Asya", "Ulan Batur"], ["MOZ", "MZ", "Afrika", "Maputo"], ["MRT", "MR", "Afrika", "Nuakşot"], ["MWI", "MW", "Afrika", "Lilongwe"], ["MYS", "MY", "Asya", "Kuala Lumpur"], ["NAM", "NA", "Afrika", "Windhoek"], ["NER", "NE", "Afrika", "Niamey"], ["NGA", "NG", "Afrika", "Abuja"], ["NIC", "NI", "Kuzey ve Orta Amerika", "Managua"], ["NLD", "NL", "Avrupa", "Amsterdam"], ["NOR", "NO", "Avrupa", "Oslo"], ["NPL", "NP", "Asya", "Katmandu"], ["NZL", "NZ", "Okyanusya", "Wellington"], ["OMN", "OM", "Orta Doğu", "Maskat"], ["PAK", "PK", "Asya", "İslamabad"], ["PAN", "PA", "Kuzey ve Orta Amerika", "Panama"], ["PER", "PE", "Güney Amerika", "Lima"], ["PHL", "PH", "Asya", "Manila"], ["PNG", "PG", "Okyanusya", "Port Moresby"], ["POL", "PL", "Avrupa", "Varşova"], ["PRK", "KP", "Asya", "Pyongyang"], ["PRT", "PT", "Avrupa", "Lizbon"], ["PRY", "PY", "Güney Amerika", "Asunción"], ["QAT", "QA", "Orta Doğu", "Doha"], ["ROU", "RO", "Avrupa", "Bükreş"], ["RUS", "RU", "Avrupa", "Moskova"], ["RWA", "RW", "Afrika", "Kigali"], ["SAU", "SA", "Orta Doğu", "Riyad"], ["SDN", "SD", "Afrika", "Hartum"], ["SSD", "SS", "Afrika", "Cuba"], ["SEN", "SN", "Afrika", "Dakar"], ["SLB", "SB", "Okyanusya", "Honiara"], ["SLE", "SL", "Afrika", "Freetown"], ["SLV", "SV", "Kuzey ve Orta Amerika", "San Salvador"], ["SOM", "SO", "Afrika", "Mogadişu"], ["SRB", "RS", "Avrupa", "Belgrad"], ["SUR", "SR", "Güney Amerika", "Paramaribo"], ["SVK", "SK", "Avrupa", "Bratislava"], ["SVN", "SI", "Avrupa", "Lubliyana"], ["SWE", "SE", "Avrupa", "Stockholm"], ["SWZ", "SZ", "Afrika", "Mbabane"], ["SYR", "SY", "Orta Doğu", "Şam"], ["TCD", "TD", "Afrika", "Encamena"], ["TGO", "TG", "Afrika", "Lome"], ["THA", "TH", "Asya", "Bangkok"], ["TJK", "TJ", "Asya", "Duşanbe"], ["TKM", "TM", "Asya", "Aşkabat"], ["TLS", "TL", "Asya", "Dili"], ["TTO", "TT", "Kuzey ve Orta Amerika", "Port of Spain"], ["TUN", "TN", "Afrika", "Tunus"], ["TUR", "TR", "Orta Doğu", "Ankara"], ["TWN", "TW", "Asya", "Taipei"], ["TZA", "TZ", "Afrika", "Dodoma"], ["UGA", "UG", "Afrika", "Kampala"], ["UKR", "UA", "Avrupa", "Kiev"], ["URY", "UY", "Güney Amerika", "Montevideo"], ["USA", "US", "Kuzey ve Orta Amerika", "Washington"], ["UZB", "UZ", "Asya", "Taşkent"], ["VEN", "VE", "Güney Amerika", "Karakas"], ["VNM", "VN", "Asya", "Hanoi"], ["VUT", "VU", "Okyanusya", "Port Vila"], ["PSE", "PS", "Orta Doğu", "Ramallah (idari)"], ["YEM", "YE", "Orta Doğu", "Sana"], ["ZAF", "ZA", "Afrika", "Pretorya"], ["ZMB", "ZM", "Afrika", "Lusaka"], ["ZWE", "ZW", "Afrika", "Harare"]];
  /* Fuar canlı akışı: editör notları (örnek); gün, saat, ikon, metin, isteğe bağlı görsel ve haber */
  S.fuarAkis = [
    { gun: 1, saat: "09.40", ikon: "kisi", metin: "Kapılar açıldı, ilk ziyaretçiler giriş alanında." },
    { gun: 1, saat: "10.30", ikon: "mikrofon", metin: "Açılış konuşmaları ana salonda başladı." },
    { gun: 1, saat: "12.15", ikon: "foto", metin: "Dış sergi alanında kara platformları ziyaretçilerin ilgisini çekiyor.", gorsel: "assets/foto/hangar-altay.jpg" },
    { gun: 1, saat: "15.00", ikon: "gundem", metin: "Gün içinde imzalanan iş birliği anlaşmasının ayrıntıları haberimizde.", haber: "h1" },
    { gun: 2, saat: "10.05", ikon: "akademi", metin: "Kariyer gününde öğrenci yoğunluğu var; firmalar başvuru alıyor." },
    { gun: 2, saat: "13.20", ikon: "insansiz", metin: "İnsansız sistemler panelinde sürü teknolojileri konuşuluyor." },
    { gun: 2, saat: "16.45", ikon: "yayin", metin: "Yarınki program saatlerinde değişiklik yok." },
    { gun: 3, saat: "11.00", ikon: "odul", metin: "Ödül töreni ana salonda başladı." },
    { gun: 3, saat: "17.30", ikon: "tik", metin: "Fuarın son günü tamamlandı; günün özeti akşam yayında." }
  ];
  /* Podcast kategorileri: [adres adı, görünen ad, ikon, kısa açıklama]; dizi → kategori eşlemesi panelden gelir */
  S.podcastKategori = [["teknoloji-ve-ar-ge", "Teknoloji ve Ar-Ge", "disli", "Platformlar, sistemler ve mühendislik"], ["strateji-ve-guvenlik", "Strateji ve Güvenlik", "hedef", "Jeopolitik, doktrin ve bölge analizleri"], ["sanayi-ve-ihracat", "Sanayi ve İhracat", "firmalar", "Firmalar, tedarik zinciri ve pazar"], ["kariyer-ve-akademi", "Kariyer ve Akademi", "akademi", "Meslekler, eğitim ve ilk adımlar"], ["tarih-ve-hafiza", "Tarih ve Hafıza", "hafiza", "Müdafaa hafızasından hikâyeler"]];
  S.podcastDiziKategori = { "Müdafaa Sohbetleri": "sanayi-ve-ihracat", "Mühendisin Çantası": "teknoloji-ve-ar-ge", "Genç Müdafaa Hattı": "kariyer-ve-akademi" };
  S.podcastDizi = { "Müdafaa Sohbetleri": "Sektörün mutfağından konuklarla uzun sohbetler: üretim, test, ihracat ve kariyer.", "Mühendisin Çantası": "Bir mühendisin gününde neler var? Araçlar, yöntemler ve sahadan notlar.", "Genç Müdafaa Hattı": "Öğrenci takımlarından ve genç mühendislerden sektöre giriş hikâyeleri." };
  S.infografik = ["Bir fırkateynin bölümleri", "On yılda ihracat serisi", "İHA sınıfları yan yana", "Bir projenin kilometre taşları", "Hava savunmanın katmanları", "Bir tankın anatomisi", "Radar nasıl görür", "Uydu yörüngeleri", "Savunma sanayisinde meslekler", "Bir fuarın sayılarla anatomisi"].map(function (b, i) { return { id: "i" + (i + 1), baslik: b, konu: ["Deniz", "İhracat", "Hava", "İhracat", "Hava", "Kara", "Hava", "Uzay", "Kara", "İhracat"][i], kaynak: ["Üretici yayını", "Resmî veri", "Envanter kayıtları", "Resmî açıklamalar"][i % 4], gorsel: G(i + 3), tarih: (7 - (i % 7)) + " Aralık 2026", ozet: "Konuyu tek görselde, adım adım ve kaynağıyla anlatan infografik." }; });
  S.albumKat = ["Tümü", "Fuar", "Tatbikat", "Tören", "Üretim", "Hangar", "Arşiv"];
  S.albumler = ["Fuarın ilk gününden kareler", "Tatbikatta insansız sistemler", "Teslimat töreninden", "Üretim hattında bir gün", "Hangarda gece vardiyası", "Arşivden: ilk uçuş", "Denize iniş töreni", "Atış poligonunda", "Öğrenci takımları yarışta", "Fuarın son günü", "Tersanede blok birleştirme", "Arşivden: ilk fabrikalar"].map(function (b, i) { return { id: "g" + (i + 1), baslik: b, kategori: ["Fuar", "Tatbikat", "Tören", "Üretim", "Hangar", "Arşiv"][i % 6], adet: 12 + (i * 5) % 20, tarih: (7 - (i % 7)) + " Aralık 2026", foto: "Milli Müdafaa", konum: ["Ankara", "İzmir", "İstanbul", "Eskişehir", "Kocaeli"][i % 5], gorseller: [G(i + 1), G(i + 4), G(i + 7), G(i + 10), G(i + 13), G(i + 2), G(i + 5), G(i + 8)], goruntulenme: 2100 + i * 640 }; });
  S.dergiler = [24, 23, 22, 21, 20, 19, 18, 17].map(function (n, i) { return { id: "m" + n, sayi: n, ay: ["Aralık 2026", "Kasım 2026", "Ekim 2026", "Eylül 2026", "Ağustos 2026", "Temmuz 2026", "Haziran 2026", "Mayıs 2026"][i], kapakKonu: ["İnsansız sistemlerde yeni dönem", "Tersanelerde yoğun takvim", "Uzayda yerli imza", "Fuar sezonu", "Genç mühendisler", "İhracatta yarı yıl", "Test pilotları", "Hava savunmanın katmanları"][i], gorsel: G(i * 2 + 1), sayfa: 32, icerik: [["Kapak dosyası", 4], ["Röportaj", 10], ["Envanter", 16], ["Fuar takvimi", 22], ["Akademi", 26], ["Arşivden", 30]] }; });
  S.bultenKonu = [["gundem", "Gündem", "Günün öne çıkan savunma haberleri"], ["envanter", "Yeni envanter kayıtları", "Envantere eklenen ve güncellenen ürünler"], ["takvim", "Etkinlikler ve fuarlar", "Yaklaşan fuar, zirve ve başvuru tarihleri"], ["firmalar", "Firmalar ve basın bültenleri", "Firmaların duyuruları ve yeni profiller"], ["grafik", "İhracat ve veri", "Aylık ihracat, sözleşme ve sıralamalar"], ["akademi", "Akademi", "Burs, staj ve program duyuruları"], ["medya", "Medya", "Yeni video, podcast ve infografikler"], ["mikrofon", "Günün Özeti", "Beş gelişme, beş cümle"]];
  S.bultenZaman = [["gunes", "Sabah", "07.00", "Güne başlarken"], ["saat", "Akşam", "19.00", "Günün özeti"], ["takvim", "Haftalık", "Pazar 10.00", "Haftanın derlemesi"], ["yayin", "Son dakika", "Anında", "Yalnızca büyük gelişmeler"]];
  S.yazarlar = [{ id: "y1", ad: "Haber Merkezi", unvan: "Milli Müdafaa", bio: "Milli Müdafaa haber masası; gündemi kaynağıyla takip eder." }, { id: "y2", ad: "Örnek Muhabir", unvan: "Savunma muhabiri", bio: "Kara ve hava sistemleri, fuarlar ve tatbikatlar üzerine yazar." }, { id: "y3", ad: "Örnek Editör", unvan: "Veri editörü", bio: "İhracat, sözleşme ve envanter verilerini derler." }];
})(window.MM_SAYFALAR);
