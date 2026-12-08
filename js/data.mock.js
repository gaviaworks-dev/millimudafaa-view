/* Mock veri katmanı. Arayüz bileşenlerinden bağımsızdır; backend geldiğinde yalnızca bu dosya API çağrılarıyla değişir.
   Buradaki tüm kayıtlar örnektir: gerçek kurum, firma, ürün veya rakam içermez.
   Fotoğraf eklemek için ilgili kayda gorsel: "assets/foto/dosya.jpg" ve telif: "Fotoğraf: ..." alanı yazılır. */
window.MM_DATA = {
  /* Fuar Modu site geneli durumdur; panelden açılır, ilgili fuarın sayfasında yönetilir. */
  fuarModu: { aktif: false, etkinlik: "Örnek Savunma Fuarı", tarih: "12-15 Mayıs", mesaj: "Fuar Modu açık: salon planı, lansmanlar ve günün özeti tek sayfada." },
  bugun: "6 Aralık 2026, Pazar",
  bugunIso: "2026-12-06",
  /* Hava durumu örnektir; canlıda hava servisi ve kullanıcının şehri bağlanır. */
  hava: { sehir: "Ankara", derece: "9°", durum: "Parçalı bulutlu" },
  /* Ana menü: 6 başlık. Yayın türleri Medya'nın altında. */
  moduller: [
    { ad: "Gündem", ikon: "gundem", hedef: "gundem", tanim: "Sektördeki gelişmeler; her haber ilgili ürün, firma ve projeye bağlı.", alt: ["Haberler", "Günün Özeti", "Röportajlar", "Analiz ve Dosyalar", "Basın Bültenleri"] },
    { ad: "Envanter", ikon: "envanter", hedef: "envanter", tanim: "Türk ve dünya savunma ürünlerinin aranabilir, karşılaştırılabilir kartları.", alt: ["Türkiye Envanteri", "Ülkeler", "Karşılaştır"] },
    { ad: "Hangar", ikon: "hangar", hedef: "hangar", tanim: "Platformları çevir, kesitini incele, ölçeğini kıyasla.", alt: ["Platformlar", "Ölçek Kıyası", "Duvar Kâğıtları ve Posterler"] },
    { ad: "Firmalar", ikon: "firmalar", hedef: "firmalar", tanim: "Türk savunma firmalarının firma onaylı kataloğu.", alt: ["Katalog", "Kümeler ve Birlikler", "Kurumlar"] },
    { ad: "Etkinlikler", ikon: "takvim", hedef: "etkinlikler", tanim: "Fuar, zirve, yarışma ve törenler tek takvimde. Fuar Modu ilgili fuarın sayfasında açılır.", alt: ["Tüm Etkinlikler", "Geçmiş Etkinlikler", ["Fuar Modu", "fuar"]] },
    { ad: "Medya", ikon: "medya", hedef: "medya", tanim: "Video, podcast, infografik, foto galeri ve dergi; dizi mantığıyla.", alt: [["Video", "kisa-video"], ["Podcast", "podcast"], ["İnfografik", "infografik"], ["Foto Galeri", "foto-galeri"], ["Dergi", "dergi"], ["E-bülten", "e-bulten"]] }
  ],
  /* Üst segment: ana menünün dışında duran bölümler */
  ustSerit: [
    { ad: "Müdafaa Akademi", ikon: "akademi", hedef: "akademi", tanim: "Meslekler, programlar, burslar ve öğrenci takımları.", alt: ["Meslek Atlası", "Programlar ve Burslar", "Öğrenci Takımları Vitrini", "Öğren", "SS Sözlüğü", "Kampüs Temsilcileri", "Yurt Dışındaki Gençler"] },
    { ad: "Müdafaa Hafızası", ikon: "hafiza", hedef: "hafiza", tanim: "Türk savunma sanayiinin tarihi; kişi, olay ve proje üzerinden.", alt: ["Zaman Çizelgesi", "Kurucular ve Öncüler", "İlk Projeler", "Müzeler ve Gezilecek Yerler", "Arşivden"] },
    { ad: "Veri ve Harita", ikon: "veri", hedef: "veri", tanim: "Sektörün rakamları grafiklerle; Türkiye'den dünyaya savunma sanayii haritası.", alt: [["Harita", "harita"], "İhracat Verileri", "Sıralamalar", "Sözleşme Takibi", "Savunma Borsası", "Proje Çizelgeleri", "Dünya Harcamaları", "Açık Veri Kiti"] },
    { ad: "Ödüller", ikon: "odul", hedef: "oduller", tanim: "Yılın Listesi, jüri, başvuru ve almanak.", alt: ["Kategoriler ve Ölçütler", "Jüri", "Başvuru", "Yılın Listesi", "Geçmiş Yıllar", "Yıllık Almanak"] }
  ],
  diller: [
    { kod: "TR", ad: "Türkçe", etkin: true },
    { kod: "EN", ad: "English", etkin: false },
    { kod: "AR", ad: "العربية", etkin: false },
    { kod: "RU", ad: "Русский", etkin: false },
    { kod: "ES", ad: "Español", etkin: false }
  ],
  /* Uygulama mağaza adresleri: url boşsa düğme pasif görünür. */
  uygulamalar: [{ ad: "iOS", alt: "iPhone ve iPad uygulaması", url: "" }, { ad: "Android", alt: "Telefon ve tablet uygulaması", url: "" }],
  hakkinda: "Savunma sektörünün haberleri, envanteri, firmaları, verileri ve etkinlikleri tek merkezde.",
  /* Spiker görseli: askerî bir kare panelden yüklenecek; gorsel boşsa silüet yer tutucu görünür. */
  spiker: { ad: "Müdafaa Spiker", slogan: "Sektörü sana okuyan kişisel spikerin", baslik: "Günün Özeti", saat: "16.00", sure: "05:00", gorsel: "",  },
  sikArananlar: ["ÖRNEK-1", "ihracat", "fuar", "korvet", "radar", "zirve"],
  /* Sosyal hesaplar: şimdilik platformların ana sayfasına gider; gerçek hesap adresleri panelden girilecek. */
  /* İkonlar genel amaçlıdır. marka alanı marka ikon kütüphanesindeki adı verir; kütüphane yüklenirse o ikon, yüklenmezse genel ikon görünür. Kütüphanede olmayan platform için kayda dosya: "assets/sosyal/ad.svg" eklenir. url boşsa düğme bağlantısız görünür. */
  sosyal: [{ ad: "Instagram", ikon: "foto", marka: "instagram", url: "https://www.instagram.com" }, { ad: "YouTube", ikon: "medya", marka: "youtube", url: "https://www.youtube.com" }, { ad: "X", ikon: "ileti", marka: "x-twitter", url: "https://x.com" }, { ad: "LinkedIn", ikon: "canta", marka: "linkedin-in", url: "https://www.linkedin.com" }, { ad: "NSosyal", ikon: "ag", url: "" }],
  sonDakika: [
    { saat: "09:10", metin: "ÖRNEK-1 insansız hava aracında yeni test aşaması tamamlandı" },
    { saat: "08:45", metin: "Kasım ayı savunma ve havacılık ihracat verisi açıklandı" },
    { saat: "08:20", metin: "Bahar dönemi fuar takvimi kesinleşti" },
    { saat: "07:55", metin: "ÖRNEK-3 korvetinin deniz kabul testleri sürüyor" }
  ],
  manset: [
    { kategori: "Hava", baslik: "Yeni nesil eğitim uçağında seri üretim hazırlığı başladı", ozet: "Seri üretim hattı için hazırlıklar tamamlanıyor; ilk teslimat takvimi yıl içinde açıklanacak.", video: "2:14", dinle: "3 dk", rozetler: [], tarih: "6 Aralık", okuma: "4 dk" },
    { kategori: "Deniz", baslik: "ÖRNEK-3 korvetinde deniz kabul testlerinin son aşaması", ozet: "Testin kapsamı ve takvimi bu alanda iki satırla anlatılır.", rozetler: ["Foto 12"], tarih: "6 Aralık", okuma: "3 dk" },
    { kategori: "İhracat", baslik: "Kasım ayı ihracat verisi açıklandı: seride yeni zirve", ozet: "Rakamlar Veri ve Haritalar bölümündeki seriye bağlanır.", rozetler: ["Veri"], tarih: "5 Aralık", okuma: "2 dk" },
    { kategori: "İnsansız Sistemler", baslik: "Sürü otonomisinde ortak arayüz standardı için ilk adım", ozet: "Standardın hangi platformları kapsadığı burada özetlenir.", dinle: "4 dk", rozetler: [], tarih: "5 Aralık", okuma: "5 dk" },
    { kategori: "Uzay", baslik: "Gözlem uydusunda yörünge testleri tamamlanıyor", ozet: "Görev takvimi ve sonraki kilometre taşı.", rozetler: ["İnfografik"], tarih: "4 Aralık", okuma: "3 dk" }
  ],
  digerManset: [
    { kategori: "Kara", baslik: "ÖRNEK-2 zırhlı aracı için atışlı testler planlandı", tarih: "6 Aralık", video: "1:40" },
    { kategori: "Elektronik ve Radar", baslik: "Yeni nesil arama radarı ilk kez sergilenecek", tarih: "6 Aralık" },
    { kategori: "Dünyadan", baslik: "Avrupa'da hava savunma alımlarında on yılın değişimi", tarih: "5 Aralık", dinle: "5 dk" }
  ],
  gundem: [
    { kategori: "Füze ve Mühimmat", baslik: "Hava savunma füzesinde seri üretim hattı genişliyor", tarih: "5 Aralık", okuma: "3 dk", video: "0:58", dinle: "3 dk" },
    { kategori: "Hava", baslik: "Helikopter modernizasyonunda ikinci parti teslim edildi", tarih: "5 Aralık", okuma: "2 dk" },
    { kategori: "Siber", baslik: "Siber tatbikat takvimi ve katılım koşulları açıklandı", tarih: "5 Aralık", okuma: "2 dk", dinle: "2 dk" },
    { kategori: "Deniz", baslik: "İnsansız deniz aracı sürü görevini tamamladı", tarih: "4 Aralık", okuma: "4 dk", isaret: "Firma duyurusu" }
  ],
  /* Sektörde Bugün sekmeleri: her sekmede ilk haber büyük, diğerleri küçük gösterilir. */
  haberSekmeleri: [
    { ad: "Hava", ikon: "ucak", haberler: [
      { baslik: "Eğitim uçağında ilk seri gövde montaj hattına girdi", ozet: "Montaj takvimi ve sonraki aşama iki satırla anlatılır.", tarih: "6 Aralık", okuma: "4 dk", video: "1:52", dinle: "4 dk" },
      { baslik: "Helikopter modernizasyonunda ikinci parti teslim edildi", tarih: "5 Aralık", okuma: "2 dk" },
      { baslik: "Savaş uçağı motor testleri için takvim açıklandı", tarih: "5 Aralık", okuma: "3 dk", dinle: "3 dk" },
      { baslik: "Nakliye helikopterinde aviyonik güncellemesi", tarih: "4 Aralık", okuma: "2 dk" },
      { baslik: "Hava tatbikatına katılacak platformlar belli oldu", tarih: "4 Aralık", okuma: "3 dk", video: "0:48" }
    ] },
    { ad: "Kara", ikon: "kara", haberler: [
      { baslik: "Zırhlı araç ailesine yeni varyant ekleniyor", ozet: "Varyantın görev tanımı ve test planı burada özetlenir.", tarih: "6 Aralık", okuma: "3 dk", video: "1:40" },
      { baslik: "ÖRNEK-2 zırhlı aracı için atışlı testler planlandı", tarih: "6 Aralık", okuma: "3 dk" },
      { baslik: "Kara insansız aracı arazi denemelerinde", tarih: "5 Aralık", okuma: "2 dk", video: "0:55" },
      { baslik: "Tank modernizasyonunda yerli güç grubu", tarih: "4 Aralık", okuma: "4 dk", dinle: "4 dk" },
      { baslik: "Topçu roketinde yeni mühimmat seçeneği", tarih: "4 Aralık", okuma: "2 dk" }
    ] },
    { ad: "Deniz", ikon: "deniz", haberler: [
      { baslik: "Korvet projesinde ikinci gemi suya iniyor", ozet: "Tören tarihi ve geminin sonraki test aşamaları.", tarih: "6 Aralık", okuma: "3 dk", dinle: "3 dk" },
      { baslik: "İnsansız deniz aracı sürü görevini tamamladı", tarih: "5 Aralık", okuma: "4 dk", isaret: "Firma duyurusu" },
      { baslik: "Denizaltı için hava bağımsız tahrik çalışması", tarih: "5 Aralık", okuma: "5 dk" },
      { baslik: "Çıkarma gemisinde liman kabul aşaması", tarih: "4 Aralık", okuma: "2 dk", video: "1:10" },
      { baslik: "Gemisavar füze entegrasyonu tamamlandı", tarih: "3 Aralık", okuma: "3 dk" }
    ] },
    { ad: "Uzay ve Uydu", ikon: "uzay", haberler: [
      { baslik: "Gözlem uydusunda yörünge testleri tamamlanıyor", ozet: "Görev takvimi ve sonraki kilometre taşı.", tarih: "6 Aralık", okuma: "3 dk", video: "2:05" },
      { baslik: "Haberleşme uydusu için yer istasyonu kabulü", tarih: "5 Aralık", okuma: "2 dk" },
      { baslik: "Mikro uydu takımında ikinci fırlatma penceresi", tarih: "4 Aralık", okuma: "3 dk", dinle: "3 dk" },
      { baslik: "Uydu görüntü işleme yazılımında yeni sürüm", tarih: "4 Aralık", okuma: "2 dk" },
      { baslik: "Fırlatma aracı motorunda ateşleme testi", tarih: "3 Aralık", okuma: "4 dk", video: "0:40" }
    ] },
    { ad: "İnsansız Sistemler", ikon: "insansiz", haberler: [
      { baslik: "Sürü otonomisinde ortak arayüz standardı için ilk adım", ozet: "Standardın hangi platformları kapsadığı burada özetlenir.", tarih: "6 Aralık", okuma: "5 dk", dinle: "4 dk" },
      { baslik: "Taktik İHA'da yeni faydalı yük seçeneği", tarih: "5 Aralık", okuma: "2 dk" },
      { baslik: "Kamikaze İHA için seri üretim kararı", tarih: "5 Aralık", okuma: "3 dk", video: "1:15" },
      { baslik: "İnsansız savaş uçağında uçuş zarfı genişliyor", tarih: "4 Aralık", okuma: "4 dk" },
      { baslik: "ÖRNEK-1'de yeni test aşaması tamamlandı", tarih: "4 Aralık", okuma: "2 dk" }
    ] },
    { ad: "Dünyadan", ikon: "dunya", haberler: [
      { baslik: "Avrupa'da hava savunma alımlarında on yılın değişimi", ozet: "Bölgedeki tedarik eğilimleri iki satırla anlatılır.", tarih: "5 Aralık", okuma: "5 dk", dinle: "5 dk" },
      { baslik: "Ortak hava savunma alımında yeni katılımcılar", tarih: "5 Aralık", okuma: "3 dk" },
      { baslik: "Asya-Pasifik'te denizaltı programlarına genel bakış", tarih: "4 Aralık", okuma: "5 dk", dinle: "5 dk" },
      { baslik: "Orta Doğu'da insansız sistem tedariklerinde eğilimler", tarih: "4 Aralık", okuma: "4 dk" },
      { baslik: "Amerika kıtasında eğitim uçağı ihalesinde takvim", tarih: "3 Aralık", okuma: "2 dk", video: "1:05" }
    ] }
  ],
  /* Hangar vitrini: sınıf sekmeleri ve her sınıfta ürün listesi. Gerçek ürünlerde yalnızca ad ve tür vardır; rakam ve özellik
     kaynak bağlanınca Envanter kaydından gelir. gercek: true olanlar kullanıcının yüklediği fotoğraftır, diğerleri demo görseldir. */
  hangar: [
    { ad: "Hava", ikon: "ucak", urunler: [
      { ad: "Kızılelma", tur: "İnsansız savaş uçağı", gorsel: "assets/foto/hangar-kizilelma.jpg", gercek: true },
      { ad: "Gökbey", tur: "Genel maksat helikopteri", gorsel: "assets/foto/demo-03.jpg" },
      { ad: "Bayraktar TB2", tur: "Taktik insansız hava aracı", gorsel: "assets/foto/demo-09.jpg" }
    ] },
    { ad: "Kara", ikon: "kara", urunler: [
      { ad: "Altay", tur: "Ana muharebe tankı", gorsel: "assets/foto/hangar-altay.jpg", gercek: true },
      { ad: "Leopard 2A4", tur: "Ana muharebe tankı", gorsel: "assets/foto/demo-05.jpg" },
      { ad: "ÖRNEK-2", tur: "Zırhlı muharebe aracı", gorsel: "assets/foto/demo-11.jpg" }
    ] },
    { ad: "Deniz", ikon: "deniz", urunler: [
      { ad: "TCG Anadolu", tur: "Çok maksatlı amfibi hücum gemisi", gorsel: "assets/foto/hangar-anadolu.jpg", gercek: true },
      { ad: "ÖRNEK-3", tur: "Korvet", gorsel: "assets/foto/demo-10.jpg" }
    ] },
    { ad: "Uzay", ikon: "uzay", urunler: [
      { ad: "ÖRNEK-5", tur: "Gözlem uydusu", gorsel: "assets/foto/demo-12.jpg" },
      { ad: "ÖRNEK-6", tur: "Haberleşme uydusu", gorsel: "assets/foto/demo-01.jpg" }
    ] }
  ],
  urunler: [
    { ad: "ÖRNEK-1", tur: "Taktik insansız hava aracı", uretici: "Örnek Havacılık A.Ş.", durum: "Seri üretim", ozellikler: [["Kanat açıklığı", "12,0", "m"], ["Havada kalış", "24", "saat"]], guncelleme: "2 Ara 2026" },
    { ad: "ÖRNEK-2", tur: "Zırhlı muharebe aracı", uretici: "Örnek Kara Sistemleri A.Ş.", durum: "Test", ozellikler: [["Muharebe ağırlığı", "32", "t"], ["Azami hız", "70", "km/sa"]], guncelleme: "28 Kas 2026" },
    { ad: "ÖRNEK-3", tur: "Korvet", uretici: "Örnek Tersanesi", durum: "Envanterde", ozellikler: [["Boy", "99,5", "m"], ["Deplasman", "2.400", "t"]], guncelleme: "20 Kas 2026" },
    { ad: "ÖRNEK-4", tur: "Savaş uçağı", uretici: "Örnek Havacılık A.Ş.", durum: "Geliştirme", ozellikler: [["Boy", "21,0", "m"], ["Azami hız", "1,8", "Mach"]], guncelleme: "15 Kas 2026" }
  ],
    kareler: [
    { baslik: "ÖRNEK-4 hangardan çıkış töreni", adet: 18 },
    { baslik: "Fuardan ilk gün kareleri", adet: 24 },
    { baslik: "Korvetin denize inişi", adet: 12 },
    { baslik: "Tatbikatta insansız sistemler", adet: 16 },
    { baslik: "Üretim hattında bir gün", adet: 9 }
  ],
  gostergeler: [
    { etiket: "Kasım ihracatı", deger: "740", birim: "milyon dolar", degisim: "Ekime göre +40" },
    { etiket: "Haritadaki ülke", deger: "24", birim: "ülke", degisim: "Bu yıl +3" },
    { etiket: "Takip edilen sözleşme", deger: "118", birim: "sözleşme", degisim: "Bu ay +6" },
    { etiket: "Proje çizelgesi", deger: "16", birim: "program", degisim: "2 yeni kilometre taşı" }
  ],
  ihracat: {
    baslik: "Aylık savunma ve havacılık ihracatı",
    birim: "milyon dolar",
    seri: [["Haz", 520], ["Tem", 610], ["Ağu", 480], ["Eyl", 655], ["Eki", 700], ["Kas", 740]],
    guncelleme: "1 Ara 2026",
    kaynak: "Kaynak: Milli Müdafaa Veri"
  },
  /* İhracat Haritası kayıtları: gerçek ülke veya ürün kaydı içermez. */
  haritaIsaretleri: [
    { ad: "Örnek kayıt 1", bolge: "Orta Doğu", enlem: 25, boylam: 50, durum: "Kullanımda", urun: "ÖRNEK-1" },
    { ad: "Örnek kayıt 2", bolge: "Avrupa", enlem: 50, boylam: 20, durum: "Teslimat", urun: "ÖRNEK-2" },
    { ad: "Örnek kayıt 3", bolge: "Afrika", enlem: 10, boylam: 5, durum: "Anlaşma", urun: "ÖRNEK-1" },
    { ad: "Örnek kayıt 4", bolge: "Asya", enlem: 40, boylam: 65, durum: "Kullanımda", urun: "ÖRNEK-3" },
    { ad: "Örnek kayıt 5", bolge: "Asya", enlem: 0, boylam: 115, durum: "Teslimat", urun: "ÖRNEK-3" },
    { ad: "Örnek kayıt 6", bolge: "Amerika", enlem: -15, boylam: -55, durum: "Anlaşma", urun: "ÖRNEK-4" }
  ],
  haritaMerkez: { ad: "Türkiye", enlem: 39, boylam: 35 },
  /* Savunma Borsası: yerel ve küresel savunma şirketleri. Şirket adları, kodlar ve değerler örnektir; gerçek şirket verisi değildir.
     Gerçek şirketlerin logoları ve verileri borsa veri sağlayıcısı bağlanınca gelir; logo alanı o zamana kadar baş harf gösterir. */
  borsa: {
    saat: "Canlı, 14.30",
    not: "Buradaki bilgiler yatırım tavsiyesi değildir.",
    gruplar: [
      { ad: "Yerel şirketler", endeks: { ad: "Örnek Savunma Endeksi", deger: "8.412,60", degisim: 1.1 }, kalemler: [
        { kod: "ORNK1", ad: "Örnek Havacılık", deger: "142,50", degisim: 1.8, hacim: "1,2 Mr", seri: [4, 5, 4, 6, 7, 6, 8] },
        { kod: "ORNK2", ad: "Örnek Elektronik", deger: "86,20", degisim: -0.6, hacim: "640 Mn", seri: [7, 6, 6, 5, 6, 5, 5] },
        { kod: "ORNK3", ad: "Örnek Tersanesi", deger: "54,75", degisim: 0.4, hacim: "210 Mn", seri: [4, 4, 5, 4, 5, 5, 5] },
        { kod: "ORNK4", ad: "Örnek Yazılım", deger: "31,10", degisim: 2.6, hacim: "95 Mn", seri: [3, 3, 4, 5, 5, 7, 8] },
        { kod: "ORNK5", ad: "Örnek Kara Sistemleri", deger: "212,00", degisim: -1.4, hacim: "480 Mn", seri: [8, 8, 7, 7, 6, 6, 5] },
        { kod: "ORNK6", ad: "Örnek Kompozit", deger: "18,64", degisim: 0.9, hacim: "52 Mn", seri: [4, 5, 5, 5, 6, 6, 6] }
      ] },
      { ad: "Küresel şirketler", endeks: { ad: "Örnek Küresel Savunma Endeksi", deger: "2.154,30", degisim: -0.3 }, kalemler: [
        { kod: "SMPL1", ad: "Örnek Aerospace", deger: "418,10", degisim: 0.9, hacim: "3,4 Mr", seri: [5, 5, 6, 6, 6, 7, 7] },
        { kod: "SMPL2", ad: "Örnek Defence", deger: "73,40", degisim: -1.2, hacim: "1,1 Mr", seri: [7, 7, 6, 6, 5, 5, 4] },
        { kod: "SMPL3", ad: "Örnek Systems", deger: "205,00", degisim: 2.3, hacim: "870 Mn", seri: [3, 4, 4, 5, 6, 7, 8] },
        { kod: "SMPL4", ad: "Örnek Dynamics", deger: "289,75", degisim: 0.2, hacim: "640 Mn", seri: [5, 5, 5, 6, 5, 6, 6] },
        { kod: "SMPL5", ad: "Örnek Naval", deger: "64,05", degisim: -0.8, hacim: "310 Mn", seri: [6, 6, 6, 5, 5, 5, 4] },
        { kod: "SMPL6", ad: "Örnek Electronics", deger: "127,90", degisim: 1.5, hacim: "450 Mn", seri: [4, 4, 5, 6, 6, 7, 7] }
      ] }
    ]
  },
  bulten: {
    secenekler: [{ ad: "Sabah", saat: "07.00" }, { ad: "Akşam", saat: "19.00" }, { ad: "Haftalık", saat: "Pazar 10.00" }]
  },
  altNot: "Milli Müdafaa bağımsız bir yayındır; resmî kurum yayını değildir. Sitedeki içerikler izin alınmadan kopyalanamaz ve yeniden yayımlanamaz.",
  veriSatirlari: [
    { baslik: "İhracat Verileri", deger: "740", birim: "milyon dolar, Kasım" },
    { baslik: "Sözleşme Takibi", deger: "118", birim: "açıklanan sözleşme" },
    { baslik: "Proje Çizelgeleri", deger: "16", birim: "takip edilen program" },
    { baslik: "Sıralamalar", deger: "2", birim: "uluslararası liste" }
  ],
  etkinlikler: [
    { iso: "2026-12-18", gun: "18", ay: "Aralık", ad: "Örnek Teslimat Töreni", tur: "Tören", sehir: "Ankara", ulke: "Türkiye", kosul: "Davetli" },
    { iso: "2027-01-14", gun: "14", ay: "Ocak", ad: "Örnek Savunma Teknolojileri Zirvesi", tur: "Zirve", sehir: "Ankara", ulke: "Türkiye", kosul: "Sektöre özel" },
    { iso: "2027-02-09", gun: "09", ay: "Şubat", ad: "Örnek Uluslararası Savunma Fuarı", tur: "Fuar", sehir: "Abu Dabi", ulke: "Birleşik Arap Emirlikleri", kosul: "Sektöre özel" },
    { iso: "2027-03-21", gun: "21", ay: "Mart", ad: "Örnek Kariyer Günleri", tur: "Kariyer", sehir: "İstanbul", ulke: "Türkiye", kosul: "Halka açık" },
    { iso: "2027-04-06", gun: "06", ay: "Nisan", ad: "Örnek Öğrenci Roket Yarışması", tur: "Yarışma", sehir: "Aksaray", ulke: "Türkiye", kosul: "Halka açık" },
    { iso: "2027-05-12", gun: "12", ay: "Mayıs", ad: "Örnek Savunma Fuarı", tur: "Fuar", sehir: "İstanbul", ulke: "Türkiye", kosul: "Halk günü 15 Mayıs" },
    { iso: "2027-06-14", gun: "14", ay: "Haziran", ad: "Örnek Havacılık ve Uzay Fuarı", tur: "Fuar", sehir: "Paris", ulke: "Fransa", kosul: "Sektöre özel" },
    { iso: "2027-09-07", gun: "07", ay: "Eylül", ad: "Örnek Savunma ve Güvenlik Zirvesi", tur: "Zirve", sehir: "Londra", ulke: "Birleşik Krallık", kosul: "Sektöre özel" },
    { iso: "2027-09-15", gun: "15", ay: "Eylül", ad: "Örnek İnsansız Sistemler Yarışması finali", tur: "Yarışma", sehir: "Eskişehir", ulke: "Türkiye", kosul: "Halka açık" },
    { iso: "2027-03-06", gun: "06", ay: "Mart", ad: "Milli Müdafaa Ödülleri 2026 Töreni", tur: "Tören", sehir: "Ankara", ulke: "Türkiye", kosul: "Davetli", odul: true }
  ],
  etkinlikTurleri: ["Tümü", "Fuar", "Zirve", "Yarışma", "Kariyer", "Tören"],
  podcast: [
    { no: 24, dinlenme: 12400, dizi: "Müdafaa Sohbetleri", baslik: "Test pilotluğu nedir, nasıl olunur", konuk: "Örnek Konuk, test pilotu", sure: "38 dk" },
    { no: 23, dinlenme: 17100, dizi: "Müdafaa Sohbetleri", baslik: "Bir fırkateyn kaç yılda inşa edilir", konuk: "Örnek Konuk, gemi inşa mühendisi", sure: "42 dk" },
    { no: 22, dinlenme: 8300, dizi: "Müdafaa Sohbetleri", baslik: "Bir fuar standı nasıl hazırlanır", konuk: "Örnek Konuk, etkinlik yöneticisi", sure: "29 dk" },
    { no: 12, dinlenme: 9600, dizi: "Mühendisin Çantası", baslik: "Radar mühendisinin çantasında ne var", konuk: "Örnek Konuk, sistem mühendisi", sure: "31 dk" },
    { no: 11, dinlenme: 7200, dizi: "Mühendisin Çantası", baslik: "Aviyonik mühendisinin bir günü", konuk: "Örnek Konuk, aviyonik mühendisi", sure: "34 dk" },
    { no: 7, dinlenme: 6400, dizi: "Genç Müdafaa Hattı", baslik: "Öğrenci takımından sektöre", konuk: "Örnek Takım kaptanı", sure: "27 dk" }
  ],
  gununOzeti: ["Bir insansız hava aracı programında yeni test aşaması duyuruldu.", "Aylık savunma ve havacılık ihracat verisi açıklandı.", "Bahar dönemi fuar takvimi kesinleşti.", "ÖRNEK-3 korvetinin deniz kabul testleri sürüyor.", "Yeni nesil arama radarı ilk kez sergilenecek."],
  ozetKartlari: [
    { kategori: "İnsansız Sistemler", ikon: "insansiz", metin: "Bir insansız hava aracı programında yeni test aşaması duyuruldu.", gorsel: "assets/foto/demo-01.jpg" },
    { kategori: "İhracat", ikon: "grafik", metin: "Aylık savunma ve havacılık ihracat verisi açıklandı.", gorsel: "assets/foto/demo-03.jpg" },
    { kategori: "Etkinlikler", ikon: "takvim", metin: "Bahar dönemi fuar takvimi kesinleşti.", gorsel: "assets/foto/demo-02.jpg" },
    { kategori: "Deniz", ikon: "deniz", metin: "ÖRNEK-3 korvetinin deniz kabul testleri sürüyor.", gorsel: "assets/foto/demo-10.jpg" },
    { kategori: "Elektronik ve Radar", ikon: "yayin", metin: "Yeni nesil arama radarı ilk kez sergilenecek.", gorsel: "assets/foto/demo-12.jpg" }
  ],
  firmalar: [
    { ad: "Örnek Havacılık A.Ş.", tur: "Ana yüklenici", dogrulanmis: true },
    { ad: "Örnek Elektronik Ltd.", tur: "KOBİ", dogrulanmis: true },
    { ad: "Örnek Kompozit", tur: "Girişim", dogrulanmis: false },
    { ad: "Örnek Savunma Kümesi", tur: "Küme", dogrulanmis: true },
    { ad: "Örnek Tersanesi", tur: "Ana yüklenici", dogrulanmis: true },
    { ad: "Örnek Kara Sistemleri A.Ş.", tur: "Ana yüklenici", dogrulanmis: true },
    { ad: "Örnek Yazılım", tur: "Girişim", dogrulanmis: false },
    { ad: "Örnek Test Merkezi", tur: "Kurum", dogrulanmis: true }
  ],
  dosyalar: [
    { baslik: "Bir fırkateyn nasıl inşa edilir", metin: "Sac kesiminden deniz kabul testine dokuz aşama." },
    { baslik: "İhracat lisansı süreci", metin: "Bir ürünün yurt dışına çıkışı hangi adımlardan geçer." },
    { baslik: "Radar nasıl görür", metin: "Darbe, yankı ve ekrandaki nokta." },
    { baslik: "İHA sınıfları", metin: "Taktik, operatif ve stratejik ayrımı ne anlama gelir." },
    { baslik: "Offset nedir", metin: "Savunma alımlarında sanayi katılımı ve geri dönüş." },
    { baslik: "Test ve kalifikasyon", metin: "Bir sistem envantere girmeden önce neleri kanıtlar." }
  ],
  /* Sektöre İlk Adım: sıralı yol haritası. Adım adları taslaktır. */
  akademi: [
    { adim: "Keşfet", ikon: "ara", baslik: "Meslek Atlası", metin: "Bir üründe hangi meslekler çalışır, hangi bölümden gelinir?", gorsel: "assets/foto/demo-09.jpg" },
    { adim: "Öğren", ikon: "dosya", baslik: "SS Sözlüğü", metin: "Sektörün kısaltmaları ve terimleri, sade anlatımla.", gorsel: "assets/foto/demo-12.jpg" },
    { adim: "Katıl", ikon: "insansiz", baslik: "Öğrenci Takımları", metin: "Takımını tanıt, yarışmalara hazırlan, sponsor bul.", gorsel: "assets/foto/demo-11.jpg" },
    { adim: "Başvur", ikon: "akademi", baslik: "Programlar ve Burslar", metin: "Staj, burs ve yetenek programlarının açık başvuruları tek listede.", gorsel: "assets/foto/demo-10.jpg" }
  ],
  dunyadan: [
    { kategori: "Avrupa", baslik: "Ortak hava savunma alımında yeni katılımcılar", tarih: "5 Aralık", okuma: "3 dk" },
    { kategori: "Asya-Pasifik", baslik: "Denizaltı programlarına genel bakış", tarih: "4 Aralık", okuma: "5 dk", dinle: "5 dk" },
    { kategori: "Orta Doğu", baslik: "Bölgedeki insansız sistem tedariklerinde eğilimler", tarih: "4 Aralık", okuma: "4 dk" },
    { kategori: "Amerika", baslik: "Yeni nesil eğitim uçağı ihalesinde takvim", tarih: "3 Aralık", okuma: "2 dk" }
  ],
  kisaVideo: [
    { baslik: "Radar nasıl görür", sure: "1:00" },
    { baslik: "Bir İHA nasıl kalkar", sure: "0:58" },
    { baslik: "Korvet ile fırkateyn farkı", sure: "1:00" },
    { baslik: "Elektronik harp nedir", sure: "0:55" },
    { baslik: "Zırh nasıl korur", sure: "1:00" },
    { baslik: "Uydu yörüngeleri", sure: "0:59" }
  ],
  infografik: [
    { baslik: "Bir fırkateynin bölümleri", kaynak: "Kaynak: üretici yayını" },
    { baslik: "On yılda ihracat serisi", kaynak: "Kaynak: resmî veri" },
    { baslik: "İHA sınıfları yan yana", kaynak: "Kaynak: envanter kayıtları" },
    { baslik: "Bir projenin kilometre taşları", kaynak: "Kaynak: resmî açıklamalar" }
  ],
  hafiza: { gorsel: "assets/foto/demo-07.jpg", baslik: "İlk yerli tasarım uçağın tanıtımı", metin: "Türk havacılık tarihinin dönüm noktalarından biri; tasarımdan ilk uçuşa uzanan hikâye." },
  /* Bugün tarihte: ana sayfadaki kutu ve Müdafaa Hafızası panosu bu kayıtlardan beslenir (ay-gün anahtarı) */
  tarihteBugun: [
    { gun: "12-02", yil: "1930'lar", baslik: "Örnek İlk Proje 1 hangardan çıktı", metin: "Tasarımdan ilk teste uzanan sürecin ilk adımı; belgeler arşivde.", gorsel: "assets/foto/demo-07.jpg", olay: "o-ilk-proje" },
    { gun: "12-06", yil: "1970'ler", baslik: "Örnek İlk Proje 3 denize indirildi", metin: "Yerli tasarım tekne için ilk deniz denemeleri.", gorsel: "assets/foto/demo-11.jpg", olay: "o-tekne" },
    { gun: "12-08", yil: "1920'ler", baslik: "İlk yerli tasarım uçağın tanıtımı", metin: "Türk havacılık tarihinin dönüm noktalarından biri; tasarımdan ilk uçuşa uzanan hikâye.", gorsel: "assets/foto/demo-07.jpg", olay: "vecihi" },
    { gun: "12-11", yil: "1980'ler", baslik: "Örnek Öncü 3 test merkezini açtı", metin: "Yerli ölçüm altyapısının kurulduğu gün.", gorsel: "assets/foto/demo-09.jpg", olay: "o-test" },
    { gun: "12-15", yil: "2000'ler", baslik: "Örnek İlk Proje 5 ilk atışını yaptı", metin: "Roket programında ilk başarılı atış denemesi.", gorsel: "assets/foto/demo-12.jpg", olay: "o-roket" }
  ],
  oduller: { durum: "Başvuru açık", yil: "2026", metin: "Beş kategoride başvurular alınıyor; ölçütler ve jüri süreci açık biçimde yayımlanır.", kategoriler: ["Yılın KOBİ'si", "Yılın Genç Mühendisi", "Yılın Öğrenci Takımı", "Yılın İhracat Başarısı", "Yılın Yeni Ürünü"] },
  kurumsal: ["Hakkımızda", "Künye", "Yayın İlkeleri", "Düzeltme Bildir", "İletişim", "Reklam ve Sponsorluk"],
  yasal: ["Kullanım Koşulları", "Gizlilik ve KVKK", "Aydınlatma Metni", "Çerez Politikası"]
};

