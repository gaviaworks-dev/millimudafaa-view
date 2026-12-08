/* İç sayfalar. Ortak iskelet (üst alan, menü, arama, spiker, alt bölüm) render.js'te kurulur; burada sayfaya özel içerik çizilir.
   Tüm metinler textContent ile yazılır. Bölüm seçimi adres çubuğundaki ?bolum= değeriyle taşınır, ayrıntı sayfaları ?id= okur. */
(function () {
  "use strict";
  var M = window.MM, S = window.MM_SAYFALAR;
  if (!M || !S || M.SAYFA === "ana") { return; }
  var D = M.D, el = M.el, ikon = M.ikon, bag = M.bag, slug = M.slug, norm = M.norm, kok = M.byId("sayfa-kok");
  var P = new URLSearchParams(window.location.search);
  function ik(ad, cls) { return el("span", { class: cls || "ikon" }, [ikon(ad)]); }
  function demo(n) { return "assets/foto/demo-" + ("0" + (((n - 1) % 16) + 1)).slice(-2) + ".jpg"; }
  function okBag(metin, url, cls) { return el("a", { class: cls || "hap hap--ikon", href: url }, [el("span", { text: metin }), ik("sag")]); }
  var tumModuller = D.moduller.concat(D.ustSerit, [{ ad: "Harita", ikon: "dunya", hedef: "harita", ust: "veri", tanim: "Türkiye'den dünyaya savunma sanayii." }]);
  function modul(anahtar) { return tumModuller.filter(function (m) { return m.hedef === anahtar; })[0]; }

  /* ───────── Ortak parçalar ───────── */
  /* Sayfa başlığı: iz sürme, ikon, H1, tanım; arkada sabit görsel */
  /* Üst alan: her sayfada aynı yapı. Görselin üstünde sayfa yolu, kısa açıklama satırı ve başlık; beyaz sayfa üstüne kayar. */
  var UST_ETIKET = { envanter: "Türk ve dünya savunma ürünleri", hangar: "Yerli platformların sergi salonu", firmalar: "Sektördeki firmalar tek rehberde", etkinlikler: "Fuar, zirve, yarışma ve törenler", medya: "Video, podcast, infografik ve dergi", akademi: "Sektöre giden yol", hafiza: "Türk savunma sanayisinin yüz yılı", veri: "Sektörün rakamları ve haritası", harita: "Türkiye'den dünyaya savunma sanayii", oduller: "Yılın listesi ve ödüller", gundem: "Savunma sanayisinden günün haberleri" };
  var UST_GORSEL = { envanter: "altay", hangar: "kizilelma", firmalar: "anadolu", etkinlikler: "kizilelma", takvim: "kizilelma", medya: "anadolu", akademi: "kizilelma", hafiza: "altay", veri: "anadolu", harita: "kizilelma", oduller: "kizilelma", gundem: "kizilelma" };
  function ustAlan(o) {
    var ic = el("div", { class: "kap lh__ic" }, [
      el("div", { class: "lh__ust" }, [el("nav", { class: "iz lh__iz", "aria-label": "Sayfa yolu" }, [el("ol", {}, [el("li", {}, [el("a", { href: "index.html", "aria-label": "Ana sayfa", class: "lh__ev" }, [ik("ev")])])].concat((o.yol || []).map(function (k) { return el("li", {}, [k[1] ? bag(k[0], k[1]) : el("span", { "aria-current": "page", text: k[0] })]); })))])]),
      o.etiket ? el("p", { class: "lh__etiket", text: o.etiket }) : null,
      el("h1", { class: "lh__baslik" + (o.etiket ? "" : " lh__baslik--tek"), text: o.baslik }),
      o.metin ? el("p", { class: "lh__metin", text: o.metin }) : null
    ]);
    var sec = el("section", { class: "lh lh--detay" }, [el("img", { class: "lh__fon", src: "assets/foto/hangar-" + (UST_GORSEL[o.anahtar] || "anadolu") + ".jpg", alt: "" }), ic]);
    kok.appendChild(sec);
    document.title = o.baslik + " | Milli Müdafaa";
    return sec;
  }
  function kahraman(o) { return ustAlan({ yol: o.iz, etiket: o.ust || "", baslik: o.baslik, metin: o.metin, anahtar: o.ikon }); }
  function bolum(cls) { var k = el("div", { class: "kap" }); kok.appendChild(el("section", { class: "bolum " + (cls || "") }, [k])); return k; }
  function altBaslik(metin, ikonAd) { return el("div", { class: "bolum__bas" }, [el("div", { class: "bolum__ad" }, [ik(ikonAd || "dosya", "rozet-ikon"), el("div", {}, [el("h2", { text: metin })])])]); }
  function giris(metin) { return metin ? el("p", { class: "sayfa-giris", text: metin }) : null; }
  function bos(metin) { return el("p", { class: "bos", text: metin }); }

  /* Kart ızgarası: görselli, ikonlu ya da dikey kapaklı */
  function kartlar(ogeler, gorunum) {
    if (gorunum === "ikon") {
      return el("ul", { class: "adimlar adimlar--sabit" }, ogeler.map(function (o) {
        return el("li", {}, [el("article", { class: "adim" }, [el("span", { class: "adim__iz", "aria-hidden": "true" }, [ikon(o.ikon || "dosya")]), ik(o.ikon || "dosya", "adim__ikon"), o.ust ? el("p", { class: "adim__ust", text: o.ust }) : null, el("h3", {}, [o.url ? bag(o.baslik, o.url) : el("span", { text: o.baslik })]), el("p", { class: "adim__metin", text: o.metin })])]);
      }));
    }
    return el("ul", { class: "izgara izgara--sayfa" + (gorunum === "dikey" ? " izgara--dikey" : "") }, ogeler.map(function (o, n) {
      return el("li", {}, [el("article", { class: "kart kart--sayfa" }, [
        el("div", { class: "foto " + (gorunum === "dikey" ? "foto--kapakdik" : "foto--kare43") }, [el("img", { src: o.gorsel || demo(n + 1), alt: "", loading: "lazy" }), o.sure ? el("span", { class: "foto__medya" }, [el("span", { class: "rozet-cam" }, [ik("oynat"), el("span", { class: "rakam", text: o.sure })])]) : null]),
        el("div", { class: "kart__govde" }, [o.ust ? el("p", { class: "etiket", text: o.ust }) : null, el("h3", {}, [o.url ? bag(o.baslik, o.url) : el("span", { text: o.baslik })]), o.metin ? el("p", { class: "kaynak", text: o.metin }) : null])
      ])]);
    }));
  }
  /* Satır listesi */
  function satirlar(ogeler) {
    return el("ul", { class: "satirlar" }, ogeler.map(function (o) {
      var ic = [el("span", { class: "satir__ust", text: o.ust || "" }), el("span", { class: "satir__govde" }, [el("span", { class: "satir__baslik", text: o.baslik }), o.alt ? el("span", { class: "satir__alt", text: o.alt }) : null]), o.sag ? el("span", { class: "etiket satir__sag", text: o.sag }) : null];
      return el("li", {}, [o.url ? el("a", { class: "satir", href: o.url }, ic.concat([ik("sag", "ikon satir__ok")])) : el("div", { class: "satir" }, ic)]);
    }));
  }
  /* Tablo: dar ekranda yana kayar */
  function tablo(basliklar, veriler, kaynak) {
    return el("div", { class: "tablo-kutu" }, [
      el("div", { class: "tablo-kay", tabindex: "0", role: "region", "aria-label": "Tablo" }, [el("table", { class: "tablo" }, [
        el("thead", {}, [el("tr", {}, basliklar.map(function (b) { return el("th", { scope: "col", text: b }); }))]),
        el("tbody", {}, veriler.map(function (s) { return el("tr", {}, s.map(function (h, n) { return n === 0 ? el("th", { scope: "row", text: h }) : el("td", { class: /^[+−\d%.,\s]+$/.test(h) ? "rakam" : "", text: h }); })); }))
      ])]),
      kaynak ? el("p", { class: "kaynak", text: kaynak }) : null
    ]);
  }
  /* Metin blokları: ["h", başlık], ["p", paragraf], ["l", [maddeler]] */
  function metinBlok(bloklar) {
    return el("div", { class: "metin" }, bloklar.map(function (b) {
      return b[0] === "h" ? el("h2", { text: b[1] }) : b[0] === "l" ? el("ul", {}, b[1].map(function (m) { return el("li", { text: m }); })) : el("p", { text: b[1] });
    }));
  }
  /* Zaman çizelgesi */
  function zaman(ogeler) {
    return el("ol", { class: "zaman" }, ogeler.map(function (o) { return el("li", { class: "zaman__oge" }, [el("p", { class: "zaman__donem rakam", text: o[0] }), el("div", { class: "zaman__kart" }, [el("h3", { text: o[1] }), el("p", { text: o[2] })])]); }));
  }
  /* Numaralı adımlar (gerçek sıra) */
  function adimlar(ogeler) {
    return el("ol", { class: "sirali" }, ogeler.map(function (o, n) { return el("li", {}, [el("span", { class: "sirali__no rakam", "aria-hidden": "true", text: String(n + 1) }), el("div", {}, [el("h3", { text: o[0] }), el("p", { text: o[1] })])]); }));
  }
  /* Açık form: üyelik gerekmez. İstemci doğrulaması yardımcıdır; asıl doğrulama backend'de yapılır. */
  var formNo = 0;
  function form(anahtar) {
    var f = S.formlar[anahtar]; formNo += 1;
    var durum = el("p", { class: "form__durum", role: "status", "aria-live": "polite" });
    var alanlar = f.alanlar.map(function (a) {
      var id = "f" + formNo + "-" + a[0], giris;
      if (a[2] === "select") { giris = el("select", { id: id, name: a[0] }, [el("option", { value: "", text: "Seç" })].concat(a[3].map(function (s) { return el("option", { value: s, text: s }); }))); }
      else if (a[2] === "textarea") { giris = el("textarea", { id: id, name: a[0], rows: "4", maxlength: String(a[3]) }); }
      else { giris = el("input", { id: id, name: a[0], type: a[2], maxlength: String(a[3]), autocomplete: a[2] === "email" ? "email" : "off" }); }
      if (a[4]) { giris.setAttribute("required", ""); giris.setAttribute("aria-required", "true"); }
      return { a: a, giris: giris, kutu: el("div", { class: "form__alan" + (a[2] === "textarea" ? " form__alan--genis" : "") }, [el("label", { for: id }, [el("span", { text: a[1] }), a[4] ? null : el("span", { class: "form__secmeli", text: " (isteğe bağlı)" })]), giris]) };
    });
    var uye = M.hesap && M.hesap.oku(); if (uye) { alanlar.forEach(function (x) { if (x.a[2] === "email") { x.giris.value = uye.eposta; } else if (/^(ad|yetkili)$/.test(x.a[0]) && /soyad/i.test(x.a[1])) { x.giris.value = uye.ad; } }); }
    var onay = el("input", { type: "checkbox", id: "f" + formNo + "-onay" });
    var kutu = el("form", { class: "form", novalidate: "" }, [
      giris(f.giris),
      el("div", { class: "form__izgara" }, alanlar.map(function (x) { return x.kutu; })),
      el("label", { class: "form__onay", for: onay.id }, [onay, el("span", {}, [el("span", { text: "Aydınlatma Metni'ni okudum; " }), bag("metni aç", "metin.html?s=aydinlatma-metni")])]),
      el("div", { class: "form__alt" }, [el("button", { class: "hap hap--dolu", type: "submit", text: f.dugme }), durum])
    ]);
    kutu.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var hata = null;
      alanlar.forEach(function (x) {
        var d = x.giris.value.trim(), kotu = (x.a[4] && !d) || (d && x.a[2] === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d)) || (d && x.a[2] === "url" && !/^https?:\/\/[^\s]+\.[^\s]+$/.test(d));
        x.giris.setAttribute("aria-invalid", kotu ? "true" : "false");
        if (kotu && !hata) { hata = x; }
      });
      durum.className = "form__durum " + (hata || !onay.checked ? "form__durum--hata" : "form__durum--tamam");
      if (hata) { durum.textContent = hata.a[1] + " alanını kontrol et" + (hata.a[2] === "url" ? "; adres https:// ile başlamalı." : "."); hata.giris.focus(); return; }
      if (!onay.checked) { durum.textContent = "Devam etmek için onay kutusunu işaretle."; onay.focus(); return; }
      durum.textContent = f.basari;
      /* Üye ise başvuru hesabına işlenir ve durumu Hesabım > Başvurularım'dan izlenir; misafire üyelik önerilir */
      var ilk = alanlar.filter(function (x) { return x.a[2] !== "select" && x.giris.value.trim(); })[0], no = (anahtar === "etkinlik" ? "ET" : anahtar === "firma" ? "FR" : "BS") + "-" + new Date().getFullYear() + "-" + String(Math.floor(1000 + Math.random() * 9000));
      if (M.hesap && M.hesap.girisli()) { M.hesap.basvuruEkle({ no: no, tur: ({ firma: "Firma önerisi", etkinlik: "Etkinlik önerisi", temsilci: "Kampüs temsilcisi başvurusu", odul: "Ödül adaylığı", duzeltme: "Düzeltme bildirimi", iletisim: "İletişim mesajı", reklam: "Reklam talebi" })[anahtar] || "Başvuru", ad: ilk ? ilk.giris.value.trim().slice(0, 80) : "", tarih: new Date().toISOString().slice(0, 10), durum: "Alındı" }); durum.replaceChildren(el("span", { text: f.basari + " Takip numaran " + no + ". " }), bag("Başvurularım", "hesap.html?bolum=basvurularim")); }
      else if (M.hesap) { durum.replaceChildren(el("span", { text: f.basari + " Başvurunun durumunu izlemek için " }), bag("üye ol", "giris.html?sekme=uye-ol&donus=" + encodeURIComponent("hesap.html?bolum=basvurularim")), el("span", { text: "." })); }
      kutu.reset();
    });
    return kutu;
  }

  /* Sekmeli modül sayfası: başlığın altında bölüm şeridi; seçim adres çubuğuna yazılır */
  /* Özgün sayfa kapağı: her modül kendi kapağını çizer. Ortak olan yalnızca iz sürme ve tek H1'dir. */
  function ozelKapak(cls, m) {
    ustAlan({ yol: [[m.ad]], etiket: UST_ETIKET[m.hedef] || "", baslik: m.ad, anahtar: m.hedef });
    var k = el("div", { class: "kap ok__ic" });
    kok.appendChild(el("section", { class: "ok ok--" + cls }, [k]));
    return k;
  }
  /* Sayfa başlığı üst alanda durur; kapaklarda yalnızca ikon ve kısa açıklama kalır */
  function baslik1(m, ek) { return el("div", { class: "ok__bas" }, [ik(m.ikon, "rozet-ikon"), el("p", { class: "ok__alt ok__alt--tek", text: ek || m.tanim })]); }
  function sekmeliSayfa(anahtar, bolumler) {
    /* Sekme şeridi yok: görselli üst alan ve altında beyaz sayfa. Alt bölümler kendi adresinde (?bolum=…) açılır. */
    var m = modul(anahtar), dosya = M.adres(anahtar), istenen = P.get("bolum"), n = 0;
    bolumler.forEach(function (b, i) { if (slug(b.ad) === istenen || b.es === istenen) { n = i; } });
    var on = m.ust ? [[modul(m.ust).ad, M.adres(m.ust)]] : [];
    if (n === 0) { ustAlan({ yol: on.concat([[m.ad]]), etiket: UST_ETIKET[anahtar] || "", baslik: m.ad, anahtar: anahtar }); }
    else { ustAlan({ yol: on.concat([[m.ad, dosya], [bolumler[n].ad]]), etiket: m.ad, baslik: bolumler[n].ad, anahtar: anahtar }); }
    var pano = el("div", { class: "sayfa-pano", id: "sayfa-pano" }, [el("h2", { class: n === 0 ? "sayfa-pano__baslik" : "gorunmez", text: bolumler[n].ad })]);
    bolum("bolum--sayfa").appendChild(pano);
    API.n = n; API.pano = pano; API.sec = function (i) { window.location.href = dosya + "?bolum=" + slug(bolumler[i].ad); };
    bolumler[n].ciz(pano);
    M.baglantilar();
    return { sec: API.sec, pano: pano };
  }
  var API = { n: 0, sec: function () {}, pano: null };
  function sekmeyeGit(n) { API.sec(n); }
  function sekmeDugme(metin, n, cls) { var d = el("button", { type: "button", class: cls || "hap hap--ikon" }, [el("span", { text: metin }), ik("sag")]); d.addEventListener("click", function () { sekmeyeGit(n); }); return d; }
  function B(ad, ciz, es) { return { ad: ad, ciz: ciz, es: es }; }
  function ekle(host) { for (var i = 1; i < arguments.length; i += 1) { if (arguments[i]) { host.appendChild(arguments[i]); } } }

  /* Süzgeç çubuğu: arama kutusu ve seçenek düğmeleri */
  function suzgec(o) {
    var kutu = o.arama ? el("input", { type: "search", class: "suzgec__ara", placeholder: o.arama, maxlength: "60", "aria-label": o.arama }) : null;
    var secili = 0;
    var dugmeler = (o.secenekler || []).map(function (s, n) {
      var d = el("button", { type: "button", class: "suzgec__dugme", "aria-pressed": n === 0 ? "true" : "false", text: s });
      d.addEventListener("click", function () { secili = n; dugmeler.forEach(function (x, i) { x.setAttribute("aria-pressed", i === n ? "true" : "false"); }); o.degisti(); });
      return d;
    });
    if (kutu) { kutu.addEventListener("input", function () { o.degisti(); }); }
    var dugum = el("div", { class: "suzgec" }, [kutu ? el("label", { class: "suzgec__kutu" }, [ik("ara"), kutu]) : null, dugmeler.length ? el("div", { class: "suzgec__secenekler", role: "group", "aria-label": o.etiket || "Süzgeç" }, dugmeler) : null]);
    return { dugum: dugum, metin: function () { return kutu ? norm(kutu.value.trim()) : ""; }, secim: function () { return (o.secenekler || [])[secili]; } };
  }
  /* Sayfalama: önceki, sayfa numaraları, sonraki */
  function sayfala(toplam, boy, ciz) {
    var sayfa = 0, adet = Math.max(1, Math.ceil(toplam / boy));
    var nav = el("nav", { class: "sayfalama", "aria-label": "Sayfalar" });
    function yaz() {
      nav.replaceChildren();
      if (adet < 2) { return; }
      function d(metin, n, cls, etiket) { var b = el("button", { type: "button", class: "sayfalama__dugme " + (cls || ""), "aria-label": etiket || "Sayfa " + (n + 1) }, [typeof metin === "string" ? el("span", { text: metin }) : metin]); if (n === sayfa && !cls) { b.setAttribute("aria-current", "page"); } if (n < 0 || n >= adet) { b.disabled = true; } b.addEventListener("click", function () { sayfa = n; ciz(sayfa); yaz(); nav.parentNode.scrollIntoView({ block: "start", behavior: M.azHareket ? "auto" : "smooth" }); }); return b; }
      nav.appendChild(d(ik("sol"), sayfa - 1, "sayfalama__ok", "Önceki sayfa"));
      for (var i = 0; i < adet; i += 1) { nav.appendChild(d(String(i + 1), i)); }
      nav.appendChild(d(ik("sag"), sayfa + 1, "sayfalama__ok", "Sonraki sayfa"));
    }
    yaz();
    return nav;
  }

  /* ───────── Ortak veri ───────── */
  document.body.classList.add("s-" + M.SAYFA);
  var HABERLER = M.tumHaberler().concat(S.ekHaberler);
  var URUNLER = D.urunler.map(function (u) { var e = S.urunEk[u.ad] || ["Hava", "Türkiye"]; u.sinif = u.sinif || e[0]; u.mense = u.mense || e[1]; return u; }).concat(S.dunyaUrunleri.map(function (u, n) { u.id = "d" + (n + 1); u.gorsel = demo(n + 4); return u; }), S.atlasUrunleri(S.envanterAtlasi));
  URUNLER = S.envanterTR.map(function (t, n) { return { id: "t" + (n + 1), ad: t[0], tur: t[1], sinif: t[2], alt: t[3], uretici: t[4], mense: "Türkiye", gorsel: t[5] || demo(n + 5), durum: "", ozellikler: [], guncelleme: "7 Ara 2026", kaynakBekliyor: true }; }).concat(URUNLER);
  URUNLER.forEach(function (u, n) { if (!u.gorsel) { u.gorsel = demo(n + 3); } });
  S.ekFirmalar.forEach(function (ad, n) { D.firmalar.push({ ad: "Örnek " + ad, tur: ["KOBİ", "Girişim", "Ana yüklenici", "KOBİ"][n % 4], dogrulanmis: n % 3 !== 1, id: "f" + (D.firmalar.length + 1) }); });
  D.firmalar.forEach(function (f, n) { f.sehir = S.firmalar.sehirler[n % S.firmalar.sehirler.length]; f.alan = S.firmalar.alanlar[n % S.firmalar.alanlar.length]; });
  function urunKart(u, secim) {
    var kutu = secim ? el("input", { type: "checkbox", class: "urun__sec", "aria-label": u.ad + " karşılaştırmaya ekle" }) : null;
    if (kutu) { kutu.checked = secim.var(u); kutu.addEventListener("change", function () { if (!secim.degis(u, kutu.checked)) { kutu.checked = false; } }); }
    return el("article", { class: "urun" }, [
      el("div", { class: "foto foto--kare43" }, [el("img", { src: u.gorsel || demo(3), alt: "", loading: "lazy" }), el("span", { class: "urun__durum etiket etiket--dolu", text: u.durum })]),
      el("div", { class: "urun__govde" }, [
        el("p", { class: "etiket", text: u.sinif + ", " + u.mense }),
        el("h3", {}, [bag(u.ad, "urun.html?id=" + encodeURIComponent(u.id))]),
        el("p", { class: "urun__tur", text: u.tur }),
        el("dl", { class: "urun__ozellik" }, [].concat.apply([], u.ozellikler.map(function (o) { return [el("dt", { text: o[0] }), el("dd", {}, [el("span", { class: "rakam", text: o[1] }), el("span", { text: " " + o[2] })])]; }))),
        el("p", { class: "kaynak", text: u.uretici + ". Güncelleme: " + u.guncelleme })
      ]),
      kutu ? el("label", { class: "urun__karsilastir" }, [kutu, el("span", { text: "Karşılaştır" })]) : null
    ]);
  }
  function firmaKart(f) {
    return el("a", { class: "firma firma--buyuk", href: "firma.html?id=" + encodeURIComponent(f.id) }, [
      el("span", { class: "firma__logo", "aria-hidden": "true", text: f.ad.replace("Örnek ", "").charAt(0) }),
      el("span", { class: "firma__metin" }, [el("span", { class: "firma__ad", text: f.ad }), el("span", { class: "firma__tur", text: f.tur + ", " + f.sehir }), el("span", { class: "firma__tur", text: f.alan })]),
      f.dogrulanmis ? el("span", { class: "firma__rozet", title: "Doğrulanmış firma" }, [ikon("asker"), el("span", { class: "gorunmez", text: "Doğrulanmış firma" })]) : null
    ]);
  }
  function etkinlikKart(e) {
    var kalan = M.gunFarki(e.iso);
    return el("article", { class: "etkinlik" }, [
      el("div", { class: "etkinlik__gorsel" }, [M.foto(e, "foto--orta", "", true), el("p", { class: "etkinlik__tarih" }, [el("span", { class: "etkinlik__gun rakam", text: e.gun }), el("span", { class: "etkinlik__ay", text: e.ay })]), el("span", { class: "etiket etiket--dolu etkinlik__tur", text: e.tur })]),
      el("div", { class: "etkinlik__govde" }, [el("h3", {}, [bag(e.ad, "etkinlik.html?id=" + encodeURIComponent(e.id))]), el("p", { class: "etkinlik__yer" }, [ik("konum"), el("span", { class: "etkinlik__konum", text: e.sehir + " / " + e.ulke }), el("span", { class: "etkinlik__kosul", text: e.kosul })])]),
      el("p", { class: "etkinlik__sayim" }, [el("span", { class: "etkinlik__sayim-deger rakam", text: String(kalan) }), el("span", { text: "gün kaldı" })])
    ]);
  }
  function haberIzgara(liste) { return el("div", { class: "izgara izgara--sayfa" }, liste.map(function (h) { return M.haberKart(h); })); }
  /* Görsel galerisi: karoya tıklayınca büyük görünüm açılır */
  function galeri(ogeler) {
    var pencere = el("dialog", { class: "isik", "aria-label": "Büyük görsel" }), buyuk = el("img", { alt: "" }), yazi = el("p", { class: "isik__yazi" });
    var kapat = el("button", { type: "button", class: "cekmece__kapat isik__kapat", "aria-label": "Kapat" }, [ik("kapat")]);
    ekle(pencere, kapat, buyuk, yazi);
    kapat.addEventListener("click", function () { pencere.close(); });
    pencere.addEventListener("click", function (ev) { if (ev.target === pencere) { pencere.close(); } });
    return el("div", {}, [el("ul", { class: "foto" }, ogeler.map(function (o, n) {
      var d = el("button", { type: "button", class: "galeri__karo", "aria-label": o.baslik + " görselini büyüt" }, [el("img", { src: o.gorsel || demo(n + 2), alt: "", loading: "lazy" }), el("span", { class: "galeri__yazi" }, [el("span", { class: "galeri__baslik", text: o.baslik }), o.adet ? el("span", { class: "rozet-cam rakam", text: o.adet + " kare" }) : null])]);
      d.addEventListener("click", function () { buyuk.src = o.gorsel || demo(n + 2); buyuk.alt = o.baslik; yazi.textContent = o.baslik; pencere.showModal(); });
      return el("li", {}, [d]);
    })), pencere]);
  }
  function podcastSatir(p, n) {
    return el("article", { class: "pd-satir" }, [el("img", { src: p.gorsel || demo(n + 1), alt: "", loading: "lazy" }), el("div", { class: "pd-satir__govde" }, [el("p", { class: "pdizi", text: p.dizi + ", " + p.no + ". bölüm" }), el("h3", { text: p.baslik }), el("p", { class: "kaynak", text: p.konuk })]), el("div", { class: "pses" }, [el("span", { class: "dalga dalga--pd", "aria-hidden": "true" }, M.dalga(40, 0.1 + (n % 5) * 0.15)), el("span", { class: "pses__sure rakam", text: p.sure })]), el("span", { class: "pd-satir__dinlenme" }, [ik("kulaklik"), el("span", { class: "rakam", text: M.kisaSayi(p.dinlenme) })])]);
  }

  function izYolu(parcalar) { return el("nav", { class: "iz", "aria-label": "Sayfa yolu" }, [el("ol", {}, [el("li", {}, [bag("Ana sayfa", "index.html")])].concat(parcalar.map(function (p) { return el("li", {}, [p[1] ? bag(p[0], p[1]) : el("span", { "aria-current": "page", text: p[0] })]); })))]); }
  /* Yapışık öğeler üst çubuğun gerçek yüksekliğine göre konumlanır */
  function ustOlc() { var u = document.querySelector(".ust"); if (u) { document.documentElement.style.setProperty("--mm-ust-yukseklik", u.offsetHeight + "px"); } }
  ustOlc(); window.addEventListener("resize", ustOlc);
  var KAT_GORSEL = { "Kara": "altay", "Motor ve Güç": "altay", "Deniz": "anadolu", "Tedarik ve İhracat": "anadolu", "İhracat": "anadolu", "Kurumlar": "anadolu", "Dünyadan": "anadolu" };
  function katGorsel(ad) { return "assets/foto/hangar-" + (KAT_GORSEL[ad] || "kizilelma") + ".jpg"; }
  function katAciklama(ad) { return S.haberKategoriAciklama[ad] || "Savunma sanayisinden haberler"; }
  /* Haber kartı: liste sayfasında ve "İlgili haberler"de aynı kart kullanılır */
  function katIkonu(ad) { var i = "gundem"; S.haberKategorileri.forEach(function (c) { if (c[0] === ad) { i = c[1]; } }); return i; }
  function listeKart(x) {
    return el("article", { class: "lkart" }, [
      el("div", { class: "lkart__gorsel" }, [el("img", { src: x.gorsel, alt: "", loading: "lazy" }), el("span", { class: "lcip lcip--kart" }, [ik({ "Röportaj": "mikrofon", "Analiz": "dosya", "Basın Bülteni": "yayin" }[x.kategori] || katIkonu(x.kategori)), el("span", { text: x.kategori })]), x.video ? el("span", { class: "lkart__video rozet-cam" }, [ik("oynat"), el("span", { class: "rakam", text: x.video })]) : null]),
      el("div", { class: "lkart__govde" }, [el("h3", {}, [x.url ? bag(x.baslik, x.url) : M.haberBag(x)]), M.meta(M.okunma(x).filter(function (p) { return p[1]; }).sort(function (a, c) { return (a[0] === "saat" ? 0 : 1) - (c[0] === "saat" ? 0 : 1); })),
        el("div", { class: "lkart__alt" }, [el("span", { class: "lkart__yazar" }, [ik("kisi"), el("span", { text: x.firma ? x.firma.ad : "Milli Müdafaa" })]), el("a", { class: "lkart__dinle", href: "#spiker", "aria-label": x.baslik + " haberini dinle" }, [ik("kulaklik"), el("span", { text: "Dinle" })])])])
    ]);
  }
  /* Röportaj, dosya ve bülten kayıtları: haber kaydıyla aynı alanlar, kendi adresleri */
  function rListe() { return S.gundem.roportajlar.map(function (r, n) { return { id: "r" + (n + 1), baslik: r.baslik, ozet: "Örnek Konuk ile " + r.ust.toLocaleLowerCase("tr") + " gözünden sektör üzerine söyleşi.", kategori: "Röportaj", gorsel: r.gorsel, tarih: (6 - n) + " Aralık", okuma: r.sure, dinle: r.sure, goruntulenme: 4200 - n * 530, url: "roportaj.html?id=r" + (n + 1), unvan: r.ust, alinti: S.roportajAlinti[n] || "" }; }); }
  function dListe() { return D.dosyalar.map(function (d, n) { return { id: "d" + (n + 1), baslik: d.baslik, ozet: d.metin, kategori: "Analiz", gorsel: demo(n + 4), tarih: (6 - n) + " Aralık", okuma: (6 + n) + " dk", dinle: (6 + n) + " dk", goruntulenme: 3100 - n * 340, url: "dosya.html?id=d" + (n + 1), adimlar: S.dosyaAdimlar[n] || [] }; }); }
  function bListe() { return S.gundem.basin.map(function (b, n) { var f = D.firmalar.filter(function (x) { return b.baslik.indexOf(x.ad) === 0; })[0] || D.firmalar[n % D.firmalar.length]; var gun = b.ust.split(" ")[0]; return { id: "b" + (n + 1), baslik: b.baslik, ozet: f.ad + " tarafından yayımlanan basın bülteni.", kategori: "Basın Bülteni", gorsel: demo(n + 2), tarih: gun + " Aralık", tamTarih: b.ust, okuma: "2 dk", dinle: "2 dk", goruntulenme: 900 - n * 90, url: "bulten.html?id=b" + (n + 1), firma: f, konu: b.baslik.replace(f.ad + " ", "").replace(/^\S+ /, function (x) { return x; }) }; }); }
  /* Firma kategorileri: faaliyet alanından türetilir; görselli kutularla gösterilir */
  var FKAT = [["Hava Platformları", "ucak", "assets/foto/hangar-kizilelma.jpg"], ["Kara Platformları", "kara", "assets/foto/hangar-altay.jpg"], ["Deniz Platformları", "deniz", "assets/foto/hangar-anadolu.jpg"], ["Elektronik ve Radar", "yayin", "assets/foto/demo-03.jpg"], ["Yazılım ve Teknoloji", "disli", "assets/foto/demo-05.jpg"], ["Malzeme ve Üretim", "firmalar", "assets/foto/demo-08.jpg"], ["Test ve Mühendislik", "hedef", "assets/foto/demo-11.jpg"], ["Küme ve Kurumlar", "kisi", "assets/foto/demo-14.jpg"]];
  var ALAN_KAT = { "Havacılık": 0, "Kara sistemleri": 1, "Gemi inşa": 2, "Elektronik": 3, "Yazılım": 4, "Kompozit": 5, "Test ve belgelendirme": 6, "Kümelenme": 7 };
  function firmaKat(f) { var n = ALAN_KAT[f.alan]; if (n === undefined) { n = f.ad.length % FKAT.length; } return FKAT[n][0]; }
  function firmaLogo(f, cls) { return el("span", { class: "flogo " + (cls || ""), "aria-hidden": "true" }, [el("span", { class: "flogo__harf", text: f.ad.replace("Örnek ", "").charAt(0) }), el("span", { class: "flogo__ad", text: f.ad.replace("Örnek ", "") })]); }
  /* ───────── Envanter yardımcıları ───────── */
  var SVGNS = "http://www.w3.org/2000/svg";
  function svgEl(tag, a) { var n = document.createElementNS(SVGNS, tag); Object.keys(a || {}).forEach(function (k) { n.setAttribute(k, a[k]); }); return n; }
  /* Menşe bayrağı: Türkiye için ölçülü bayrak çizimi, diğer ülkelerde ülke rozeti */
  function bayrak(ulke, cls) {
    if (ulke === "Türkiye") {
      var s = svgEl("svg", { viewBox: "0 0 1200 800", class: "bayrak__svg", "aria-hidden": "true", focusable: "false" });
      s.appendChild(svgEl("rect", { width: "1200", height: "800", class: "bayrak__zemin" }));
      s.appendChild(svgEl("circle", { cx: "425", cy: "400", r: "200", class: "bayrak__ay" }));
      s.appendChild(svgEl("circle", { cx: "475", cy: "400", r: "160", class: "bayrak__zemin" }));
      s.appendChild(svgEl("polygon", { points: "583.334,400 764.235,458.779 652.431,304.894 652.431,495.106 764.235,341.221", class: "bayrak__ay" }));
      return el("span", { class: "bayrak " + (cls || ""), title: "Türkiye" }, [s]);
    }
    return el("span", { class: "bayrak bayrak--ulke " + (cls || ""), title: ulke }, [ik("dunya")]);
  }
  function mense(u, cls) { return el("span", { class: "mense " + (cls || "") }, [bayrak(u.mense), el("span", { text: u.mense })]); }
  /* Üretici logosu: resmî logo panelden yüklenene kadar baş harfli işaret */
  function ureticiHarf(ad) { var p = ad.replace("Örnek ", "").replace(/A\.Ş\.|Ltd\./g, "").trim().split(/\s+/); return (p.length > 1 && p[1].length > 2 ? p[0].charAt(0) + p[1].charAt(0) : p[0].slice(0, 2)).toLocaleUpperCase("tr"); }
  function ureticiLogo(ad, cls) { return el("span", { class: "ulogo " + (cls || ""), "aria-hidden": "true", text: ureticiHarf(ad) }); }
  function ureticiUrl(ad) { var f = D.firmalar.filter(function (x) { return x.ad === ad; })[0]; return f ? "firma.html?id=" + encodeURIComponent(f.id) : "envanter.html?uretici=" + encodeURIComponent(ad); }
  function sayiKod(t) { var h = 0; for (var i = 0; i < t.length; i += 1) { h = (h * 31 + t.charCodeAt(i)) % 9973; } return h; }
  var DURUM_ADIM = { "Tasarım": 2, "Prototip": 3, "Test": 4, "Seri üretim": 5, "Envanterde": 6 };
  /* Ürün ayrıntısı: örnek ürünlerde kurgu tarihçe ve adet; gerçek ürünlerde kaynak bekleyen alanlar */
  function urunAyrinti(u) {
    if (u.kaynakBekliyor) { return { tarihce: [], adet: null, kullanicilar: [], dagilim: [], ortaklar: [], baslangic: null, ozet: u.ad + ", " + u.uretici + " tarafından geliştirilen " + u.tur.toLocaleLowerCase("tr") + ". Teknik değerler, tarihçe ve envanter bilgisi resmî kaynaklarla doğrulanarak bu sayfaya eklenecek." }; }
    var h = sayiKod(u.id + u.ad), adim = DURUM_ADIM[u.durum] || 3, bas = 2008 + (h % 9), yil = bas;
    var tarihce = S.tarihceAdim.slice(0, adim).map(function (a, n) { if (n) { yil = Math.min(2026, yil + 1 + ((h + n) % 3)); } return { yil: yil, baslik: a[0], metin: a[1], ortak: a[2] }; });
    var adet = u.durum === "Envanterde" ? 12 + (h % 84) : u.durum === "Seri üretim" ? 3 + (h % 18) : 0;
    var birlik = { "Hava": ["Hava unsurları", "Eğitim filoları"], "Kara": ["Kara unsurları", "Jandarma unsurları"], "Deniz": ["Deniz unsurları", "Sahil güvenlik unsurları"] }[u.sinif] || ["Kara unsurları", "Hava unsurları"];
    var ilk = Math.round(adet * (0.55 + (h % 20) / 100));
    var ihrac = (u.durum === "Envanterde" || u.durum === "Seri üretim") && u.mense === "Türkiye" ? h % 4 : 0, kullanicilar = [];
    for (var i = 0; i < ihrac; i += 1) { kullanicilar.push("Örnek Ülke " + (1 + ((h + i * 5) % 12))); }
    var ortaklar = []; tarihce.forEach(function (t) { t.ortak.forEach(function (o) { if (ortaklar.indexOf(o) === -1 && o !== u.uretici) { ortaklar.push(o); } }); });
    return { tarihce: tarihce, adet: adet, kullanicilar: kullanicilar, dagilim: adet ? [[birlik[0], ilk], [birlik[1], adet - ilk]] : [], ortaklar: ortaklar, baslangic: bas,
      ozet: u.ad + ", " + u.uretici + " tarafından geliştirilen " + u.tur.toLocaleLowerCase("tr") + ". " + bas + " yılında başlayan program bugün " + u.durum.toLocaleLowerCase("tr") + " aşamasında; " + (adet ? "envanterde " + adet + " adet bulunuyor." : "envanter teslimatı henüz başlamadı.") };
  }
  /* Veri ve Harita geçişi: iki sayfa tek başlık altında, sayfanın başında yan yana */
  function vhGecis(aktif) {
    return el("nav", { class: "vh", "aria-label": "Veri ve Harita" }, [["veri", "veri.html", "grafik", "Veri", "Rakamlar ve grafikler"], ["harita", "harita.html", "dunya", "Harita", "Türkiye'den dünyaya"]].map(function (x) {
      var at = { class: "vh__d", href: x[1] }; if (x[0] === aktif) { at["aria-current"] = "page"; }
      return el("a", at, [el("span", { class: "vh__ikon" }, [ik(x[2])]), el("span", { class: "vh__metin" }, [el("strong", { text: x[3] }), el("span", { text: x[4] })])]);
    }));
  }
  /* Öneri sayfası: etkinlik ve firma önerileri için ortak konsept. Solda süreç, sağda form */
  function seritOlc() { var s = document.querySelector(".et-serit"); if (s) { document.documentElement.style.setProperty("--mm-serit", s.offsetHeight + "px"); } }
  window.addEventListener("resize", seritOlc);
  function onerSayfa(h, tur) {
    var T = {
      etkinlik: { bas: "Takvimde olmayan bir etkinlik mi var?", alt: "Fuar, zirve, yarışma ya da tören; bilgileri gönder, editör ekibi doğrulayıp takvime eklesin.", gorsel: "assets/foto/hangar-anadolu.jpg", ikon: "takvim", adim: [["Bilgileri gönder", "Etkinliğin adını, tarihini, yerini ve resmî sayfasını yaz."], ["Editör doğrular", "Ekip bilgileri düzenleyenin resmî kaynağından kontrol eder."], ["Takvimde yayımlanır", "Onaylanan etkinlik takvime ve ilgili sayfalara eklenir."]], form: "Etkinlik öneri formu" },
      firma: { bas: "Rehberde görmek istediğin bir firma mı var?", alt: "Savunma sanayisinde çalışan bir firmayı öner; editör ekibi doğrulayıp rehbere eklesin.", gorsel: "assets/foto/hangar-altay.jpg", ikon: "firmalar", adim: [["Firmayı öner", "Firmanın adını, alanını, şehrini ve web sitesini yaz."], ["Editör doğrular", "Ekip firmanın kamuya açık kayıtlarını ve kendisiyle iletişimi kontrol eder."], ["Rehberde yayımlanır", "Onaylanan firma kategorisiyle birlikte rehbere eklenir; logo ve iletişim bilgisi firmadan alınır."]], form: "Firma Öner / Ekle" }
    }[tur];
    ekle(h, el("div", { class: "on" }, [
      el("aside", { class: "on-yan" }, [el("img", { class: "on-yan__fon", src: T.gorsel, alt: "" }), el("span", { class: "on-yan__ikon" }, [ik(T.ikon)]), el("h3", { class: "on-yan__bas", text: T.bas }), el("p", { class: "on-yan__alt", text: T.alt }),
        el("ol", { class: "on-adim" }, T.adim.map(function (a, n) { return el("li", {}, [el("span", { class: "on-adim__no rakam", text: String(n + 1) }), el("span", { class: "on-adim__govde" }, [el("strong", { text: a[0] }), el("span", { text: a[1] })])]); })),
        el("p", { class: "on-yan__not" }, [ik("kilit"), el("span", { text: "Misafir olarak da gönderebilirsin; üyeysen başvurunu Hesabım > Başvurularım bölümünden izlersin. İletişim bilgin yalnızca doğrulama için kullanılır." })])]),
      el("div", { class: "on-form" }, [el("h3", { class: "on-form__bas", text: T.form }), form(tur)])
    ]));
  }
  /* Karşılaştırma seçimi sayfalar arasında taşınır */
  var KIYAS = { oku: function () { try { return JSON.parse(window.sessionStorage.getItem("mm-kiyas") || "[]"); } catch (e) { return []; } }, yaz: function (a) { try { window.sessionStorage.setItem("mm-kiyas", JSON.stringify(a.slice(0, 4))); } catch (e) { /* depolama kapalı */ } } };
  /* Etkinlikler: yaklaşanlar ve geçmiş etkinlikler aynı kayıt yapısında */
  var ET_AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  function etGelecek() { return D.etkinlikler.map(function (e, n) { if (!e.gorsel) { e.gorsel = demo(n + 3); } return e; }).sort(function (a, b) { return a.iso < b.iso ? -1 : 1; }); }
  function etGecmis() { var ISO = ["2026-11-18", "2026-10-07", "2026-09-22", "2026-06-16", "2026-05-05", "2026-03-12"], TUR = ["Fuar", "Zirve", "Yarışma", "Fuar", "Kariyer", "Tören"]; return S.etkinlik.gecmis.map(function (g, n) { var t = new Date(ISO[n]), y = g.alt.split(" / "); return { id: "g" + (n + 1), iso: ISO[n], gun: M.iki(t.getDate()), ay: ET_AY[t.getMonth()], ad: g.baslik, tur: TUR[n], sehir: y[0], ulke: y[1] || "Türkiye", kosul: "Tamamlandı", gorsel: demo(n + 8), gecmis: true }; }); }
  function cokOkunan(n) { return HABERLER.slice().sort(function (a, c) { return c.goruntulenme - a.goruntulenme; }).slice(0, n); }
  function katSayi(ad) { return ad === "Tümü" ? HABERLER.length : HABERLER.filter(function (x) { return x.kategori === ad; }).length; }
  /* Haber satırı: metin solda, küçük görsel sağda */
  function haberSatir(x, cls) {
    return el("article", { class: "hs " + (cls || "") }, [el("div", { class: "hs__metin" }, [el("p", { class: "hs__kat", text: x.kategori }), el("h3", {}, [M.haberBag(x)]), x.ozet ? el("p", { class: "hs__ozet", text: x.ozet }) : null, M.meta(M.okunma(x))]), el("div", { class: "hs__gorsel" }, [el("img", { src: x.gorsel, alt: "", loading: "lazy" }), M.medyaKose(x)])]);
  }
  /* ───────── Sayfalar ───────── */
  var SAYFALAR = {
    gundem: function () {
      var m = modul("gundem");
      /* Haberler tek başına bir sayfadır; özet, röportaj, analiz ve bültenler kendi adresinde açılır. */
      var ALT = {
        "gunun-ozeti": ["Günün Özeti", "mikrofon", "Her gün sektörün beş gelişmesi, beş dakikada.", "Bugünün beş gelişmesi", function (h) {
          ekle(h, giris("Her gün sektörün beş gelişmesi; birer cümle ve birer bağlantıyla. Sesli özet sol alttaki Müdafaa Spiker'dan dinlenir."),
            el("ol", { class: "ozet5__liste ozet5__liste--sayfa" }, D.ozetKartlari.map(function (k, n) { return el("li", {}, [el("div", { class: "ozet5__satir" }, [el("span", { class: "ozet5__no rakam", "aria-hidden": "true", text: M.iki(n + 1) }), ik(k.ikon, "ozet5__ikon"), el("span", { class: "ozet5__govde" }, [el("span", { class: "etiket", text: k.kategori }), el("span", { class: "ozet5__baslik", text: k.metin })]), el("span", { class: "ozet5__dk rakam", text: (n + 1) + ". dk" })])]); })),
            el("p", {}, [el("a", { class: "hap hap--dolu hap--ikon", href: "#spiker" }, [ik("oynat"), el("span", { text: "Sesli dinle" })])]),
            el("h3", { class: "ara-baslik", text: "Özet arşivi" }), satirlar(S.gundem.ozetArsiv));
        }],
        "roportajlar": ["Röportajlar", "mikrofon", "Sektörün içinden isimlerle söyleşiler", "Son röportajlar", roportajSayfa],
        "analiz-ve-dosyalar": ["Analiz ve Dosyalar", "dosya", "Bir konuyu baştan sona anlatan dosyalar", "Dosyalar", function (h) {
          /* Dosya rafı: öne çıkan dosya adımlarıyla açık; diğerleri büyük sıra numaralı kartlar */
          var l = dListe(), d0 = l[0];
          h.appendChild(el("article", { class: "ds-one" }, [el("a", { class: "ds-one__g", href: d0.url }, [el("img", { src: d0.gorsel, alt: "" }), el("span", { class: "ds-one__no rakam", "aria-hidden": "true", text: "01" })]), el("div", { class: "ds-one__govde" }, [el("p", { class: "dosya-kart__ust" }, [ik("dosya"), el("span", { text: d0.adimlar.length + " adım" }), el("span", { class: "dosya-kart__ayrac", "aria-hidden": "true" }), el("span", { text: d0.okuma + " okuma" })]), el("h3", { class: "ds-one__bas" }, [bag(d0.baslik, d0.url)]), el("p", { class: "ds-one__ozet", text: d0.ozet }), el("ol", { class: "ds-one__adimlar" }, d0.adimlar.slice(0, 5).map(function (a, i) { return el("li", {}, [el("span", { class: "rakam", text: String(i + 1) }), el("span", { text: Array.isArray(a) ? a[0] : a })]); })), bag("Dosyayı oku", d0.url, "hap hap--dolu hap--ikon")])]));
          h.appendChild(el("ol", { class: "ds-raf" }, l.slice(1).map(function (d, i) { return el("li", { class: "ds-raf__k" }, [el("img", { class: "ds-raf__g", src: d.gorsel, alt: "", loading: "lazy" }), el("span", { class: "ds-raf__no rakam", "aria-hidden": "true", text: String(i + 2).padStart(2, "0") }), el("p", { class: "dosya-kart__ust" }, [ik("dosya"), el("span", { text: d.adimlar.length + " adım" }), el("span", { class: "dosya-kart__ayrac", "aria-hidden": "true" }), el("span", { text: d.okuma }), el("span", { class: "dosya-kart__ayrac", "aria-hidden": "true" }), el("span", { text: "Dinle " + d.dinle })]), el("h3", { class: "ds-raf__bas" }, [bag(d.baslik, d.url)]), el("p", { class: "ds-raf__ozet", text: d.ozet })]); })));
        }],
        "basin-bultenleri": ["Basın Bültenleri", "yayin", "Firmaların ve kurumların kendi açıklamaları", "Son bültenler", function (h) {
          h.classList.add("pano--orta");
          h.appendChild(el("p", { class: "bt-not" }, [ik("yayin"), el("span", { text: "Bu bölümdeki metinler kurumların kendi açıklamalarıdır; editör haberi değildir. Her bültenin kaynağı açıklamayı yapan kurumdur." })]));
          h.appendChild(el("ul", { class: "bt-liste" }, bListe().map(function (b) { var g = b.tamTarih.split(" "); return el("li", {}, [el("a", { class: "bt-satir", href: b.url }, [el("span", { class: "bt-satir__tarih" }, [el("span", { class: "bt-satir__gun rakam", text: g[0] }), el("span", { class: "bt-satir__ay", text: g[1] + " " + g[2] })]), el("span", { class: "bt-satir__logo", "aria-hidden": "true", text: b.firma.ad.replace("Örnek ", "").charAt(0) }), el("span", { class: "bt-satir__govde" }, [el("span", { class: "bt-satir__baslik", text: b.baslik }), el("span", { class: "bt-satir__kurum", text: b.firma.ad + ", " + b.firma.tur.toLocaleLowerCase("tr") })]), el("span", { class: "bt-satir__etiket", text: "Basın bülteni" }), el("span", { class: "bt-satir__ok", "aria-hidden": "true" }, [ikon("sag")])])]); })));
        }]
      };
      /* Röportajlar: söyleşi konsepti. Öne çıkan söyleşi, unvana göre süzgeç, alıntılı kartlar */
      function roportajSayfa(h) {
        var L = rListe(), one = L[0], konuk = "Örnek Konuk";
        function avatar(cls) { return el("span", { class: "rp-avatar " + (cls || ""), "aria-hidden": "true", text: "K" }); }
        h.appendChild(el("article", { class: "rp-one" }, [
          el("div", { class: "rp-one__gorsel" }, [el("img", { src: one.gorsel, alt: "" }), el("span", { class: "rp-one__etiket" }, [ik("mikrofon"), el("span", { text: "Öne çıkan söyleşi" })])]),
          el("div", { class: "rp-one__govde" }, [el("blockquote", { class: "rp-alinti rp-alinti--buyuk" }, [el("p", { text: one.alinti })]), el("h3", { class: "rp-one__ad" }, [bag(one.baslik, one.url)]),
            el("div", { class: "rp-konuk" }, [avatar(), el("span", { class: "rp-konuk__metin" }, [el("span", { class: "rp-konuk__ad", text: konuk }), el("span", { class: "rp-konuk__unvan", text: one.unvan + ", Örnek Savunma A.Ş." })])]),
            el("div", { class: "rp-one__alt" }, [el("span", { class: "rp-bilgi" }, [ik("yorum"), el("span", { text: S.roportajGovde.sc.length + " soru" })]), el("span", { class: "rp-bilgi" }, [ik("saat"), el("span", { text: one.okuma + " okuma" })]), el("a", { class: "hap hap--dolu hap--ikon", href: one.url }, [el("span", { text: "Söyleşiyi oku" }), ik("sag")])])])
        ]));
        var unvanlar = ["Tümü"].concat(L.slice(1).map(function (r) { return r.unvan; })), secili = "Tümü", izgara = el("div", { class: "rp-izgara" });
        var cipler = unvanlar.map(function (u) { var d = el("button", { type: "button", class: "lk__cip", "aria-pressed": u === secili ? "true" : "false", text: u }); d.addEventListener("click", function () { secili = u; cipler.forEach(function (c) { c.setAttribute("aria-pressed", c === d ? "true" : "false"); }); ciz(); }); return d; });
        function ciz() {
          izgara.replaceChildren.apply(izgara, L.slice(1).filter(function (r) { return secili === "Tümü" || r.unvan === secili; }).map(function (r) {
            return el("article", { class: "rp-kart" }, [el("div", { class: "rp-kart__gorsel" }, [el("img", { src: r.gorsel, alt: "", loading: "lazy" }), el("span", { class: "rozet-cam rp-kart__sure" }, [ik("kulaklik"), el("span", { class: "rakam", text: r.dinle })])]),
              el("div", { class: "rp-kart__govde" }, [el("blockquote", { class: "rp-alinti" }, [el("p", { text: r.alinti })]), el("h3", {}, [bag(r.baslik, r.url)]),
                el("div", { class: "rp-konuk rp-konuk--kucuk" }, [avatar(), el("span", { class: "rp-konuk__metin" }, [el("span", { class: "rp-konuk__ad", text: konuk }), el("span", { class: "rp-konuk__unvan", text: r.unvan })])]),
                el("div", { class: "rp-kart__alt" }, [el("span", { class: "rp-bilgi" }, [ik("yorum"), el("span", { text: S.roportajGovde.sc.length + " soru" })]), el("span", { class: "rp-bilgi" }, [ik("saat"), el("span", { text: r.okuma })])])])]);
          }));
        }
        ekle(h, el("div", { class: "lk et-serit" }, [el("div", { class: "lk__ic" }, [el("p", { class: "lk__ad", text: "Söyleşiler" }), el("div", { class: "lk__ray", role: "group", "aria-label": "Konuğun unvanı" }, cipler)])]), izgara); ciz();
      }
      var alt = ALT[P.get("bolum")];
      function kapak(ad, ikonAd, metin, yol) { ustAlan({ yol: yol, etiket: metin, baslik: ad, anahtar: "gundem" }); }
      if (P.get("bolum") === "gunun-ozeti") { ozetSayfa(); return; }
      /* Günün Özeti: beş alternatif tasarım; karar verilene kadar üstte geçiş şeridi durur */
      function ozetSayfa() {
        var t = 1, K = D.ozetKartlari, A = S.gundem.ozetArsiv.filter(function (x) { return x.ust.charAt(0) !== "0"; });
        kok.appendChild(el("section", { class: "lh lh--detay" }, [el("img", { class: "lh__fon", src: katGorsel("Tümü"), alt: "" }), el("div", { class: "kap lh__ic" }, [
          el("div", { class: "lh__ust" }, [el("nav", { class: "iz lh__iz", "aria-label": "Sayfa yolu" }, [el("ol", {}, [el("li", {}, [el("a", { href: "index.html", "aria-label": "Ana sayfa", class: "lh__ev" }, [ik("ev")])]), el("li", {}, [bag(m.ad, "gundem.html")]), el("li", {}, [el("span", { "aria-current": "page", text: "Günün Özeti" })])])])]),
          el("p", { class: "lh__etiket", text: "Beş gelişme, beş dakika" }), el("h1", { class: "lh__baslik", text: "Günün Özeti" })])]));
        document.title = "Günün Özeti | Milli Müdafaa";
        var ic = el("div", { class: "kap oz__ic" }); kok.appendChild(el("section", { class: "hn oz oz--" + t }, [ic]));
        function dinle(cls) { return el("a", { class: cls || "hap hap--dolu hap--ikon", href: "#spiker" }, [ik("oynat"), el("span", { text: "Sesli dinle" })]); }
        function oynatici() {
          var hizlar = ["1x", "1.25x", "1.5x", "2x"], no = 0, hiz = el("button", { type: "button", class: "hn-ses__hiz rakam", "aria-label": "Okuma hızı", text: "1x" });
          hiz.addEventListener("click", function () { no = (no + 1) % hizlar.length; hiz.textContent = hizlar[no]; });
          return el("div", { class: "hn-ses" }, [el("a", { class: "hn-ses__oynat", href: "#spiker", "aria-label": "Günün Özeti'ni dinle" }, [ik("oynat")]), el("div", { class: "hn-ses__metin" }, [el("p", { class: "hn-ses__ad", text: "Özeti dinle" }), el("p", { class: "hn-ses__alt", text: "Müdafaa Spiker seslendiriyor · 5 dk" })]), el("span", { class: "dalga hn-ses__dalga", "aria-hidden": "true" }, M.dalga(34, 0.2)), hiz]);
        }
        function tarih() { return el("p", { class: "oz__tarih", text: D.bugun }); }
        function arsivBag(a) { return el("a", { class: "oz-arsiv__oge", href: "gundem.html?bolum=gunun-ozeti" }, [el("span", { class: "oz-arsiv__gun rakam", text: a.ust.split(" ")[0] }), el("span", { class: "oz-arsiv__metin" }, [el("span", { class: "oz-arsiv__ad", text: a.ust }), el("span", { class: "oz-arsiv__alt", text: a.alt })]), ik("sag")]); }
        function arsiv(baslik, adet) { return el("section", { class: "oz-arsiv" }, [el("h2", { class: "oz__ara", text: baslik || "Önceki özetler" }), el("ul", { class: "oz-arsiv__liste" }, A.slice(0, adet || 5).map(function (a) { return el("li", {}, [arsivBag(a)]); }))]); }
        function katCip(k) { return el("span", { class: "oz__kat" }, [ik(k.ikon), el("span", { text: k.kategori })]); }

        /* Oynatıcı: solda kapak ve dinleme çubuğu tek kart, sağda aynı yükseklikte beş bölüm */
        var kapakImg = el("img", { src: K[0].gorsel, alt: "" }), simdi = el("p", { class: "oz1__simdi", "aria-live": "polite", text: "1. gelişme: " + K[0].kategori });
        var satirlar1 = K.map(function (k, n) { var d = el("button", { type: "button", class: "oz1__satir", "aria-pressed": n === 0 ? "true" : "false" }, [el("span", { class: "oz1__dk rakam", text: (n + 1) + ". dk" }), el("span", { class: "oz1__govde" }, [katCip(k), el("span", { class: "oz1__metin", text: k.metin })]), el("img", { src: k.gorsel, alt: "", loading: "lazy" })]); d.addEventListener("click", function () { satirlar1.forEach(function (x, i) { x.setAttribute("aria-pressed", i === n ? "true" : "false"); }); kapakImg.src = k.gorsel; simdi.textContent = (n + 1) + ". gelişme: " + k.kategori; }); return d; });
        ekle(ic, el("div", { class: "oz1" }, [el("div", { class: "oz1__sol" }, [el("div", { class: "oz1__kapak" }, [kapakImg, el("div", { class: "oz1__kapak-metin" }, [tarih(), el("h2", { text: "Beş gelişme, beş dakika" }), simdi])]), oynatici()]), el("div", { class: "oz1__sag" }, [el("h2", { class: "gorunmez", text: "Bugünün bölümleri" }), el("ol", { class: "oz1__liste" }, satirlar1.map(function (d) { return el("li", {}, [d]); }))])]), arsiv());
        M.baglantilar();
      }
      if (alt) {
        kapak(alt[0], alt[1], alt[2], [[m.ad, "gundem.html"], [alt[0]]], el("p", {}, [el("a", { class: "hap hap--acik hap--ikon", href: "gundem.html" }, [ik("sol"), el("span", { text: "Haberlere dön" })])]));
        var pano = el("div", { class: "sayfa-pano" }, [el("h2", { class: "sayfa-pano__baslik", text: alt[3] })]);
        bolum("bolum--sayfa").appendChild(pano); alt[4](pano); M.baglantilar();
        return;
      }
      /* Haber listesi: görselli üst alan (öne çıkan haber + üç haberlik panel), kategori şeridi, kart ızgarası */
      var kategori = "Tümü", sirala = "yeni", gosterilen = 12, BOY = 12, uygun = [], one = 0;
      var telefon = window.matchMedia("(max-width: 47.99rem)"), ikonlar = { "Tümü": m.ikon };
      S.haberKategorileri.forEach(function (c) { ikonlar[c[0]] = c[1]; });
      function gunDeger(t) { var b = String(t || "").split(" "); return (["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"].indexOf(b[1]) + 1) * 100 + Number(b[0] || 0); }
      function cip(ad, cls) { return el("span", { class: "lcip " + (cls || "") }, [ik(ikonlar[ad] || m.ikon), el("span", { text: ad })]); }
      /* Üst alan */
      var fon = el("img", { class: "lh__fon", alt: "" }), yol = el("nav", { class: "iz lh__iz", "aria-label": "Sayfa yolu" }), h1 = el("h1", { class: "lh__baslik" }), ustEtiket = el("p", { class: "lh__etiket" });
      var oneKutu = el("div", { class: "lh__one" }), yanKutu = el("ol", { class: "lh__yan" });
      var geri = el("button", { type: "button", class: "lh__ok", "aria-label": "Önceki haber" }, [ik("sol")]), ileri = el("button", { type: "button", class: "lh__ok", "aria-label": "Sonraki haber" }, [ik("sag")]);
      function ustYaz() {
        var ilk = uygun.slice(0, 3), x = ilk[one] || ilk[0];
        yol.replaceChildren(el("ol", {}, [el("li", {}, [el("a", { href: "index.html", "aria-label": "Ana sayfa", class: "lh__ev" }, [ik("ev")])]), el("li", {}, [kategori === "Tümü" ? el("span", { "aria-current": "page", text: m.ad }) : bag(m.ad, "gundem.html")])].concat(kategori === "Tümü" ? [] : [el("li", {}, [el("span", { "aria-current": "page", text: kategori })])])));
        ustEtiket.textContent = katAciklama(kategori);
        h1.textContent = kategori === "Tümü" ? m.ad : kategori; document.title = h1.textContent + " | Milli Müdafaa";
        geri.disabled = ileri.disabled = ilk.length < 2;
        if (!x) { oneKutu.replaceChildren(el("p", { class: "lh__bos", text: "Bu süzgeçle haber bulunamadı." })); yanKutu.replaceChildren(); return; }
        fon.src = katGorsel(kategori === "Tümü" ? x.kategori : kategori);
        oneKutu.replaceChildren(cip(x.kategori), el("h2", { class: "lh__one-ad" }, [M.haberBag(x)]), M.meta(M.okunma(x)));
        oneKutu.classList.remove("lh__one--gir"); void oneKutu.offsetWidth; oneKutu.classList.add("lh__one--gir");
        yanKutu.replaceChildren.apply(yanKutu, ilk.map(function (y, n) { var d = el("button", { type: "button", class: "lh__oge", "aria-pressed": n === one ? "true" : "false" }, [el("span", { class: "lh__oge-kat", text: y.kategori }), el("span", { class: "lh__oge-ad", text: y.baslik })]); d.addEventListener("click", function () { one = n; ustYaz(); }); return el("li", {}, [d]); }));
      }
      function kaydirOne(y) { var n = Math.min(3, uygun.length); if (n > 1) { one = (one + y + n) % n; ustYaz(); } }
      geri.addEventListener("click", function () { kaydirOne(-1); }); ileri.addEventListener("click", function () { kaydirOne(1); });
      kok.appendChild(el("section", { class: "lh" }, [fon, el("div", { class: "kap lh__ic" }, [el("div", { class: "lh__ust" }, [yol, el("div", { class: "lh__oklar" }, [geri, ileri])]), ustEtiket, h1, el("div", { class: "lh__alt" }, [oneKutu, yanKutu])])]));
      /* Kategori şeridi */
      var katlar = ["Tümü"].concat(S.haberKategorileri.filter(function (c) { return katSayi(c[0]) > 0; }).map(function (c) { return c[0]; }));
      var ray = el("div", { class: "lk__ray", role: "group", "aria-label": "Haber kategorileri" });
      var cipler = katlar.map(function (ad, n) { var d = el("button", { type: "button", class: "lk__cip", "aria-pressed": n === 0 ? "true" : "false", text: ad }); d.addEventListener("click", function () { kategori = ad; one = 0; gosterilen = BOY; cipler.forEach(function (x) { x.setAttribute("aria-pressed", x === d ? "true" : "false"); }); ciz(); }); ray.appendChild(d); return d; });
      var rayGeri = el("button", { type: "button", class: "lk__ok", "aria-label": "Kategorileri geri kaydır" }, [ik("sol")]), rayIleri = el("button", { type: "button", class: "lk__ok", "aria-label": "Kategorileri ileri kaydır" }, [ik("sag")]);
      function rayDurum() { rayGeri.disabled = ray.scrollLeft < 4; rayIleri.disabled = ray.scrollLeft > ray.scrollWidth - ray.clientWidth - 4; }
      rayGeri.addEventListener("click", function () { ray.scrollBy({ left: -ray.clientWidth * 0.7, behavior: M.azHareket ? "auto" : "smooth" }); }); rayIleri.addEventListener("click", function () { ray.scrollBy({ left: ray.clientWidth * 0.7, behavior: M.azHareket ? "auto" : "smooth" }); });
      ray.addEventListener("scroll", rayDurum, { passive: true });
      kok.appendChild(el("div", { class: "lk" }, [el("div", { class: "kap lk__ic" }, [el("p", { class: "lk__ad", text: m.ad }), rayGeri, ray, rayIleri])]));
      /* Araç satırı: sayı solda; arama, görünüm ve sıralama sağda */
      var govde = bolum("bolum--sayfa lb");
      var sayac = el("h2", { class: "lb__sayi", "aria-live": "polite" });
      var ara = el("input", { type: "search", class: "hm__ara", placeholder: "Haberlerde ara", maxlength: "60", "aria-label": "Haberlerde ara" });
      ara.addEventListener("input", function () { gosterilen = BOY; one = 0; ciz(); });
      var izgara = el("div", { class: "lb-izgara", "data-sutun": telefon.matches ? "3" : "4" }), durum = el("p", { class: "hb-son__durum rakam" }), nobet = el("div", { class: "hb-son" }, [durum]);
      var gorunum = ["3", "4"].map(function (g) {
        var d = el("button", { type: "button", class: "lb-gor", "aria-pressed": izgara.getAttribute("data-sutun") === g ? "true" : "false" }, [el("span", { class: "lb-gor__kareler lb-gor__kareler--" + g, "aria-hidden": "true" }, [el("span"), el("span"), el("span"), el("span")]), el("span", { class: "gorunmez" })]);
        d.addEventListener("click", function () { izgara.setAttribute("data-sutun", g); gorunum.forEach(function (x) { x.d.setAttribute("aria-pressed", x.d === d ? "true" : "false"); }); });
        return { d: d, g: g };
      });
      function etiketle() { gorunum.forEach(function (x) { var n = telefon.matches ? (x.g === "3" ? "1" : "2") : x.g; x.d.lastChild.textContent = n + " sütun"; x.d.title = n + "'li göster"; }); }
      etiketle(); if (telefon.addEventListener) { telefon.addEventListener("change", etiketle); }
      var siraSec = el("select", { class: "lb-sira__sec", "aria-label": "Sıralama" }, [["yeni", "En yeni"], ["okunan", "En çok okunan"], ["eski", "En eski"]].map(function (o) { return el("option", { value: o[0], text: o[1] }); }));
      siraSec.addEventListener("change", function () { sirala = siraSec.value; one = 0; gosterilen = BOY; ciz(); });
      function ozetBant() {
        return el("aside", { class: "hb-ozet", "aria-label": "Günün Özeti" }, [el("img", { src: demo(9), alt: "", loading: "lazy" }), el("div", { class: "hb-ozet__metin" }, [ik("mikrofon", "rozet-ikon"), el("div", {}, [el("p", { class: "hb-ozet__ust", text: "Günün Özeti, " + D.bugun }), el("p", { class: "hb-ozet__ad", text: "Beş gelişme, beş dakika" })])]), el("div", { class: "hb-ozet__eylem" }, [el("a", { class: "hap hap--dolu hap--ikon", href: "gundem.html?bolum=gunun-ozeti" }, [el("span", { text: "Özeti oku" }), ik("sag")]), el("a", { class: "hap hap--acik hap--ikon", href: "#spiker" }, [ik("oynat"), el("span", { text: "Sesli dinle" })])])]);
      }
      function listeYaz() {
        var q = norm(ara.value.trim()), ks = uygun.slice(0, gosterilen).map(listeKart);
        if (kategori === "Tümü" && !q && ks.length >= 8) { ks.splice(8, 0, ozetBant()); }
        izgara.replaceChildren.apply(izgara, ks.length ? ks : [bos("Bu süzgeçle haber bulunamadı. Aramayı ya da kategoriyi değiştir.")]);
        durum.textContent = uygun.length ? Math.min(gosterilen, uygun.length) + " / " + uygun.length : "";
        nobet.classList.toggle("hb-son--bitti", gosterilen >= uygun.length);
        M.baglantilar();
      }
      function ciz() {
        var q = norm(ara.value.trim());
        uygun = HABERLER.filter(function (x) { return (kategori === "Tümü" || x.kategori === kategori) && (!q || norm(x.baslik + " " + (x.ozet || "")).indexOf(q) !== -1); });
        if (sirala === "okunan") { uygun.sort(function (a, c) { return (c.goruntulenme || 0) - (a.goruntulenme || 0); }); } else { uygun.sort(function (a, c) { return (gunDeger(c.tarih) - gunDeger(a.tarih)) * (sirala === "eski" ? -1 : 1); }); }
        sayac.replaceChildren(el("span", { class: "rakam", text: uygun.length + " haber" }), el("span", { class: "lb__sayi-alt", text: " bu bölümde" }));
        ustYaz(); listeYaz();
      }
      /* Sayfa aşağı indikçe haberler kendiliğinden devam eder */
      function devam() { if (gosterilen < uygun.length) { gosterilen += BOY; listeYaz(); } }
      if ("IntersectionObserver" in window) { var gozcu = new IntersectionObserver(function (g) { if (g[0].isIntersecting && gosterilen < uygun.length) { devam(); gozcu.unobserve(nobet); window.setTimeout(function () { gozcu.observe(nobet); }, 120); } }, { rootMargin: "500px 0px" }); gozcu.observe(nobet); }
      else { var dd = el("button", { type: "button", class: "hap hap--dolu", text: "Daha fazla haber göster" }); dd.addEventListener("click", devam); nobet.appendChild(dd); }
      ekle(govde, el("div", { class: "lb-arac" }, [sayac, el("label", { class: "hm__kutu lb-arac__ara" }, [ik("ara"), ara]), el("div", { class: "lb-arac__gor", role: "group", "aria-label": "Görünüm" }, gorunum.map(function (x) { return x.d; })), el("label", { class: "lb-sira" }, [ik("sirala"), el("span", { class: "lb-sira__ad", text: "Sıralama:" }), siraSec])]), izgara, nobet);
      ciz(); rayDurum();
    },

    roportaj: function () { SAYFALAR.haber("roportaj"); },
    dosya: function () { SAYFALAR.haber("dosya"); },
    bulten: function () { SAYFALAR.haber("bulten"); },
    haber: function (tur) {
      /* Haber, röportaj, dosya ve basın bülteni aynı sayfa yapısını kullanır; gövdeleri türe göre değişir. */
      var T = typeof tur === "string" ? tur : "haber", R = T === "roportaj", DS = T === "dosya", BT = T === "bulten";
      var TUR = {
        haber: { liste: null, ust: null, yolAd: null, yolUrl: null, ikon: null, yazar: "Haber Merkezi", hata: "Bu haberde bir hata mı gördün?", ilgili: "İlgili haberler", ilgiliIkon: "gundem" },
        roportaj: { yolAd: "Röportajlar", yolUrl: "gundem.html?bolum=roportajlar", ust: "Sektörün içinden isimlerle söyleşiler", ikon: "mikrofon", yazar: "Haber Merkezi", hata: "Bu röportajda bir hata mı gördün?", ilgili: "Diğer röportajlar", ilgiliIkon: "mikrofon" },
        dosya: { yolAd: "Analiz ve Dosyalar", yolUrl: "gundem.html?bolum=analiz-ve-dosyalar", ust: "Bir konuyu baştan sona anlatan dosyalar", ikon: "dosya", yazar: "Analiz Masası", hata: "Bu dosyada bir hata mı gördün?", ilgili: "Diğer dosyalar", ilgiliIkon: "dosya" },
        bulten: { yolAd: "Basın Bültenleri", yolUrl: "gundem.html?bolum=basin-bultenleri", ust: "Firmaların ve kurumların kendi açıklamaları", ikon: "yayin", yazar: "Kurum açıklaması", hata: "Bu bültenle ilgili bir sorun mu var?", ilgili: "Diğer bültenler", ilgiliIkon: "yayin" }
      }[T];
      var KAYNAK = R ? rListe() : DS ? dListe() : BT ? bListe() : HABERLER;
      /* Haber sayfası: yol, kategori, başlık, spot, orta boy fotoğraf, künye satırı, solda araç sütunu, dinleme çubuğu, metin, etiket ve paylaşım, yorumlar */
      var no = 0; KAYNAK.forEach(function (x, n) { if (x.id === P.get("id")) { no = n; } });
      var h = KAYNAK[no], urun = URUNLER[Number(h.id.slice(1)) % URUNLER.length], firma = D.firmalar[Number(h.id.slice(1)) % D.firmalar.length], spot = h.ozet || h.baslik + ".";
      var ilgili = KAYNAK.filter(function (x) { return x.id !== h.id && x.kategori === h.kategori; }); if (ilgili.length < 4) { ilgili = ilgili.concat(KAYNAK.filter(function (x) { return x.id !== h.id && x.kategori !== h.kategori; })); } ilgili = ilgili.slice(0, 4);
      var katIkon = TUR.ikon || katIkonu(h.kategori);
      if (BT) { firma = h.firma; }
      document.title = h.baslik + " | Milli Müdafaa";
      var adres = window.location.href, sure = h.dinle || h.okuma || "";
      /* Metin */
      var ps = S.haberGovde.map(function (p) { return el("p", { text: p }); });
      var metin = el("div", { class: "metin hn__metin" }, ps.length > 2 ? ps.slice(0, ps.length - 1).concat([el("h2", { text: "Sonraki adımlar" }), ps[ps.length - 1]]) : ps);
      if (R) {
        var G = S.roportajGovde, konukAd = "Örnek Konuk";
        function sc(tur, ad, yazi, id) { return el("div", { class: "sc sc--" + tur, id: id || null }, [el("p", { class: "sc__kim" }, [ik("mikrofon"), el("span", { text: ad })]), el("p", { class: "sc__metin", text: yazi })]); }
        metin = el("div", { class: "metin hn__metin hn__metin--sc" }, G.giris.map(function (p) { return el("p", { text: p }); }).concat(
          [el("div", { class: "sc-konuk" }, [el("span", { class: "sc-konuk__harf", "aria-hidden": "true", text: "K" }), el("div", {}, [el("p", { class: "sc-konuk__ad", text: konukAd }), el("p", { class: "sc-konuk__unvan", text: h.unvan + ", Örnek Savunma A.Ş." })]), el("span", { class: "sc-konuk__sayi rakam", text: G.sc.length + " soru" })])],
          [].concat.apply([], G.sc.map(function (x, n) { return [sc("soru", "Milli Müdafaa Muhabiri", x[0], "soru-" + (n + 1)), sc("cevap", konukAd, x[1])]; }))));
      }
      if (DS) {
        metin = el("div", { class: "metin hn__metin hn__metin--ds" }, [el("p", { text: "Bu dosyada " + h.baslik.toLocaleLowerCase("tr") + " konusunu " + h.adimlar.length + " adımda, baştan sona anlatıyoruz. Her adım bir öncekinin üzerine kurulur." }), el("p", { text: h.ozet })].concat(
          h.adimlar.map(function (a, n) { return el("section", { class: "ds-adim", id: "adim-" + (n + 1) }, [el("span", { class: "ds-adim__no rakam", "aria-hidden": "true", text: M.iki(n + 1) }), el("div", { class: "ds-adim__govde" }, [el("h2", { text: a[0] }), el("p", { text: a[1] })])]); }),
          [el("div", { class: "ds-not" }, [ik("akademi"), el("p", {}, [el("span", { text: "Dosyada geçen terimlerin açıklamaları " }), bag("Müdafaa Akademi sözlüğünde", "akademi.html?bolum=sozluk"), el("span", { text: "." })])])]));
      }
      if (BT) {
        var gov = S.bultenGovde.map(function (p) { return p.replace("{kurum}", firma.ad).replace("{konu}", h.baslik.replace(firma.ad + " ", "").toLocaleLowerCase("tr").replace(/i$/, "i")); });
        metin = el("div", { class: "metin hn__metin" }, [el("div", { class: "bt-uyari" }, [ik("yayin"), el("p", { text: "Bu içerik kurumun kendi açıklamasıdır. Milli Müdafaa metni değiştirmeden yayımlar; içerikten açıklamayı yapan kurum sorumludur." })])].concat(gov.map(function (p) { return el("p", { text: p }); }), [
          el("section", { class: "bt-kurum" }, [el("span", { class: "bt-kurum__logo", "aria-hidden": "true", text: firma.ad.replace("Örnek ", "").charAt(0) }), el("div", { class: "bt-kurum__govde" }, [el("h2", { text: "Bülteni yayımlayan kurum" }), el("p", { class: "bt-kurum__ad", text: firma.ad }), el("p", { class: "bt-kurum__alt", text: firma.tur + ", " + firma.sehir })]), el("div", { class: "bt-kurum__bag" }, [el("a", { class: "hap hap--dolu hap--ikon", href: "firma.html?id=" + encodeURIComponent(firma.id) }, [el("span", { text: "Firma sayfası" }), ik("sag")]), el("a", { class: "hap hap--ikon", href: "gundem.html?bolum=basin-bultenleri" }, [el("span", { text: "Diğer bültenler" }), ik("sag")])])]),
          el("section", { class: "bt-ekler" }, [el("h2", { text: "Bağlantılar ve ekler" }), el("ul", {}, [["zincir", "Kurumun web sitesindeki açıklama", "Kurum tarafından eklenecek"], ["dosya", "Basın bülteni metni (PDF)", "Kurum tarafından eklenecek"], ["foto", "Yüksek çözünürlüklü görseller", "Kurum tarafından eklenecek"], ["kisi", "Basın iletişim kişisi", "Kurum tarafından eklenecek"]].map(function (x) { return el("li", {}, [ik(x[0]), el("span", { class: "bt-ekler__ad", text: x[1] }), el("span", { class: "bt-ekler__durum", text: x[2] })]); }))])
        ]));
      }
      /* Araçlar: dinle, kaydet, paylaş, yazı boyutu */
      var boy = 0, BOYLAR = ["", "yazi-1", "yazi-2"], anahtar = "mm-kayit-" + h.id, kayitli = false;
      try { kayitli = window.localStorage.getItem(anahtar) === "1"; } catch (e) { kayitli = false; }
      var kayitDugmeleri = [];
      function kopyala(bitti) { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(adres).then(function () { bitti(true); }, function () { bitti(false); }); } else { bitti(false); } }
      function paylasAc(d) { if (navigator.share) { navigator.share({ title: h.baslik, url: adres }).catch(function () { /* kullanıcı vazgeçti */ }); } else { kopyala(function (ok) { d.setAttribute("data-durum", ok ? "Bağlantı kopyalandı" : "Kopyalanamadı"); window.setTimeout(function () { d.removeAttribute("data-durum"); }, 2000); }); } }
      function araclar(cls) {
        var dinle = el("a", { class: "hn-arac", href: "#spiker", "aria-label": "Haberi dinle", title: "Haberi dinle" }, [ik("kulaklik")]);
        var kaydet = el("button", { type: "button", class: "hn-arac", "aria-pressed": kayitli ? "true" : "false", "aria-label": "Haberi kaydet", title: "Haberi kaydet" }, [ik("yerimi")]);
        kayitDugmeleri.push(kaydet);
        kaydet.addEventListener("click", function () { kayitli = !kayitli; try { if (kayitli) { window.localStorage.setItem(anahtar, "1"); } else { window.localStorage.removeItem(anahtar); } } catch (e2) { /* depolama kapalı olabilir */ } kayitDugmeleri.forEach(function (k) { k.setAttribute("aria-pressed", kayitli ? "true" : "false"); }); });
        var pay = el("button", { type: "button", class: "hn-arac", "aria-label": "Haberi paylaş", title: "Haberi paylaş" }, [ik("paylas")]); pay.addEventListener("click", function () { paylasAc(pay); });
        var yazi = el("button", { type: "button", class: "hn-arac hn-arac--yazi", "aria-label": "Yazı boyutunu değiştir", title: "Yazı boyutu" }, [el("span", { "aria-hidden": "true", text: "A" })]);
        yazi.addEventListener("click", function () { boy = (boy + 1) % 3; metin.className = "metin hn__metin " + BOYLAR[boy]; });
        return el("div", { class: cls, role: "group", "aria-label": "Haber araçları" }, [dinle, kaydet, pay, yazi]);
      }
      /* Dinleme çubuğu */
      var hizlar = ["1x", "1.25x", "1.5x", "2x"], hizNo = 0, hiz = el("button", { type: "button", class: "hn-ses__hiz rakam", "aria-label": "Okuma hızı", text: "1x" });
      hiz.addEventListener("click", function () { hizNo = (hizNo + 1) % hizlar.length; hiz.textContent = hizlar[hizNo]; });
      var ses = el("div", { class: "hn-ses" }, [el("a", { class: "hn-ses__oynat", href: "#spiker", "aria-label": "Haberi dinle" }, [ik("oynat")]), el("div", { class: "hn-ses__metin" }, [el("p", { class: "hn-ses__ad", text: "Haberi dinle" }), el("p", { class: "hn-ses__alt", text: "Yapay zekâ ile seslendirildi" + (sure ? " · " + sure : "") })]), el("span", { class: "dalga hn-ses__dalga", "aria-hidden": "true" }, M.dalga(34, 0.3)), hiz]);
      /* Etiketler ve paylaşım */
      var MARKA = [["X", "\ue61b", "https://twitter.com/intent/tweet?url=" + encodeURIComponent(adres) + "&text=" + encodeURIComponent(h.baslik)], ["Facebook", "\uf39e", "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(adres)], ["WhatsApp", "\uf232", "https://wa.me/?text=" + encodeURIComponent(h.baslik + " " + adres)]];
      var markaDugum = MARKA.map(function (mk) { return el("a", { class: "hn-pay", href: mk[2], target: "_blank", rel: "noopener noreferrer", "aria-label": mk[0] + " üzerinde paylaş", title: mk[0] }, [el("span", { class: "hn-pay__harf", "aria-hidden": "true", text: mk[0].charAt(0) })]); });
      if (document.fonts && document.fonts.load) { document.fonts.load('1em "Font Awesome 6 Brands"').then(function (f) { if (f && f.length) { markaDugum.forEach(function (d, n) { d.replaceChildren(el("span", { class: "sosyal__marka", "aria-hidden": "true", text: MARKA[n][1] })); }); } }, function () { /* yazı tipi yüklenmezse harf kalır */ }); }
      var kopya = el("button", { type: "button", class: "hn-pay", "aria-label": "Bağlantıyı kopyala", title: "Bağlantıyı kopyala" }, [ik("zincir")]); kopya.addEventListener("click", function () { kopyala(function (ok) { kopya.setAttribute("data-durum", ok ? "Kopyalandı" : "Kopyalanamadı"); window.setTimeout(function () { kopya.removeAttribute("data-durum"); }, 2000); }); });
      var diger = el("button", { type: "button", class: "hn-pay", "aria-label": "Diğer paylaşım seçenekleri", title: "Diğer" }, [ik("nokta")]); diger.addEventListener("click", function () { paylasAc(diger); });
      var etiketler = [[TUR.yolAd || h.kategori, TUR.yolUrl || "gundem.html"], [urun.ad, "urun.html?id=" + encodeURIComponent(urun.id)], [firma.ad, "firma.html?id=" + encodeURIComponent(firma.id)], [urun.tur, "etiket.html?ad=" + encodeURIComponent(urun.tur)], [h.kategori, "etiket.html?ad=" + encodeURIComponent(h.kategori)]];
      var etiketListe = el("ul", { class: "hn-etiket__liste" }, etiketler.map(function (e) { return el("li", {}, [bag(e[0], e[1], "hn-etiket__cip")]); }));
      var etiketOk = el("button", { type: "button", class: "hn-etiket__ok", "aria-label": "Etiketleri kaydır" }, [ik("sag")]);
      etiketOk.addEventListener("click", function () { var son = etiketListe.scrollLeft >= etiketListe.scrollWidth - etiketListe.clientWidth - 4; etiketListe.scrollTo({ left: son ? 0 : etiketListe.scrollLeft + etiketListe.clientWidth * 0.7, behavior: M.azHareket ? "auto" : "smooth" }); });
      /* Yorumlar */
      /* Yorumlar: misafir okur; üye yazar, yanıtlar ve bildirir. Üye yorumları bu tarayıcıda saklanır. */
      var HKy = M.hesap, uye = HKy && HKy.oku(), buSayfa = window.location.pathname.split("/").pop() + window.location.search, Y_ANAHTAR = "mm-yorum:" + buSayfa;
      function yDepo() { try { return JSON.parse(window.localStorage.getItem(Y_ANAHTAR) || "[]"); } catch (e) { return []; } }
      function yKaydet(l) { try { window.localStorage.setItem(Y_ANAHTAR, JSON.stringify(l.slice(0, 200))); } catch (e) { /* depolama kapalı */ } }
      var durum = el("p", { class: "hn-yorum__durum", role: "status", "aria-live": "polite" });
      function girisGit(uyeOl) { window.location.href = "giris.html?" + (uyeOl ? "sekme=uye-ol&" : "") + "donus=" + encodeURIComponent(buSayfa + "#yorum-baslik"); }
      function harf(ad) { return (ad || "?").replace("Örnek ", "").trim().split(/\s+/).filter(function (x) { return /^[A-Za-zÇĞİÖŞÜçğıöşü]/.test(x); }).map(function (x) { return x.charAt(0); }).join("").slice(0, 2).toLocaleUpperCase("tr") || "?"; }
      function tumYorumlar() { var benim = yDepo(); return benim.filter(function (y) { return !y.ust; }).concat(S.haberYorumlari.map(function (y, n) { return Object.assign({ id: "s" + n }, y); })).map(function (y) { return Object.assign({}, y, { yanitlar: benim.filter(function (x) { return x.ust === y.id; }) }); }); }
      var yListe = el("ul", { class: "hn-y" }), siraNo = 0;
      function yazmaAlani(ustId, iptal) {
        var t = el("textarea", { class: "hn-yaz__metin", rows: ustId ? "2" : "3", maxlength: "1000", placeholder: ustId ? "Yanıtını yaz" : "Bu haber hakkında ne düşünüyorsun?", "aria-label": ustId ? "Yanıt" : "Yorumun" }), say = el("span", { class: "hn-yaz__say rakam", text: "0 / 1000" }), d = el("p", { class: "hn-yaz__durum", role: "status", "aria-live": "polite" });
        t.addEventListener("input", function () { say.textContent = t.value.length + " / 1000"; });
        var gonder = el("button", { type: "submit", class: "hap hap--dolu hap--kucuk", text: ustId ? "Yanıtla" : "Yorumu gönder" });
        var f = el("form", { class: "hn-yaz" + (ustId ? " hn-yaz--yanit" : ""), novalidate: "" }, [el("span", { class: "hn-y__harf hn-y__harf--ben", "aria-hidden": "true", text: harf(uye.ad) }), el("div", { class: "hn-yaz__govde" }, [t, el("div", { class: "hn-yaz__alt" }, [say, d, iptal || null, gonder])])]);
        f.addEventListener("submit", function (ev) { ev.preventDefault(); var v = t.value.trim(); if (v.length < 3) { d.textContent = "En az birkaç kelime yaz."; t.focus(); return; } var l = yDepo(); l.unshift({ id: "u" + Date.now(), ust: ustId || null, ad: uye.ad, metin: v, zaman: "Az önce", begeni: 0, ben: true }); yKaydet(l); t.value = ""; say.textContent = "0 / 1000"; yorumYaz(siraNo); durum.textContent = ustId ? "Yanıtın eklendi." : "Yorumun yayımlandı."; });
        return f;
      }
      function bildirPanel(y, d) {
        var sec = ""; var p = el("div", { class: "hn-bildir", role: "group", "aria-label": "Bildirme nedeni" });
        var nedenler = ["Hakaret ya da nefret söylemi", "Spam ya da reklam", "Yanlış bilgi", "Diğer"].map(function (n) { var b = el("button", { type: "button", class: "lk__cip", "aria-pressed": "false", text: n }); b.addEventListener("click", function () { sec = n; nedenler.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); gonder.disabled = false; }); return b; });
        var gonder = el("button", { type: "button", class: "hap hap--dolu hap--kucuk", text: "Bildir", disabled: "" }), vazgec = el("button", { type: "button", class: "hap hap--kucuk", text: "Vazgeç" });
        gonder.addEventListener("click", function () { p.replaceChildren(el("p", { class: "hn-bildir__tamam" }, [ik("tik"), el("span", { text: "Bildirimin alındı; editör ekibi inceleyecek." })])); d.disabled = true; d.querySelector("span").textContent = "Bildirildi"; });
        vazgec.addEventListener("click", function () { p.remove(); d.focus(); });
        p.append(el("p", { class: "hn-bildir__bas", text: "Bu yorumu neden bildiriyorsun?" }), el("div", { class: "hn-bildir__ray" }, nedenler), el("div", { class: "hn-bildir__alt" }, [vazgec, gonder]));
        return p;
      }
      function yorumOge(y, yanitMi) {
        var sayi = el("span", { class: "rakam", text: String(y.begeni || 0) }), b = el("button", { type: "button", class: "hn-y__eylem", "aria-pressed": "false" }, [ik("begen"), el("span", { text: "Beğen" }), sayi]);
        b.addEventListener("click", function () { if (!uye) { girisGit(false); return; } var a = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", a ? "true" : "false"); sayi.textContent = String((y.begeni || 0) + (a ? 1 : 0)); });
        var govde = el("div", { class: "hn-y__govde" }), ek = el("div", { class: "hn-y__ek" });
        var yanitD = el("button", { type: "button", class: "hn-y__eylem" }, [ik("yorum"), el("span", { text: "Yanıtla" })]), bildirD = el("button", { type: "button", class: "hn-y__eylem" }, [ik("bayrak"), el("span", { text: "Bildir" })]);
        yanitD.addEventListener("click", function () { if (!uye) { girisGit(false); return; } if (ek.querySelector(".hn-yaz")) { ek.querySelector("textarea").focus(); return; } var iptal = el("button", { type: "button", class: "hap hap--kucuk", text: "Vazgeç" }); var f = yazmaAlani(y.id, iptal); iptal.addEventListener("click", function () { f.remove(); yanitD.focus(); }); ek.replaceChildren(f); f.querySelector("textarea").focus(); });
        bildirD.addEventListener("click", function () { if (!uye) { girisGit(false); return; } if (ek.querySelector(".hn-bildir")) { return; } ek.replaceChildren(bildirPanel(y, bildirD)); ek.querySelector(".lk__cip").focus(); });
        govde.append(el("p", { class: "hn-y__ust" }, [el("span", { class: "hn-y__ad", text: y.ad }), y.editor ? el("span", { class: "hn-y__rozet", text: "Editör" }) : null, y.ben ? el("span", { class: "hn-y__rozet hn-y__rozet--ben", text: "Sen" }) : null, el("span", { class: "hn-y__zaman", text: y.zaman })]), el("p", { class: "hn-y__metin", text: y.metin }), el("div", { class: "hn-y__eylemler" }, [b, yanitMi ? null : yanitD, y.ben ? null : bildirD]), ek);
        if (y.yanitlar && y.yanitlar.length) { govde.appendChild(el("ul", { class: "hn-y hn-y--yanit" }, y.yanitlar.map(function (x) { return yorumOge(x, true); }))); }
        return el("li", { class: "hn-y__oge" + (y.ben ? " hn-y__oge--ben" : "") }, [el("span", { class: "hn-y__harf", "aria-hidden": "true", text: harf(y.ad) }), govde]);
      }
      function yorumYaz(sira) {
        siraNo = sira; var l = tumYorumlar(); if (sira === 1) { l.sort(function (a, c) { return (c.begeni || 0) - (a.begeni || 0); }); } if (sira === 2) { l = l.filter(function (y) { return y.editor; }); }
        yListe.replaceChildren.apply(yListe, l.length ? l.map(function (y) { return yorumOge(y, false); }) : [el("li", { class: "bos", text: "Bu süzgeçte yorum yok." })]);
        ySuz && ySuz[0] && (ySuz[0].textContent = "Tümü (" + tumYorumlar().length + ")");
      }
      var ySuz = null;
      ySuz = [["Tümü (" + tumYorumlar().length + ")"], ["En çok beğenilen"], ["Editör yanıtları (" + S.haberYorumlari.filter(function (y) { return y.editor; }).length + ")"]].map(function (t, n) { var d = el("button", { type: "button", class: "lk__cip", "aria-pressed": n === 0 ? "true" : "false", text: t[0] }); d.addEventListener("click", function () { ySuz.forEach(function (x, k) { x.setAttribute("aria-pressed", k === n ? "true" : "false"); }); yorumYaz(n); }); return d; });
      function girisDugme(ad, cls, ikonAd, uyeOl) { var d = el("button", { type: "button", class: cls }, [ikonAd ? ik(ikonAd) : null, el("span", { text: ad })]); d.addEventListener("click", function () { girisGit(uyeOl); }); return d; }
      var yorumKutu = uye ? el("div", { class: "hn-yaz-kap" }, [el("p", { class: "hn-yaz__kim" }, [el("strong", { text: uye.ad }), el("span", { text: " olarak yorum yapıyorsun" })]), yazmaAlani(null), durum])
        : el("div", { class: "hn-giris" }, [el("span", { class: "hn-giris__ikon", "aria-hidden": "true" }, [ikon("kilit")]), el("div", { class: "hn-giris__metin" }, [el("h3", { text: "Yorum yapmak için giriş yap" }), el("p", { text: "Yorum yazmak, yanıtlamak ve bildirmek için Milli Müdafaa hesabına giriş yap. Yorumları okumak serbest." }), durum]), el("div", { class: "hn-giris__eylem" }, [girisDugme("Giriş Yap", "hap hap--dolu hap--ikon", "kisi", false), girisDugme("Üye Ol", "hap", null, true)])]);
      yorumYaz(0);
      var cubuk = el("span", { class: "okuma__dolu" }); document.body.appendChild(el("div", { class: "okuma", "aria-hidden": "true" }, [cubuk]));
      var ana = el("article", { class: "hn__ana" }, [
        ses, metin,
        el("div", { class: "hn-hata" }, [el("span", { text: TUR.hata }), bag("Düzeltme bildir", "metin.html?s=duzeltme-bildir", "hn-hata__bag")]),
        el("div", { class: "hn-alt" }, [el("div", { class: "hn-etiket" }, [el("p", { class: "hn-etiket__ad" }, [ik("etiket"), el("span", { text: "Etiketler" })]), etiketListe, etiketOk]), el("div", { class: "hn-paylas" }, [el("p", { class: "hn-paylas__ad", text: "Paylaş" })].concat(markaDugum, [kopya, diger]))]),
        BT ? null : el("section", { class: "hn-yorum", "aria-labelledby": "yorum-baslik" }, [
          el("p", { class: "hn-yorum__ust" }, [ik("yorum"), el("span", { text: "Yorumlar" })]),
          el("div", { class: "hn-yorum__bas" }, [el("h2", { id: "yorum-baslik", text: "Okurlar Ne Diyor?" }), el("div", { class: "hn-yorum__suz", role: "group", "aria-label": "Yorum süzgeci" }, ySuz)]),
          yorumKutu,
          yListe
        ])
      ]);
      /* Üst alan: liste sayfasındaki görselli alanın sağ paneli ve okları olmayan hâli */
      kok.appendChild(el("section", { class: "lh lh--detay" }, [el("img", { class: "lh__fon", src: katGorsel(h.kategori), alt: "" }), el("div", { class: "kap lh__ic" }, [
        el("div", { class: "lh__ust" }, [el("nav", { class: "iz lh__iz", "aria-label": "Sayfa yolu" }, [el("ol", {}, [el("li", {}, [el("a", { href: "index.html", "aria-label": "Ana sayfa", class: "lh__ev" }, [ik("ev")])]), el("li", {}, [bag("Gündem", "gundem.html")]), el("li", {}, [TUR.yolAd ? bag(TUR.yolAd, TUR.yolUrl) : el("span", { "aria-current": "page", text: h.kategori })])])])]),
        el("p", { class: "lh__etiket", text: TUR.ust || katAciklama(h.kategori) }),
        el("p", { class: "lh__baslik", text: TUR.yolAd || h.kategori })
      ])]));
      kok.appendChild(el("section", { class: "hn" }, [el("div", { class: "kap hn__ic" }, [
        el("header", { class: "hn__bas" }, [el("p", { class: "hn__kat" }, [ik(katIkon), el("span", { text: h.kategori })]), el("h1", { text: h.baslik }), el("p", { class: "hn__spot", text: spot }),
          el("figure", { class: "hn__foto" }, [el("img", { src: h.gorsel || demo(2), alt: "" }), el("figcaption", { class: "kaynak", text: BT ? "Fotoğraf: " + firma.ad : "Fotoğraf: Milli Müdafaa arşivi" })]),
          el("div", { class: "hn__kunye" }, [el("p", { class: "hn__yazar" }, [ik("kisi"), el("span", {}, [BT ? el("span", { class: "hn__yazar-ad", text: firma.ad }) : bag("Milli Müdafaa", "yazar.html?id=y1", "hn__yazar-ad"), el("span", { class: "hn__yazar-alt", text: TUR.yazar })])]), M.meta([["takvim", h.tarih + " 2026"], ["saat", h.okuma ? h.okuma + " Okuma" : ""], ["goz", h.goruntulenme ? M.sayi(h.goruntulenme) : ""]])])]),
        el("div", { class: "hn__govde" }, [araclar("hn-araclar"), ana])
      ])]));
      window.addEventListener("scroll", function () { var r = metin.getBoundingClientRect(), oran = Math.min(1, Math.max(0, (window.innerHeight * 0.5 - r.top) / Math.max(1, r.height))); cubuk.style.transform = "scaleX(" + oran.toFixed(3) + ")"; }, { passive: true });
      var k2 = bolum("bolum--alt"); ekle(k2, altBaslik(TUR.ilgili, TUR.ilgiliIkon), el("div", { class: "lb-izgara lb-izgara--ilgili" }, ilgili.map(listeKart)));
      document.body.appendChild(araclar("hn-araclar hn-araclar--alt"));
    },

    envanter: function () {
      var kiyas = KIYAS.oku().filter(function (id) { return URUNLER.some(function (u) { return u.id === id; }); });
      var tepsi = el("div", { class: "ev2-tepsi", hidden: "" });
      var kiyasDugmeleri = [];
      function kiyasta(u) { return kiyas.indexOf(u.id) !== -1; }
      function kiyasDegis(u) { if (kiyasta(u)) { kiyas = kiyas.filter(function (x) { return x !== u.id; }); } else if (kiyas.length < 4) { kiyas.push(u.id); } else { return; } KIYAS.yaz(kiyas); tepsiYaz(); }
      function kiyasDugme(u, kucuk) {
        var d = el("button", { type: "button", class: "ev2-kiyas" + (kucuk ? " ev2-kiyas--kucuk" : ""), "aria-pressed": kiyasta(u) ? "true" : "false", "aria-label": u.ad + " karşılaştırmaya ekle", title: "Karşılaştırmaya ekle" }, [ik("grafik"), kucuk ? null : el("span", { text: "Karşılaştır" })]);
        d.dataset.id = u.id; d.addEventListener("click", function () { kiyasDegis(u); }); kiyasDugmeleri.push(d); return d;
      }
      function tepsiYaz() {
        kiyasDugmeleri = kiyasDugmeleri.filter(function (d) { return d.isConnected; });
        kiyasDugmeleri.forEach(function (d) { d.setAttribute("aria-pressed", kiyas.indexOf(d.dataset.id) !== -1 ? "true" : "false"); });
        tepsi.hidden = !kiyas.length;
        var sec = kiyas.map(function (id) { return URUNLER.filter(function (u) { return u.id === id; })[0]; });
        var temizle = el("button", { type: "button", class: "ev2-tepsi__temizle", "aria-label": "Seçimi temizle" }, [ik("kapat")]); temizle.addEventListener("click", function () { kiyas = []; KIYAS.yaz(kiyas); tepsiYaz(); });
        tepsi.replaceChildren(el("div", { class: "ev2-tepsi__ic" }, [el("ul", { class: "ev2-tepsi__liste" }, [0, 1, 2, 3].map(function (n) { var u = sec[n]; return el("li", { class: "ev2-tepsi__yer" + (u ? "" : " ev2-tepsi__yer--bos") }, u ? [el("img", { src: u.gorsel, alt: "" }), el("span", { text: u.ad })] : [el("span", { text: "Ürün ekle" })]); })),
          el("p", { class: "ev2-tepsi__sayi", text: kiyas.length + " / 4" }), temizle, okBag("Karşılaştır", "envanter.html?bolum=karsilastir&u=" + kiyas.join("-"), "hap hap--dolu hap--ikon")]));
      }
      /* Ürün kartı: menşe bayrağı, üretici işareti, durum ve iki temel değer */
      function kart(u) {
        return el("article", { class: "ev2-kart" }, [
          el("div", { class: "ev2-kart__gorsel" }, [el("img", { src: u.gorsel, alt: "", loading: "lazy" }), el("span", { class: "ev2-kart__mense" }, [bayrak(u.mense), el("span", { text: u.mense })]), kiyasDugme(u, true)]),
          el("div", { class: "ev2-kart__govde" }, [
            el("p", { class: "ev2-kart__yol" }, [ik(katIkon(u.sinif)), el("span", { text: u.sinif })]),
            el("h3", {}, [bag(u.ad, "urun.html?id=" + encodeURIComponent(u.id))]),
            el("p", { class: "ev2-kart__tur", text: u.tur }),
            u.ozellikler.length ? el("dl", { class: "ev2-kart__deger" }, u.ozellikler.slice(0, 2).map(function (o) { return el("div", {}, [el("dt", { text: o[0] }), el("dd", {}, [el("span", { class: "rakam", text: o[1] }), el("span", { text: " " + o[2] })])]); })) : el("p", { class: "ev2-kart__bekle" }, [ik("saat"), el("span", { text: "Teknik künye hazırlanıyor" })]),
            el("div", { class: "ev2-kart__alt" }, [el("span", { class: "ev2-kart__uretici" }, [ureticiLogo(u.uretici), el("span", { text: u.uretici })]), u.durum ? el("span", { class: "ev2-durum ev2-durum--" + norm(u.durum), text: u.durum }) : null])
          ])
        ]);
      }
      function satir(u) {
        return el("article", { class: "ev2-satir" }, [el("img", { src: u.gorsel, alt: "", loading: "lazy" }), el("div", { class: "ev2-satir__ad" }, [el("h3", {}, [bag(u.ad, "urun.html?id=" + encodeURIComponent(u.id))]), el("p", { text: u.tur })]), el("span", { class: "ev2-satir__uretici" }, [ureticiLogo(u.uretici), el("span", { text: u.uretici })]), mense(u), u.durum ? el("span", { class: "ev2-durum ev2-durum--" + norm(u.durum), text: u.durum }) : el("span", { class: "ev2-durum", text: "Hazırlanıyor" }), kiyasDugme(u, true)]);
      }
      function katIkon(ad) { var k = S.envanterAtlasi.filter(function (c) { return c[0] === ad; })[0]; return k ? k[1] : "envanter"; }
      function izgara(liste, gor) { return gor === "liste" ? el("div", { class: "ev2-liste" }, liste.map(satir)) : el("div", { class: "ev2-izgara" }, liste.map(kart)); }
      function anaSayfa(h) {
        var TR = URUNLER.filter(function (u) { return u.mense === "Türkiye"; });
        var alan = P.get("alan") || "Tümü", uretici = P.get("uretici") || "", gor = "kart", sirala = "ad", durum = "";
        var sorguK = el("input", { type: "search", class: "ev2-ara__kutu", placeholder: "Ürün, üretici ya da tür ara", maxlength: "60", "aria-label": "Türkiye envanterinde ara" });
        sorguK.value = P.get("q") || "";
        var sonuc = el("div", { class: "ev2-sonuc" }), sayac = el("p", { class: "et-sayi", "aria-live": "polite" }), daha = el("div", { class: "ev2-daha" });
        var ureticiler = []; TR.forEach(function (u) { if (ureticiler.indexOf(u.uretici) === -1) { ureticiler.push(u.uretici); } });
        var alanlar = ["Tümü"].concat(S.envanterAtlasi.map(function (c) { return c[0]; }).filter(function (a) { return TR.some(function (u) { return u.sinif === a; }); }));
        function alanSec(a) { alan = a; cipler.forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.alan === a ? "true" : "false"); }); karolar.forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.alan === a ? "true" : "false"); }); ciz(); }
        var alanGorsel = function (a, n) { return { "Kara": "assets/foto/hangar-altay.jpg", "Deniz": "assets/foto/hangar-anadolu.jpg", "İnsansız": "assets/foto/hangar-kizilelma.jpg" }[a] || demo(n + 2); };
        /* Sabit şerit: yukarıdaki kutucukların küçültülmüş hali (görsel, karartma, ikon, ad, ürün sayısı) */
        var cipler = alanlar.map(function (a, n) { var adet = a === "Tümü" ? TR.length : TR.filter(function (u) { return u.sinif === a; }).length; var d = el("button", { type: "button", class: "ev2-st" + (a === "Tümü" ? " ev2-st--tum" : ""), "aria-pressed": a === alan ? "true" : "false", style: "--i:" + n }, [a === "Tümü" ? null : el("img", { class: "ev2-st__g", src: alanGorsel(a, n - 1), alt: "", decoding: "async" }), el("span", { class: "ev2-st__ikon" }, [ik(a === "Tümü" ? "envanter" : katIkon(a))]), el("span", { class: "ev2-st__metin" }, [el("span", { class: "ev2-st__ad", text: a }), el("span", { class: "ev2-st__sayi rakam", text: adet + " ürün" })])]); d.dataset.alan = a; d.addEventListener("click", function () { alanSec(a); var h = document.querySelector(".ust"), y = sonuc.getBoundingClientRect().top + window.scrollY - (h ? h.offsetHeight : 0) - 110; window.scrollTo({ top: y, behavior: M.azHareket ? "auto" : "smooth" }); }); return d; });
        var karolar = alanlar.slice(1).map(function (a, n) {
          var adet = TR.filter(function (u) { return u.sinif === a; }).length, d = el("button", { type: "button", class: "ev2-alan", "aria-pressed": a === alan ? "true" : "false" }, [el("img", { src: { "Kara": "assets/foto/hangar-altay.jpg", "Deniz": "assets/foto/hangar-anadolu.jpg", "İnsansız": "assets/foto/hangar-kizilelma.jpg" }[a] || demo(n + 2), alt: "", loading: "lazy" }), el("span", { class: "ev2-alan__ikon" }, [ik(katIkon(a))]), el("span", { class: "ev2-alan__ad", text: a }), el("span", { class: "ev2-alan__sayi rakam", text: adet + " ürün" })]);
          d.dataset.alan = a; d.addEventListener("click", function () { alanSec(alan === a ? "Tümü" : a); sonuc.scrollIntoView({ behavior: M.azHareket ? "auto" : "smooth", block: "start" }); }); return d;
        });
        var gorD = [["kart", "Kart", "foto"], ["liste", "Liste", "dosya"]].map(function (g) { var d = el("button", { type: "button", class: "et-gor", "aria-pressed": g[0] === gor ? "true" : "false" }, [ik(g[2]), el("span", { text: g[1] })]); d.addEventListener("click", function () { gor = g[0]; gorD.forEach(function (x) { x.setAttribute("aria-pressed", x === d ? "true" : "false"); }); ciz(); }); return d; });
        function secim(ad, ikonAd, liste, degis) { var sc = el("select", { class: "ev2-sec__kutu", "aria-label": ad }, liste.map(function (x) { return el("option", { value: x[0], text: x[1] }); })); sc.addEventListener("change", function () { degis(sc.value); ciz(); }); return el("label", { class: "ev2-sec" }, [ik(ikonAd), sc]); }
        var durumSec = secim("Durum", "suzgec", [["", "Tüm durumlar"]].concat(["Envanterde", "Seri üretim", "Test", "Prototip", "Tasarım"].map(function (x) { return [x, x]; })), function (v) { durum = v; });
        /* Üretici: logolu süzgeç şeridi */
        var ureticiD = [""].concat(ureticiler.sort(function (a, c) { return a.localeCompare(c, "tr"); })).map(function (x) { var d = el("button", { type: "button", class: "ev2-ur", "aria-pressed": x === uretici ? "true" : "false" }, [x ? ureticiLogo(x) : el("span", { class: "ulogo ulogo--tum" }, [ik("firmalar")]), el("span", { text: x || "Tümü" })]); d.addEventListener("click", function () { uretici = x; ureticiD.forEach(function (b) { b.setAttribute("aria-pressed", b === d ? "true" : "false"); }); ciz(); }); return d; });
        /* Alan şeridi: görselli kutucuklar ekrandan çıkınca üstte sabit görünür */
        var stRay = el("div", { class: "ev2-st-ray", role: "group", "aria-label": "Alan" }, cipler);
        var stOk = function (ikonAd, ad, y) { var d = el("button", { type: "button", class: "ev2-st-ok", "aria-label": ad, title: ad }, [ik(ikonAd)]); d.addEventListener("click", function () { stKay(y); }); return d; };
        var stKay = function (y) { stRay.scrollBy({ left: y * stRay.clientWidth * 0.75, behavior: M.azHareket ? "auto" : "smooth" }); };
        var yapiskan = el("div", { class: "ev2-yapiskan ev2-yapiskan--gorsel", "aria-hidden": "true" }, [el("div", { class: "kap ev2-yapiskan__ic" }, [stOk("sol", "Önceki alanlar", -1), stRay, stOk("sag", "Sonraki alanlar", 1)])]);
        var siraSec = secim("Sıralama", "sirala", [["ad", "Ada göre"], ["guncel", "Son güncellenen"], ["uretici", "Üreticiye göre"]], function (v) { sirala = v; });
        var goster = 12;
        function uygun() {
          var q = norm(sorguK.value.trim());
          return TR.filter(function (u) { return (alan === "Tümü" || u.sinif === alan) && (!uretici || u.uretici === uretici) && (!durum || u.durum === durum) && (!q || norm(u.ad + " " + u.uretici + " " + u.tur + " " + u.sinif).indexOf(q) !== -1); })
            .sort(function (a, c) { return sirala === "uretici" ? a.uretici.localeCompare(c.uretici, "tr") : sirala === "guncel" ? parseInt(c.guncelleme, 10) - parseInt(a.guncelleme, 10) : (a.kaynakBekliyor === c.kaynakBekliyor ? a.ad.localeCompare(c.ad, "tr", { numeric: true }) : a.kaynakBekliyor ? -1 : 1); });
        }
        function ciz(dahaMi) {
          if (!dahaMi) { goster = 12; }
          var u = uygun();
          sayac.replaceChildren(el("span", { class: "rakam", text: u.length + " ürün" }), el("span", { class: "lb__sayi-alt", text: alan === "Tümü" ? " Türkiye envanterinde" : " " + alan.toLocaleLowerCase("tr") + " alanında" }));
          if (!u.length) { sonuc.replaceChildren(bos("Bu aramayla ürün bulunamadı. Süzgeçleri değiştir ya da başka bir ad dene.")); daha.replaceChildren(); return; }
          sonuc.replaceChildren(izgara(u.slice(0, goster), gor));
          if (u.length > goster) { var d = el("button", { type: "button", class: "hap hap--ikon ev2-daha__dugme" }, [el("span", { text: "Daha fazla göster (" + (u.length - goster) + ")" }), ik("asagi")]); d.addEventListener("click", function () { goster += 12; ciz(true); }); daha.replaceChildren(d); } else { daha.replaceChildren(); }
        }
        sorguK.addEventListener("input", function () { ciz(); });
        var hizli = ["Altay", "Kızılelma", "TCG Anadolu", "Bayraktar TB2", "Hürjet"].map(function (a) { var d = el("button", { type: "button", class: "ev2-ara__cip", text: a }); d.addEventListener("click", function () { sorguK.value = a; alanSec("Tümü"); sonuc.scrollIntoView({ behavior: M.azHareket ? "auto" : "smooth", block: "start" }); }); return d; });
        var envanterde = TR.filter(function (u) { return u.durum === "Envanterde"; }).length;
        ekle(h,
          el("section", { class: "ev2-konsol", "aria-label": "Türkiye envanteri özeti" }, [el("img", { class: "ev2-konsol__fon", src: "assets/foto/hangar-altay.jpg", alt: "" }), el("div", { class: "ev2-konsol__ic" }, [
            el("div", { class: "ev2-konsol__kimlik" }, [bayrak("Türkiye", "bayrak--buyuk"), el("div", {}, [el("h3", { class: "ev2-konsol__bas", text: "Türk savunma ürünleri" }), el("p", { class: "ev2-konsol__alt", text: "Hava, kara, deniz, insansız ve uzay; yerli ürünlerin künyesi, tarihçesi ve envanterdeki yeri." })])]),
            el("ul", { class: "ev2-konsol__rakam" }, [[TR.length, "yerli ürün", "envanter"], [ureticiler.length, "üretici", "firmalar"], [alanlar.length - 1, "alan", "hedef"], [envanterde, "envanterde", "asker"]].map(function (r) { return el("li", {}, [el("span", { class: "ev2-konsol__ikon" }, [ik(r[2])]), el("span", { class: "rakam", text: String(r[0]) }), el("span", { text: r[1] })]); })),
            el("label", { class: "ev2-ara" }, [ik("ara"), sorguK]),
            el("div", { class: "ev2-ara__hizli" }, [el("span", { class: "ev2-ara__hizli-ad", text: "Sık aranan" })].concat(hizli))
          ])]),
          el("div", { class: "ev2-alanlar", role: "group", "aria-label": "Alanlar" }, karolar),
          yapiskan,
          
          el("div", { class: "ev2-arac" }, [sayac, el("div", { class: "ev2-arac__sec" }, [durumSec, siraSec, el("div", { class: "et-gorler", role: "group", "aria-label": "Görünüm" }, gorD)])]),
          sonuc, daha,
          el("a", { class: "ev2-dunya", href: "envanter.html?bolum=ulkeler" }, [el("span", { class: "ev2-dunya__ikon" }, [ik("dunya")]), el("span", { class: "ev2-dunya__metin" }, [el("strong", { text: "Dünya envanteri" }), el("span", { text: "Diğer ülkelerin ürünleri ülke ülke, aynı künye yapısıyla." })]), ik("sag")])
        );
        ciz();
        var kutucuk = h.querySelector(".ev2-alanlar");
        /* Şerit görünürlüğü her kaydırmada ölçülür: kutucuklar üstten çıkınca açılır, sonuçlar bitince kapanır (alt kısımla çakışmaz) */
        if (kutucuk) {
          var acik = false, bekle = 0;
          var olc = function () {
            bekle = 0;
            var ust = (document.querySelector(".ust") || { offsetHeight: 68 }).offsetHeight, k = kutucuk.getBoundingClientRect(), s = sonuc.getBoundingClientRect(), y = yapiskan.offsetHeight || 64;
            /* Yumuşak geçiş: kutucuklar yukarı çıktıkça (son 180 px) şerit kaydırmayla birlikte iner, kutucuklar solar */
            var yy = yapiskan.offsetHeight || 92, sonda = s.bottom <= ust + y + 48, pp = sonda ? 0 : Math.max(0, Math.min(1, (ust + yy + 184 - k.bottom) / 180));
            if (M.azHareket) { pp = pp > 0.5 ? 1 : 0; }
            yapiskan.classList.toggle("ev2-yapiskan--akis", pp > 0 && pp < 1 && !sonda); yapiskan.style.setProperty("--p", pp.toFixed(3)); kutucuk.style.setProperty("--p", pp.toFixed(3)); kutucuk.classList.toggle("ev2-kutucuk--akis", !sonda);
            var goster = pp >= 1 || (pp > 0.5 && !sonda);
            if (goster === acik) { return; }
            acik = goster; yapiskan.classList.toggle("ev2-yapiskan--acik", goster); yapiskan.setAttribute("aria-hidden", goster ? "false" : "true"); cipler.forEach(function (c) { c.tabIndex = goster ? 0 : -1; });
          };
          var iste = function () { if (!bekle) { bekle = window.requestAnimationFrame(olc); } };
          window.addEventListener("scroll", iste, { passive: true }); window.addEventListener("resize", iste); olc();
        }
        cipler.forEach(function (c) { c.tabIndex = -1; });
      }
      function ureticilerSayfa(h) {
        var gruplar = {}; URUNLER.forEach(function (u) { (gruplar[u.uretici] = gruplar[u.uretici] || []).push(u); });
        var adlar = Object.keys(gruplar).sort(function (a, c) { var at = gruplar[a][0].mense === "Türkiye", ct = gruplar[c][0].mense === "Türkiye"; return at === ct ? gruplar[c].length - gruplar[a].length || a.localeCompare(c, "tr") : at ? -1 : 1; });
        ekle(h, el("p", { class: "ev2-not", text: "Ürünleri üreticisine göre gör. Logolar firma tarafından yüklendiğinde baş harf işaretinin yerini alır." }),
          el("div", { class: "ev2-uretici-izgara" }, adlar.map(function (a) { var g = gruplar[a], m = g[0].mense; var alanAd = []; g.forEach(function (u) { if (alanAd.indexOf(u.sinif) === -1) { alanAd.push(u.sinif); } });
            return el("a", { class: "ev2-uretici", href: m === "Türkiye" ? "envanter.html?uretici=" + encodeURIComponent(a) : "envanter.html?bolum=ulkeler&ulke=" + encodeURIComponent(m) }, [ureticiLogo(a, "ulogo--buyuk"), el("span", { class: "ev2-uretici__ad", text: a }), el("span", { class: "ev2-uretici__mense" }, [bayrak(m), el("span", { text: m })]), el("span", { class: "ev2-uretici__alt", text: g.length + " ürün, " + alanAd.slice(0, 2).join(", ") + (alanAd.length > 2 ? " ve diğer" : "") })]); })));
      }
      function ulkelerSayfa(h) {
        var gruplar = {}; URUNLER.forEach(function (u) { (gruplar[u.mense] = gruplar[u.mense] || []).push(u); });
        var secili = P.get("ulke");
        if (secili && gruplar[secili]) {
          var g = gruplar[secili], alanAd = []; g.forEach(function (u) { if (alanAd.indexOf(u.sinif) === -1) { alanAd.push(u.sinif); } });
          var ure = []; g.forEach(function (u) { if (ure.indexOf(u.uretici) === -1) { ure.push(u.uretici); } });
          document.querySelector(".lh__baslik").textContent = secili; document.title = secili + " | Envanter | Milli Müdafaa";
          ekle(h, el("div", { class: "ev2-ulke-bas" }, [bayrak(secili, "bayrak--buyuk"), el("div", {}, [el("h3", { text: secili + " envanteri" }), el("p", { class: "ev2-not", text: "Kayıtlı ürünler alanlarına göre. Sayılar Milli Müdafaa envanterindeki kayıtları gösterir." })]), okBag("Tüm ülkeler", "envanter.html?bolum=ulkeler")]),
            el("ul", { class: "ev2-ozet-rakam" }, [[g.length, "kayıtlı ürün"], [alanAd.length, "alan"], [ure.length, "üretici"]].map(function (r) { return el("li", {}, [el("span", { class: "rakam", text: String(r[0]) }), el("span", { text: r[1] })]); })));
          alanAd.forEach(function (a) { var l = g.filter(function (u) { return u.sinif === a; }); ekle(h, el("h3", { class: "ev2-grup" }, [ik(katIkon(a)), el("span", { text: a }), el("span", { class: "rakam ev2-grup__sayi", text: l.length + " ürün" })]), izgara(l, "liste")); });
          return;
        }
        var adlar = Object.keys(gruplar).sort(function (a, c) { return a === "Türkiye" ? -1 : c === "Türkiye" ? 1 : a.localeCompare(c, "tr", { numeric: true }); });
        ekle(h, el("p", { class: "ev2-not", text: "Ülkeye göre envanter. Türkiye ayrıntılı vitrinde, diğer ülkeler sade liste görünümünde." }),
          el("ul", { class: "ev2-ulkeler" }, adlar.map(function (a) { var g = gruplar[a], alanAd = []; g.forEach(function (u) { if (alanAd.indexOf(u.sinif) === -1) { alanAd.push(u.sinif); } });
            return el("li", {}, [el("a", { class: "ev2-ulke" + (a === "Türkiye" ? " ev2-ulke--tr" : ""), href: a === "Türkiye" ? "envanter.html" : "envanter.html?bolum=ulkeler&ulke=" + encodeURIComponent(a) }, [bayrak(a, "bayrak--orta"), el("span", { class: "ev2-ulke__ad", text: a }), el("span", { class: "ev2-ulke__alan", text: alanAd.slice(0, 3).join(", ") + (alanAd.length > 3 ? " ve " + (alanAd.length - 3) + " alan daha" : "") }), el("span", { class: "ev2-ulke__sayi" }, [el("span", { class: "rakam", text: String(g.length) }), el("span", { text: "ürün" })]), ik("sag")])]); })));
      }
      function karsilastirSayfa(h) {
        var kimlik = (P.get("u") || "").split("-").filter(Boolean); if (kimlik.length < 2) { kimlik = kiyas.length >= 2 ? kiyas : URUNLER.filter(function (u) { return u.ozellikler.length; }).slice(0, 3).map(function (u) { return u.id; }); }
        var sec = kimlik.map(function (id) { return URUNLER.filter(function (u) { return u.id === id; })[0]; }).filter(Boolean).slice(0, 3);
        var tablo2 = el("div", { class: "ev2-kiyas-tablo" }), ustKart = el("div", { class: "ev2-kiyas-kartlar" });
        function ciz() {
          ustKart.replaceChildren.apply(ustKart, [0, 1, 2].map(function (n) {
            var u = sec[n], sc = el("select", { class: "ev2-sec__kutu", "aria-label": (n + 1) + ". ürün" }, [el("option", { value: "", text: "Ürün seç" })].concat(URUNLER.map(function (x) { var o = el("option", { value: x.id, text: x.ad + ", " + x.mense }); if (u && x.id === u.id) { o.selected = true; } return o; })));
            sc.addEventListener("change", function () { var y = URUNLER.filter(function (x) { return x.id === sc.value; })[0]; if (y) { sec[n] = y; } else { sec.splice(n, 1); } sec = sec.filter(Boolean); KIYAS.yaz(sec.map(function (x) { return x.id; })); ciz(); });
            return el("article", { class: "ev2-kiyas-kart" + (u ? "" : " ev2-kiyas-kart--bos") }, u ? [el("img", { src: u.gorsel, alt: "" }), mense(u), el("h3", {}, [bag(u.ad, "urun.html?id=" + encodeURIComponent(u.id))]), el("p", { class: "ev2-kart__tur", text: u.tur }), el("label", { class: "ev2-sec" }, [ik("sirala"), sc])] : [el("span", { class: "ev2-kiyas-kart__arti" }, [ik("envanter")]), el("p", { text: "Karşılaştırmak için ürün seç" }), el("label", { class: "ev2-sec" }, [ik("ara"), sc])]);
          }));
          var alanlar = []; sec.forEach(function (u) { u.ozellikler.forEach(function (o) { if (alanlar.indexOf(o[0]) === -1) { alanlar.push(o[0]); } }); });
          function deger(u, a) { var o = u.ozellikler.filter(function (x) { return x[0] === a; })[0]; return o ? o[1] + " " + o[2] : "Veri yok"; }
          var satirlar2 = [["Üretici", function (u) { return u.uretici; }], ["Menşe", function (u) { return u.mense; }], ["Alan", function (u) { return u.sinif; }], ["Durum", function (u) { return u.durum || "Kaynak bekleniyor"; }]].concat(alanlar.map(function (a) { return [a, function (u) { return deger(u, a); }]; }));
          tablo2.replaceChildren(sec.length < 2 ? bos("Karşılaştırmak için en az iki ürün seç.") : el("div", { class: "tablo-kay" }, [el("table", { class: "tablo ev2-kiyas-t" }, [el("thead", {}, [el("tr", {}, [el("th", { scope: "col", text: "Özellik" })].concat(sec.map(function (u) { return el("th", { scope: "col", text: u.ad }); })))]), el("tbody", {}, satirlar2.map(function (s) { var d = sec.map(s[1]); var ayni = d.every(function (x) { return x === d[0]; }); return el("tr", { class: ayni ? "" : "ev2-kiyas-t--fark" }, [el("th", { scope: "row", text: s[0] })].concat(d.map(function (x) { return el("td", { text: x }); }))); }))])]));
        }
        ekle(h, el("p", { class: "ev2-not", text: "En çok üç ürünü yan yana kıyasla. Farklı değerler vurgulanır; her değerin kaynağı ürün sayfasında yazılıdır." }), ustKart, tablo2); ciz();
      }
      sekmeliSayfa("envanter", [B("Türkiye Envanteri", anaSayfa), B("Ülkeler", function (h) { window.MM_EK.ulkelerSayfa(h); }), B("Karşılaştır", function (h) { window.MM_EK.karsilastirSayfa(h); }, "karsilastir")]);
      kok.appendChild(tepsi); tepsiYaz();
    },

    urun: function () {
      var u = URUNLER.filter(function (x) { return x.id === P.get("id"); })[0] || URUNLER.filter(function (x) { return x.durum === "Envanterde" && x.mense === "Türkiye"; })[0];
      var a = urunAyrinti(u), bekle = "Resmî kaynak bekleniyor";
      ustAlan({ yol: [["Envanter", "envanter.html"], [u.sinif, "envanter.html?alan=" + encodeURIComponent(u.sinif)], [u.ad]], etiket: u.tur, baslik: u.ad, metin: "", anahtar: "envanter" });
      document.title = u.ad + " | Envanter | Milli Müdafaa";
      var k = bolum("bolum--sayfa"), pano = el("div", { class: "ud" }); k.appendChild(pano);
      var kiyas = KIYAS.oku(), varMi = kiyas.indexOf(u.id) !== -1;
      var kiyasD = el("button", { type: "button", class: "ud-eylem", "aria-pressed": varMi ? "true" : "false" }, [ik("grafik"), el("span", { text: varMi ? "Karşılaştırmada" : "Karşılaştırmaya ekle" })]);
      var kiyasGit = okBag("Karşılaştır", "envanter.html?bolum=karsilastir", "hap hap--ikon ud-eylem__git");
      function kiyasYaz() { kiyasGit.hidden = kiyas.length < 2; kiyasGit.href = "envanter.html?bolum=karsilastir&u=" + kiyas.join("-"); }
      kiyasD.addEventListener("click", function () { var i = kiyas.indexOf(u.id); if (i === -1) { kiyas = kiyas.concat([u.id]).slice(-3); } else { kiyas.splice(i, 1); } KIYAS.yaz(kiyas); var var2 = kiyas.indexOf(u.id) !== -1; kiyasD.setAttribute("aria-pressed", var2 ? "true" : "false"); kiyasD.lastChild.textContent = var2 ? "Karşılaştırmada" : "Karşılaştırmaya ekle"; kiyasYaz(); });
      kiyasYaz();
      var paylasD = el("button", { type: "button", class: "ud-eylem" }, [ik("paylas"), el("span", { text: "Paylaş" })]); paylasD.addEventListener("click", function () { paylas(u.ad); });
      var hangarda = D.hangar.some(function (s) { return s.urunler.some(function (x) { return x.ad === u.ad; }); });
      function bolumBas(id, baslik, ikonAd) { return el("h2", { class: "ud-bas", id: id }, [ik(ikonAd), el("span", { text: baslik })]); }
      function deger(v) { return v === null || v === undefined || v === "" ? el("span", { class: "ud-bekle", text: bekle }) : el("span", { text: String(v) }); }
      var bolumler = [["genel", "Genel bakış"], ["kunye", "Künye"], ["teknik", "Teknik özellikler"], ["tarihce", "Tarihçe"], ["envanterde", "Envanterde"], ["haberler", "Haberler"]];
      var nav = el("nav", { class: "ud-nav", "aria-label": "Sayfa bölümleri" }, [el("ul", {}, bolumler.map(function (b) { return el("li", {}, [el("a", { href: "#" + b[0], text: b[1] })]); }))]);
      var benzer = URUNLER.filter(function (x) { return x.sinif === u.sinif && x.id !== u.id; }).slice(0, 4);
      ekle(pano,
        el("div", { class: "ud-vitrin" }, [el("img", { src: u.gorsel, alt: u.ad }), el("span", { class: "ud-vitrin__mense" }, [bayrak(u.mense), el("span", { text: u.mense })]), u.durum ? el("span", { class: "ev2-durum ev2-durum--" + norm(u.durum) + " ud-vitrin__durum", text: u.durum }) : null]),
        el("ul", { class: "ud-kimlik" }, [
          el("li", {}, [el("span", { class: "ud-kimlik__ad", text: "Menşei" }), el("span", { class: "ud-kimlik__deger" }, [bayrak(u.mense, "bayrak--orta"), el("span", { text: u.mense })])]),
          el("li", {}, [el("span", { class: "ud-kimlik__ad", text: "Üretici" }), el("a", { class: "ud-kimlik__deger", href: ureticiUrl(u.uretici) }, [ureticiLogo(u.uretici), el("span", { text: u.uretici })])]),
          el("li", {}, [el("span", { class: "ud-kimlik__ad", text: "Tür" }), el("span", { class: "ud-kimlik__deger" }, [ik(u.sinif === "Kara" ? "kara" : u.sinif === "Deniz" ? "deniz" : u.sinif === "İnsansız" ? "insansiz" : u.sinif === "Uzay" ? "uzay" : "envanter"), el("span", { text: u.tur })])]),
          el("li", {}, [el("span", { class: "ud-kimlik__ad", text: "Geliştirme" }), el("span", { class: "ud-kimlik__deger" }, [ik("takvim"), a.baslangic ? el("span", { text: a.baslangic + " – bugün" }) : el("span", { class: "ud-bekle", text: bekle })])])
        ]),
        el("div", { class: "ud-eylemler" }, [kiyasD, kiyasGit, hangarda ? okBag("Hangar'da incele", "hangar.html", "ud-eylem ud-eylem--bag") : null, paylasD, okBag("Düzeltme bildir", "metin.html?s=duzeltme-bildir", "ud-eylem ud-eylem--bag")]),
        nav,
        bolumBas("genel", "Genel bakış", "bilgi"), el("p", { class: "ud-metin", text: a.ozet }),
        bolumBas("kunye", "Künye", "dosya"),
        el("dl", { class: "ud-kunye" }, [["Ürün adı", u.ad], ["Tür", u.tur], ["Alan", u.sinif], ["Alt kategori", u.alt || u.tur], ["Üretici", u.uretici], ["Menşei", u.mense], ["Durum", u.durum], ["Program başlangıcı", a.baslangic], ["Envanterdeki adet", a.adet === null ? null : a.adet ? a.adet + " adet" : "Henüz teslimat yok"], ["Son güncelleme", u.guncelleme]].map(function (r) { return el("div", {}, [el("dt", { text: r[0] }), el("dd", {}, [deger(r[1])])]); })),
        bolumBas("teknik", "Teknik özellikler", "grafik"),
        u.ozellikler.length ? el("div", { class: "tablo-kay" }, [el("table", { class: "tablo ud-tablo" }, [el("thead", {}, [el("tr", {}, ["Özellik", "Değer", "Kaynak"].map(function (t) { return el("th", { scope: "col", text: t }); }))]), el("tbody", {}, u.ozellikler.map(function (o) { return el("tr", {}, [el("th", { scope: "row", text: o[0] }), el("td", {}, [el("span", { class: "rakam", text: o[1] }), el("span", { text: " " + o[2] })]), el("td", { class: "kaynak", text: "Üretici yayını" })]); }))])]) : el("p", { class: "ud-bos" }, [ik("saat"), el("span", { text: "Teknik değerler üreticinin resmî yayınlarından doğrulanarak eklenecek." })]),
        bolumBas("tarihce", "Tarihçe", "saat"),
        a.tarihce.length ? el("ol", { class: "ud-tarihce" }, a.tarihce.map(function (t, n) { return el("li", { class: n === a.tarihce.length - 1 ? "ud-tarihce--son" : "" }, [el("span", { class: "ud-tarihce__yil rakam", text: String(t.yil) }), el("div", { class: "ud-tarihce__govde" }, [el("h3", { text: t.baslik }), el("p", { text: t.metin }), t.ortak.length ? el("p", { class: "ud-tarihce__ortak" }, [el("span", { text: "Birlikte:" })].concat(t.ortak.map(function (o) { return el("span", { class: "ud-ortak" }, [ureticiLogo(o, "ulogo--kucuk"), el("span", { text: o })]); }))) : null])]); })) : el("p", { class: "ud-bos" }, [ik("saat"), el("span", { text: "Tarihçe; proje başlangıcı, ortaklar ve kilometre taşlarıyla resmî kaynaklardan doğrulanarak eklenecek." })]),
        bolumBas("envanterde", "Envanterde", "asker"),
        el("div", { class: "ud-envanter" }, [
          el("div", { class: "ud-envanter__buyuk" }, [bayrak(u.mense, "bayrak--orta"), el("span", { class: "ud-envanter__sayi rakam", text: a.adet ? String(a.adet) : "—" }), el("span", { class: "ud-envanter__ad", text: a.adet === null ? bekle : a.adet ? u.mense + " envanterindeki adet" : "Henüz envantere girmedi; program " + u.durum.toLocaleLowerCase("tr") + " aşamasında." })]),
          a.dagilim.length ? el("ul", { class: "ud-envanter__dagilim" }, a.dagilim.map(function (d) { var c = el("span", { class: "ud-envanter__cubuk" }); c.style.setProperty("--oran", (d[1] / a.adet).toFixed(3)); return el("li", {}, [el("span", { text: d[0] }), el("span", { class: "ud-envanter__alan" }, [c]), el("span", { class: "rakam", text: String(d[1]) })]); })) : null,
          el("div", { class: "ud-envanter__kullanan" }, [el("p", { class: "ud-envanter__alt", text: a.adet ? "Kullanan ülkeler" : "Geliştiren ülke" }), el("ul", { class: "ud-ulkeler" }, [u.mense].concat(a.kullanicilar).map(function (x) { return el("li", {}, [bayrak(x), el("span", { text: x })]); }))]),
          el("p", { class: "kaynak", text: a.adet === null ? "Adet bilgisi resmî açıklamalarla doğrulandığında yayımlanır." : "Kaynak: kurum açıklamaları. Son güncelleme " + u.guncelleme + "." })
        ]),
        a.ortaklar.length ? el("div", { class: "ud-ortaklar" }, [el("p", { class: "ud-envanter__alt", text: "Programdaki firmalar" }), el("ul", {}, [u.uretici].concat(a.ortaklar).map(function (o, n) { return el("li", {}, [el("a", { href: ureticiUrl(o) }, [ureticiLogo(o), el("span", { class: "ud-ortaklar__ad", text: o }), el("span", { class: "ud-ortaklar__rol", text: n ? "Alt yüklenici" : "Ana yüklenici" })])]); }))]) : null,
        bolumBas("haberler", u.ad + " ile ilgili haberler", "gundem"),
        el("div", { class: "ud-haberler" }, HABERLER.slice(3, 6).map(listeKart)),
        benzer.length ? el("h2", { class: "ud-bas" }, [ik("envanter"), el("span", { text: "Aynı alandaki ürünler" })]) : null,
        benzer.length ? el("div", { class: "ud-benzer" }, benzer.map(function (x) { return el("a", { class: "ud-benzer__kart", href: "urun.html?id=" + encodeURIComponent(x.id) }, [el("img", { src: x.gorsel, alt: "", loading: "lazy" }), el("span", { class: "ud-benzer__ad", text: x.ad }), el("span", { class: "ud-benzer__alt" }, [bayrak(x.mense), el("span", { text: x.tur })])]); })) : null,
        el("div", { class: "ud-hata" }, [ik("bayrak"), el("p", { text: "Bu üründe hatalı ya da eksik bilgi mi gördün? Kaynağıyla birlikte bildir, editör ekibi doğrulayıp günceller." }), okBag("Düzeltme bildir", "metin.html?s=duzeltme-bildir", "hap hap--ikon")])
      );
      /* Bölüm gezgini: okunan bölüm işaretlenir */
      var baglar = nav.querySelectorAll("a");
      if ("IntersectionObserver" in window) { var g = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { baglar.forEach(function (b) { b.toggleAttribute("aria-current", b.getAttribute("href") === "#" + e.target.id); }); } }); }, { rootMargin: "-30% 0px -60% 0px" }); bolumler.forEach(function (b) { var t = document.getElementById(b[0]); if (t) { g.observe(t); } }); }
    },

    hangar: function () {
      var tum = [].concat.apply([], D.hangar.map(function (s) { return s.urunler.map(function (u) { return { u: u, sinif: s.ad, ikon: s.ikon }; }); })), git = function () {};
      /* Kapak: sergi salonu. Tam genişlikte platform sahnesi yana kayar; altta film şeridi ve sayaç. */
      function sahne(h) {
        var k = el("div", { class: "ok__ic hg__ustluk" }), kutu = el("div", { class: "ok ok--hg hg--icte" }, [k]);
        h.appendChild(kutu);
        var ray = el("ul", { class: "hg__ray", tabindex: "0", "aria-label": "Platformlar" }, tum.map(function (x, n) {
          return el("li", { class: "hg__kare" }, [el("img", { src: x.u.gorsel, alt: x.u.gercek ? x.u.ad : "", loading: n ? "lazy" : "eager" }), el("div", { class: "hg__metin" }, [el("p", { class: "etiket etiket--dolu", text: x.sinif }), el("h2", { text: x.u.ad }), el("p", { class: "hg__tur", text: x.u.tur }), el("div", { class: "hg__eylem" }, [bag("Envanter kartı", "envanter.html", "hap hap--dolu")])])]);
        }));
        var sayac = el("p", { class: "hg__sayac rakam", "aria-live": "polite" });
        var kucukler = tum.map(function (x, n) { var d = el("button", { type: "button", class: "hg__kucuk", "aria-pressed": "false", "aria-label": x.u.ad }, [el("img", { src: x.u.gorsel, alt: "", loading: "lazy" }), el("span", { text: x.u.ad })]); d.addEventListener("click", function () { git(n); }); return d; });
        var serit = el("div", { class: "hg__serit", role: "group", "aria-label": "Platform seç" }, kucukler);
        function aktif() { return Math.round(ray.scrollLeft / Math.max(1, ray.clientWidth)); }
        function yaz() { var n = Math.max(0, Math.min(tum.length - 1, aktif())); sayac.textContent = M.iki(n + 1) + " / " + M.iki(tum.length); kucukler.forEach(function (d, i) { d.setAttribute("aria-pressed", i === n ? "true" : "false"); }); var d = kucukler[n]; if (d.offsetLeft < serit.scrollLeft || d.offsetLeft + d.offsetWidth > serit.scrollLeft + serit.clientWidth) { serit.scrollLeft = d.offsetLeft - serit.clientWidth / 2 + d.offsetWidth / 2; } }
        git = function (n, yukari) { ray.scrollTo({ left: ((n + tum.length) % tum.length) * ray.clientWidth, behavior: M.azHareket ? "auto" : "smooth" }); if (yukari) { kutu.scrollIntoView({ behavior: M.azHareket ? "auto" : "smooth", block: "start" }); } };
        var bekle = null; ray.addEventListener("scroll", function () { if (bekle) { return; } bekle = window.requestAnimationFrame(function () { bekle = null; yaz(); }); }, { passive: true });
        var geri = el("button", { type: "button", class: "yuvarlak", "aria-label": "Önceki platform" }, [ik("sol")]), ileri = el("button", { type: "button", class: "yuvarlak", "aria-label": "Sonraki platform" }, [ik("sag")]);
        geri.addEventListener("click", function () { git(aktif() - 1); }); ileri.addEventListener("click", function () { git(aktif() + 1); });
        ekle(k, el("div", { class: "hg__ust" }, [el("div", { class: "hg__kontrol" }, [sayac, geri, ileri])]));
        ekle(kutu, ray, el("div", { class: "hg__seritkap" }, [serit]));
        yaz();
      }
      sekmeliSayfa("hangar", [
        B("Platformlar", function (h) {
          sahne(h);
          D.hangar.forEach(function (s) {
            ekle(h, el("div", { class: "hg-sinif" }, [ik(s.ikon, "hg-sinif__ikon"), el("h3", { text: s.ad }), el("span", { class: "hg-sinif__sayi rakam", text: s.urunler.length + " platform" })]),
              el("ul", { class: "hg-izgara" }, s.urunler.map(function (u) { var n = tum.map(function (x) { return x.u; }).indexOf(u); var d = el("button", { type: "button", class: "hg-kart", "aria-label": u.ad + " platformunu sahnede göster" }, [el("img", { src: u.gorsel, alt: "", loading: "lazy" }), el("span", { class: "hg-kart__metin" }, [el("span", { class: "hg-kart__ad", text: u.ad }), el("span", { class: "hg-kart__tur", text: u.tur })]), ik("buyut", "hg-kart__ikon")]); d.addEventListener("click", function () { git(n, true); }); return el("li", {}, [d]); })));
          });
        }),
        B("Ölçek Kıyası", function (h) {
          /* Ölçek cetveli: platformlar aynı ölçekte yan yana; insan boyu referansı ve seçmeli kıyas */
          var en = Math.max.apply(null, S.olcek.map(function (o) { return o[1]; })), secili = S.olcek.map(function (o) { return o[0]; }), insan = true;
          var IKON = function (ad) { return /korvet|fırkateyn|gemi/i.test(ad) ? "deniz" : /uçak/i.test(ad) ? "ucak" : /insansız/i.test(ad) ? "insansiz" : "kara"; };
          var cetvel = el("div", { class: "olc" }), cipler = el("div", { class: "ak-cipler", role: "group", "aria-label": "Kıyaslanacak platformlar" });
          S.olcek.forEach(function (o) { var b = el("button", { type: "button", class: "lk__cip", "aria-pressed": "true" }, [ik(IKON(o[0])), el("span", { text: o[0] })]); b.addEventListener("click", function () { var i = secili.indexOf(o[0]); if (i === -1) { secili.push(o[0]); } else if (secili.length > 1) { secili.splice(i, 1); } b.setAttribute("aria-pressed", secili.indexOf(o[0]) !== -1 ? "true" : "false"); ciz(); }); cipler.appendChild(b); });
          var ins = el("input", { type: "checkbox", id: "olc-insan", checked: "" }); ins.addEventListener("change", function () { insan = ins.checked; ciz(); });
          function ciz() {
            var l = S.olcek.filter(function (o) { return secili.indexOf(o[0]) !== -1; }).sort(function (a, b) { return b[1] - a[1]; }), m = Math.max.apply(null, l.map(function (o) { return o[1]; }));
            var adim = m > 60 ? 20 : m > 20 ? 5 : 2, isaret = []; for (var x = 0; x <= m; x += adim) { isaret.push(el("span", { class: "olc__isaret rakam", style: "left:" + (x / m * 100).toFixed(2) + "%", text: x + " m" })); }
            cetvel.replaceChildren(el("div", { class: "olc__cetvel", "aria-hidden": "true" }, isaret), el("ul", { class: "olc__liste" }, l.map(function (o) { return el("li", { class: "olc__s" }, [el("span", { class: "olc__ad" }, [ik(IKON(o[0])), el("span", { text: o[0] })]), el("span", { class: "olc__iz" }, [el("span", { class: "olc__cubuk", style: "width:" + (o[1] / m * 100).toFixed(2) + "%" }, [el("span", { class: "olc__deger rakam", text: o[1].toLocaleString("tr-TR") + " m" })])])]); }).concat(insan ? [el("li", { class: "olc__s olc__s--insan" }, [el("span", { class: "olc__ad" }, [ik("kisi"), el("span", { text: "İnsan (1,8 m)" })]), el("span", { class: "olc__iz" }, [el("span", { class: "olc__cubuk olc__cubuk--insan", style: "width:" + Math.max(0.6, 1.8 / m * 100).toFixed(2) + "%" }, [el("span", { class: "olc__deger rakam", text: "1,8 m" })])])])] : [])),
              el("p", { class: "olc__not" }, [ik("bilgi"), el("span", { text: "En büyük seçili platform " + l[0][0] + "; boyu bir insanın yaklaşık " + Math.round(l[0][1] / 1.8) + " katı." })]));
          }
          ekle(h, el("div", { class: "olc-ust" }, [cipler, el("label", { class: "uy-anahtar", for: "olc-insan" }, [ins, el("span", { class: "uy-anahtar__ray", "aria-hidden": "true" }), el("span", {}, [el("strong", { text: "İnsan boyuyla kıyasla" }), el("span", { text: "1,8 m referans" })])])]), cetvel); ciz();
        }),
        B("Duvar Kâğıtları ve Posterler", function (h) {
          /* Poster duvarı: cihaz seç (masaüstü / telefon), görsel o oranda çerçevelenir; çözünürlük etiketiyle indir */
          var cihaz = "masaustu", duvar = el("div", { class: "pd" });
          var sec = el("div", { class: "ak-gorunum", role: "group", "aria-label": "Cihaz" }, [["masaustu", "Masaüstü", "dosya", "2560 × 1440"], ["telefon", "Telefon", "telefon", "1179 × 2556"]].map(function (c) { var b = el("button", { type: "button", class: "ak-gorunum__d", "aria-pressed": c[0] === cihaz ? "true" : "false" }, [ik(c[2]), el("span", { text: c[1] })]); b.addEventListener("click", function () { cihaz = c[0]; sec.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); M.gecis ? M.gecis(ciz) : ciz(); }); b.dataset.boyut = c[3]; return b; }));
          function ciz() { var boyut = cihaz === "masaustu" ? "2560 × 1440" : "1179 × 2556"; duvar.className = "pd pd--" + cihaz; duvar.replaceChildren.apply(duvar, D.hangar.map(function (s) { var u = s.urunler[0]; return el("article", { class: "pd__k" }, [el("span", { class: "pd__cerceve" }, [el("img", { src: u.gorsel, alt: u.ad + " " + (cihaz === "masaustu" ? "masaüstü" : "telefon") + " duvar kâğıdı", loading: "lazy" }), cihaz === "telefon" ? el("span", { class: "pd__saat rakam", "aria-hidden": "true", text: "09:41" }) : null]), el("div", { class: "pd__govde" }, [el("span", { class: "pd__tur", text: s.ad }), el("strong", { text: u.ad }), el("a", { class: "hap hap--kucuk hap--ikon", href: u.gorsel, download: "" }, [ik("asagi"), el("span", { text: "İndir · " + boyut })])])]); })); }
          ekle(h, el("div", { class: "olc-ust" }, [el("p", { class: "ak-bas__alt", text: "Hangar platformlarının yüksek çözünürlüklü görselleri; cihazını seç, ekranda nasıl duracağını gör, indir." }), sec]), duvar); ciz();
        })
      ]);
    },

    firmalar: function () {
      var sorgu = "", sehir = "", tur = "Tümü", rehberCiz = function () {};
      function harf(f) { return f.ad.replace("Örnek ", "").charAt(0).toLocaleUpperCase("tr"); }
      sekmeliSayfa("firmalar", [
        B("Katalog", function (h) {
          /* Logo öne çıkan dikey kartlar; sağda (telefonda üstte) görselli kategori kutuları */
          var kat = "", alan = el("div", { class: "fr-izgara" }), sayac = el("p", { class: "fr-sayi", "aria-live": "polite" });
          var ara = el("input", { type: "search", class: "hm__ara rh__ara", placeholder: "Firma, şehir ya da alan ara", maxlength: "60", "aria-label": "Firma rehberinde ara" });
          ara.addEventListener("input", function () { sorgu = norm(ara.value.trim()); ciz(); });
          var turler = ["Tümü", "Ana yüklenici", "KOBİ", "Girişim", "Küme", "Kurum"];
          var turDugme = turler.map(function (t) { var d = el("button", { type: "button", class: "lk__cip", "aria-pressed": t === tur ? "true" : "false", text: t }); d.addEventListener("click", function () { tur = t; turDugme.forEach(function (x, i) { x.setAttribute("aria-pressed", turler[i] === tur ? "true" : "false"); }); ciz(); }); return d; });
          var katDugme = [["Tüm kategoriler", "firmalar", "assets/foto/demo-06.jpg"]].concat(FKAT).map(function (k, n) {
            var adet = n === 0 ? D.firmalar.length : D.firmalar.filter(function (f) { return firmaKat(f) === k[0]; }).length;
            var d = el("button", { type: "button", class: "fr-kat", "aria-pressed": n === 0 ? "true" : "false" }, [el("img", { src: k[2], alt: "", loading: "lazy" }), ik(k[1], "fr-kat__ikon"), el("span", { class: "fr-kat__ad", text: k[0] }), el("span", { class: "fr-kat__sayi rakam", text: String(adet) })]);
            d.addEventListener("click", function () { kat = n === 0 ? "" : k[0]; katDugme.forEach(function (x) { x.setAttribute("aria-pressed", x === d ? "true" : "false"); }); ciz(); if (window.matchMedia("(max-width: 63.99rem)").matches) { alan.scrollIntoView({ behavior: M.azHareket ? "auto" : "smooth", block: "start" }); } });
            return d;
          });
          function ciz() {
            var u = D.firmalar.filter(function (f) { return (tur === "Tümü" || f.tur === tur) && (!kat || firmaKat(f) === kat) && (!sorgu || norm(f.ad + " " + f.sehir + " " + f.alan + " " + firmaKat(f)).indexOf(sorgu) !== -1); }).sort(function (a, b) { return a.ad.localeCompare(b.ad, "tr"); });
            sayac.replaceChildren(el("span", { class: "rakam", text: u.length + " firma" }), el("span", { class: "lb__sayi-alt", text: kat ? " " + kat.toLocaleLowerCase("tr") + " kategorisinde" : " rehberde" }));
            alan.replaceChildren.apply(alan, u.length ? u.map(function (f) {
              return el("article", { class: "fr-kart" }, [el("div", { class: "fr-kart__logo" }, [firmaLogo(f)]), el("div", { class: "fr-kart__govde" }, [el("h3", {}, [bag(f.ad, "firma.html?id=" + encodeURIComponent(f.id))]), el("p", { class: "fr-kart__kat", text: f.alan })])]);
            }) : [bos("Bu süzgeçle firma bulunamadı. Aramayı ya da kategoriyi değiştir.")]);
          }
          ekle(h, el("div", { class: "fr-duzen" }, [
            el("div", { class: "fr-ana" }, [el("div", { class: "fr-arac" }, [el("label", { class: "hm__kutu rh-ara" }, [ik("ara"), ara]), el("a", { class: "fr-oner", href: "firmalar.html?bolum=firma-oner" }, [ik("firmalar"), el("span", { text: "Firma Öner / Ekle" })])]), el("div", { class: "lk et-serit fr-serit" }, [el("div", { class: "lk__ic" }, [el("p", { class: "lk__ad", text: "Tür" }), el("div", { class: "lk__ray", role: "group", "aria-label": "Firma türü" }, turDugme)])]), sayac, alan]),
            el("aside", { class: "fr-yan" }, [el("h3", { class: "fr-yan__bas", text: "Kategoriler" }), el("div", { class: "fr-katlar", role: "group", "aria-label": "Firma kategorileri" }, katDugme),
              el("div", { class: "fr-ekle" }, [ik("firmalar", "fr-ekle__ikon"), el("p", { class: "fr-ekle__ad", text: "Firman rehberde yok mu?" }), el("p", { class: "fr-ekle__alt", text: "Rehberde görmek istediğin firmayı öner; editör ekibi doğrulayıp yayımlar." }), el("div", { class: "fr-ekle__eylem" }, [el("a", { class: "hap hap--dolu hap--ikon", href: "firmalar.html?bolum=firma-oner" }, [el("span", { text: "Firma Öner / Ekle" }), ik("sag")])])])])
          ])); ciz();
        }),
        B("Kümeler ve Birlikler", function (h) { ekle(h, giris("Savunma sanayisindeki firmaları bir araya getiren kümeler ve sektör dernekleri. Karta dokun; amacı, üye firmaları ve etkinlikleri açılsın."), kartlar(S.firmalar.kumeler.map(function (k, n) { return { ikon: "firmalar", ust: k.ust, baslik: k.baslik, metin: k.metin, url: "kume.html?id=k" + (n + 1) }; }), "ikon")); }),
        B("Kurumlar", function (h) {
          /* Resmi kurumlar: logo alanı, görev tanımı ve kurumun kendi sitesine bağlantı */
          ekle(h, giris("Savunma sanayisinde görev alan resmi kurumlar. Bağlantılar kurumların kendi sitelerine yeni sekmede açılır."), el("ul", { class: "kr-izgara" }, S.firmalar.kurumlar.map(function (k) {
            return el("li", {}, [el("a", { class: "kr-kart", href: k.url, target: "_blank", rel: "noopener noreferrer" }, [el("span", { class: "kr-kart__logo", "aria-hidden": "true" }, [el("span", { text: k.kisa })]), el("span", { class: "kr-kart__tur" }, [ik({ "Bakanlık": "bayrak", "Tedarik makamı": "dosya", "Araştırma kurumu": "akademi", "Kamu kuruluşu": "firmalar", "Belgelendirme kuruluşu": "odul", "Akreditasyon kurumu": "asker" }[k.tur] || "firmalar"), el("span", { text: k.tur })]), el("span", { class: "kr-kart__ad", text: k.ad }), el("span", { class: "kr-kart__gorev", text: k.gorev }), el("span", { class: "kr-kart__bag" }, [el("span", { text: k.url.replace("https://", "") }), ik("git")]), el("span", { class: "gorunmez", text: " (yeni sekmede açılır)" })])]);
          })));
        }),
        B("Firma Öner / Ekle", function (h) { onerSayfa(h, "firma"); }, "firma-oner"),
      ]);
    },

    firma: function () {
      /* Firma sayfası: ortalı tek sütun. Kimlik kartı (logo üstte, bilgiler altta), sekmeli bilgiler, farklı tonda haber bandı */
      var no = 0; D.firmalar.forEach(function (x, n) { if (x.id === P.get("id")) { no = n; } });
      var f = D.firmalar[no], urunler = URUNLER.filter(function (u) { return u.uretici === f.ad; });
      var kurulus = 1975 + (no * 7) % 45, calisan = ["51-200", "201-500", "1.000+", "5.000+"][no % 4], ikinciSehir = S.firmalar.sehirler[(no + 3) % S.firmalar.sehirler.length];
      var UZ_IKON = ["ucak", "yayin", "disli", "hedef", "envanter", "asker", "veri", "kara", "deniz"];
      var uzmanlik = [f.alan].concat(S.firmalar.alanlar.filter(function (a, n) { return a !== f.alan && (n + no) % 3 === 0; })).concat(["Tasarım ve geliştirme", "Seri üretim", "Test ve doğrulama", "Bakım ve yaşam döngüsü desteği"]);
      ustAlan({ yol: [["Firmalar", "firmalar.html"], [f.ad]], etiket: firmaKat(f), baslik: f.ad, anahtar: "firmalar" });
      var k = bolum("bolum--sayfa fd2-sayfa");
      function bilgiKart(ikonAd, ad, deger, cls) { return el("li", { class: "fd2-bk " + (cls || "") }, [el("span", { class: "fd2-bk__ikon" }, [ik(ikonAd)]), el("span", { class: "fd2-bk__ad", text: ad }), el("span", { class: "fd2-bk__deger", text: deger })]); }
      var SEKME = [
        ["Hakkında", "bilgi", function () { return el("div", { class: "fd2-hak" }, [el("div", { class: "fd2-hak__metin" }, [el("p", { text: f.ad + ", " + f.alan.toLocaleLowerCase("tr") + " alanında tasarım, geliştirme, üretim ve yaşam döngüsü desteği veren bir savunma sanayisi firmasıdır." }), el("p", { text: "Firma; ana yüklenicilere ve kullanıcı makamlara alt sistem, bileşen ve mühendislik hizmeti sağlar. Ürün ve hizmet bilgileri firma tarafından onaylanarak yayımlanır." })])]); }],
        ["Uzmanlık", "hedef", function () { return el("ul", { class: "fd2-uz" }, uzmanlik.map(function (u, n) { return el("li", { class: "fd2-uz__kare" + (n === 0 ? " fd2-uz__kare--ana" : "") }, [el("span", { class: "fd2-uz__ikon" }, [ik(UZ_IKON[(n + no) % UZ_IKON.length])]), el("span", { class: "fd2-uz__ad", text: u }), n === 0 ? el("span", { class: "fd2-uz__etiket", text: "Ana alan" }) : null]); })); }],
        ["Adresler", "konum", function () { return el("ul", { class: "fd2-adres" }, [["Genel merkez", f.sehir, "Örnek Mahallesi, Örnek Caddesi No: " + (no + 1), "ev"], ["Üretim tesisi", ikinciSehir, "Örnek Organize Sanayi Bölgesi, " + (no + 2) + ". Cadde", "firmalar"]].map(function (a) { return el("li", { class: "fd2-adres__kart" }, [el("div", { class: "fd2-adres__harita", "aria-hidden": "true" }, [el("span", { class: "fd2-adres__pin" }, [ikon("konum")])]), el("div", { class: "fd2-adres__govde" }, [el("p", { class: "fd2-adres__tur" }, [ik(a[3]), el("span", { text: a[0] })]), el("h3", { text: a[1] }), el("p", { class: "fd2-adres__satir", text: a[2] }), el("p", { class: "fd2-adres__ulke", text: a[1] + " / Türkiye" })])]); })); }],
        ["İletişim", "zarf", function () { return el("ul", { class: "fd2-orta" }, [bilgiKart("zincir", "Web sitesi", "Firma tarafından eklenecek"), bilgiKart("zarf", "E-posta", "Firma tarafından eklenecek"), bilgiKart("telefon", "Telefon", "Firma tarafından eklenecek")]); }],
        ["Kurumsal bilgiler", "dosya", function () { return el("div", { class: "fd2-kurumsal" }, [el("ul", { class: "fd2-orta" }, [bilgiKart("firmalar", "Tesis sayısı", "2"), bilgiKart("dosya", "Ticaret sicil", "Firma tarafından eklenecek"), bilgiKart("odul", "Kalite belgeleri", "Kalite yönetim sistemi, tesis güvenlik belgesi", "fd2-bk--genis")]), el("p", { class: "kaynak", text: "Kaynak: firma beyanı ve halka açık kayıtlar." })]); }],
        ["Ürünler (" + urunler.length + ")", "envanter", function () { return urunler.length ? el("div", { class: "ud-benzer" }, urunler.map(function (x) { return el("a", { class: "ud-benzer__kart", href: "urun.html?id=" + encodeURIComponent(x.id) }, [el("img", { src: x.gorsel, alt: "", loading: "lazy" }), el("span", { class: "ud-benzer__ad", text: x.ad }), el("span", { class: "ud-benzer__alt" }, [bayrak(x.mense), el("span", { text: x.tur })])]); })) : el("p", { class: "ud-bos" }, [ik("envanter"), el("span", { text: "Bu firmaya bağlı ürün kartı henüz eklenmedi." })]); }]
      ];
      var panel = el("div", { class: "fd-panel fd2-panel", role: "tabpanel", id: "fd-panel" });
      var sekmeler = SEKME.map(function (x, n) { var d = el("button", { type: "button", class: "fd2-sekme", role: "tab", id: "fd-sekme-" + n, "aria-controls": "fd-panel", "aria-selected": n === 0 ? "true" : "false" }, [ik(x[1]), el("span", { text: x[0] })]); d.addEventListener("click", function () { sec(n); }); return d; });
      function sec(n) { sekmeler.forEach(function (d, i) { d.setAttribute("aria-selected", i === n ? "true" : "false"); d.tabIndex = i === n ? 0 : -1; }); panel.setAttribute("aria-labelledby", "fd-sekme-" + n); panel.replaceChildren(el("h2", { class: "gorunmez", text: SEKME[n][0] }), SEKME[n][2]()); panel.classList.remove("fd-panel--gir"); void panel.offsetWidth; panel.classList.add("fd-panel--gir"); }
      var liste = el("div", { class: "fd2-sekmeler", role: "tablist", "aria-label": "Firma bilgileri" }, sekmeler);
      liste.addEventListener("keydown", function (e) { var n = sekmeler.indexOf(document.activeElement); if (n < 0) { return; } if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); n = (n + (e.key === "ArrowRight" ? 1 : -1) + sekmeler.length) % sekmeler.length; sec(n); sekmeler[n].focus(); } });
      ekle(k,
        el("div", { class: "fd2-kimlik" }, [
          el("div", { class: "fd2-kimlik__logo", "aria-hidden": "true" }, [el("span", { class: "fd2-kimlik__harf", text: f.ad.replace("Örnek ", "").charAt(0) }), el("span", { class: "fd2-kimlik__kisa", text: f.ad.replace("Örnek ", "") })]),
          el("div", { class: "fd2-kimlik__govde" }, [
            el("ul", { class: "fd2-kimlik__kat" }, [f.alan, f.tur].map(function (x) { return el("li", { text: x }); })),
            el("dl", { class: "fd2-kimlik__ist" }, [["ev", "Genel merkez", f.sehir], ["takvim", "Kuruluş", String(kurulus)], ["kisi", "Çalışanlar", calisan], ["envanter", "Ürün", String(urunler.length)]].map(function (r) { return el("div", {}, [ik(r[0]), el("dt", { text: r[1] }), el("dd", { text: r[2] })]); }))
          ])
        ]),
        el("section", { class: "fd2-bilgi", "aria-label": "Firma bilgileri" }, [liste, panel]));
      var z = bolum("bolum--sayfa fd2-zebra");
      ekle(z, el("div", { class: "fd2-zebra__ic" }, [el("div", { class: "zb__bas" }, [el("h2", { class: "ud-bas", id: "firma-haber" }, [ik("gundem"), el("span", { text: "Firmayla ilgili haberler" })]), okBag("Tüm haberler", "gundem.html", "hap hap--ikon hap--kucuk")]), el("div", { class: "ud-haberler" }, HABERLER.slice(6 + no % 5, 9 + no % 5).map(listeKart))]));
      var a = bolum("bolum--sayfa fd2-son");
      ekle(a, el("div", { class: "fd-alt fd2-alt" }, [
        el("div", { class: "fd-alt__kutu" }, [ik("bayrak"), el("div", {}, [el("p", { class: "fd-alt__ad", text: "Bu firmayla ilgili bilgide hata mı var?" }), el("p", { class: "fd-alt__alt", text: "Düzeltme bildir; editör ekibi kontrol edip günceller." })]), el("a", { class: "hap hap--ikon", href: "metin.html?s=duzeltme-bildir" }, [el("span", { text: "Düzeltme bildir" }), ik("sag")])]),
        el("div", { class: "fd-alt__kutu" }, [ik("firmalar"), el("div", {}, [el("p", { class: "fd-alt__ad", text: "Bu firmanın yetkilisi misin?" }), el("p", { class: "fd-alt__alt", text: "Logo, iletişim ve ürün bilgilerini göndermek için başvur." })]), el("a", { class: "hap hap--dolu hap--ikon", href: "firmalar.html?bolum=firma-oner" }, [el("span", { text: "Bilgi gönder" }), ik("sag")])])
      ]));
      sec(0);
    },

    etkinlikler: function () {
      var gelecek = etGelecek(), GUN = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
      function kalanYazi(e) { var k = M.gunFarki(e.iso); return e.gecmis ? "Tamamlandı" : k <= 0 ? "Bugün" : k === 1 ? "Yarın" : k + " gün kaldı"; }
      /* Kare kart: görsel, tür ve geri sayım üstte; bilgi kutusu görselin üstüne biner */
      function kareKart(e) {
        return el("article", { class: "ek" + (e.gecmis ? " ek--gecmis" : "") }, [
          el("div", { class: "ek__gorsel" }, [el("img", { src: e.gorsel, alt: "", loading: "lazy" }), el("span", { class: "ek__tur" }, [el("span", { text: e.tur })]), el("span", { class: "ek__kalan" + (M.gunFarki(e.iso) <= 0 && !e.gecmis ? " ek__kalan--bugun" : "") }, [ik(e.gecmis ? "takvim" : "saat"), el("span", { text: kalanYazi(e) })])]),
          el("div", { class: "ek__kutu" }, [el("h3", {}, [bag(e.ad, "etkinlik.html?id=" + encodeURIComponent(e.id))]), el("p", { class: "ek__bilgi" }, [el("span", {}, [ik("takvim"), el("span", { text: Number(e.gun) + " " + e.ay + " " + e.iso.slice(0, 4) })]), el("span", {}, [ik("konum"), el("span", { text: e.sehir + " / " + e.ulke })])]), el("span", { class: "ek__git" }, [el("span", { text: e.gecmis ? "Etkinlik özetini gör" : "Etkinliği gör" }), ik("sag")])])
        ]);
      }
      function satir(e) { var t = new Date(e.iso); return el("article", { class: "aj__satir" }, [el("p", { class: "aj__tarih" }, [el("span", { class: "aj__gun rakam", text: e.gun }), el("span", { class: "aj__hafta", text: t.toLocaleDateString("tr-TR", { weekday: "long" }) })]), el("div", { class: "aj__govde" }, [el("span", { class: "etiket etiket--dolu", text: e.tur }), el("h4", {}, [bag(e.ad, "etkinlik.html?id=" + encodeURIComponent(e.id))]), el("p", { class: "aj__yer" }, [ik("konum"), el("span", { text: e.sehir + " / " + e.ulke + ", " + e.kosul.toLocaleLowerCase("tr") })])]), el("p", { class: "aj__kalan" }, [el("span", { class: "rakam", text: e.gecmis ? "✓" : String(Math.max(0, M.gunFarki(e.iso))) }), el("span", { text: e.gecmis ? "bitti" : "gün" })])]); }
      /* Ay takvimi: büyük (takvim görünümü) ya da küçük (yan sütun) */
      function takvim(buyuk, liste, ilkAy) {
        var bugun = new Date(), ay = ilkAy || new Date(bugun.getFullYear(), bugun.getMonth(), 1);
        var ad = el("h3", { class: "tv__ay", "aria-live": "polite" }), yilE = el("span", { class: "tv__yil rakam" }), sayiE = el("span", { class: "tv__sayi" }), izgara = el("div", { class: "tv__gunler" }), alt = el("div", { class: "tv__ajanda" });
        var geri = el("button", { type: "button", class: "tv__ok", "aria-label": "Önceki ay" }, [ik("sol")]), ileri = el("button", { type: "button", class: "tv__ok", "aria-label": "Sonraki ay" }, [ik("sag")]), bugunD = el("button", { type: "button", class: "tv__bugun", text: "Bugün" });
        function ciz() {
          var y = ay.getFullYear(), a = ay.getMonth(), bos1 = (new Date(y, a, 1).getDay() + 6) % 7, gunSayi = new Date(y, a + 1, 0).getDate(), d = [], buAy = [];
          ad.textContent = buyuk ? ET_AY[a] : ET_AY[a] + " " + y;
          for (var i = 0; i < bos1; i += 1) { d.push(el("span", { class: "tv__g tv__g--bos" })); }
          for (var g = 1; g <= gunSayi; g += 1) {
            var iso = y + "-" + M.iki(a + 1) + "-" + M.iki(g), es = liste().filter(function (x) { return x.iso === iso; });
            var bugunMu = bugun.getFullYear() === y && bugun.getMonth() === a && bugun.getDate() === g;
            buAy = buAy.concat(es);
            var hs = (bos1 + g - 1) % 7 >= 5;
            d.push(el("div", { class: "tv__g" + (es.length ? " tv__g--dolu" : "") + (bugunMu ? " tv__g--bugun" : "") + (hs ? " tv__g--hs" : "") }, [buyuk && es.length ? el("img", { class: "tv__fon", src: es[0].gorsel, alt: "", loading: "lazy" }) : null, el("span", { class: "tv__no rakam", text: String(g) }), bugunMu && buyuk ? el("span", { class: "tv__bugun-et", text: "Bugün" }) : null].concat(es.map(function (x) { return el("a", { class: "tv__etk tv__etk--" + norm(x.tur), href: "etkinlik.html?id=" + encodeURIComponent(x.id), title: x.ad }, [el("span", { class: "tv__etk-ad", text: x.ad }), el("span", { class: "gorunmez", text: ", " + g + " " + ET_AY[a] })]); }))));
          }
          izgara.replaceChildren.apply(izgara, d);
          if (buyuk) { sayiE.textContent = buAy.length ? buAy.length + " etkinlik" : "Etkinlik yok"; yilE.textContent = String(y); }
          var sonraki = liste().filter(function (x) { return x.iso > y + "-" + M.iki(a + 1) + "-31"; })[0];
          function ajKart(x, etiket) { var kal = M.gunFarki(x.iso); return el("a", { class: "aj2", href: "etkinlik.html?id=" + encodeURIComponent(x.id) }, [el("span", { class: "aj2__tarih" }, [el("span", { class: "aj2__gun rakam", text: x.gun }), el("span", { class: "aj2__ay", text: x.ay.slice(0, 3) })]), buyuk ? el("img", { class: "aj2__gorsel", src: x.gorsel, alt: "", loading: "lazy" }) : null, el("span", { class: "aj2__govde" }, [el("span", { class: "aj2__tur", text: etiket || x.tur }), el("span", { class: "aj2__ad", text: x.ad }), el("span", { class: "aj2__yer" }, [ik("konum"), el("span", { text: x.sehir + " / " + x.ulke })])]), el("span", { class: "aj2__kalan" }, [el("span", { class: "rakam", text: kal > 0 ? String(kal) : "✓" }), el("span", { text: kal > 0 ? "gün" : "bitti" })])]); }
          alt.replaceChildren.apply(alt, buAy.length ? [el("p", { class: "tv__ajanda-bas" }, [ik("takvim"), el("span", { text: ET_AY[a] + " ayında " + buAy.length + " etkinlik" })])].concat(buAy.map(function (x) { return ajKart(x); })) : [el("p", { class: "tv__ajanda-bas" }, [ik("takvim"), el("span", { text: ET_AY[a] + " ayında etkinlik yok" })])].concat(sonraki ? [ajKart(sonraki, "Sıradaki etkinlik")] : []));
        }
        geri.addEventListener("click", function () { ay = new Date(ay.getFullYear(), ay.getMonth() - 1, 1); ciz(); });
        ileri.addEventListener("click", function () { ay = new Date(ay.getFullYear(), ay.getMonth() + 1, 1); ciz(); });
        bugunD.addEventListener("click", function () { ay = new Date(bugun.getFullYear(), bugun.getMonth(), 1); ciz(); });
        var kutu = el("div", { class: "tv" + (buyuk ? " tv--buyuk" : "") }, [buyuk ? el("div", { class: "tv__bas tv__bas--buyuk" }, [el("div", { class: "tv__baslik" }, [ad, el("p", { class: "tv__alt" }, [yilE, sayiE])]), el("div", { class: "tv__oklar" }, [geri, bugunD, ileri])]) : el("div", { class: "tv__bas" }, [el("div", { class: "tv__oklar" }, [geri, ileri]), ad, bugunD]), el("div", { class: "tv__hafta", "aria-hidden": "true" }, GUN.map(function (g) { return el("span", { text: g }); })), izgara, alt]);
        ciz(); kutu.yenile = ciz; return kutu;
      }
      function ana(h) {
        var gorunum = "kare", tur = "Tümü", yan = el("aside", { class: "et-yan" }), sonuc = el("div", { class: "et-sonuc" }), sayac = el("p", { class: "et-sayi", "aria-live": "polite" });
        function tekil(f) { var a = []; gelecek.forEach(function (e) { var v = f(e); if (a.indexOf(v) === -1) { a.push(v); } }); return a; }
        function secim(ad, ikonAd, liste) { var sc = el("select", { class: "es2__sec", "aria-label": ad }, [el("option", { value: "", text: ad })].concat(liste.map(function (x) { return el("option", { value: x, text: x }); }))); sc.addEventListener("change", ciz); return el("label", { class: "es2__alan" }, [ik(ikonAd), sc]); }
        var ay = secim("Ay", "takvim", ET_AY.filter(function (a, n) { return gelecek.some(function (e) { return new Date(e.iso).getMonth() === n; }); }));
        var yil = secim("Yıl", "saat", tekil(function (e) { return e.iso.slice(0, 4); }));
        var konum = secim("Konum", "konum", tekil(function (e) { return e.sehir + " / " + e.ulke; }));
        var ara = el("input", { type: "search", class: "es2__ara", placeholder: "Etkinlik adı ya da anahtar kelime", maxlength: "60", "aria-label": "Etkinliklerde ara" }); ara.addEventListener("input", ciz);
        var araD = el("button", { type: "button", class: "es2__dugme", "aria-label": "Ara" }, [ik("ara"), el("span", { text: "Ara" })]);
        araD.addEventListener("click", function () { ciz(); sonuc.scrollIntoView({ behavior: M.azHareket ? "auto" : "smooth", block: "start" }); });
        var fuarD = el("button", { type: "button", class: "et-eylem", "aria-pressed": D.fuarModu && D.fuarModu.aktif ? "true" : "false" }, [ik("yayin"), el("span", { text: "Fuar Modu" })]);
        fuarD.addEventListener("click", function () { var acik = fuarD.getAttribute("aria-pressed") !== "true"; M.fuar(acik); fuarD.setAttribute("aria-pressed", acik ? "true" : "false"); });
        var cipler = D.etkinlikTurleri.map(function (t) { var d = el("button", { type: "button", class: "lk__cip", "aria-pressed": t === tur ? "true" : "false", text: t }); d.addEventListener("click", function () { tur = t; cipler.forEach(function (x) { x.setAttribute("aria-pressed", x === d ? "true" : "false"); }); ciz(); }); return d; });
        var gorD = [["kare", "Kare"], ["liste", "Liste"], ["takvim", "Takvim"]].map(function (g) { var d = el("button", { type: "button", class: "et-gor", "aria-pressed": g[0] === gorunum ? "true" : "false" }, [ik({ kare: "foto", liste: "dosya", takvim: "takvim" }[g[0]]), el("span", { text: g[1] })]); d.addEventListener("click", function () { gorunum = g[0]; gorD.forEach(function (x) { x.setAttribute("aria-pressed", x === d ? "true" : "false"); }); ciz(); }); return d; });
        function uygun() { var q = norm(ara.value.trim()), sa = ay.lastChild.value, sy = yil.lastChild.value, sk = konum.lastChild.value; return gelecek.filter(function (e) { var t = new Date(e.iso); return (tur === "Tümü" || e.tur === tur) && (!sa || ET_AY[t.getMonth()] === sa) && (!sy || e.iso.slice(0, 4) === sy) && (!sk || e.sehir + " / " + e.ulke === sk) && (!q || norm(e.ad + " " + e.tur + " " + e.sehir + " " + e.ulke).indexOf(q) !== -1); }); }
        var kucuk = takvim(false, uygun);
        function ciz() {
          seritOlc();
          var u = uygun();
          sayac.replaceChildren(el("span", { class: "rakam", text: u.length + " etkinlik" }), el("span", { class: "lb__sayi-alt", text: tur === "Tümü" ? " yaklaşıyor" : " " + tur.toLocaleLowerCase("tr") + " türünde" }));
          kucuk.yenile();
          h.classList.toggle("et--takvim", gorunum === "takvim");
          if (gorunum === "takvim") { var ilk = u[0] ? new Date(u[0].iso) : null; sonuc.replaceChildren(takvim(true, uygun, ilk ? new Date(ilk.getFullYear(), ilk.getMonth(), 1) : null)); return; }
          if (!u.length) { sonuc.replaceChildren(bos("Bu aramayla etkinlik bulunamadı. Süzgeçleri değiştir.")); return; }
          if (gorunum === "kare") { sonuc.replaceChildren(el("div", { class: "ek-izgara" }, u.map(kareKart))); return; }
          var ks = [], son = ""; u.forEach(function (e) { var t = new Date(e.iso), bas = ET_AY[t.getMonth()] + " " + t.getFullYear(); if (bas !== son) { ks.push(el("h3", { class: "aj__ay", text: bas })); son = bas; } ks.push(satir(e)); });
          sonuc.replaceChildren(el("div", { class: "aj" }, ks));
        }
        var tamTakvim = el("button", { type: "button", class: "hap hap--ikon et-yan__tam" }, [ik("takvim"), el("span", { text: "Tümünü takvimde gör" })]);
        tamTakvim.addEventListener("click", function () { gorD[2].click(); h.scrollIntoView({ behavior: M.azHareket ? "auto" : "smooth", block: "start" }); });
        ekle(yan, el("h3", { class: "et-yan__bas", text: "Takvim" }), kucuk, tamTakvim);
        ekle(h,
          el("div", { class: "es2" }, [el("img", { class: "es2__fon", src: "assets/foto/hangar-anadolu.jpg", alt: "" }), el("div", { class: "es2__ic" }, [
            el("h3", { class: "es2__bas", text: "Aradığın etkinliği bul" }), el("p", { class: "es2__alt", text: "Fuar, zirve, yarışma ve törenleri aya, yıla ve konuma göre ara." }),
            el("div", { class: "es2__satir" }, [ay, yil, konum]),
            el("div", { class: "es2__satir es2__satir--ara" }, [el("label", { class: "es2__alan es2__alan--ara" }, [ik("ara"), ara]), araD]), el("a", { class: "es2__oner", href: "etkinlikler.html?bolum=etkinlik-oner" }, [ik("takvim"), el("span", { text: "Takvimde olmayan bir etkinlik mi var? Etkinlik öner" }), ik("sag")])
          ])]),
          el("div", { class: "lk et-serit" }, [el("div", { class: "lk__ic" }, [el("p", { class: "lk__ad", text: "Tür" }), el("div", { class: "lk__ray", role: "group", "aria-label": "Etkinlik türü" }, cipler), el("div", { class: "et-gorler", role: "group", "aria-label": "Görünüm" }, gorD)])]),
          el("div", { class: "et-duzen" }, [el("div", { class: "et-ana" }, [sayac, sonuc]), yan]));
        ciz();
      }
      function gecmisSayfa(h) {
        var G = etGecmis(), yil = "Tümü", alan = el("div", { class: "ek-izgara ek-izgara--3" });
        var yillar = ["Tümü"]; G.forEach(function (e) { var y = e.iso.slice(0, 4); if (yillar.indexOf(y) === -1) { yillar.push(y); } });
        var cipler = yillar.map(function (y) { var d = el("button", { type: "button", class: "lk__cip", "aria-pressed": y === yil ? "true" : "false", text: y }); d.addEventListener("click", function () { yil = y; cipler.forEach(function (x) { x.setAttribute("aria-pressed", x === d ? "true" : "false"); }); ciz(); }); return d; });
        function ciz() { alan.replaceChildren.apply(alan, G.filter(function (e) { return yil === "Tümü" || e.iso.slice(0, 4) === yil; }).map(kareKart)); }
        ekle(h, giris("Tamamlanan fuar, zirve, yarışma ve törenler. Her etkinliğin sayfasında özet, fotoğraflar ve ilgili haberler yer alır."), el("div", { class: "lk et-serit" }, [el("div", { class: "lk__ic" }, [el("p", { class: "lk__ad", text: "Arşiv" }), el("div", { class: "lk__ray", role: "group", "aria-label": "Yıl" }, cipler)])]), alan); ciz();
      }
      sekmeliSayfa("etkinlikler", [
        B("Tüm Etkinlikler", ana),
        B("Geçmiş Etkinlikler", gecmisSayfa),
        B("Etkinlik Öner", function (h) { onerSayfa(h, "etkinlik"); }),
        B("Fuar Modu", function () { window.location.replace("fuar.html"); })
      ]);
      /* Üst alandaki kısayol kutusu: Fuar Modu ve geçmiş etkinlikler; kapatılabilir, oturum boyunca kapalı kalır */
      if (API.n === 0) {
        var kapali = false; try { kapali = window.sessionStorage.getItem("mm-et-kutu") === "kapali"; } catch (e) { /* depolama kapalı */ }
        var lhIc = document.querySelector(".lh__ic");
        if (lhIc && !kapali) {
          var fuarK = el("a", { class: "lh-kutu__bag lh-kutu__bag--canli", href: "fuar.html" }, [el("span", { class: "lh-kutu__canli", "aria-hidden": "true" }), el("span", { class: "lh-kutu__metin" }, [el("strong", { text: "Canlı fuar ekranı" }), el("span", { text: "Süren fuarın programı, salon haritası ve anlık kareler" })]), ik("sag")]);
          var kapatK = el("button", { type: "button", class: "lh-kutu__kapat", "aria-label": "Kısayolları gizle" }, [ik("kapat")]);
          var kutu = el("aside", { class: "lh-kutu", "aria-label": "Etkinlik kısayolları" }, [kapatK, fuarK, el("a", { class: "lh-kutu__bag", href: "etkinlikler.html?bolum=gecmis-etkinlikler" }, [ik("saat"), el("span", { class: "lh-kutu__metin" }, [el("strong", { text: "Geçmiş etkinlikler" }), el("span", { text: "Tamamlanan fuar ve zirvelerin arşivi" })]), ik("sag")])]);
          kapatK.addEventListener("click", function () { kutu.classList.add("lh-kutu--gidiyor"); try { window.sessionStorage.setItem("mm-et-kutu", "kapali"); } catch (e) { /* depolama kapalı */ } window.setTimeout(function () { kutu.remove(); }, 300); });
          lhIc.parentNode.classList.add("lh--kutulu"); lhIc.appendChild(kutu);
        }
      }
    },

    etkinlik: function () {
      var e = etGelecek().concat(etGecmis()).filter(function (x) { return x.id === P.get("id"); })[0] || D.etkinlikler[0], kalan = M.gunFarki(e.iso);
      kahraman({ kucuk: true, ikon: "takvim", ust: e.tur, baslik: e.ad, metin: e.gun + " " + e.ay + ", " + e.sehir + " / " + e.ulke + ". " + e.kosul + ".", gorsel: e.gorsel || S.kapak.etkinlikler, iz: [["Etkinlikler", "etkinlikler.html"], [e.ad]] });
      var k = bolum("bolum--sayfa");
      k.appendChild(el("div", { class: "iki-sutun" }, [
        el("div", {}, [
          el("h2", { class: "ara-baslik", text: "Program" }), tablo(["Saat", "Oturum"], S.etkinlik.program, "Program düzenleyicinin duyurularına göre güncellenir."),
          el("h2", { class: "ara-baslik", text: "Katılımcı firmalar" }), el("ul", { class: "firmalar firmalar--sayfa" }, D.firmalar.slice(0, 6).map(function (f) { return el("li", {}, [firmaKart(f)]); })),
          el("h2", { class: "ara-baslik", text: "Etkinlikten haberler" }), haberIzgara(HABERLER.slice(9, 12))
        ]),
        el("aside", { class: "yan" }, [
          el("div", { class: "yan__kutu yan__kutu--sayim" }, [el("p", { class: "etkinlik__sayim" }, [el("span", { class: "etkinlik__sayim-deger rakam", text: String(kalan) }), el("span", { text: "gün kaldı" })])]),
          el("div", { class: "yan__kutu" }, [el("p", { class: "etiket", text: "Konum" }), el("p", { class: "yan__bag", text: e.sehir + " / " + e.ulke }), el("p", { class: "kaynak", text: e.kosul })]),
          el("div", { class: "yan__eylem" }, [e.tur === "Fuar" ? okBag("Fuar Modu nedir", "etkinlikler.html?bolum=fuar-modu", "hap hap--dolu hap--ikon") : null, okBag("Takvime dön", "etkinlikler.html")])
        ])
      ]));
    },

    medya: function () {
      var videolar = D.kisaVideo.map(function (v) { return { ust: "60 saniye", baslik: v.baslik, gorsel: v.gorsel, sure: v.sure }; }).concat(S.medya.video || []);
      function ray(baslik, ikonAd, sekme, cls, ogeler) { return el("section", { class: "ry" }, [el("div", { class: "ry__bas" }, [ik(ikonAd, "rozet-ikon rozet-ikon--kucuk"), el("h3", { text: baslik }), sekmeDugme("Tümü", sekme, "hap hap--kucuk hap--ikon")]), el("ul", { class: "ry__serit ry__serit--" + cls }, ogeler.map(function (o) { return el("li", {}, [o]); }))]); }
      function ryKart(o, n) { return el("article", { class: "ry-kart" }, [el("div", { class: "ry-kart__gorsel" }, [el("img", { src: o.gorsel || demo(n + 1), alt: "", loading: "lazy" }), o.sure ? el("span", { class: "foto__medya" }, [el("span", { class: "rozet-cam" }, [ik("oynat"), el("span", { class: "rakam", text: o.sure })])]) : null]), o.ust ? el("p", { class: "ry-kart__ust", text: o.ust }) : null, el("h4", { text: o.baslik }), o.metin ? el("p", { class: "kaynak", text: o.metin }) : null]); }
      /* Video, podcast ve infografik: haber listesiyle aynı minimal dil; üstte öne çıkan, yapışkan tür şeridi, dikey kartlar */
      function serit(ad, turler, secili, degis, ekler) {
        var c = turler.map(function (t) { var d = el("button", { type: "button", class: "lk__cip", "aria-pressed": t === secili ? "true" : "false", text: t }); d.addEventListener("click", function () { c.forEach(function (x) { x.setAttribute("aria-pressed", x === d ? "true" : "false"); }); degis(t); }); return d; });
        return el("div", { class: "lk et-serit" }, [el("div", { class: "lk__ic" }, [el("p", { class: "lk__ad", text: ad }), el("div", { class: "lk__ray", role: "group", "aria-label": ad }, c), ekler || null])]);
      }
      /* Oynatıcı penceresi: video ve infografik ayrıntısı aynı pencerede açılır */
      var pencere = el("dialog", { class: "md-pencere", "aria-label": "Medya ayrıntısı" }), pencereIc = el("div", { class: "md-pencere__ic" });
      var kapatD = el("button", { type: "button", class: "md-pencere__kapat", "aria-label": "Kapat" }, [ik("kapat")]); kapatD.addEventListener("click", function () { pencere.close(); });
      pencere.addEventListener("click", function (e) { if (e.target === pencere) { pencere.close(); } });
      ekle(pencere, kapatD, pencereIc); kok.appendChild(pencere);
      function pencereAc(icerik) { pencereIc.replaceChildren.apply(pencereIc, icerik); if (pencere.showModal) { pencere.showModal(); } else { pencere.setAttribute("open", ""); } }
      function videoListe() { return videolar.map(function (v, n) { return { baslik: v.baslik, gorsel: v.gorsel || demo(n + 2), sure: v.sure || "1:00", tur: v.ust === "60 saniye" ? "60 Saniyede" : S.videoTurleri[1 + (n % (S.videoTurleri.length - 1))], izlenme: 2400 + ((n * 1931) % 18000), tarih: (7 - (n % 6)) + " Aralık" }; }); }
      function videoAc(v) { pencereAc([el("div", { class: "md-oynatici" }, [el("img", { src: v.gorsel, alt: "" }), el("span", { class: "md-oynatici__dugme", "aria-hidden": "true" }, [ik("oynat")]), el("span", { class: "md-oynatici__sure rozet-cam" }, [ik("saat"), el("span", { class: "rakam", text: v.sure })])]), el("div", { class: "md-pencere__bilgi" }, [el("span", { class: "lcip" }, [ik("oynat"), el("span", { text: v.tur })]), el("h2", { class: "md-pencere__baslik", text: v.baslik }), M.meta([["takvim", v.tarih], ["goz", M.kisaSayi(v.izlenme) + " izlenme"], ["saat", v.sure]])])]); }
      function videoKart(v) {
        var d = el("button", { type: "button", class: "md-kart__ac", "aria-label": v.baslik + " videosunu oynat" }, [el("img", { src: v.gorsel, alt: "", loading: "lazy" }), el("span", { class: "md-kart__oynat", "aria-hidden": "true" }, [ik("oynat")]), el("span", { class: "lkart__video rozet-cam" }, [ik("oynat"), el("span", { class: "rakam", text: v.sure })])]);
        d.addEventListener("click", function () { videoAc(v); });
        return el("article", { class: "md-kart" }, [el("div", { class: "md-kart__gorsel" }, [d, el("span", { class: "lcip lcip--kart" }, [ik("oynat"), el("span", { text: v.tur })])]), el("div", { class: "md-kart__govde" }, [el("h3", { text: v.baslik }), M.meta([["takvim", v.tarih], ["goz", M.kisaSayi(v.izlenme) + " izlenme"]])])]);
      }
      function videoSayfa(h) {
        var liste = videoListe(), tur = "Tümü", alan = el("div", { class: "md-izgara" }), one = liste[0];
        var oneD = el("button", { type: "button", class: "md-one__gorsel", "aria-label": one.baslik + " videosunu oynat" }, [el("img", { src: one.gorsel, alt: "" }), el("span", { class: "md-one__oynat", "aria-hidden": "true" }, [ik("oynat")]), el("span", { class: "lkart__video rozet-cam" }, [ik("oynat"), el("span", { class: "rakam", text: one.sure })])]);
        oneD.addEventListener("click", function () { videoAc(one); });
        function ciz() { var u = liste.slice(1).filter(function (v) { return tur === "Tümü" || v.tur === tur; }); alan.replaceChildren.apply(alan, u.length ? u.map(videoKart) : [bos("Bu türde video yok.")]); }
        ekle(h, el("article", { class: "md-one" }, [oneD, el("div", { class: "md-one__govde" }, [el("span", { class: "lcip" }, [ik("oynat"), el("span", { text: "Öne çıkan video" })]), el("h3", { class: "md-one__baslik", text: one.baslik }), el("p", { class: "md-one__metin", text: "Savunma sanayisini kısa ve anlaşılır videolarla anlatan seri; her bölüm tek bir sistemi ya da kavramı ele alır." }), M.meta([["takvim", one.tarih], ["goz", M.kisaSayi(one.izlenme) + " izlenme"], ["saat", one.sure]])])]),
          serit("Tür", S.videoTurleri, tur, function (t) { tur = t; ciz(); }), alan);
        ciz();
      }
      /* Podcast: diziler üstte, bölümler listede; oynatılan bölüm altta sabit çubukta görünür */
      function podcastSayfa(h) {
        var diziler = []; D.podcast.forEach(function (p) { if (diziler.indexOf(p.dizi) === -1) { diziler.push(p.dizi); } });
        var dizi = "Tümü", liste = el("ol", { class: "pd2-liste" }), calar = el("div", { class: "pd2-calar", hidden: "" }), calan = -1;
        function cal(p, n) {
          calan = calan === n ? -1 : n;
          liste.querySelectorAll(".pd2-oynat").forEach(function (b) { var ac = Number(b.dataset.n) === calan; b.setAttribute("aria-pressed", ac ? "true" : "false"); b.replaceChildren(ik(ac ? "duraklat" : "oynat")); });
          calar.hidden = calan === -1;
          if (calan === -1) { return; }
          var dur = el("button", { type: "button", class: "pd2-calar__dugme", "aria-label": "Duraklat" }, [ik("duraklat")]); dur.addEventListener("click", function () { cal(p, n); });
          calar.replaceChildren(el("div", { class: "pd2-calar__ic" }, [el("img", { src: p.gorsel || demo(n + 3), alt: "" }), el("div", { class: "pd2-calar__ad" }, [el("strong", { text: p.baslik }), el("span", { text: p.dizi + ", " + p.no + ". bölüm" })]), dur, el("div", { class: "pd2-calar__ilerleme", role: "progressbar", "aria-label": "Dinleme ilerlemesi", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": "8" }, [el("span")]), el("span", { class: "pd2-calar__sure rakam", text: "0:00 / " + p.sure })]));
        }
        function ciz() {
          var u = D.podcast.map(function (p, n) { return [p, n]; }).filter(function (x) { return dizi === "Tümü" || x[0].dizi === dizi; });
          liste.replaceChildren.apply(liste, u.map(function (x) { var p = x[0], n = x[1], b = el("button", { type: "button", class: "pd2-oynat", "aria-pressed": n === calan ? "true" : "false", "aria-label": p.baslik + " bölümünü dinle" }, [ik(n === calan ? "duraklat" : "oynat")]); b.dataset.n = String(n); b.addEventListener("click", function () { cal(p, n); });
            return el("li", { class: "pd2-satir" }, [el("span", { class: "pd2-satir__no rakam", text: String(p.no) }), el("img", { src: p.gorsel || demo(n + 3), alt: "", loading: "lazy" }), el("div", { class: "pd2-satir__govde" }, [el("p", { class: "pd2-satir__dizi", text: p.dizi }), el("h3", { text: p.baslik }), el("p", { class: "pd2-satir__konuk" }, [ik("mikrofon"), el("span", { text: p.konuk })])]), el("span", { class: "pd2-satir__bilgi" }, [el("span", {}, [ik("saat"), el("span", { text: p.sure })]), el("span", {}, [ik("kulaklik"), el("span", { text: M.kisaSayi(p.dinlenme) })])]), b]); }));
        }
        ekle(h, el("ul", { class: "pd2-diziler" }, diziler.map(function (d, n) { var b = D.podcast.filter(function (p) { return p.dizi === d; }); var dd = el("button", { type: "button", class: "pd2-dizi" }, [el("img", { src: (b[0] && b[0].gorsel) || demo(n + 6), alt: "" }), el("span", { class: "pd2-dizi__ikon" }, [ik("mikrofon")]), el("span", { class: "pd2-dizi__ad", text: d }), el("span", { class: "pd2-dizi__alt" }, [el("span", { class: "rakam", text: String(b.length) }), el("span", { text: " bölüm" })])]); dd.addEventListener("click", function () { dizi = d; seritK.querySelectorAll(".lk__cip").forEach(function (x) { x.setAttribute("aria-pressed", x.textContent === d ? "true" : "false"); }); ciz(); liste.scrollIntoView({ behavior: M.azHareket ? "auto" : "smooth", block: "start" }); }); return el("li", {}, [dd]); })));
        var seritK = serit("Dizi", ["Tümü"].concat(diziler), dizi, function (t) { dizi = t; ciz(); });
        ekle(h, seritK, liste); kok.appendChild(calar); ciz();
      }
      function infografikSayfa(h) {
        var liste = D.infografik.concat(D.infografik.map(function (i) { return { baslik: i.baslik + ", ikinci bölüm", kaynak: i.kaynak, gorsel: i.gorsel }; })).map(function (i, n) { return { baslik: i.baslik, kaynak: i.kaynak, gorsel: i.gorsel || demo(n + 4), konu: S.infografikKonu[1 + (n % (S.infografikKonu.length - 1))], tarih: (7 - (n % 6)) + " Aralık" }; });
        var konu = "Tümü", alan = el("div", { class: "if-izgara" });
        function ac(i) { pencereAc([el("figure", { class: "if-buyuk" }, [el("img", { src: i.gorsel, alt: i.baslik }), el("figcaption", {}, [el("span", { class: "lcip" }, [ik("grafik"), el("span", { text: i.konu })]), el("h2", { class: "md-pencere__baslik", text: i.baslik }), el("p", { class: "kaynak", text: i.kaynak + ". " + i.tarih + "." }), el("a", { class: "hap hap--ikon", href: i.gorsel, target: "_blank", rel: "noopener noreferrer" }, [el("span", { text: "Tam boyutta aç" }), ik("buyut")])])])]); }
        function ciz() { var u = liste.filter(function (i) { return konu === "Tümü" || i.konu === konu; }); alan.replaceChildren.apply(alan, u.length ? u.map(function (i) { var d = el("button", { type: "button", class: "if-kart" }, [el("span", { class: "if-kart__gorsel" }, [el("img", { src: i.gorsel, alt: "", loading: "lazy" }), el("span", { class: "if-kart__buyut", "aria-hidden": "true" }, [ik("buyut")])]), el("span", { class: "lcip lcip--kart" }, [ik("grafik"), el("span", { text: i.konu })]), el("span", { class: "if-kart__baslik", text: i.baslik }), el("span", { class: "if-kart__kaynak", text: i.kaynak })]); d.addEventListener("click", function () { ac(i); }); return d; }) : [bos("Bu konuda infografik yok.")]); }
        ekle(h, el("p", { class: "ev2-not", text: "Karmaşık konuları tek görselde anlatan infografikler. Karta dokun, büyük boyutta incele." }), serit("Konu", S.infografikKonu, konu, function (t) { konu = t; ciz(); }), alan);
        ciz();
      }
      sekmeliSayfa("medya", [
        B("Vitrin", function (h) {
          ekle(h, ray("Video", "oynat", 1, "yatay", videolar.slice(0, 8).map(ryKart)),
            ray("Podcast", "mikrofon", 2, "kare", D.podcast.map(function (p, n) { return ryKart({ gorsel: p.gorsel, ust: p.dizi + ", " + p.no + ". bölüm", baslik: p.baslik, metin: p.sure }, n); })),
            ray("İnfografik", "grafik", 3, "dikey", D.infografik.map(function (i, n) { return ryKart({ gorsel: i.gorsel, baslik: i.baslik, metin: i.kaynak }, n); })),
            ray("Dergi", "dosya", 5, "dikey", S.medya.dergi.map(ryKart)));
        }),
        B("Video", videoSayfa, "video"),
        B("Podcast", podcastSayfa),
        B("İnfografik", infografikSayfa),
        B("Foto Galeri", function (h) { h.appendChild(galeri(D.kareler)); }),
        B("Dergi", function (h) { h.appendChild(kartlar(S.medya.dergi, "dikey")); }),
        B("Bülten", function (h) { ekle(h, metinBlok([["p", "Sektörün öne çıkan beş gelişmesi; kısa, kaynaklı ve seçtiğin saatte e-postanda. Sabah 07.00, akşam 19.00 ya da haftalık Pazar 10.00 seçeneklerinden birini seçebilirsin."]]), el("p", {}, [okBag("Bültene kaydol", "index.html#bulten", "hap hap--dolu hap--ikon")])); })
      ]);
    },

    akademi: function () {
      var AY = { Ocak: 1, "Şubat": 2, Mart: 3, Nisan: 4, "Mayıs": 5, Haziran: 6, Temmuz: 7, "Ağustos": 8, "Eylül": 9, Ekim: 10, "Kasım": 11, "Aralık": 12 };
      var YOLLAR = [
        ["Lise öğrencisiyim", "akademi", [["Meslekleri tanı", 0], ["Lise kampına başvur", 1], ["60 saniyelik videolarla öğren", 3]]],
        ["Üniversite öğrencisiyim", "hedef", [["Staj ve burs programlarına bak", 1], ["Bir öğrenci takımına katıl", 2], ["Kampüs temsilcisi ol", 5]]],
        ["Yeni mezunum", "asker", [["Sana uyan mesleği bul", 0], ["Tam zamanlı programlara başvur", 1], ["Terimleri sözlükten öğren", 4]]],
        ["Yurt dışındayım", "dunya", [["Dönüş yollarını incele", 6], ["Uzaktan katılabileceğin programlar", 1], ["Meslek atlasına göz at", 0]]]
      ];
      sekmeliSayfa("akademi", [
        B("Meslek Atlası", function (h) { ekle(h, giris("Bir savunma ürününde hangi meslekler çalışır, hangi bölümden gelinir?"), kartlar(S.akademi.meslekler.map(function (m, n) { return { ikon: m[0], baslik: m[1], metin: m[2], url: "detay.html?tur=meslek&id=" + (n + 1) }; }), "ikon")); }),
        B("Programlar ve Burslar", function (h) { h.appendChild(satirlar(S.akademi.programlar.map(function (p, n) { return { ust: p[1], baslik: p[0], alt: p[2] + " · Son başvuru: " + p[3], sag: "Ayrıntı", url: "detay.html?tur=program&id=" + (n + 1) }; }))); }),
        B("Öğrenci Takımları Vitrini", function (h) { ekle(h, giris("Takımını tanıt, yarışmalara hazırlan, sponsor bul."), kartlar(S.akademi.takimlar)); }),
        B("Öğren", function (h) { ekle(h, kartlar(D.kisaVideo.map(function (v, n) { return { ust: "60 saniyede", baslik: v.baslik, gorsel: v.gorsel, sure: v.sure, url: "video.html?id=v" + (n + 1) }; })), el("h3", { class: "ara-baslik", text: "Dosyalar" }), el("ol", { class: "dosyalar dosyalar--sayfa" }, D.dosyalar.map(function (d, n) { return el("li", {}, [el("h3", {}, [bag(d.baslik, "dosya.html?id=d" + (n + 1))]), el("p", { text: d.metin })]); }))); }),
        B("SS Sözlüğü", function (h) {
          var alan = el("dl", { class: "sozluk" });
          var s = suzgec({ arama: "Terim ara", degisti: ciz });
          function ciz() { var q = s.metin(), u = S.akademi.sozluk.filter(function (t) { return !q || norm(t[0] + " " + t[1]).indexOf(q) !== -1; }); alan.replaceChildren.apply(alan, u.length ? [].concat.apply([], u.map(function (t) { return [el("dt", {}, [bag(t[0], "detay.html?tur=terim&id=" + (S.akademi.sozluk.indexOf(t) + 1))]), el("dd", { text: t[1] })]; })) : [el("dd", { class: "bos", text: "Bu terim sözlükte yok." })]); }
          ekle(h, s.dugum, alan); ciz();
        }),
        B("Kampüs Temsilcileri", function (h) { h.appendChild(form("temsilci")); }),
        B("Yurt Dışındaki Gençler", function (h) { ekle(h, metinBlok([["p", "Yurt dışında okuyan ya da çalışan gençler için sektöre dönüş yolları, uzaktan katılabileceğin programlar ve iletişim noktaları."], ["l", ["Uzaktan staj ve proje programları", "Dönüş bursları ve araştırmacı programları", "Mentor eşleştirmesi"]]]), el("p", {}, [okBag("Programlara bak", "akademi.html?bolum=programlar-ve-burslar", "hap hap--dolu hap--ikon")])); })
      ]);
    },

    hafiza: function () {
      sekmeliSayfa("hafiza", [
        B("Zaman Çizelgesi", function (h) { h.appendChild(zaman(S.hafiza.zaman)); }),
        B("Kurucular ve Öncüler", function (h) { h.appendChild(kartlar(S.hafiza.kisiler)); }),
        B("İlk Projeler", function (h) { h.appendChild(kartlar(S.hafiza.projeler)); }),
        B("Müzeler ve Gezilecek Yerler", function (h) { h.appendChild(satirlar(S.hafiza.muzeler)); }),
        B("Arşivden", function (h) { h.appendChild(galeri(D.kareler.map(function (k, n) { return { baslik: "Arşivden: " + k.baslik, gorsel: demo(n + 7) }; }))); })
      ]);
    },

    veri: function () {
      var eski = P.get("bolum");
      if (eski === "ihracat-haritasi" || eski === "ulkeler" || eski === "harita") { window.location.replace(eski === "ulkeler" ? "harita.html?bolum=ulkeler" : "harita.html"); return; }
      var V = S.veriEk;
      /* ───────── Grafik yardımcıları (örnek veriyle; gerçek seri panelden kaynağıyla gelir) ───────── */
      function cizgi(seri, birim) {
        var dar = window.innerWidth < 600, W = dar ? 360 : 640, Hh = dar ? 240 : 240, sol = 34, alt = 28, ust = 22, sag = 14, adimY = Math.ceil(Math.max.apply(null, seri.map(function (s) { return s[1]; })) / 4) || 1, en = adimY * 4;
        function px(i) { return sol + i * (W - sol - sag) / (seri.length - 1); }
        function py(v) { return ust + (Hh - ust - alt) * (1 - v / en); }
        var s = svgEl("svg", { viewBox: "0 0 " + W + " " + Hh, class: "vr-cizgi", role: "img", "aria-label": seri.map(function (x) { return x[0] + " " + String(x[1]).replace(".", ",") + " " + birim; }).join(", ") });
        [1, 2, 3, 4].forEach(function (o) { var yy = py(adimY * o); s.appendChild(svgEl("line", { x1: sol, x2: W - sag, y1: yy.toFixed(1), y2: yy.toFixed(1), class: "vr-cizgi__izgara" })); var tx = svgEl("text", { x: sol - 6, y: (yy + 4).toFixed(1), class: "vr-cizgi__eksen", "text-anchor": "end" }); tx.textContent = String(adimY * o); s.appendChild(tx); });
        var yol = seri.map(function (x, i) { return (i ? "L" : "M") + px(i).toFixed(1) + " " + py(x[1]).toFixed(1); }).join(" ");
        s.appendChild(svgEl("path", { d: yol + " L" + px(seri.length - 1).toFixed(1) + " " + py(0).toFixed(1) + " L" + px(0).toFixed(1) + " " + py(0).toFixed(1) + " Z", class: "vr-cizgi__alan" }));
        s.appendChild(svgEl("path", { d: yol, class: "vr-cizgi__hat", pathLength: "100" }));
        seri.forEach(function (x, i) { var son = i === seri.length - 1; s.appendChild(svgEl("circle", { cx: px(i).toFixed(1), cy: py(x[1]).toFixed(1), r: son ? 6 : 4, class: "vr-cizgi__nokta" + (son ? " vr-cizgi__nokta--son" : "") })); var d = svgEl("text", { x: px(i).toFixed(1), y: (py(x[1]) - 11).toFixed(1), class: "vr-cizgi__deger", "text-anchor": "middle" }); d.textContent = String(x[1]).replace(".", ","); s.appendChild(d); var e = svgEl("text", { x: px(i).toFixed(1), y: Hh - 8, class: "vr-cizgi__eksen", "text-anchor": "middle" }); e.textContent = x[0]; s.appendChild(e); });
        return s;
      }
      function yatay(liste, ek) { var en = Math.max.apply(null, liste.map(function (x) { return x[1]; })); return el("ul", { class: "vr-yatay" + (ek ? " vr-yatay--genis" : "") }, liste.map(function (x, n) { var c = el("span", { class: "vr-yatay__cubuk vr-yatay__cubuk--" + (n % 6) }); c.style.setProperty("--oran", (x[1] / en).toFixed(3)); return el("li", {}, [el("span", { class: "vr-yatay__ad", text: x[0] }), el("span", { class: "vr-yatay__alan" }, [c]), el("span", { class: "rakam vr-yatay__deger", text: String(x[1]).replace(".", ",") + (ek || "%") })]); })); }
      function kpi(l) { return el("ul", { class: "rp-kpi" }, l.map(function (k, n) { return el("li", { style: "--i:" + n }, [el("span", { class: "rp-kpi__ikon" }, [ik(k[0])]), el("span", { class: "rp-kpi__ad", text: k[1] }), el("strong", { class: "rakam rp-kpi__deger", text: k[2] }), k[3] ? el("span", { class: "rp-kpi__alt", text: k[3] }) : null]); })); }
      function yorum(metin) { return el("aside", { class: "rp-yorum" }, [el("p", { class: "rp-yorum__bas" }, [ik("ileti"), el("span", { text: "Bu ne anlama geliyor?" })]), el("p", { text: metin })]); }
      function kaynak(metin) { return el("p", { class: "rp-kaynak" }, [ik("bilgi"), el("span", { text: metin })]); }
      /* Rapor: üst bant, solda içindekiler, sağda numaralı bölümler */
      function rapor(h, kimlik, bolumler) {
        var icindekiler = el("ol", { class: "rp-ic" }), govde = el("div", { class: "rp-govde" });
        bolumler.forEach(function (b, n) {
          var id = "rp-" + kimlik + "-" + (n + 1);
          var a = el("a", { href: "#" + id }, [el("span", { class: "rakam", text: String(n + 1).padStart(2, "0") }), el("span", { text: b[0] })]); icindekiler.appendChild(el("li", {}, [a]));
          govde.appendChild(el("section", { class: "rp-bolum", id: id, "aria-labelledby": id + "-b" }, [el("div", { class: "rp-bolum__bas" }, [el("span", { class: "rp-bolum__no rakam", text: String(n + 1).padStart(2, "0") }), el("span", { class: "rp-bolum__ikon" }, [ik(b[1])]), el("h3", { id: id + "-b", text: b[0] })])].concat(b[2]())));
        });
        var pdf = el("button", { type: "button", class: "hap hap--ikon hap--kucuk" }, [ik("dosya"), el("span", { text: "PDF olarak indir" })]); pdf.addEventListener("click", function () { window.print(); });
        var pay = el("button", { type: "button", class: "hap hap--ikon hap--kucuk" }, [ik("paylas"), el("span", { text: "Paylaş" })]); pay.addEventListener("click", function () { if (navigator.share) { navigator.share({ title: document.title, url: window.location.href }).catch(function () {}); } else if (navigator.clipboard) { navigator.clipboard.writeText(window.location.href); } });
        ekle(h, el("div", { class: "rp-ust" }, [el("div", {}, [el("p", { class: "rp-ust__etiket" }, [ik("grafik"), el("span", { text: kimlik === "tr" ? "Türkiye raporu" : "Dünya raporu" })]), el("p", { class: "rp-ust__ad", text: kimlik === "tr" ? "Türkiye savunma ve havacılık sanayisi veri raporu" : "Dünya savunma harcamaları ve pazarlar veri raporu" }), el("p", { class: "rp-ust__alt", text: "Dönem: son 12 ay · Güncelleme: " + new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) + "" })]), el("div", { class: "rp-ust__d" }, [pdf, pay])]),
          el("div", { class: "rp" }, [el("nav", { class: "rp-yan", "aria-label": "Rapor bölümleri" }, [el("p", { class: "rp-yan__bas", text: "İçindekiler" }), icindekiler]), govde]));
        /* Görünen bölüm içindekilerde işaretlenir */
        if ("IntersectionObserver" in window) { var g = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { icindekiler.querySelectorAll("a").forEach(function (a) { a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + e.target.id); }); } }); }, { rootMargin: "-40% 0px -55% 0px" }); govde.querySelectorAll(".rp-bolum").forEach(function (s) { g.observe(s); }); }
      }
      var ilk = V.yillik[0][1], son = V.yillik[V.yillik.length - 1][1], once = V.yillik[V.yillik.length - 2][1];
      var durum = {}; S.veri.sozlesme.forEach(function (s) { durum[s[3]] = (durum[s[3]] || 0) + 1; });
      function trRapor(h) {
        rapor(h, "tr", [
          ["Özet", "gundem", function () { return [kpi([["artis", "Yıllık ihracat", String(son).replace(".", ",") + " mr $", "Bir önceki yıla göre %" + Math.round((son / once - 1) * 100)], ["envanter", "En büyük alan", V.alanPayi[0][0], "Payı %" + V.alanPayi[0][1]], ["dunya", "Ana pazar", V.bolgePayi[0][0], "Payı %" + V.bolgePayi[0][1]], ["dosya", "Açıklanan sözleşme", String(S.veri.sozlesme.length), "Son 12 ay"]]), yorum("İhracat artışının sürdüğü, insansız sistemlerin en büyük kalem olmayı koruduğu ve Orta Doğu'nun ana pazar olduğu bir dönem. Bu bölümde editör, dönemin öne çıkan üç gelişmesini kısa ve kaynaklı biçimde yorumlar.")]; }],
          ["İhracat", "artis", function () { return [el("p", { class: "rp-buyume" }, [el("span", { class: "rakam", text: Math.round(son / ilk * 10) / 10 + " kat" }), el("span", { text: V.yillik[0][0] + "–" + V.yillik[V.yillik.length - 1][0] + " arası büyüme" })]), el("div", { class: "rp-grafik" }, [cizgi(V.yillik, V.yillikBirim)]), yorum("Seri, yıllar içinde istikrarlı bir yükseliş gösteriyor. Editör burada artışın kaynağını (yeni pazarlar, büyük sözleşmeler, yeni ürünler) ve dönemsel düşüşlerin nedenini açıklar."), kaynak("Kaynak: SSB ve TİM açıklamaları.")]; }],
          ["Alanlara göre dağılım", "envanter", function () { return [yatay(V.alanPayi), yorum("Dağılım, ihracatın birkaç alanda yoğunlaştığını gösteriyor. Bu bölümde alanlar arasındaki kayma ve öne çıkan ürün grupları yorumlanır."), kaynak("Son 12 ay, yüzde.")]; }],
          ["Pazarlar ve bölgeler", "dunya", function () { return [el("div", { class: "vw__yigin rp-yigin", role: "img", "aria-label": V.bolgePayi.map(function (b) { return b[0] + " yüzde " + b[1]; }).join(", ") }, V.bolgePayi.map(function (b, n) { var c = el("span", { class: "vw__dilim rp-dilim--" + n }); c.style.flexGrow = b[1]; return c; })), el("ul", { class: "vw__lejant" }, V.bolgePayi.map(function (b, n) { return el("li", {}, [el("span", { class: "vw__dilim rp-dilim--" + n }), el("span", { text: b[0] }), el("span", { class: "rakam", text: "%" + b[1] })]); })), yorum("Pazar çeşitliliği arttıkça tek bölgeye bağımlılık azalır. Haritada ülke ülke kayıtlar için Harita görünümüne geçebilirsin."), el("p", {}, [okBag("Haritada gör", "harita.html", "hap hap--ikon hap--kucuk")])]; }],
          ["Sözleşmeler ve teslimatlar", "takvim", function () { return [el("ul", { class: "rp-zaman" }, S.veri.sozlesme.map(function (r, n) { return el("li", { style: "--i:" + n }, [el("span", { class: "rakam rp-zaman__tarih", text: r[0] }), el("span", { class: "rp-zaman__nokta" }), el("span", { class: "rp-zaman__govde" }, [el("strong", { text: r[1] }), el("span", { text: r[2] + " · " + r[3] })])]); })), kaynak("Yalnızca açıklanmış sözleşmeler yer alır. Örnek kayıtlar.")]; }],
          ["Firma sıralaması", "odul", function () { return [tablo(["Sıra", "Firma", "Alan", "Ciro (milyon $)", "Yıllık değişim"], S.veri.siralama, "")]; }],
          ["Yöntem ve kaynaklar", "bilgi", function () { return [el("ul", { class: "rp-yontem" }, [["dosya", "Kaynaklar", "SSB, TİM, firma açıklamaları ve resmî duyurular."], ["saat", "Güncelleme", "Aylık; yeni açıklama geldiğinde ara güncelleme."], ["hedef", "Tanımlar", "İhracat: teslim edilen ve faturalanan satışlar, milyar dolar."], ["tik", "Doğrulama", "Her değer en az bir resmî kaynakla eşleşmeden yayımlanmaz."]].map(function (y) { return el("li", {}, [ik(y[0]), el("strong", { text: y[1] }), el("span", { text: y[2] })]); }))]; }]
        ]);
      }
      function dunyaRapor(h) {
        var harc = S.veri.harcama.map(function (r) { return [r[0], parseFloat(String(r[1]).replace(/\./g, ""))]; });
        rapor(h, "dunya", [
          ["Özet", "gundem", function () { return [kpi([["dunya", "İzlenen ülke", String((S.dunyaUlkeler || []).length || harc.length), "Sınır verisi olan ülkeler"], ["artis", "En yüksek harcama", harc[0][0], harc[0][1].toLocaleString("tr-TR") + " mr $"], ["grafik", "Ortalama millî gelir payı", "%" + (S.veri.harcama.reduce(function (t, r) { return t + parseFloat(r[2].replace("%", "").replace(",", ".")); }, 0) / S.veri.harcama.length).toFixed(1).replace(".", ","), "Listelenen ülkeler"], ["hedef", "Program", String(S.veri.cizelge.length), "İzlenen büyük program"]]), yorum("Küresel savunma harcamalarındaki eğilim, bölgesel gerilimler ve tedarik zinciri değişimleri bu bölümde özetlenir. Editör dönemin üç ana eğilimini yorumlar.")]; }],
          ["Ülkelere göre harcama", "grafik", function () { return [yatay(harc, " mr $"), yorum("Harcamaların birkaç ülkede yoğunlaşması, pazarın yapısını belirler. Bu bölümde sıralamadaki değişiklikler ve nedenleri anlatılır."), kaynak("Kaynak: SIPRI ve resmî bütçeler.")]; }],
          ["Harcama tablosu", "dosya", function () { return [tablo(["Ülke", "Harcama (milyar $)", "Millî gelire oranı", "Yıllık değişim"], S.veri.harcama, "")]; }],
          ["Büyük programlar", "hedef", function () { return [el("ul", { class: "cizelge" }, S.veri.cizelge.map(function (c) { var d = el("span", { class: "cizelge__dolu" }); d.style.width = c[2] + "%"; return el("li", { class: "cizelge__oge" }, [el("span", { class: "cizelge__ad", text: c[0] }), el("span", { class: "cizelge__iz" }, [d]), el("span", { class: "cizelge__durum", text: c[3] })]); })), yorum("Programların ilerleyişi, pazara girecek yeni ürünlerin zamanını gösterir.")]; }],
          ["Bölgesel görünüm", "dunya", function () { return [el("p", { class: "rp-not", text: "Bölge bölge harcama ve tedarik eğilimleri haritada ülke kartlarıyla birlikte izlenir." }), okBag("Harita görünümüne geç", "harita.html", "hap hap--ikon hap--kucuk")]; }],
          ["Yöntem ve kaynaklar", "bilgi", function () { return [el("ul", { class: "rp-yontem" }, [["dosya", "Kaynaklar", "SIPRI, NATO, ulusal bütçeler ve resmî açıklamalar."], ["saat", "Güncelleme", "Yıllık ana veri; dönem içi açıklamalarla ara güncelleme."], ["hedef", "Tanımlar", "Harcama: cari dolarla askerî harcama, milyar dolar."], ["tik", "Doğrulama", "Rakamlar kaynağıyla eşleşmeden yayımlanmaz."]].map(function (y) { return el("li", {}, [ik(y[0]), el("strong", { text: y[1] }), el("span", { text: y[2] })]); }))]; }]
        ]);
      }
      /* Menüdeki veri başlıkları rapor bölümlerine iner: ilgili rapor açılır ve bölüme kaydırılır */
      var VERI_ES = { "ihracat-verileri": ["turkiye-raporu", "tr", 2], "siralamalar": ["turkiye-raporu", "tr", 6], "sozlesme-takibi": ["turkiye-raporu", "tr", 5], "proje-cizelgeleri": ["dunya-raporu", "dunya", 4], "dunya-harcamalari": ["dunya-raporu", "dunya", 2] }, veriHedef = VERI_ES[P.get("bolum") || ""];
      if (veriHedef) { P.set("bolum", veriHedef[0]); window.setTimeout(function () { var x = document.getElementById("rp-" + veriHedef[1] + "-" + veriHedef[2]); if (x) { x.scrollIntoView(); } }, 80); }
      var sp = sekmeliSayfa("veri", [
        B("Türkiye Raporu", trRapor, "turkiye-raporu"),
        B("Dünya Raporu", dunyaRapor, "dunya-raporu"),
        B("Savunma Borsası", function (h) {
          /* Borsa ekranı: koyu pano, grup sekmeleri, kod, son değer, değişim, mini grafik ve hacim */
          var g0 = 0, pano = el("div", { class: "bx" });
          function spark(seri, yon) { var mx = Math.max.apply(null, seri), mn = Math.min.apply(null, seri), d = seri.map(function (v, i) { return (i * 100 / (seri.length - 1)).toFixed(1) + "," + (28 - (v - mn) / ((mx - mn) || 1) * 24).toFixed(1); }).join(" "); var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("viewBox", "0 0 100 30"); svg.setAttribute("class", "bx__spark bx__spark--" + yon); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("preserveAspectRatio", "none"); var p = document.createElementNS("http://www.w3.org/2000/svg", "polyline"); p.setAttribute("points", d); svg.appendChild(p); return svg; }
          var sek = el("div", { class: "bx__sekme", role: "group", "aria-label": "Grup" }, D.borsa.gruplar.map(function (g, i) { var b = el("button", { type: "button", class: "bx__s", "aria-pressed": i === 0 ? "true" : "false", text: g.ad }); b.addEventListener("click", function () { g0 = i; sek.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); ciz(); }); return b; }));
          function ciz() {
            var g = D.borsa.gruplar[g0], e = g.endeks, yon = function (v) { return v > 0 ? "art" : v < 0 ? "az" : "sabit"; };
            pano.replaceChildren(el("div", { class: "bx__endeks" }, [el("span", { class: "bx__endeks-ad", text: e.ad }), el("strong", { class: "rakam", text: e.deger }), el("span", { class: "bx__d bx__d--" + yon(e.degisim) }, [ik(e.degisim >= 0 ? "artis" : "azalis"), el("span", { class: "rakam", text: (e.degisim > 0 ? "+" : "") + e.degisim.toLocaleString("tr-TR") + "%" })])]),
              el("table", { class: "bx__tablo" }, [el("thead", {}, [el("tr", {}, ["Kod", "Şirket", "Son", "Değişim", "7 gün", "Hacim"].map(function (t) { return el("th", { scope: "col", text: t }); }))]), el("tbody", {}, g.kalemler.map(function (k) { return el("tr", {}, [el("td", { class: "bx__kod rakam", text: k.kod }), el("td", { class: "bx__ad", text: k.ad }), el("td", { class: "rakam", text: k.deger }), el("td", {}, [el("span", { class: "bx__d bx__d--" + yon(k.degisim) }, [ik(k.degisim >= 0 ? "artis" : "azalis"), el("span", { class: "rakam", text: (k.degisim > 0 ? "+" : "") + k.degisim.toLocaleString("tr-TR") + "%" })])]), el("td", { class: "bx__grafik" }, [k.seri ? spark(k.seri, yon(k.degisim)) : null]), el("td", { class: "rakam bx__hacim", text: k.hacim || "" })]); }))]));
          }
          ekle(h, el("section", { class: "bx-kap" }, [el("div", { class: "bx__ust" }, [el("span", { class: "bx__canli" }, [el("span", { class: "bx__nokta", "aria-hidden": "true" }), el("span", { text: D.borsa.saat })]), sek]), pano, el("p", { class: "bx__not" }, [ik("bilgi"), el("span", { text: D.borsa.not })])])); ciz();
        }, "savunma-borsasi"),
        B("Açık Veri Kiti", function (h) { ekle(h, giris("Verileri kendi çalışmanda kullanmak için indir. Kaynak göstererek kullanabilirsin."), satirlar(S.veri.kit.map(function (k) { return { ust: k[2], baslik: k[0], alt: k[1], sag: "Veri seti" }; }))); })
      ]);
      sp.pano.insertBefore(vhGecis("veri"), sp.pano.firstChild);
    },

    harita: function () {
      var H = S.harita, ULK = H.ulkeler, DN = window.MM_DUNYA;
      function alanUrun(alanlar) { return URUNLER.filter(function (u) { return u.mense === "Türkiye" && alanlar.indexOf(u.sinif) !== -1; }).slice(0, 3); }
      /* Ülkeleri boyalı dünya haritası: Türkiye vurgulu, kayıtlı ülkeler alanına göre boyalı; yakınlaştırma ve sürükleme */
      function dunyaSayfa(h) {
        var alan = "Tümü", secili = "", vb = { x: 0, y: 0, w: DN.gen, h: DN.yuk };
        var svg = svgEl("svg", { class: "hk-svg", viewBox: "0 0 " + DN.gen + " " + DN.yuk, role: "img", "aria-label": "Türkiye'nin savunma alanında kaydı olan ülkeleri gösteren dünya haritası. Ülkeler aşağıdaki listede de yazılıdır." });
        var ipucu = el("div", { class: "hk-ipucu", hidden: "" }), kart = el("aside", { class: "hk-kart", "aria-live": "polite" }), liste = el("ul", { class: "hr-liste" });
        var sahne = el("div", { class: "hk-sahne" }, [svg, ipucu]);
        function kayit(iso) { return ULK.filter(function (u) { return u.iso === iso; })[0]; }
        function gorunur(u) { return alan === "Tümü" || u.alanlar.indexOf(alan) !== -1; }
        svg.appendChild(svgEl("rect", { x: "-2000", y: "-2000", width: "6000", height: "6000", class: "hk-deniz" }));
        var izg = svgEl("g", { class: "hk-izgara" });
        for (var bo = -165; bo <= 180; bo += 15) { izg.appendChild(svgEl("line", { x1: (bo + 180) * DN.olcek, x2: (bo + 180) * DN.olcek, y1: 0, y2: DN.yuk })); }
        for (var en = -45; en <= 75; en += 15) { var yy = (DN.ust - en) * DN.olcek; izg.appendChild(svgEl("line", { x1: 0, x2: DN.gen, y1: yy, y2: yy })); }
        svg.appendChild(izg);
        var kara = svgEl("g", { class: "hk-kara" }), yollar = {};
        Object.keys(DN.ulkeler).forEach(function (iso) {
          var k = kayit(iso), p = svgEl("path", { d: DN.ulkeler[iso][1], class: "hk-ulke" + (iso === "TUR" ? " hk-ulke--tr" : "") + (k ? " hk-ulke--kayit hk-ulke--" + norm(k.alanlar[0]) : "") });
          if (k || iso === "TUR") { p.setAttribute("tabindex", "0"); p.setAttribute("role", "button"); p.setAttribute("aria-label", iso === "TUR" ? "Türkiye" : k.ad + ", " + k.alanlar.join(", "));
            p.addEventListener("click", function () { sec(iso === "TUR" ? "" : iso); });
            p.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sec(iso === "TUR" ? "" : iso); } });
            p.addEventListener("pointermove", function (e) { var r = sahne.getBoundingClientRect(); ipucu.hidden = false; ipucu.textContent = iso === "TUR" ? "Türkiye" : k.ad + " · " + k.alanlar.join(", "); ipucu.style.left = (e.clientX - r.left) + "px"; ipucu.style.top = (e.clientY - r.top) + "px"; });
            p.addEventListener("pointerleave", function () { ipucu.hidden = true; }); }
          yollar[iso] = p; kara.appendChild(p);
        });
        svg.appendChild(kara);
        var yaylar = svgEl("g", { class: "hk-yaylar" }), merkezG = svgEl("g", { class: "hk-merkez" });
        svg.appendChild(yaylar); svg.appendChild(merkezG);
        function orta(iso) { var b = yollar[iso].getBBox(); return [b.x + b.width / 2, b.y + b.height / 2]; }
        function yayCiz() {
          yaylar.replaceChildren(); merkezG.replaceChildren();
          if (!yollar.TUR || !document.body.contains(svg)) { return; }
          var t = orta("TUR"), odakIso = secili && yollar[secili] ? secili : "TUR";
          ULK.forEach(function (u) {
            if (!yollar[u.iso]) { return; }
            if (secili && u.iso !== secili) { yaylar.appendChild(svgEl("circle", { cx: orta(u.iso)[0].toFixed(1), cy: orta(u.iso)[1].toFixed(1), r: "1.6", "data-r": "1.6", class: "hk-uc hk-uc--soluk" })); return; }
            var c = orta(u.iso), ox = (t[0] + c[0]) / 2, oy = Math.min(t[1], c[1]) - Math.abs(c[0] - t[0]) * 0.32 - 8;
            var d = "M" + t[0].toFixed(1) + " " + t[1].toFixed(1) + " Q" + ox.toFixed(1) + " " + oy.toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1);
            var y = svgEl("path", { d: d, class: "hk-yay hk-yay--" + norm(u.alanlar[0]) + (gorunur(u) ? "" : " hk-yay--gizli") + (secili === u.iso ? " hk-yay--secili" : ""), pathLength: "100" });
            yaylar.appendChild(y);
            yaylar.appendChild(svgEl("circle", { cx: c[0].toFixed(1), cy: c[1].toFixed(1), r: "2.2", "data-r": "2.2", class: "hk-uc" + (gorunur(u) ? "" : " hk-yay--gizli") }));
          });
          /* Odak: varsayılan Türkiye; bir ülke seçilince işaret ve ad o ülkeye geçer, Türkiye küçük işaretle kalır */
          var o = orta(odakIso), odakAd = odakIso === "TUR" ? "Türkiye" : kayit(odakIso).ad;
          if (odakIso !== "TUR") { merkezG.appendChild(svgEl("circle", { cx: t[0].toFixed(1), cy: t[1].toFixed(1), r: "2.6", "data-r": "2.6", class: "hk-merkez__nokta hk-merkez__nokta--tr" })); }
          merkezG.appendChild(svgEl("circle", { cx: o[0].toFixed(1), cy: o[1].toFixed(1), r: "9", "data-r": "9", class: "hk-merkez__hale" + (odakIso !== "TUR" ? " hk-merkez__hale--ulke" : "") }));
          merkezG.appendChild(svgEl("circle", { cx: o[0].toFixed(1), cy: o[1].toFixed(1), r: "3.2", "data-r": "3.2", class: "hk-merkez__nokta" + (odakIso !== "TUR" ? " hk-merkez__nokta--ulke" : "") }));
          var ad = svgEl("text", { x: o[0].toFixed(1), y: (o[1] - 9).toFixed(1), "data-y": o[1].toFixed(1), class: "hk-merkez__ad", "text-anchor": "middle" }); ad.textContent = odakAd; merkezG.appendChild(ad); boyutla();
        }
        function gorus(x, y, w) { var hh = w * DN.yuk / DN.gen; vb = { x: Math.max(-40, Math.min(DN.gen - w + 40, x)), y: Math.max(-20, Math.min(DN.yuk - hh + 20, y)), w: w, h: hh }; svg.setAttribute("viewBox", vb.x.toFixed(1) + " " + vb.y.toFixed(1) + " " + vb.w.toFixed(1) + " " + vb.h.toFixed(1)); sahne.classList.toggle("hk-sahne--yakin", w < DN.gen - 1); boyutla(); }
        /* İşaretler ve ad ekranda hep aynı boyutta kalır: yakınlaştıkça harita birimi küçülür */
        function boyutla() { var k = Math.max(0.12, (vb ? vb.w : DN.gen) / DN.gen); svg.querySelectorAll("[data-r]").forEach(function (c) { c.setAttribute("r", (c.dataset.r * Math.sqrt(k) * (k < 1 ? Math.sqrt(k) : 1)).toFixed(2)); }); svg.querySelectorAll("text[data-y]").forEach(function (t) { var f = 8 * k; t.setAttribute("font-size", f.toFixed(2)); t.style.fontSize = f.toFixed(2) + "px"; t.style.strokeWidth = (2 * k).toFixed(2) + "px"; t.setAttribute("y", (t.dataset.y - 6 * k - 3 * Math.min(1, k * 3)).toFixed(2)); }); }
        function yakin(oran) { var w = Math.max(DN.gen / 8, Math.min(DN.gen, vb.w * oran)), cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2; gorus(cx - w / 2, cy - (w * DN.yuk / DN.gen) / 2, w); }
        function odak(iso, w, yumusak) { var c = orta(iso); w = w || DN.gen / 3; var hx = c[0] - w / 2, hy = c[1] - (w * DN.yuk / DN.gen) / 2; if (!yumusak || M.azHareket) { gorus(hx, hy, w); return; } var b = { x: vb.x, y: vb.y, w: vb.w }, t0 = null; var adim = function (z) { if (t0 === null) { t0 = z; } var k = Math.min(1, (z - t0) / 550), e = 1 - Math.pow(1 - k, 3); gorus(b.x + (hx - b.x) * e, b.y + (hy - b.y) * e, b.w + (w - b.w) * e); if (k < 1) { window.requestAnimationFrame(adim); } }; window.requestAnimationFrame(adim); }
        /* Sürükleme: yalnızca yakınlaştırılmışken */
        var surukle = null;
        svg.addEventListener("pointerdown", function (e) { if (vb.w >= DN.gen - 1) { return; } surukle = { x: e.clientX, y: e.clientY, vx: vb.x, vy: vb.y }; svg.setPointerCapture(e.pointerId); });
        svg.addEventListener("pointermove", function (e) { if (!surukle) { return; } var o = vb.w / svg.getBoundingClientRect().width; gorus(surukle.vx - (e.clientX - surukle.x) * o, surukle.vy - (e.clientY - surukle.y) * o, vb.w); });
        svg.addEventListener("pointerup", function () { surukle = null; });
        function arac(ikonAd, etiket, f) { var d = el("button", { type: "button", class: "hk-arac__d", "aria-label": etiket, title: etiket }, [ik(ikonAd)]); d.addEventListener("click", f); return d; }
        var araclar = el("div", { class: "hk-arac", role: "group", "aria-label": "Harita yakınlığı" }, [arac("buyut", "Yakınlaştır", function () { yakin(0.6); }), arac("eksi", "Uzaklaştır", function () { yakin(1.6); }), arac("konum", "Türkiye'ye odaklan", function () { odak("TUR", DN.gen / 3.2); }), arac("dunya", "Tüm dünya", function () { gorus(0, 0, DN.gen); })]);
        function trKart() {
          var bolgeler = []; ULK.forEach(function (u) { if (bolgeler.indexOf(u.bolge) === -1) { bolgeler.push(u.bolge); } });
          kart.replaceChildren(el("div", { class: "hr-kart__ic" }, [
            el("div", { class: "hr-kart__tr" }, [bayrak("Türkiye", "bayrak--buyuk"), el("div", {}, [el("p", { class: "hr-kart__ust" }, [el("span", { text: "Merkez" })]), el("h3", { class: "hr-kart__ad", text: "Türkiye" })])]),
            el("ul", { class: "hr-kart__rakam" }, [[ULK.length, "ülkeyle ihracat kaydı"], [bolgeler.length, "bölge"], [URUNLER.filter(function (u) { return u.mense === "Türkiye"; }).length, "yerli ürün envanterde"]].map(function (r) { return el("li", {}, [el("span", { class: "rakam", text: String(r[0]) }), el("span", { text: r[1] })]); })),
            el("p", { class: "hr-kart__not", text: "Haritada boyalı bir ülkeye dokun; alanı ve o alandaki yerli ürünler burada açılır." })
          ]));
        }
        function ulkeKart(u) {
          var geri = el("button", { type: "button", class: "hr-kart__geri" }, [ik("sol"), el("span", { text: "Türkiye" })]); geri.addEventListener("click", function () { sec(""); });
          var ur = alanUrun(u.alanlar);
          kart.replaceChildren(geri, el("div", { class: "hr-kart__ic" }, [
            el("p", { class: "hr-kart__ust" }, [ik("dunya"), el("span", { text: u.bolge })]), el("h3", { class: "hr-kart__ad", text: u.ad }),
            el("dl", { class: "hr-kart__bilgi" }, [["İlişki", u.iliski], ["Alan", u.alanlar.join(", ")]].map(function (r) { return el("div", {}, [el("dt", { text: r[0] }), el("dd", { text: r[1] })]); })),
            ur.length ? el("p", { class: "hr-kart__ust hr-kart__ust--ara" }, [el("span", { text: "Bu alandaki yerli ürünler" })]) : null,
            ur.length ? el("ul", { class: "hr-kart__urun" }, ur.map(function (x) { return el("li", {}, [el("a", { href: "urun.html?id=" + encodeURIComponent(x.id) }, [el("img", { src: x.gorsel, alt: "" }), el("span", { text: x.ad })])]); })) : null,
            S.ulkeProfil && S.ulkeProfil.some(function (x) { return x.iso === u.iso; }) ? el("a", { class: "hap hap--ikon hap--kucuk hr-kart__profil", href: "ulke.html?id=" + encodeURIComponent(u.iso) }, [el("span", { text: "Ülke profili ve envanteri" }), ik("sag")]) : null,
            el("p", { class: "hr-kart__not", text: "Kayıt kamuya açık açıklamalara dayanır; sözleşme ve teslimat ayrıntıları kaynağıyla eklenir." })
          ]));
        }
        var satirlar = [];
        function listeYaz() {
          satirlar = ULK.filter(gorunur).map(function (u) { var b = el("button", { type: "button", class: "hr-satir hr-satir--" + norm(u.alanlar[0]), "aria-pressed": u.iso === secili ? "true" : "false" }, [el("span", { class: "hr-satir__nokta" }), el("span", { class: "hr-satir__ad", text: u.ad }), el("span", { class: "hr-satir__alt", text: u.bolge + ", " + u.alanlar.join(", ").toLocaleLowerCase("tr") })]); b.dataset.iso = u.iso; b.addEventListener("click", function () { sec(u.iso); sahne.scrollIntoView({ behavior: M.azHareket ? "auto" : "smooth", block: "center" }); }); return b; });
          liste.replaceChildren.apply(liste, satirlar.map(function (b) { return el("li", {}, [b]); }));
        }
        function sec(iso) {
          secili = iso;
          Object.keys(yollar).forEach(function (k) { yollar[k].classList.toggle("hk-ulke--secili", k === iso); });
          satirlar.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.iso === iso ? "true" : "false"); });
          yayCiz(); odakSec.value = iso || "TUR";
          if (iso) { ulkeKart(kayit(iso)); odak(iso, Math.min(DN.gen / 2.4, vb.w), true); } else { trKart(); }
        }
        function suz() { Object.keys(yollar).forEach(function (iso) { var k = kayit(iso); if (k) { yollar[iso].classList.toggle("hk-ulke--soluk", !gorunur(k)); } }); listeYaz(); if (secili && !gorunur(kayit(secili))) { sec(""); } else { yayCiz(); } }
        var alanlar = ["Tümü"]; ULK.forEach(function (u) { u.alanlar.forEach(function (a) { if (alanlar.indexOf(a) === -1) { alanlar.push(a); } }); });
        var cipler = alanlar.map(function (t) { var d = el("button", { type: "button", class: "lk__cip", "aria-pressed": t === alan ? "true" : "false", text: t }); d.addEventListener("click", function () { alan = t; cipler.forEach(function (x) { x.setAttribute("aria-pressed", x === d ? "true" : "false"); }); suz(); }); return d; });
        /* Odak ülke seçimi: listeden bir ülke seçilince harita o ülkeye döner */
        var odakSec = el("select", { class: "ev2-sec__kutu", "aria-label": "Odak ülke" }, [el("option", { value: "TUR", text: "Odak: Türkiye" })].concat(ULK.slice().sort(function (a, c) { return a.ad.localeCompare(c.ad, "tr"); }).map(function (u) { return el("option", { value: u.iso, text: "Odak: " + u.ad }); })));
        odakSec.addEventListener("change", function () { if (odakSec.value === "TUR") { sec(""); odak("TUR", DN.gen / 3.2, true); } else { sec(odakSec.value); } });
        var lejant = el("ul", { class: "hk-lejant" }, [el("li", { class: "hk-lejant__oge hk-lejant__oge--tr", text: "Türkiye" })].concat(alanlar.slice(1).map(function (a) { return el("li", { class: "hk-lejant__oge hk-lejant__oge--" + norm(a), text: a }); })));
        ekle(h,
          el("div", { class: "lk et-serit" }, [el("div", { class: "lk__ic" }, [el("p", { class: "lk__ad", text: "Alan" }), el("div", { class: "lk__ray", role: "group", "aria-label": "Alan" }, cipler), el("label", { class: "ev2-sec hk-odak" }, [ik("hedef"), odakSec])])]),
          el("section", { class: "hk", "aria-label": "Dünya haritası" }, [el("div", { class: "hk-harita" }, [sahne, araclar, lejant]), kart]),
          el("div", { class: "hr-liste-kap" }, [el("h3", { class: "hr-alt-bas", text: "Haritadaki ülkeler" }), liste]),
          el("h3", { class: "hr-alt-bas", text: "Türkiye'nin öne çıktığı alanlar" }), alanKartlari());
        listeYaz(); trKart();
        window.requestAnimationFrame(function () { if (window.innerWidth < 768) { svg.setAttribute("preserveAspectRatio", "xMidYMid slice"); odak("TUR", DN.gen / 1.6); } yayCiz(); });
        window.addEventListener("resize", function () { if (vb.w >= DN.gen - 1) { gorus(0, 0, DN.gen); } });
      }
      function alanKartlari() {
        return el("div", { class: "hr-alanlar" }, H.alanlar.map(function (a, n) {
          var haritada = ULK.filter(function (u) { return u.alanlar.indexOf(a.alan) !== -1; }).length; if (haritada) { a = { ad: a.ad, ikon: a.ikon, alan: a.alan, metin: a.metin, deger: String(haritada), birim: "ülkeyle ihracat kaydı" }; }
          return el("a", { class: "hr-alan", href: "envanter.html?alan=" + encodeURIComponent(a.alan) }, [el("img", { src: { "Kara": "assets/foto/hangar-altay.jpg", "Deniz": "assets/foto/hangar-anadolu.jpg", "İnsansız": "assets/foto/hangar-kizilelma.jpg" }[a.alan] || demo(n + 6), alt: "", loading: "lazy" }), el("span", { class: "hr-alan__ikon" }, [ik(a.ikon)]), el("span", { class: "hr-alan__ad", text: a.ad }), el("span", { class: "hr-alan__deger" }, [el("span", { class: "rakam", text: a.deger }), el("span", { text: a.birim })]), el("span", { class: "hr-alan__metin", text: a.metin })]);
        }));
      }
      function ulkelerSayfa(h) {
        var bolgeler = []; ULK.forEach(function (u) { if (bolgeler.indexOf(u.bolge) === -1) { bolgeler.push(u.bolge); } });
        ekle(h, el("p", { class: "ev2-not", text: "Türkiye'nin savunma alanında ihracat kaydı olan ülkeler, bölgelerine göre." }));
        bolgeler.forEach(function (b) { var l = ULK.filter(function (u) { return u.bolge === b; }); ekle(h, el("h3", { class: "ev2-grup" }, [ik("dunya"), el("span", { text: b }), el("span", { class: "rakam ev2-grup__sayi", text: l.length + " ülke" })]), el("ul", { class: "ev2-ulkeler" }, l.map(function (u) { return el("li", {}, [el("div", { class: "ev2-ulke ev2-ulke--duz" }, [el("span", { class: "hk-kod", text: u.iso }), el("span", { class: "ev2-ulke__ad", text: u.ad }), el("span", { class: "ev2-ulke__alan", text: u.alanlar.join(", ") }), el("span", { class: "hr-iliski", text: u.iliski }), el("span", { class: "etiket", text: u.bolge })])]); }))); });
      }
      function alanlarSayfa(h) { ekle(h, el("p", { class: "ev2-not", text: "Türk savunma sanayisinin dünyada öne çıktığı alanlar. Karta dokun, o alandaki yerli ürünler envanterde açılsın." }), alanKartlari()); }
      var sp = sekmeliSayfa("harita", [B("Dünya Haritası", dunyaSayfa), B("Ülkeler", ulkelerSayfa), B("Öne Çıkan Alanlar", alanlarSayfa)]);
      sp.pano.insertBefore(vhGecis("harita"), sp.pano.firstChild);
    },

    oduller: function () {
      sekmeliSayfa("oduller", [
        B("Kategoriler ve Ölçütler", function (h) { ekle(h, giris("Her kategori aynı dört ölçütle değerlendirilir: etki, özgünlük, sürdürülebilirlik ve doğrulanabilirlik."), el("ul", { class: "sh-kartlar" }, D.oduller.kategoriler.map(function (kt) { var kazanan = S.oduller.liste.filter(function (l) { return l[0] === kt; })[0]; return el("li", {}, [el("article", { class: "sh-kart" }, [el("span", { class: "sh-kart__kupa", "aria-hidden": "true" }, [ikon("odul")]), el("h3", { text: kt }), kazanan ? el("p", { class: "sh-kart__son" }, [el("span", { class: "kaynak", text: "Son kazanan" }), el("span", { class: "sh-kart__ad", text: kazanan[1] })]) : null, sekmeDugme("Aday göster", 2, "hap hap--kucuk hap--ikon")])]); }))); }),
        B("Jüri", function (h) { h.appendChild(kartlar(S.oduller.juri)); }),
        B("Başvuru", function (h) { h.appendChild(form("odul")); }),
        B("Yılın Listesi", function (h) { h.appendChild(tablo(["Kategori", "Kazanan", "Gerekçe"], S.oduller.liste, "Jüri değerlendirmesi sonucu.")); }),
        B("Geçmiş Yıllar", function (h) { h.appendChild(satirlar(S.oduller.gecmis)); }),
        B("Yıllık Almanak", function (h) { ekle(h, metinBlok([["p", "Almanak, yılın programlarını, teslimatlarını, ihracat verilerini ve Yılın Listesi'ni tek ciltte toplar."], ["l", ["Yılın kronolojisi", "Rakamlarla sektör", "Yılın Listesi ve jüri notları", "Gelecek yılın takvimi"]]])); })
      ]);
    },

    metin: function () {
      var anahtar = P.get("s") || "hakkimizda", m = S.metin[anahtar] || S.metin.hakkimizda;
      kahraman({ kucuk: true, ikon: m.ikon, ust: m.yasal ? "Yasal" : "Kurumsal", baslik: m.ad, gorsel: S.kapak.metin, iz: [[m.ad]] });
      var k = bolum("bolum--sayfa");
      var menu = el("nav", { class: "yan yan--menu", "aria-label": "Kurumsal ve yasal sayfalar" }, [el("ul", {}, Object.keys(S.metin).map(function (a) { var b = bag(S.metin[a].ad, "metin.html?s=" + a, "yan__menu-bag"); if (S.metin[a] === m) { b.setAttribute("aria-current", "page"); } return el("li", {}, [b]); }))]);
      var govde = el("div", {});
      if (m.bloklar) { govde.appendChild(metinBlok(m.bloklar)); }
      if (m.tablo) { govde.appendChild(tablo(["Alan", "Bilgi"], m.tablo)); }
      if (m.form) { govde.appendChild(form(m.form)); }
      k.appendChild(el("div", { class: "iki-sutun iki-sutun--menu" }, [govde, menu]));
    }
  };

  /* Paylaş: bağlantıyı panoya kopyalar */
  function paylas(baslik) {
    var d = el("button", { type: "button", class: "hap hap--kucuk hap--ikon" }, [ik("git"), el("span", { text: "Bağlantıyı kopyala" })]);
    d.addEventListener("click", function () {
      var tamam = function () { d.lastChild.textContent = "Kopyalandı"; window.setTimeout(function () { d.lastChild.textContent = "Bağlantıyı kopyala"; }, 2000); };
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(window.location.href).then(tamam, function () { d.lastChild.textContent = "Kopyalanamadı"; }); } else { d.lastChild.textContent = "Kopyalanamadı"; }
    });
    d.setAttribute("aria-label", baslik + " bağlantısını kopyala");
    return d;
  }

  /* Ek sayfalar (sayfalar-ek.js) aynı yardımcıları kullanır; sayfa çizimi orada başlatılır */
  window.MM_IC = { SAYFALAR: SAYFALAR, M: M, S: S, D: D, P: P, el: el, ik: ik, ikon: ikon, bag: bag, slug: slug, norm: norm, kok: kok, demo: demo, okBag: okBag, ustAlan: ustAlan, bolum: bolum, sekmeliSayfa: sekmeliSayfa, B: B, ekle: ekle, bos: bos, giris: giris, tablo: tablo, form: form, metinBlok: metinBlok, kartlar: kartlar, satirlar: satirlar, listeKart: listeKart, HABERLER: HABERLER, URUNLER: URUNLER, bayrak: bayrak, mense: mense, ureticiLogo: ureticiLogo, ureticiUrl: ureticiUrl, urunAyrinti: urunAyrinti, svgEl: svgEl, KIYAS: KIYAS, ET_AY: ET_AY, etGelecek: etGelecek, etGecmis: etGecmis, firmaKat: firmaKat, firmaLogo: firmaLogo, FKAT: FKAT, vhGecis: vhGecis, onerSayfa: onerSayfa, seritOlc: seritOlc, API: API, modul: modul, katIkonu: katIkonu, rListe: rListe, dListe: dListe, bListe: bListe, paylas: paylas, sayiKod: sayiKod, haberSatir: haberSatir, ustOlc: ustOlc };
  /* Sayfa içi çapa (#spiker gibi) dışındaki boş bağlantı kalmasın diye son denetim geliştirme sırasında test betiğinde yapılır. */
})();