/* Demo görseller: konuyla ilgisi olmayan stok kareler, yalnızca yerleşimi göstermek için.
   Gerçek fotoğraf geldiğinde ilgili kayda gorsel ve telif alanı yazılır; bu atama o kaydı atlar. */
(function (D) {
  var sira = 0;
  var listeler = { etkinlikler: D.etkinlikler, manset: D.manset, digerManset: D.digerManset, gundem: D.gundem, dunyadan: D.dunyadan, kareler: D.kareler, urunler: D.urunler, kisaVideo: D.kisaVideo, infografik: D.infografik, podcast: D.podcast };
  D.haberSekmeleri.forEach(function (s, i) { listeler["sekme" + i] = s.haberler; });
  /* Kimlikler: ayrıntı sayfalarının adresinde kullanılır (haber.html?id=…). Canlıda kayıt kimliği backend'den gelir. */
  D.firmalar.forEach(function (k, n) { k.id = "f" + (n + 1); });
  D.etkinlikler.forEach(function (k, n) { k.id = "e" + (n + 1); });
  D.urunler.forEach(function (k, n) { k.id = "u" + (n + 1); });
  var haberNo = 0;
  D.manset.concat(D.digerManset).forEach(function (k) { haberNo += 1; k.id = "h" + haberNo; });
  D.haberSekmeleri.forEach(function (s) { s.haberler.forEach(function (k) { haberNo += 1; k.id = "h" + haberNo; }); });
  Object.keys(listeler).forEach(function (liste) {
    listeler[liste].forEach(function (kayit) {
      /* Örnek okunma verisi: gerçek sayılar istatistik servisinden gelir. */
      if (kayit.goruntulenme === undefined && ["urunler", "podcast", "etkinlikler"].indexOf(liste) === -1) { kayit.goruntulenme = 800 + ((sira * 937) % 9200); }
      if (!kayit.okuma && (liste === "digerManset")) { kayit.okuma = (2 + sira % 4) + " dk"; }
      if (!kayit.gorsel) {
        sira += 1;
        kayit.gorsel = "assets/foto/demo-" + ("0" + ((sira - 1) % 16 + 1)).slice(-2) + ".jpg";
      }
    });
  });
})(window.MM_DATA);
