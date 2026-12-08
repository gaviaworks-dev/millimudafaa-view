/* İç sayfaların ikinci katmanı: yeni sayfalar, ortak modern davranışlar ve sayfa başlatma.
   sayfalar.js yardımcıları window.MM_IC üzerinden gelir. Ana sayfada yalnızca genel davranışlar çalışır.
   Tüm metinler textContent ile yazılır; dış bağlantılar rel="noopener noreferrer" taşır. */
(function () {
  "use strict";
  var MM = window.MM;
  if (!MM) { return; }
  /* Sayfalar arası geçiş yalnız http(s) üzerinde açılır; dosyadan açıldığında tarayıcı geçişi iptal edip hata yazar */
  /* Sayfadan sayfaya animasyonlu geçiş kapalı: bazı tarayıcılarda (Safari) eski sayfanın görüntüsü yenisinin üstünde takılı kalıyordu. Sayfa içi geçişler (sekme, süzgeç) sürer. */
  /* Sayfa geçişi sözlerinin yakalanmamış hata üretmemesi için (yönlendirme sırasında geçiş iptal edilebilir) */
  var azHareket = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ───────── Genel: hızlı arama (⌘K / Ctrl+K), kısayollar, sayfa geçişi ───────── */
  function aramaAc() { var d = document.getElementById("arama-ac"); if (d) { d.click(); } }
  var aramaForm = document.getElementById("arama-form");
  if (aramaForm) {
    aramaForm.addEventListener("submit", function () { var k = document.getElementById("arama-kutu"); if (k && k.value.trim().length >= 2) { window.location.href = "arama.html?q=" + encodeURIComponent(k.value.trim()); } });
  }
  var kisayolPencere = null;
  function kisayollar() {
    if (!kisayolPencere) {
      var satir = function (t, a) { return MM.el("li", {}, [MM.el("span", { class: "ksy__tus" }, t.map(function (x) { return MM.el("kbd", { text: x }); })), MM.el("span", { text: a })]); };
      var kapat = MM.el("button", { type: "button", class: "ksy__kapat", "aria-label": "Kapat" }, [MM.el("span", { class: "ikon" }, [MM.ikon("kapat")])]);
      kisayolPencere = MM.el("dialog", { class: "ksy", "aria-label": "Klavye kısayolları" }, [kapat, MM.el("h2", { class: "ksy__bas", text: "Klavye kısayolları" }), MM.el("ul", { class: "ksy__liste" }, [
        satir(["⌘", "K"], "Hızlı arama (Windows'ta Ctrl + K)"), satir(["/"], "Hızlı arama"), satir(["←", "→"], "Galeride, dergide ve slider'da önceki / sonraki"),
        satir(["Esc"], "Açık pencereyi ya da okuyucuyu kapat"), satir(["F"], "Galeride ve dergide tam ekran"), satir(["?"], "Bu listeyi aç")])]);
      kapat.addEventListener("click", function () { kisayolPencere.close(); });
      kisayolPencere.addEventListener("click", function (e) { if (e.target === kisayolPencere) { kisayolPencere.close(); } });
      document.body.appendChild(kisayolPencere);
    }
    kisayolPencere.showModal();
  }
  document.addEventListener("keydown", function (e) {
    var yaziyor = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "") || (document.activeElement && document.activeElement.isContentEditable);
    if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) { e.preventDefault(); aramaAc(); return; }
    if (yaziyor || e.metaKey || e.ctrlKey || e.altKey) { return; }
    if (e.key === "/") { e.preventDefault(); aramaAc(); }
    else if (e.key === "?") { e.preventDefault(); kisayollar(); }
  });

  var I = window.MM_IC;
  if (!I) { return; }
  var M = I.M, S = I.S, D = I.D, P = I.P, el = I.el, ik = I.ik, ikon = I.ikon, bag = I.bag, slug = I.slug, norm = I.norm, kok = I.kok;
  var demo = I.demo, okBag = I.okBag, ustAlan = I.ustAlan, bolum = I.bolum, B = I.B, ekle = I.ekle, bos = I.bos, form = I.form;
  var HABERLER = I.HABERLER, URUNLER = I.URUNLER, SAYFALAR = I.SAYFALAR, bayrak = I.bayrak, ureticiLogo = I.ureticiLogo, listeKart = I.listeKart;

  /* Modül dosyalarının detay sayfası çizicileri (detay.html?tur=...) */
  var DETAY_EK = {};
  /* ───────── Ortak parçalar ───────── */
  function bulunamadi() { window.location.replace("404.html"); }
  function kimlikle(liste, ad) { var id = P.get(ad || "id"); if (id === null) { return null; } var x = liste.filter(function (o) { return String(o.id) === id; })[0]; if (!x) { bulunamadi(); } return x || false; }
  function gecis(f) { if (document.startViewTransition && !azHareket) { var kokEl = document.documentElement; kokEl.classList.add("mm-gecis"); var t = document.startViewTransition(f); t.finished.then(function () { kokEl.classList.remove("mm-gecis"); }, function () { kokEl.classList.remove("mm-gecis"); }); [t.ready, t.finished, t.updateCallbackDone].forEach(function (p) { if (p && p.catch) { p.catch(function () { /* iptal */ }); } }); } else { f(); } }
  function depoOku(a, v) { try { var x = window.localStorage.getItem(a); return x ? JSON.parse(x) : v; } catch (e) { return v; } }
  function depoYaz(a, v) { try { window.localStorage.setItem(a, JSON.stringify(v)); } catch (e) { /* depolama kapalı */ } }
  function adresGuncelle(anahtar, deger) { try { var u = new URL(window.location.href); if (deger) { u.searchParams.set(anahtar, deger); } else { u.searchParams.delete(anahtar); } window.history.replaceState(null, "", u.pathname.split("/").pop() + u.search + u.hash); } catch (e) { /* adres değiştirilemedi */ } }
  /* Paylaş: cihazın paylaşım menüsü, yoksa bağlantıyı kopyalar */
  function paylasEt(baslik, d) {
    var url = window.location.href;
    if (navigator.share) { navigator.share({ title: baslik, url: url }).catch(function () { /* vazgeçildi */ }); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(url).then(function () { if (d) { d.setAttribute("data-durum", "Bağlantı kopyalandı"); window.setTimeout(function () { d.removeAttribute("data-durum"); }, 2000); } }); }
  }
  /* Kare ikon düğmesi: üstüne gelince adı görünür */
  function ikd(ikonAd, ad, is, cls) {
    var d = typeof is === "string" ? el("a", { class: "ikd " + (cls || ""), href: is, "aria-label": ad, "data-ad": ad }, [ik(ikonAd)]) : el("button", { type: "button", class: "ikd " + (cls || ""), "aria-label": ad, "data-ad": ad }, [ik(ikonAd)]);
    if (typeof is === "function") { d.addEventListener("click", function () { is(d); }); }
    return d;
  }
  /* Zebra bandı: sayfanın tam genişliğinde, sırayla açık/koyu ton */
  var zebraNo = 0;
  function zebra(baslik, ikonAd, govde, ek) {
    zebraNo += 1;
    var k = bolum("bolum--sayfa zb zb--" + (zebraNo % 2 ? "a" : "b"));
    ekle(k, el("div", { class: "zb__ic" }, [baslik ? el("div", { class: "zb__bas" }, [el("h2", { class: "zb__baslik" }, [ik(ikonAd || "dosya"), el("span", { text: baslik })]), ek || null]) : null].concat(govde)));
    return k;
  }
  /* Sekme paneli geçişi: panel eski yüksekliğinden yenisine yumuşakça uzar/kısalır, içerik belirir; sayfa zıplamaz */
  function panelGecis(panel, f) {
    if (azHareket) { f(); return; }
    var h0 = panel.offsetHeight; panel.style.transition = "none"; panel.style.height = h0 + "px"; panel.style.overflow = "hidden";
    f(); panel.classList.remove("sk__panel--gir"); void panel.offsetWidth; panel.classList.add("sk__panel--gir");
    var h1 = panel.scrollHeight;
    window.requestAnimationFrame(function () {
      panel.style.transition = "height 0.32s cubic-bezier(.2,.7,.2,1)"; panel.style.height = h1 + "px";
      var bitir = function () { panel.style.height = ""; panel.style.overflow = ""; panel.style.transition = ""; panel.removeEventListener("transitionend", bitir); };
      panel.addEventListener("transitionend", bitir); window.setTimeout(bitir, 420);
    });
  }
  /* Sekmeler: içerik yumuşak geçişle değişir, seçili sekme adreste tutulur */
  function sekmeler(liste, ad, sinif) {
    var panel = el("div", { class: "sk__panel", role: "tabpanel", id: "sk-panel-" + ad, tabindex: "0" });
    var istenen = P.get(ad), n0 = 0; liste.forEach(function (x, n) { if (slug(x[0]) === istenen) { n0 = n; } });
    var d = liste.map(function (x, n) { var b = el("button", { type: "button", class: "sk__d", role: "tab", id: "sk-" + ad + "-" + n, "aria-controls": panel.id, "aria-selected": n === n0 ? "true" : "false", tabindex: n === n0 ? "0" : "-1" }, [ik(x[1]), el("span", { text: x[0] })]); b.addEventListener("click", function () { sec(n, true); var s = b.parentElement; if (s && s.scrollWidth > s.clientWidth) { s.scrollTo({ left: b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2, behavior: azHareket ? "auto" : "smooth" }); } }); return b; });
    function sec(n, kullanici) {
      var f = function () { d.forEach(function (b, i) { b.setAttribute("aria-selected", i === n ? "true" : "false"); b.tabIndex = i === n ? 0 : -1; }); panel.setAttribute("aria-labelledby", d[n].id); panel.replaceChildren(liste[n][2]()); };
      if (kullanici) { panelGecis(panel, f); adresGuncelle(ad, n ? slug(liste[n][0]) : ""); } else { f(); }
    }
    var serit = el("div", { class: "sk__serit " + (sinif || ""), role: "tablist" }, d);
    serit.addEventListener("keydown", function (e) { var n = d.indexOf(document.activeElement); if (n < 0) { return; } if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); n = (n + (e.key === "ArrowRight" ? 1 : -1) + d.length) % d.length; sec(n, true); d[n].focus(); } });
    sec(n0, false);
    return el("div", { class: "sk" }, [serit, panel]);
  }
  /* Görsel slider'ı: oklar, önizlemeler, parmakla kaydırma, klavye */
  /* Sağ araç sütunu: yalnız içerik alanı ekranın ortasındayken görünür; sayfa başında ve içerik bitince kapanır */
  /* Süzgeç ve sekme değişimi sayfa içinde olur: şerit ekranda yerinden oynamaz.
     Şerit yapışıksa yeni içerik şeridin hemen altından başlar (anında, kaydırma animasyonu yok);
     yapışık değilse sayfa hiç kaymaz. İçerik kısalınca sayfa sonuna dolgu eklenir, tarayıcı sayfayı aşağı itmesin. */
  document.addEventListener("click", function (e) {
    var d = e.target.closest && e.target.closest(".lk__cip, .sk__d, .et-gor, .pd4-kutu, [role=tab]");
    if (!d || d.closest(".ev2-yapiskan, .pd4, dialog")) { return; }
    var serit = d.closest(".lk, .sk__serit, [role=tablist], .fz2-gunler") || d.parentElement;
    var u = document.querySelector(".ust"), uh = u ? u.getBoundingClientRect().bottom : 0;
    var once = serit.getBoundingClientRect().top, yapisik = getComputedStyle(serit).position === "sticky" && once <= uh + 2;
    var kk = document.getElementById("sayfa-kok"), yH = window.scrollY + window.innerHeight;
    if (kk) { var mev = kk.getBoundingClientRect().top + window.scrollY; kk.style.minHeight = Math.ceil(Math.max(kk.offsetHeight, yH - mev + 400)) + "px"; }
    var hizala = function () {
      if (yapisik) {
        var eski = serit.style.position; serit.style.position = "static";
        var hedef = serit.getBoundingClientRect().top + window.scrollY - once; serit.style.position = eski;
        if (kk) { var gerek = hedef + window.innerHeight - (kk.getBoundingClientRect().top + window.scrollY); if (kk.offsetHeight < gerek) { kk.style.minHeight = Math.ceil(gerek) + "px"; } }
        if (Math.abs(window.scrollY - hedef) > 2) { window.scrollTo({ top: Math.max(0, hedef), behavior: "instant" }); }
        var kalan = serit.getBoundingClientRect().top - once; if (kalan > 2) { window.scrollBy({ top: kalan, behavior: "instant" }); }
      } else {
        var fark = serit.getBoundingClientRect().top - once; if (Math.abs(fark) > 2) { window.scrollBy({ top: fark, behavior: "instant" }); }
      }
    };
    window.setTimeout(hizala, 40); window.setTimeout(hizala, 380);
    window.setTimeout(function () { if (kk) { var y = window.scrollY + window.innerHeight - (kk.getBoundingClientRect().top + window.scrollY); var dogal = kk.style.minHeight; kk.style.minHeight = ""; if (kk.offsetHeight < y) { kk.style.minHeight = dogal; } } }, 900);
  }, true);
  /* Perdeleme: üst alanın yüksekliği, kaydırma ötelemesinin uzunluğu olarak CSS'e verilir */
  function perdeKur() {
    var lh = document.querySelector(".lh"); if (!lh || lh.dataset.perde) { return; } lh.dataset.perde = "1";
    var yaz = function () { lh.style.setProperty("--lh-h", lh.offsetHeight + "px"); };
    yaz(); if (window.ResizeObserver) { new ResizeObserver(yaz).observe(lh); } else { window.addEventListener("resize", yaz); }
  }
  function aracSutunu(sutun, alan) {
    if (!sutun || !alan) { return; }
    sutun.classList.add("arac-sutun"); var acik = null, bekle = 0;
    var olc = function () { bekle = 0; var r = alan.getBoundingClientRect(), orta = window.innerHeight / 2, gen = window.matchMedia("(min-width: 72rem)").matches, alt = gen ? orta + sutun.offsetHeight / 2 + 24 : window.innerHeight - 24, g = r.top < orta && r.bottom > alt; if (g !== acik) { acik = g; sutun.classList.toggle("arac-sutun--acik", g); sutun.toggleAttribute("inert", !g && window.matchMedia("(min-width: 72rem)").matches); } };
    var iste = function () { if (!bekle) { bekle = window.requestAnimationFrame(olc); } };
    window.addEventListener("scroll", iste, { passive: true }); window.addEventListener("resize", iste); olc();
  }
  /* Detay sayfaları için ortak sağ araç sütunu: kaydet, paylaş, düzeltme bildir */
  function detaySutunu(tur) {
    var h1 = document.querySelector("#sayfa-kok h1, h1"); if (!h1 || document.querySelector(".arac-sutun")) { return; }
    var alan = document.querySelector("#sayfa-kok .bolum--sayfa") || document.querySelector("#sayfa-kok .bolum"); if (!alan) { return; }
    var url = window.location.pathname.split("/").pop() + window.location.search, foto = document.querySelector("#sayfa-kok img");
    var o = { url: url, baslik: h1.textContent.trim(), tur: tur, gorsel: foto ? foto.getAttribute("src") : "", tarih: new Date().toISOString().slice(0, 10) };
    var kaydet = ikd("yerimi", "Kaydet", function (d) { var v = kayitDegis(o); d.setAttribute("aria-pressed", v ? "true" : "false"); d.setAttribute("data-ad", v ? "Kaydedildi" : "Kaydet"); });
    kaydet.setAttribute("aria-pressed", kayitliMi(url) ? "true" : "false");
    var s = el("div", { class: "ikd-sutun", role: "group", "aria-label": tur + " araçları" }, [kaydet, ikd("paylas", "Paylaş", function (d) { paylasEt(o.baslik, d); }), ikd("bayrak", "Düzeltme bildir", "metin.html?s=duzeltme-bildir"), tur === "Etkinlik" ? ikd("takvim", "Takvime dön", "etkinlikler.html") : null]);
    document.body.appendChild(s); window.requestAnimationFrame(function () { aracSutunu(s, alan); });
  }
  function slider(gorseller, alt, ust) {
    var n = 0, sahne = el("div", { class: "sl__sahne", tabindex: "0", role: "region", "aria-roledescription": "slider", "aria-label": alt + " görselleri" });
    var izler = el("div", { class: "sl__iz" }), sayac = el("span", { class: "sl__sayac rakam", "aria-live": "polite" });
    var kareler = gorseller.map(function (g, i) { var f = el("figure", { class: "sl__kare", "aria-hidden": i ? "true" : "false" }, [el("img", { src: g, alt: i ? "" : alt, loading: i ? "lazy" : "eager" })]); sahne.appendChild(f); return f; });
    var onizle = gorseller.map(function (g, i) { var b = el("button", { type: "button", class: "sl__oniz", "aria-label": (i + 1) + ". görsel", "aria-current": i ? "false" : "true" }, [el("img", { src: g, alt: "", loading: "lazy" })]); b.addEventListener("click", function () { git(i); }); izler.appendChild(b); return b; });
    function git(i) { n = (i + gorseller.length) % gorseller.length; kareler.forEach(function (f, k) { f.classList.toggle("sl__kare--acik", k === n); f.setAttribute("aria-hidden", k === n ? "false" : "true"); }); onizle.forEach(function (b, k) { b.setAttribute("aria-current", k === n ? "true" : "false"); }); sayac.textContent = (n + 1) + " / " + gorseller.length; }
    var geri = el("button", { type: "button", class: "sl__ok sl__ok--geri", "aria-label": "Önceki görsel" }, [ik("sol")]), ileri = el("button", { type: "button", class: "sl__ok sl__ok--ileri", "aria-label": "Sonraki görsel" }, [ik("sag")]);
    geri.addEventListener("click", function () { git(n - 1); }); ileri.addEventListener("click", function () { git(n + 1); });
    sahne.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") { git(n - 1); } else if (e.key === "ArrowRight") { git(n + 1); } });
    var x0 = null; sahne.addEventListener("pointerdown", function (e) { x0 = e.clientX; }); sahne.addEventListener("pointerup", function (e) { if (x0 !== null && Math.abs(e.clientX - x0) > 40) { git(n + (e.clientX < x0 ? 1 : -1)); } x0 = null; });
    git(0);
    /* Küçük resim şeridi yok: oklar, sayaç ve kaydırma yeterli */
    return el("div", { class: "sl" }, [el("div", { class: "sl__cerceve" }, [sahne, geri, ileri, sayac].concat(ust || []))]);
  }
  /* Geri sayım: gün, saat, dakika, saniye */
  function geriSayim(iso, saat, bitis) {
    var hedef = new Date(iso + "T" + (saat || "09:30") + ":00"), son = bitis ? new Date(bitis + "T18:00:00") : new Date(hedef.getTime() + 8 * 3600000);
    var parca = [["gun", "gün"], ["saat", "saat"], ["dk", "dakika"], ["sn", "saniye"]].map(function (p) { return [p[0], el("span", { class: "gs__deger rakam", text: "00" }), p[1]]; });
    var durum = el("p", { class: "gs__durum" }), kutu = el("div", { class: "gs", role: "timer", "aria-label": "Etkinliğe kalan süre" }, [el("div", { class: "gs__izgara" }, parca.map(function (p) { return el("div", { class: "gs__birim" }, [p[1], el("span", { class: "gs__ad", text: p[2] })]); })), durum]);
    function yaz() {
      var simdi = new Date(), fark = Math.max(0, hedef - simdi);
      if (simdi >= son) { kutu.classList.add("gs--bitti"); durum.textContent = "Tamamlandı"; return false; }
      if (simdi >= hedef) { kutu.classList.add("gs--suruyor"); durum.textContent = "Devam ediyor"; return true; }
      var s = Math.floor(fark / 1000), v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
      parca.forEach(function (p, i) { p[1].textContent = M.iki(v[i]); });
      durum.textContent = "Başlangıç: " + hedef.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) + ", " + (saat || "09.30").replace(":", ".");
      return true;
    }
    if (yaz()) { var t = window.setInterval(function () { if (!document.body.contains(kutu) || !yaz()) { window.clearInterval(t); } }, 1000); }
    return kutu;
  }
  /* Takvime ekle: .ics dosyası ve Google Takvim bağlantısı */
  function icsTarih(d) { return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); }
  function takvimDugmeleri(e) {
    var bas = new Date(e.iso + "T" + (e.saat || "09:30") + ":00"), bit = new Date((e.bitis || e.iso) + "T18:00:00");
    var yer = [e.mekan, e.adres, e.sehir, e.ulke].filter(Boolean).join(", ");
    var g = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(e.ad) + "&dates=" + icsTarih(bas) + "/" + icsTarih(bit) + "&location=" + encodeURIComponent(yer) + "&details=" + encodeURIComponent("Milli Müdafaa etkinlik takvimi");
    var ics = el("button", { type: "button", class: "hap hap--ikon" }, [ik("takvim"), el("span", { text: "Takvime ekle" })]);
    ics.addEventListener("click", function () {
      var metin = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Milli Mudafaa//TR", "BEGIN:VEVENT", "UID:" + e.id + "@millimudafaa.com", "DTSTAMP:" + icsTarih(new Date()), "DTSTART:" + icsTarih(bas), "DTEND:" + icsTarih(bit), "SUMMARY:" + e.ad.replace(/[,;]/g, " "), "LOCATION:" + yer.replace(/[,;]/g, " "), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([metin], { type: "text/calendar" })); a.download = slug(e.ad) + ".ics"; document.body.appendChild(a); a.click(); a.remove();
    });
    return [el("a", { class: "hap hap--dolu hap--ikon", href: g, target: "_blank", rel: "noopener noreferrer" }, [ik("takvim"), el("span", { text: "Google Takvim" })]), ics];
  }
  function yolTarifi(e) { var yer = [e.mekan, e.adres, e.sehir, e.ulke].filter(Boolean).join(", "); return el("a", { class: "hap hap--ikon", href: "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(yer), target: "_blank", rel: "noopener noreferrer" }, [ik("konum"), el("span", { text: "Yol tarifi al" })]); }

  /* ───────── Sesli dinleme: tarayıcının Türkçe ses motoru, okunan paragraf vurgulanır ───────── */
  var okuyucu = { calisiyor: false, kok: null, dugmeler: [] };
  function sesVar() { return "speechSynthesis" in window && "SpeechSynthesisUtterance" in window; }
  function sesDurdur() { if (sesVar()) { window.speechSynthesis.cancel(); } okuyucu.calisiyor = false; document.querySelectorAll(".okunuyor").forEach(function (p) { p.classList.remove("okunuyor"); }); okuyucu.dugmeler.forEach(function (d) { d.classList.remove("ses--acik"); d.setAttribute("aria-pressed", "false"); }); }
  function sesliOku(kokEl, hiz) {
    if (!sesVar() || !kokEl) { return false; }
    sesDurdur();
    var ps = Array.prototype.slice.call(kokEl.querySelectorAll("h1, h2, h3, p, li")).filter(function (p) { return p.offsetParent && p.textContent.trim().length > 2; });
    var ses = window.speechSynthesis.getVoices().filter(function (v) { return /^tr/i.test(v.lang); })[0];
    okuyucu.calisiyor = true; okuyucu.dugmeler.forEach(function (d) { d.classList.add("ses--acik"); d.setAttribute("aria-pressed", "true"); });
    ps.forEach(function (p, i) {
      var u = new window.SpeechSynthesisUtterance(p.textContent.trim()); u.lang = "tr-TR"; u.rate = hiz || 1; if (ses) { u.voice = ses; }
      u.onstart = function () { document.querySelectorAll(".okunuyor").forEach(function (x) { x.classList.remove("okunuyor"); }); p.classList.add("okunuyor"); };
      if (i === ps.length - 1) { u.onend = sesDurdur; }
      window.speechSynthesis.speak(u);
    });
    return true;
  }
  function sesDugmesiBagla(d, kokSecici) {
    okuyucu.dugmeler.push(d); d.setAttribute("aria-pressed", "false");
    d.addEventListener("click", function (e) {
      e.preventDefault();
      if (okuyucu.calisiyor) { sesDurdur(); return; }
      if (!sesliOku(document.querySelector(kokSecici))) { var s = document.getElementById("spiker-ac"); if (s) { s.click(); } }
    });
  }
  window.addEventListener("pagehide", sesDurdur);

  /* Haber ve benzeri sayfalarda: dinle düğmeleri gerçek sesli okumaya, kaydet düğmesi Kaydedilenler'e bağlanır */
  function haberSesBagla() {
    if (!document.querySelector(".hn__metin")) { return; }
    document.querySelectorAll(".hn-ses__oynat, .hn-arac[aria-label='Haberi dinle']").forEach(function (d) { sesDugmesiBagla(d, ".hn__metin"); });
  }
  var KAYIT = "mm-kayitlar";
  function kayitliMi(url) { return depoOku(KAYIT, []).some(function (k) { return k.url === url; }); }
  function kayitDegis(o) { var l = depoOku(KAYIT, []), i = -1; l.forEach(function (k, n) { if (k.url === o.url) { i = n; } }); if (i === -1) { l.unshift(o); } else { l.splice(i, 1); } depoYaz(KAYIT, l.slice(0, 100)); return i === -1; }
  function haberKayitBagla() {
    var h1 = document.querySelector("h1"); if (!h1 || !document.querySelector(".hn__metin")) { return; }
    var url = window.location.pathname.split("/").pop() + window.location.search, foto = document.querySelector(".hn__foto img, .hn img");
    var o = { url: url, baslik: h1.textContent, tur: ({ haber: "Haber", roportaj: "Röportaj", dosya: "Dosya", bulten: "Basın bülteni" })[M.SAYFA] || "İçerik", gorsel: foto ? foto.getAttribute("src") : "", tarih: new Date().toISOString().slice(0, 10) };
    document.querySelectorAll(".hn-arac[aria-label='Haberi kaydet']").forEach(function (d) {
      d.setAttribute("aria-pressed", kayitliMi(url) ? "true" : "false");
      d.addEventListener("click", function () { var v = kayitDegis(o); document.querySelectorAll(".hn-arac[aria-label='Haberi kaydet']").forEach(function (x) { x.setAttribute("aria-pressed", v ? "true" : "false"); }); });
    });
  }

  /* ───────── Envanter: ülke siluetleri, ülke profilleri, karşılaştırma, ürün detayı ───────── */
  /* Ülkeler: haritada sınırı olan bütün ülkeler, kıtalarıyla; özel profil kaydı varsa onunla birleşir */
  var TR_AD = (function () { try { return new Intl.DisplayNames(["tr"], { type: "region" }); } catch (e) { return null; } })();
  var AD_DUZELT = { PS: "Filistin", XK: "Kosova", TW: "Tayvan", CZ: "Çekya", MK: "Kuzey Makedonya", SZ: "Esvatini", CI: "Fildişi Sahili" };
  var UK = (function () {
    var ozel = {}; (S.ulkeProfil || []).forEach(function (u) { ozel[u.iso] = u; });
    var dn = (window.MM_DUNYA && window.MM_DUNYA.ulkeler) || {};
    var l = (S.dunyaUlkeler || []).filter(function (r) { return r[0] !== "TUR"; }).map(function (r) {
      var o = ozel[r[0]] || {}, ad = o.ad || AD_DUZELT[r[1]] || (TR_AD && TR_AD.of(r[1])) || (dn[r[0]] && dn[r[0]][0]) || r[0];
      return { iso: r[0], iso2: r[1], id: r[0], ad: ad, bolge: r[2], baskent: r[3], ozel: !!ozel[r[0]] };
    });
    (S.ulkeProfil || []).forEach(function (u) { if (!l.some(function (x) { return x.iso === u.iso; })) { u.id = u.iso; l.push(u); } });
    return l.sort(function (a, c) { return a.ad.localeCompare(c.ad, "tr"); });
  })();
  function silueyt(iso, cls) {
    var DN = window.MM_DUNYA; if (!DN || !DN.ulkeler[iso]) { return el("span", { class: "slt slt--yok " + (cls || "") }, [ik("dunya")]); }
    /* En büyük parça ve ona yakın adalar: Alaska ya da tarih çizgisinin öbür yanı gibi uzak parçalar siluete girmez */
    var parcalar = DN.ulkeler[iso][1].split("M").filter(Boolean).map(function (pp) { var n = pp.match(/-?\d+(\.\d+)?/g).map(Number), xs = [], ys = []; for (var i = 0; i + 1 < n.length; i += 2) { xs.push(n[i]); ys.push(n[i + 1]); } var b = [Math.min.apply(null, xs), Math.max.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, ys)]; return { d: "M" + pp, b: b, a: (b[1] - b[0]) * (b[3] - b[2]) }; });
    var ana = parcalar.reduce(function (a, c) { return c.a > a.a ? c : a; }), pay = Math.max(ana.b[1] - ana.b[0], ana.b[3] - ana.b[2]) * 0.4;
    var secili = parcalar.filter(function (c) { return c.b[0] >= ana.b[0] - pay && c.b[1] <= ana.b[1] + pay && c.b[2] >= ana.b[2] - pay && c.b[3] <= ana.b[3] + pay; });
    var d = secili.map(function (c) { return c.d; }).join("");
    var x0 = Math.min.apply(null, secili.map(function (c) { return c.b[0]; })), x1 = Math.max.apply(null, secili.map(function (c) { return c.b[1]; })), y0 = Math.min.apply(null, secili.map(function (c) { return c.b[2]; })), y1 = Math.max.apply(null, secili.map(function (c) { return c.b[3]; })), p = Math.max(x1 - x0, y1 - y0) * 0.08;
    var s = I.svgEl("svg", { viewBox: (x0 - p).toFixed(1) + " " + (y0 - p).toFixed(1) + " " + (x1 - x0 + 2 * p).toFixed(1) + " " + (y1 - y0 + 2 * p).toFixed(1), class: "slt__svg", "aria-hidden": "true", focusable: "false" });
    s.appendChild(I.svgEl("path", { d: d }));
    return el("span", { class: "slt " + (cls || "") }, [s]);
  }
  function haritaKaydi(iso) { return (S.harita.ulkeler || []).filter(function (u) { return u.iso === iso; })[0]; }
  /* Ülkeler: üstte ülke seçici şerit (silüetli), altta seçili ülkenin büyük kartı ve alan alan envanter rafları */
  var RAF_IKON = { "Hava": "ucak", "Kara": "kara", "Deniz": "deniz", "Uzay": "uzay", "İnsansız": "insansiz", "Hava Savunma": "hedef", "Füze ve Mühimmat": "hedef", "Radar ve Sensör": "yayin", "Elektronik Harp": "yayin", "Silah Sistemleri": "asker", "Motor ve Güç": "disli", "Simülasyon ve Eğitim": "akademi" };
  /* Ülke görseli: harita ülkeye yaklaşır, ülke yeşil; Türkiye yakındaysa aradaki bağlantı çizgisi de çizilir. Panelden fotoğraf gelirse onu gösterir */
  function kutu(iso) { var dn = window.MM_DUNYA, d = dn && dn.ulkeler[iso]; if (!d) { return null; } var n = d[1].match(/-?\d+(\.\d+)?/g).map(Number), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (var i = 0; i + 1 < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); } return [x0, y0, x1, y1]; }
  function ulkeGorseli(u) {
    if (u.gorsel) { return el("img", { class: "ul2-gorsel__foto", src: u.gorsel, alt: u.ad }); }
    var DN = window.MM_DUNYA, b = u.iso && kutu(u.iso); if (!DN || !b) { return el("span", { class: "slt slt--yok" }, [ik("dunya")]); }
    var tr = kutu("TUR"), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, tx = (tr[0] + tr[2]) / 2, ty = (tr[1] + tr[3]) / 2;
    var yakin = Math.abs(cx - tx) < 110 && Math.abs(cy - ty) < 70, k = yakin ? [Math.min(b[0], tr[0]), Math.min(b[1], tr[1]), Math.max(b[2], tr[2]), Math.max(b[3], tr[3])] : b;
    var w = Math.max(k[2] - k[0], 30) * 1.6, hgt = w * 0.62, vx = (k[0] + k[2]) / 2 - w / 2, vy = (k[1] + k[3]) / 2 - hgt / 2;
    var s = I.svgEl("svg", { viewBox: [vx, vy, w, hgt].map(function (v) { return v.toFixed(1); }).join(" "), class: "ul2-harita", role: "img", "aria-label": u.ad + " haritada" + (yakin ? ", Türkiye ile birlikte" : "") });
    s.appendChild(I.svgEl("rect", { x: vx, y: vy, width: w, height: hgt, class: "ul2-harita__deniz" }));
    Object.keys(DN.ulkeler).forEach(function (iso) { s.appendChild(I.svgEl("path", { d: DN.ulkeler[iso][1], class: iso === u.iso ? "ul2-harita__secili" : iso === "TUR" ? "ul2-harita__tr" : "ul2-harita__ulke", "vector-effect": "non-scaling-stroke" })); });
    if (yakin) { var mx = (cx + tx) / 2, my = Math.min(cy, ty) - Math.abs(cx - tx) * 0.35 - 4; s.appendChild(I.svgEl("path", { d: "M" + tx.toFixed(1) + " " + ty.toFixed(1) + " Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + cx.toFixed(1) + " " + cy.toFixed(1), class: "ul2-harita__yay", "vector-effect": "non-scaling-stroke" })); }
    var nok = I.svgEl("circle", { cx: cx.toFixed(1), cy: cy.toFixed(1), r: (w / 90).toFixed(2), class: "ul2-harita__nokta" }); s.appendChild(nok);
    return s;
  }
  function ulkelerSayfa(h) {
    var ornekler = []; URUNLER.forEach(function (u) { if (u.mense !== "Türkiye" && !UK.some(function (k) { return k.ad === u.mense; }) && ornekler.indexOf(u.mense) === -1) { ornekler.push(u.mense); } });
    var TUM = UK.concat(ornekler.map(function (a) { return { iso: "", id: "", ad: a, bolge: "Örnek kayıt", baskent: "—" }; }));
    var istenen = P.get("ulke"), secili = TUM.filter(function (u) { return u.iso === istenen || u.ad === istenen; })[0] || TUM.slice().sort(function (a, c) { return urunleri(c).length - urunleri(a).length; })[0];
    var bolge = "Tümü", q = "", serit = el("div", { class: "ul2-serit", role: "listbox", "aria-label": "Ülkeler" }), panel = el("div", { class: "ul2-panel", "aria-live": "polite" });
    var bolgeler = ["Tümü", "Avrupa", "Asya", "Orta Doğu", "Afrika", "Kuzey ve Orta Amerika", "Güney Amerika", "Okyanusya"]; TUM.forEach(function (u) { if (bolgeler.indexOf(u.bolge) === -1) { bolgeler.push(u.bolge); } });
    var ara = el("input", { type: "search", class: "ev2-ara__kutu", placeholder: "Ülke ara", maxlength: "40", "aria-label": "Ülke ara" });
    ara.addEventListener("input", function () { q = norm(ara.value.trim()); seritCiz(); });
    var cip = bolgeler.map(function (b) { var d = el("button", { type: "button", class: "lk__cip", "aria-pressed": b === bolge ? "true" : "false", text: b }); d.addEventListener("click", function () { bolge = b; cip.forEach(function (x) { x.setAttribute("aria-pressed", x === d ? "true" : "false"); }); seritCiz(); }); return d; });
    function urunleri(u) { return URUNLER.filter(function (x) { return x.mense === u.ad; }); }
    function seritCiz() {
      var l = TUM.filter(function (u) { return (bolge === "Tümü" || u.bolge === bolge) && (!q || norm(u.ad + " " + u.bolge).indexOf(q) !== -1); });
      serit.replaceChildren.apply(serit, l.length ? l.map(function (u) { var b = el("button", { type: "button", class: "ul2-sec", role: "option", "aria-selected": u === secili ? "true" : "false" }, [u.iso ? silueyt(u.iso, "ul2-sec__slt") : el("span", { class: "slt slt--yok ul2-sec__slt" }, [ik("dunya")]), el("span", { class: "ul2-sec__ad", text: u.ad }), el("span", { class: "ul2-sec__adet rakam", text: urunleri(u).length ? urunleri(u).length + " ürün" : "kaynak bekleniyor" })]); b.addEventListener("click", function () { secili = u; adresGuncelle("ulke", u.iso || u.ad); serit.querySelectorAll(".ul2-sec").forEach(function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); }); gecis(panelCiz); }); return b; }) : [bos("Bu aramayla ülke bulunamadı.")]);
    }
    function panelCiz() {
      var u = secili, ur = urunleri(u), k = u.iso ? haritaKaydi(u.iso) : null, gruplar = {};
      ur.forEach(function (x) { (gruplar[x.sinif] = gruplar[x.sinif] || []).push(x); });
      var alanlar = Object.keys(gruplar).sort(function (a, c) { return gruplar[c].length - gruplar[a].length; });
      var raflar = alanlar.map(function (a, n) { var serit2 = el("div", { class: "ul2-raf__serit" }, gruplar[a].map(urunMini)); return el("section", { class: "ul2-raf", style: "--i:" + n }, [el("div", { class: "ul2-raf__bas" }, [el("h3", { class: "ul2-raf__ad" }, [ik(RAF_IKON[a] || "envanter"), el("span", { text: a })]), el("span", { class: "ul2-raf__adet rakam", text: gruplar[a].length + " ürün" }), ikd("sol", "Geri kaydır", function () { serit2.scrollBy({ left: -serit2.clientWidth * 0.8, behavior: "smooth" }); }, "ul2-raf__ok"), ikd("sag", "İleri kaydır", function () { serit2.scrollBy({ left: serit2.clientWidth * 0.8, behavior: "smooth" }); }, "ul2-raf__ok")]), serit2]); });
      panel.replaceChildren(
        el("article", { class: "ul2-kart" }, [
          el("div", { class: "ul2-kart__slt" }, [u.iso ? silueyt(u.iso) : el("span", { class: "slt slt--yok" }, [ik("dunya")])]),
          el("div", { class: "ul2-kart__gorsel" }, [ulkeGorseli(u)]),
          el("div", { class: "ul2-kart__govde" }, [
            el("p", { class: "ul2-kart__ust" }, [bayrak(u.ad), el("span", { text: u.bolge })]),
            el("h2", { class: "ul2-kart__ad", text: u.ad }),
            el("dl", { class: "ul2-kart__bilgi" }, [["dunya", "Kıta", u.bolge], ["konum", "Başkent", u.baskent], ["envanter", "Envanterde", ur.length ? ur.length + " ürün" : "Kaynak bekleniyor"], ["bayrak", "Türkiye ile kayıt", k ? k.iliski : "Kayıt yok"]].map(function (r) { return el("div", {}, [ik(r[0]), el("dt", { text: r[1] }), el("dd", { text: r[2] })]); })),
            el("div", { class: "ul2-kart__eylem" }, [u.iso ? el("a", { class: "hap hap--ikon hap--kucuk", href: "ulke.html?id=" + encodeURIComponent(u.iso) }, [el("span", { text: "Ülke profili" }), ik("sag")]) : null, k ? el("a", { class: "hap hap--ikon hap--kucuk", href: "harita.html" }, [bayrak("Türkiye"), el("span", { text: "Türkiye ile kayıt haritada" })]) : null])
          ])
        ]),
        raflar.length ? el("div", { class: "ul2-raflar" }, raflar) : el("div", { class: "ul2-bos" }, [ik("envanter"), el("div", {}, [el("p", { class: "ul2-bos__bas", text: "Bu ülkenin ürün kartları henüz eklenmedi" }), el("p", { text: "Ürünler resmî kaynakla doğrulandıkça alan alan raflara eklenir." })]), el("a", { class: "hap hap--ikon hap--kucuk", href: "metin.html?s=duzeltme-bildir" }, [el("span", { text: "Kaynak öner" }), ik("sag")])]));
    }
    ekle(h,
      el("a", { class: "ul-tr", href: "envanter.html" }, [bayrak("Türkiye", "bayrak--buyuk"), el("span", { class: "ul-tr__metin" }, [el("strong", { text: "Türkiye envanteri" }), el("span", { text: URUNLER.filter(function (u) { return u.mense === "Türkiye"; }).length + " yerli ürün; künye, tarihçe ve envanterdeki yeriyle." })]), ik("sag")]),
      el("div", { class: "ul-arac" }, [el("label", { class: "ev2-ara ev2-ara--acik" }, [ik("ara"), ara]), el("div", { class: "lk__ray", role: "group", "aria-label": "Bölge" }, cip)]),
      serit, panel);
    seritCiz(); panelCiz();
    window.requestAnimationFrame(function () { var s = serit.querySelector("[aria-selected='true']"); if (s) { serit.scrollLeft = s.offsetLeft - serit.offsetLeft - 8; } });
  }
  SAYFALAR.ulke = function () {
    var u = kimlikle(UK); if (u === false) { return; } if (!u) { u = UK[0]; }
    var k = haritaKaydi(u.iso), urunler = URUNLER.filter(function (x) { return x.mense === u.ad; }), bekle = "Resmî kaynak bekleniyor";
    ustAlan({ yol: [["Envanter", "envanter.html"], ["Ülkeler", "envanter.html?bolum=ulkeler"], [u.ad]], etiket: u.bolge, baslik: u.ad, anahtar: "envanter" });
    var kap = bolum("bolum--sayfa ud2-sayfa");
    /* Mini dünya haritası: ülke ve Türkiye vurgulu */
    var DN = window.MM_DUNYA, mini = null;
    if (DN) {
      mini = I.svgEl("svg", { viewBox: "0 0 " + DN.gen + " " + DN.yuk, class: "ul-mini", role: "img", "aria-label": u.ad + " ve Türkiye'nin dünya haritasındaki yeri" });
      Object.keys(DN.ulkeler).forEach(function (iso) { mini.appendChild(I.svgEl("path", { d: DN.ulkeler[iso][1], class: iso === u.iso ? "ul-mini__secili" : iso === "TUR" ? "ul-mini__tr" : "" })); });
    }
    var bilgi = [["konum", "Bölge", u.bolge], ["ev", "Başkent", u.baskent], ["firmalar", "Envanterdeki ürün", String(urunler.length)], ["dunya", "Türkiye ile ilişki", k ? k.iliski + ", " + k.alanlar.join(", ").toLocaleLowerCase("tr") : "Kayıt yok"]];
    ekle(kap,
      el("div", { class: "ul-kimlik" }, [silueyt(u.iso, "slt--buyuk"), el("div", { class: "ul-kimlik__govde" }, [el("p", { class: "ul-kart__bolge", text: u.bolge }), el("p", { class: "ul-kimlik__ad", text: u.ad }), el("dl", { class: "ul-kimlik__bilgi" }, bilgi.map(function (b) { return el("div", {}, [ik(b[0]), el("dt", { text: b[1] }), el("dd", { text: b[2] })]); }))]), mini ? el("div", { class: "ul-kimlik__harita" }, [mini]) : null]),
      sekmeler([
        ["Genel bakış", "bilgi", function () { return el("div", { class: "ud2-genel" }, [el("p", { class: "ud-metin", text: u.ad + " profilinde ülkenin savunma bütçesi, kuvvet yapısı, savunma sanayisinin öne çıkan firmaları ve platformları yer alır. Bu bilgiler resmî kaynaklardan doğrulanarak eklenir." }), el("ul", { class: "ud2-ozet" }, [["grafik", "Savunma bütçesi"], ["asker", "Kuvvet yapısı"], ["firmalar", "Öne çıkan firmalar"], ["envanter", "Envanterdeki platformlar"]].map(function (r) { return el("li", { class: "ud2-ozet__kart" }, [ik(r[0]), el("span", { class: "ud2-ozet__ad", text: r[1] }), el("span", { class: "ud-bekle", text: bekle })]); }))]); }],
        ["Öne çıkan platformlar", "envanter", function () { return urunler.length ? el("div", { class: "ud-benzer" }, urunler.map(urunMini)) : el("div", { class: "ul-bos" }, [["ucak", "Hava"], ["kara", "Kara"], ["deniz", "Deniz"]].map(function (r) { return el("div", { class: "ul-bos__kart" }, [ik(r[0]), el("strong", { text: r[1] + " platformları" }), el("span", { class: "ud-bekle", text: bekle })]); })); }],
        ["Türkiye ile ilişki", "dunya", function () { return k ? el("div", { class: "ul-iliski" }, [el("div", { class: "ul-iliski__cift" }, [bayrak("Türkiye", "bayrak--buyuk"), el("span", { class: "ul-iliski__cizgi", "aria-hidden": "true" }), silueyt(u.iso)]), el("p", { class: "ul-iliski__ad", text: k.iliski }), el("ul", { class: "fd2-kimlik__kat" }, k.alanlar.map(function (a) { return el("li", { text: a }); })), el("p", { class: "kaynak", text: "Kayıt kamuya açık açıklamalara dayanır; sözleşme ve teslimat ayrıntıları kaynağıyla eklenir." }), okBag("Haritada gör", "harita.html", "hap hap--ikon")]) : el("p", { class: "ud-bos" }, [ik("dunya"), el("span", { text: "Bu ülkeyle Türkiye arasında henüz kayıtlı bir savunma ilişkisi yok." })]); }]
      ], "sekme"));
    zebra(u.ad + " ile ilgili haberler", "gundem", [el("div", { class: "ud-haberler" }, HABERLER.filter(function (x) { return x.kategori === "Dünyadan"; }).concat(HABERLER).slice(0, 3).map(listeKart))], okBag("Tüm haberler", "gundem.html", "hap hap--kucuk hap--ikon"));
    zebra("Diğer ülkeler", "dunya", [el("div", { class: "ul-izgara ul-izgara--kucuk" }, UK.filter(function (x) { return x.iso !== u.iso; }).slice(0, 6).map(function (x) { return el("a", { class: "ul-kart", href: "ulke.html?id=" + x.iso }, [silueyt(x.iso), el("span", { class: "ul-kart__bolge", text: x.bolge }), el("span", { class: "ul-kart__ad", text: x.ad })]); }))]);
  };

  /* Karşılaştırma: ikonlu özellik satırları, ürün ekle / kaldır, en çok dört ürün; seçim adreste tutulur */
  var OZ_IKON = { "Üretici": "firmalar", "Menşe": "dunya", "Alan": "envanter", "Durum": "bilgi", "Tür": "hedef", "Muharebe ağırlığı": "kara", "Azami hız": "artis", "Uzunluk": "buyut", "Boy": "buyut", "Deplasman": "deniz", "Kanat açıklığı": "ucak", "Havada kalış": "saat", "Menzil": "hedef", "Etkili menzil": "hedef", "Ağırlık": "kara", "Önleme irtifası": "ucak", "Tespit menzili": "yayin", "Takip kapasitesi": "goz", "Frekans bandı": "yayin", "Çıkış gücü": "disli", "Kütle": "uzay" };
  function urunMini(x) { return el("a", { class: "ud-benzer__kart", href: "urun.html?id=" + encodeURIComponent(x.id) }, [el("img", { src: x.gorsel, alt: "", loading: "lazy" }), el("span", { class: "ud-benzer__ad", text: x.ad }), el("span", { class: "ud-benzer__alt" }, [bayrak(x.mense), el("span", { text: x.tur })])]); }
  function karsilastirSayfa(h) {
    var ids = (P.get("u") || "").split("-").filter(Boolean); if (!ids.length) { ids = I.KIYAS.oku(); }
    var sec = ids.map(function (id) { return URUNLER.filter(function (u) { return u.id === id; })[0]; }).filter(Boolean).slice(0, 4);
    if (sec.length < 2) { sec = URUNLER.filter(function (u) { return u.ozellikler.length && u.mense === "Türkiye"; }).slice(0, 2); }
    var alan = el("div", { class: "kq" }), secici = el("dialog", { class: "kq-sec", "aria-label": "Karşılaştırmaya ürün ekle" });
    function kaydet() { var a = sec.map(function (u) { return u.id; }); I.KIYAS.yaz(a); adresGuncelle("u", a.join("-")); }
    function ciz() {
      var ozler = []; sec.forEach(function (u) { u.ozellikler.forEach(function (o) { if (ozler.indexOf(o[0]) === -1) { ozler.push(o[0]); } }); });
      function deger(u, a) { var o = u.ozellikler.filter(function (x) { return x[0] === a; })[0]; return o ? o[1] + " " + o[2] : "—"; }
      var satirlar = [["Üretici", function (u) { return u.uretici; }], ["Menşe", function (u) { return u.mense; }], ["Alan", function (u) { return u.sinif; }], ["Tür", function (u) { return u.tur; }], ["Durum", function (u) { return u.durum || "Kaynak bekleniyor"; }]].concat(ozler.map(function (a) { return [a, function (u) { return deger(u, a); }]; }));
      var bas = sec.map(function (u, n) {
        var kaldir = ikd("kapat", u.ad + " ürününü çıkar", function () { if (sec.length <= 2) { return; } sec.splice(n, 1); kaydet(); gecis(ciz); }, "kq-kaldir");
        if (sec.length <= 2) { kaldir.disabled = true; kaldir.setAttribute("data-ad", "En az iki ürün kalmalı"); }
        return el("th", { scope: "col", class: "kq-urun" }, [el("div", { class: "kq-urun__ic" }, [kaldir, el("img", { src: u.gorsel, alt: "" }), el("span", { class: "kq-urun__mense" }, [bayrak(u.mense), el("span", { text: u.mense })]), bag(u.ad, "urun.html?id=" + encodeURIComponent(u.id), "kq-urun__ad")])]);
      });
      if (sec.length < 4) { /* Hayalet ürün kartı: görsel alanı ürünlerle aynı oranda, silik silüet ve ortada +; altında ürün adı yerine çağrı */
        var ekleD = el("button", { type: "button", class: "kq-ekle", "aria-label": "Karşılaştırmaya ürün ekle, " + (4 - sec.length) + " yer boş" }, [el("span", { class: "kq-ekle__gorsel" }, [el("img", { class: "kq-ekle__siluet", src: "assets/siluet/" + ["altay", "kizilelma", "anadolu"][sec.length % 3] + ".svg", alt: "" }), el("span", { class: "kq-ekle__arti" }, [ik("arti")])]), el("span", { class: "kq-ekle__mense" }, [el("span", { class: "kq-ekle__cizgi" }), el("span", { class: "kq-ekle__alt", text: (4 - sec.length) + " yer boş" })]), el("span", { class: "kq-ekle__ad", text: "Ürün ekle" })]); ekleD.addEventListener("click", seciciAc); bas.push(el("th", { scope: "col", class: "kq-urun kq-urun--bos" }, [el("div", { class: "kq-urun__ic" }, [ekleD])])); }
      var t = el("table", { class: "kq-tablo", style: "--kq-n:" + bas.length }, [el("thead", {}, [el("tr", {}, [el("th", { scope: "col", class: "kq-oz" }, [el("span", { class: "kq-sayi", text: sec.length + " / 4 ürün" })])].concat(bas))]),
        el("tbody", {}, satirlar.map(function (s) { var d = sec.map(s[1]), ayni = d.every(function (x) { return x === d[0]; }); return el("tr", { class: "kq-satir" + (ayni || sec.length < 2 ? "" : " kq--fark") }, [el("th", { scope: "row", class: "kq-oz" }, [el("span", { class: "kq-oz__ikon" }, [ik(OZ_IKON[s[0]] || "veri")]), el("span", { text: s[0] })])].concat(d.map(function (x) { var u = s[0] === "Menşe" && UK.filter(function (k) { return k.ad === x; })[0]; return el("td", {}, s[0] === "Menşe" ? [el(u ? "a" : "span", u ? { class: "kq-mense", href: "ulke.html?id=" + encodeURIComponent(u.iso) } : x === "Türkiye" ? { class: "kq-mense", href: "envanter.html" } : { class: "kq-mense" }, [bayrak(x), el("span", { text: x })])] : [el("span", { text: x })]); })).concat(sec.length < 4 ? [el("td", { class: "kq-bos" })] : [])); }))]);
      var temizle = el("button", { type: "button", class: "hap hap--ikon" }, [ik("kapat"), el("span", { text: "Seçimi temizle" })]); temizle.addEventListener("click", function () { sec = URUNLER.filter(function (u) { return u.ozellikler.length && u.mense === "Türkiye"; }).slice(0, 2); kaydet(); gecis(ciz); });
      var pay = el("button", { type: "button", class: "hap hap--ikon" }, [ik("paylas"), el("span", { text: "Karşılaştırmayı paylaş" })]); pay.addEventListener("click", function () { paylasEt("Karşılaştırma: " + sec.map(function (u) { return u.ad; }).join(", "), pay); });
      alan.replaceChildren(el("div", { class: "kq-kay", tabindex: "0", role: "region", "aria-label": "Karşılaştırma tablosu" }, [t]), el("div", { class: "kq-alt" }, [el("p", { class: "kaynak" }, [el("span", { class: "kq-lejant" }), el("span", { text: "Farklı değerler yeşil çizgi ve noktayla işaretlenir. Her değerin kaynağı ürün sayfasında yazılıdır." })]), el("div", { class: "kq-alt__d" }, [pay, temizle])]));
    }
    function seciciAc() {
      var q = "", alanSec = "Tümü", liste = el("ul", { class: "kq-sec__liste" });
      var ara = el("input", { type: "search", class: "ev2-ara__kutu", placeholder: "Ürün, üretici ya da tür ara", "aria-label": "Ürün ara" });
      var alanlar = ["Tümü"]; URUNLER.forEach(function (u) { if (alanlar.indexOf(u.sinif) === -1) { alanlar.push(u.sinif); } });
      var cip = alanlar.map(function (a) { var d = el("button", { type: "button", class: "lk__cip", "aria-pressed": a === alanSec ? "true" : "false", text: a }); d.addEventListener("click", function () { alanSec = a; cip.forEach(function (x) { x.setAttribute("aria-pressed", x === d ? "true" : "false"); }); yaz(); }); return d; });
      function yaz() {
        var l = URUNLER.filter(function (u) { return sec.indexOf(u) === -1 && (alanSec === "Tümü" || u.sinif === alanSec) && (!q || norm(u.ad + " " + u.uretici + " " + u.tur).indexOf(q) !== -1); }).slice(0, 40);
        liste.replaceChildren.apply(liste, l.length ? l.map(function (u) { var b = el("button", { type: "button", class: "kq-sec__oge" }, [el("img", { src: u.gorsel, alt: "", loading: "lazy" }), el("span", { class: "kq-sec__ad" }, [el("strong", { text: u.ad }), el("span", { text: u.tur + ", " + u.mense })]), ik("envanter")]); b.addEventListener("click", function () { sec.push(u); kaydet(); secici.close(); gecis(ciz); }); return el("li", {}, [b]); }) : [el("li", {}, [bos("Bu aramayla ürün bulunamadı.")])]);
      }
      ara.addEventListener("input", function () { q = norm(ara.value.trim()); yaz(); });
      var kapat = ikd("kapat", "Kapat", function () { secici.close(); }, "kq-sec__kapat");
      secici.replaceChildren(kapat, el("h2", { class: "kq-sec__bas", text: "Karşılaştırmaya ürün ekle" }), el("label", { class: "ev2-ara ev2-ara--acik" }, [ik("ara"), ara]), el("div", { class: "lk__ray", role: "group", "aria-label": "Alan" }, cip), liste);
      yaz(); secici.showModal(); ara.focus();
    }
    secici.addEventListener("click", function (e) { if (e.target === secici) { secici.close(); } });
    ekle(h, el("p", { class: "ev2-not", text: "En çok dört ürünü yan yana kıyasla. Ürün eklemek için boş sütuna, çıkarmak için ürünün köşesindeki çarpıya dokun." }), alan, secici);
    ciz();
  }
  window.MM_EK = { ulkelerSayfa: ulkelerSayfa, karsilastirSayfa: karsilastirSayfa };

  /* Ürün detayı: slider, görsel üstünde ikon düğmeleri, sekmeli bilgiler, zebra bantları */
  var TARIH_IKON = { "Proje başlangıcı": "bayrak", "Tasarım ve geliştirme": "disli", "İlk prototip": "hangar", "Test ve kalifikasyon": "hedef", "Seri üretim sözleşmesi": "dosya", "Envantere giriş": "asker" };
  SAYFALAR.urun = function () {
    var u = kimlikle(URUNLER); if (u === false) { return; } if (!u) { u = URUNLER.filter(function (x) { return x.durum === "Envanterde" && x.mense === "Türkiye"; })[0]; }
    var a = I.urunAyrinti(u), bekle = "Resmî kaynak bekleniyor", adim = Object.keys(TARIH_IKON);
    var son = depoOku("mm-son-urunler", []).filter(function (x) { return x !== u.id; }); son.unshift(u.id); depoYaz("mm-son-urunler", son.slice(0, 8));
    ustAlan({ yol: [["Envanter", "envanter.html"], [u.sinif, "envanter.html?alan=" + encodeURIComponent(u.sinif)], [u.ad]], etiket: u.tur, baslik: u.ad, anahtar: "envanter" });
    document.title = u.ad + " | Envanter | Milli Müdafaa";
    var kap = bolum("bolum--sayfa ud2-sayfa");
    var kiyas = I.KIYAS.oku();
    var kiyasD = ikd("grafik", "Karşılaştırmaya ekle", function (d) { var i = kiyas.indexOf(u.id); if (i === -1) { kiyas = kiyas.concat([u.id]).slice(-4); } else { kiyas.splice(i, 1); } I.KIYAS.yaz(kiyas); var v = kiyas.indexOf(u.id) !== -1; d.setAttribute("aria-pressed", v ? "true" : "false"); d.setAttribute("data-ad", v ? "Karşılaştırmada; listeye git: Karşılaştır" : "Karşılaştırmaya ekle"); kiyasGit.hidden = kiyas.length < 2; kiyasGit.href = "envanter.html?bolum=karsilastir&u=" + kiyas.join("-"); });
    kiyasD.setAttribute("aria-pressed", kiyas.indexOf(u.id) !== -1 ? "true" : "false");
    var kiyasGit = ikd("sag", "Karşılaştırmayı aç", "envanter.html?bolum=karsilastir&u=" + kiyas.join("-"), "ikd--dolu"); kiyasGit.hidden = kiyas.length < 2;
    var hangarda = D.hangar.some(function (s) { return s.urunler.some(function (x) { return x.ad === u.ad; }); });
    var dinleD = ikd("kulaklik", "Sesli dinle", null); sesDugmesiBagla(dinleD, ".sk__panel");
    var araclar = el("div", { class: "ikd-sutun", role: "group", "aria-label": "Ürün araçları" }, [kiyasD, kiyasGit, ikd("paylas", "Paylaş", function (d) { paylasEt(u.ad, d); }), dinleD, hangarda ? ikd("hangar", "Hangar'da incele", "hangar.html") : null, ikd("bayrak", "Düzeltme bildir", "metin.html?s=duzeltme-bildir")]);
    var gorseller = [u.gorsel].concat([3, 7, 11].map(function (n) { return demo(n + (I.sayiKod(u.id) % 5)); }));
    var vitrin = slider(gorseller, u.ad, [el("span", { class: "ud-vitrin__mense" }, [bayrak(u.mense), el("span", { text: u.mense })]), u.durum ? el("span", { class: "ev2-durum ev2-durum--" + norm(u.durum) + " ud-vitrin__durum", text: u.durum }) : null]);
    document.body.appendChild(araclar); window.requestAnimationFrame(function () { aracSutunu(araclar, kap); });
    
    var kimlik = [["dunya", "Menşei", el("span", { class: "ud-kimlik__deger" }, [bayrak(u.mense, "bayrak--orta"), el("span", { text: u.mense })])], ["firmalar", "Üretici", el("a", { class: "ud-kimlik__deger", href: I.ureticiUrl(u.uretici) }, [ureticiLogo(u.uretici), el("span", { text: u.uretici })])], ["hedef", "Tür", el("span", { class: "ud-kimlik__deger", text: u.tur })], ["takvim", "Geliştirme", el("span", { class: "ud-kimlik__deger" }, [a.baslangic ? el("span", { text: a.baslangic + " – bugün" }) : el("span", { class: "ud-bekle", text: bekle })])]];
    function deger(v) { return v === null || v === undefined || v === "" ? el("span", { class: "ud-bekle", text: bekle }) : el("span", { text: String(v) }); }
    var tarihce = function () {
      if (!a.tarihce.length) { return el("div", { class: "tz tz--bos" }, adim.map(function (x) { return el("div", { class: "tz__adim tz__adim--bos" }, [el("span", { class: "tz__ikon" }, [ik(TARIH_IKON[x])]), el("span", { class: "tz__ad", text: x }), el("span", { class: "ud-bekle", text: bekle })]); })); }
      var oran = a.tarihce.length / adim.length;
      var cizgi = el("div", { class: "tz__eksen" }, [el("span", { class: "tz__dolu" })]); cizgi.firstChild.style.setProperty("--oran", oran.toFixed(3));
      return el("div", { class: "tz" }, [el("div", { class: "tz__ust" }, [el("p", { class: "tz__durum" }, [el("strong", { text: u.durum }), el("span", { text: " aşamasında; " + a.tarihce.length + " / " + adim.length + " kilometre taşı" })]), cizgi]),
        el("ol", { class: "tz__liste" }, adim.map(function (x, n) { var t = a.tarihce[n]; return el("li", { class: "tz__adim" + (t ? " tz__adim--tamam" : "") + (n === a.tarihce.length - 1 ? " tz__adim--simdi" : "") }, [el("span", { class: "tz__yil rakam", text: t ? String(t.yil) : "Sırada" }), el("span", { class: "tz__ikon" }, [ik(TARIH_IKON[x])]), el("h3", { class: "tz__ad", text: x }), el("p", { class: "tz__metin", text: t ? t.metin : "Bu aşama henüz tamamlanmadı." }), t && t.ortak.length ? el("p", { class: "tz__ortak" }, t.ortak.map(function (o) { return el("span", { class: "ud-ortak" }, [ureticiLogo(o, "ulogo--kucuk"), el("span", { text: o })]); })) : null]); }))]);
    };
    var tarihceTemel = tarihce;
    tarihce = function () {
      var kok = tarihceTemel(), hf = (typeof HF !== "undefined" && HF.OLAY) ? HF.OLAY.filter(function (o) { return (o.cip || []).some(function (c) { return c[0] === "urun" && c[2] === "urun.html?id=" + u.id; }); }) : [];
      if (!hf.length) { return kok; }
      return el("div", { class: "tz-kap" }, [kok, el("div", { class: "tz-hafiza" }, [el("p", { class: "tz-hafiza__bas" }, [ik("saat"), el("span", { text: "Müdafaa Hafızası’nda" })]), el("ul", { class: "tz-hafiza__liste" }, hf.map(function (o) { return el("li", {}, [el("a", { href: "detay.html?tur=olay&id=" + o.id }, [el("span", { class: "rakam", text: o.yil }), el("span", { text: o.baslik })])]); })), bag("Zaman çizelgesinde gör", "hafiza.html?bolum=zaman-cizelgesi", "hap hap--kucuk hap--ikon")])]);
    };
    var envanterde = function () {
      var C = 2 * Math.PI * 52, toplam = a.dagilim.reduce(function (t, d) { return t + d[1]; }, 0), ofs = 0;
      var halka = I.svgEl("svg", { viewBox: "0 0 120 120", class: "env__halka", "aria-hidden": "true" });
      halka.appendChild(I.svgEl("circle", { cx: "60", cy: "60", r: "52", class: "env__halka-zemin" }));
      a.dagilim.forEach(function (d, i) { var l = toplam ? d[1] / toplam * C : 0; halka.appendChild(I.svgEl("circle", { cx: "60", cy: "60", r: "52", class: "env__dilim env__dilim--" + (i + 1), "stroke-dasharray": l.toFixed(1) + " " + C.toFixed(1), "stroke-dashoffset": (-ofs).toFixed(1) })); ofs += l; });
      var sayi = a.adet === null ? el("span", { class: "env__bekle" }, [ik("saat"), el("span", { text: bekle })]) : a.adet ? el("span", { class: "env__sayi rakam", text: String(a.adet) }) : el("span", { class: "env__bekle" }, [ik("disli"), el("span", { text: "Henüz envantere girmedi" })]);
      return el("div", { class: "env" }, [
        el("div", { class: "env__sol" }, [el("div", { class: "env__gosterge" }, [halka, el("div", { class: "env__orta" }, [sayi, el("span", { class: "env__ad", text: a.adet ? "adet envanterde" : u.durum ? u.durum + " aşamasında" : "Envanter bilgisi" })])]),
          a.dagilim.length ? el("ul", { class: "env__lejant" }, a.dagilim.map(function (d, i) { return el("li", {}, [el("span", { class: "env__nokta env__nokta--" + (i + 1) }), el("span", { text: d[0] }), el("span", { class: "rakam", text: String(d[1]) })]); })) : null]),
        el("div", { class: "env__sag" }, [el("p", { class: "env__bas", text: a.adet ? "Kullanan ülkeler" : "Geliştiren ülke" }), el("ul", { class: "env__ulkeler" }, [u.mense].concat(a.kullanicilar).map(function (x, i) { return el("li", { class: i ? "" : "env__ulke--ana" }, [bayrak(x, "bayrak--orta"), el("span", { class: "env__ulke-ad", text: x }), el("span", { class: "env__ulke-rol", text: i ? "İhracat" : "Menşei" })]); })),
          el("p", { class: "kaynak", text: a.adet === null ? "Adet bilgisi resmî açıklamalarla doğrulandığında yayımlanır." : "Kaynak: kurum açıklamaları. Son güncelleme " + u.guncelleme + "." })])
      ]);
    };
    ekle(kap,
      el("div", { class: "ud2-ust" }, [vitrin, el("ul", { class: "ud-kimlik ud2-kimlik" }, kimlik.map(function (r) { return el("li", {}, [el("span", { class: "ud-kimlik__ad" }, [ik(r[0]), el("span", { text: r[1] })]), r[2]]); }))]),
      sekmeler([
        ["Genel bakış", "bilgi", function () { return el("div", { class: "ud2-genel" }, [el("p", { class: "ud-metin", text: a.ozet }), el("ul", { class: "ud2-ozet" }, [["envanter", "Alan", u.sinif], ["hedef", "Alt kategori", u.alt || u.tur], ["bilgi", "Durum", u.durum || bekle], ["takvim", "Son güncelleme", u.guncelleme]].map(function (r) { return el("li", { class: "ud2-ozet__kart" }, [ik(r[0]), el("span", { class: "ud2-ozet__ad", text: r[1] }), el("strong", { text: r[2] })]); }))]); }],
        ["Künye", "dosya", function () { return el("dl", { class: "ud2-kunye" }, [["Ürün adı", u.ad, "envanter"], ["Tür", u.tur, "hedef"], ["Alan", u.sinif, "dunya"], ["Alt kategori", u.alt || u.tur, "suzgec"], ["Üretici", u.uretici, "firmalar"], ["Menşei", u.mense, "bayrak"], ["Durum", u.durum, "bilgi"], ["Program başlangıcı", a.baslangic, "takvim"], ["Envanterdeki adet", a.adet === null ? null : a.adet ? a.adet + " adet" : "Henüz teslimat yok", "asker"], ["Son güncelleme", u.guncelleme, "saat"]].map(function (r) { return el("div", { class: "ud2-kunye__oge" }, [el("span", { class: "ud2-kunye__ikon" }, [ik(r[2])]), el("dt", { text: r[0] }), el("dd", {}, [deger(r[1])])]); })); }],
        ["Teknik özellikler", "grafik", function () { return u.ozellikler.length ? el("ul", { class: "ud2-teknik" }, u.ozellikler.map(function (o) { return el("li", { class: "ud2-teknik__kart" }, [el("span", { class: "ud2-teknik__ikon" }, [ik(OZ_IKON[o[0]] || "veri")]), el("span", { class: "ud2-teknik__ad", text: o[0] }), el("span", { class: "ud2-teknik__deger" }, [el("span", { class: "rakam", text: o[1] }), el("span", { class: "ud2-teknik__birim", text: o[2] })]), el("span", { class: "kaynak", text: "Kaynak: üretici yayını" })]); })) : el("p", { class: "ud-bos" }, [ik("saat"), el("span", { text: "Teknik değerler üreticinin resmî yayınlarından doğrulanarak eklenecek." })]); }],
        ["Tarihçe", "saat", tarihce],
        ["Envanterde", "asker", envanterde]
      ], "sekme", "sk__serit--genis"));
    if (a.ortaklar.length || u.uretici) { ekle(kap, el("section", { class: "ud2-ortak" }, [el("h2", { class: "ud2-ortak__bas" }, [ik("firmalar"), el("span", { text: "Programdaki firmalar" })]), el("ul", { class: "ud-ortaklar__liste" }, [u.uretici].concat(a.ortaklar).map(function (o, n) { return el("li", {}, [el("a", { class: "ud-ortak2", href: I.ureticiUrl(o) }, [ureticiLogo(o, "ulogo--buyuk"), el("span", { class: "ud-ortaklar__ad", text: o }), el("span", { class: "ud-ortaklar__rol", text: n ? "Alt yüklenici" : "Ana yüklenici" })])]); }))])); }
    zebra(u.ad + " ile ilgili haberler", "gundem", [el("div", { class: "ud-haberler" }, HABERLER.slice(3, 6).map(listeKart))], okBag("Tüm haberler", "gundem.html", "hap hap--kucuk hap--ikon"));
    var benzer = URUNLER.filter(function (x) { return x.sinif === u.sinif && x.id !== u.id; }).slice(0, 4);
    if (benzer.length) { zebra("Aynı alandaki ürünler", "envanter", [el("div", { class: "ud-benzer" }, benzer.map(urunMini)), el("div", { class: "ud-hata" }, [ik("bayrak"), el("p", { text: "Bu üründe hatalı ya da eksik bilgi mi gördün? Kaynağıyla birlikte bildir, editör ekibi doğrulayıp günceller." }), okBag("Düzeltme bildir", "metin.html?s=duzeltme-bildir", "hap hap--ikon")])], okBag("Tümü", "envanter.html?alan=" + encodeURIComponent(u.sinif), "hap hap--kucuk hap--ikon")); }
    if (!benzer.length) { ekle(kap, el("div", { class: "ud-hata" }, [ik("bayrak"), el("p", { text: "Bu üründe hatalı ya da eksik bilgi mi gördün? Kaynağıyla birlikte bildir, editör ekibi doğrulayıp günceller." }), okBag("Düzeltme bildir", "metin.html?s=duzeltme-bildir", "hap hap--ikon")])); }
  };

  /* ───────── Küme detayı ───────── */
  SAYFALAR.kume = function () {
    var liste = S.firmalar.kumeler.map(function (k, n) { return { id: "k" + (n + 1), ad: k.baslik, sehir: k.ust, metin: k.metin, no: n }; });
    var k = kimlikle(liste); if (k === false) { return; } if (!k) { k = liste[0]; }
    var uyeler = D.firmalar.filter(function (f, n) { return (n + k.no) % 3 !== 0; }).slice(0, 9);
    ustAlan({ yol: [["Firmalar", "firmalar.html"], ["Kümeler ve Birlikler", "firmalar.html?bolum=kumeler-ve-birlikler"], [k.ad]], etiket: "Küme", baslik: k.ad, anahtar: "firmalar" });
    var kap = bolum("bolum--sayfa fd2-sayfa");
    ekle(kap,
      el("div", { class: "fd2-kimlik" }, [el("div", { class: "fd2-kimlik__logo", "aria-hidden": "true" }, [el("span", { class: "fd2-kimlik__harf" }, [ik("firmalar")]), el("span", { class: "fd2-kimlik__kisa", text: "Küme" })]),
        el("div", { class: "fd2-kimlik__govde" }, [el("ul", { class: "fd2-kimlik__kat" }, ["Savunma ve havacılık", "Sanayi kümesi"].map(function (x) { return el("li", { text: x }); })), el("p", { class: "fd2-kimlik__tanim", text: k.metin }),
          el("dl", { class: "fd2-kimlik__ist" }, [["konum", "Merkez", k.sehir], ["firmalar", "Üye firma", String(uyeler.length)], ["takvim", "Etkinlik", "3"], ["zincir", "Resmî site", "Eklenecek"]].map(function (r) { return el("div", {}, [ik(r[0]), el("dt", { text: r[1] }), el("dd", { text: r[2] })]); }))])]),
      el("section", { class: "fd2-bilgi" }, [sekmeler([
        ["Hakkında", "bilgi", function () { return el("div", { class: "fd2-hak" }, [el("div", { class: "fd2-hak__metin" }, [el("p", { text: k.ad + ", " + k.sehir + " merkezli bir savunma ve havacılık kümesidir. " + S.kumeDetay.amac }), el("p", { text: "Üyelik koşulları, yönetim yapısı ve iletişim bilgileri kümenin resmî kaynaklarından alınarak yayımlanır." })])]); }],
        ["Hizmetler", "hedef", function () { return el("ul", { class: "fd2-uz" }, S.kumeDetay.hizmet.map(function (x, n) { return el("li", { class: "fd2-uz__kare" + (n ? "" : " fd2-uz__kare--ana") }, [el("span", { class: "fd2-uz__ikon" }, [ik(x[0])]), el("span", { class: "fd2-uz__ad", text: x[1] })]); })); }],
        ["Üye firmalar", "firmalar", function () { return el("div", { class: "fr-izgara" }, uyeler.map(function (f) { return el("article", { class: "fr-kart" }, [el("div", { class: "fr-kart__logo" }, [I.firmaLogo(f)]), el("div", { class: "fr-kart__govde" }, [el("h3", {}, [bag(f.ad, "firma.html?id=" + encodeURIComponent(f.id))]), el("p", { class: "fr-kart__kat", text: f.alan })])]); })); }],
        ["İletişim", "zarf", function () { return el("ul", { class: "fd2-orta" }, [["zincir", "Resmî site"], ["zarf", "E-posta"], ["telefon", "Telefon"]].map(function (r) { return el("li", { class: "fd2-bk" }, [el("span", { class: "fd2-bk__ikon" }, [ik(r[0])]), el("span", { class: "fd2-bk__ad", text: r[1] }), el("span", { class: "fd2-bk__deger", text: "Küme tarafından eklenecek" })]); })); }]
      ], "sekme", "fd2-sekmeler")]));
    zebra("Kümenin etkinlikleri", "takvim", [el("div", { class: "aj2-liste" }, I.etGelecek().slice(0, 3).map(function (x) { return el("a", { class: "aj2", href: "etkinlik.html?id=" + encodeURIComponent(x.id) }, [el("span", { class: "aj2__tarih" }, [el("span", { class: "aj2__gun rakam", text: x.gun }), el("span", { class: "aj2__ay", text: x.ay.slice(0, 3) })]), el("img", { class: "aj2__gorsel", src: x.gorsel, alt: "", loading: "lazy" }), el("span", { class: "aj2__govde" }, [el("span", { class: "aj2__tur", text: x.tur }), el("span", { class: "aj2__ad", text: x.ad }), el("span", { class: "aj2__yer" }, [ik("konum"), el("span", { text: x.sehir + " / " + x.ulke })])]), el("span", { class: "aj2__kalan" }, [el("span", { class: "rakam", text: String(Math.max(0, M.gunFarki(x.iso))) }), el("span", { text: "gün" })])]); }))]);
    zebra("Kümeyle ilgili haberler", "gundem", [el("div", { class: "ud-haberler" }, HABERLER.slice(12, 15).map(listeKart))], okBag("Tüm haberler", "gundem.html", "hap hap--kucuk hap--ikon"));
  };

  /* ───────── Etkinlik detayı: önce tanıtım, sonra sekmeler; sağda geri sayım ───────── */
  function etkinlikEk(e) {
    var m = S.etkinlikMekan[e.sehir] || ["Örnek Kongre Merkezi", "Örnek Mahallesi, Kongre Caddesi No: 1"];
    var gun = e.tur === "Fuar" ? 3 : e.tur === "Tören" ? 1 : 2, bit = new Date(e.iso + "T12:00:00"); bit.setDate(bit.getDate() + gun - 1);
    return { mekan: m[0], adres: m[1], saat: "09:30", bitis: bit.toISOString().slice(0, 10), gunSayi: gun };
  }
  function tumEtkinlik() { return I.etGelecek().concat(I.etGecmis()); }
  SAYFALAR.etkinlik = function () {
    var e = kimlikle(tumEtkinlik()); if (e === false) { return; } if (!e) { e = I.etGelecek()[0]; }
    var x = etkinlikEk(e); Object.keys(x).forEach(function (k) { if (e[k] === undefined) { e[k] = x[k]; } });
    var tarihYazi = new Date(e.iso + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", weekday: "long" });
    ustAlan({ yol: [["Etkinlikler", "etkinlikler.html"], [e.ad]], etiket: e.tur, baslik: e.ad, anahtar: "etkinlikler" });
    var kap = bolum("bolum--sayfa et2-sayfa");
    var program = function () { return el("div", { class: "et2-program" }, S.etkinlikProgram.slice(0, e.gunSayi).map(function (g, n) { var t = new Date(e.iso + "T12:00:00"); t.setDate(t.getDate() + n); return el("section", { class: "et2-gun" }, [el("h3", { class: "et2-gun__bas" }, [el("span", { class: "et2-gun__no", text: g[0] }), el("span", { text: t.toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" }) })]), el("ol", { class: "et2-oturum" }, g[1].map(function (o) { return el("li", {}, [el("span", { class: "et2-oturum__saat rakam", text: o[0] }), el("span", { class: "et2-oturum__ad", text: o[1] }), el("span", { class: "et2-oturum__yer" }, [ik("konum"), el("span", { text: o[2] })])]); }))]); }).concat([el("p", { class: "kaynak", text: "Program düzenleyicinin duyurularına göre güncellenir. Katılımcı listesi yayımlanmaz." })])); };
    var konum = function () { return el("div", { class: "et2-konum" }, [
      el("div", { class: "et2-konum__harita", "aria-hidden": "true" }, [el("span", { class: "fd2-adres__pin" }, [ikon("konum")])]),
      el("dl", { class: "et2-konum__bilgi" }, [["dunya", "Ülke", e.ulke], ["konum", "İl", e.sehir], ["firmalar", "Mekân", e.mekan], ["ev", "Tam adres", e.adres + ", " + e.sehir + " / " + e.ulke]].map(function (r) { return el("div", {}, [el("span", { class: "fd2-bk__ikon" }, [ik(r[0])]), el("dt", { text: r[1] }), el("dd", { text: r[2] })]); }))
    ]); };
    /* Genel bilgi: başlangıç ve bitiş, aradaki zaman çizgisi, sayılarla süre ve kalan gün; kartlar sırayla gelir */
    var genel = function () {
      var bas = new Date(e.iso + "T" + e.saat + ":00"), son = new Date(e.bitis + "T18:00:00"), simdi = new Date();
      var oran = simdi <= bas ? 0 : simdi >= son ? 100 : Math.round((simdi - bas) / (son - bas) * 100);
      var kalan = Math.max(0, Math.ceil((bas - simdi) / 86400000));
      var uc = function (ad, d, saat, cls) { return el("div", { class: "et3-uc " + (cls || "") }, [el("span", { class: "et3-uc__ad" }, [ik(cls ? "saat" : "takvim"), el("span", { text: ad })]), el("strong", { class: "et3-uc__tarih", text: d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) }), el("span", { class: "et3-uc__saat", text: d.toLocaleDateString("tr-TR", { weekday: "long" }) + " · " + saat })]); };
      var gunler = []; for (var g = 0; g < e.gunSayi; g += 1) { var gt = new Date(bas); gt.setDate(gt.getDate() + g); gunler.push(el("li", { class: "et3-cizgi__gun", style: "--i:" + g + ";--x:" + (e.gunSayi > 1 ? g / (e.gunSayi - 1) * 100 : 50) + "%" }, [el("span", { class: "et3-cizgi__nokta", "aria-hidden": "true" }), el("span", { class: "et3-cizgi__ad", text: (g + 1) + ". gün · " + gt.toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) })])); }
      var sayi = function (n, ek) { var s = el("span", { class: "rakam et3-sayi", "data-hedef": String(n), text: "0" }); return el("strong", {}, [s, el("span", { class: "et3-sayi__ek", text: ek })]); };
      var kartlar = [["hedef", "Süre", sayi(e.gunSayi, " gün")], e.gecmis ? ["tik", "Durum", el("strong", { text: "Tamamlandı" })] : ["saat", "Başlamasına", sayi(kalan, " gün")], ["kisi", "Katılım", el("strong", { text: e.kosul })], ["firmalar", "Mekân", el("strong", { text: e.mekan })], ["konum", "İl", el("strong", { text: e.sehir })], ["dunya", "Ülke", el("strong", { text: e.ulke })]];
      var kutu = el("div", { class: "et3" }, [
        el("div", { class: "et3-zaman" }, [uc("Başlangıç", bas, e.saat.replace(":", ".")), el("div", { class: "et3-cizgi", style: "--oran:" + oran + "%", role: "img", "aria-label": "Etkinlik " + e.gunSayi + " gün sürüyor" }, [el("span", { class: "et3-cizgi__ray" }, [el("span", { class: "et3-cizgi__dolu" })]), el("ol", { class: "et3-cizgi__gunler" }, gunler)]), uc("Bitiş", son, "18.00", "et3-uc--son")]),
        el("ul", { class: "et3-kartlar" }, kartlar.map(function (r, n) { return el("li", { class: "et3-kart", style: "--i:" + n }, [el("span", { class: "fd2-bk__ikon" }, [ik(r[0])]), el("span", { class: "et3-kart__ad", text: r[1] }), r[2]]); }))
      ]);
      /* Sayılar görününce sıfırdan sayar */
      window.requestAnimationFrame(function () {
        kutu.querySelectorAll(".et3-sayi").forEach(function (s) {
          var hedef = parseInt(s.dataset.hedef, 10); if (M.azHareket || !hedef) { s.textContent = String(hedef); return; }
          var t0 = null, adim = function (z) { if (t0 === null) { t0 = z; } var o = Math.min(1, (z - t0) / 900); s.textContent = String(Math.round(hedef * (1 - Math.pow(1 - o, 3)))); if (o < 1) { window.requestAnimationFrame(adim); } }; window.requestAnimationFrame(adim);
        });
      });
      return kutu;
    };
    var yan = el("aside", { class: "et2-yan" }, [
      el("div", { class: "et2-sayac" }, [el("img", { class: "et2-sayac__fon", src: e.gorsel, alt: "" }), el("p", { class: "et2-sayac__bas" }, [ik("saat"), el("span", { text: e.gecmis ? "Etkinlik tamamlandı" : "Başlamasına kalan" })]), e.gecmis ? el("p", { class: "et2-sayac__bitti", text: "Özet, fotoğraflar ve haberler aşağıda." }) : geriSayim(e.iso, e.saat, e.bitis)]),
      el("div", { class: "et2-yan__eylem" }, [el("div", { class: "et2-takvim" }, takvimDugmeleri(e))].concat([yolTarifi(e)], e.tur === "Fuar" ? [el("a", { class: "hap hap--ikon et2-canli", href: "fuar.html?id=" + encodeURIComponent(e.id) }, [el("span", { class: "lh-kutu__canli", "aria-hidden": "true" }), el("span", { text: "Canlı fuar ekranı" })])] : []))
    ]);
    ekle(kap, el("div", { class: "et2" }, [
      el("div", { class: "et2-ana" }, [el("figure", { class: "et2-gorsel" }, [el("img", { src: e.gorsel, alt: e.ad })]), el("div", { class: "metin et2-metin" }, S.etkinlikTanitim.map(function (p, n) { return el("p", { text: n ? p : e.ad + ", " + tarihYazi + " tarihinde " + e.sehir + " / " + e.ulke + " şehrindeki " + e.mekan + "'nde düzenlenecek. " + p }); })),
        sekmeler([["Genel bilgi", "bilgi", genel], ["Program", "takvim", program], ["Konum", "konum", konum]], "sekme")]),
      yan]));
    zebra("Etkinlikle ilgili haberler", "gundem", [el("div", { class: "ud-haberler" }, HABERLER.slice(9, 12).map(listeKart))], okBag("Tüm haberler", "gundem.html", "hap hap--kucuk hap--ikon"));
    zebra("Yaklaşan diğer etkinlikler", "takvim", [el("div", { class: "aj2-liste" }, I.etGelecek().filter(function (z) { return z.id !== e.id; }).slice(0, 3).map(function (z) { return el("a", { class: "aj2", href: "etkinlik.html?id=" + encodeURIComponent(z.id) }, [el("span", { class: "aj2__tarih" }, [el("span", { class: "aj2__gun rakam", text: z.gun }), el("span", { class: "aj2__ay", text: z.ay.slice(0, 3) })]), el("img", { class: "aj2__gorsel", src: z.gorsel, alt: "", loading: "lazy" }), el("span", { class: "aj2__govde" }, [el("span", { class: "aj2__tur", text: z.tur }), el("span", { class: "aj2__ad", text: z.ad }), el("span", { class: "aj2__yer" }, [ik("konum"), el("span", { text: z.sehir + " / " + z.ulke })])]), el("span", { class: "aj2__kalan" }, [el("span", { class: "rakam", text: String(Math.max(0, M.gunFarki(z.iso))) }), el("span", { text: "gün" })])]); }))], okBag("Takvimin tamamı", "etkinlikler.html", "hap hap--kucuk hap--ikon"));
  };

  /* ───────── Canlı fuar ekranı: üst bant, Canlı akış, Program ve Ulaşım ─────────
     Veri sözleşmesi (panelden): etkinlik { id, ad, tur: "Fuar", iso, bitis, saat, mekan, adres, sehir, ulke,
       program?: [[gün adı, [[saat, oturum, yer]]]], akis?: [{ gun: 1, saat: "10.15", ikon, metin, gorsel?, haber? }] }
     Katılımcı, salon ve ürün bilgisi güvenilir toplanamadığı için ekranda yer almaz */
  SAYFALAR.fuar = function () {
    var fuarlar = tumEtkinlik().filter(function (x) { return x.tur === "Fuar"; });
    var e = P.get("id") ? kimlikle(fuarlar) : fuarlar[0]; if (e === false) { return; } if (!e) { e = I.etGelecek()[0]; }
    var x = etkinlikEk(e); Object.keys(x).forEach(function (k) { if (e[k] === undefined) { e[k] = x[k]; } });
    var program = e.program || S.etkinlikProgram.slice(0, e.gunSayi);
    var akis = (e.akis || S.fuarAkis || []).filter(function (n) { return n.gun <= program.length; });
    ustAlan({ yol: [["Etkinlikler", "etkinlikler.html"], [e.ad, "etkinlik.html?id=" + encodeURIComponent(e.id)], ["Canlı fuar ekranı"]], etiket: "Canlı fuar ekranı", baslik: e.ad, anahtar: "etkinlikler" });
    var kap = bolum("bolum--sayfa fz2-sayfa");
    var bas = new Date(e.iso + "T" + e.saat + ":00"), son = new Date(e.bitis + "T18:00:00"), simdi = new Date();
    var durum = simdi < bas ? "once" : simdi > son ? "bitti" : "suruyor";
    var bugun = durum === "suruyor" ? Math.min(program.length, Math.floor((simdi - new Date(e.iso + "T00:00:00")) / 86400000) + 1) : 1;
    var dk = simdi.getHours() * 60 + simdi.getMinutes();
    function dakika(s) { var p = s.split("."); return Number(p[0]) * 60 + Number(p[1]); }
    var durumYazi = { once: "Fuar " + Math.max(1, Math.ceil((bas - simdi) / 86400000)) + " gün sonra başlıyor", suruyor: "Canlı · " + bugun + ". gün", bitti: "Fuar tamamlandı" }[durum];
    var oturumSay = 0; program.forEach(function (g) { oturumSay += g[1].length; });
    var rakam = function (n, ad, ikonAd) { return el("li", { class: "fz2-rakam" }, [ik(ikonAd), el("strong", { class: "rakam", text: String(n) }), el("span", { text: ad })]); };
    ekle(kap, el("section", { class: "fz2-ust fz2-ust--tek" + (durum === "suruyor" ? " fz2-ust--canli" : "") }, [
      el("div", { class: "fz2-ust__sol" }, [
        el("p", { class: "fz2-durum" }, [el("span", { class: "fz2-durum__nokta", "aria-hidden": "true" }), el("span", { text: durumYazi })]),
        el("p", { class: "fz2-ust__tarih" }, [ik("takvim"), el("span", { text: bas.toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) + " – " + son.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) })]),
        el("p", { class: "fz2-ust__yer" }, [ik("konum"), el("span", { text: e.mekan + " · " + e.sehir + " / " + e.ulke })]),
        el("ul", { class: "fz2-rakamlar fz2-rakamlar--uc" }, [rakam(program.length, "gün", "takvim"), rakam(oturumSay, "oturum", "mikrofon"), rakam(akis.length, "akış notu", "yayin")])
      ]),
      durum === "once" ? el("div", { class: "fz2-sayac" }, [el("p", { class: "fz2-simdi__bas" }, [ik("saat"), el("span", { text: "Açılışa kalan" })]), geriSayim(e.iso, e.saat, e.bitis)]) : null
    ]));
    /* Canlı akış: editörün fuardan girdiği kısa notlar; en yenisi üstte */
    var akisSekme = function () {
      if (durum === "once") { return el("div", { class: "fz3-bos" }, [ik("yayin"), el("div", {}, [el("p", { class: "fz3-bos__bas", text: "Akış fuar başlayınca burada olacak" }), el("p", { text: "Fuar sürerken editörlerimiz alandan kısa notlar, duyurular ve haber bağlantıları paylaşır." })])]); }
      var gorunen = akis.filter(function (n) { return durum === "bitti" || n.gun < bugun || n.gun === bugun && dakika(n.saat) <= dk; });
      if (!gorunen.length) { return el("div", { class: "fz3-bos" }, [ik("saat"), el("div", {}, [el("p", { class: "fz3-bos__bas", text: "Bugünün ilk notu birazdan" }), el("p", { text: "Yeni not geldiğinde bu sayfa kendini günceller." })])]); }
      var gunler = []; gorunen.forEach(function (n) { if (gunler.indexOf(n.gun) === -1) { gunler.push(n.gun); } }); gunler.sort(function (a, b) { return b - a; });
      return el("div", { class: "fz3-akis" }, gunler.map(function (g) {
        var t = new Date(e.iso + "T12:00:00"); t.setDate(t.getDate() + g - 1);
        var notlar = gorunen.filter(function (n) { return n.gun === g; }).sort(function (a, b) { return dakika(b.saat) - dakika(a.saat); });
        return el("section", { class: "fz3-gun" }, [el("p", { class: "fz3-gun__bas" }, [ik("takvim"), el("span", { text: g + ". gün · " + t.toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" }) })]),
          el("ol", { class: "fz3-liste" }, notlar.map(function (n, z) { var yeni = durum === "suruyor" && g === bugun && z === 0; return el("li", { class: "fz3-not" + (yeni ? " fz3-not--yeni" : ""), style: "--i:" + z }, [el("span", { class: "fz3-not__saat rakam", text: n.saat }), el("span", { class: "fz3-not__ikon" }, [ik(n.ikon || "yayin")]), el("div", { class: "fz3-not__govde" }, [yeni ? el("span", { class: "fz3-not__yeni", text: "Yeni" }) : null, el("p", { class: "fz3-not__metin", text: n.metin }), n.gorsel ? el("img", { class: "fz3-not__gorsel", src: n.gorsel, alt: "", loading: "lazy" }) : null, n.haber ? bag("Haberi oku", "haber.html?id=" + n.haber) : null])]); }))]);
      }));
    };
    var programS = function () {
      var gunSec = bugun - 1, alan = el("div");
      var dg = program.map(function (g, n) { var t = new Date(e.iso + "T12:00:00"); t.setDate(t.getDate() + n); var b = el("button", { type: "button", class: "lk__cip", "aria-pressed": n === gunSec ? "true" : "false" }, [el("span", { text: g[0] + " · " + t.toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) })]); b.addEventListener("click", function () { gunSec = n; dg.forEach(function (z) { z.setAttribute("aria-pressed", z === b ? "true" : "false"); }); gecis(yaz); }); return b; });
      function yaz() { var suAn = -1; if (durum === "suruyor" && gunSec === bugun - 1) { program[gunSec][1].forEach(function (o, n) { if (dakika(o[0]) <= dk) { suAn = n; } }); }
        alan.replaceChildren(el("ol", { class: "fz2-akis" }, program[gunSec][1].map(function (o, n) { var cls = durum === "bitti" || durum === "suruyor" && gunSec < bugun - 1 ? " fz2-akis__oge--gecti" : durum === "suruyor" && gunSec === bugun - 1 ? (n < suAn ? " fz2-akis__oge--gecti" : n === suAn ? " fz2-akis__oge--simdi" : "") : ""; return el("li", { class: "fz2-akis__oge" + cls, style: "--i:" + n }, [el("span", { class: "fz2-akis__saat rakam", text: o[0] }), el("span", { class: "fz2-akis__nokta", "aria-hidden": "true" }), el("span", { class: "fz2-akis__govde" }, [el("strong", { text: o[1] }), el("span", {}, [ik("konum"), el("span", { text: o[2] })])])]); }))); }
      yaz();
      return el("div", { class: "fz2-program" }, [el("div", { class: "fz2-gunler", role: "group", "aria-label": "Gün" }, dg), alan]);
    };
    var konum = function () { return el("div", { class: "et2-konum" }, [el("div", { class: "et2-konum__harita", "aria-hidden": "true" }, [el("span", { class: "fd2-adres__pin" }, [ikon("konum")])]), el("div", { class: "fz2-konum" }, [el("dl", { class: "et2-konum__bilgi" }, [["firmalar", "Mekân", e.mekan], ["ev", "Tam adres", e.adres + ", " + e.sehir + " / " + e.ulke]].map(function (r) { return el("div", {}, [el("span", { class: "fd2-bk__ikon" }, [ik(r[0])]), el("dt", { text: r[1] }), el("dd", { text: r[2] })]); })), el("div", { class: "et2-konum__eylem" }, [yolTarifi(e)].concat(takvimDugmeleri(e)))])]); };
    /* Yeniden kuruldu: sekme yok, tek sayfa. Solda ana akış (fuar öncesi program, sırasında ve sonrasında canlı akış),
       sağda ulaşım ve bildirim. Yapışkan ya da geçişli katman kullanılmaz. */
    var bolumBas = function (ikonAd, metin, alt) { return el("div", { class: "fz4-bas" }, [el("h2", { class: "fz4-bas__ad" }, [ik(ikonAd), el("span", { text: metin })]), alt ? el("p", { class: "fz4-bas__alt", text: alt }) : null]); };
    var akisBolum = el("section", { class: "fz4-bolum", id: "canli-akis" }, [bolumBas("yayin", "Canlı akış", durum === "suruyor" ? "Editörlerimizin alandan notları; en yenisi üstte." : durum === "bitti" ? "Fuar boyunca paylaşılan notlar." : null), akisSekme()]);
    var programBolum = el("section", { class: "fz4-bolum", id: "program" }, [bolumBas("takvim", "Program", program.length + " gün, " + oturumSay + " oturum"), programS()]);
    var takipUrl = "etkinlik.html?id=" + encodeURIComponent(e.id), HKx = M.hesap;
    var bildirim = el("button", { type: "button", class: "hap hap--dolu fz4-bildirim" });
    function bildirimYaz() { var v = HKx && HKx.takipte(takipUrl); bildirim.setAttribute("aria-pressed", v ? "true" : "false"); bildirim.replaceChildren(ik(v ? "tik" : "zil"), el("span", { text: v ? "Bildirim açık" : "Akış bildirimi al" })); }
    bildirim.addEventListener("click", function () { if (!HKx) { return; } if (!HKx.girisli()) { window.location.href = "giris.html?neden=takip&donus=" + encodeURIComponent("fuar.html" + window.location.search); return; } HKx.takipDegis({ url: takipUrl, ad: e.ad, tur: "Etkinlik", ikon: "takvim" }); bildirimYaz(); });
    bildirimYaz();
    var yan = el("aside", { class: "fz4-yan" }, [
      el("section", { class: "fz4-kart fz4-kart--koyu" }, [el("p", { class: "fz4-kart__bas" }, [ik("zil"), el("span", { text: "Akıştan haberin olsun" })]), el("p", { class: "fz4-kart__metin", text: durum === "bitti" ? "Bir sonraki fuarda yeni notlar düştükçe bildirim al." : "Editörlerimiz alandan not paylaştıkça bildirim gelir." }), bildirim]),
      el("section", { class: "fz4-kart" }, [el("p", { class: "fz4-kart__bas" }, [ik("konum"), el("span", { text: "Ulaşım" })]), konum()])
    ]);
    var ana = el("div", { class: "fz4-ana" }, durum === "once" ? [programBolum, akisBolum] : [akisBolum, programBolum]);
    ekle(kap, el("div", { class: "fz4" }, [ana, yan]));
  };

  /* ───────── Medya ───────── */
  var VRAF = { "60 Saniyede": D.kisaVideo.map(function (v) { return v.baslik; }), "Röportajlar": S.gundem.roportajlar.map(function (r) { return r.baslik; }), "Fuarlardan": ["Fuarın ilk günü", "Stantlar arasında", "Yeni ürün tanıtımı", "Fuarın son günü", "Gece kurulumu", "Ziyaretçi gözünden"], "Tatbikat": ["Tatbikattan kareler", "İnsansız sistemler sahada", "Gece tatbikatı", "Deniz tatbikatı", "Atış eğitimi", "Arama kurtarma"], "Belgesel": ["Bir tersanenin hikâyesi", "Motorun yolculuğu", "İlk yerli uçak", "Hangarın içinden", "Radarın evrimi", "Test pilotları"] };
  var VIDEOLAR = []; Object.keys(VRAF).forEach(function (raf, r) { VRAF[raf].forEach(function (b, i) { var n = VIDEOLAR.length; VIDEOLAR.push({ id: "v" + (n + 1), baslik: b, raf: raf, gorsel: demo(n + 3), sure: raf === "60 Saniyede" ? (D.kisaVideo[i] || {}).sure || "1:00" : (4 + (n * 3) % 18) + ":" + M.iki((n * 17) % 60), izlenme: 1800 + (n * 2731) % 42000, tarih: (7 - (n % 7)) + " Aralık 2026", ozet: "Milli Müdafaa video ekibinin hazırladığı " + raf.toLocaleLowerCase("tr") + " serisinden bir bölüm." }); }); });
  var TUM_VIDEO = VIDEOLAR.concat(S.dikeyVideo.map(function (v) { return { id: v.id, baslik: v.baslik, raf: "Kısa videolar", gorsel: v.gorsel, sure: v.sure, izlenme: v.izlenme, tarih: "6 Aralık 2026", dikey: true, ozet: "Dikey kısa video." }; }));
  function videoKart(v, cls) { return el("article", { class: "vd-kart " + (v.dikey ? "vd-kart--dikey " : "") + (cls || "") }, [el("div", { class: "vd-kart__gorsel" }, [el("img", { src: v.gorsel, alt: "", loading: "lazy" }), el("span", { class: "lkart__video rozet-cam" }, [ik("oynat"), el("span", { class: "rakam", text: v.sure })]), el("span", { class: "vd-kart__oynat", "aria-hidden": "true" }, [ik("oynat")])]), el("div", { class: "vd-kart__govde" }, [el("h3", {}, [bag(v.baslik, "video.html?id=" + v.id)]), el("p", { class: "vd-kart__meta" }, [el("span", { text: v.raf }), el("span", { text: M.kisaSayi(v.izlenme) + " izlenme" })])])]); }
  function raf(baslik, ikonAd, ogeler, dikey, tumu) { return el("section", { class: "vd-raf" }, [el("div", { class: "vd-raf__bas" }, [el("h3", { class: "vd-raf__ad" }, [ik(ikonAd), el("span", { text: baslik })]), tumu || null]), el("div", { class: "vd-raf__serit" + (dikey ? " vd-raf__serit--dikey" : "") }, ogeler)]); }
  function videoSayfa(h) {
    var secili = "Tümü", alan = el("div", { class: "vd-alan" }), one = VIDEOLAR[0];
    function ciz() {
      if (secili === "Tümü") {
        alan.replaceChildren.apply(alan, S.videoRaf.map(function (r, i) { var b = raf(r[0], r[1], VIDEOLAR.filter(function (v) { return v.raf === r[0]; }).map(function (v) { return videoKart(v); }), false, rafDugme(r[0])); return i === 0 ? [b, raf("Kısa videolar", "telefon", S.dikeyVideo.map(function (v) { return videoKart({ id: v.id, baslik: v.baslik, gorsel: v.gorsel, sure: v.sure, izlenme: v.izlenme, raf: "Kısa video", dikey: true }); }), true)] : [b]; }).reduce(function (a, b) { return a.concat(b); }, []));
      } else { alan.replaceChildren(el("div", { class: "vd-izgara" }, (secili === "Kısa videolar" ? TUM_VIDEO.filter(function (v) { return v.dikey; }) : VIDEOLAR.filter(function (v) { return v.raf === secili; })).map(function (v) { return videoKart(v); }))); }
    }
    function rafDugme(r) { var d = el("button", { type: "button", class: "hap hap--kucuk hap--ikon" }, [el("span", { text: "Tümü" }), ik("sag")]); d.addEventListener("click", function () { var c = h.querySelector(".lk__cip[data-raf='" + r + "']"); if (c) { c.click(); } }); return d; }
    var cip = ["Tümü"].concat(S.videoRaf.map(function (r) { return r[0]; }), ["Kısa videolar"]).map(function (r) { var d = el("button", { type: "button", class: "lk__cip", "aria-pressed": r === secili ? "true" : "false", text: r }); d.dataset.raf = r; d.addEventListener("click", function () { secili = r; cip.forEach(function (x) { x.setAttribute("aria-pressed", x === d ? "true" : "false"); }); gecis(ciz); }); return d; });
    ekle(h,
      el("a", { class: "vd-one", href: "video.html?id=" + one.id }, [el("span", { class: "vd-one__gorsel" }, [el("img", { src: one.gorsel, alt: "" }), el("span", { class: "md-one__oynat", "aria-hidden": "true" }, [ik("oynat")])]), el("span", { class: "vd-one__govde" }, [el("span", { class: "lcip" }, [ik("oynat"), el("span", { text: "Öne çıkan · " + one.raf })]), el("span", { class: "vd-one__ad", text: one.baslik }), el("span", { class: "vd-one__metin", text: one.ozet }), el("span", { class: "vd-kart__meta" }, [el("span", { text: one.sure }), el("span", { text: M.kisaSayi(one.izlenme) + " izlenme" })])])]),
      el("div", { class: "lk et-serit" }, [el("div", { class: "lk__ic" }, [el("p", { class: "lk__ad", text: "Seriler" }), el("div", { class: "lk__ray", role: "group", "aria-label": "Video serisi" }, cip)])]), alan);
    ciz();
  }
  SAYFALAR.video = function () {
    var v = kimlikle(TUM_VIDEO); if (v === false) { return; } if (!v) { v = VIDEOLAR[0]; }
    ustAlan({ yol: [["Medya", "medya.html"], ["Video", "medya.html?bolum=video"], [v.baslik]], etiket: v.raf, baslik: v.baslik, anahtar: "medya" });
    var kap = bolum("bolum--sayfa vd2-sayfa");
    var calis = false, ilerleme = el("span", { class: "vd2-oy__dolu" }), zaman = el("span", { class: "vd2-oy__zaman rakam", text: "0:00 / " + v.sure }), t = null, sn = 0, top = (function () { var p = v.sure.split(":"); return Number(p[0]) * 60 + Number(p[1]); })();
    var oynat = el("button", { type: "button", class: "vd2-oy__dugme", "aria-label": "Oynat" }, [ik("oynat")]);
    function durum(c) { calis = c; oynat.replaceChildren(ik(c ? "duraklat" : "oynat")); oynat.setAttribute("aria-label", c ? "Duraklat" : "Oynat"); oy.classList.toggle("vd2-oy--calisiyor", c); window.clearInterval(t); if (c) { t = window.setInterval(function () { sn = Math.min(top, sn + 1); ilerleme.style.width = (sn / top * 100) + "%"; zaman.textContent = Math.floor(sn / 60) + ":" + M.iki(sn % 60) + " / " + v.sure; if (sn >= top) { durum(false); } }, 1000); } }
    oynat.addEventListener("click", function () { durum(!calis); });
    var oy = el("div", { class: "vd2-oy" + (v.dikey ? " vd2-oy--dikey" : "") }, [el("img", { class: "vd2-oy__fon", src: v.gorsel, alt: "" }), el("img", { class: "vd2-oy__kare", src: v.gorsel, alt: v.baslik }), oynat, el("div", { class: "vd2-oy__cubuk" }, [el("span", { class: "vd2-oy__iz" }, [ilerleme]), zaman])]);

    var sahne = el("div", { class: "vd2-sahne" }, [oy]);
    /* Mini oynatıcı: oynarken sayfa kayınca köşeye yerleşir */
    if ("IntersectionObserver" in window) { new IntersectionObserver(function (es) { es.forEach(function (e) { oy.classList.toggle("vd2-oy--mini", calis && !e.isIntersecting && e.boundingClientRect.top < 0); }); }).observe(sahne); }
    var sira = TUM_VIDEO.filter(function (x) { return x.id !== v.id && x.raf === v.raf; }).concat(VIDEOLAR.filter(function (x) { return x.raf !== v.raf; })).slice(0, 8);
    var kayitD = ikd("yerimi", "Kaydet", function (d) { var x = kayitDegis({ url: "video.html?id=" + v.id, baslik: v.baslik, tur: "Video", gorsel: v.gorsel, tarih: new Date().toISOString().slice(0, 10) }); d.setAttribute("aria-pressed", x ? "true" : "false"); }); kayitD.setAttribute("aria-pressed", kayitliMi("video.html?id=" + v.id) ? "true" : "false");
    ekle(kap, el("div", { class: "vd2" }, [
      el("div", { class: "vd2-ana" }, [sahne, el("div", { class: "vd2-bilgi" }, [el("span", { class: "lcip lcip--acik" }, [ik("oynat"), el("span", { text: v.raf })]), el("p", { class: "vd2-bilgi__ad", text: v.baslik }), el("div", { class: "vd2-bilgi__satir" }, [el("p", { class: "vd-kart__meta" }, [el("span", { text: v.tarih }), el("span", { text: M.kisaSayi(v.izlenme) + " izlenme" }), el("span", { text: v.sure })]), el("div", { class: "vd2-bilgi__d" }, [ikd("paylas", "Paylaş", function (d) { paylasEt(v.baslik, d); }), kayitD])]), el("p", { class: "vd2-bilgi__metin", text: v.ozet + " Videodaki bilgiler yayın tarihindeki duruma göredir." })])]),
      el("aside", { class: "vd2-sira" }, [el("h2", { class: "vd2-sira__bas" }, [ik("oynat"), el("span", { text: "Sıradaki" })]), el("ol", { class: "vd2-sira__liste" }, sira.map(function (x) { return el("li", {}, [el("a", { class: "vd2-sira__oge", href: "video.html?id=" + x.id }, [el("span", { class: "vd2-sira__gorsel" }, [el("img", { src: x.gorsel, alt: "", loading: "lazy" }), el("span", { class: "rozet-cam rakam", text: x.sure })]), el("span", { class: "vd2-sira__metin" }, [el("strong", { text: x.baslik }), el("span", { text: x.raf + " · " + M.kisaSayi(x.izlenme) + " izlenme" })])])]); }))])
    ]));
    zebra("Kısa videolar", "telefon", [el("div", { class: "vd-raf__serit vd-raf__serit--dikey" }, S.dikeyVideo.map(function (x) { return videoKart({ id: x.id, baslik: x.baslik, gorsel: x.gorsel, sure: x.sure, izlenme: x.izlenme, raf: "Kısa video", dikey: true }); }))]);
  };

  /* Podcast: Spotify mantığı, sade */
  function podKat(slugAd) { return S.podcastKategori.filter(function (k) { return k[0] === slugAd; })[0]; }
  function podDizileri() { var d = []; D.podcast.forEach(function (p, n) { if (!p.gorsel) { p.gorsel = demo(n + 6); } if (!p.kategori) { p.kategori = S.podcastDiziKategori[p.dizi] || S.podcastKategori[0][0]; } var x = d.filter(function (z) { return z.ad === p.dizi; })[0]; if (!x) { x = { ad: p.dizi, slug: slug(p.dizi), bolumler: [], gorsel: p.gorsel, metin: S.podcastDizi[p.dizi] || "", kategori: p.kategori }; d.push(x); } x.bolumler.push(p); }); return d; }
  function katEtiket(k) { var c = podKat(k); return c ? el("a", { class: "pd4-kat", href: "podcast.html?kategori=" + c[0], "data-kat": c[0] }, [ik(c[2]), el("span", { text: c[1] })]) : null; }
  function sureSn(p) { return parseInt(p.sure, 10) * 60; }
  function dk(sn) { sn = Math.max(0, Math.round(sn)); return Math.floor(sn / 60) + ":" + M.iki(sn % 60); }
  /* ───────── Sabit alt çalar: kapak ve ad | hız, 15 sn, önceki, oynat, sonraki, 15 sn, uyku + ilerleme | sıra, ses, küçük, tam ekran ─────────
     Ses dosyası bağlanana kadar süre taklit edilir; kaldığı bölüm ve saniye sayfalar arasında hatırlanır */
  var calar = null, POD = "mm-podcast";
  function calarKur() {
    if (calar) { return calar; }
    podDizileri();
    var dur = { p: null, kuyruk: D.podcast.slice(), sn: 0, top: 1, calis: false, t: null, hiz: 1, ses: 0.8, sessiz: false, uyku: 0 };
    var HIZ = [1, 1.25, 1.5, 2, 0.75];
    var kok2 = el("div", { class: "pd4", hidden: "", role: "region", "aria-label": "Podcast çaları" });
    var kapak = el("img", { class: "pd4__kapak", alt: "" }), ad = el("span", { class: "pd4__ad-ic" }), alt = el("span", { class: "pd4__alt" });
    var dugme = function (ikonAd, etiket, f, cls) { var d = el("button", { type: "button", class: "pd4-d " + (cls || ""), "aria-label": etiket, title: etiket }, [ik(ikonAd)]); d.addEventListener("click", function (e) { e.stopPropagation(); f(d); }); return d; };
    var oyn = dugme("oynat", "Oynat", function () { if (dur.calis) { durdur(); } else { baslat(); } }, "pd4-d--oynat");
    var hizD = el("button", { type: "button", class: "pd4-d pd4-d--hiz rakam", "aria-label": "Oynatma hızı", title: "Oynatma hızı", text: "1×" });
    hizD.addEventListener("click", function (e) { e.stopPropagation(); dur.hiz = HIZ[(HIZ.indexOf(dur.hiz) + 1) % HIZ.length]; hizD.textContent = String(dur.hiz).replace(".", ",") + "×"; if (dur.calis) { baslat(); } });
    var ekleD = dugme("arti", "Listeme ekle", function (d) { if (!dur.p) { return; } var v = kayitDegis({ url: "podcast.html?dizi=" + slug(dur.p.dizi) + "&bolum=" + dur.p.no, baslik: dur.p.baslik, tur: "Podcast", gorsel: dur.p.gorsel, tarih: new Date().toISOString().slice(0, 10) }); d.setAttribute("aria-pressed", v ? "true" : "false"); d.setAttribute("data-ad", v ? "Listene eklendi" : "Listeden çıkarıldı"); window.setTimeout(function () { d.removeAttribute("data-ad"); }, 1400); }, "pd4-d--ekle");
    var ilerle = el("input", { type: "range", class: "pd4__ilerle", min: "0", max: "100", step: "1", value: "0", "aria-label": "Bölümde konum" });
    var gecen = el("span", { class: "pd4__zaman rakam", text: "0:00" }), toplam = el("span", { class: "pd4__zaman rakam", text: "0:00" });
    ilerle.addEventListener("input", function () { dur.sn = ilerle.value / 100 * dur.top; yaz(); });
    var sesR = el("input", { type: "range", class: "pd4__ses", min: "0", max: "100", value: "80", "aria-label": "Ses düzeyi" });
    var sesD = dugme("ses", "Sesi kapat", function () { dur.sessiz = !dur.sessiz; sesYaz(); });
    sesR.addEventListener("input", function () { dur.ses = sesR.value / 100; dur.sessiz = dur.ses === 0; sesYaz(); });
    function sesYaz() { sesD.replaceChildren(ik(dur.sessiz ? "sessiz" : "ses")); sesD.setAttribute("aria-label", dur.sessiz ? "Sesi aç" : "Sesi kapat"); sesR.value = dur.sessiz ? 0 : Math.round(dur.ses * 100); sesR.style.setProperty("--dolu", sesR.value + "%"); }
    /* Uyku zamanlayıcısı ve sıradaki bölümler: düğmenin üstünde açılan küçük paneller */
    var uykuP = el("div", { class: "pd4-panel pd4-panel--uyku", hidden: "" }), kuyrukP = el("div", { class: "pd4-panel pd4-panel--kuyruk", hidden: "" });
    function panel(p, d) { [uykuP, kuyrukP].forEach(function (x) { if (x !== p) { x.hidden = true; } }); p.hidden = !p.hidden; d.setAttribute("aria-expanded", p.hidden ? "false" : "true"); }
    var uykuD = dugme("zamanlayici", "Uyku zamanlayıcısı", function (d) { panel(uykuP, d); });
    var kuyrukD = dugme("kuyruk", "Sıradaki bölümler", function (d) { kuyrukCiz(); panel(kuyrukP, d); });
    ekle(uykuP, el("p", { class: "pd4-panel__bas", text: "Uyku zamanlayıcısı" }), el("div", { class: "pd4-panel__liste" }, [[0, "Kapalı"], [15, "15 dakika"], [30, "30 dakika"], [45, "45 dakika"], [-1, "Bölüm bitince"]].map(function (u) { var b = el("button", { type: "button", "aria-pressed": u[0] === 0 ? "true" : "false", text: u[1] }); b.addEventListener("click", function () { dur.uyku = u[0] > 0 ? Date.now() + u[0] * 60000 : u[0]; uykuP.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); uykuD.classList.toggle("pd4-d--acik", u[0] !== 0); uykuP.hidden = true; }); return b; })));
    function kuyrukCiz() { kuyrukP.replaceChildren(el("p", { class: "pd4-panel__bas", text: "Sıradaki bölümler" }), el("ol", { class: "pd4-panel__liste pd4-kuyruk" }, dur.kuyruk.map(function (p) { var b = el("button", { type: "button", "aria-current": p === dur.p ? "true" : "false" }, [el("img", { src: p.gorsel, alt: "" }), el("span", {}, [el("strong", { text: p.baslik }), el("span", { text: p.dizi + " · " + p.sure })])]); b.addEventListener("click", function () { yukle(p, true); kuyrukP.hidden = true; }); return el("li", {}, [b]); }))); }
    var mini = dugme("mini", "Küçük çalar", function () { kok2.classList.remove("pd4--tam"); kok2.classList.toggle("pd4--mini"); kaydet(); });
    var tam = dugme("buyut", "Tam ekran", function () { kok2.classList.remove("pd4--mini"); kok2.classList.toggle("pd4--tam"); document.documentElement.classList.toggle("pd4-tam-acik", kok2.classList.contains("pd4--tam")); });
    var kapat = dugme("kapat", "Çaları kapat", function () { durdur(); kok2.hidden = true; dur.p = null; document.documentElement.classList.remove("pd4-acik", "pd4-tam-acik"); kok2.classList.remove("pd4--tam"); depoYaz(POD, null); });
    var kucult = dugme("asagi", "Tam ekrandan çık", function () { kok2.classList.remove("pd4--tam"); document.documentElement.classList.remove("pd4-tam-acik"); }, "pd4-d--kucult");
    var onceki = dugme("onceki", "Önceki bölüm", function () { atla(-1); }), sonraki = dugme("sonraki", "Sonraki bölüm", function () { atla(1); });
    var geri = dugme("geri15", "15 saniye geri", function () { dur.sn = Math.max(0, dur.sn - 15); yaz(); }), ileri = dugme("ileri15", "15 saniye ileri", function () { dur.sn = Math.min(dur.top, dur.sn + 15); yaz(); });
    ekle(kok2, el("div", { class: "pd4__ic" }, [
      kucult,
      el("div", { class: "pd4__sol" }, [kapak, el("div", { class: "pd4__metin" }, [el("span", { class: "pd4__ad" }, [ad]), alt]), ekleD]),
      el("div", { class: "pd4__orta" }, [el("div", { class: "pd4__kontrol" }, [hizD, geri, onceki, oyn, sonraki, ileri, el("span", { class: "pd4-sar" }, [uykuD, uykuP])]), el("div", { class: "pd4__cubuk" }, [gecen, ilerle, toplam])]),
      el("div", { class: "pd4__sag" }, [el("span", { class: "pd4-sar" }, [kuyrukD, kuyrukP]), sesD, sesR, mini, tam, kapat])
    ]));
    /* Mobil: çubuğa dokununca tam ekran açılır */
    kok2.addEventListener("click", function (e) { if (window.matchMedia("(max-width: 47.99rem)").matches && !kok2.classList.contains("pd4--tam") && !e.target.closest("button, input, a")) { tam.click(); } });
    document.body.appendChild(kok2);
    function yaz() {
      ilerle.value = String(dur.top ? dur.sn / dur.top * 100 : 0); ilerle.style.setProperty("--dolu", ilerle.value + "%");
      gecen.textContent = dk(dur.sn); toplam.textContent = dk(dur.top); kok2.style.setProperty("--ilerleme", ilerle.value + "%");
      document.querySelectorAll(".pd3-oynat").forEach(function (b) { var ac = dur.p && b.dataset.no === String(dur.p.no) + dur.p.dizi && dur.calis; b.setAttribute("aria-pressed", ac ? "true" : "false"); b.replaceChildren(ik(ac ? "duraklat" : "oynat")); });
      if ("mediaSession" in navigator && navigator.mediaSession.setPositionState) { try { navigator.mediaSession.setPositionState({ duration: dur.top, playbackRate: dur.hiz, position: Math.min(dur.sn, dur.top) }); } catch (e) { /* desteklenmiyor */ } }
    }
    function kaydet() { if (dur.p && !kok2.hidden) { depoYaz(POD, { dizi: dur.p.dizi, no: dur.p.no, sn: Math.round(dur.sn), mini: kok2.classList.contains("pd4--mini") }); } }
    function durdur() { dur.calis = false; window.clearInterval(dur.t); oyn.replaceChildren(ik("oynat")); oyn.setAttribute("aria-label", "Oynat"); kok2.classList.remove("pd4--caliyor"); if (dur.p) { yaz(); kaydet(); } }
    function baslat() {
      if (!dur.p) { return; } dur.calis = true; oyn.replaceChildren(ik("duraklat")); oyn.setAttribute("aria-label", "Duraklat"); kok2.classList.add("pd4--caliyor"); window.clearInterval(dur.t);
      dur.t = window.setInterval(function () {
        dur.sn = Math.min(dur.top, dur.sn + dur.hiz); yaz(); if (Math.round(dur.sn) % 5 === 0) { kaydet(); }
        if (dur.uyku > 0 && Date.now() >= dur.uyku) { dur.uyku = 0; durdur(); return; }
        if (dur.sn >= dur.top) { if (dur.uyku === -1) { dur.uyku = 0; durdur(); } else { atla(1); } }
      }, 1000); yaz();
    }
    function atla(y) { var i = dur.kuyruk.indexOf(dur.p) + y; if (i < 0 || i >= dur.kuyruk.length) { durdur(); return; } yukle(dur.kuyruk[i], dur.calis || y > 0); }
    function yukle(p, oynat, sn) {
      dur.p = p; dur.sn = sn || 0; dur.top = sureSn(p); kapak.src = p.gorsel; ad.textContent = p.baslik; alt.textContent = p.dizi + " · " + p.no + ". bölüm";
      kok2.classList.toggle("pd4--kay", p.baslik.length > 34);
      ekleD.setAttribute("aria-pressed", kayitliMi("podcast.html?dizi=" + slug(p.dizi) + "&bolum=" + p.no) ? "true" : "false");
      kok2.hidden = false; document.documentElement.classList.add("pd4-acik"); onceki.disabled = dur.kuyruk.indexOf(p) <= 0; sonraki.disabled = dur.kuyruk.indexOf(p) >= dur.kuyruk.length - 1;
      if (oynat) { baslat(); } else { durdur(); } kaydet();
      if ("mediaSession" in navigator && window.MediaMetadata) { try { navigator.mediaSession.metadata = new window.MediaMetadata({ title: p.baslik, artist: p.dizi, album: "Milli Müdafaa Podcast", artwork: [{ src: p.gorsel, sizes: "512x512" }] }); [["play", baslat], ["pause", durdur], ["previoustrack", function () { atla(-1); }], ["nexttrack", function () { atla(1); }], ["seekbackward", function () { geri.click(); }], ["seekforward", function () { ileri.click(); }]].forEach(function (h) { navigator.mediaSession.setActionHandler(h[0], h[1]); }); } catch (e) { /* desteklenmiyor */ } }
    }
    document.addEventListener("keydown", function (e) {
      if (kok2.hidden || /INPUT|TEXTAREA|SELECT|BUTTON|A/.test((document.activeElement || {}).tagName || "") && !kok2.contains(document.activeElement)) { return; }
      if (e.key === " " && !e.target.closest("button")) { e.preventDefault(); oyn.click(); } else if (e.key === "Escape" && kok2.classList.contains("pd4--tam")) { kucult.click(); } else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && document.activeElement !== ilerle && document.activeElement !== sesR && !document.querySelector(".gl2, .dg4")) { (e.key === "ArrowLeft" ? geri : ileri).click(); }
    });
    document.addEventListener("click", function (e) { if (!e.target.closest(".pd4-sar")) { [uykuP, kuyrukP].forEach(function (x) { x.hidden = true; }); } });
    sesYaz();
    window.addEventListener("pagehide", kaydet);
    calar = {
      cal: function (p, liste) { if (liste) { dur.kuyruk = liste; } if (dur.p === p) { if (dur.calis) { durdur(); } else { baslat(); } return; } kok2.classList.remove("pd4--mini"); yukle(p, true); },
      geriYukle: function (o) { var p = D.podcast.filter(function (x) { return x.dizi === o.dizi && x.no === o.no; })[0]; if (!p) { return; } dur.kuyruk = D.podcast.filter(function (x) { return x.dizi === p.dizi; }); yukle(p, false, o.sn || 0); if (o.mini) { kok2.classList.add("pd4--mini"); } }
    };
    return calar;
  }
  function bolumSatir(p, n, liste) { var b = el("button", { type: "button", class: "pd3-oynat", "aria-label": p.baslik + " bölümünü dinle", "aria-pressed": "false" }, [ik("oynat")]); b.dataset.no = String(p.no) + p.dizi; b.addEventListener("click", function () { calarKur().cal(p, liste); });
    return el("li", { class: "pd3-satir" }, [el("span", { class: "pd3-satir__no rakam", text: String(n + 1) }), b, el("img", { src: p.gorsel, alt: "", loading: "lazy" }), el("span", { class: "pd3-satir__ad" }, [el("strong", { text: p.baslik }), el("span", { text: p.konuk })]), el("span", { class: "pd3-satir__dizi" }, [katEtiket(p.kategori), bag(p.dizi, "podcast.html?dizi=" + slug(p.dizi))]), el("span", { class: "pd3-satir__bilgi" }, [ik("kulaklik"), el("span", { text: M.kisaSayi(p.dinlenme) })]), el("span", { class: "pd3-satir__sure rakam", text: p.sure })]); }
  function diziKart(x) { return el("li", {}, [el("a", { class: "pd3-dizi", href: "podcast.html?dizi=" + x.slug }, [el("span", { class: "pd3-dizi__kapak" }, [el("img", { src: x.gorsel, alt: "" }), el("span", { class: "pd3-dizi__oynat", "aria-hidden": "true" }, [ik("oynat")])]), el("strong", { text: x.ad }), el("span", { text: x.bolumler.length + " bölüm · " + x.metin })]), katEtiket(x.kategori)]); }
  function listeyle(l) { return el("ol", { class: "pd3-liste" }, l.map(function (p, n) { return bolumSatir(p, n, l); })); }
  /* Göz at: her kategori kendi renginde görselli kutu */
  function gozAt(d) { return el("ul", { class: "pd4-gozat" }, S.podcastKategori.map(function (k, n) { var say = D.podcast.filter(function (p) { return p.kategori === k[0]; }).length, dz = d.filter(function (x) { return x.kategori === k[0]; })[0]; return el("li", { style: "--i:" + n }, [el("a", { class: "pd4-kutu", href: "podcast.html?kategori=" + k[0], "data-kat": k[0] }, [el("span", { class: "pd4-kutu__ad", text: k[1] }), el("span", { class: "pd4-kutu__alt", text: say ? say + " bölüm" : "Yakında" }), el("span", { class: "pd4-kutu__ikon" }, [ik(k[2])]), dz ? el("img", { class: "pd4-kutu__g", src: dz.gorsel, alt: "", loading: "lazy" }) : null])]); })); }
  function podcastSayfa(h) {
    var d = podDizileri(), tum = D.podcast.slice().sort(function (a, b) { return b.dinlenme - a.dinlenme; });
    /* Kategoriler: büyük kartlar (dizi yapısı yok) */
    var katlar = el("ul", { class: "pd5-katlar" }, S.podcastKategori.map(function (k, n) {
      var bl = D.podcast.filter(function (p) { return p.kategori === k[0]; }), dz = d.filter(function (x) { return x.kategori === k[0]; })[0];
      var g = dz ? dz.gorsel : demo(n + 3);
      var kart = el("li", { class: "pd5-kat", "data-kat": k[0] }, [el("img", { class: "pd5-kat__g", src: g, alt: "", loading: "lazy" }), el("span", { class: "pd5-kat__ikon" }, [ik(k[2])]), el("div", { class: "pd5-kat__govde" }, [el("h4", { class: "pd5-kat__ad" }, [bag(k[1], "podcast.html?kategori=" + k[0])]), el("p", { class: "pd5-kat__alt", text: k[3] }), el("span", { class: "pd5-kat__say rakam", text: bl.length ? bl.length + " bölüm" : "Yakında" })])]);
      if (bl.length) { var b = el("button", { type: "button", class: "pd5-kat__oynat", "aria-label": k[1] + " bölümlerini dinle" }, [ik("oynat")]); b.addEventListener("click", function () { calarKur().cal(bl[0], bl); }); kart.appendChild(b); }
      return kart;
    }));
    ekle(h,
      el("h3", { class: "pd3-bas" }, [ik("ara"), el("span", { text: "Kategoriler" })]), katlar,
      el("h3", { class: "pd3-bas" }, [ik("artis"), el("span", { text: "En çok dinlenenler" })]),
      listeyle(tum));
  }
  SAYFALAR.podcast = function () {
    var d = podDizileri();
    /* Kategori sayfası */
    if (P.get("kategori") !== null) {
      var k = podKat(P.get("kategori")); if (!k) { bulunamadi(); return; }
      ustAlan({ yol: [["Medya", "medya.html"], ["Podcast", "medya.html?bolum=podcast"], [k[1]]], etiket: "Podcast kategorisi", baslik: k[1], anahtar: "medya" });
      var kk = bolum("bolum--sayfa pd3-sayfa"), dz = d.filter(function (x) { return x.kategori === k[0]; }), bl = D.podcast.filter(function (p) { return p.kategori === k[0]; });
      ekle(kk, el("div", { class: "pd4-kat-bant", "data-kat": k[0] }, [el("span", { class: "pd4-kat-bant__ikon" }, [ik(k[2])]), el("div", {}, [el("p", { class: "pd4-kat-bant__ad", text: k[1] }), el("p", { class: "pd4-kat-bant__alt", text: k[3] + " · " + bl.length + " bölüm" })]), bl.length ? (function () { var b = el("button", { type: "button", class: "pd3-buyuk" }, [ik("oynat"), el("span", { text: "Hepsini dinle" })]); b.addEventListener("click", function () { calarKur().cal(bl[0], bl); }); return b; })() : null]));
      if (!bl.length) { ekle(kk, bos("Bu kategoride henüz bölüm yok. Yeni bölümler eklendikçe burada görünecek.")); }
      else { ekle(kk, el("h2", { class: "pd3-bas" }, [ik("kulaklik"), el("span", { text: "Bölümler" })]), listeyle(bl)); }
      zebra("Diğer kategoriler", "ara", [gozAt(d)]);
      return;
    }
    var x = d.filter(function (z) { return z.slug === P.get("dizi"); })[0];
    if (P.get("dizi") !== null && !x) { bulunamadi(); return; } if (!x) { x = d[0]; }
    ustAlan({ yol: [["Medya", "medya.html"], ["Podcast", "medya.html?bolum=podcast"], [x.ad]], etiket: "Podcast dizisi", baslik: x.ad, anahtar: "medya" });
    var kap = bolum("bolum--sayfa pd3-sayfa"), top = x.bolumler.reduce(function (t, p) { return t + parseInt(p.sure, 10); }, 0);
    var hepsi = el("button", { type: "button", class: "pd3-buyuk" }, [ik("oynat"), el("span", { text: "Dinlemeye başla" })]); hepsi.addEventListener("click", function () { calarKur().cal(x.bolumler[0], x.bolumler); });
    ekle(kap, el("div", { class: "pd3-ust" }, [el("img", { class: "pd3-ust__kapak", src: x.gorsel, alt: "" }), el("div", { class: "pd3-ust__govde" }, [el("p", { class: "pd3-ust__tur" }, [katEtiket(x.kategori)]), el("p", { class: "pd3-ust__ad", text: x.ad }), el("p", { class: "pd3-ust__metin", text: x.metin }), el("p", { class: "vd-kart__meta" }, [el("span", { text: "Milli Müdafaa" }), el("span", { text: x.bolumler.length + " bölüm" }), el("span", { text: "yaklaşık " + top + " dk" })]), el("div", { class: "pd3-ust__d" }, [hepsi, ikd("paylas", "Paylaş", function (dd) { paylasEt(x.ad, dd); })])])]),
      listeyle(x.bolumler));
    var istenen = Number(P.get("bolum")); if (istenen) { var bb = x.bolumler.filter(function (p) { return p.no === istenen; })[0]; if (bb) { window.setTimeout(function () { calarKur().cal(bb, x.bolumler); }, 50); } }
    zebra("Diğer programlar", "mikrofon", [el("ul", { class: "pd3-diziler" }, d.filter(function (z) { return z !== x; }).map(diziKart))]);
  };
  /* Çalar sayfalar arasında kalır: son dinlenen bölüm duraklatılmış halde geri gelir */
  (function () { var o = depoOku(POD, null); if (o && o.dizi && D.podcast) { window.setTimeout(function () { calarKur().geriYukle(o); }, 0); } })();

  /* İnfografik: liste ve kendi sayfası */
  function infografikSayfa(h) {
    var konu = "Tümü", goster = 8, alan = el("div", { class: "if2-izgara" }), daha = el("div", { class: "ev2-daha" });
    var cip = S.infografikKonu.map(function (k) { var d = el("button", { type: "button", class: "lk__cip", "aria-pressed": k === konu ? "true" : "false", text: k }); d.addEventListener("click", function () { konu = k; goster = 8; cip.forEach(function (x) { x.setAttribute("aria-pressed", x === d ? "true" : "false"); }); ciz(); }); return d; });
    function ciz() { var l = S.infografik.filter(function (i) { return konu === "Tümü" || i.konu === konu; }); alan.replaceChildren.apply(alan, l.slice(0, goster).map(function (i) { return el("a", { class: "if2-kart", href: "infografik.html?id=" + i.id }, [el("span", { class: "if2-kart__gorsel" }, [el("img", { src: i.gorsel, alt: "", loading: "lazy" })]), el("span", { class: "if2-kart__tarih" }, [ik("takvim"), el("span", { text: i.tarih })]), el("span", { class: "if2-kart__ad", text: i.baslik }), el("span", { class: "if2-kart__konu", text: i.konu })]); }));
      if (l.length > goster) { var d = el("button", { type: "button", class: "hap hap--ikon" }, [el("span", { text: "Daha fazla yükle" }), ik("asagi")]); d.addEventListener("click", function () { goster += 8; ciz(); }); daha.replaceChildren(d); } else { daha.replaceChildren(); } }
    ekle(h, el("div", { class: "lk et-serit" }, [el("div", { class: "lk__ic" }, [el("p", { class: "lk__ad", text: "Konu" }), el("div", { class: "lk__ray", role: "group", "aria-label": "Konu" }, cip)])]), alan, daha); ciz();
  }
  SAYFALAR.infografik = function () {
    var i = kimlikle(S.infografik); if (i === false) { return; } if (!i) { i = S.infografik[0]; }
    ustAlan({ yol: [["Medya", "medya.html"], ["İnfografik", "medya.html?bolum=infografik"], [i.baslik]], etiket: i.konu, baslik: i.baslik, anahtar: "medya" });
    var kap = bolum("bolum--sayfa if3-sayfa"), resim = el("img", { class: "if3__resim", src: i.gorsel, alt: i.baslik });

    var buyut = ikd("buyut", "Yakınlaştır", function (d) { var a = kutu.classList.toggle("if3__kutu--yakin"); d.setAttribute("aria-pressed", a ? "true" : "false"); d.setAttribute("data-ad", a ? "Uzaklaştır" : "Yakınlaştır"); });
    var kutu = el("figure", { class: "if3__kutu" }, [resim]);
    ekle(kap, el("div", { class: "if3" }, [el("div", { class: "if3__ust" }, [el("p", { class: "vd-kart__meta" }, [el("span", { text: i.tarih }), el("span", { text: "Kaynak: " + i.kaynak })]), el("div", { class: "if3__d" }, [ikd("paylas", "Paylaş", function (d) { paylasEt(i.baslik, d); }), el("a", { class: "ikd", href: i.gorsel, download: slug(i.baslik) + ".jpg", "aria-label": "İndir", "data-ad": "İndir" }, [ik("asagi")]), buyut])]), el("p", { class: "if3__ozet", text: i.ozet }), kutu, el("p", { class: "kaynak", text: "Kaynak: " + i.kaynak + ". Milli Müdafaa İnfografik." })]));
    zebra("Diğer infografikler", "grafik", [el("div", { class: "if2-izgara" }, S.infografik.filter(function (x) { return x !== i; }).slice(0, 4).map(function (x) { return el("a", { class: "if2-kart", href: "infografik.html?id=" + x.id }, [el("span", { class: "if2-kart__gorsel" }, [el("img", { src: x.gorsel, alt: "", loading: "lazy" })]), el("span", { class: "if2-kart__tarih" }, [ik("takvim"), el("span", { text: x.tarih })]), el("span", { class: "if2-kart__ad", text: x.baslik })]); }))], okBag("Tümü", "medya.html?bolum=infografik", "hap hap--kucuk hap--ikon"));
  };

  /* Foto Galeri: albüm listesi (öne çıkan, yapışkan kategori, araç satırı, kolaj kartlar) ve albüm detayı */
  function albumKart(g) {
    var url = "galeri.html?id=" + g.id, kd = ikd("yerimi", "Kaydet", function (d) { var x = kayitDegis({ url: url, baslik: g.baslik, tur: "Foto galeri", gorsel: g.gorseller[0], tarih: new Date().toISOString().slice(0, 10) }); d.setAttribute("aria-pressed", x ? "true" : "false"); }, "gl-kart__kaydet");
    kd.setAttribute("aria-pressed", kayitliMi(url) ? "true" : "false");
    return el("article", { class: "gl-kart" }, [el("div", { class: "gl-kart__kolaj" }, [el("img", { src: g.gorseller[0], alt: "", loading: "lazy" }), el("img", { src: g.gorseller[1], alt: "", loading: "lazy" }), el("img", { src: g.gorseller[2], alt: "", loading: "lazy" }), el("span", { class: "lcip lcip--kart" }, [ik("foto"), el("span", { text: g.kategori })]), el("span", { class: "gl-kart__adet rozet-cam" }, [ik("foto"), el("span", { text: g.adet + " fotoğraf" })]), kd]), el("div", { class: "gl-kart__govde" }, [el("h3", {}, [bag(g.baslik, url)]), el("p", { class: "vd-kart__meta" }, [el("span", { text: g.tarih }), el("span", { text: g.konum })])])]);
  }
  function galeriSayfa(h) {
    var kat = "Tümü", gor = "kare", sira = "yeni", alan = el("div"), sayac = el("p", { class: "et-sayi", "aria-live": "polite" });
    var one = S.albumler[0], yan = S.albumler.slice(1, 4);
    var cip = S.albumKat.map(function (k) { var d = el("button", { type: "button", class: "lk__cip", "aria-pressed": k === kat ? "true" : "false", text: k }); d.addEventListener("click", function () { kat = k; cip.forEach(function (x) { x.setAttribute("aria-pressed", x === d ? "true" : "false"); }); gecis(ciz); }); return d; });
    var gorD = [["kare", "Izgara", "foto"], ["liste", "Liste", "dosya"]].map(function (g) { var d = el("button", { type: "button", class: "et-gor", "aria-pressed": g[0] === gor ? "true" : "false" }, [ik(g[2]), el("span", { text: g[1] })]); d.addEventListener("click", function () { gor = g[0]; gorD.forEach(function (x) { x.setAttribute("aria-pressed", x === d ? "true" : "false"); }); ciz(); }); return d; });
    var siraSec = el("select", { class: "ev2-sec__kutu", "aria-label": "Sıralama" }, [["yeni", "En yeni"], ["cok", "En çok bakılan"], ["foto", "Fotoğraf sayısı"]].map(function (x) { return el("option", { value: x[0], text: x[1] }); }));
    siraSec.addEventListener("change", function () { sira = siraSec.value; ciz(); });
    function ciz() {
      var l = S.albumler.filter(function (g) { return kat === "Tümü" || g.kategori === kat; }).sort(function (a, b) { return sira === "cok" ? b.goruntulenme - a.goruntulenme : sira === "foto" ? b.adet - a.adet : 0; });
      sayac.replaceChildren(el("span", { class: "rakam", text: l.length + " albüm" }), el("span", { class: "lb__sayi-alt", text: " bu bölümde" }));
      alan.replaceChildren(l.length ? (gor === "kare" ? el("div", { class: "gl-izgara" }, l.map(albumKart)) : el("ul", { class: "gl-liste" }, l.map(function (g) { return el("li", {}, [el("a", { class: "gl-satir", href: "galeri.html?id=" + g.id }, [el("img", { src: g.gorseller[0], alt: "", loading: "lazy" }), el("span", { class: "gl-satir__ad" }, [el("strong", { text: g.baslik }), el("span", { text: g.kategori + " · " + g.tarih })]), el("span", { class: "gl-satir__adet" }, [ik("foto"), el("span", { text: g.adet })])])]); }))) : bos("Bu kategoride albüm yok."));
    }
    ekle(h,
      el("div", { class: "gl-one" }, [el("a", { class: "gl-one__buyuk", href: "galeri.html?id=" + one.id }, [el("img", { src: one.gorseller[0], alt: "" }), el("span", { class: "gl-one__metin" }, [el("span", { class: "lcip" }, [ik("foto"), el("span", { text: one.kategori + " · " + one.adet + " fotoğraf" })]), el("strong", { text: one.baslik }), el("span", { text: one.tarih })])]), el("div", { class: "gl-one__yan" }, yan.map(function (g) { return el("a", { class: "gl-one__kucuk", href: "galeri.html?id=" + g.id }, [el("img", { src: g.gorseller[0], alt: "", loading: "lazy" }), el("span", { class: "gl-one__metin" }, [el("span", { class: "gl-one__kat", text: g.kategori }), el("strong", { text: g.baslik })])]); }))]),
      el("div", { class: "lk et-serit" }, [el("div", { class: "lk__ic" }, [el("p", { class: "lk__ad", text: "Foto galeri" }), el("div", { class: "lk__ray", role: "group", "aria-label": "Kategori" }, cip)])]),
      el("div", { class: "ev2-arac" }, [sayac, el("div", { class: "ev2-arac__sec" }, [el("div", { class: "et-gorler", role: "group", "aria-label": "Görünüm" }, gorD), el("label", { class: "ev2-sec" }, [ik("sirala"), siraSec])])]), alan);
    ciz();
  }
  SAYFALAR.galeri = function () {
    var g = kimlikle(S.albumler); if (g === false) { return; } if (!g) { g = S.albumler[0]; }
    ustAlan({ yol: [["Medya", "medya.html"], ["Foto Galeri", "medya.html?bolum=foto-galeri"], [g.baslik]], etiket: g.kategori, baslik: g.baslik, anahtar: "medya" });
    var kap = bolum("bolum--sayfa gl2-sayfa"), n = 0, tum = []; for (var i = 0; i < g.adet; i += 1) { tum.push(g.gorseller[i % g.gorseller.length]); }
    var sayac = el("p", { class: "gl2-sayac rakam", "aria-live": "polite" }), buyuk = el("img", { class: "gl2-buyuk__img", src: tum[0], alt: g.baslik }), aciklama = el("figcaption", { class: "gl2-aciklama" });

    var izler = el("div", { class: "gl2-iz" }, tum.map(function (s, k) { var b = el("button", { type: "button", class: "gl2-iz__d", "aria-label": (k + 1) + ". fotoğraf" }, [el("img", { src: s, alt: "", loading: "lazy" })]); b.addEventListener("click", function () { git(k); }); return b; }));
    /* Fotoğraf değişimi sahnede olur: sayfa kaymaz, yalnız görsel yumuşakça değişir */
    function git(k) {
      n = (k + tum.length) % tum.length;
      buyuk.classList.remove("gl2-buyuk__img--gir"); void buyuk.offsetWidth; buyuk.src = tum[n]; if (!azHareket) { buyuk.classList.add("gl2-buyuk__img--gir"); }
      sayac.replaceChildren(el("span", { text: M.iki(n + 1) }), el("span", { class: "gl2-sayac__top", text: " / " + M.iki(tum.length) }));
      aciklama.replaceChildren(el("span", { text: g.konum + ", " + g.tarih + ". " + (n + 1) + ". kare." }), el("span", { class: "gl2-foto", text: "Fotoğraf: " + g.foto }));
      izler.querySelectorAll("button").forEach(function (b, z) { b.setAttribute("aria-current", z === n ? "true" : "false"); });
    }
    var geri = el("button", { type: "button", class: "sl__ok sl__ok--geri", "aria-label": "Önceki fotoğraf" }, [ik("sol")]), ileri = el("button", { type: "button", class: "sl__ok sl__ok--ileri", "aria-label": "Sonraki fotoğraf" }, [ik("sag")]);
    geri.addEventListener("click", function () { git(n - 1); }); ileri.addEventListener("click", function () { git(n + 1); });
    var sahne = el("figure", { class: "gl2-buyuk" }, [el("div", { class: "gl2-cerceve" }, [buyuk, sayac, geri, ileri, ikd("buyut", "Tam ekran", function () { tamEkran(sahne); }, "gl2-tam")]), aciklama]);
    var x0 = null; sahne.addEventListener("pointerdown", function (e) { x0 = e.clientX; }); sahne.addEventListener("pointerup", function (e) { if (x0 !== null && Math.abs(e.clientX - x0) > 40) { git(n + (e.clientX < x0 ? 1 : -1)); } x0 = null; });
    document.addEventListener("keydown", function (e) { if (/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "")) { return; } if (e.key === "ArrowLeft") { git(n - 1); } else if (e.key === "ArrowRight") { git(n + 1); } else if (e.key === "f" || e.key === "F") { tamEkran(sahne); } });
    var url = "galeri.html?id=" + g.id, kd = ikd("yerimi", "Kaydet", function (d) { var x = kayitDegis({ url: url, baslik: g.baslik, tur: "Foto galeri", gorsel: g.gorseller[0], tarih: new Date().toISOString().slice(0, 10) }); d.setAttribute("aria-pressed", x ? "true" : "false"); }); kd.setAttribute("aria-pressed", kayitliMi(url) ? "true" : "false");
    ekle(kap, el("div", { class: "gl2" }, [el("div", { class: "gl2-ana" }, [sahne, izler]), el("aside", { class: "gl2-yan" }, [el("p", { class: "lcip lcip--acik" }, [ik("foto"), el("span", { text: g.kategori })]), el("p", { class: "gl2-yan__ozet", text: g.baslik + ": " + g.adet + " karede " + g.konum + "'dan izlenimler." }), el("dl", { class: "gl2-yan__bilgi" }, [["takvim", "Tarih", g.tarih], ["konum", "Konum", g.konum], ["kisi", "Fotoğraf", g.foto], ["foto", "Kare", g.adet + " fotoğraf"]].map(function (r) { return el("div", {}, [ik(r[0]), el("dt", { text: r[1] }), el("dd", { text: r[2] })]); })), el("ul", { class: "gl2-etiket" }, ["Foto Galeri", g.kategori, g.konum].map(function (t) { return el("li", {}, [bag(t, "etiket.html?ad=" + encodeURIComponent(t))]); }))])]));
    zebra("Diğer galeriler", "foto", [el("div", { class: "gl-izgara" }, S.albumler.filter(function (x) { return x !== g; }).slice(0, 4).map(albumKart))], okBag("Tümü", "medya.html?bolum=foto-galeri", "hap hap--kucuk hap--ikon"));
    git(0);
  };
  function tamEkran(e) { if (document.fullscreenElement) { document.exitFullscreen(); } else if (e.requestFullscreen) { e.requestFullscreen().catch(function () { /* izin yok */ }); } }

  /* Dergi: kapak listesi ve online okuyucu */
  function dergiKapak(m, buyuk) { return el("div", { class: "dg-kapak" + (buyuk ? " dg-kapak--buyuk" : "") }, [el("img", { src: m.gorsel, alt: "" }), el("span", { class: "dg-kapak__ust" }, [el("span", { class: "dg-kapak__logo", text: "MİLLİ MÜDAFAA" }), el("span", { class: "dg-kapak__sayi", text: "Sayı " + m.sayi + " · " + m.ay })]), el("span", { class: "dg-kapak__konu", text: m.kapakKonu })]); }
  /* Dergi listesi: son sayı sahnesi (üç boyutlu dergi, kapak renginde ışık, büyük silik sayı numarası), altında dergi rafı arşivi */
  function dergiKart(m) { return el("a", { class: "dg-kart dg-kart--raf2", href: "dergi.html?id=" + m.id }, [dergiKapak(m), el("span", { class: "dg-kart__ad", text: "Sayı " + m.sayi }), el("span", { class: "dg-kart__alt", text: m.ay })]); }
  function dergiSayfa(h) {
    var son = S.dergiler[0];
    var kitap = el("a", { class: "dg5-kitap", href: "dergi.html?id=" + son.id, "aria-label": "Sayı " + son.sayi + " kapağı, dergiyi oku" }, [el("span", { class: "dg5-kitap__sirt", "aria-hidden": "true" }), el("span", { class: "dg5-kitap__yaprak", "aria-hidden": "true" }), dergiKapak(son, true)]);
    var sahne = el("div", { class: "dg5-sahne" }, [kitap]);
    if (!M.azHareket && window.matchMedia("(hover: hover)").matches) {
      sahne.addEventListener("pointermove", function (e) { var r = sahne.getBoundingClientRect(); sahne.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 18 + "deg"); sahne.style.setProperty("--rx", ((e.clientY - r.top) / r.height - 0.5) * -10 + "deg"); });
      sahne.addEventListener("pointerleave", function () { sahne.style.removeProperty("--ry"); sahne.style.removeProperty("--rx"); });
    }
    ekle(h,
      el("section", { class: "dg5", "aria-label": "Son sayı" }, [
        el("img", { class: "dg5__isik", src: son.gorsel, alt: "", "aria-hidden": "true" }),
        el("span", { class: "dg5__no rakam", "aria-hidden": "true", text: String(son.sayi) }),
        el("div", { class: "dg5__govde" }, [
          el("p", { class: "dg5__cip" }, [ik("dosya"), el("span", { text: "Son sayı · " + son.ay })]),
          el("p", { class: "dg5__ad", text: "Müdafaa Dergi" }),
          el("p", { class: "dg5__konu" }, [el("span", { text: "Kapak dosyası" }), el("strong", { text: son.kapakKonu })]),
          el("p", { class: "dg5__bilgi rakam", text: "Sayı " + son.sayi + " · " + son.sayfa + " sayfa" }),
          el("div", { class: "dg5__eylem" }, [el("a", { class: "dg3-oku", href: "dergi.html?id=" + son.id }, [ik("dosya"), el("span", { text: "Dergiyi oku" })]), el("a", { class: "hap hap--ikon", href: "#arsiv" }, [el("span", { text: "Arşive git" }), ik("asagi")])])
        ]),
        sahne
      ]),
      el("div", { class: "zb__bas dg3-arsiv-bas", id: "arsiv" }, [el("h2", { class: "zb__baslik" }, [ik("dosya"), el("span", { text: "Arşiv" })]), el("span", { class: "dg3-arsiv-bas__sayi rakam", text: (S.dergiler.length - 1) + " sayı" })]),
      el("div", { class: "dg-izgara dg-izgara--raf" }, S.dergiler.slice(1).map(dergiKart)));
  }
  /* Dergi okuyucu: kapalı dergi açılır, sayfalar köşeden kıvrılarak çevrilir.
     Masaüstünde çift sayfa (kapak sağda tek, arka kapak solda tek), mobilde tek sayfa */
  SAYFALAR.dergi = function () {
    var m = kimlikle(S.dergiler); if (m === false) { return; } if (!m) { m = S.dergiler[0]; }
    ustAlan({ yol: [["Medya", "medya.html"], ["Dergi", "medya.html?bolum=dergi"], ["Sayı " + m.sayi]], etiket: m.ay, baslik: "Müdafaa Dergi, sayı " + m.sayi, anahtar: "medya" });
    var kap = bolum("bolum--sayfa dg4-sayfa"), N = m.sayfa;
    var bolumAdi = function (s) { var a = m.icerik[0][0]; m.icerik.forEach(function (c) { if (s >= c[1]) { a = c[0]; } }); return a; };
    function sayfaEl(s) {
      if (!s) { return el("div", { class: "dg4-s dg4-s--bos" }); }
      if (s === 1) { var k = dergiKapak(m, true); k.classList.add("dg4-s", "dg4-s--kapak"); return k; }
      if (s === N) { return el("div", { class: "dg4-s dg4-s--arka" }, [el("span", { class: "dg-kapak__logo", text: "MİLLİ MÜDAFAA" }), el("span", { text: "millimudafaa.com" })]); }
      var c = m.icerik.filter(function (x) { return x[1] === s; })[0];
      return el("div", { class: "dg4-s" + (c ? " dg4-s--acilis" : "") + (s % 2 ? " dg4-s--sag" : " dg4-s--sol") }, [el("p", { class: "dg4-s__bolum", text: bolumAdi(s) }), c ? el("img", { class: "dg4-s__gorsel", src: demo(s + 2), alt: "", loading: "lazy" }) : null, el("p", { class: "dg4-s__bas", text: c ? c[0] : "Sayfa " + s }), el("p", { class: "dg4-s__metin", text: "Savunma sanayisinden derlenen bu sayfada " + bolumAdi(s).toLocaleLowerCase("tr") + " bölümünün yazıları yer alır. Sayfa içerikleri dergi dosyası yüklendiğinde buraya gelir." }), c ? null : el("img", { class: "dg4-s__kucuk", src: demo(s), alt: "", loading: "lazy" }), el("span", { class: "dg4-s__no rakam", text: String(s) })]);
    }
    var tek = window.matchMedia("(max-width: 47.99rem)").matches;
    /* Yayılımlar: [sol, sağ]; tek sayfada her sayfa bir adım */
    function yayilimlar() { if (tek) { var l = []; for (var s = 1; s <= N; s += 1) { l.push([0, s]); } return l; } var y = [[0, 1]]; for (var a = 2; a <= N; a += 2) { y.push([a, a + 1 <= N ? a + 1 : 0]); } return y; }
    var Y = yayilimlar(), idx = 0, calisiyor = false;
    function sayfadan(s) { for (var n = 0; n < Y.length; n += 1) { if (Y[n][0] === s || Y[n][1] === s) { return n; } } return 0; }
    var solY = el("div", { class: "dg4-yuva dg4-yuva--sol" }), sagY = el("div", { class: "dg4-yuva dg4-yuva--sag" });
    var kitap = el("div", { class: "dg4-kitap" + (tek ? " dg4-kitap--tek" : "") }, [solY, sagY]);
    var masa = el("div", { class: "dg4-masa" }, [kitap]);
    var sayac = el("span", { class: "dg3-sayac rakam", "aria-live": "polite" });
    var serit = el("div", { class: "dg4-serit", role: "group", "aria-label": "Sayfalar" });
    var izler = Y.map(function (y, n) { var b = el("button", { type: "button", class: "dg4-iz", "aria-label": (y[0] && y[1] ? y[0] + "–" + y[1] : (y[0] || y[1])) + ". sayfa" }, [el("span", { class: "dg4-iz__kagit" + (y[0] && y[1] ? " dg4-iz__kagit--cift" : "") }), el("span", { class: "dg4-iz__no rakam", text: y[0] && y[1] ? y[0] + "–" + y[1] : String(y[0] || y[1]) })]); b.addEventListener("click", function () { git(n); }); serit.appendChild(b); return b; });
    function yerlestir() {
      var y = Y[idx]; solY.replaceChildren(sayfaEl(y[0])); sagY.replaceChildren(sayfaEl(y[1]));
      kitap.classList.toggle("dg4-kitap--kapali", !tek && idx === 0); kitap.classList.toggle("dg4-kitap--son", !tek && idx === Y.length - 1 && !y[1]);
      sayac.textContent = (y[0] && y[1] ? y[0] + "–" + y[1] : String(y[0] || y[1])) + " / " + N;
      izler.forEach(function (b, n) { b.setAttribute("aria-current", n === idx ? "true" : "false"); });
      var b = izler[idx]; if (b) { serit.scrollTo({ left: b.offsetLeft - serit.clientWidth / 2 + b.offsetWidth / 2, behavior: M.azHareket ? "auto" : "smooth" }); }
      geriD.disabled = idx === 0; ileriD.disabled = idx === Y.length - 1;
      var ilk = y[1] || y[0]; adresGuncelle("sayfa", ilk > 1 ? String(ilk) : "");
    }
    /* Çevirme: yaprak omurga çevresinde döner; ön yüzde mevcut sayfa, arka yüzde gelen sayfa */
    function cevir(yon, hedef) {
      var yeni = hedef === undefined ? idx + yon : hedef; if (calisiyor || yeni < 0 || yeni >= Y.length || yeni === idx) { return; }
      yon = yeni > idx ? 1 : -1;
      if (M.azHareket || !kitap.animate) { idx = yeni; yerlestir(); return; }
      calisiyor = true;
      var eski = Y[idx], gelen = Y[yeni], yaprak, on, arka;
      if (tek) {
        if (yon > 0) { on = sayfaEl(eski[1]); arka = el("div", { class: "dg4-s dg4-s--arkayuz" }); sagY.replaceChildren(sayfaEl(gelen[1])); }
        else { on = el("div", { class: "dg4-s dg4-s--arkayuz" }); arka = sayfaEl(gelen[1]); }
      } else if (yon > 0) { on = sayfaEl(eski[1]); arka = sayfaEl(gelen[0]); sagY.replaceChildren(sayfaEl(gelen[1])); }
      else { on = sayfaEl(eski[0]); arka = sayfaEl(gelen[1]); solY.replaceChildren(sayfaEl(gelen[0])); }
      yaprak = el("div", { class: "dg4-yaprak dg4-yaprak--" + (yon > 0 || tek ? "sag" : "sol") }, [el("div", { class: "dg4-yaprak__yuz dg4-yaprak__yuz--on" }, [on, el("span", { class: "dg4-golge" })]), el("div", { class: "dg4-yaprak__yuz dg4-yaprak__yuz--arka" }, [arka, el("span", { class: "dg4-golge" })])]);
      kitap.appendChild(yaprak);
      if (!tek) { kitap.classList.toggle("dg4-kitap--kapali", yeni === 0); kitap.classList.toggle("dg4-kitap--son", yeni === Y.length - 1 && !gelen[1]); }
      var kare = tek ? (yon > 0 ? [{ transform: "rotateY(0deg)" }, { transform: "rotateY(-180deg)" }] : [{ transform: "rotateY(-180deg)" }, { transform: "rotateY(0deg)" }]) : (yon > 0 ? [{ transform: "rotateY(0deg)" }, { transform: "rotateY(-180deg)" }] : [{ transform: "rotateY(0deg)" }, { transform: "rotateY(180deg)" }]);
      var golge = yaprak.querySelectorAll(".dg4-golge");
      golge.forEach(function (g) { g.animate([{ opacity: 0 }, { opacity: 0.55 }, { opacity: 0 }], { duration: 750, easing: "ease-in-out" }); });
      var an = yaprak.animate(kare, { duration: 750, easing: "cubic-bezier(.45,.05,.25,1)", fill: "forwards" });
      an.onfinish = function () { yaprak.remove(); idx = yeni; yerlestir(); calisiyor = false; };
    }
    function git(n) { if (Math.abs(n - idx) <= 1) { cevir(0, n); } else { cevir(0, n); } }
    var geriD = ikd("onceki", "Önceki sayfa", function () { cevir(-1); }), ileriD = ikd("sonraki", "Sonraki sayfa", function () { cevir(1); });
    /* Sayfaya dokunma ve kaydırma: sağ yarı ileri, sol yarı geri; parmakla yana kaydırma */
    var bx = null;
    kitap.addEventListener("pointerdown", function (e) { bx = e.clientX; });
    kitap.addEventListener("pointerup", function (e) { if (bx === null) { return; } var dx = e.clientX - bx; bx = null; if (Math.abs(dx) > 40) { cevir(dx < 0 ? 1 : -1); return; } var r = kitap.getBoundingClientRect(); cevir(e.clientX > r.left + r.width / 2 ? 1 : -1); });
    var icerikM = el("div", { class: "dg4-ic", hidden: "" }, [el("p", { class: "pd4-panel__bas", text: "İçindekiler" }), el("ol", { class: "pd4-panel__liste" }, [["Kapak", 1]].concat(m.icerik).map(function (c) { var b = el("button", { type: "button" }, [el("span", { text: c[0] }), el("span", { class: "rakam dg4-ic__s", text: "s. " + c[1] })]); b.addEventListener("click", function () { icerikM.hidden = true; cevir(0, sayfadan(c[1])); }); return el("li", {}, [b]); }))]);
    var icD = ikd("kuyruk", "İçindekiler", function (d) { icerikM.hidden = !icerikM.hidden; d.setAttribute("aria-expanded", icerikM.hidden ? "false" : "true"); });
    var okuyucu = el("section", { class: "dg4", "aria-label": "Dergi okuyucu" });
    var yakin = ikd("ara", "Yakınlaştır", function (d) { var a = okuyucu.classList.toggle("dg4--yakin"); d.setAttribute("aria-pressed", a ? "true" : "false"); });
    ekle(okuyucu,
      el("div", { class: "dg3-ust dg4-ust" }, [el("span", { class: "dg3-ust__ad" }, [ik("dosya"), el("span", { text: "Sayı " + m.sayi + " · " + m.ay })]), sayac, el("div", { class: "dg3-ust__d" }, [geriD, ileriD, el("span", { class: "pd4-sar" }, [icD, icerikM]), yakin, ikd("buyut", "Tam ekran", function () { tamEkran(okuyucu); }), ikd("paylas", "Paylaş", function (d) { paylasEt("Müdafaa Dergi, sayı " + m.sayi, d); })])]),
      masa,
      el("div", { class: "dg4-alt" }, [serit]));
    document.addEventListener("keydown", function (e) { if (/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "")) { return; } if (e.key === "ArrowRight") { e.preventDefault(); cevir(1); } else if (e.key === "ArrowLeft") { e.preventDefault(); cevir(-1); } else if (e.key === "Escape") { icerikM.hidden = true; } });
    document.addEventListener("click", function (e) { if (!e.target.closest(".pd4-sar")) { icerikM.hidden = true; } });
    ekle(kap, okuyucu);
    idx = sayfadan(Math.max(1, Math.min(N, Number(P.get("sayfa")) || 1))); yerlestir();
    zebra("Diğer sayılar", "dosya", [el("div", { class: "dg-izgara dg-izgara--raf" }, S.dergiler.filter(function (x) { return x !== m; }).slice(0, 4).map(dergiKart))], okBag("Tümü", "medya.html?bolum=dergi", "hap hap--kucuk hap--ikon"));
  };

  /* E-bülten: konu, zaman, biçim seçimi ve canlı önizleme */
  function bultenSayfa(h) {
    var konular = ["gundem", "mikrofon"], zamanlar = ["Sabah"], bicim = "Kısa özet";
    var onizle = el("div", { class: "eb-onizle__govde" });
    function konuKart(k) { var d = el("button", { type: "button", class: "eb-konu", "aria-pressed": konular.indexOf(k[0]) !== -1 ? "true" : "false" }, [el("span", { class: "eb-konu__ikon" }, [ik(k[0])]), el("strong", { text: k[1] }), el("span", { text: k[2] }), el("span", { class: "eb-konu__tik", "aria-hidden": "true" }, [ik("tik")])]); d.addEventListener("click", function () { var i = konular.indexOf(k[0]); if (i === -1) { konular.push(k[0]); } else { konular.splice(i, 1); } d.setAttribute("aria-pressed", i === -1 ? "true" : "false"); yaz(); }); return d; }
    function zamanKart(z) { var d = el("button", { type: "button", class: "eb-zaman", "aria-pressed": zamanlar.indexOf(z[1]) !== -1 ? "true" : "false" }, [ik(z[0]), el("strong", { text: z[1] }), el("span", { class: "rakam", text: z[2] }), el("span", { class: "eb-zaman__alt", text: z[3] }), el("span", { class: "eb-konu__tik", "aria-hidden": "true" }, [ik("tik")])]); d.addEventListener("click", function () { var i = zamanlar.indexOf(z[1]); if (i === -1) { zamanlar.push(z[1]); } else { zamanlar.splice(i, 1); } d.setAttribute("aria-pressed", i === -1 ? "true" : "false"); yaz(); }); return d; }
    var bicimD = ["Kısa özet", "Ayrıntılı"].map(function (b) { var d = el("button", { type: "button", class: "et-gor", "aria-pressed": b === bicim ? "true" : "false" }, [ik(b === "Kısa özet" ? "dosya" : "gundem"), el("span", { text: b })]); d.addEventListener("click", function () { bicim = b; bicimD.forEach(function (x) { x.setAttribute("aria-pressed", x === d ? "true" : "false"); }); yaz(); }); return d; });
    var eposta = el("input", { type: "email", id: "eb-eposta", class: "eb-eposta", placeholder: "ornek@eposta.com", maxlength: "120", autocomplete: "email", "aria-label": "E-posta adresin", required: "" });
    var uyeH = M.hesap && M.hesap.oku(); if (uyeH) { eposta.value = uyeH.eposta; if (uyeH.bulten && uyeH.bulten.konular && uyeH.bulten.konular.length) { konular = uyeH.bulten.konular.slice(); } }
    /* Bülten dili: açılır liste yerine dil kartları; henüz açılmayan diller "Yakında" ile kapalı durur */
    var dilSecili = "TR", dil = el("div", { class: "eb3-dil-ray", role: "radiogroup", "aria-label": "Bülten dili" }, D.diller.map(function (d) { var b = el("button", { type: "button", class: "eb3-dil", role: "radio", "aria-checked": d.kod === dilSecili ? "true" : "false", disabled: d.etkin ? null : "" }, [el("span", { class: "eb3-dil__kod", text: d.kod }), el("span", { class: "eb3-dil__ad", text: d.ad, lang: d.kod.toLowerCase() }), d.etkin ? null : el("span", { class: "eb3-dil__yakin", text: "Yakında" })]); b.addEventListener("click", function () { dilSecili = d.kod; dil.querySelectorAll(".eb3-dil").forEach(function (x) { x.setAttribute("aria-checked", x === b ? "true" : "false"); }); }); return b; }));
    var onay = el("input", { type: "checkbox", id: "eb-onay", required: "" }), durum = el("p", { class: "eb-durum", role: "status" });
    var gonder = el("button", { type: "submit", class: "pd3-buyuk" }, [ik("zarf"), el("span", { text: "Aboneliği başlat" })]);
    function yaz() {
      var secK = S.bultenKonu.filter(function (k) { return konular.indexOf(k[0]) !== -1; });
      onizle.replaceChildren(el("div", { class: "eb-posta__ust" }, [el("span", { class: "dg-kapak__logo", text: "MİLLİ MÜDAFAA" }), el("span", { class: "eb-posta__zaman", text: (zamanlar[0] || "Sabah") + " bülteni" })]),
        el("p", { class: "eb-posta__bas", text: secK.length ? "Bugün seçtiğin " + secK.length + " konuda öne çıkanlar" : "Konu seçmedin; en az bir konu seç." }),
        el("ul", { class: "eb-posta__liste" }, secK.map(function (k, n) { var h0 = HABERLER[n * 3 % HABERLER.length]; return el("li", {}, [el("span", { class: "eb-posta__ikon" }, [ik(k[0])]), el("span", { class: "eb-posta__metin" }, [el("strong", { text: k[1] }), el("span", { text: h0.baslik }), bicim === "Ayrıntılı" ? el("span", { class: "eb-posta__uzun", text: h0.ozet || "Ayrıntılı biçimde her başlığın altında kısa bir özet paragrafı yer alır." }) : null])]); })),
        el("p", { class: "eb-posta__alt", text: "Gönderim: " + (zamanlar.length ? zamanlar.join(", ") : "seçilmedi") + " · Biçim: " + bicim + " · Aboneliğinden istediğin zaman ayrılabilirsin." }));
    }
    /* Sihirbaz: üstte adım çubuğu, ortada tek adımın paneli, altta bilgi satırı ve Geri / Devam */
    var bicimKart = function (b) { var d = el("button", { type: "button", class: "eb-konu eb3-secim", "aria-pressed": b[0] === bicim ? "true" : "false" }, [el("span", { class: "eb-konu__ikon" }, [ik(b[1])]), el("strong", { text: b[0] }), el("span", { text: b[2] }), el("span", { class: "eb-konu__tik", "aria-hidden": "true" }, [ik("tik")])]); d.addEventListener("click", function () { bicim = b[0]; d.parentNode.querySelectorAll(".eb3-secim").forEach(function (x) { x.setAttribute("aria-pressed", x === d ? "true" : "false"); }); yaz(); durumYaz(); }); return d; };
    var ADIM = [
      { ad: "Konular", alt: "İlgi alanı", ikon: "gundem", soru: "Hangi konulardan haber almak istiyorsun?", ipucu: "Bir ya da birkaç konu seç; bülteni seçtiklerine göre hazırlarız.", govde: function () { return el("div", { class: "eb3-izgara" }, S.bultenKonu.map(konuKart)); }, gecerli: function () { return konular.length > 0; } },
      { ad: "Zaman", alt: "Gönderim", ikon: "saat", soru: "Bülten ne zaman gelsin?", ipucu: "Birden fazla zaman seçebilirsin; örneğin sabah ve haftalık.", govde: function () { return el("div", { class: "eb3-izgara" }, S.bultenZaman.map(zamanKart)); }, gecerli: function () { return zamanlar.length > 0; } },
      { ad: "Biçim", alt: "Okuma tercihi", ikon: "dosya", soru: "Nasıl okumak istersin?", ipucu: "Kısa özet birkaç dakikada okunur; ayrıntılıda her başlığın altında bir paragraf yer alır.", govde: function () { return el("div", { class: "eb3-govde-cift" }, [el("div", { class: "eb3-izgara eb3-izgara--iki" }, [["Kısa özet", "dosya", "Başlık ve tek cümle"], ["Ayrıntılı", "gundem", "Başlık ve kısa paragraf"]].map(bicimKart)), el("div", { class: "eb3-dil-grup" }, [el("p", { class: "eb3-dil-grup__bas" }, [ik("dunya"), el("span", { text: "Bülten dili" })]), dil])]); }, gecerli: function () { return true; } },
      { ad: "E-posta", alt: "Abonelik", ikon: "zarf", soru: "Bülten hangi adrese gelsin?", ipucu: "Adresine bir doğrulama bağlantısı göndeririz; abonelik bağlantıya tıklayınca başlar.", govde: function () {
        /* Son adım: bitmiş bülten bir e-posta olarak ortada; alıcı adresi e-postanın Kime satırına yazılır */
        var bugun = new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
        return el("div", { class: "eb3-posta" }, [
          el("div", { class: "eb3-posta__pencere" }, [
            el("dl", { class: "eb3-posta__bas" }, [
              el("div", { class: "eb3-posta__satir" }, [el("dt", { text: "Kimden" }), el("dd", {}, [el("span", { class: "eb3-posta__gonderen", "aria-hidden": "true" }, [ik("asker")]), el("span", {}, [el("strong", { text: "Milli Müdafaa Bülten" }), el("span", { class: "eb3-posta__adres", text: " bulten@millimudafaa.com" })])])]),
              el("div", { class: "eb3-posta__satir eb3-posta__satir--kime" }, [el("dt", {}, [el("label", { for: "eb-eposta", text: "Kime" })]), el("dd", {}, [eposta])]),
              el("div", { class: "eb3-posta__satir" }, [el("dt", { text: "Konu" }), el("dd", { class: "eb3-posta__konu", text: "Sabah bülteni · " + bugun })])
            ]),
            el("div", { class: "eb3-posta__govde" }, [onizle])
          ]),
          el("div", { class: "eb3-posta__alt" }, [el("label", { class: "eb-onay", for: "eb-onay" }, [onay, el("span", {}, [el("span", { text: "Aydınlatma Metni'ni okudum. " }), bag("Metni aç", "metin.html?s=aydinlatma-metni")])]), gonder, durum])
        ]);
      }, gecerli: function () { return true; } }
    ];
    var adim = 0, ust = el("ol", { class: "eb3-adimlar" }), panelK = el("div", { class: "eb3-panel", "aria-live": "polite" });
    var ipucu = el("p", { class: "eb3-ipucu" }), geriD = el("button", { type: "button", class: "eb3-geri" }, [ik("sol"), el("span", { text: "Geri" })]), devamD = el("button", { type: "button", class: "eb3-devam" }, [el("span", { text: "Devam" }), ik("sag")]);
    var adimD = ADIM.map(function (a, n) { var b = el("button", { type: "button", class: "eb3-adim" }, [el("span", { class: "eb3-adim__no" }, [el("span", { class: "rakam", text: String(n + 1) }), ik("tik")]), el("span", { class: "eb3-adim__metin" }, [el("strong", { text: a.ad }), el("span", { text: a.alt })])]); b.addEventListener("click", function () { if (n < adim) { git(n, -1); } }); ust.appendChild(el("li", { class: "eb3-adimlar__oge" }, [b])); return b; });
    var govdeler = ADIM.map(function (a) { return a.govde(); });
    function durumYaz() {
      adimD.forEach(function (b, n) { b.dataset.durum = n === adim ? "acik" : n < adim ? "tamam" : "bekliyor"; b.disabled = n > adim; if (n === adim) { b.setAttribute("aria-current", "step"); } else { b.removeAttribute("aria-current"); } });
      ust.style.setProperty("--ilerleme", (adim / (ADIM.length - 1) * 100) + "%");
      ipucu.replaceChildren(ik("bilgi"), el("span", { text: ADIM[adim].ipucu }));
      geriD.disabled = adim === 0; devamD.hidden = adim === ADIM.length - 1; devamD.disabled = !ADIM[adim].gecerli();
    }
    function panelCiz(yon) {
      var a = ADIM[adim];
      panelK.replaceChildren(el("div", { class: "eb3-panel__ic" + (yon ? " eb3-panel__ic--" + (yon > 0 ? "ileri" : "geri") : "") }, [el("div", { class: "eb3-panel__bas" }, [el("span", { class: "eb3-panel__ikon" }, [ik(a.ikon)]), el("h3", { class: "eb3-panel__soru", text: a.soru }), el("span", { class: "eb3-panel__adim rakam", text: "Adım " + (adim + 1) + " / " + ADIM.length })]), govdeler[adim]]));
      durumYaz();
    }
    function git(n, yon) { adim = n; panelCiz(yon); var u = document.querySelector(".ust"), y = formEl.getBoundingClientRect().top + window.scrollY - (u ? u.offsetHeight : 0) - 16; if (window.scrollY > y) { window.scrollTo({ top: y, behavior: M.azHareket ? "auto" : "smooth" }); } }
    geriD.addEventListener("click", function () { if (adim > 0) { git(adim - 1, -1); } });
    devamD.addEventListener("click", function () { if (ADIM[adim].gecerli() && adim < ADIM.length - 1) { git(adim + 1, 1); } });
    /* Seçim değişince Devam düğmesi güncellenir */
    var eskiYaz = yaz; yaz = function () { eskiYaz(); if (adimD.length) { durumYaz(); } };
    var formEl = el("form", { class: "eb-form eb3", novalidate: "" }, [ust, panelK, el("div", { class: "eb3-alt" }, [el("div", { class: "eb3-alt__metin" }, [ipucu, el("p", { class: "eb3-not" }, [ik("tik"), el("span", { text: "Seçimlerine göre yalnızca ilgini çekenleri göndeririz." })])]), el("div", { class: "eb3-alt__d" }, [geriD, devamD])])]);
    panelCiz(0);
    formEl.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!konular.length) { durum.textContent = "En az bir konu seç."; return; }
      if (!zamanlar.length) { durum.textContent = "En az bir gönderim zamanı seç."; return; }
      if (!eposta.checkValidity() || !eposta.value.trim()) { durum.textContent = "Geçerli bir e-posta adresi yaz."; eposta.focus(); return; }
      if (!onay.checked) { durum.textContent = "Devam etmek için Aydınlatma Metni'ni onayla."; return; }
      durum.textContent = "Neredeyse tamam: " + eposta.value.trim() + " adresine doğrulama bağlantısı gönderilecek. Bağlantıya tıklayınca abonelik başlar."; durum.classList.add("eb-durum--tamam"); formEl.classList.add("eb3--tamam"); if (M.hesap && M.hesap.girisli()) { M.hesap.guncelle(function (hh) { hh.bulten = { abone: true, konular: konular.slice(), zamanlar: zamanlar.slice(), bicim: bicim, siklik: zamanlar.join(", ") }; }); durum.textContent += " Tercihlerin hesabına da kaydedildi; Hesabım > Bülten sekmesinden değiştirebilirsin."; } adimD.forEach(function (b) { b.dataset.durum = "tamam"; }); ust.style.setProperty("--ilerleme", "100%");
    });
    ekle(h,
      el("div", { class: "eb-ust" }, [el("img", { class: "eb-ust__fon", src: "assets/foto/hangar-anadolu.jpg", alt: "" }), el("div", { class: "eb-ust__ic" }, [el("span", { class: "on-yan__ikon" }, [ik("zarf")]), el("h3", { class: "on-yan__bas", text: "Sektör seçtiğin saatte e-postanda" }), el("p", { class: "on-yan__alt", text: "Konularını ve saatini seç; gündem, yeni envanter kayıtları, etkinlikler ve veriler kısa ya da ayrıntılı biçimde gelsin. Abone olmak için üye olman gerekmez." })])]),
      formEl,
      el("h3", { class: "pd3-bas" }, [ik("bilgi"), el("span", { text: "Nasıl çalışır" })]),
      el("ol", { class: "eb-adim" }, [["zarf", "Abone ol", "Konunu, saatini ve e-postanı seç."], ["kilit", "E-postanı doğrula", "Gelen bağlantıya tıkla; abonelik başlasın."], ["disli", "İstediğin zaman değiştir", "Her bültenin altındaki bağlantıyla tercihini değiştir ya da ayrıl."]].map(function (x, n) { return el("li", { class: "eb-adim__oge" }, [el("span", { class: "on-adim__no rakam", text: String(n + 1) }), ik(x[0]), el("strong", { text: x[1] }), el("span", { text: x[2] })]); })),
      el("h3", { class: "pd3-bas" }, [ik("takvim"), el("span", { text: "Geçmiş bültenler" })]),
      /* Geçmiş bültenler: Basın Bültenleri listesiyle aynı satır tasarımı */
      el("ul", { class: "bt-liste eb-arsiv" }, S.gundem.ozetArsiv.map(function (o, n) { var g = String(o.ust).split(" "), tur = ["Sabah bülteni", "Akşam bülteni", "Haftalık derleme"][n % 3]; return el("li", {}, [el("a", { class: "bt-satir", href: "gundem.html?bolum=gunun-ozeti" }, [el("span", { class: "bt-satir__tarih" }, [el("span", { class: "bt-satir__gun rakam", text: g[0] }), el("span", { class: "bt-satir__ay", text: g.slice(1).join(" ") })]), el("span", { class: "bt-satir__logo", "aria-hidden": "true" }, [ik("zarf")]), el("span", { class: "bt-satir__govde" }, [el("span", { class: "bt-satir__baslik", text: HABERLER[n].baslik }), el("span", { class: "bt-satir__kurum", text: tur + ", 5 başlık, " + (n % 2 ? "ayrıntılı" : "kısa özet") })]), el("span", { class: "bt-satir__etiket", text: "E-bülten" }), el("span", { class: "bt-satir__ok", "aria-hidden": "true" }, [ik("sag")])])]); })));
    yaz();
  }

  /* Medya ana sayfası ve bölümleri */
  SAYFALAR.medya = function () {
    var bol = P.get("bolum"); if (bol === "kisa-video") { window.location.replace("medya.html?bolum=video"); return; }
    I.sekmeliSayfa("medya", [
      B("Vitrin", function (h) {
        var dz = podDizileri();
        ekle(h,
          raf("Videolar", "oynat", VIDEOLAR.slice(0, 8).map(function (v) { return videoKart(v); }), false, okBag("Tümü", "medya.html?bolum=video", "hap hap--kucuk hap--ikon")),
          raf("Kısa videolar", "telefon", S.dikeyVideo.map(function (v) { return videoKart({ id: v.id, baslik: v.baslik, gorsel: v.gorsel, sure: v.sure, izlenme: v.izlenme, raf: "Kısa video", dikey: true }); }), true),
          raf("Podcast", "mikrofon", dz.map(function (x) { return el("a", { class: "pd3-dizi", href: "podcast.html?dizi=" + x.slug }, [el("span", { class: "pd3-dizi__kapak" }, [el("img", { src: x.gorsel, alt: "" })]), el("strong", { text: x.ad }), el("span", { text: x.bolumler.length + " bölüm" })]); }), false, okBag("Tümü", "medya.html?bolum=podcast", "hap hap--kucuk hap--ikon")),
          raf("İnfografik", "grafik", S.infografik.slice(0, 6).map(function (i) { return el("a", { class: "if2-kart", href: "infografik.html?id=" + i.id }, [el("span", { class: "if2-kart__gorsel" }, [el("img", { src: i.gorsel, alt: "", loading: "lazy" })]), el("span", { class: "if2-kart__ad", text: i.baslik })]); }), false, okBag("Tümü", "medya.html?bolum=infografik", "hap hap--kucuk hap--ikon")),
          raf("Foto Galeri", "foto", S.albumler.slice(0, 6).map(albumKart), false, okBag("Tümü", "medya.html?bolum=foto-galeri", "hap hap--kucuk hap--ikon")),
          raf("Dergi", "dosya", S.dergiler.slice(0, 6).map(function (m) { return el("a", { class: "dg-kart dg-kart--raf", href: "dergi.html?id=" + m.id }, [dergiKapak(m), el("span", { class: "dg-kart__ad", text: "Sayı " + m.sayi })]); }), false, okBag("Tümü", "medya.html?bolum=dergi", "hap hap--kucuk hap--ikon")),
          el("a", { class: "ev2-dunya", href: "medya.html?bolum=bulten" }, [el("span", { class: "ev2-dunya__ikon" }, [ik("zarf")]), el("span", { class: "ev2-dunya__metin" }, [el("strong", { text: "E-bülten" }), el("span", { text: "Konularını ve saatini seç; sektör e-postanda." })]), ik("sag")]));
      }),
      B("Video", videoSayfa, "video"), B("Podcast", podcastSayfa), B("İnfografik", infografikSayfa), B("Foto Galeri", galeriSayfa), B("Dergi", dergiSayfa), B("Bülten", bultenSayfa)
    ]);
  };
  /* ═════════ MÜDAFAA AKADEMİ: ROTA ═════════
     Akademi bir eğitim kurumu değil, sektöre giriş rehberi. Sayfa kullanıcıyı bulunduğu noktadan sektöre
     götüren bir güzergâh gibi okunur. Gerçek kurum ve program adları kullanılır; bu kurumlara tarih,
     kontenjan ya da rakam atfedilmez (tarih alanı "Tarih duyurulacak" olarak kalır). */
  var AK = (function () {
    var bugun = new Date(); bugun.setHours(12, 0, 0, 0);
    function gunSonra(n) { var d = new Date(bugun); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
    var KONUM = [
      ["lise", "Lise", "akademi", "assets/foto/demo-10.jpg", "Bölüm seçmeden önce sektörü tanı"],
      ["uni12", "Üniversite 1-2", "dosya", "assets/foto/demo-04.jpg", "Temel programlar ve takımlar"],
      ["uni34", "Üniversite 3-4", "hedef", "assets/foto/hangar-kizilelma.jpg", "Staj ve uzmanlaşma"],
      ["mezun", "Yeni mezun", "canta", "assets/foto/hangar-altay.jpg", "İlk iş ve lisansüstü"],
      ["yurtdisi", "Yurt dışındayım", "dunya", "assets/foto/hangar-anadolu.jpg", "Uzaktan katılım ve dönüş"]
    ];
    var KURUM = [
      { id: "ssb", ad: "Savunma Sanayii Başkanlığı", kisa: "SSB", tur: "Kamu", url: "https://www.ssb.gov.tr", metin: "Savunma sanayisinin tedarik ve geliştirme makamı; üniversite öğrencilerine ve yeni mezunlara yönelik programlar yürütür." },
      { id: "tubitak", ad: "TÜBİTAK", kisa: "TB", tur: "Kamu", url: "https://www.tubitak.gov.tr", metin: "Bilim insanı destek programları ve araştırma bursları." },
      { id: "t3", ad: "TEKNOFEST / T3 Vakfı", kisa: "T3", tur: "Vakıf ve dernek", url: "https://www.teknofest.org", metin: "Teknoloji yarışmaları ve öğrenci takımları için destek." },
      { id: "aselsan", ad: "ASELSAN Akademi", kisa: "AS", tur: "Firma akademisi", url: "https://www.aselsan.com", metin: "Elektronik ve haberleşme alanında staj ve yetenek programları." },
      { id: "tusas", ad: "TUSAŞ Akademi", kisa: "TA", tur: "Firma akademisi", url: "https://www.tusas.com", metin: "Havacılık ve uzay alanında staj ve mühendislik programları." },
      { id: "roketsan", ad: "ROKETSAN Akademi", kisa: "RS", tur: "Firma akademisi", url: "https://www.roketsan.com.tr", metin: "Roket ve füze sistemleri alanında staj ve gelişim programları." },
      { id: "msu", ad: "Millî Savunma Üniversitesi", kisa: "MSÜ", tur: "Askerî okul", url: "https://www.msu.edu.tr", metin: "Askerî eğitim veren yükseköğretim kurumu." },
      { id: "odtu", ad: "ODTÜ", kisa: "OD", tur: "Üniversite", url: "https://www.metu.edu.tr", metin: "Mühendislik bölümleri ve savunma alanındaki araştırma merkezleri." },
      { id: "itu", ad: "İTÜ", kisa: "İT", tur: "Üniversite", url: "https://www.itu.edu.tr", metin: "Havacılık, gemi ve elektronik mühendisliği bölümleri." },
      { id: "ornek-vakif", ad: "Örnek Savunma Vakfı", kisa: "ÖV", tur: "Vakıf ve dernek", url: "", metin: "Öğrencilere burs ve mentor desteği sağlayan vakıf." }
    ];
    function kurum(id) { return KURUM.filter(function (k) { return k.id === id; })[0]; }
    /* Fırsatlar: gerçek kurum programlarında tarih null (duyurulacak); taslak adlı fırsatlarda tarih vardır */
    var FIRSAT = [
      { id: "ss101", ad: "Savunma Sanayii 101", kurum: "ssb", tur: "Program", kimler: ["uni12"], kimlerMetin: "Lisans 1. ve 2. sınıf", son: null, ozet: "Savunma sanayisini, kurumlarını ve kariyer yollarını tanıtan program." },
      { id: "ss401", ad: "Savunma Sanayii 401", kurum: "ssb", tur: "Program", kimler: ["uni34"], kimlerMetin: "Lisans 3. ve 4. sınıf", son: null, ozet: "Sanayiyle birlikte yürütülen proje ve uygulama odaklı program." },
      { id: "ss402", ad: "Savunma Sanayii 402", kurum: "ssb", tur: "Program", kimler: ["uni34"], kimlerMetin: "Lisans 3. ve 4. sınıf", son: null, ozet: "401'in devamı niteliğinde, uzmanlaşma odaklı program." },
      { id: "kalfa", ad: "KALFA", kurum: "ssb", tur: "Program", kimler: ["mezun"], kimlerMetin: "Yeni mezunlar", son: null, ozet: "Yeni mezunları savunma sanayisiyle buluşturan program." },
      { id: "bideb-yl", ad: "Lisansüstü burs programları", kurum: "tubitak", tur: "Burs", kimler: ["mezun", "yurtdisi"], kimlerMetin: "Yüksek lisans ve doktora", son: null, ozet: "Bilim insanı destek programları kapsamındaki lisansüstü burslar." },
      { id: "teknofest", ad: "TEKNOFEST teknoloji yarışmaları", kurum: "t3", tur: "Yarışma", kimler: ["lise", "uni12", "uni34"], kimlerMetin: "Lise ve üniversite takımları", son: null, ozet: "Roket, İHA, su altı ve yazılım kategorilerinde takım yarışmaları." },
      { id: "as-staj", ad: "Uzun dönem staj", kurum: "aselsan", tur: "Staj", kimler: ["uni34"], kimlerMetin: "Lisans 3. ve 4. sınıf", son: null, ozet: "Mühendislik birimlerinde dönem boyunca staj." },
      { id: "tu-staj", ad: "Yaz stajı", kurum: "tusas", tur: "Staj", kimler: ["uni12", "uni34"], kimlerMetin: "Lisans 2. sınıf ve üzeri", son: null, ozet: "Havacılık projelerinde yaz dönemi stajı." },
      { id: "rs-yetenek", ad: "Yetenek programı", kurum: "roketsan", tur: "Program", kimler: ["uni34", "mezun"], kimlerMetin: "Son sınıf ve yeni mezun", son: null, ozet: "Yeni mezun mühendisler için gelişim programı." },
      { id: "o-lise", ad: "Örnek Lise Bilim Kampı", kurum: "ornek-vakif", tur: "Program", kimler: ["lise"], kimlerMetin: "Lise öğrencileri", son: gunSonra(12), ozet: "Bir hafta boyunca atölye, laboratuvar ve sanayi ziyareti." },
      { id: "o-burs", ad: "Örnek Mühendislik Bursu", kurum: "ornek-vakif", tur: "Burs", kimler: ["uni12", "uni34"], kimlerMetin: "Mühendislik öğrencileri", son: gunSonra(27), ozet: "Akademik başarıya dayalı burs ve mentor eşleşmesi." },
      { id: "o-uzaktan", ad: "Örnek Uzaktan Staj", kurum: "ornek-vakif", tur: "Staj", kimler: ["yurtdisi", "uni34"], kimlerMetin: "Yurt dışındaki öğrenciler", son: gunSonra(41), ozet: "Yurt dışından katılınabilen, proje temelli uzaktan staj." },
      { id: "o-donus", ad: "Örnek Dönüş Mentorluğu", kurum: "ornek-vakif", tur: "Program", kimler: ["yurtdisi", "mezun"], kimlerMetin: "Yurt dışında okuyan ya da çalışanlar", son: gunSonra(63), ozet: "Türkiye'ye dönüş planı yapanlar için mentor eşleşmesi." },
      { id: "o-tasarim", ad: "Örnek Tasarım Yarışması", kurum: "ornek-vakif", tur: "Yarışma", kimler: ["uni12", "uni34", "lise"], kimlerMetin: "Öğrenci takımları", son: gunSonra(-6), ozet: "Kavramsal tasarım yarışması; bu dönemin başvurusu kapandı." }
    ];
    FIRSAT.forEach(function (f) { f.url = "detay.html?tur=program&id=" + f.id; });
    var ROTA = {
      lise: [["akademi", "Sektörü tanı", "Meslek Atlası'nda hangi mesleğin hangi ürüne dokunduğunu gör.", []], ["hedef", "Bir yarışmaya katıl", "Lise kategorilerinde takımla yarış; ilk proje deneyimini kazan.", ["teknofest", "o-tasarim"]], ["takvim", "Yaz kampına başvur", "Atölye ve sanayi ziyaretleriyle bir hafta geçir.", ["o-lise"]], ["dosya", "Bölümünü seç", "Hangi bölümün hangi mesleğe açıldığını Meslek Atlası'ndan izle.", []]],
      uni12: [["dosya", "Temeli at", "Savunma Sanayii 101 ile sektörün kurumlarını ve yollarını tanı.", ["ss101"]], ["asker", "Takıma katıl", "Öğrenci takımlarında ilk sistemini birlikte kur.", ["teknofest"]], ["hedef", "Yarış", "Takımınla yarışmaya başvur; proje dosyanı hazırla.", ["teknofest", "o-tasarim"]], ["canta", "İlk stajını yap", "Yaz stajlarıyla bir projenin içinden geç.", ["tu-staj"]], ["zarf", "Bursunu ara", "Mühendislik burslarını ve mentor programlarını takip et.", ["o-burs"]]],
      uni34: [["dosya", "Uzmanlaş", "Savunma Sanayii 401 ile sanayiyle proje yürüt.", ["ss401"]], ["grafik", "Derinleş", "Savunma Sanayii 402 ile alanında uzmanlaş.", ["ss402"]], ["canta", "Uzun dönem staj", "Firma akademilerinde dönem boyunca çalış.", ["as-staj", "tu-staj"]], ["hedef", "Yetenek programına başvur", "Son sınıfta mezuniyet sonrası programlara başvur.", ["rs-yetenek"]], ["zarf", "Bursunu sürdür", "Burs ve mentor desteğini yenile.", ["o-burs"]]],
      mezun: [["canta", "KALFA", "Yeni mezunları sektörle buluşturan programa başvur.", ["kalfa"]], ["akademi", "Lisansüstü", "Bilim insanı destek programlarıyla yüksek lisans ve doktora.", ["bideb-yl"]], ["firmalar", "Yeni mezun programları", "Firma akademilerinin gelişim programlarına başvur.", ["rs-yetenek"]], ["kisi", "Mentor bul", "Sektörde çalışanlarla eşleş, mülakata hazırlan.", ["o-donus"]]],
      yurtdisi: [["dunya", "Uzaktan katıl", "Yurt dışından katılınabilen staj ve projelere başvur.", ["o-uzaktan"]], ["akademi", "Araştırmanı sürdür", "Lisansüstü burslar ve araştırmacı programlarını incele.", ["bideb-yl"]], ["kisi", "Dönüş mentorluğu", "Dönüş planın için mentorla eşleş.", ["o-donus"]], ["ev", "Dönüş yolunu çiz", "Türkiye'deki stajlar ve yeni mezun programları.", ["kalfa"]]]
    };
    var BOLUM = { "Havacılık ve uzay mühendisi": ["Uçak mühendisliği", "Uzay mühendisliği", "Makine mühendisliği"], "Elektronik ve haberleşme mühendisi": ["Elektrik-elektronik mühendisliği", "Haberleşme mühendisliği", "Fizik"], "Yazılım mühendisi": ["Bilgisayar mühendisliği", "Yazılım mühendisliği", "Matematik"], "Makine mühendisi": ["Makine mühendisliği", "Mekatronik mühendisliği"], "Gemi inşa mühendisi": ["Gemi inşaatı ve gemi makineleri mühendisliği", "Makine mühendisliği"], "Malzeme mühendisi": ["Metalurji ve malzeme mühendisliği", "Kimya mühendisliği", "Fizik"], "Test mühendisi": ["Elektrik-elektronik mühendisliği", "Makine mühendisliği", "Uçak mühendisliği"], "Tedarik ve program uzmanı": ["Endüstri mühendisliği", "İşletme", "Uluslararası ilişkiler"] };
    var GUN = { "Havacılık ve uzay mühendisi": "Sabah rüzgâr tüneli verisine bakar, öğleden sonra yapı ekibiyle ağırlık hedefini konuşur.", "Elektronik ve haberleşme mühendisi": "Güne test sonuçlarıyla başlar, devre kartı revizyonunu laboratuvarda dener.", "Yazılım mühendisi": "Görev bilgisayarı kodunu gözden geçirir, simülatörde yeni sürümü çalıştırır.", "Makine mühendisi": "Güç grubu tasarımını günceller, prototip atölyesinde montajı izler.", "Gemi inşa mühendisi": "Blok üretimini tersanede denetler, donatım planını günceller.", "Malzeme mühendisi": "Zırh numunelerinin test sonuçlarını inceler, yeni kompozit tarifini dener.", "Test mühendisi": "Test planını hazırlar, sahada ölçüm alır ve raporu yazar.", "Tedarik ve program uzmanı": "Alt yüklenici takvimini izler, sözleşme toplantısına hazırlanır." };
    var KAMPUS = [["Ankara", 39.93, 32.86, 6], ["İstanbul", 41.01, 28.98, 7], ["İzmir", 38.42, 27.14, 3], ["Eskişehir", 39.78, 30.52, 2], ["Konya", 37.87, 32.48, 2], ["Kayseri", 38.73, 35.48, 2], ["Trabzon", 41.0, 39.72, 1], ["Erzurum", 39.9, 41.27, 1], ["Gaziantep", 37.07, 37.38, 1], ["Samsun", 41.29, 36.33, 1]];
    var DIS = [["DEU", "Almanya", 3], ["USA", "Amerika Birleşik Devletleri", 4], ["GBR", "Birleşik Krallık", 2], ["NLD", "Hollanda", 1], ["CAN", "Kanada", 1], ["FRA", "Fransa", 1], ["ITA", "İtalya", 1], ["AUS", "Avustralya", 1]];
    var TAKIM_EK = [["Roket", "hedef", ["Yarışma finalisti", "Ulusal üçüncülük"], true], ["İHA", "insansiz", ["Yarışma finalisti"], false], ["Su altı", "deniz", ["Ulusal ikincilik"], true], ["Model uydu", "uzay", ["Yarışma finalisti"], false], ["İnsansız kara aracı", "kara", [], true], ["Yazılım", "dosya", ["Ulusal birincilik"], false]];
    var takimlar = S.akademi.takimlar.map(function (t, n) { var e = TAKIM_EK[n % TAKIM_EK.length]; return { id: n + 1, ad: t.baslik, gorsel: demo(n + 4), alan: e[0], ikon: e[1], rozet: e[2], sponsor: e[3], uni: "Örnek Üniversitesi", uye: 12 + (n + 1) * 3, kurulus: 2015 + n, url: "detay.html?tur=takim&id=" + (n + 1) }; });
    function kalanGun(f) { if (!f.son) { return null; } return Math.round((new Date(f.son + "T12:00:00") - bugun) / 86400000); }
    return { KONUM: KONUM, KURUM: KURUM, kurum: kurum, FIRSAT: FIRSAT, ROTA: ROTA, BOLUM: BOLUM, GUN: GUN, KAMPUS: KAMPUS, DIS: DIS, takimlar: takimlar, kalanGun: kalanGun };
  })();
  S.formlar.takim = { giris: "Takımını vitrine eklemek için bilgileri gönder; editör ekibi danışmanla iletişime geçer.", alanlar: [["takim", "Takım adı", "text", 80, true], ["uni", "Üniversite", "text", 120, true], ["alan", "Alan", "select", ["Roket", "İHA", "Su altı", "Model uydu", "İnsansız kara aracı", "Yazılım", "Diğer"], true], ["ad", "Adın soyadın", "text", 80, true], ["eposta", "E-posta", "email", 120, true], ["sponsor", "Sponsor arıyor musunuz?", "select", ["Evet", "Hayır"], false]], dugme: "Takımı gönder", basari: "Takımın alındı; editör ekibi danışmanınla iletişime geçecek." };
  var AK_KONUM_ANAHTAR = "mm-akademi-konum";
  function akKonum() { var k = depoOku(AK_KONUM_ANAHTAR, ""); return AK.KONUM.some(function (x) { return x[0] === k; }) ? k : ""; }
  function akKurumLogo(k, cls) { return el("span", { class: "ak-logo " + (cls || ""), "aria-hidden": "true", text: k ? k.kisa : "?" }); }
  function akSayac(f) {
    var g = AK.kalanGun(f);
    if (g === null) { return el("span", { class: "ak-sayac ak-sayac--bekle" }, [ik("takvim"), el("span", { text: "Tarih duyurulacak" })]); }
    if (g < 0) { return el("span", { class: "ak-sayac ak-sayac--gecti" }, [ik("saat"), el("span", { text: "Başvuru kapandı" })]); }
    return el("span", { class: "ak-sayac" + (g <= 14 ? " ak-sayac--yakin" : "") }, [el("strong", { class: "rakam", text: String(g) }), el("span", { text: g === 0 ? "bugün son" : "gün kaldı" })]);
  }
  function akTakip(f) {
    var HK2 = M.hesap, url = f.url, d = el("button", { type: "button", class: "ak-takip" });
    function yaz() { var v = HK2 && HK2.takipte(url); d.setAttribute("aria-pressed", v ? "true" : "false"); d.setAttribute("aria-label", (v ? "Takibi bırak: " : "Takip et: ") + f.ad); d.replaceChildren(ik(v ? "tik" : "zil"), el("span", { text: v ? "Takipte" : "Takip et" })); }
    d.addEventListener("click", function () { if (!HK2) { return; } if (!HK2.girisli()) { window.location.href = "giris.html?neden=takip&donus=" + encodeURIComponent(window.location.pathname.split("/").pop() + window.location.search); return; } HK2.takipDegis({ url: url, ad: f.ad, tur: "Program", ikon: "akademi" }); yaz(); });
    yaz(); return d;
  }
  function akResmi(f) { var k = AK.kurum(f.kurum); return k && k.url ? el("a", { class: "ak-resmi", href: k.url, target: "_blank", rel: "noopener noreferrer" }, [el("span", { text: "Resmî başvuru sayfası" }), ik("sag")]) : el("a", { class: "ak-resmi", href: "akademi.html?kurum=" + f.kurum }, [el("span", { text: "Kurum sayfası" }), ik("sag")]); }
  function akFirsatSatir(f) {
    var k = AK.kurum(f.kurum), g = AK.kalanGun(f);
    return el("li", { class: "ak-f" + (g !== null && g < 0 ? " ak-f--gecti" : "") }, [
      akKurumLogo(k),
      el("div", { class: "ak-f__govde" }, [el("span", { class: "ak-f__tur", text: f.tur + " · " + (k ? k.ad : "") }), el("a", { class: "ak-f__ad", href: f.url, text: f.ad }), el("span", { class: "ak-f__kim" }, [ik("kisi"), el("span", { text: f.kimlerMetin })])]),
      akSayac(f),
      el("div", { class: "ak-f__eylem" }, [akResmi(f), akTakip(f)])
    ]);
  }
  function akSirala(l) { return l.slice().sort(function (a, b) { var x = AK.kalanGun(a), y = AK.kalanGun(b); var ka = x === null ? 1000 : x < 0 ? 5000 - x : x, kb = y === null ? 1000 : y < 0 ? 5000 - y : y; return ka - kb; }); }
  function akBas(ikonAd, metin, alt, ek) { return el("div", { class: "ak-bas" }, [el("div", {}, [el("h2", { class: "ak-bas__ad" }, [ik(ikonAd), el("span", { text: metin })]), alt ? el("p", { class: "ak-bas__alt", text: alt }) : null]), ek || null]); }
  /* Türkiye ve dünya haritası (dunya.js verisinden), noktalarla */
  function akHarita(tur, noktalar, tikla) {
    var DN = window.MM_DUNYA; if (!DN) { return el("div", { class: "ak-harita ak-harita--yok" }); }
    var svgNS = "http://www.w3.org/2000/svg", svg = document.createElementNS(svgNS, "svg");
    var vb = tur === "tr" ? [(25.5 + 180) * DN.olcek, (DN.ust - 42.4) * DN.olcek, 19.5 * DN.olcek, 7.0 * DN.olcek] : [0, 8, DN.gen, DN.yuk - 40];
    svg.setAttribute("viewBox", vb.join(" ")); svg.setAttribute("class", "ak-harita__svg"); svg.setAttribute("aria-hidden", "true");
    Object.keys(DN.ulkeler).forEach(function (iso) { if (tur === "tr" && ["TUR", "GRC", "BGR", "GEO", "ARM", "IRN", "IRQ", "SYR", "CYP", "AZE"].indexOf(iso) === -1) { return; } var p = document.createElementNS(svgNS, "path"); p.setAttribute("d", DN.ulkeler[iso][1]); p.setAttribute("class", "ak-harita__ulke" + (iso === "TUR" ? " ak-harita__ulke--tr" : "") + (noktalar.some(function (n) { return n.iso === iso; }) ? " ak-harita__ulke--secili" : "")); svg.appendChild(p); });
    var kutu = el("div", { class: "ak-harita ak-harita--" + tur }, []); kutu.appendChild(svg);
    noktalar.forEach(function (n) {
      var x, y; if (n.lat !== undefined) { x = (n.lon + 180) * DN.olcek; y = (DN.ust - n.lat) * DN.olcek; } else { var d = DN.ulkeler[n.iso]; if (!d) { return; } var s = d[1].match(/-?\d+(\.\d+)?/g).map(Number), xs = s.filter(function (v, i) { return i % 2 === 0; }), ys = s.filter(function (v, i) { return i % 2 === 1; }); x = (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2; y = (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2; }
      var b = el("button", { type: "button", class: "ak-nokta", "aria-label": n.ad + (n.sayi ? ", " + n.sayi : ""), title: n.ad }, [el("span", { class: "ak-nokta__ic" })]);
      b.style.left = ((x - vb[0]) / vb[2] * 100).toFixed(2) + "%"; b.style.top = ((y - vb[1]) / vb[3] * 100).toFixed(2) + "%"; b.style.setProperty("--s", String(Math.min(1.8, 0.8 + (n.sayi || 1) * 0.15)));
      if (tikla) { b.addEventListener("click", function () { kutu.querySelectorAll(".ak-nokta").forEach(function (z) { z.setAttribute("aria-pressed", z === b ? "true" : "false"); }); tikla(n); }); }
      kutu.appendChild(b);
    });
    return kutu;
  }
  var AK_ALT = { "programlar-ve-burslar": 1, "ss-sozlugu": 1, "kampus-temsilcileri": 1, "yurt-disindaki-gencler": 1 };
  var AK_CAPA = { "meslek-atlasi": "ak-atlas", "ogrenci-takimlari-vitrini": "ak-takimlar", "ogren": "ak-ogren" };
  SAYFALAR.akademi = function () {
    var bol = P.get("bolum") || "";
    if (P.get("kurum")) { akKurumSayfa(P.get("kurum")); return; }
    if (AK_ALT[bol]) { ({ "programlar-ve-burslar": akProgramlar, "ss-sozlugu": akSozluk, "kampus-temsilcileri": akKampus, "yurt-disindaki-gencler": akYurtdisi })[bol](); return; }
    var lh = ustAlan({ yol: [["Müdafaa Akademi"]], etiket: "Müdafaa Akademi", baslik: "Sektöre giden rota", metin: "Savunma sektörüne giden yolun bağımsız rehberi.", anahtar: "akademi" });
    (lh.querySelector(".lh__ust") || lh.querySelector(".lh__ic")).appendChild(el("p", { class: "ak-resmi-degil" }, [ik("bilgi"), el("span", { text: "Resmî kurum değildir; programların sahibi ilgili kurumlardır." })]));
    var konum = akKonum(), kap = bolum("bolum--sayfa ak-sayfa");
    /* 2. Neredesin? */
    var secici = el("div", { class: "ak-secici", role: "radiogroup", "aria-label": "Neredesin?" });
    var seciciKap = el("section", { class: "ak-nerede", id: "ak-nerede" }, [el("h2", { class: "ak-nerede__bas" }, [ik("konum"), el("span", { text: "Neredesin?" })]), secici]);
    var dugmeler = AK.KONUM.map(function (k) {
      var b = el("button", { type: "button", class: "ak-k", role: "radio", "aria-checked": k[0] === konum ? "true" : "false" }, [el("img", { class: "ak-k__g", src: k[3], alt: "", loading: "lazy" }), el("span", { class: "ak-k__ikon" }, [ik(k[2])]), el("span", { class: "ak-k__metin" }, [el("strong", { text: k[1] }), el("span", { text: k[4] })])]);
      b.addEventListener("click", function () { konum = konum === k[0] ? "" : k[0]; depoYaz(AK_KONUM_ANAHTAR, konum); dugmeler.forEach(function (x, i) { x.setAttribute("aria-checked", AK.KONUM[i][0] === konum ? "true" : "false"); }); gecis(yenile); });
      secici.appendChild(b); return b;
    });
    /* Kaydırınca ince sabit şerit */
    var serit = el("div", { class: "ak-serit", "aria-hidden": "true" }, [el("div", { class: "kap ak-serit__ic" }, AK.KONUM.map(function (k) { var b = el("button", { type: "button", class: "ak-serit__d", tabindex: "-1" }, [ik(k[2]), el("span", { text: k[1] })]); b.dataset.k = k[0]; b.addEventListener("click", function () { dugmeler[AK.KONUM.indexOf(k)].click(); }); return b; }))]);
    document.body.appendChild(serit);
    var acik = false, bk = 0; function olc() { bk = 0; var r = seciciKap.getBoundingClientRect(), u = document.querySelector(".ust"), g = r.bottom < (u ? u.getBoundingClientRect().bottom : 0) && kap.getBoundingClientRect().bottom > 200; if (g !== acik) { acik = g; serit.classList.toggle("ak-serit--acik", g); serit.setAttribute("aria-hidden", g ? "false" : "true"); serit.querySelectorAll("button").forEach(function (x) { x.tabIndex = g ? 0 : -1; }); } }
    window.addEventListener("scroll", function () { if (!bk) { bk = window.requestAnimationFrame(olc); } }, { passive: true });
    /* 3. Yol haritası + 4. Fırsat takvimi (seçime göre) */
    var rotaKap = el("section", { class: "ak-rota-kap", id: "ak-rota" }), takvimKap = el("section", { class: "ak-takvim-kap", id: "ak-firsat" });
    var turSec = "Tümü", banaUygun = false;
    function rotaCiz() {
      if (!konum) { rotaKap.replaceChildren(akBas("git", "Yol haritan", "Bulunduğun noktayı seç; sana uygun duraklar burada sıralansın."), el("div", { class: "ak-rota-bos" }, [el("span", { class: "ak-rota-bos__cizgi", "aria-hidden": "true" }), el("p", { text: "Yukarıdan bir başlangıç noktası seç." })])); return; }
      var k = AK.KONUM.filter(function (x) { return x[0] === konum; })[0], duraklar = AK.ROTA[konum], acilan = el("div", { class: "ak-durak-ic", "aria-live": "polite" }), secili = -1;
      var ol = el("ol", { class: "ak-rota" }, duraklar.map(function (d, n) {
        var fl = d[3].map(function (id) { return AK.FIRSAT.filter(function (f) { return f.id === id; })[0]; }).filter(Boolean), acikSay = fl.filter(function (f) { var g = AK.kalanGun(f); return g === null || g >= 0; }).length;
        var b = el("button", { type: "button", class: "ak-durak", "aria-expanded": "false", "aria-controls": "ak-durak-ic" }, [el("span", { class: "ak-durak__no rakam", text: String(n + 1) }), el("span", { class: "ak-durak__ikon" }, [ik(d[0])]), el("strong", { class: "ak-durak__ad", text: d[1] }), el("span", { class: "ak-durak__metin", text: d[2] }), el("span", { class: "ak-durak__say", text: acikSay ? acikSay + " başvuru" : "Hazırlık adımı" })]);
        var li = el("li", { class: "ak-rota__oge" }, [b]);
        b.addEventListener("click", function () {
          var y = window.scrollY; secili = secili === n ? -1 : n;
          ol.querySelectorAll(".ak-durak").forEach(function (x, i) { x.setAttribute("aria-expanded", i === secili ? "true" : "false"); });
          if (secili === -1) { acilan.replaceChildren(); acilan.hidden = true; } else {
            acilan.hidden = false; acilan.replaceChildren(el("p", { class: "ak-durak-ic__bas" }, [el("strong", { text: (n + 1) + ". durak: " + d[1] }), el("span", { text: " · bu adımda başvurabileceklerin" })]), fl.length ? el("ul", { class: "ak-f-liste ak-f-liste--sik" }, fl.map(akFirsatSatir)) : el("p", { class: "ak-durak-ic__bos" }, [el("span", { text: "Bu adım bir başvuru değil, bir hazırlık. " }), bag("Meslek Atlası'na git", "#ak-atlas")]));
            if (window.matchMedia("(max-width: 63.99rem)").matches) { li.appendChild(acilan); } else { ol.insertAdjacentElement("afterend", acilan); }
          }
          window.scrollTo(0, y);
        });
        return li;
      }));
      acilan.id = "ak-durak-ic"; acilan.hidden = true;
      rotaKap.replaceChildren(akBas("git", "Yol haritan: " + k[1], duraklar.length + " durak. Durağa dokun; o adımın programları altında açılsın."), el("div", { class: "ak-rota-sahne" }, [ol]), acilan);
    }
    function takvimCiz() {
      var turler = ["Tümü", "Program", "Burs", "Staj", "Yarışma"];
      var cipler = el("div", { class: "ak-cipler", role: "group", "aria-label": "Fırsat türü" }, turler.map(function (t) { var b = el("button", { type: "button", class: "lk__cip", "aria-pressed": t === turSec ? "true" : "false", text: t }); b.addEventListener("click", function () { turSec = t; gecis(takvimCiz); }); return b; }));
      var anahtar = el("input", { type: "checkbox", id: "ak-uygun" }); anahtar.checked = banaUygun; anahtar.disabled = !konum;
      anahtar.addEventListener("change", function () { banaUygun = anahtar.checked; gecis(takvimCiz); });
      var l = AK.FIRSAT.filter(function (f) { return (turSec === "Tümü" || f.tur === turSec) && (!banaUygun || !konum || f.kimler.indexOf(konum) !== -1); });
      takvimKap.replaceChildren(akBas("takvim", "Fırsat takvimi", "Program, burs, staj ve yarışmalar; son başvurusu yaklaşan üstte.", okBag("Tümünü gör", "akademi.html?bolum=programlar-ve-burslar", "hap hap--kucuk hap--ikon")),
        el("div", { class: "ak-suz" }, [cipler, el("label", { class: "uy-anahtar ak-uygun", for: "ak-uygun" }, [anahtar, el("span", { class: "uy-anahtar__ray", "aria-hidden": "true" }), el("span", {}, [el("strong", { text: "Yalnızca bana uygun olanlar" }), el("span", { text: konum ? AK.KONUM.filter(function (x) { return x[0] === konum; })[0][1] : "Önce Neredesin? seç" })])])]),
        l.length ? el("ul", { class: "ak-f-liste" }, akSirala(l).map(akFirsatSatir)) : el("div", { class: "uy-bos" }, [el("span", { class: "uy-bos__ikon" }, [ik("suzgec")]), el("p", { class: "uy-bos__bas", text: "Bu süzgeçte fırsat yok" }), el("p", { text: "Türü değiştir ya da \"bana uygun\" süzgecini kapat." })]));
    }
    var mobilCubuk = el("a", { class: "ak-mobil-cubuk", href: "#ak-firsat" });
    function cubukYaz() { var n = AK.FIRSAT.filter(function (f) { var g = AK.kalanGun(f); return (!konum || f.kimler.indexOf(konum) !== -1) && (g === null || g >= 0); }).length; mobilCubuk.replaceChildren(ik("hedef"), el("span", { text: konum ? "Bana uygun fırsatlar" : "Açık fırsatlar" }), el("strong", { class: "rakam", text: String(n) })); }
    function yenile() { rotaCiz(); takvimCiz(); cubukYaz(); serit.querySelectorAll(".ak-serit__d").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.k === konum ? "true" : "false"); }); }
    document.body.appendChild(mobilCubuk);
    ekle(kap, seciciKap, rotaKap, takvimKap); yenile();
    /* 5. Meslek Atlası */
    zebra("Meslek Atlası", "akademi", [akAtlas(), el("div", { class: "ak-meslekler" }, S.akademi.meslekler.map(function (m, n) { return el("a", { class: "ak-meslek", href: "detay.html?tur=meslek&id=" + (n + 1) }, [el("img", { src: demo(n + 3), alt: "", loading: "lazy" }), el("span", { class: "ak-meslek__ikon" }, [ik(m[0])]), el("span", { class: "ak-meslek__govde" }, [el("strong", { text: m[1] }), el("span", { text: AK.GUN[m[1]] || m[2] })])]); }))]);
    kok.lastElementChild.id = "ak-atlas";
    /* 6. Kurum ve akademi rehberi */
    var kTur = "Tümü", kIzgara = el("div", { class: "ak-kurumlar" });
    function kCiz() { kIzgara.replaceChildren.apply(kIzgara, AK.KURUM.filter(function (k) { return kTur === "Tümü" || k.tur === kTur; }).map(function (k) { var n = AK.FIRSAT.filter(function (f) { var g = AK.kalanGun(f); return f.kurum === k.id && (g === null || g >= 0); }).length; return el("a", { class: "ak-kurum", href: "akademi.html?kurum=" + k.id }, [akKurumLogo(k, "ak-logo--buyuk"), el("span", { class: "ak-kurum__tur", text: k.tur }), el("strong", { class: "ak-kurum__ad", text: k.ad }), el("span", { class: "ak-kurum__say" }, [el("span", { class: "rakam", text: String(n) }), el("span", { text: " açık program" })])]); })); }
    var kCip = ["Tümü", "Kamu", "Firma akademisi", "Üniversite", "Askerî okul", "Vakıf ve dernek"].map(function (t) { var b = el("button", { type: "button", class: "lk__cip", "aria-pressed": t === kTur ? "true" : "false", text: t }); b.addEventListener("click", function () { kTur = t; kCip.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); gecis(kCiz); }); return b; });
    kCiz(); zebra("Kurum ve akademi rehberi", "firmalar", [el("div", { class: "ak-cipler ak-cipler--kaydir", role: "group", "aria-label": "Kurum türü" }, kCip), kIzgara]);
    /* 7. Öğrenci Takımları Vitrini (koyu bant) */
    var tk = bolum("bolum--sayfa ak-takim-bant"); tk.parentNode.id = "ak-takimlar";
    ekle(tk, akBas("asker", "Öğrenci Takımları Vitrini", "Takımını tanıt, yarışmalara hazırlan, sponsor bul.", okBag("Takımını öner", "detay.html?tur=takim&id=oner", "hap hap--kucuk hap--ikon")), el("div", { class: "ak-takimlar" }, AK.takimlar.map(akTakimKart)));
    /* 8. Öğren rafı */
    var raf = [].concat(S.akademi.sozluk.slice(0, 3).map(function (t, n) { return el("a", { class: "ak-raf__k ak-raf__k--terim", href: "akademi.html?bolum=ss-sozlugu#t-" + slug(t[0]) }, [el("span", { class: "ak-raf__tur" }, [ik("dosya"), el("span", { text: "Sözlük" })]), el("strong", { class: "ak-raf__terim", text: t[0] }), el("span", { class: "ak-raf__metin", text: t[1] })]); }),
      D.kisaVideo.slice(0, 3).map(function (v, n) { return el("a", { class: "ak-raf__k", href: "video.html?id=v" + (n + 1) }, [el("img", { src: v.gorsel || demo(n + 2), alt: "", loading: "lazy" }), el("span", { class: "rozet-cam ak-raf__rozet" }, [ik("oynat"), el("span", { class: "rakam", text: v.sure })]), el("span", { class: "ak-raf__tur" }, [ik("oynat"), el("span", { text: "60 saniyede" })]), el("strong", { text: v.baslik })]); }),
      D.dosyalar.slice(0, 2).map(function (d, n) { return el("a", { class: "ak-raf__k", href: "dosya.html?id=d" + (n + 1) }, [el("img", { src: demo(n + 8), alt: "", loading: "lazy" }), el("span", { class: "ak-raf__tur" }, [ik("dosya"), el("span", { text: "Dosya" })]), el("strong", { text: d.baslik })]); }),
      [el("a", { class: "ak-raf__k", href: "podcast.html?kategori=kariyer-akademi-ve-tarih" }, [el("img", { src: demo(11), alt: "", loading: "lazy" }), el("span", { class: "rozet-cam ak-raf__rozet" }, [ik("kulaklik"), el("span", { text: "Dinle" })]), el("span", { class: "ak-raf__tur" }, [ik("mikrofon"), el("span", { text: "Podcast" })]), el("strong", { text: "Kariyer ve akademi bölümleri" })])]);
    zebra("Öğren", "oynat", [el("div", { class: "ak-raf" }, raf)], okBag("SS Sözlüğü", "akademi.html?bolum=ss-sozlugu", "hap hap--kucuk hap--ikon"));
    kok.lastElementChild.id = "ak-ogren";
    /* 9. Kampüs ve dünya */
    var kd = bolum("bolum--sayfa ak-kd");
    ekle(kd, el("div", { class: "ak-kd__izgara" }, [
      el("a", { class: "ak-pano", href: "akademi.html?bolum=kampus-temsilcileri" }, [el("span", { class: "ak-pano__bas" }, [ik("akademi"), el("strong", { text: "Kampüs Temsilcileri" })]), akHarita("tr", AK.KAMPUS.map(function (c) { return { ad: c[0], lat: c[1], lon: c[2], sayi: c[3] }; })), el("span", { class: "ak-pano__alt" }, [el("span", { text: AK.KAMPUS.length + " şehirde temsilci" }), ik("sag")])]),
      el("a", { class: "ak-pano", href: "akademi.html?bolum=yurt-disindaki-gencler" }, [el("span", { class: "ak-pano__bas" }, [ik("dunya"), el("strong", { text: "Yurt Dışındaki Gençler" })]), akHarita("dunya", AK.DIS.map(function (c) { return { iso: c[0], ad: c[1], sayi: c[2] }; })), el("span", { class: "ak-pano__alt" }, [el("span", { text: AK.DIS.length + " ülkeden katılım" }), ik("sag")])])
    ]));
    if (AK_CAPA[bol]) { window.setTimeout(function () { var h = document.getElementById(AK_CAPA[bol]); if (h) { h.scrollIntoView(); } }, 60); }
  };
  function akTakimKart(t) { return el("a", { class: "ak-takim", href: t.url }, [el("span", { class: "ak-takim__g" }, [el("img", { src: t.gorsel, alt: "", loading: "lazy" }), t.sponsor ? el("span", { class: "ak-takim__sponsor", text: "Sponsor arıyor" }) : null]), el("span", { class: "ak-takim__arma" }, [ik(t.ikon)]), el("span", { class: "ak-takim__govde" }, [el("span", { class: "ak-takim__alan", text: t.alan }), el("strong", { text: t.ad }), el("span", { class: "ak-takim__uni", text: t.uni }), t.rozet.length ? el("span", { class: "ak-takim__rozetler" }, t.rozet.map(function (r) { return el("span", { class: "ak-rozet" }, [ik("odul"), el("span", { text: r })]); })) : null])]); }
  /* Meslek Atlası: Meslek → Bölüm → Firma ve ürün; seçilenle bağlananlar vurgulanır */
  function akAtlas() {
    var meslekler = S.akademi.meslekler.map(function (m) { return m[1]; }), bolumler = [], firmalar = D.firmalar.filter(function (f) { return f.tur !== "Küme"; }).slice(0, 6);
    meslekler.forEach(function (m) { (AK.BOLUM[m] || []).forEach(function (b) { if (bolumler.indexOf(b) === -1) { bolumler.push(b); } }); });
    function firmaIdx(m) { var i = meslekler.indexOf(m); return [i % firmalar.length, (i + 2) % firmalar.length]; }
    function urun(f) { return URUNLER.filter(function (u) { return u.uretici === f.ad; })[0] || URUNLER[(D.firmalar.indexOf(f) * 3) % URUNLER.length]; }
    var secili = "", adim = 0;
    var kM = el("ul", { class: "ak-atlas__sutun", "aria-label": "Meslekler" }), kB = el("ul", { class: "ak-atlas__sutun", "aria-label": "Bölümler" }), kF = el("ul", { class: "ak-atlas__sutun", "aria-label": "Firmalar ve ürünler" });
    var svgNS = "http://www.w3.org/2000/svg", cizgiler = document.createElementNS(svgNS, "svg"); cizgiler.setAttribute("class", "ak-atlas__cizgi"); cizgiler.setAttribute("aria-hidden", "true");
    var sahne = el("div", { class: "ak-atlas", "data-adim": "0" }, [el("div", { class: "ak-atlas__baslik" }, [el("span", { text: "Meslek" }), el("span", { text: "Bölüm" }), el("span", { text: "Firma ve ürün" })]), el("div", { class: "ak-atlas__govde" }, [kM, kB, kF])]);
    sahne.querySelector(".ak-atlas__govde").appendChild(cizgiler);
    var geri = el("button", { type: "button", class: "ak-atlas__geri", hidden: "" }, [ik("sol"), el("span", { text: "Meslek seç" })]); geri.addEventListener("click", function () { adim = 0; sahne.dataset.adim = "0"; geri.hidden = true; });
    sahne.insertBefore(geri, sahne.firstChild);
    var mD = meslekler.map(function (m, n) { var b = el("button", { type: "button", class: "ak-atlas__m", "aria-pressed": "false" }, [ik(S.akademi.meslekler[n][0]), el("span", { text: m })]); b.addEventListener("click", function () { secili = secili === m && adim === 0 && !window.matchMedia("(max-width: 47.99rem)").matches ? "" : m; ciz(); if (window.matchMedia("(max-width: 47.99rem)").matches && secili) { adim = 1; sahne.dataset.adim = "1"; geri.hidden = false; } }); kM.appendChild(el("li", {}, [b])); return b; });
    var bD = bolumler.map(function (b) { var li = el("li", { class: "ak-atlas__b" }, [el("span", { text: b })]); kB.appendChild(li); return li; });
    var fD = firmalar.map(function (f) { var u = urun(f); var li = el("li", { class: "ak-atlas__f" }, [bag(f.ad, "firma.html?id=" + f.id, "ak-atlas__firma"), u ? bag(u.ad, "urun.html?id=" + encodeURIComponent(u.id), "ak-atlas__urun") : null]); kF.appendChild(li); return li; });
    function ciz() {
      var bs = secili ? AK.BOLUM[secili] || [] : [], fs = secili ? firmaIdx(secili) : [];
      sahne.classList.toggle("ak-atlas--secili", !!secili);
      mD.forEach(function (b, i) { b.setAttribute("aria-pressed", meslekler[i] === secili ? "true" : "false"); });
      bD.forEach(function (li, i) { li.classList.toggle("ak-atlas--acik", bs.indexOf(bolumler[i]) !== -1); });
      fD.forEach(function (li, i) { li.classList.toggle("ak-atlas--acik", fs.indexOf(i) !== -1); });
      while (cizgiler.firstChild) { cizgiler.removeChild(cizgiler.firstChild); }
      if (!secili || window.matchMedia("(max-width: 47.99rem)").matches) { return; }
      window.requestAnimationFrame(function () {
        var g = sahne.querySelector(".ak-atlas__govde").getBoundingClientRect(), m = mD[meslekler.indexOf(secili)].getBoundingClientRect();
        cizgiler.setAttribute("viewBox", "0 0 " + g.width + " " + g.height);
        function cizgi(a, b) { var p = document.createElementNS(svgNS, "path"), x1 = a.right - g.left, y1 = a.top + a.height / 2 - g.top, x2 = b.left - g.left, y2 = b.top + b.height / 2 - g.top, mx = (x1 + x2) / 2; p.setAttribute("d", "M" + x1 + " " + y1 + " C" + mx + " " + y1 + " " + mx + " " + y2 + " " + x2 + " " + y2); cizgiler.appendChild(p); }
        bD.forEach(function (li, i) { if (bs.indexOf(bolumler[i]) !== -1) { var r = li.getBoundingClientRect(); cizgi(m, r); fD.forEach(function (f, j) { if (fs.indexOf(j) !== -1) { cizgi(r, f.getBoundingClientRect()); } }); } });
      });
    }
    window.addEventListener("resize", function () { if (secili) { ciz(); } });
    return sahne;
  }
  /* ───── Alt sayfalar ───── */
  function akUst(baslik, metin, yolEk) { return ustAlan({ yol: [["Müdafaa Akademi", "akademi.html"]].concat(yolEk || [[baslik]]), etiket: "Müdafaa Akademi", baslik: baslik, metin: metin, anahtar: "akademi" }); }
  function akProgramlar() {
    akUst("Programlar ve Burslar", "Program, burs, staj ve yarışmaların tamamı; son başvurusu yaklaşan üstte.");
    var kap = bolum("bolum--sayfa ak-sayfa"), s = { tur: "Tümü", kim: "Tümü", kurum: "Tümü", durum: "Açık" }, gorunum = P.get("gorunum") === "takvim" ? "takvim" : "liste", sag = el("div", { class: "ak-pr__sag" });
    function grup(baslik, ad, secenek) { return el("fieldset", { class: "ak-pr__grup" }, [el("legend", { text: baslik })].concat(secenek.map(function (o) { var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; var b = el("button", { type: "button", class: "ak-pr__s", "aria-pressed": s[ad] === v ? "true" : "false", text: t }); b.addEventListener("click", function () { s[ad] = v; b.parentNode.querySelectorAll(".ak-pr__s").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); gecis(ciz); }); return b; }))); }
    var sol = el("aside", { class: "ak-pr__sol", "aria-label": "Süzgeç" }, [grup("Tür", "tur", ["Tümü", "Program", "Burs", "Staj", "Yarışma"]), grup("Kimler için", "kim", [["Tümü", "Tümü"]].concat(AK.KONUM.map(function (k) { return [k[0], k[1]]; }))), grup("Kurum", "kurum", [["Tümü", "Tümü"]].concat(AK.KURUM.map(function (k) { return [k.id, k.ad]; }))), grup("Durum", "durum", ["Açık", "Kapalı", "Tümü"])]);
    var gor = el("div", { class: "ak-gorunum", role: "group", "aria-label": "Görünüm" }, [["liste", "Liste", "sirala"], ["takvim", "Takvim", "takvim"]].map(function (g) { var b = el("button", { type: "button", class: "ak-gorunum__d", "aria-pressed": gorunum === g[0] ? "true" : "false" }, [ik(g[2]), el("span", { text: g[1] })]); b.addEventListener("click", function () { gorunum = g[0]; gor.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); adresGuncelle("gorunum", g[0] === "takvim" ? "takvim" : ""); gecis(ciz); }); return b; }));
    function ciz() {
      var l = AK.FIRSAT.filter(function (f) { var g = AK.kalanGun(f), kapali = g !== null && g < 0; return (s.tur === "Tümü" || f.tur === s.tur) && (s.kim === "Tümü" || f.kimler.indexOf(s.kim) !== -1) && (s.kurum === "Tümü" || f.kurum === s.kurum) && (s.durum === "Tümü" || (s.durum === "Açık" ? !kapali : kapali)); });
      var sonuc = el("p", { class: "ak-pr__sonuc" }, [el("strong", { class: "rakam", text: String(l.length) }), el("span", { text: " fırsat" })]);
      if (!l.length) { sag.replaceChildren(el("div", { class: "ak-pr__ust" }, [sonuc, gor]), el("div", { class: "uy-bos" }, [el("span", { class: "uy-bos__ikon" }, [ik("suzgec")]), el("p", { class: "uy-bos__bas", text: "Bu süzgeçte fırsat yok" }), el("p", { text: "Süzgeçlerden birini Tümü yap." })])); return; }
      if (gorunum === "liste") {
        var aylar = {}, sira = []; akSirala(l).forEach(function (f) { var a = f.son ? new Date(f.son + "T12:00:00").toLocaleDateString("tr-TR", { month: "long", year: "numeric" }) : "Tarihi duyurulacaklar"; if (!aylar[a]) { aylar[a] = []; sira.push(a); } aylar[a].push(f); });
        sag.replaceChildren.apply(sag, [el("div", { class: "ak-pr__ust" }, [sonuc, gor])].concat(sira.map(function (a) { return el("section", { class: "ak-pr__ay" }, [el("h2", { class: "ak-pr__ay-bas" }, [ik("takvim"), el("span", { text: a })]), el("ul", { class: "ak-f-liste ak-f-liste--sik" }, aylar[a].map(akFirsatSatir))]); })));
      } else {
        var ay0 = new Date(); ay0.setDate(1); var aylarT = [0, 1, 2].map(function (n) { var d = new Date(ay0); d.setMonth(d.getMonth() + n); return d; });
        sag.replaceChildren(el("div", { class: "ak-pr__ust" }, [sonuc, gor]), el("div", { class: "ak-tk" }, aylarT.map(function (d) { var y = d.getFullYear(), m = d.getMonth(), gs = new Date(y, m + 1, 0).getDate(), bas = (new Date(y, m, 1).getDay() + 6) % 7; var hucre = []; for (var i = 0; i < bas; i += 1) { hucre.push(el("span", { class: "ak-tk__h ak-tk__h--bos" })); } for (var g = 1; g <= gs; g += 1) { var iso = y + "-" + String(m + 1).padStart(2, "0") + "-" + String(g).padStart(2, "0"), o = l.filter(function (f) { return f.son === iso; }); hucre.push(el("span", { class: "ak-tk__h" + (o.length ? " ak-tk__h--var" : "") }, [el("span", { class: "rakam", text: String(g) })].concat(o.map(function (f) { return bag(f.ad, f.url, "ak-tk__f"); })))); } return el("section", { class: "ak-tk__ay" }, [el("h2", { class: "ak-pr__ay-bas" }, [ik("takvim"), el("span", { text: d.toLocaleDateString("tr-TR", { month: "long", year: "numeric" }) })]), el("div", { class: "ak-tk__gunler", "aria-hidden": "true" }, ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"].map(function (x) { return el("span", { text: x }); })), el("div", { class: "ak-tk__izgara" }, hucre)]); })), el("p", { class: "ak-pr__not" }, [ik("bilgi"), el("span", { text: "Tarihi duyurulacak programlar takvimde görünmez; listede ayrı başlık altındadır." })]));
      }
    }
    ekle(kap, el("div", { class: "ak-pr" }, [sol, sag])); ciz();
  }
  function akSozluk() {
    akUst("SS Sözlüğü", "Savunma sanayisinin terimleri; her terimde ilgili ürün ve haber.");
    var kap = bolum("bolum--sayfa ak-sayfa"), q = "", harfS = "", liste = el("div", { class: "ak-soz" });
    var ara = el("input", { type: "search", class: "ak-soz__ara", placeholder: "Terim ara", "aria-label": "Terim ara" });
    var harfler = []; S.akademi.sozluk.forEach(function (t) { var h = t[0].charAt(0).toLocaleUpperCase("tr"); if (harfler.indexOf(h) === -1) { harfler.push(h); } });
    var serit = el("div", { class: "ak-harf", role: "group", "aria-label": "Harf" }, ["Tümü"].concat(harfler).map(function (h) { var b = el("button", { type: "button", class: "ak-harf__d", "aria-pressed": h === "Tümü" ? "true" : "false", text: h }); b.addEventListener("click", function () { harfS = h === "Tümü" ? "" : h; serit.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); gecis(ciz); }); return b; }));
    ara.addEventListener("input", function () { q = norm(ara.value); ciz(); });
    function ciz() { var l = S.akademi.sozluk.filter(function (t) { return (!harfS || t[0].charAt(0).toLocaleUpperCase("tr") === harfS) && (!q || norm(t[0] + " " + t[1]).indexOf(q) !== -1); }); liste.replaceChildren.apply(liste, l.length ? l.map(function (t, n) { var i = S.akademi.sozluk.indexOf(t), u = URUNLER[(i * 5) % URUNLER.length], hb = HABERLER[(i * 3) % HABERLER.length]; return el("article", { class: "ak-terim", id: "t-" + slug(t[0]) }, [el("h2", { class: "ak-terim__ad" }, [ik("dosya"), el("span", { text: t[0] })]), el("p", { text: t[1] }), el("div", { class: "ak-terim__bag" }, [bag(u.ad, "urun.html?id=" + encodeURIComponent(u.id), "ak-terim__c"), bag(hb.baslik, hb.url || "haber.html?id=" + hb.id, "ak-terim__c")]), bag("Ayrıntı", "detay.html?tur=terim&id=" + (i + 1), "ak-terim__oku")]); }) : [el("div", { class: "uy-bos" }, [el("span", { class: "uy-bos__ikon" }, [ik("ara")]), el("p", { class: "uy-bos__bas", text: "Terim bulunamadı" }), el("p", { text: "Başka bir kelime dene ya da harf süzgecini kaldır." })])]); }
    ekle(kap, el("div", { class: "ak-soz-ust" }, [serit, ara]), liste); ciz();
  }
  function akKampus() {
    akUst("Kampüs Temsilcileri", "Kampüsünde Milli Müdafaa'nın sesi ol; etkinlikleri ve fırsatları arkadaşlarına ulaştır.");
    var kap = bolum("bolum--sayfa ak-sayfa"), liste = el("ul", { class: "ak-sehir" }), secili = "";
    function ciz() { liste.replaceChildren.apply(liste, AK.KAMPUS.map(function (c) { return el("li", { class: "ak-sehir__oge" + (c[0] === secili ? " ak-sehir__oge--secili" : "") }, [el("strong", { text: c[0] }), el("span", { class: "rakam", text: c[3] + " temsilci" })]); })); }
    var harita = akHarita("tr", AK.KAMPUS.map(function (c) { return { ad: c[0], lat: c[1], lon: c[2], sayi: c[3] }; }), function (n) { secili = n.ad; ciz(); });
    var temsilciler = AK.KAMPUS.slice(0, 6).map(function (c, n) { return el("article", { class: "ak-temsilci" }, [el("span", { class: "ak-temsilci__harf", "aria-hidden": "true", text: "Ö" + (n + 1) }), el("strong", { text: "Örnek Temsilci " + (n + 1) }), el("span", { text: "Örnek Üniversitesi · " + c[0] }), el("span", { class: "ak-temsilci__bolum", text: Object.keys(AK.BOLUM)[n] })]); });
    ciz();
    ekle(kap, el("div", { class: "ak-kampus" }, [harita, el("div", {}, [el("h2", { class: "ak-bas__ad" }, [ik("konum"), el("span", { text: "Şehirler" })]), liste])]));
    zebra("Temsilciler", "kisi", [el("div", { class: "ak-temsilciler" }, temsilciler)]);
    var fk = bolum("bolum--sayfa ak-form-bant"); ekle(fk, el("div", { class: "ak-form-izgara" }, [el("div", {}, [el("h2", { class: "ak-bas__ad" }, [ik("akademi"), el("span", { text: "Temsilci ol" })]), el("ol", { class: "ak-adim" }, [["Başvur", "Formu doldur; kampüsünü ve neden temsilci olmak istediğini yaz."], ["Tanış", "Ekipten biri seninle görüntülü görüşme yapar."], ["Başla", "Kampüsündeki etkinlikleri ve fırsatları duyurmaya başla."]].map(function (a, n) { return el("li", {}, [el("span", { class: "ak-adim__no rakam", text: String(n + 1) }), el("strong", { text: a[0] }), el("span", { text: a[1] })]); }))]), form("temsilci")]));
  }
  function akYurtdisi() {
    akUst("Yurt Dışındaki Gençler", "Yurt dışından katılabileceğin programlar, burslar ve geri dönüş hikâyeleri.");
    var kap = bolum("bolum--sayfa ak-sayfa"), secili = AK.DIS[0][0], alan = el("div");
    var sec = el("div", { class: "ak-cipler ak-cipler--kaydir", role: "group", "aria-label": "Ülke" }, AK.DIS.map(function (d) { var b = el("button", { type: "button", class: "lk__cip", "aria-pressed": d[0] === secili ? "true" : "false" }, [bayrak(d[1]), el("span", { text: d[1] })]); b.addEventListener("click", function () { secili = d[0]; sec.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); gecis(ciz); }); return b; }));
    function ciz() { var d = AK.DIS.filter(function (x) { return x[0] === secili; })[0], l = AK.FIRSAT.filter(function (f) { return f.kimler.indexOf("yurtdisi") !== -1 || f.kimler.indexOf("mezun") !== -1; }); alan.replaceChildren(el("p", { class: "ak-bas__alt", text: d[1] + "'dan başvurulabilecek programlar" + (d[2] ? "; bu ülkeden " + d[2] + " katılımcı rehberi kullanıyor." : ".") }), el("ul", { class: "ak-f-liste" }, akSirala(l).map(akFirsatSatir))); }
    ciz();
    ekle(kap, el("div", { class: "ak-yd" }, [akHarita("dunya", AK.DIS.map(function (c) { return { iso: c[0], ad: c[1], sayi: c[2] }; }), function (n) { var b = [].slice.call(sec.querySelectorAll("button"))[AK.DIS.map(function (x) { return x[0]; }).indexOf(n.iso)]; if (b) { b.click(); } }), el("div", {}, [el("h2", { class: "ak-bas__ad" }, [ik("dunya"), el("span", { text: "Bulunduğun ülke" })]), sec])]), alan);
    zebra("Geri dönüş hikâyeleri", "mikrofon", [el("div", { class: "ud-haberler" }, (I.rListe ? I.rListe() : HABERLER).slice(0, 3).map(listeKart))], okBag("Tüm röportajlar", "gundem.html?bolum=roportajlar", "hap hap--kucuk hap--ikon"));
  }
  function akKurumSayfa(id) {
    var k = AK.kurum(id); if (!k) { bulunamadi(); return; }
    akUst(k.ad, k.metin, [["Kurum rehberi", "akademi.html#ak-kurum"], [k.ad]]);
    var kap = bolum("bolum--sayfa ak-sayfa"), l = AK.FIRSAT.filter(function (f) { return f.kurum === id; });
    ekle(kap, el("div", { class: "ak-kurum-ust" }, [akKurumLogo(k, "ak-logo--dev"), el("div", {}, [el("span", { class: "ak-kurum__tur", text: k.tur }), el("p", { text: k.metin }), k.url ? el("a", { class: "hap hap--ikon", href: k.url, target: "_blank", rel: "noopener noreferrer" }, [el("span", { text: "Resmî site" }), ik("sag")]) : null])]), akBas("takvim", "Programları", l.length + " fırsat"), l.length ? el("ul", { class: "ak-f-liste" }, akSirala(l).map(akFirsatSatir)) : el("p", { class: "ak-bas__alt", text: "Bu kurumun listede programı yok." }));
  }
  /* Program detayı */
  DETAY_EK.program = function () {
    var f = AK.FIRSAT.filter(function (x) { return x.id === P.get("id"); })[0] || AK.FIRSAT[(Number(P.get("id")) || 1) - 1]; if (!f) { bulunamadi(); return; }
    var k = AK.kurum(f.kurum), g = AK.kalanGun(f);
    akUst(f.ad, f.ozet, [["Programlar ve Burslar", "akademi.html?bolum=programlar-ve-burslar"], [f.ad]]);
    var kap = bolum("bolum--sayfa ak-sayfa ak-prd");
    ekle(kap, el("div", { class: "ak-prd__ust" }, [akKurumLogo(k, "ak-logo--dev"), el("div", { class: "ak-prd__kim" }, [el("span", { class: "ak-kurum__tur", text: f.tur }), el("strong", { text: k.ad }), el("span", { text: f.kimlerMetin })]), el("div", { class: "ak-prd__sayac" }, [akSayac(f), f.son ? el("span", { class: "ak-prd__tarih", text: "Son başvuru: " + new Date(f.son + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) }) : null]), el("div", { class: "ak-prd__eylem" }, [k.url ? el("a", { class: "hap hap--dolu hap--ikon", href: k.url, target: "_blank", rel: "noopener noreferrer" }, [el("span", { text: "Resmî başvuru" }), ik("sag")]) : null, akTakip(f)])]),
      el("div", { class: "ak-prd__izgara" }, [
        el("section", { class: "ak-prd__k" }, [el("h2", {}, [ik("kisi"), el("span", { text: "Kimler başvurabilir" })]), el("p", { text: f.kimlerMetin + ". Ayrıntılı koşullar kurumun resmî duyurusundadır." })]),
        el("section", { class: "ak-prd__k" }, [el("h2", {}, [ik("odul"), el("span", { text: "Ne kazandırır" })]), el("p", { text: f.ozet })])
      ]),
      el("section", { class: "ak-prd__surec" }, [el("h2", {}, [ik("git"), el("span", { text: "Süreç adımları" })]), el("ol", { class: "ak-adim ak-adim--serit" }, [["Duyuru", "Kurum başvuru dönemini açar."], ["Başvuru", "Resmî sayfadan başvuru yapılır."], ["Değerlendirme", "Kurum başvuruları inceler."], ["Sonuç", "Sonuçlar kurum tarafından duyurulur."]].map(function (a, n) { return el("li", {}, [el("span", { class: "ak-adim__no rakam", text: String(n + 1) }), el("strong", { text: a[0] }), el("span", { text: a[1] })]); }))]),
      el("p", { class: "ak-prd__dogrula" }, [ik("tik"), el("span", { text: "Son doğrulama: bu sayfadaki bilgiler kurumun resmî duyurusuyla karşılaştırılarak güncellenir." })]));
    var diger = AK.FIRSAT.filter(function (x) { return x.kurum === f.kurum && x !== f; });
    if (diger.length) { zebra("Aynı kurumun diğer programları", "firmalar", [el("ul", { class: "ak-f-liste" }, diger.map(akFirsatSatir))]); }
    zebra("İlgili haberler", "gundem", [el("div", { class: "ud-haberler" }, HABERLER.slice(6, 9).map(listeKart))]);
  };
  /* Meslek detayı */
  DETAY_EK.meslek = function () {
    var n = Number(P.get("id")) - 1, m = S.akademi.meslekler[n]; if (!m) { bulunamadi(); return; }
    var lh = akUst(m[1], AK.GUN[m[1]] || m[2], [["Meslek Atlası", "akademi.html?bolum=meslek-atlasi"], [m[1]]]); var fon = lh.querySelector(".lh__fon"); if (fon) { fon.src = demo(n + 3); }
    var kap = bolum("bolum--sayfa ak-sayfa");
    var firmalar = D.firmalar.filter(function (f) { return f.tur !== "Küme"; }), fs = [firmalar[n % firmalar.length], firmalar[(n + 2) % firmalar.length]];
    ekle(kap, el("div", { class: "ak-prd__izgara" }, [
      el("section", { class: "ak-prd__k" }, [el("h2", {}, [ik("akademi"), el("span", { text: "Hangi bölümden gelinir" })]), el("ul", { class: "ak-cip-liste" }, (AK.BOLUM[m[1]] || []).map(function (b) { return el("li", { text: b }); }))]),
      el("section", { class: "ak-prd__k" }, [el("h2", {}, [ik("firmalar"), el("span", { text: "Hangi firmalarda çalışılır" })]), el("ul", { class: "ak-cip-liste" }, fs.map(function (f) { return el("li", {}, [bag(f.ad, "firma.html?id=" + f.id)]); }))])
    ]), el("p", { class: "ak-prd__gun" }, [ik("saat"), el("span", { text: "Bir günü: " + (AK.GUN[m[1]] || m[2]) })]));
    zebra("Hangi ürünlerde emeği var", "envanter", [el("div", { class: "ud-benzer" }, URUNLER.slice(n * 2, n * 2 + 4).map(function (u) { return el("a", { class: "ak-urun", href: "urun.html?id=" + encodeURIComponent(u.id) }, [el("img", { src: u.gorsel, alt: "", loading: "lazy" }), el("strong", { text: u.ad }), el("span", { text: u.tur })]); }))]);
    var acik = AK.FIRSAT.filter(function (f) { var g = AK.kalanGun(f); return g === null || g >= 0; }).slice(0, 4);
    zebra("Bu mesleğe uygun açık fırsatlar", "hedef", [el("ul", { class: "ak-f-liste" }, acik.map(akFirsatSatir))], okBag("Tümü", "akademi.html?bolum=programlar-ve-burslar", "hap hap--kucuk hap--ikon"));
    zebra("İlgili röportaj ve podcast", "mikrofon", [el("div", { class: "ud-haberler" }, (I.rListe ? I.rListe() : HABERLER).slice(n % 3, n % 3 + 3).map(listeKart))]);
  };
  /* Takım detayı ve "Takımını öner" */
  DETAY_EK.takim = function () {
    if (P.get("id") === "oner") {
      akUst("Takımını öner", "Öğrenci takımını vitrine eklemek için bilgileri gönder.", [["Öğrenci Takımları", "akademi.html?bolum=ogrenci-takimlari-vitrini"], ["Takımını öner"]]);
      var kp = bolum("bolum--sayfa ak-sayfa"); ekle(kp, el("div", { class: "ak-form-izgara" }, [el("div", {}, [el("h2", { class: "ak-bas__ad" }, [ik("asker"), el("span", { text: "Vitrine nasıl girilir" })]), el("ol", { class: "ak-adim" }, [["Gönder", "Takımın adını, üniversiteni ve alanını yaz."], ["Doğrulama", "Editör ekibi takım danışmanıyla iletişime geçer."], ["Yayın", "Takım kartın vitrine eklenir."]].map(function (a, i) { return el("li", {}, [el("span", { class: "ak-adim__no rakam", text: String(i + 1) }), el("strong", { text: a[0] }), el("span", { text: a[1] })]); }))]), form("takim")]));
      return;
    }
    var t = AK.takimlar[Number(P.get("id")) - 1]; if (!t) { bulunamadi(); return; }
    var lh = akUst(t.ad, t.alan + " takımı · " + t.uni, [["Öğrenci Takımları", "akademi.html?bolum=ogrenci-takimlari-vitrini"], [t.ad]]); var fon = lh.querySelector(".lh__fon"); if (fon) { fon.src = t.gorsel; }
    var kap = bolum("bolum--sayfa ak-sayfa");
    ekle(kap, el("div", { class: "ak-tkd" }, [el("span", { class: "ak-takim__arma ak-takim__arma--buyuk" }, [ik(t.ikon)]), el("dl", { class: "ak-kunye" }, [["Üniversite", t.uni], ["Kuruluş", String(t.kurulus)], ["Üye", t.uye + " öğrenci"], ["Alan", t.alan]].map(function (r) { return el("div", {}, [el("dt", { text: r[0] }), el("dd", { text: r[1] })]); })), t.sponsor ? el("span", { class: "ak-takim__sponsor ak-takim__sponsor--duz", text: "Sponsor arıyor" }) : null]));
    zebra("Yarışma geçmişi", "odul", [el("ol", { class: "ak-adim ak-adim--serit" }, [t.kurulus, t.kurulus + 2, t.kurulus + 4, t.kurulus + 6].map(function (y, i) { return el("li", {}, [el("span", { class: "ak-adim__no rakam", text: String(y) }), el("strong", { text: ["Takım kuruldu", "İlk yarışma", t.rozet[0] || "Final aşaması", t.rozet[1] || "Yeni prototip"][i] }), el("span", { text: t.alan + " kategorisi" })]); }))]);
    zebra("Projeler", "foto", [el("div", { class: "ak-galeri" }, [0, 1, 2, 3].map(function (i) { return el("img", { src: demo(t.id + i * 2), alt: "", loading: "lazy" }); }))]);
    zebra("Mezunlarımız nerede", "firmalar", [el("div", { class: "ak-logolar" }, D.firmalar.slice(0, 5).map(function (f) { return el("a", { class: "ak-logolar__l", href: "firma.html?id=" + f.id }, [ureticiLogo(f.ad), el("span", { text: f.ad })]); }))]);
    var ik2 = bolum("bolum--sayfa ak-form-bant"); ekle(ik2, el("div", { class: "ak-iletisim" }, [el("div", {}, [el("h2", { class: "ak-bas__ad" }, [ik("zarf"), el("span", { text: "Sponsorlar ve iletişim" })]), el("p", { class: "ak-bas__alt", text: t.sponsor ? "Takım bu dönem için sponsor arıyor. Destek olmak isteyen firmalar iletişime geçebilir." : "Takımın bu dönemki sponsorları tamam." })]), bag("İletişime geç", "metin.html?s=iletisim", "hap hap--dolu hap--ikon")]));
  };
  /* ═════════ AKADEMİ 2: ortak alt menü, ferah ve zebra ana sayfa, sade listeler, modern detaylar ═════════ */
  var AK_NAV = [["", "Genel bakış", "akademi"], ["meslek-atlasi", "Meslek Atlası", "hedef"], ["programlar-ve-burslar", "Programlar ve Burslar", "takvim"], ["ogrenci-takimlari-vitrini", "Takımlar", "asker"], ["ss-sozlugu", "SS Sözlüğü", "dosya"], ["kampus-temsilcileri", "Kampüs Temsilcileri", "konum"], ["yurt-disindaki-gencler", "Yurt Dışındaki Gençler", "dunya"]];
  function akNav(aktif) {
    return el("nav", { class: "od-nav ak-nav", "aria-label": "Akademi bölümleri", "data-capa": "ak-nav" }, [el("ul", { class: "od-nav__liste" }, AK_NAV.map(function (x) { return el("li", {}, [el("a", { class: "od-nav__d", href: "akademi.html" + (x[0] ? "?bolum=" + x[0] : ""), "aria-current": x[0] === aktif ? "page" : null }, [ik(x[2]), el("span", { text: x[1] })])]); }))]);
  }
  (function () {
    var ana = SAYFALAR.akademi;
    SAYFALAR.akademi = function () {
      ana();
      var bol = P.get("bolum") || "", kapIlk = kok.querySelector(".bolum--sayfa .kap");
      if (P.get("kurum") || !kapIlk) { if (kapIlk && P.get("kurum")) { kapIlk.insertBefore(akNav(""), kapIlk.firstChild); kok.querySelector(".ak-nav .od-nav__d[aria-current]") && kok.querySelector(".ak-nav .od-nav__d[aria-current]").removeAttribute("aria-current"); } return; }
      var aktif = AK_ALT[bol] ? bol : "";
      if (["meslek-atlasi", "ogrenci-takimlari-vitrini"].indexOf(bol) !== -1) { aktif = bol; }
      kapIlk.insertBefore(akNav(aktif), kapIlk.firstChild);
      if (AK_ALT[bol]) { return; }
      /* Ana sayfa: fırsat takvimi kendi bandında; atlasın altındaki tekrar eden meslek kartları kalkar */
      var takvim = document.getElementById("ak-firsat");
      if (takvim) { var band = zebra(null, null, []); band.appendChild(takvim); var b = band.closest(".zb"); var atlas = document.getElementById("ak-atlas") ? document.getElementById("ak-atlas").closest("section") : null; var sahne = b && b.parentNode; if (sahne && atlas) { sahne.insertBefore(b, atlas); } }
      var mk = kok.querySelector(".ak-meslekler"); if (mk) { mk.remove(); }
      /* Atlasta her mesleğin yanında kendi sayfasına giden bağlantı (kaldırılan kartların yerine) */
      var ilkSutun = kok.querySelector(".ak-atlas__sutun"); if (ilkSutun) { [].slice.call(ilkSutun.children).forEach(function (li, i) { li.classList.add("ak-atlas__mli"); li.appendChild(el("a", { class: "ak-atlas__git", href: "detay.html?tur=meslek&id=" + (i + 1), "aria-label": S.akademi.meslekler[i][1] + " sayfası" }, [ik("sag")])); }); }
    };
  })();
  /* Alt sayfalara (programlar, sözlük, kampüs, yurt dışı) menü yukarıdaki sarmalayıcıdan gelir */

  /* Modern detay iskeleti: solda içerik, sağda yapışık özet kartı */
  function akDetay(ana, yan) { return el("div", { class: "ak-d" }, [el("div", { class: "ak-d__ana" }, ana), el("aside", { class: "ak-d__yan" }, yan)]); }
  function akBolum(ikonAd, baslik, govde) { return el("section", { class: "ak-d__b" }, [el("h2", { class: "ak-d__bas" }, [el("span", { class: "ak-d__ikon" }, [ik(ikonAd)]), el("span", { text: baslik })])].concat(govde)); }
  function akOlgu(l) { return el("dl", { class: "ak-d__olgu" }, l.map(function (r) { return el("div", {}, [el("dt", {}, [ik(r[0]), el("span", { text: r[1] })]), el("dd", { text: r[2] })]); })); }
  function akSurec(l) { return el("ol", { class: "ak-d__surec" }, l.map(function (a, n) { return el("li", {}, [el("span", { class: "ak-d__no rakam", text: String(n + 1) }), el("div", {}, [el("strong", { text: a[0] }), el("p", { text: a[1] })])]); })); }

  DETAY_EK.program = function () {
    var f = AK.FIRSAT.filter(function (x) { return x.id === P.get("id"); })[0] || AK.FIRSAT[(Number(P.get("id")) || 1) - 1]; if (!f) { bulunamadi(); return; }
    var k = AK.kurum(f.kurum);
    akUst(f.ad, f.ozet, [["Programlar ve Burslar", "akademi.html?bolum=programlar-ve-burslar"], [f.ad]]);
    var kap = bolum("bolum--sayfa ak-sayfa ak-prd"); ekle(kap, akNav("programlar-ve-burslar"));
    ekle(kap, akDetay([
      el("p", { class: "ak-d__giris", text: f.ozet + " Program, " + k.ad + " tarafından yürütülür; bu sayfa bağımsız bir rehberdir." }),
      akBolum("kisi", "Kimler başvurabilir", [el("p", { text: f.kimlerMetin + ". Ayrıntılı koşullar kurumun resmî duyurusundadır." })]),
      akBolum("odul", "Ne kazandırır", [el("ul", { class: "ak-d__madde" }, [f.ozet, "Sektördeki kurum ve firmalarla tanışma", "Kariyer yolunda somut bir adım"].map(function (t) { return el("li", {}, [ik("tik"), el("span", { text: t })]); }))]),
      akBolum("git", "Süreç adımları", [akSurec([["Duyuru", "Kurum başvuru dönemini açar."], ["Başvuru", "Resmî sayfadan başvuru yapılır."], ["Değerlendirme", "Kurum başvuruları inceler."], ["Sonuç", "Sonuçlar kurum tarafından duyurulur."]])]),
      el("p", { class: "ak-prd__dogrula" }, [ik("tik"), el("span", { text: "Bilgiler kurumun resmî duyurusuyla karşılaştırılarak güncellenir." })])
    ], [el("div", { class: "ak-d__kart" }, [el("div", { class: "ak-d__kurum" }, [akKurumLogo(k, "ak-logo--dev"), el("div", {}, [el("span", { class: "ak-kurum__tur", text: f.tur }), el("strong", { text: k.ad })])]), el("div", { class: "ak-d__sayac" }, [akSayac(f), f.son ? el("span", { class: "ak-prd__tarih", text: "Son başvuru: " + new Date(f.son + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) }) : null]), akOlgu([["kisi", "Kimler", f.kimlerMetin], ["etiket", "Tür", f.tur]]), el("div", { class: "ak-d__eylem" }, [k.url ? el("a", { class: "hap hap--dolu hap--ikon", href: k.url, target: "_blank", rel: "noopener noreferrer" }, [el("span", { text: "Resmî başvuru sayfası" }), ik("sag")]) : null, akTakip(f)])])]));
    var diger = AK.FIRSAT.filter(function (x) { return x.kurum === f.kurum && x !== f; });
    if (diger.length) { zebra("Aynı kurumun diğer programları", "firmalar", [el("ul", { class: "ak-f-liste" }, diger.slice(0, 4).map(akFirsatSatir))]); }
    zebra("İlgili haberler", "gundem", [el("div", { class: "ud-haberler" }, HABERLER.slice(6, 9).map(listeKart))]);
  };
  DETAY_EK.meslek = function () {
    var n = Number(P.get("id")) - 1, m = S.akademi.meslekler[n]; if (!m) { bulunamadi(); return; }
    akUst(m[1], AK.GUN[m[1]] || m[2], [["Meslek Atlası", "akademi.html?bolum=meslek-atlasi"], [m[1]]]);
    var kap = bolum("bolum--sayfa ak-sayfa ak-prd"); ekle(kap, akNav("meslek-atlasi"));
    var firmalar = D.firmalar.filter(function (f) { return f.tur !== "Küme"; }), fs = [firmalar[n % firmalar.length], firmalar[(n + 2) % firmalar.length]];
    var bolumler = AK.BOLUM[m[1]] || [], acik = AK.FIRSAT.filter(function (f) { var g = AK.kalanGun(f); return g === null || g >= 0; });
    ekle(kap, akDetay([
      el("figure", { class: "ak-d__g" }, [el("img", { src: demo(n + 3), alt: "" })]),
      el("p", { class: "ak-d__giris", text: m[2] }),
      akBolum("saat", "Bir günü", [el("p", { text: AK.GUN[m[1]] || m[2] })]),
      akBolum("akademi", "Hangi bölümden gelinir", [el("ul", { class: "ak-cip-liste" }, bolumler.map(function (b) { return el("li", { text: b }); }))]),
      akBolum("git", "Bu mesleğe giden yol", [akSurec([["Lisans", "İlgili bölümde temel mühendislik ya da teknik eğitim."], ["Staj ve takım", "Firmalarda staj, öğrenci takımlarında proje deneyimi."], ["İlk iş", "Mezuniyet sonrası programlar ya da doğrudan işe giriş."]])])
    ], [el("div", { class: "ak-d__kart" }, [el("p", { class: "ak-d__kart-bas" }, [ik("hedef"), el("span", { text: "Kısaca" })]), akOlgu([["akademi", "Bölüm", bolumler.slice(0, 2).join(", ") || "Belge bekliyor"], ["firmalar", "Çalışılan yerler", fs.map(function (f) { return f.ad; }).join(", ")], ["takvim", "Açık fırsat", acik.length + " program"]]), el("div", { class: "ak-d__eylem" }, [bag("Fırsatları gör", "akademi.html?bolum=programlar-ve-burslar", "hap hap--dolu hap--ikon"), bag("Meslek Atlası", "akademi.html?bolum=meslek-atlasi", "hap hap--ikon")])])]));
    zebra("Hangi ürünlerde emeği var", "envanter", [el("div", { class: "ud-benzer" }, URUNLER.slice(n * 2, n * 2 + 4).map(function (u) { return el("a", { class: "ak-urun", href: "urun.html?id=" + encodeURIComponent(u.id) }, [el("img", { src: u.gorsel, alt: "", loading: "lazy" }), el("strong", { text: u.ad }), el("span", { text: u.tur })]); }))]);
    zebra("Bu mesleğe uygun açık fırsatlar", "hedef", [el("ul", { class: "ak-f-liste" }, acik.slice(0, 4).map(akFirsatSatir))], okBag("Tümü", "akademi.html?bolum=programlar-ve-burslar", "hap hap--kucuk hap--ikon"));
  };
  (function () {
    var eski = DETAY_EK.takim;
    DETAY_EK.takim = function () {
      if (P.get("id") === "oner") { eski(); var k0 = kok.querySelector(".bolum--sayfa .kap"); if (k0) { k0.insertBefore(akNav("ogrenci-takimlari-vitrini"), k0.firstChild); } return; }
      var t = AK.takimlar[Number(P.get("id")) - 1]; if (!t) { bulunamadi(); return; }
      akUst(t.ad, t.alan + " takımı · " + t.uni, [["Öğrenci Takımları", "akademi.html?bolum=ogrenci-takimlari-vitrini"], [t.ad]]);
      var kap = bolum("bolum--sayfa ak-sayfa ak-prd"); ekle(kap, akNav("ogrenci-takimlari-vitrini"));
      ekle(kap, akDetay([
        el("figure", { class: "ak-d__g" }, [el("img", { src: t.gorsel, alt: "" })]),
        el("p", { class: "ak-d__giris", text: t.ad + ", " + t.uni + " bünyesinde " + t.alan.toLowerCase() + " alanında çalışan bir öğrenci takımıdır." }),
        akBolum("odul", "Yarışma geçmişi", [akSurec([t.kurulus, t.kurulus + 2, t.kurulus + 4, t.kurulus + 6].map(function (y, i) { return [String(y) + " · " + ["Takım kuruldu", "İlk yarışma", t.rozet[0] || "Final aşaması", t.rozet[1] || "Yeni prototip"][i], t.alan + " kategorisi"]; }))]),
        akBolum("foto", "Projeler", [el("div", { class: "ak-galeri" }, [0, 1, 2, 3].map(function (i) { return el("img", { src: demo(t.id + i * 2), alt: "", loading: "lazy" }); }))])
      ], [el("div", { class: "ak-d__kart" }, [el("div", { class: "ak-d__kurum" }, [el("span", { class: "ak-takim__arma ak-takim__arma--buyuk" }, [ik(t.ikon)]), el("div", {}, [el("span", { class: "ak-kurum__tur", text: t.alan }), el("strong", { text: t.ad })])]), t.sponsor ? el("span", { class: "ak-takim__sponsor ak-takim__sponsor--duz", text: "Sponsor arıyor" }) : null, akOlgu([["akademi", "Üniversite", t.uni], ["takvim", "Kuruluş", String(t.kurulus)], ["kisi", "Üye", t.uye + " öğrenci"]]), el("div", { class: "ak-d__eylem" }, [bag("İletişime geç", "metin.html?s=iletisim", "hap hap--dolu hap--ikon")])])]));
      zebra("Mezunlarımız nerede", "firmalar", [el("div", { class: "ak-logolar" }, D.firmalar.slice(0, 5).map(function (f) { return el("a", { class: "ak-logolar__l", href: "firma.html?id=" + f.id }, [ureticiLogo(f.ad), el("span", { text: f.ad })]); }))]);
    };
  })();
  /* ═════════ ÖDÜLLER: SEZON VE KÜRSÜ ═════════
     Ödüller yıl boyu ilerleyen bir sezon; sayfa sezonun aşamasına göre yüz değiştirir. Kazanan ve aday adları
     taslak adlardır; gerçek kuruma ödül atfedilmez. */
  var OD = (function () {
    var ASAMA = [
      { id: "aday", ad: "Aday gösterme", bas: "2026-10-01", son: "2026-12-31", ikon: "arti" },
      { id: "juri", ad: "Jüri değerlendirmesi", bas: "2027-01-01", son: "2027-01-31", ikon: "kisi" },
      { id: "final", ad: "Finalistler", bas: "2027-02-01", son: "2027-02-28", ikon: "odul" },
      { id: "toren", ad: "Tören", bas: "2027-03-06", son: "2027-03-06", ikon: "takvim" },
      { id: "almanak", ad: "Almanak", bas: "2027-04-01", son: "2027-04-30", ikon: "dosya" }
    ];
    var KAT = [
      { id: "kobi", ad: "Yılın KOBİ'si", ikon: "firmalar", tanim: "Üretimini, ihracatını ya da teknolojisini bir yılda belirgin biçimde büyüten küçük ve orta ölçekli firma.", kimler: "Savunma alanında faaliyet gösteren KOBİ'ler", aday: 64 },
      { id: "genc", ad: "Yılın Genç Mühendisi", ikon: "kisi", tanim: "Sahada fark yaratan bir çalışmaya imza atan 35 yaş altı mühendis.", kimler: "35 yaş altı mühendisler", aday: 112 },
      { id: "takim", ad: "Yılın Öğrenci Takımı", ikon: "asker", tanim: "Yarışmada ya da projede öne çıkan üniversite ya da lise takımı.", kimler: "Öğrenci takımları", aday: 87 },
      { id: "ihracat", ad: "Yılın İhracat Başarısı", ikon: "dunya", tanim: "Yeni pazara giren ya da ihracatını kalıcı biçimde büyüten firma.", kimler: "İhracat yapan firmalar", aday: 41 },
      { id: "urun", ad: "Yılın Yeni Ürünü", ikon: "envanter", tanim: "Yıl içinde ilk kez sergilenen ya da test aşamasına geçen yerli ürün.", kimler: "Yerli ürünler", aday: 53 }
    ];
    var firmaId = function (ad) { var f = D.firmalar.filter(function (x) { return x.ad === ad; })[0]; return f ? "firma.html?id=" + f.id : ""; };
    var urunId = function (ad) { var u = URUNLER.filter(function (x) { return x.ad === ad; })[0]; return u ? "urun.html?id=" + encodeURIComponent(u.id) : ""; };
    var KAZANAN = [
      { kat: "kobi", ad: "Örnek Kompozit", gerekce: "Üretim hattını iki katına çıkardı; kompozit parçada yerlilik oranını artırdı.", url: firmaId("Örnek Kompozit"), gorsel: demo(5) },
      { kat: "genc", ad: "Örnek Aday", gerekce: "Test otomasyonuyla kabul sürelerini belirgin biçimde kısalttı.", url: "", gorsel: demo(7) },
      { kat: "takim", ad: "Örnek Takım 3", gerekce: "Su altı aracı yarışmasında birinciliği kendi tasarımı itki sistemiyle kazandı.", url: "detay.html?tur=takim&id=3", gorsel: demo(9) },
      { kat: "ihracat", ad: "Örnek Havacılık A.Ş.", gerekce: "Üç yeni pazara giriş yaptı ve satış sonrası destek ağı kurdu.", url: firmaId("Örnek Havacılık A.Ş."), gorsel: "assets/foto/hangar-kizilelma.jpg" },
      { kat: "urun", ad: "ÖRNEK-4", gerekce: "Eğitim uçağı prototipi ilk uçuşunu tamamladı.", url: urunId("ÖRNEK-4"), gorsel: demo(11) }
    ];
    var FINAL = {};
    KAT.forEach(function (k, n) { FINAL[k.id] = [0, 1, 2].map(function (i) { return { ad: (["Örnek ", "Örnek ", "Örnek "][i]) + ["Aday", "Finalist", "Ekip"][i] + " " + (n * 3 + i + 1), alt: ["Firma", "Takım", "Kişi"][i], gorsel: demo(n * 3 + i + 2) }; }); });
    var LISTE = [["Örnek Kompozit", "Malzeme", "Kompozit üretiminde kapasiteyi ikiye katladı.", 1], ["Örnek Havacılık A.Ş.", "Hava", "Üç yeni pazara giriş.", 0], ["ÖRNEK-4", "Hava", "Eğitim uçağı prototipi.", 1], ["Örnek Takım 3", "Deniz", "Su altı aracında ulusal birincilik.", 1], ["Örnek Elektronik Ltd.", "Elektronik", "Yerli radar modülünde seri üretim.", -1], ["Örnek Tersanesi", "Deniz", "Korvette teslimat takvimine uyum.", 0], ["Örnek Yazılım", "Yazılım", "Görev planlama yazılımı sahada.", 1], ["Örnek Kara Sistemleri A.Ş.", "Kara", "Zırhlı araçta yeni güç grubu.", -1], ["Örnek Aday", "Test", "Test otomasyonu.", 1], ["Örnek Takım 1", "Roket", "Yarışma finali.", 0]];
    var YILLAR = [2025, 2024, 2023, 2022].map(function (y, n) { return { yil: y, kazanan: KAT.map(function (k, i) { return { kat: k.id, ad: "Örnek " + ["Firma", "Mühendis", "Takım", "İhracatçı", "Ürün"][i] + " " + y, gerekce: k.tanim }; }) }; });
    var JURI = S.oduller.juri.map(function (j, n) { return { id: n + 1, ad: j.baslik, unvan: j.ust, kurum: "Örnek Kurum", ozgecmis: j.ust + "; savunma alanında uzun yıllar görev aldı. Değerlendirmede bağımsız oy kullanır.", gorsel: demo(n + 3), yillar: [2024, 2025, 2026].slice(n % 2) }; });
    var OLCUT = [["hedef", "Etki", 35], ["disli", "Özgünlük", 25], ["saat", "Sürdürülebilirlik", 20], ["tik", "Doğrulanabilirlik", 20]];
    function gun(iso) { var d = new Date(iso + "T12:00:00"), b = new Date(); b.setHours(12, 0, 0, 0); return Math.round((d - b) / 86400000); }
    function etkin() { var z = P.get("asama") || depoOku("mm-odul-asama", ""); var t = ASAMA.filter(function (a) { return a.id === z; })[0]; if (t) { return t; } var b = new Date().toISOString().slice(0, 10); return ASAMA.filter(function (a) { return b <= a.son; })[0] || ASAMA[4]; }
    function tarih(iso, ay) { return new Date(iso + "T12:00:00").toLocaleDateString("tr-TR", ay ? { day: "numeric", month: "short" } : { day: "numeric", month: "long", year: "numeric" }); }
    return { ASAMA: ASAMA, KAT: KAT, KAZANAN: KAZANAN, FINAL: FINAL, LISTE: LISTE, YILLAR: YILLAR, JURI: JURI, OLCUT: OLCUT, gun: gun, etkin: etkin, tarih: tarih, kat: function (id) { return KAT.filter(function (k) { return k.id === id; })[0]; } };
  })();
  function odBas(ikonAd, metin, alt, ek) { return el("div", { class: "ak-bas" }, [el("div", {}, [el("h2", { class: "ak-bas__ad" }, [ik(ikonAd), el("span", { text: metin })]), alt ? el("p", { class: "ak-bas__alt", text: alt }) : null]), ek || null]); }
  function odDurumCumlesi(a) {
    var g = OD.gun(a.son), gb = OD.gun(a.bas);
    return { aday: "Aday gösterme açık, bitişe " + Math.max(0, g) + " gün.", juri: "Jüri değerlendirmesi sürüyor; finalistler " + OD.tarih(OD.ASAMA[2].bas) + " tarihinde açıklanacak.", final: "Finalistler açıklandı; tören " + OD.tarih(OD.ASAMA[3].bas) + " tarihinde.", toren: gb > 0 ? "Tören " + gb + " gün sonra Ankara'da." : "Tören bugün; kazananlar açıklanıyor.", almanak: "Kazananlar açıklandı; yıllık almanak yayında." }[a.id];
  }
  function odPlaket(k, kucuk) {
    var gecen = OD.YILLAR[0].kazanan.filter(function (x) { return x.kat === k.id; })[0];
    return el("a", { class: "od-plaket" + (kucuk ? " od-plaket--kucuk" : ""), href: "oduller.html?kategori=" + k.id }, [el("span", { class: "od-plaket__ikon" }, [ik(k.ikon)]), el("strong", { class: "od-plaket__ad", text: k.ad }), el("span", { class: "od-plaket__tanim", text: k.tanim }), el("span", { class: "od-plaket__kim" }, [ik("kisi"), el("span", { text: k.kimler })]), el("span", { class: "od-plaket__ortak" }, [el("span", { text: "Kategori ortağı" }), el("span", { class: "od-plaket__logo", "aria-hidden": "true" })]), gecen ? el("span", { class: "od-plaket__gecen" }, [ik("odul"), el("span", { text: "2025: " + gecen.ad })]) : null]);
  }
  function odKursu(liste, baslik) {
    var n = 0, sahne = el("div", { class: "od-kursu__sahne", "aria-live": "polite" }), sayac = el("span", { class: "od-kursu__sayac rakam" });
    function ciz() { var w = liste[n], k = OD.kat(w.kat); sahne.replaceChildren(el("article", { class: "od-kursu__k" }, [el("img", { class: "od-kursu__g", src: w.gorsel || demo(n + 4), alt: "" }), el("div", { class: "od-kursu__metin" }, [el("span", { class: "od-kursu__kat" }, [ik(k.ikon), el("span", { text: k.ad })]), el("strong", { class: "od-kursu__ad", text: w.ad }), el("p", { class: "od-kursu__gerekce", text: "“" + w.gerekce + "”" }), w.url ? bag("Profili gör", w.url, "hap hap--ikon od-kursu__bag") : bag("Kategoriyi gör", "oduller.html?kategori=" + k.id, "hap hap--ikon od-kursu__bag")])])); sayac.textContent = String(n + 1).padStart(2, "0") + " / " + String(liste.length).padStart(2, "0"); }
    function git(d) { n = (n + d + liste.length) % liste.length; gecis(ciz); }
    var geri = el("button", { type: "button", class: "od-kursu__ok", "aria-label": "Önceki kazanan" }, [ik("sol")]), ileri = el("button", { type: "button", class: "od-kursu__ok", "aria-label": "Sonraki kazanan" }, [ik("sag")]);
    geri.addEventListener("click", function () { git(-1); }); ileri.addEventListener("click", function () { git(1); });
    var x0 = null; sahne.addEventListener("pointerdown", function (e) { x0 = e.clientX; }); sahne.addEventListener("pointerup", function (e) { if (x0 !== null && Math.abs(e.clientX - x0) > 40) { git(e.clientX < x0 ? 1 : -1); } x0 = null; });
    ciz();
    return el("section", { class: "od-kursu", id: "od-kursu" }, [el("div", { class: "kap od-kursu__ic" }, [el("div", { class: "od-kursu__ust" }, [el("h2", { class: "ak-bas__ad" }, [ik("odul"), el("span", { text: baslik || "Kazananlar kürsüsü" })]), el("div", { class: "od-kursu__gezin" }, [geri, sayac, ileri])]), sahne])]);
  }
  function odSahne(a) {
    var g = OD.gun(a.son);
    if (a.id === "aday") { var toplam = OD.KAT.reduce(function (t, k) { return t + k.aday; }, 0); return el("section", { class: "od-sahne od-sahne--aday" }, [el("img", { class: "od-sahne__fon", src: "assets/foto/hangar-anadolu.jpg", alt: "" }), el("div", { class: "od-sahne__ic" }, [el("p", { class: "od-sahne__ust", text: "Ödüller 2026 · Aday gösterme" }), el("p", { class: "od-sahne__bas", text: "Yılın emeğini sen göster" }), el("p", { class: "od-sahne__metin", text: "Beş kategoride firma, kişi, takım ya da ürün aday gösterebilirsin. Jüri her adayı aynı dört ölçütle değerlendirir." }), el("div", { class: "od-sahne__eylem" }, [bag("Aday göster", "oduller.html?bolum=basvuru", "hap hap--dolu hap--ikon"), bag("Kategorileri incele", "#od-kategoriler", "hap hap--ikon od-hap--acik")])]), el("div", { class: "od-sahne__sayi" }, [el("strong", { class: "rakam", text: String(toplam) }), el("span", { text: "aday gösterildi" }), el("span", { class: "od-sahne__kalan rakam", text: g + " gün kaldı" })])]); }
    if (a.id === "juri") { return el("section", { class: "od-sahne od-sahne--juri" }, [el("div", { class: "od-sahne__ic" }, [el("p", { class: "od-sahne__ust", text: "Jüri değerlendirmesi" }), el("p", { class: "od-sahne__bas", text: "Jüri çalışıyor" }), el("ul", { class: "od-sayilar" }, OD.KAT.map(function (k) { return el("li", {}, [ik(k.ikon), el("span", { text: k.ad }), el("strong", { class: "rakam", text: String(k.aday) })]); }))]), el("div", { class: "od-portre-serit" }, OD.JURI.map(function (j) { return el("a", { class: "od-portre-k", href: "detay.html?tur=juri&id=" + j.id, title: j.ad }, [el("img", { src: j.gorsel, alt: j.ad, loading: "lazy" })]); }))]); }
    if (a.id === "final") {
      var kat = OD.KAT[0].id, alan = el("div", { class: "od-finalistler" });
      var sek = el("div", { class: "ak-cipler", role: "group", "aria-label": "Kategori" }, OD.KAT.map(function (k) { var b = el("button", { type: "button", class: "lk__cip", "aria-pressed": k.id === kat ? "true" : "false", text: k.ad }); b.addEventListener("click", function () { kat = k.id; sek.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); gecis(fc); }); return b; }));
      function fc() { alan.replaceChildren.apply(alan, OD.FINAL[kat].map(function (f) { return el("article", { class: "od-finalist" }, [el("img", { src: f.gorsel, alt: "", loading: "lazy" }), el("span", { class: "od-finalist__alt", text: f.alt }), el("strong", { text: f.ad })]); })); }
      fc(); return el("section", { class: "od-sahne od-sahne--final" }, [el("div", { class: "od-sahne__ic" }, [el("p", { class: "od-sahne__ust", text: "Finalistler" }), el("p", { class: "od-sahne__bas", text: "Her kategoride üç finalist" })]), sek, alan]);
    }
    if (a.id === "toren") { var t = OD.ASAMA[3]; return el("section", { class: "od-sahne od-sahne--toren" }, [el("img", { class: "od-sahne__fon", src: "assets/foto/footer.jpg", alt: "" }), el("div", { class: "od-sahne__ic" }, [el("p", { class: "od-sahne__ust", text: "Tören" }), el("p", { class: "od-sahne__bas", text: "Ödüller 2026 Töreni" }), el("p", { class: "od-sahne__metin", text: OD.tarih(t.bas) + " · 19.30 · Ankara" }), el("div", { class: "od-sahne__eylem" }, (typeof takvimDugmeleri === "function" ? takvimDugmeleri({ ad: "Milli Müdafaa Ödülleri 2026 Töreni", iso: t.bas, saat: "19:30", bitis: t.bas, sehir: "Ankara", ulke: "Türkiye", mekan: "Ankara", adres: "Ankara" }) : []))]), el("div", { class: "od-sahne__sayac" }, [typeof geriSayim === "function" ? geriSayim(t.bas, "19:30", t.bas) : el("span", { text: OD.gun(t.bas) + " gün" })])]); }
    return null;
  }
  SAYFALAR.oduller = function () {
    var bol = P.get("bolum") || "";
    if (P.get("kategori")) { odKategori(P.get("kategori")); return; }
    if (bol === "basvuru") { odSihirbaz(); return; }
    if (bol === "yillik-almanak") { odAlmanak(); return; }
    if (bol === "kategoriler-ve-olcutler") { odKategoriler(); return; }
    if (bol === "juri") { odJuriSayfa(); return; }
    if (bol === "yilin-listesi") { odListeSayfa(); return; }
    if (bol === "gecmis-yillar") { odGecmisSayfa(); return; }
    var a = OD.etkin(), sira = OD.ASAMA.indexOf(a);
    var lh = ustAlan({ yol: [["Ödüller"]], etiket: "Ödüller 2026", baslik: "Ödüller", metin: odDurumCumlesi(a), anahtar: "oduller" });
    var et = lh.querySelector(".lh__etiket"); if (et) { et.classList.add("od-yil-rozet"); }
    var kap = bolum("bolum--sayfa od-sayfa"); odNavEkle(kap, "");
    /* 2. Sezon şeridi */
    var serit = el("ol", { class: "od-sezon", "aria-label": "Sezon aşamaları" }, OD.ASAMA.map(function (x, n) { var durum = n < sira ? "gecti" : n === sira ? "etkin" : "gelecek"; return el("li", { class: "od-sezon__a od-sezon__a--" + durum, "aria-current": n === sira ? "step" : null }, [el("span", { class: "od-sezon__nokta" }, [ik(n < sira ? "tik" : x.ikon)]), el("strong", { text: x.ad }), el("span", { class: "od-sezon__tarih", text: x.bas === x.son ? OD.tarih(x.bas, true) : OD.tarih(x.bas, true) + " – " + OD.tarih(x.son, true) }), n === sira && OD.gun(x.son) >= 0 ? el("span", { class: "od-sezon__sayac rakam", text: (x.id === "toren" ? OD.gun(x.bas) : OD.gun(x.son)) + " gün" }) : null]); }));
    ekle(kap, el("div", { class: "od-sezon-kap" }, [serit]));
    var sahne = odSahne(a); if (sahne) { ekle(kap, sahne); }
    if (a.id === "almanak") { kok.appendChild(odKursu(OD.KAZANAN)); }
    /* 4. Kategoriler */
    zebra("Kategoriler", "odul", [el("div", { class: "od-plaketler" }, OD.KAT.map(function (k) { return odPlaket(k); }))], a.id === "aday" ? bag("Aday göster", "oduller.html?bolum=basvuru", "hap hap--kucuk hap--ikon") : null);
    kok.lastElementChild.id = "od-kategoriler";
    /* 5. Kürsü (almanak aşamasında yukarıda) */
    if (a.id !== "almanak") { kok.appendChild(odKursu(OD.KAZANAN, "Kazananlar kürsüsü · 2025")); }
    /* 6. Jüri */
    zebra("Jüri", "kisi", [el("div", { class: "od-juri" }, OD.JURI.map(function (j) { return el("a", { class: "od-juri__k", href: "detay.html?tur=juri&id=" + j.id }, [el("span", { class: "od-juri__cerceve" }, [el("img", { src: j.gorsel, alt: "", loading: "lazy" }), el("span", { class: "od-juri__oz", text: j.ozgecmis })]), el("strong", { text: j.ad }), el("span", { text: j.unvan + " · " + j.kurum })]); })),
      el("div", { class: "od-olcut" }, [el("ul", { class: "od-olcut__liste" }, OD.OLCUT.map(function (o) { return el("li", {}, [el("span", { class: "od-olcut__ikon" }, [ik(o[0])]), el("strong", { text: o[1] }), el("span", { class: "od-olcut__cubuk" }, [el("span", { style: "width:" + o[2] + "%" })]), el("span", { class: "rakam", text: "%" + o[2] })]); })), el("p", { class: "od-olcut__kural" }, [ik("bilgi"), el("span", { text: "Çıkar çatışması kuralı: bir adayla iş ya da aile bağı olan jüri üyesi o kategoride oy kullanmaz." })])])]);
    kok.lastElementChild.id = "od-juri"; odTumu("oduller.html?bolum=juri");
    /* 7. Yılın Listesi */
    zebra("Yılın Listesi", "sirala", [el("ol", { class: "od-liste" }, OD.LISTE.map(function (r, n) { return el("li", { class: "od-liste__s" }, [el("span", { class: "od-liste__no rakam", "aria-hidden": "true", text: String(n + 1).padStart(2, "0") }), el("span", { class: "od-liste__sira rakam", text: String(n + 1) }), el("div", { class: "od-liste__govde" }, [el("strong", { text: r[0] }), el("span", { class: "od-liste__alan", text: r[1] }), el("span", { text: r[2] })]), el("span", { class: "od-liste__ok od-liste__ok--" + (r[3] > 0 ? "yukari" : r[3] < 0 ? "asagi" : "ayni"), "aria-label": r[3] > 0 ? "Geçen yıla göre yükseldi" : r[3] < 0 ? "Geçen yıla göre düştü" : "Geçen yılla aynı" }, [ik(r[3] > 0 ? "artis" : r[3] < 0 ? "azalis" : "eksi")])]); }))]);
    kok.lastElementChild.id = "od-liste"; odTumu("oduller.html?bolum=yilin-listesi");
    /* 8. Geçmiş yıllar */
    var yAlan = el("div", { class: "od-yil-alan" }), ySec = 0;
    var ySerit = el("div", { class: "od-yillar", role: "group", "aria-label": "Yıl" }, OD.YILLAR.map(function (y, n) { var b = el("button", { type: "button", class: "od-yil", "aria-pressed": n === 0 ? "true" : "false", text: String(y.yil) }); b.addEventListener("click", function () { ySec = n; ySerit.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); gecis(yCiz); }); return b; }));
    function yCiz() { var y = OD.YILLAR[ySec]; yAlan.replaceChildren(el("ul", { class: "od-yil-kazanan" }, y.kazanan.map(function (w) { var k = OD.kat(w.kat); return el("li", {}, [el("span", { class: "od-plaket__ikon" }, [ik(k.ikon)]), el("span", {}, [el("span", { class: "od-yil-kazanan__kat", text: k.ad }), el("strong", { text: w.ad })])]); })), bag(y.yil + " yılının tamamı", "detay.html?tur=yil&id=" + (ySec + 1), "hap hap--ikon")); }
    yCiz(); zebra("Geçmiş yıllar", "saat", [ySerit, yAlan]); kok.lastElementChild.id = "od-gecmis"; odTumu("oduller.html?bolum=gecmis-yillar");
    /* 9. Almanak */
    var al = bolum("bolum--sayfa od-almanak-bant"); al.parentNode.id = "od-almanak";
    ekle(al, el("div", { class: "od-almanak" }, [el("div", { class: "od-almanak__kapak" }, [el("img", { src: "assets/foto/hangar-altay.jpg", alt: "" }), el("span", { class: "od-almanak__logo", text: "MİLLİ MÜDAFAA" }), el("span", { class: "od-almanak__yil rakam", text: "2025" }), el("span", { class: "od-almanak__ad", text: "Yıllık Almanak" })]), el("div", { class: "od-almanak__ic" }, [el("h2", { class: "ak-bas__ad" }, [ik("dosya"), el("span", { text: "Yıllık Almanak 2025" })]), el("ol", { class: "od-almanak__icindekiler" }, ["Yılın rakamları", "Yılın Listesi", "Kazananlar", "Yılın fotoğrafları"].map(function (t, n) { return el("li", {}, [el("span", { class: "rakam", text: String(n + 1).padStart(2, "0") }), el("span", { text: t })]); })), bag("Almanağı aç", "oduller.html?bolum=yillik-almanak", "hap hap--dolu hap--ikon")])]));
    /* Aşama seçici (sayfanın en altında; beş hâli görmek için) */
    var sec = bolum("bolum--sayfa od-asama-sec"); ekle(sec, el("div", { class: "od-asama", "data-capa": "od-asama" }, [el("span", { text: "Aşamayı göster" })].concat(OD.ASAMA.map(function (x) { var b = el("button", { type: "button", class: "od-asama__d", "aria-pressed": x === a ? "true" : "false", text: x.ad }); b.addEventListener("click", function () { depoYaz("mm-odul-asama", x.id); var ap = document.querySelector("[data-capa=od-asama]"); icGecis("oduller.html", false, { ad: "od-asama", ust: ap ? ap.getBoundingClientRect().top : 0 }); }); return b; }))));
    if (a.id === "aday") { document.body.appendChild(el("a", { class: "ak-mobil-cubuk od-mobil-cubuk", href: "oduller.html?bolum=basvuru" }, [ik("odul"), el("span", { text: "Aday göster" }), el("strong", { class: "rakam", text: OD.gun(a.son) + " gün kaldı" })])); }
    var hedef = { "kategoriler-ve-olcutler": "od-kategoriler", "juri": "od-juri", "yilin-listesi": "od-liste", "gecmis-yillar": "od-gecmis" }[bol];
    if (hedef) { window.setTimeout(function () { var h = document.getElementById(hedef); if (h) { h.scrollIntoView(); } }, 60); }
  };
  /* Ödüller alt menüsü: her sayfada aynı yerde, yapışık; geçiş sayfa içinde (şerit yerinden oynamaz) */
  var OD_NAV = [["", "Genel bakış", "odul"], ["kategoriler-ve-olcutler", "Kategoriler", "suzgec"], ["juri", "Jüri", "kisi"], ["yilin-listesi", "Yılın Listesi", "sirala"], ["gecmis-yillar", "Geçmiş Yıllar", "saat"], ["yillik-almanak", "Almanak", "dosya"]];
  function odNav(aktif) {
    return el("nav", { class: "od-nav", "aria-label": "Ödüller bölümleri", "data-capa": "od-nav" }, [el("ul", { class: "od-nav__liste" }, OD_NAV.map(function (x) { return el("li", {}, [el("a", { class: "od-nav__d", href: "oduller.html" + (x[0] ? "?bolum=" + x[0] : ""), "aria-current": x[0] === aktif ? "page" : null }, [ik(x[2]), el("span", { text: x[1] })])]); })),
      OD.etkin().id === "aday" ? el("a", { class: "od-nav__cta", href: "oduller.html?bolum=basvuru" }, [ik("arti"), el("span", { text: "Aday göster" })]) : null]);
  }
  function odTumu(href) { var b = kok.lastElementChild.querySelector(".zb__bas"); if (b && !b.querySelector(".hap")) { b.appendChild(bag("Tümü", href, "hap hap--kucuk hap--ikon")); } }
  function odNavEkle(kap, aktif) { kap.insertBefore(odNav(aktif), kap.firstChild); }
  function odJuriKart(j) { return el("a", { class: "od-juri__k", href: "detay.html?tur=juri&id=" + j.id }, [el("span", { class: "od-juri__cerceve" }, [el("img", { src: j.gorsel, alt: "", loading: "lazy" }), el("span", { class: "od-juri__oz", text: j.ozgecmis })]), el("strong", { text: j.ad }), el("span", { text: j.unvan + " · " + j.kurum })]); }
  function odOlcut(aciklamali) {
    var ACK = { "Etki": "Çalışmanın sahada, sektörde ya da toplumda yarattığı ölçülebilir değişim.", "Özgünlük": "Çözümün yeni olması; benzerlerinden ayrışan tasarım ya da yöntem.", "Sürdürülebilirlik": "Başarının tek seferlik olmaması; ekip, üretim ve finansmanın devamlılığı.", "Doğrulanabilirlik": "İddiaların belge, test sonucu ya da kamuya açık kaynakla desteklenmesi." };
    return el("div", { class: "od-olcut" + (aciklamali ? " od-olcut--genis" : "") }, [el("ul", { class: "od-olcut__liste" }, OD.OLCUT.map(function (o) { return el("li", {}, [el("span", { class: "od-olcut__ikon" }, [ik(o[0])]), el("strong", { text: o[1] }), el("span", { class: "od-olcut__cubuk" }, [el("span", { style: "width:" + o[2] + "%" })]), el("span", { class: "rakam", text: "%" + o[2] }), aciklamali ? el("p", { class: "od-olcut__ack", text: ACK[o[1]] }) : null]); })), el("p", { class: "od-olcut__kural" }, [ik("bilgi"), el("span", { text: "Çıkar çatışması kuralı: bir adayla iş ya da aile bağı olan jüri üyesi o kategoride oy kullanmaz." })])]);
  }
  function odListe(r, n) { return el("li", { class: "od-liste__s" }, [el("span", { class: "od-liste__no rakam", "aria-hidden": "true", text: String(n + 1).padStart(2, "0") }), el("span", { class: "od-liste__sira rakam", text: String(n + 1) }), el("div", { class: "od-liste__govde" }, [el("strong", { text: r[0] }), el("span", { class: "od-liste__alan", text: r[1] }), el("span", { text: r[2] })]), el("span", { class: "od-liste__ok od-liste__ok--" + (r[3] > 0 ? "yukari" : r[3] < 0 ? "asagi" : "ayni"), "aria-label": r[3] > 0 ? "Geçen yıla göre yükseldi" : r[3] < 0 ? "Geçen yıla göre düştü" : "Geçen yılla aynı" }, [ik(r[3] > 0 ? "yukari" : r[3] < 0 ? "asagi" : "eksi")])]); }
  /* Alt sayfalar */
  function odKategoriler() {
    odUst("Kategoriler ve Ölçütler", "Beş kategori, dört ölçüt; her aday aynı terazide tartılır.", [["Kategoriler ve Ölçütler"]]);
    var kap = bolum("bolum--sayfa od-sayfa"); odNavEkle(kap, "kategoriler-ve-olcutler");
    ekle(kap, odBas("odul", "Kategoriler", "Her kategoride üç finalist, bir kazanan."), el("div", { class: "od-kat-liste" }, OD.KAT.map(function (k) { return el("a", { class: "od-kat-satir", href: "oduller.html?kategori=" + k.id }, [el("span", { class: "od-plaket__ikon od-plaket__ikon--buyuk" }, [ik(k.ikon)]), el("span", { class: "od-kat-satir__govde" }, [el("strong", { text: k.ad }), el("span", { text: k.tanim }), el("span", { class: "od-kat-satir__kim" }, [ik("kisi"), el("span", { text: k.kimler })])]), el("span", { class: "od-kat-satir__sayi" }, [el("strong", { class: "rakam", text: String(k.aday) }), el("span", { text: "aday" })]), ik("sag")]); })));
    zebra("Ölçütler", "hedef", [odOlcut(true)]);
    zebra("Kimler başvurabilir", "bilgi", [el("ul", { class: "od-kural" }, [["tik", "Aday gösterme herkese açıktır; kişi kendini de aday gösterebilir."], ["takvim", "Değerlendirilen dönem bir önceki takvim yılıdır."], ["dosya", "Her aday için en az bir doğrulanabilir kaynak (belge, test raporu, kamuya açık bağlantı) istenir."], ["kisi", "Aynı aday birden fazla kategoride gösterilebilir; jüri her kategoride ayrı değerlendirir."], ["bayrak", "Yanıltıcı bilgi içeren başvurular değerlendirme dışı kalır."]].map(function (r) { return el("li", {}, [el("span", { class: "od-kural__ikon" }, [ik(r[0])]), el("span", { text: r[1] })]); })), OD.etkin().id === "aday" ? bag("Aday göster", "oduller.html?bolum=basvuru", "hap hap--dolu hap--ikon") : null]);
  }
  function odJuriSayfa() {
    odUst("Jüri", "Sektörden, akademiden ve basından bağımsız üyeler.", [["Jüri"]]);
    var kap = bolum("bolum--sayfa od-sayfa"); odNavEkle(kap, "juri");
    ekle(kap, odBas("kisi", "Jüri üyeleri", OD.JURI.length + " üye; her biri bağımsız oy kullanır."), el("div", { class: "od-juri od-juri--genis" }, OD.JURI.map(odJuriKart)));
    zebra("Değerlendirme nasıl yapılır", "disli", [el("ol", { class: "od-surec" }, [["Ön eleme", "Eksik ya da kaynaksız başvurular ayrılır; uygun adaylar kategoriye göre listelenir."], ["Bireysel puanlama", "Her üye adayları dört ölçüte göre bağımsız puanlar."], ["Final oturumu", "En yüksek puanı alan üç aday finalist olur; jüri gerekçeli kararı yazar."], ["Açıklama", "Kazananlar törende açıklanır; gerekçeler almanakta yayımlanır."]].map(function (r, n) { return el("li", { class: "od-surec__a" }, [el("span", { class: "od-surec__no rakam", text: String(n + 1) }), el("strong", { text: r[0] }), el("p", { text: r[1] })]); }))]);
    zebra("Ölçütler", "hedef", [odOlcut(true)]);
  }
  function odListeSayfa() {
    odUst("Yılın Listesi", "Yılın öne çıkan on adı; geçen yıla göre konumlarıyla.", [["Yılın Listesi"]]);
    var kap = bolum("bolum--sayfa od-sayfa"); odNavEkle(kap, "yilin-listesi");
    ekle(kap, odBas("sirala", "Yılın Listesi 2025", "Sıralama jüri puanlarına göre yapılır."), el("ol", { class: "od-liste" }, OD.LISTE.map(odListe)));
    zebra("Liste nasıl hazırlanır", "bilgi", [el("p", { class: "od-metin", text: "Yılın Listesi, beş kategorideki adaylar arasından jüri puanı en yüksek on adı bir araya getirir. Oklar bir önceki yıla göre konum değişimini gösterir; listeye ilk kez girenler yatay çizgiyle işaretlenir." })]);
  }
  function odGecmisSayfa() {
    odUst("Geçmiş Yıllar", "Önceki sezonların kazananları.", [["Geçmiş Yıllar"]]);
    var kap = bolum("bolum--sayfa od-sayfa"); odNavEkle(kap, "gecmis-yillar");
    ekle(kap, el("div", { class: "od-yil-kartlar" }, OD.YILLAR.map(function (y, n) { return el("article", { class: "od-yil-kart" }, [el("p", { class: "od-yil-kart__yil rakam", text: String(y.yil) }), el("ul", { class: "od-yil-kazanan od-yil-kazanan--dikey" }, y.kazanan.map(function (w) { var k = OD.kat(w.kat); return el("li", {}, [el("span", { class: "od-plaket__ikon" }, [ik(k.ikon)]), el("span", {}, [el("span", { class: "od-yil-kazanan__kat", text: k.ad }), el("strong", { text: w.ad })])]); })), bag(y.yil + " yılının tamamı", "detay.html?tur=yil&id=" + (n + 1), "hap hap--ikon")]); })));
  }
  function odUst(baslik, metin, yol) { return ustAlan({ yol: [["Ödüller", "oduller.html"]].concat(yol || [[baslik]]), etiket: "Ödüller 2026", baslik: baslik, metin: metin, anahtar: "oduller" }); }
  function odKategori(id) {
    var k = OD.kat(id); if (!k) { bulunamadi(); return; }
    odUst(k.ad, k.tanim);
    var kap = bolum("bolum--sayfa od-sayfa"), a = OD.etkin();
    ekle(kap, el("div", { class: "od-kat-ust" }, [el("span", { class: "od-plaket__ikon od-plaket__ikon--buyuk" }, [ik(k.ikon)]), el("div", { class: "od-kat-ust__metin" }, [el("p", { text: k.tanim }), el("p", { class: "od-plaket__kim" }, [ik("kisi"), el("span", { text: "Kimler aday olabilir: " + k.kimler })])]), a.id === "aday" ? bag("Bu kategoride aday göster", "oduller.html?bolum=basvuru&kategori-sec=" + k.id, "hap hap--dolu hap--ikon") : el("span", { class: "ak-sayac ak-sayac--gecti" }, [ik("saat"), el("span", { text: "Aday gösterme kapalı" })])]),
      el("div", { class: "od-olcut" }, [el("ul", { class: "od-olcut__liste" }, OD.OLCUT.map(function (o) { return el("li", {}, [el("span", { class: "od-olcut__ikon" }, [ik(o[0])]), el("strong", { text: o[1] }), el("span", { class: "od-olcut__cubuk" }, [el("span", { style: "width:" + o[2] + "%" })]), el("span", { class: "rakam", text: "%" + o[2] })]); }))]));
    zebra("Bu yılın finalistleri", "odul", [el("div", { class: "od-finalistler" }, OD.FINAL[k.id].map(function (f) { return el("article", { class: "od-finalist" }, [el("img", { src: f.gorsel, alt: "", loading: "lazy" }), el("span", { class: "od-finalist__alt", text: f.alt }), el("strong", { text: f.ad })]); })), el("p", { class: "ak-bas__alt", text: "Finalistler " + OD.tarih(OD.ASAMA[2].bas) + " tarihinde kesinleşir." })]);
    zebra("Geçmiş kazananlar", "saat", [el("ol", { class: "ak-adim ak-adim--serit" }, OD.YILLAR.map(function (y) { var w = y.kazanan.filter(function (x) { return x.kat === k.id; })[0]; return el("li", {}, [el("span", { class: "ak-adim__no rakam", text: String(y.yil) }), el("strong", { text: w.ad }), el("span", { text: k.ad })]); }))]);
  }
  /* Aday göster: dört adımlı sihirbaz */
  function odSihirbaz() {
    odUst("Aday göster", "Dört adımda aday göster; jüri her adayı aynı ölçütlerle değerlendirir.", [["Aday göster"]]);
    var kap = bolum("bolum--sayfa od-sayfa"), a = OD.etkin(), uye = M.hesap && M.hesap.oku();
    if (a.id !== "aday") { ekle(kap, el("div", { class: "uy-bos" }, [el("span", { class: "uy-bos__ikon" }, [ik("saat")]), el("p", { class: "uy-bos__bas", text: "Aday gösterme şu an kapalı" }), el("p", { text: "Ödüller 2027 için aday gösterme " + OD.tarih("2027-10-01") + " tarihinde açılır. Takvimi Ödüller sayfasından izleyebilirsin." }), bag("Ödüller sayfasına dön", "oduller.html", "hap hap--dolu hap--ikon")])); return; }
    var v = { kat: P.get("kategori-sec") || "", ad: "", kurum: "", baglanti: "", olcut: { "Etki": "", "Özgünlük": "", "Sürdürülebilirlik": "", "Doğrulanabilirlik": "" }, kim: uye ? uye.ad : "", ep: uye ? uye.eposta : "" }, adim = v.kat ? 1 : 0;
    var ADIM = ["Kategori", "Aday", "Gerekçe", "Önizle"], ust = el("ol", { class: "od-sb__adimlar" }), panel = el("div", { class: "od-sb__panel" }), ozet = el("aside", { class: "od-sb__ozet", "aria-label": "Özet" });
    var geri = el("button", { type: "button", class: "hap hap--ikon" }, [ik("sol"), el("span", { text: "Geri" })]), devam = el("button", { type: "button", class: "hap hap--dolu hap--ikon" }, [el("span", { text: "Devam" }), ik("sag")]), uyari = el("p", { class: "form__durum", role: "status", "aria-live": "polite" });
    var alt = el("div", { class: "od-sb__alt" }, [geri, uyari, devam]);
    function alanG(etiket, ad, tip, ek) { var g = el(tip === "textarea" ? "textarea" : "input", { id: "od-" + ad, type: tip === "textarea" ? null : tip, maxlength: tip === "textarea" ? "400" : "120", rows: tip === "textarea" ? "3" : null }); g.value = ad.indexOf(".") > -1 ? v.olcut[ad.split(".")[1]] : v[ad] || ""; var say = tip === "textarea" ? el("span", { class: "od-sb__say rakam", text: g.value.length + " / 400" }) : null; g.addEventListener("input", function () { if (ad.indexOf(".") > -1) { v.olcut[ad.split(".")[1]] = g.value; } else { v[ad] = g.value; } if (say) { say.textContent = g.value.length + " / 400"; } ozetCiz(); }); return el("div", { class: "form__alan" }, [el("label", { for: g.id }, [el("span", { text: etiket })].concat(ek ? [el("span", { class: "form__secmeli", text: " " + ek })] : [])), g, say]); }
    function ozetCiz() { var k = OD.kat(v.kat); ozet.replaceChildren.apply(ozet, [el("p", { class: "od-sb__ozet-bas", text: "Aday kartı" }), k ? el("span", { class: "od-plaket__ikon" }, [ik(k.ikon)]) : null, el("strong", { class: "od-sb__ozet-kat", text: k ? k.ad : "Kategori seçilmedi" }), el("p", { class: "od-sb__ozet-ad", text: v.ad || "Aday adı" }), el("p", { class: "od-sb__ozet-kurum", text: v.kurum || "Kurum" }), el("ul", { class: "od-sb__ozet-olcut" }, Object.keys(v.olcut).map(function (o) { return el("li", { class: v.olcut[o].trim().length >= 20 ? "od-sb--dolu" : "" }, [ik("tik"), el("span", { text: o })]); }))].filter(Boolean)); }
    function ciz() {
      ust.replaceChildren.apply(ust, ADIM.map(function (t, n) { return el("li", { class: n < adim ? "od-sb--tamam" : n === adim ? "od-sb--simdi" : "", "aria-current": n === adim ? "step" : null }, [el("span", { class: "rakam", text: String(n + 1) }), el("span", { text: t })]); }));
      uyari.textContent = ""; uyari.className = "form__durum"; geri.disabled = adim === 0; devam.hidden = adim === 3;
      if (adim === 0) { panel.replaceChildren(el("h2", { class: "od-sb__soru", text: "Hangi kategoride aday gösteriyorsun?" }), el("div", { class: "od-plaketler od-plaketler--sec" }, OD.KAT.map(function (k) { var b = el("button", { type: "button", class: "od-plaket od-plaket--kucuk", "aria-pressed": v.kat === k.id ? "true" : "false" }, [el("span", { class: "od-plaket__ikon" }, [ik(k.ikon)]), el("strong", { class: "od-plaket__ad", text: k.ad }), el("span", { class: "od-plaket__kim" }, [ik("kisi"), el("span", { text: k.kimler })])]); b.addEventListener("click", function () { v.kat = k.id; panel.querySelectorAll(".od-plaket").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); ozetCiz(); }); return b; }))); }
      if (adim === 1) { panel.replaceChildren(el("h2", { class: "od-sb__soru", text: "Adayı tanıt" }), el("div", { class: "form__izgara" }, [alanG("Adayın adı", "ad", "text"), alanG("Kurum ya da üniversite", "kurum", "text"), alanG("Bağlantı", "baglanti", "url", "(isteğe bağlı)"), alanG("Senin adın", "kim", "text"), alanG("E-postan", "ep", "email")])); }
      if (adim === 2) { panel.replaceChildren(el("h2", { class: "od-sb__soru", text: "Gerekçeni dört ölçüte göre yaz" }), el("p", { class: "ak-bas__alt", text: "Her ölçüt için en az 20 karakter yaz; jüri bu metinleri ayrı ayrı puanlar." }), el("div", { class: "od-sb__olcut" }, Object.keys(v.olcut).map(function (o) { return alanG(o, "olcut." + o, "textarea"); }))); }
      if (adim === 3) { var k = OD.kat(v.kat); var gonder = el("button", { type: "button", class: "hap hap--dolu hap--ikon" }, [ik("tik"), el("span", { text: "Adaylığı gönder" })]); gonder.addEventListener("click", gonderF); panel.replaceChildren(el("h2", { class: "od-sb__soru", text: "Önizle ve gönder" }), el("dl", { class: "od-sb__onizle" }, [["Kategori", k.ad], ["Aday", v.ad], ["Kurum", v.kurum], ["Bağlantı", v.baglanti || "Yok"], ["Gönderen", v.kim + " · " + v.ep]].concat(Object.keys(v.olcut).map(function (o) { return [o, v.olcut[o]]; })).map(function (r) { return el("div", {}, [el("dt", { text: r[0] }), el("dd", { text: r[1] })]); })), gonder); }
      ozetCiz();
    }
    function gecerli() {
      if (adim === 0 && !v.kat) { return "Bir kategori seç."; }
      if (adim === 1) { if (v.ad.trim().length < 2) { return "Adayın adını yaz."; } if (v.kurum.trim().length < 2) { return "Kurum ya da üniversiteyi yaz."; } if (v.baglanti && !/^https?:\/\/[^\s]+\.[^\s]+$/.test(v.baglanti)) { return "Bağlantı https:// ile başlamalı."; } if (v.kim.trim().length < 2) { return "Adını yaz."; } if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.ep)) { return "Geçerli bir e-posta yaz."; } }
      if (adim === 2) { var eksik = Object.keys(v.olcut).filter(function (o) { return v.olcut[o].trim().length < 20; }); if (eksik.length) { return "Eksik ölçüt: " + eksik.join(", ") + " (en az 20 karakter)."; } }
      return "";
    }
    devam.addEventListener("click", function () { var h = gecerli(); if (h) { uyari.className = "form__durum form__durum--hata"; uyari.textContent = h; var g = panel.querySelector("[aria-invalid], input, textarea"); return; } adim += 1; gecis(ciz); window.scrollTo({ top: Math.max(0, kap.getBoundingClientRect().top + window.scrollY - 140) }); });
    geri.addEventListener("click", function () { if (adim > 0) { adim -= 1; gecis(ciz); } });
    function gonderF() {
      var no = "OD-" + new Date().getFullYear() + "-" + String(Math.floor(1000 + Math.random() * 9000)), k = OD.kat(v.kat), u = M.hesap && M.hesap.oku();
      if (u) { M.hesap.basvuruEkle({ no: no, tur: "Ödül adaylığı · " + k.ad, ad: v.ad, tarih: new Date().toISOString().slice(0, 10), durum: "Alındı" }); }
      kap.replaceChildren(el("div", { class: "uk-tamam od-tamam" }, [el("span", { class: "uk-tamam__ikon" }, [ik("tik")]), el("p", { class: "uk-tamam__bas", text: "Adaylık alındı" }), el("p", { text: k.ad + " · " + v.ad }), el("p", { class: "od-tamam__no" }, [el("span", { text: "Takip numaran: " }), el("strong", { class: "rakam", text: no })]), u ? bag("Başvurularım", "hesap.html?bolum=basvurularim", "hap hap--dolu hap--ikon") : el("p", { class: "uy-ornek" }, [el("span", { text: "Takip numaranı hesabında görmek için " }), bag("giriş yap", "giris.html?donus=" + encodeURIComponent("hesap.html?bolum=basvurularim")), el("span", { text: "." })]), bag("Ödüller sayfasına dön", "oduller.html", "hap hap--ikon")]));
      window.scrollTo({ top: Math.max(0, kap.getBoundingClientRect().top + window.scrollY - 140) });
    }
    ekle(kap, el("div", { class: "od-sb" }, [el("div", { class: "od-sb__ana" }, [ust, panel, alt]), ozet]));
    if (!uye) { kap.insertBefore(el("p", { class: "uy-neden" }, [ik("bilgi"), el("span", {}, [el("span", { text: "Misafir olarak da gönderebilirsin. Takip numaranı hesabında görmek için " }), bag("giriş yap", "giris.html?donus=" + encodeURIComponent("oduller.html?bolum=basvuru")), el("span", { text: "." })])]), kap.firstChild); }
    ciz();
  }
  /* Yıllık Almanak: sayfa çevirir gibi bölüm bölüm */
  function odAlmanak() {
    odUst("Yıllık Almanak 2025", "Yılın rakamları, listesi, kazananları ve fotoğrafları.", [["Yıllık Almanak"]]);
    var kap = bolum("bolum--sayfa od-sayfa"), n = Math.max(0, Math.min(3, Number(P.get("sayfa") || 1) - 1));
    var B = [
      ["Yılın rakamları", function () { return el("ul", { class: "od-al-rakam" }, [[OD.KAT.length, "kategori"], [OD.KAT.reduce(function (t, k) { return t + k.aday; }, 0), "aday"], [OD.JURI.length, "jüri üyesi"], [OD.LISTE.length, "isim Yılın Listesi'nde"]].map(function (r) { return el("li", {}, [el("strong", { class: "rakam", text: String(r[0]) }), el("span", { text: r[1] })]); })); }],
      ["Yılın Listesi", function () { return el("ol", { class: "od-al-liste" }, OD.LISTE.slice(0, 6).map(function (r, i) { return el("li", {}, [el("span", { class: "rakam", text: String(i + 1).padStart(2, "0") }), el("strong", { text: r[0] }), el("span", { text: r[2] })]); })); }],
      ["Kazananlar", function () { return el("ul", { class: "od-yil-kazanan" }, OD.YILLAR[0].kazanan.map(function (w) { var k = OD.kat(w.kat); return el("li", {}, [el("span", { class: "od-plaket__ikon" }, [ik(k.ikon)]), el("span", {}, [el("span", { class: "od-yil-kazanan__kat", text: k.ad }), el("strong", { text: w.ad })])]); })); }],
      ["Yılın fotoğrafları", function () { return el("div", { class: "ak-galeri" }, [1, 3, 5, 7, 9, 11, 13, 15].map(function (i) { return el("img", { src: demo(i), alt: "", loading: "lazy" }); })); }]
    ];
    var sayfa = el("article", { class: "od-al__sayfa" }), sayac = el("span", { class: "rakam od-al__sayac" });
    var geri = el("button", { type: "button", class: "hap hap--ikon" }, [ik("sol"), el("span", { text: "Önceki" })]), ileri = el("button", { type: "button", class: "hap hap--dolu hap--ikon" }, [el("span", { text: "Sonraki" }), ik("sag")]);
    function ciz(yon) { sayfa.replaceChildren(el("span", { class: "od-al__no rakam", "aria-hidden": "true", text: String(n + 1).padStart(2, "0") }), el("h2", { class: "ak-bas__ad" }, [ik("dosya"), el("span", { text: B[n][0] })]), B[n][1]()); sayac.textContent = (n + 1) + " / " + B.length; geri.disabled = n === 0; ileri.disabled = n === B.length - 1; adresGuncelle("sayfa", n ? String(n + 1) : ""); if (yon && sayfa.animate && !azHareket) { sayfa.animate([{ transform: "perspective(1600px) rotateY(" + (yon > 0 ? -18 : 18) + "deg)", opacity: 0.2, transformOrigin: yon > 0 ? "left center" : "right center" }, { transform: "none", opacity: 1 }], { duration: 450, easing: "cubic-bezier(.2,.7,.2,1)" }); } }
    geri.addEventListener("click", function () { if (n > 0) { n -= 1; ciz(-1); } }); ileri.addEventListener("click", function () { if (n < B.length - 1) { n += 1; ciz(1); } });
    var ic = el("ol", { class: "od-almanak__icindekiler od-al__ic" }, B.map(function (b, i) { var d = el("button", { type: "button", class: "od-al__git" }, [el("span", { class: "rakam", text: String(i + 1).padStart(2, "0") }), el("span", { text: b[0] })]); d.addEventListener("click", function () { var y = i > n ? 1 : -1; n = i; ciz(y); }); return el("li", {}, [d]); }));
    ekle(kap, el("div", { class: "od-al" }, [ic, el("div", { class: "od-al__kitap" }, [sayfa, el("div", { class: "od-al__alt" }, [geri, sayac, ileri])])])); ciz(0);
  }
  /* Jüri üyesi ve yıl detayı */
  DETAY_EK.juri = function () {
    var j = OD.JURI[Number(P.get("id")) - 1]; if (!j) { bulunamadi(); return; }
    odUst(j.ad, j.unvan + " · " + j.kurum, [["Jüri", "oduller.html?bolum=juri"], [j.ad]]);
    var kap = bolum("bolum--sayfa od-sayfa");
    ekle(kap, el("div", { class: "od-jd" }, [el("span", { class: "od-juri__cerceve od-juri__cerceve--buyuk" }, [el("img", { src: j.gorsel, alt: j.ad })]), el("div", {}, [el("p", { class: "od-jd__oz", text: j.ozgecmis }), el("p", { class: "ak-bas__alt", text: "Görev aldığı yıllar" }), el("ul", { class: "ak-cip-liste" }, j.yillar.map(function (y) { return el("li", { class: "rakam", text: String(y) }); }))])]));
    zebra("İlgili röportaj", "mikrofon", [el("div", { class: "ud-haberler" }, (I.rListe ? I.rListe() : HABERLER).slice(j.id % 3, j.id % 3 + 3).map(listeKart))]);
  };
  DETAY_EK.yil = function () {
    var y = OD.YILLAR[Number(P.get("id")) - 1]; if (!y) { bulunamadi(); return; }
    odUst("Ödüller " + y.yil, "Bütün kategoriler, kazananlar ve finalistler.", [["Geçmiş yıllar", "oduller.html?bolum=gecmis-yillar"], [String(y.yil)]]);
    var kap = bolum("bolum--sayfa od-sayfa");
    ekle(kap, el("div", { class: "od-plaketler" }, y.kazanan.map(function (w) { var k = OD.kat(w.kat); return el("article", { class: "od-plaket" }, [el("span", { class: "od-plaket__ikon" }, [ik(k.ikon)]), el("span", { class: "od-plaket__tanim", text: k.ad }), el("strong", { class: "od-plaket__ad", text: w.ad }), el("span", { class: "od-plaket__gecen" }, [ik("odul"), el("span", { text: "Kazanan" })])]); })));
    zebra("Finalistler", "odul", [el("div", { class: "od-finalistler" }, OD.FINAL.kobi.concat(OD.FINAL.takim).slice(0, 6).map(function (f) { return el("article", { class: "od-finalist" }, [el("img", { src: f.gorsel, alt: "", loading: "lazy" }), el("span", { class: "od-finalist__alt", text: f.alt }), el("strong", { text: f.ad })]); }))]);
    zebra("Tören galerisi", "foto", [el("div", { class: "ak-galeri" }, [2, 4, 6, 8].map(function (i) { return el("img", { src: demo(i), alt: "", loading: "lazy" }); }))], bag("Almanak", "oduller.html?bolum=yillik-almanak", "hap hap--kucuk hap--ikon"));
  };
  /* Kazanan rozeti: firma, takım ve ürün profillerinde başlığın altında */
  function odulRozetiEkle() {
    var h1 = document.querySelector(".lh h1"); if (!h1 || document.querySelector(".od-rozet")) { return; }
    var ad = h1.textContent.trim(), w = OD.KAZANAN.filter(function (x) { return x.ad === ad; })[0]; if (!w) { return; }
    h1.insertAdjacentElement("afterend", el("a", { class: "od-rozet", href: "oduller.html?kategori=" + w.kat }, [ik("odul"), el("span", { text: "Ödüller 2025, " + OD.kat(w.kat).ad })]));
  }
  /* ═════════ MÜDAFAA HAFIZASI: MÜZE KORİDORU ═════════
     Ziyaretçi dönem dönem ilerleyen bir koridorda yürür; eski dönemler siyah beyaz, bugüne yaklaştıkça renklenir.
     Tarihî kişi ve kurum adları kullanılır; kesin olmayan tarih yerine dönem yazılır. */
  var HF = (function () {
    var DONEM = [
      { id: "1920", ad: "1920'ler", ozet: "Uçak ve motor üretimi için ilk fabrikaların kurulduğu, kadroların yurt dışında yetiştiği yıllar. Havacılık, genç cumhuriyetin önceliklerinden biridir.", gorsel: "assets/foto/demo-07.jpg", renk: 0 },
      { id: "1930", ad: "1930-40'lar", ozet: "Özel girişimcilerin yerli uçak tasarımına giriştiği dönem. Fabrikalar kurulur, özgün tasarımlar ilk kez göğe çıkar.", gorsel: "assets/foto/demo-09.jpg", renk: 0.1 },
      { id: "1950", ad: "1950-60'lar", ozet: "İhtiyaçların ağırlıklı olarak yurt dışından karşılandığı yıllar. Yerli üretim yavaşlar, bakım ve onarım öne çıkar.", gorsel: "assets/foto/demo-11.jpg", renk: 0.25 },
      { id: "1970", ad: "1970'ler", ozet: "Kendi imkânlarıyla üretme kararının kurumsal yapılara dönüştüğü dönem. Vakıf şirketleri ve ilk büyük kuruluşlar bu yıllarda doğar.", gorsel: "assets/foto/demo-12.jpg", renk: 0.45 },
      { id: "1980", ad: "1980-90'lar", ozet: "Tedarik makamının kurulduğu, lisans altında üretimle altyapının geliştiği yıllar.", gorsel: "assets/foto/hangar-anadolu.jpg", renk: 0.65 },
      { id: "2000", ad: "2000'ler", ozet: "Ana platformlarda tasarım sorumluluğunun yerli sanayiye geçtiği dönem.", gorsel: "assets/foto/hangar-altay.jpg", renk: 0.85 },
      { id: "2010", ad: "2010 sonrası", ozet: "Yerli ürünlerin dünya pazarına açıldığı, insansız sistemlerin öne çıktığı dönem.", gorsel: "assets/foto/hangar-kizilelma.jpg", renk: 1 }
    ];
    /* Olaylar: alan (Hava, Kara, Deniz, Elektronik, Kurumlar, Kişiler), çipler [tür, ad, bağlantı] */
    var OLAY = [
      { id: "vecihi", donem: "1920", yil: "1925", baslik: "Vecihi K-VI uçağı", metin: "Vecihi Hürkuş'un tasarladığı uçak, yerli tasarımın ilk örnekleri arasında anılır.", alan: "Hava", gorsel: "assets/foto/demo-07.jpg", cip: [["kisi", "Vecihi Hürkuş", "detay.html?tur=kisi&id=vecihi"]] },
      { id: "tayyare-cemiyeti", donem: "1920", yil: "1925", baslik: "Türk Tayyare Cemiyeti kuruldu", metin: "Havacılığı desteklemek için kurulan cemiyet, bugünkü Türk Hava Kurumu'nun öncülüdür.", alan: "Kurumlar", gorsel: "assets/foto/demo-03.jpg", cip: [["kurum", "Türk Hava Kurumu", ""]] },
      { id: "kayseri", donem: "1920", yil: "1926", baslik: "Kayseri Tayyare Fabrikası", metin: "Uçak üretimi ve bakımı için kurulan fabrika, sanayileşmenin ilk adımlarındandır.", alan: "Hava", gorsel: "", cip: [["kurum", "Kayseri Tayyare Fabrikası", ""]] },
      { id: "demirag", donem: "1930", yil: "1936", baslik: "Nuri Demirağ uçak fabrikası", metin: "Girişimci Nuri Demirağ, İstanbul'da özel bir uçak fabrikası kurdu.", alan: "Hava", gorsel: "assets/foto/demo-09.jpg", cip: [["kisi", "Nuri Demirağ", "detay.html?tur=kisi&id=demirag"]] },
      { id: "nud", donem: "1930", yil: "1930'lar", baslik: "Nu.D. uçakları", metin: "Fabrikada tasarlanan eğitim ve yolcu uçakları üretildi.", alan: "Hava", gorsel: "assets/foto/demo-02.jpg", cip: [["kisi", "Nuri Demirağ", "detay.html?tur=kisi&id=demirag"], ["urun", "Hürjet", "urun.html?id=t7"]] },
      { id: "o-ilk-proje", donem: "1930", yil: "1930'lar", baslik: "Örnek İlk Proje 1 hangardan çıktı", metin: "Tasarımdan ilk teste uzanan sürecin ilk adımı.", alan: "Hava", gorsel: "assets/foto/demo-10.jpg", cip: [["proje", "Örnek İlk Proje 1", "detay.html?tur=proje&id=1"]] },
      { id: "mke", donem: "1950", yil: "1950", baslik: "Makine ve Kimya Endüstrisi Kurumu", metin: "Askerî fabrikalar tek çatı altında toplandı.", alan: "Kurumlar", gorsel: "assets/foto/demo-11.jpg", cip: [["kurum", "MKE", ""]] },
      { id: "o-bakim", donem: "1950", yil: "1960'lar", baslik: "Örnek bakım merkezi açıldı", metin: "Yurt dışından alınan sistemlerin bakımı için yerli altyapı.", alan: "Kara", gorsel: "", cip: [] },
      { id: "o-tekne", donem: "1970", yil: "1970'ler", baslik: "Örnek İlk Proje 3 denize indirildi", metin: "Yerli tasarım tekne için ilk deniz denemeleri.", alan: "Deniz", gorsel: "assets/foto/demo-11.jpg", cip: [["proje", "Örnek İlk Proje 3", "detay.html?tur=proje&id=3"]] },
      { id: "tusas", donem: "1970", yil: "1973", baslik: "TUSAŞ kuruldu", metin: "Havacılık sanayisi için kurulan şirket, bugünkü ana yüklenicilerden biridir.", alan: "Kurumlar", gorsel: "assets/foto/hangar-kizilelma.jpg", cip: [["kurum", "TUSAŞ", ""]] },
      { id: "aselsan", donem: "1970", yil: "1975", baslik: "ASELSAN kuruldu", metin: "Haberleşme ihtiyacı için kurulan şirket elektronik sanayisinin temelini attı.", alan: "Elektronik", gorsel: "assets/foto/demo-04.jpg", cip: [["kurum", "ASELSAN", ""]] },
      { id: "havelsan", donem: "1980", yil: "1982", baslik: "HAVELSAN kuruldu", metin: "Yazılım ve sistem entegrasyonu alanında kurulan şirket.", alan: "Elektronik", gorsel: "", cip: [["kurum", "HAVELSAN", ""]] },
      { id: "sageb", donem: "1980", yil: "1985", baslik: "Tedarik makamı kuruldu", metin: "Savunma sanayisinin geliştirilmesi için bugünkü Savunma Sanayii Başkanlığı'nın öncülü kuruldu.", alan: "Kurumlar", gorsel: "assets/foto/hangar-anadolu.jpg", cip: [["kurum", "Savunma Sanayii Başkanlığı", "akademi.html?kurum=ssb"]] },
      { id: "roketsan", donem: "1980", yil: "1988", baslik: "ROKETSAN kuruldu", metin: "Roket ve füze sistemleri için kurulan şirket.", alan: "Kurumlar", gorsel: "assets/foto/demo-12.jpg", cip: [["kurum", "ROKETSAN", "akademi.html?kurum=roketsan"]] },
      { id: "o-test", donem: "1980", yil: "1980'ler", baslik: "Örnek Öncü 3 test merkezini açtı", metin: "Yerli ölçüm altyapısının kurulduğu gün.", alan: "Kişiler", gorsel: "assets/foto/demo-09.jpg", cip: [["kisi", "Örnek Öncü 3", "detay.html?tur=kisi&id=3"]] },
      { id: "o-roket", donem: "2000", yil: "2000'ler", baslik: "Örnek İlk Proje 5 ilk atışını yaptı", metin: "Roket programında ilk başarılı atış denemesi.", alan: "Kara", gorsel: "assets/foto/demo-12.jpg", cip: [["proje", "Örnek İlk Proje 5", "detay.html?tur=proje&id=5"]] },
      { id: "o-tank", donem: "2000", yil: "2000'ler", baslik: "Ana muharebe tankında tasarım başladı", metin: "Ana platformlarda tasarım sorumluluğu yerli sanayiye geçti.", alan: "Kara", gorsel: "assets/foto/hangar-altay.jpg", cip: [["urun", "Altay", "urun.html?id=t1"]] },
      { id: "o-iha", donem: "2010", yil: "2010'lar", baslik: "İnsansız sistemler ihracatı", metin: "Yerli insansız hava araçları dünya pazarına açıldı.", alan: "Hava", gorsel: "assets/foto/hangar-kizilelma.jpg", cip: [["urun", "Kızılelma", "urun.html?id=t2"]] }
    ];
    /* Ödüller: her yılın kazananları o yılın kaydı olarak */
    if (typeof OD !== "undefined") { OD.YILLAR.slice().reverse().forEach(function (y) { OLAY.push({ id: "odul-" + y.yil, donem: "2010", yil: String(y.yil), baslik: "Ödüller " + y.yil + " kazananları", metin: y.kazanan.map(function (k) { return k.ad; }).slice(0, 3).join(", ") + " ve diğerleri.", alan: "Kurumlar", gorsel: "", cip: [["odul", "Ödüller " + y.yil, "detay.html?tur=yil&id=" + (OD.YILLAR.indexOf(y) + 1)]] }); }); }
    var KISI = [
      { id: "vecihi", ad: "Vecihi Hürkuş", yillar: "1896–1969", rol: "Pilot ve uçak tasarımcısı", metin: "Yerli uçak tasarımının öncülerinden; kendi tasarladığı uçaklarla uçtu.", gorsel: "assets/foto/demo-07.jpg" },
      { id: "demirag", ad: "Nuri Demirağ", yillar: "1886–1957", rol: "Sanayici", metin: "Kendi uçak fabrikasını kuran girişimci.", gorsel: "assets/foto/demo-09.jpg" }
    ].concat(S.hafiza.kisiler.slice(0, 4).map(function (k, n) { return { id: String(n + 1), ad: k.baslik, yillar: "Doğum ve ölüm yılı belge bekliyor", rol: k.ust, metin: k.metin, gorsel: k.gorsel || demo(n + 6) }; }));
    var PROJE = S.hafiza.projeler.map(function (p, n) { return { id: n + 1, ad: p.baslik, tur: p.ust, metin: p.metin, gorsel: p.gorsel || demo(n + 10), bugun: URUNLER[(n * 4) % URUNLER.length], fark: ["40 yıl", "55 yıl", "50 yıl", "35 yıl", "30 yıl", "45 yıl"][n] }; });
    var MUZE = [
      { id: "havacilik-ist", ad: "İstanbul Havacılık Müzesi", sehir: "İstanbul", lat: 40.98, lon: 28.82, tur: "Hava", gorsel: "assets/foto/hangar-kizilelma.jpg" },
      { id: "deniz-ist", ad: "Deniz Müzesi", sehir: "İstanbul", lat: 41.04, lon: 29.0, tur: "Deniz", gorsel: "assets/foto/hangar-anadolu.jpg" },
      { id: "askeri-ist", ad: "Askerî Müze", sehir: "İstanbul", lat: 41.05, lon: 28.99, tur: "Kara", gorsel: "assets/foto/hangar-altay.jpg" },
      { id: "rmk", ad: "Rahmi M. Koç Müzesi", sehir: "İstanbul", lat: 41.04, lon: 28.95, tur: "Sanayi", gorsel: "assets/foto/demo-10.jpg" },
      { id: "canakkale", ad: "Çanakkale Deniz Müzesi", sehir: "Çanakkale", lat: 40.15, lon: 26.4, tur: "Deniz", gorsel: "assets/foto/demo-11.jpg" },
      { id: "o-ankara", ad: "Örnek Havacılık Müzesi", sehir: "Ankara", lat: 39.93, lon: 32.86, tur: "Hava", gorsel: "assets/foto/demo-03.jpg" },
      { id: "o-eskisehir", ad: "Örnek Uçak Müzesi", sehir: "Eskişehir", lat: 39.78, lon: 30.52, tur: "Hava", gorsel: "assets/foto/demo-05.jpg" }
    ];
    var ARSIV = ["Belge", "Fotoğraf", "Dergi", "Afiş", "Film"].reduce(function (l, t, i) { return l.concat([0, 1, 2].map(function (k) { var n = i * 3 + k, o = OLAY[(n * 2) % OLAY.length]; return { id: n + 1, tur: t, baslik: t + ": " + o.baslik, donem: o.donem, gorsel: demo(n % 16 + 1), kunye: "Arşiv no. MM-A-" + String(n + 101) + " · " + DONEM.filter(function (d) { return d.id === o.donem; })[0].ad, olay: o.id }; })); }, []);
    var KAYIT = [{ ad: "Örnek Emekli Mühendis", baslik: "İlk test sahasında geçen yıllar", sure: "42:10", tur: "video", gorsel: demo(9) }, { ad: "Örnek Emekli Yönetici", baslik: "Bir fabrikanın kuruluşu", sure: "28:35", tur: "ses", gorsel: demo(7) }, { ad: "Örnek Emekli Pilot", baslik: "Prototipin ilk uçuşu", sure: "35:02", tur: "video", gorsel: demo(3) }, { ad: "Örnek Emekli Teknisyen", baslik: "Atölyeden hangara", sure: "19:48", tur: "ses", gorsel: demo(11) }];
    var KURUMT = D.firmalar.slice(0, 6).map(function (f, n) { return { ad: f.ad, yil: [1975, 1982, 1990, 1998, 2004, 2012][n], url: "firma.html?id=" + f.id + "&sekme=tarihce" }; }).sort(function (a, b) { return a.yil - b.yil; });
    function olay(id) { return OLAY.filter(function (o) { return o.id === id; })[0]; }
    return { DONEM: DONEM, OLAY: OLAY, KISI: KISI, PROJE: PROJE, MUZE: MUZE, ARSIV: ARSIV, KAYIT: KAYIT, KURUMT: KURUMT, olay: olay };
  })();
  var HF_CIP_IKON = { kisi: "kisi", kurum: "firmalar", urun: "envanter", proje: "hangar", odul: "odul" };
  function hfCipler(o) { return o.cip.length ? el("span", { class: "hf-cipler" }, o.cip.map(function (c) { return c[2] ? el("a", { class: "hf-cip", href: c[2] }, [ik(HF_CIP_IKON[c[0]] || "etiket"), el("span", { text: c[1] })]) : el("span", { class: "hf-cip" }, [ik(HF_CIP_IKON[c[0]] || "etiket"), el("span", { text: c[1] })]); })) : null; }
  function hfOlayKart(o) {
    var d = HF.DONEM.filter(function (x) { return x.id === o.donem; })[0];
    return el("article", { class: "hf-olay" + (o.gorsel ? "" : " hf-olay--gorselsiz"), style: "--renk:" + (d ? d.renk : 1) }, [o.gorsel ? el("img", { class: "hf-olay__g", src: o.gorsel, alt: "", loading: "lazy" }) : el("span", { class: "hf-olay__yok", "aria-hidden": "true" }, [ik("hafiza")]), el("span", { class: "hf-olay__yil rakam", text: o.yil }), el("h3", { class: "hf-olay__bas" }, [bag(o.baslik, "detay.html?tur=olay&id=" + o.id)]), el("p", { class: "hf-olay__metin", text: o.metin }), hfCipler(o)]);
  }
  function hfBugun() {
    var K = D.tarihteBugun || [], g = new Date(); g.setHours(12, 0, 0, 0);
    var pano = el("section", { class: "hf-bugun", "aria-live": "polite" });
    function anahtar(d) { return String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
    function ciz() {
      var k = K.filter(function (x) { return x.gun === anahtar(g); })[0], o = k && HF.olay(k.olay);
      var geri = el("button", { type: "button", class: "hf-bugun__ok", "aria-label": "Önceki gün" }, [ik("sol")]), ileri = el("button", { type: "button", class: "hf-bugun__ok", "aria-label": "Sonraki gün" }, [ik("sag")]);
      geri.addEventListener("click", function () { g.setDate(g.getDate() - 1); gecis(ciz); }); ileri.addEventListener("click", function () { g.setDate(g.getDate() + 1); gecis(ciz); });
      pano.replaceChildren(el("div", { class: "hf-bugun__tarih" }, [el("span", { class: "hf-bugun__etiket" }, [ik("takvim"), el("span", { text: "Bugün tarihte" })]), el("strong", { class: "hf-bugun__gun rakam", text: String(g.getDate()) }), el("span", { class: "hf-bugun__ay", text: g.toLocaleDateString("tr-TR", { month: "long" }) }), el("span", { class: "hf-bugun__oklar" }, [geri, ileri])]),
        k ? el("div", { class: "hf-bugun__govde" }, [el("span", { class: "hf-bugun__yil rakam", text: k.yil }), el("p", { class: "hf-bugun__bas", text: k.baslik }), el("p", { class: "hf-bugun__metin", text: k.metin }), o ? bag("Olayı aç", "detay.html?tur=olay&id=" + o.id, "hap hap--ikon hf-bugun__bag") : null]) : el("div", { class: "hf-bugun__govde hf-bugun__govde--bos" }, [el("p", { class: "hf-bugun__bas", text: "Bu gün için kayıt yok" }), el("p", { class: "hf-bugun__metin", text: "Arşivde bu güne ait bir olay henüz yok. Elinde bir belge varsa paylaş; kayıt buraya eklenir." }), bag("Belge öner", "hafiza.html?bolum=belge-oner", "hap hap--ikon hf-bugun__bag")]),
        k && k.gorsel ? el("img", { class: "hf-bugun__g", src: k.gorsel, alt: "" }) : el("span", { class: "hf-bugun__g hf-bugun__g--yok", "aria-hidden": "true" }, [ik("hafiza")]));
    }
    ciz(); return pano;
  }
  function hfRay(hedefler) {
    var ray = el("nav", { class: "hf-ray", "aria-label": "Dönemler" }, [el("div", { class: "kap hf-ray__ic" }, HF.DONEM.map(function (d) { var a = el("a", { class: "hf-ray__d", href: "#hf-" + d.id }, [el("span", { text: d.ad })]); a.dataset.d = d.id; a.addEventListener("click", function (e) { var h = document.getElementById("hf-" + d.id); if (h) { e.preventDefault(); h.scrollIntoView({ behavior: azHareket ? "auto" : "smooth" }); } }); return a; }))]);
    if ("IntersectionObserver" in window) { var g = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { ray.querySelectorAll(".hf-ray__d").forEach(function (a) { var v = a.dataset.d === e.target.dataset.d; a.toggleAttribute("aria-current", v); if (v && a.scrollIntoView && ray.scrollWidth > ray.clientWidth) { a.parentNode.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" }); } }); } }); }, { rootMargin: "-45% 0px -50% 0px" }); window.setTimeout(function () { (hedefler || []).forEach(function (x) { g.observe(x); }); }, 50); }
    return ray;
  }
  function hfKoridor(liste) {
    var odalar = HF.DONEM.map(function (d) {
      var ol = liste.filter(function (o) { return o.donem === d.id; });
      var oda = el("section", { class: "hf-oda", id: "hf-" + d.id, style: "--renk:" + d.renk }, [el("img", { class: "hf-oda__fon", src: d.gorsel, alt: "", loading: "lazy" }), el("div", { class: "kap hf-oda__ic" }, [el("div", { class: "hf-oda__bas" }, [el("span", { class: "hf-oda__cizgi", "aria-hidden": "true" }), el("h2", { class: "hf-oda__ad" }, [ik("hafiza"), el("span", { text: d.ad })]), el("p", { class: "hf-oda__ozet", text: d.ozet })]), ol.length ? el("div", { class: "hf-oda__olaylar" }, ol.map(hfOlayKart)) : el("p", { class: "hf-oda__bos", text: "Bu dönemde seçili süzgece uyan olay yok." })])]);
      oda.dataset.d = d.id; return oda;
    });
    return odalar;
  }
  function hfUst(baslik, metin, yol) { var lh = ustAlan({ yol: [["Müdafaa Hafızası", "hafiza.html"]].concat(yol || [[baslik]]), etiket: "Müdafaa Hafızası", baslik: baslik, metin: metin, anahtar: "hafiza" }); lh.classList.add("hf-lh"); return lh; }
  SAYFALAR.hafiza = function () {
    var bol = P.get("bolum") || "";
    if (bol === "zaman-cizelgesi") { hfZaman(); return; }
    if (bol === "arsivden") { hfArsiv(); return; }
    if (bol === "belge-oner") { hfBelgeOner(); return; }
    var lh = ustAlan({ yol: [["Müdafaa Hafızası"]], etiket: "Müdafaa Hafızası", baslik: "Müdafaa Hafızası", metin: "Türk savunma sanayisinin yüz yılı, belge belge.", anahtar: "hafiza" }); lh.classList.add("hf-lh");
    var kap = bolum("bolum--sayfa hf-sayfa"); ekle(kap, hfBugun());
    var odalar = hfKoridor(HF.OLAY);
    kok.appendChild(hfRay(odalar));
    var koridor = el("div", { class: "hf-koridor" }, odalar); kok.appendChild(koridor);
    var alt = bolum("bolum--sayfa hf-koridor-alt"); ekle(alt, el("div", { class: "hf-koridor-alt__ic" }, [bag("Zaman çizelgesinin tamamı", "hafiza.html?bolum=zaman-cizelgesi", "hap hap--dolu hap--ikon"), el("span", { class: "ak-bas__alt", text: HF.OLAY.length + " olay, " + HF.DONEM.length + " dönem" })]));
    /* 5. Kurucular ve öncüler (müze duvarı) */
    var dv = bolum("bolum--sayfa hf-duvar-bant"); dv.parentNode.id = "hf-kurucular";
    ekle(dv, el("h2", { class: "ak-bas__ad hf-duvar__bas" }, [ik("kisi"), el("span", { text: "Kurucular ve öncüler" })]), el("div", { class: "hf-duvar" }, HF.KISI.map(function (k) { return el("a", { class: "hf-portre", href: "detay.html?tur=kisi&id=" + k.id }, [el("span", { class: "hf-portre__cerceve" }, [el("img", { src: k.gorsel, alt: k.ad, loading: "lazy" })]), el("strong", { text: k.ad }), el("span", { class: "hf-portre__yil", text: k.yillar }), el("span", { class: "hf-portre__metin", text: k.metin })]); })));
    /* 6. O zaman, bugün */
    zebra("O zaman, bugün", "hangar", [el("div", { class: "hf-ikili" }, HF.PROJE.slice(0, 4).map(function (p) { return el("article", { class: "hf-cift" }, [el("a", { class: "hf-cift__eski", href: "detay.html?tur=proje&id=" + p.id }, [el("img", { src: p.gorsel, alt: "", loading: "lazy" }), el("span", { class: "hf-cift__etiket", text: "O zaman" }), el("strong", { text: p.ad })]), el("span", { class: "hf-cift__ok" }, [ik("sag"), el("span", { class: "rakam", text: p.fark })]), el("a", { class: "hf-cift__yeni", href: "urun.html?id=" + encodeURIComponent(p.bugun.id) }, [el("img", { src: p.bugun.gorsel, alt: "", loading: "lazy" }), el("span", { class: "hf-cift__etiket", text: "Bugün" }), el("strong", { text: p.bugun.ad })])]); }))]);
    kok.lastElementChild.id = "hf-projeler";
    /* 7. Sözlü tarih */
    var k0 = HF.KAYIT[0];
    zebra("Sözlü tarih", "mikrofon", [el("div", { class: "hf-sozlu" }, [el("a", { class: "hf-sozlu__one", href: "video.html?id=v1" }, [el("img", { src: k0.gorsel, alt: "", loading: "lazy" }), el("span", { class: "rozet-cam hf-rozet" }, [ik(k0.tur === "video" ? "oynat" : "kulaklik"), el("span", { text: k0.tur === "video" ? "İzle" : "Dinle" })]), el("span", { class: "hf-sozlu__govde" }, [el("span", { class: "hf-sozlu__ad", text: k0.ad }), el("strong", { text: k0.baslik }), el("span", { class: "rakam", text: k0.sure })])]), el("ul", { class: "hf-sozlu__liste" }, HF.KAYIT.slice(1).map(function (k, n) { return el("li", {}, [el("a", { class: "hf-sozlu__oge", href: k.tur === "video" ? "video.html?id=v" + (n + 2) : "podcast.html?kategori=kariyer-akademi-ve-tarih" }, [el("span", { class: "hf-sozlu__k" }, [el("img", { src: k.gorsel, alt: "", loading: "lazy" }), el("span", { class: "rozet-cam hf-rozet" }, [ik(k.tur === "video" ? "oynat" : "kulaklik")])]), el("span", { class: "hf-sozlu__govde" }, [el("span", { class: "hf-sozlu__ad", text: k.ad }), el("strong", { text: k.baslik }), el("span", { class: "rakam", text: k.sure })])])]); }))])]);
    /* 8. Arşivden: belge masası */
    zebra("Arşivden", "dosya", [hfMasa(HF.ARSIV.slice(0, 8))], bag("Belge öner", "hafiza.html?bolum=belge-oner", "hap hap--kucuk hap--ikon"));
    kok.lastElementChild.id = "hf-arsiv";
    /* 9. Müzeler */
    zebra("Müzeler ve gezilecek yerler", "konum", [hfMuzeler()]); kok.lastElementChild.id = "hf-muzeler";
    /* 10. Kurum tarihçeleri */
    zebra("Kurum tarihçeleri", "firmalar", [el("div", { class: "hf-kurumlar" }, HF.KURUMT.map(function (k) { return el("a", { class: "hf-kurum", href: k.url }, [ureticiLogo(k.ad), el("span", { class: "hf-kurum__yil rakam", text: String(k.yil) }), el("strong", { text: k.ad })]); }))]);
    var capa = { "kurucular-ve-onculer": "hf-kurucular", "ilk-projeler": "hf-projeler", "muzeler-ve-gezilecek-yerler": "hf-muzeler" }[bol];
    if (capa) { window.setTimeout(function () { var h = document.getElementById(capa); if (h) { h.scrollIntoView(); } }, 60); }
  };
  /* Belge masası ve büyük görüntüleyici */
  function hfGoruntule(b) {
    var d = el("dialog", { class: "hf-gor", "aria-label": b.baslik }), olc = 1, img = el("img", { class: "hf-gor__g", src: b.gorsel, alt: b.baslik });
    function uygula() { img.style.transform = "scale(" + olc + ")"; }
    var kapat = el("button", { type: "button", class: "hf-gor__d", "aria-label": "Kapat" }, [ik("kapat")]), arti = el("button", { type: "button", class: "hf-gor__d", "aria-label": "Yakınlaştır" }, [ik("arti")]), eksi = el("button", { type: "button", class: "hf-gor__d", "aria-label": "Uzaklaştır" }, [ik("eksi")]);
    kapat.addEventListener("click", function () { d.close(); }); arti.addEventListener("click", function () { olc = Math.min(3, olc + 0.5); uygula(); }); eksi.addEventListener("click", function () { olc = Math.max(1, olc - 0.5); uygula(); });
    var o = HF.olay(b.olay);
    d.append(el("div", { class: "hf-gor__ust" }, [el("strong", { text: b.baslik }), el("span", { class: "hf-gor__araclar" }, [eksi, arti, kapat])]), el("div", { class: "hf-gor__sahne" }, [img]), el("div", { class: "hf-gor__alt" }, [el("span", { text: b.kunye }), o ? el("span", {}, [el("span", { text: "Bu belgenin geçtiği olay: " }), bag(o.baslik, "detay.html?tur=olay&id=" + o.id)]) : null]));
    d.addEventListener("close", function () { d.remove(); }); document.body.appendChild(d); d.showModal(); kapat.focus();
  }
  function hfMasa(l) { return el("div", { class: "hf-masa" }, l.map(function (b, n) { var k = el("button", { type: "button", class: "hf-belge hf-belge--" + norm(b.tur), style: "--egim:" + ([-4, 3, -2, 5, -3, 2, -5, 4][n % 8]) + "deg" }, [el("img", { src: b.gorsel, alt: "", loading: "lazy" }), el("span", { class: "hf-belge__tur", text: b.tur }), el("span", { class: "hf-belge__ad", text: b.baslik })]); k.addEventListener("click", function () { hfGoruntule(b); }); return k; })); }
  function hfMuzeler(odak) {
    var secili = odak || "", liste = el("ul", { class: "hf-muze-liste" }), noktalar = HF.MUZE.map(function (m) { return { ad: m.ad + ", " + m.sehir, lat: m.lat, lon: m.lon, id: m.id }; });
    var harita = akHarita("tr", noktalar, function (n) { secili = n.id; ciz(); var li = liste.querySelector("[data-id='" + n.id + "']"); if (li && li.scrollIntoView) { li.scrollIntoView({ block: "nearest" }); } });
    function ciz() { harita.querySelectorAll(".ak-nokta").forEach(function (b, i) { b.setAttribute("aria-pressed", HF.MUZE[i].id === secili ? "true" : "false"); }); liste.replaceChildren.apply(liste, HF.MUZE.map(function (m, i) { var li = el("li", { class: "hf-muze" + (m.id === secili ? " hf-muze--secili" : "") }, [el("img", { src: m.gorsel, alt: "", loading: "lazy" }), el("span", { class: "hf-muze__govde" }, [el("span", { class: "hf-muze__tur", text: m.tur + " · " + m.sehir }), bag(m.ad, "detay.html?tur=muze&id=" + m.id, "hf-muze__ad"), el("span", { class: "hf-muze__bilgi", text: "Ziyaret bilgisi müzenin resmî duyurusundan güncellenir." })]), el("button", { type: "button", class: "hf-muze__haritada", "aria-label": m.ad + " haritada göster" }, [ik("konum")])]); li.dataset.id = m.id; li.querySelector(".hf-muze__haritada").addEventListener("click", function () { secili = m.id; ciz(); harita.scrollIntoView({ block: "nearest", behavior: azHareket ? "auto" : "smooth" }); }); return li; })); }
    ciz(); return el("div", { class: "hf-muzeler" }, [harita, liste]);
  }
  /* ───── Alt sayfalar ───── */
  function hfZaman() {
    hfUst("Zaman Çizelgesi", "Dönem dönem bütün olaylar; alana göre süz, koridor ya da liste olarak oku.");
    var kap = bolum("bolum--sayfa hf-sayfa"), alan = "Tümü", gorunum = P.get("gorunum") === "liste" ? "liste" : "koridor", hedef = el("div", { class: "hf-zaman" });
    var cipler = el("div", { class: "ak-cipler ak-cipler--kaydir", role: "group", "aria-label": "Alan" }, ["Tümü", "Hava", "Kara", "Deniz", "Elektronik", "Kurumlar", "Kişiler"].map(function (t) { var b = el("button", { type: "button", class: "lk__cip", "aria-pressed": t === alan ? "true" : "false", text: t }); b.addEventListener("click", function () { alan = t; cipler.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); gecis(ciz); }); return b; }));
    var gor = el("div", { class: "ak-gorunum", role: "group", "aria-label": "Görünüm" }, [["koridor", "Koridor", "hafiza"], ["liste", "Liste", "sirala"]].map(function (g) { var b = el("button", { type: "button", class: "ak-gorunum__d", "aria-pressed": gorunum === g[0] ? "true" : "false" }, [ik(g[2]), el("span", { text: g[1] })]); b.addEventListener("click", function () { gorunum = g[0]; gor.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); adresGuncelle("gorunum", g[0] === "liste" ? "liste" : ""); gecis(ciz); }); return b; }));
    ekle(kap, el("div", { class: "ak-suz" }, [cipler, gor]));
    function ciz() {
      var l = HF.OLAY.filter(function (o) { return alan === "Tümü" || o.alan === alan; });
      if (!l.length) { hedef.replaceChildren(el("div", { class: "kap" }, [el("div", { class: "uy-bos" }, [el("span", { class: "uy-bos__ikon" }, [ik("suzgec")]), el("p", { class: "uy-bos__bas", text: "Bu alanda olay yok" }), el("p", { text: "Başka bir alan seç ya da Tümü'ne dön." })])])); return; }
      if (gorunum === "koridor") { hedef.replaceChildren.apply(hedef, hfKoridor(l)); return; }
      var yillar = {}, sira = []; l.forEach(function (o) { if (!yillar[o.yil]) { yillar[o.yil] = []; sira.push(o.yil); } yillar[o.yil].push(o); });
      hedef.replaceChildren(el("div", { class: "kap hf-liste" }, sira.map(function (y) { return el("section", { class: "hf-liste__yil" }, [el("h2", { class: "ak-pr__ay-bas" }, [ik("takvim"), el("span", { class: "rakam", text: y })]), el("div", { class: "hf-liste__olaylar" }, yillar[y].map(hfOlayKart))]); })));
    }
    ciz(); kok.appendChild(hfRay(hedef.querySelectorAll ? [].slice.call(hedef.querySelectorAll(".hf-oda")) : [])); kok.appendChild(hedef);
  }
  function hfArsiv() {
    hfUst("Arşivden", "Belgeler, fotoğraflar, dergiler, afişler ve filmler; dönem dönem.");
    var kap = bolum("bolum--sayfa hf-sayfa"), tur = "Tümü", donem = "Tümü", alan = el("div");
    var c1 = el("div", { class: "ak-cipler", role: "group", "aria-label": "Tür" }, ["Tümü", "Belge", "Fotoğraf", "Dergi", "Afiş", "Film"].map(function (t) { var b = el("button", { type: "button", class: "lk__cip", "aria-pressed": t === tur ? "true" : "false", text: t }); b.addEventListener("click", function () { tur = t; c1.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); gecis(ciz); }); return b; }));
    var c2 = el("select", { class: "hf-donem-sec", "aria-label": "Dönem" }, [el("option", { value: "Tümü", text: "Bütün dönemler" })].concat(HF.DONEM.map(function (d) { return el("option", { value: d.id, text: d.ad }); })));
    c2.addEventListener("change", function () { donem = c2.value; gecis(ciz); });
    function ciz() { var l = HF.ARSIV.filter(function (b) { return (tur === "Tümü" || b.tur === tur) && (donem === "Tümü" || b.donem === donem); }); alan.replaceChildren(l.length ? hfMasa(l) : el("div", { class: "uy-bos" }, [el("span", { class: "uy-bos__ikon" }, [ik("suzgec")]), el("p", { class: "uy-bos__bas", text: "Bu süzgeçte belge yok" }), el("p", { text: "Türü ya da dönemi değiştir." })])); }
    ekle(kap, el("div", { class: "ak-suz" }, [c1, c2, bag("Belge öner", "hafiza.html?bolum=belge-oner", "hap hap--ikon")]), alan); ciz();
  }
  function hfBelgeOner() {
    hfUst("Belge öner", "Elindeki belge, fotoğraf ya da afişi arşive kazandır.");
    if (!S.formlar.belge) { S.formlar.belge = { giris: "Belgenin türünü, dönemini ve kaynağını yaz; editör ekibi seninle iletişime geçip dijital kopyasını alır.", alanlar: [["tur", "Belgenin türü", "select", ["Belge", "Fotoğraf", "Dergi", "Afiş", "Film"], true], ["donem", "Dönemi", "select", HF.DONEM.map(function (d) { return d.ad; }), true], ["aciklama", "Açıklama", "textarea", 800, true], ["kaynak", "Kaynağı (kimden, nereden)", "text", 160, true], ["ad", "Adın soyadın", "text", 80, true], ["eposta", "E-posta", "email", 120, true]], dugme: "Belgeyi öner", basari: "Önerin alındı; editör ekibi seninle iletişime geçecek." }; }
    var kap = bolum("bolum--sayfa hf-sayfa"); ekle(kap, el("div", { class: "ak-form-izgara" }, [el("div", {}, [el("h2", { class: "ak-bas__ad" }, [ik("dosya"), el("span", { text: "Nasıl ilerler" })]), el("ol", { class: "ak-adim" }, [["Öner", "Belgeyi kısaca tanıt."], ["İnceleme", "Editör ekibi belgenin dönemini ve kaynağını doğrular."], ["Arşiv", "Dijital kopya arşive ve ilgili olaya eklenir."]].map(function (a, i) { return el("li", {}, [el("span", { class: "ak-adim__no rakam", text: String(i + 1) }), el("strong", { text: a[0] }), el("span", { text: a[1] })]); }))]), form("belge")]));
  }
  /* Olay, kişi, ilk proje ve müze detayları */
  DETAY_EK.olay = function () {
    var o = HF.olay(P.get("id")); if (!o) { bulunamadi(); return; }
    var d = HF.DONEM.filter(function (x) { return x.id === o.donem; })[0], lh = hfUst(o.baslik, o.yil + " · " + d.ad, [["Zaman Çizelgesi", "hafiza.html?bolum=zaman-cizelgesi"], [o.baslik]]); var fon = lh.querySelector(".lh__fon"); if (fon && o.gorsel) { fon.src = o.gorsel; }
    var kap = bolum("bolum--sayfa hf-sayfa"), i = HF.OLAY.indexOf(o), belgeler = HF.ARSIV.filter(function (b) { return b.olay === o.id; });
    ekle(kap, el("div", { class: "hf-od" }, [o.gorsel ? el("img", { class: "hf-od__g", src: o.gorsel, alt: "", style: "--renk:" + d.renk }) : el("span", { class: "hf-od__g hf-olay__yok" }, [ik("hafiza")]), el("div", { class: "hf-od__metin" }, [el("p", { class: "hf-od__tarih" }, [ik("takvim"), el("span", { text: o.yil + " · " + d.ad })]), el("p", { text: o.metin }), el("p", { text: d.ozet }), el("p", { class: "hf-od__kaynak" }, [ik("dosya"), el("span", { text: "Kaynakça: ilgili kurumların yayımlanmış tarihçeleri ve arşiv kayıtları." })])])]));
    zebra("Belgeler", "dosya", [belgeler.length ? hfMasa(belgeler) : el("div", { class: "uy-bos" }, [el("span", { class: "uy-bos__ikon" }, [ik("dosya")]), el("p", { class: "uy-bos__bas", text: "Bu olaya ait belge henüz yok" }), el("p", { text: "Elinde bir belge varsa arşive kazandır." }), bag("Belge öner", "hafiza.html?bolum=belge-oner", "hap hap--dolu hap--kucuk")])]);
    if (o.cip.length) { zebra("Bu olayda adı geçenler", "kisi", [el("div", { class: "hf-adlar" }, o.cip.map(function (c) { return (c[2] ? el("a", { class: "hf-ad", href: c[2] }, [ik(HF_CIP_IKON[c[0]] || "etiket"), el("span", { class: "hf-ad__tur", text: { kisi: "Kişi", kurum: "Kurum", urun: "Ürün", proje: "Proje", odul: "Ödül" }[c[0]] }), el("strong", { text: c[1] })]) : el("span", { class: "hf-ad" }, [ik(HF_CIP_IKON[c[0]] || "etiket"), el("span", { class: "hf-ad__tur", text: "Kurum" }), el("strong", { text: c[1] })])); }))]); }
    zebra("Öncesi ve sonrası", "saat", [el("div", { class: "hf-komsu" }, [HF.OLAY[i - 1] ? el("div", {}, [el("span", { class: "hf-komsu__e", text: "Öncesi" }), hfOlayKart(HF.OLAY[i - 1])]) : null, HF.OLAY[i + 1] ? el("div", {}, [el("span", { class: "hf-komsu__e", text: "Sonrası" }), hfOlayKart(HF.OLAY[i + 1])]) : null])]);
  };
  DETAY_EK.kisi = function () {
    var k = HF.KISI.filter(function (x) { return x.id === P.get("id"); })[0]; if (!k) { bulunamadi(); return; }
    hfUst(k.ad, k.rol + " · " + k.yillar, [["Kurucular ve öncüler", "hafiza.html?bolum=kurucular-ve-onculer"], [k.ad]]);
    var kap = bolum("bolum--sayfa hf-sayfa"), ol = HF.OLAY.filter(function (o) { return o.cip.some(function (c) { return c[0] === "kisi" && c[1] === k.ad; }); });
    ekle(kap, el("div", { class: "hf-kd" }, [el("span", { class: "hf-portre__cerceve hf-portre__cerceve--buyuk" }, [el("img", { src: k.gorsel, alt: k.ad })]), el("div", { class: "hf-kd__metin" }, [el("dl", { class: "ak-kunye" }, [["Yaşadığı yıllar", k.yillar], ["Görev", k.rol]].map(function (r) { return el("div", {}, [el("dt", { text: r[0] }), el("dd", { text: r[1] })]); })), el("p", { text: k.metin })])]));
    zebra("Yaşam şeridi", "saat", [ol.length ? el("ol", { class: "ak-adim ak-adim--serit" }, ol.map(function (o) { return el("li", {}, [el("span", { class: "ak-adim__no rakam", text: o.yil }), el("strong", { text: o.baslik }), el("span", { text: o.metin })]); })) : el("p", { class: "ak-bas__alt", text: "Kilometre taşları belgelerle eklenir." })]);
    zebra("İlgili belgeler", "dosya", [hfMasa(HF.ARSIV.slice(0, 4))]);
    zebra("Hakkındaki dosya ve röportajlar", "mikrofon", [el("div", { class: "ud-haberler" }, (I.rListe ? I.rListe() : HABERLER).slice(0, 3).map(listeKart))]);
  };
  DETAY_EK.proje = function () {
    var p = HF.PROJE[Number(P.get("id")) - 1]; if (!p) { bulunamadi(); return; }
    var lh = hfUst(p.ad, p.tur + " · ilk proje", [["İlk projeler", "hafiza.html?bolum=ilk-projeler"], [p.ad]]); var fon = lh.querySelector(".lh__fon"); if (fon) { fon.src = p.gorsel; }
    var kap = bolum("bolum--sayfa hf-sayfa");
    ekle(kap, el("div", { class: "hf-od" }, [el("img", { class: "hf-od__g", src: p.gorsel, alt: "", style: "--renk:0" }), el("div", { class: "hf-od__metin" }, [el("dl", { class: "ak-kunye" }, [["Tür", p.tur], ["Dönem", "Belge bekliyor"], ["Durum", "Arşivde"]].map(function (r) { return el("div", {}, [el("dt", { text: r[0] }), el("dd", { text: r[1] })]); })), el("p", { text: p.metin }), el("p", { text: "Proje, dönemin imkânlarıyla tamamlanamasa da kazandırdığı deneyim sonraki programların temelini oluşturdu." })])]));
    zebra("Dönemin fotoğrafları", "foto", [el("div", { class: "ak-galeri hf-galeri--eski" }, [1, 3, 5, 7].map(function (i) { return el("img", { src: demo(p.id + i), alt: "", loading: "lazy" }); }))]);
    zebra("Bugünkü karşılığı", "envanter", [el("article", { class: "hf-cift" }, [el("span", { class: "hf-cift__eski" }, [el("img", { src: p.gorsel, alt: "" }), el("span", { class: "hf-cift__etiket", text: "O zaman" }), el("strong", { text: p.ad })]), el("span", { class: "hf-cift__ok" }, [ik("sag"), el("span", { class: "rakam", text: p.fark })]), el("a", { class: "hf-cift__yeni", href: "urun.html?id=" + encodeURIComponent(p.bugun.id) }, [el("img", { src: p.bugun.gorsel, alt: "" }), el("span", { class: "hf-cift__etiket", text: "Bugün" }), el("strong", { text: p.bugun.ad })])])]);
  };
  DETAY_EK.muze = function () {
    var m = HF.MUZE.filter(function (x) { return x.id === P.get("id"); })[0] || HF.MUZE[Number(P.get("id")) - 1]; if (!m) { bulunamadi(); return; }
    var lh = hfUst(m.ad, m.tur + " · " + m.sehir, [["Müzeler", "hafiza.html?bolum=muzeler-ve-gezilecek-yerler"], [m.ad]]); var fon = lh.querySelector(".lh__fon"); if (fon) { fon.src = m.gorsel; }
    var kap = bolum("bolum--sayfa hf-sayfa");
    ekle(kap, typeof slider === "function" ? slider([m.gorsel, demo(3), demo(7), demo(11)], m.ad) : el("img", { src: m.gorsel, alt: m.ad }), el("div", { class: "ak-prd__izgara" }, [el("section", { class: "ak-prd__k" }, [el("h2", {}, [ik("konum"), el("span", { text: "Adres ve ziyaret" })]), el("p", { text: m.sehir + ". Ziyaret gün ve saatleri müzenin resmî duyurusundan güncellenir." })]), el("section", { class: "ak-prd__k" }, [el("h2", {}, [ik("odul"), el("span", { text: "Koleksiyondan öne çıkanlar" })]), el("ul", { class: "ak-cip-liste" }, ["Dönem araçları", "Belgeler ve fotoğraflar", "Maketler"].map(function (t) { return el("li", { text: t }); }))])]));
    zebra("Haritada konum ve yakındaki diğer yerler", "konum", [hfMuzeler(m.id)]);
  };
  /* ═════════ HAFIZA 2: çok sayfalı yapı, 1920 öncesi, yuvarlak uçlu dönem çizgisi, kayan şeritler, haber düzeninde detaylar ═════════
     Gerçek olaylarda yalnız emin olunan yıllar yazılır; emin olunmayanlarda yüzyıl ya da on yıl kullanılır. */
  (function () {
    HF.DONEM.unshift(
      { id: "osmanli", ad: "1450–1900", uzun: "Osmanlı dönemi", ozet: "Top dökümhaneleri ve tersaneler; ordunun ve donanmanın silahı devletin kendi tezgâhlarında üretilir.", gorsel: "assets/foto/demo-11.jpg", renk: 0 },
      { id: "1900", ad: "1900-10'lar", uzun: "Havacılığın ilk yılları", ozet: "Askerî havacılığın ilk okulları açılır, ilk pilotlar yetişir; uçak, ordunun yeni gözü olur.", gorsel: "assets/foto/demo-07.jpg", renk: 0.05 }
    );
    var UZUN = { "1920": "Cumhuriyetin ilk fabrikaları", "1930": "Özel girişimin uçakları", "1950": "Dışa bağımlılık yılları", "1970": "Kurumsallaşma", "1980": "Altyapı ve lisanslı üretim", "2000": "Tasarım sorumluluğu", "2010": "Dünya pazarına açılış" };
    HF.DONEM.forEach(function (d) { if (UZUN[d.id]) { d.uzun = UZUN[d.id]; } });
    HF.DONEM.forEach(function (d, i) { d.renk = +(i / (HF.DONEM.length - 1)).toFixed(2); if (!d.uzun) { d.uzun = d.ad; } });
    var EK = [
      { id: "tophane", donem: "osmanli", yil: "15. yüzyıl", baslik: "Tophane-i Âmire", metin: "İstanbul'un fethinden sonra kurulan top dökümhanesi, yüzyıllar boyunca topçu silahı üretiminin merkezi oldu.", alan: "Kara", gorsel: "assets/foto/demo-11.jpg", cip: [["kurum", "Tophane-i Âmire", ""]] },
      { id: "tersane", donem: "osmanli", yil: "16. yüzyıl", baslik: "Tersane-i Âmire büyüdü", metin: "Haliç kıyısındaki tersane, donanmanın gemilerinin inşa edildiği ana merkez oldu.", alan: "Deniz", gorsel: "assets/foto/hangar-anadolu.jpg", cip: [["kurum", "Haliç Tersanesi", ""]] },
      { id: "denizalti", donem: "osmanli", yil: "1880'ler", baslik: "İlk denizaltılar donanmada", metin: "Donanma, satın alınan Nordenfelt tipi denizaltıları envanterine kattı; Abdülhamid adlı denizaltı bunların ilkidir.", alan: "Deniz", gorsel: "assets/foto/demo-04.jpg", cip: [] },
      { id: "havacilik-1911", donem: "1900", yil: "1911", baslik: "Askerî havacılığın başlangıcı", metin: "Ordu bünyesinde havacılık için ilk teşkilat kuruldu; bu tarih Hava Kuvvetleri'nin kuruluşu olarak anılır.", alan: "Hava", gorsel: "assets/foto/demo-07.jpg", cip: [["kurum", "Hava Kuvvetleri", ""]] },
      { id: "yesilkoy", donem: "1900", yil: "1912", baslik: "Yeşilköy'de Tayyare Mektebi", metin: "Pilot yetiştirmek için kurulan okul, havacılığın ilk eğitim merkezi oldu.", alan: "Hava", gorsel: "assets/foto/demo-09.jpg", cip: [["kurum", "Tayyare Mektebi", ""]] },
      { id: "belkis", donem: "1900", yil: "1913", baslik: "Belkıs Şevket uçtu", metin: "Belkıs Şevket, uçağa binen ilk Türk kadını olarak havacılık tarihine geçti.", alan: "Kişiler", gorsel: "assets/foto/demo-02.jpg", cip: [["kisi", "Belkıs Şevket", "detay.html?tur=kisi&id=belkis"]] },
      { id: "fethi", donem: "1900", yil: "1914", baslik: "İstanbul–Kahire uçuşu", metin: "Fethi Bey ve arkadaşlarının başlattığı uzun mesafe uçuşu, havacılığın ilk şehitlerini verdi.", alan: "Kişiler", gorsel: "assets/foto/demo-03.jpg", cip: [["kisi", "Fethi Bey", "detay.html?tur=kisi&id=fethi"]] }
    ];
    for (var i = EK.length - 1; i >= 0; i -= 1) { HF.OLAY.unshift(EK[i]); }
    HF.KISI.splice(2, 0,
      { id: "belkis", ad: "Belkıs Şevket", yillar: "1913", yilEtiket: "Öne çıktığı yıl", rol: "Havacılık öncüsü", metin: "Uçağa binen ilk Türk kadını; uçuşu kadınların havacılıktaki yerinin simgesi oldu.", gorsel: "assets/foto/demo-02.jpg" },
      { id: "fethi", ad: "Fethi Bey", yillar: "1914", yilEtiket: "Öne çıktığı yıl", rol: "Pilot", metin: "İstanbul–Kahire uzun mesafe uçuşunu başlatan pilotlardan; havacılığın ilk şehitleri arasında anılır.", gorsel: "assets/foto/demo-03.jpg" }
    );
    S.hafiza.kisiler.slice(4).forEach(function (k, n) { HF.KISI.push({ id: String(n + 5), ad: k.baslik, yillar: "Belge bekliyor", rol: k.ust, metin: k.metin, gorsel: k.gorsel || demo(n + 10) }); });
    HF.KISI.forEach(function (k) { if (/Doğum ve ölüm/.test(k.yillar)) { k.yillar = "Belge bekliyor"; } });
  })();

  var HF_NAV = [["", "Genel bakış", "hafiza"], ["zaman-cizelgesi", "Zaman Çizelgesi", "saat"], ["kurucular-ve-onculer", "Kurucular ve Öncüler", "kisi"], ["ilk-projeler", "İlk Projeler", "hangar"], ["muzeler-ve-gezilecek-yerler", "Müzeler", "konum"], ["arsivden", "Arşivden", "dosya"]];
  function hfNav(aktif) {
    return el("nav", { class: "od-nav hf-nav", "aria-label": "Hafıza bölümleri", "data-capa": "hf-nav" }, [el("ul", { class: "od-nav__liste" }, HF_NAV.map(function (x) { return el("li", {}, [el("a", { class: "od-nav__d", href: "hafiza.html" + (x[0] ? "?bolum=" + x[0] : ""), "aria-current": x[0] === aktif ? "page" : null }, [ik(x[2]), el("span", { text: x[1] })])]); })), el("a", { class: "od-nav__cta hf-nav__cta", href: "hafiza.html?bolum=belge-oner" }, [ik("arti"), el("span", { text: "Belge öner" })])]);
  }
  function hfAltSayfa(baslik, metin, aktif) { hfUst(baslik, metin, [[baslik]]); var kap = bolum("bolum--sayfa hf-sayfa"); ekle(kap, hfNav(aktif)); return kap; }

  /* Kayan şerit: üçten fazla öğe varsa yatayda kayar, oklarla ilerler */
  function hfSerit(ogeler, sinif) {
    var ray = el("div", { class: "hf-serit__ray " + (sinif || "") }, ogeler);
    if (ogeler.length <= 3) { return el("div", { class: "hf-serit hf-serit--sabit" }, [ray]); }
    var geri = el("button", { type: "button", class: "hf-serit__ok", "aria-label": "Önceki" }, [ik("sol")]), ileri = el("button", { type: "button", class: "hf-serit__ok", "aria-label": "Sonraki" }, [ik("sag")]);
    function adim(y) { var k = ray.firstElementChild; var w = k ? k.getBoundingClientRect().width + parseFloat(getComputedStyle(ray).columnGap || "16") : ray.clientWidth; ray.scrollBy({ left: y * w, behavior: azHareket ? "auto" : "smooth" }); }
    function durum() { geri.disabled = ray.scrollLeft < 4; ileri.disabled = ray.scrollLeft + ray.clientWidth > ray.scrollWidth - 4; }
    geri.addEventListener("click", function () { adim(-1); }); ileri.addEventListener("click", function () { adim(1); }); ray.addEventListener("scroll", durum, { passive: true });
    window.setTimeout(durum, 60);
    return el("div", { class: "hf-serit" }, [ray, el("div", { class: "hf-serit__oklar" }, [geri, ileri])]);
  }

  /* Dönem rayı: yuvarlak düğümlü çizgi; bulunulan dönem büyür ve dolar, geçilenler dolu kalır */
  function hfRay(hedefler) {
    var dugumler = HF.DONEM.map(function (d) { var a = el("a", { class: "hf-ray__d", href: "#hf-" + d.id }, [el("span", { class: "hf-ray__nokta", "aria-hidden": "true" }), el("span", { class: "hf-ray__ad", text: d.ad })]); a.dataset.d = d.id; a.addEventListener("click", function (e) { var h = document.getElementById("hf-" + d.id); if (h) { e.preventDefault(); h.scrollIntoView({ behavior: azHareket ? "auto" : "smooth" }); } }); return a; });
    var dolu = el("span", { class: "hf-ray__dolu", "aria-hidden": "true" });
    var ray = el("nav", { class: "hf-ray", "aria-label": "Dönemler" }, [el("div", { class: "kap hf-ray__ic" }, [el("span", { class: "hf-ray__cizgi", "aria-hidden": "true" }, [dolu])].concat(dugumler))]);
    function isaretle(id) { var n = -1; dugumler.forEach(function (a, i) { var v = a.dataset.d === id; if (v) { n = i; } a.toggleAttribute("aria-current", v); }); dugumler.forEach(function (a, i) { a.classList.toggle("hf-ray__d--gecti", n > -1 && i < n); }); dolu.style.setProperty("--oran", n < 0 ? 0 : (n / (dugumler.length - 1)).toFixed(3)); var a = dugumler[n], ic = ray.firstElementChild; if (a && ic.scrollWidth > ic.clientWidth) { ic.scrollTo({ left: a.offsetLeft - ic.clientWidth / 2 + a.offsetWidth / 2, behavior: "smooth" }); } document.querySelectorAll(".hf-oda").forEach(function (o) { o.classList.toggle("hf-oda--etkin", o.dataset.d === id); }); }
    if ("IntersectionObserver" in window) { var g = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { isaretle(e.target.dataset.d); } }); }, { rootMargin: "-45% 0px -50% 0px" }); window.setTimeout(function () { (hedefler || []).forEach(function (x) { g.observe(x); }); }, 50); }
    window.setTimeout(function () { isaretle(HF.DONEM[0].id); }, 0);
    return ray;
  }
  /* Koridor: odalar sırayla koyu ve açık (zebra); her odada dönemin düğümü, olaylar üçten fazlaysa kayan şerit */
  function hfKoridor(liste) {
    return HF.DONEM.map(function (d, i) {
      var ol = liste.filter(function (o) { return o.donem === d.id; });
      var oda = el("section", { class: "hf-oda hf-oda--" + (i % 2 ? "acik" : "koyu"), id: "hf-" + d.id, style: "--renk:" + d.renk }, [i % 2 ? null : el("img", { class: "hf-oda__fon", src: d.gorsel, alt: "", loading: "lazy" }), el("div", { class: "kap hf-oda__ic" }, [
        el("div", { class: "hf-oda__bas" }, [el("span", { class: "hf-oda__dugum", "aria-hidden": "true" }), el("p", { class: "hf-oda__yil rakam", text: d.ad }), el("h2", { class: "hf-oda__ad", text: d.uzun }), el("p", { class: "hf-oda__ozet", text: d.ozet }), el("p", { class: "hf-oda__sayi", text: ol.length + " olay" })]),
        ol.length ? hfSerit(ol.map(hfOlayKart), "hf-oda__olaylar") : el("p", { class: "hf-oda__bos", text: "Bu dönemde seçili süzgece uyan olay yok." })])]);
      oda.dataset.d = d.id; return oda;
    });
  }
  function hfPortre(k) { return el("a", { class: "hf-portre", href: "detay.html?tur=kisi&id=" + k.id }, [el("span", { class: "hf-portre__cerceve" }, [el("img", { src: k.gorsel, alt: k.ad, loading: "lazy" })]), el("strong", { text: k.ad }), el("span", { class: "hf-portre__rol", text: k.rol }), el("span", { class: "hf-portre__yil", text: k.yillar })]); }
  /* O zaman / bugün: sürgülü karşılaştırma kartı */
  function hfKiyas(p) {
    var kutu = el("div", { class: "hf-kiyas__sahne", style: "--k:50%" }, [el("img", { class: "hf-kiyas__yeni", src: p.bugun.gorsel, alt: p.bugun.ad + ", bugün", loading: "lazy" }), el("img", { class: "hf-kiyas__eski", src: p.gorsel, alt: p.ad + ", o zaman", loading: "lazy" }), el("span", { class: "hf-kiyas__cizgi", "aria-hidden": "true" }, [el("span", { class: "hf-kiyas__tutamac" }, [ik("sol"), ik("sag")])]), el("span", { class: "hf-kiyas__e hf-kiyas__e--sol", text: "O zaman" }), el("span", { class: "hf-kiyas__e hf-kiyas__e--sag", text: "Bugün" })]);
    var sur = el("input", { type: "range", min: "0", max: "100", value: "50", class: "hf-kiyas__sur", "aria-label": p.ad + " ile " + p.bugun.ad + " karşılaştırması" });
    sur.addEventListener("input", function () { kutu.style.setProperty("--k", sur.value + "%"); }); kutu.appendChild(sur);
    return el("article", { class: "hf-kiyas" }, [kutu, el("div", { class: "hf-kiyas__alt" }, [el("a", { href: "detay.html?tur=proje&id=" + p.id }, [el("span", { text: "O zaman" }), el("strong", { text: p.ad })]), el("span", { class: "hf-kiyas__fark rakam" }, [ik("saat"), el("span", { text: p.fark })]), el("a", { class: "hf-kiyas__sag", href: "urun.html?id=" + encodeURIComponent(p.bugun.id) }, [el("span", { text: "Bugün" }), el("strong", { text: p.bugun.ad })])])]);
  }
  /* Müzeler: kavramsal Türkiye haritası; şehir düğümleri, seçilen şehrin yerleri yanda (üçü görünür, gerisi kayar) */
  function hfMuzeler(odak) {
    var sehirler = []; HF.MUZE.forEach(function (m) { var s = sehirler.filter(function (x) { return x.ad === m.sehir; })[0]; if (!s) { s = { ad: m.sehir, lat: m.lat, lon: m.lon, yerler: [] }; sehirler.push(s); } s.yerler.push(m); });
    var odakM = odak ? HF.MUZE.filter(function (m) { return m.id === odak; })[0] : null, secili = odakM ? odakM.sehir : "";
    var baslik = el("div", { class: "hf-mz__bas" }), liste = el("ul", { class: "hf-mz__liste" });
    var harita = akHarita("tr", sehirler.map(function (s) { return { ad: s.ad, lat: s.lat, lon: s.lon, sayi: s.yerler.length }; }), function (n) { secili = n.ad; ciz(); });
    harita.classList.add("hf-mz__harita");
    harita.querySelectorAll(".ak-nokta").forEach(function (b, i) { b.appendChild(el("span", { class: "hf-mz__etiket" }, [el("span", { text: sehirler[i].ad }), el("strong", { class: "rakam", text: String(sehirler[i].yerler.length) })])); });
    var tumu = el("button", { type: "button", class: "hf-mz__tumu" }, [ik("dunya"), el("span", { text: "Bütün şehirler" })]); tumu.addEventListener("click", function () { secili = ""; ciz(); });
    function ciz() {
      harita.querySelectorAll(".ak-nokta").forEach(function (b, i) { b.setAttribute("aria-pressed", sehirler[i].ad === secili ? "true" : "false"); });
      var l = secili ? HF.MUZE.filter(function (m) { return m.sehir === secili; }) : HF.MUZE;
      baslik.replaceChildren(el("p", { class: "hf-mz__sehir", text: secili || "Türkiye" }), el("p", { class: "hf-mz__alt", text: l.length + " müze ve gezilecek yer" + (l.length > 3 ? "; kaydırarak gez" : "") }));
      tumu.hidden = !secili;
      liste.replaceChildren.apply(liste, l.map(function (m) { return el("li", { class: "hf-mz__yer" + (m.id === odak ? " hf-mz__yer--odak" : "") }, [el("img", { src: m.gorsel, alt: "", loading: "lazy" }), el("span", { class: "hf-mz__govde" }, [el("span", { class: "hf-mz__tur", text: m.tur + " · " + m.sehir }), bag(m.ad, "detay.html?tur=muze&id=" + m.id, "hf-mz__ad")])]); }));
      liste.scrollTop = 0;
    }
    ciz();
    return el("div", { class: "hf-mz" }, [el("div", { class: "hf-mz__sol" }, [harita, el("p", { class: "hf-mz__ipucu" }, [ik("konum"), el("span", { text: "Bir şehre dokun; o şehirdeki yerler yanda açılır." })])]), el("div", { class: "hf-mz__sag" }, [baslik, liste, tumu])]);
  }

  SAYFALAR.hafiza = function () {
    var bol = P.get("bolum") || "";
    if (bol === "zaman-cizelgesi") { hfZaman(); return; }
    if (bol === "arsivden") { hfArsiv(); return; }
    if (bol === "belge-oner") { hfBelgeOner(); return; }
    if (bol === "kurucular-ve-onculer") { hfKurucular(); return; }
    if (bol === "ilk-projeler") { hfProjeler(); return; }
    if (bol === "muzeler-ve-gezilecek-yerler") { hfMuzeSayfa(); return; }
    var lh = ustAlan({ yol: [["Müdafaa Hafızası"]], etiket: "Müdafaa Hafızası", baslik: "Müdafaa Hafızası", metin: "Türk savunma sanayisinin yüzyılları, belge belge.", anahtar: "hafiza" }); lh.classList.add("hf-lh");
    var kap = bolum("bolum--sayfa hf-sayfa"); ekle(kap, hfNav(""), hfBugun());
    var odalar = hfKoridor(HF.OLAY); kok.appendChild(hfRay(odalar)); kok.appendChild(el("div", { class: "hf-koridor" }, odalar));
    var alt = bolum("bolum--sayfa hf-koridor-alt"); ekle(alt, el("div", { class: "hf-koridor-alt__ic" }, [bag("Zaman çizelgesinin tamamı", "hafiza.html?bolum=zaman-cizelgesi", "hap hap--dolu hap--ikon"), el("span", { class: "ak-bas__alt", text: HF.OLAY.length + " olay, " + HF.DONEM.length + " dönem" })]));
    var dv = bolum("bolum--sayfa hf-duvar-bant"); ekle(dv, el("div", { class: "zb__bas" }, [el("h2", { class: "ak-bas__ad hf-duvar__bas" }, [ik("kisi"), el("span", { text: "Kurucular ve öncüler" })]), bag("Tümü", "hafiza.html?bolum=kurucular-ve-onculer", "hap hap--kucuk hap--ikon")]), hfSerit(HF.KISI.map(hfPortre), "hf-duvar"));
    zebra("O zaman, bugün", "hangar", [hfSerit(HF.PROJE.map(hfKiyas), "hf-kiyaslar")], bag("Tümü", "hafiza.html?bolum=ilk-projeler", "hap hap--kucuk hap--ikon"));
    var k0 = HF.KAYIT[0];
    zebra("Sözlü tarih", "mikrofon", [el("div", { class: "hf-sozlu" }, [el("a", { class: "hf-sozlu__one", href: "video.html?id=v1" }, [el("img", { src: k0.gorsel, alt: "", loading: "lazy" }), el("span", { class: "rozet-cam hf-rozet" }, [ik(k0.tur === "video" ? "oynat" : "kulaklik"), el("span", { text: k0.tur === "video" ? "İzle" : "Dinle" })]), el("span", { class: "hf-sozlu__govde" }, [el("span", { class: "hf-sozlu__ad", text: k0.ad }), el("strong", { text: k0.baslik }), el("span", { class: "rakam", text: k0.sure })])]), el("ul", { class: "hf-sozlu__liste" }, HF.KAYIT.slice(1).map(function (k, n) { return el("li", {}, [el("a", { class: "hf-sozlu__oge", href: k.tur === "video" ? "video.html?id=v" + (n + 2) : "podcast.html?kategori=kariyer-akademi-ve-tarih" }, [el("span", { class: "hf-sozlu__k" }, [el("img", { src: k.gorsel, alt: "", loading: "lazy" }), el("span", { class: "rozet-cam hf-rozet" }, [ik(k.tur === "video" ? "oynat" : "kulaklik")])]), el("span", { class: "hf-sozlu__govde" }, [el("span", { class: "hf-sozlu__ad", text: k.ad }), el("strong", { text: k.baslik }), el("span", { class: "rakam", text: k.sure })])])]); }))])]);
    zebra("Arşivden", "dosya", [hfMasa(HF.ARSIV.slice(0, 8))], bag("Tümü", "hafiza.html?bolum=arsivden", "hap hap--kucuk hap--ikon"));
    zebra("Müzeler ve gezilecek yerler", "konum", [hfMuzeler()], bag("Tümü", "hafiza.html?bolum=muzeler-ve-gezilecek-yerler", "hap hap--kucuk hap--ikon"));
    zebra("Kurum tarihçeleri", "firmalar", [el("div", { class: "hf-kurumlar" }, HF.KURUMT.map(function (k) { return el("a", { class: "hf-kurum", href: k.url }, [ureticiLogo(k.ad), el("span", { class: "hf-kurum__yil rakam", text: String(k.yil) }), el("strong", { text: k.ad })]); }))]);
  };
  function hfKurucular() {
    var kap = hfAltSayfa("Kurucular ve Öncüler", "Savunma sanayisine yön verenler; pilotlar, tasarımcılar, girişimciler.", "kurucular-ve-onculer");
    var rol = "Tümü", alan = el("div", { class: "hf-portreler" });
    var roller = ["Tümü"].concat(HF.KISI.map(function (k) { return k.rol; }).filter(function (v, i, a) { return a.indexOf(v) === i; }));
    var cip = el("div", { class: "ak-cipler ak-cipler--kaydir hf-roller", role: "group", "aria-label": "Rol" }, roller.map(function (r) { var b = el("button", { type: "button", class: "lk__cip", "aria-pressed": r === rol ? "true" : "false", text: r }); b.addEventListener("click", function () { rol = r; cip.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); ciz(); }); return b; }));
    function ciz() { alan.replaceChildren.apply(alan, HF.KISI.filter(function (k) { return rol === "Tümü" || k.rol === rol; }).map(hfPortre)); }
    ciz(); ekle(kap, el("p", { class: "hf-giris", text: "Yaşam bilgileri belgeyle doğrulandıkça eklenir. Adı burada olması gereken birini biliyorsan belge öner." }), cip, alan);
  }
  function hfProjeler() {
    var kap = hfAltSayfa("İlk Projeler", "Hangardan çıkan ilk denemeler ve bugünkü karşılıkları; sürgüyü kaydır, aradaki yolu gör.", "ilk-projeler");
    ekle(kap, el("div", { class: "hf-kiyas-izgara" }, HF.PROJE.map(hfKiyas)));
  }
  function hfMuzeSayfa() {
    var kap = hfAltSayfa("Müzeler ve Gezilecek Yerler", "Savunma ve havacılık tarihini yerinde görebileceğin müzeler.", "muzeler-ve-gezilecek-yerler");
    ekle(kap, hfMuzeler(P.get("odak") || ""));
  }
  /* Zaman çizelgesi, arşiv ve belge öner sayfalarına ortak alt menü */
  (function () {
    var z = hfZaman, a = hfArsiv, b = hfBelgeOner;
    hfZaman = function () { z(); var k = kok.querySelector(".hf-sayfa .kap"); if (k) { k.insertBefore(hfNav("zaman-cizelgesi"), k.firstChild); } };
    hfArsiv = function () { a(); var k = kok.querySelector(".hf-sayfa .kap"); if (k) { k.insertBefore(hfNav("arsivden"), k.firstChild); } };
    hfBelgeOner = function () { b(); var k = kok.querySelector(".hf-sayfa .kap"); if (k) { k.insertBefore(hfNav(""), k.firstChild); k.querySelector(".hf-nav .od-nav__d[aria-current]") && k.querySelector(".hf-nav .od-nav__d[aria-current]").removeAttribute("aria-current"); } };
  })();

  /* Detaylar: haber düzeni; görsel üstte, metin altta, ortalı tek sütun */
  function hfHaber(gorsel, ust, paragraflar, ek, renk) {
    return el("article", { class: "hf-haber" }, [gorsel ? el("figure", { class: "hf-haber__g", style: "--renk:" + (renk === undefined ? 1 : renk) }, [el("img", { src: gorsel, alt: "" })]) : null, el("p", { class: "hf-haber__ust" }, ust), el("div", { class: "hf-haber__metin" }, paragraflar.map(function (t) { return el("p", { text: t }); }))].concat(ek || []));
  }
  DETAY_EK.olay = function () {
    var o = HF.olay(P.get("id")); if (!o) { bulunamadi(); return; }
    var d = HF.DONEM.filter(function (x) { return x.id === o.donem; })[0];
    hfUst(o.baslik, o.yil + " · " + d.uzun, [["Zaman Çizelgesi", "hafiza.html?bolum=zaman-cizelgesi"], [o.baslik]]);
    var kap = bolum("bolum--sayfa hf-sayfa"), i = HF.OLAY.indexOf(o), belgeler = HF.ARSIV.filter(function (b) { return b.olay === o.id; });
    ekle(kap, hfHaber(o.gorsel, [el("span", { class: "hf-haber__cip" }, [ik("takvim"), el("span", { class: "rakam", text: o.yil })]), el("span", { class: "hf-haber__cip" }, [ik("saat"), el("span", { text: d.uzun })]), el("span", { class: "hf-haber__cip" }, [ik("etiket"), el("span", { text: o.alan })])], [o.metin, d.ozet], [hfCipler(o), el("p", { class: "hf-haber__kaynak" }, [ik("dosya"), el("span", { text: "Kaynakça: ilgili kurumların yayımlanmış tarihçeleri ve arşiv kayıtları." })])], d.renk));
    zebra("Belgeler", "dosya", [belgeler.length ? hfMasa(belgeler) : el("div", { class: "uy-bos" }, [el("span", { class: "uy-bos__ikon" }, [ik("dosya")]), el("p", { class: "uy-bos__bas", text: "Bu olaya ait belge henüz yok" }), el("p", { text: "Elinde bir belge varsa arşive kazandır." }), bag("Belge öner", "hafiza.html?bolum=belge-oner", "hap hap--dolu hap--kucuk")])]);
    zebra("Öncesi ve sonrası", "saat", [el("div", { class: "hf-komsu" }, [HF.OLAY[i - 1] ? el("div", {}, [el("span", { class: "hf-komsu__e", text: "Öncesi" }), hfOlayKart(HF.OLAY[i - 1])]) : null, HF.OLAY[i + 1] ? el("div", {}, [el("span", { class: "hf-komsu__e", text: "Sonrası" }), hfOlayKart(HF.OLAY[i + 1])]) : null])]);
  };
  DETAY_EK.kisi = function () {
    var k = HF.KISI.filter(function (x) { return x.id === P.get("id"); })[0]; if (!k) { bulunamadi(); return; }
    hfUst(k.ad, k.rol, [["Kurucular ve Öncüler", "hafiza.html?bolum=kurucular-ve-onculer"], [k.ad]]);
    var kap = bolum("bolum--sayfa hf-sayfa"), ol = HF.OLAY.filter(function (o) { return o.cip.some(function (c) { return c[0] === "kisi" && c[1] === k.ad; }); });
    ekle(kap, el("article", { class: "hf-haber hf-haber--kisi" }, [el("span", { class: "hf-portre__cerceve hf-haber__portre" }, [el("img", { src: k.gorsel, alt: k.ad })]), el("dl", { class: "hf-haber__kunye" }, [[k.yilEtiket || "Yaşadığı yıllar", k.yillar], ["Görev", k.rol]].map(function (r) { return el("div", {}, [el("dt", { text: r[0] }), el("dd", { text: r[1] })]); })), el("div", { class: "hf-haber__metin" }, [el("p", { text: k.metin }), el("p", { text: "Hayatına dair bilgiler belgeyle doğrulandıkça bu sayfaya eklenir." })])]));
    zebra("Yaşam şeridi", "saat", [ol.length ? el("ol", { class: "ak-adim ak-adim--serit" }, ol.map(function (o) { return el("li", {}, [el("span", { class: "ak-adim__no rakam", text: o.yil }), el("strong", {}, [bag(o.baslik, "detay.html?tur=olay&id=" + o.id)]), el("span", { text: o.metin })]); })) : el("p", { class: "ak-bas__alt", text: "Kilometre taşları belgelerle eklenir." })]);
    zebra("Diğer öncüler", "kisi", [hfSerit(HF.KISI.filter(function (x) { return x !== k; }).map(hfPortre), "hf-duvar")]);
  };
  DETAY_EK.proje = function () {
    var p = HF.PROJE[Number(P.get("id")) - 1]; if (!p) { bulunamadi(); return; }
    hfUst(p.ad, p.tur + " · ilk proje", [["İlk Projeler", "hafiza.html?bolum=ilk-projeler"], [p.ad]]);
    var kap = bolum("bolum--sayfa hf-sayfa");
    ekle(kap, hfHaber(p.gorsel, [el("span", { class: "hf-haber__cip" }, [ik("hangar"), el("span", { text: p.tur })]), el("span", { class: "hf-haber__cip" }, [ik("dosya"), el("span", { text: "Arşivde" })])], [p.metin, "Proje, dönemin imkânlarıyla tamamlanamasa da kazandırdığı deneyim sonraki programların temelini oluşturdu."], [], 0));
    zebra("O zaman, bugün", "envanter", [el("div", { class: "hf-kiyas-tek" }, [hfKiyas(p)])]);
    zebra("Dönemin fotoğrafları", "foto", [el("div", { class: "ak-galeri hf-galeri--eski" }, [1, 3, 5, 7].map(function (i) { return el("img", { src: demo(p.id + i), alt: "", loading: "lazy" }); }))]);
  };
  DETAY_EK.muze = function () {
    var m = HF.MUZE.filter(function (x) { return x.id === P.get("id"); })[0] || HF.MUZE[Number(P.get("id")) - 1]; if (!m) { bulunamadi(); return; }
    hfUst(m.ad, m.tur + " · " + m.sehir, [["Müzeler", "hafiza.html?bolum=muzeler-ve-gezilecek-yerler"], [m.ad]]);
    var kap = bolum("bolum--sayfa hf-sayfa");
    ekle(kap, hfHaber(m.gorsel, [el("span", { class: "hf-haber__cip" }, [ik("konum"), el("span", { text: m.sehir })]), el("span", { class: "hf-haber__cip" }, [ik("etiket"), el("span", { text: m.tur })])], [m.ad + ", " + m.sehir + " şehrinde savunma ve havacılık tarihine ait eserleri sergiler.", "Ziyaret gün ve saatleri müzenin resmî duyurusundan güncellenir."], [el("ul", { class: "ak-cip-liste" }, ["Dönem araçları", "Belgeler ve fotoğraflar", "Maketler"].map(function (t) { return el("li", { text: t }); }))]));
    zebra("Haritada ve yakındaki diğer yerler", "konum", [hfMuzeler(m.id)]);
  };

  /* ───────── Akademi, Hafıza ve Ödüller kartlarına ayrıntı adresi ───────── */
  S.akademi.takimlar.forEach(function (t, n) { t.url = "detay.html?tur=takim&id=" + (n + 1); });
  S.hafiza.kisiler.forEach(function (t, n) { t.url = "detay.html?tur=kisi&id=" + (n + 1); });
  S.hafiza.projeler.forEach(function (t, n) { t.url = "detay.html?tur=proje&id=" + (n + 1); });
  S.hafiza.muzeler.forEach(function (t, n) { t.url = "detay.html?tur=muze&id=" + (n + 1); });
  S.oduller.juri.forEach(function (t, n) { t.url = "detay.html?tur=juri&id=" + (n + 1); });
  S.oduller.gecmis.forEach(function (t, n) { t.url = "detay.html?tur=yil&id=" + (n + 1); });

  /* Ortak ayrıntı sayfası: akademi, hafıza ve ödül kayıtları tek şablonda */
  var DETAY = {
    meslek: { ust: ["Müdafaa Akademi", "akademi.html"], alt: ["Meslek Atlası", "akademi.html?bolum=meslek-atlasi"], ikon: "akademi", liste: function () { return S.akademi.meslekler.map(function (m) { return { baslik: m[1], metin: m[2], ikon: m[0] }; }); }, bolumler: [["Ne yapar", "bilgi"], ["Hangi bölümden gelinir", "akademi"], ["Nerede çalışır", "firmalar"]], gorsel: "assets/foto/hangar-kizilelma.jpg" },
    program: { ust: ["Müdafaa Akademi", "akademi.html"], alt: ["Programlar ve Burslar", "akademi.html?bolum=programlar-ve-burslar"], ikon: "dosya", liste: function () { return S.akademi.programlar.map(function (p) { return { baslik: p[0], metin: p[1] + "; " + p[2] + ". Son başvuru: " + p[3] + ".", ikon: "dosya", son: p[3] }; }); }, bolumler: [["Kimler başvurabilir", "kisi"], ["Başvuru adımları", "hedef"], ["Önemli tarihler", "takvim"]], gorsel: "assets/foto/hangar-anadolu.jpg" },
    takim: { ust: ["Müdafaa Akademi", "akademi.html"], alt: ["Öğrenci Takımları Vitrini", "akademi.html?bolum=ogrenci-takimlari-vitrini"], ikon: "insansiz", liste: function () { return S.akademi.takimlar; }, bolumler: [["Takım", "kisi"], ["Projeler ve yarışmalar", "odul"], ["Sponsorluk", "firmalar"]] },
    terim: { ust: ["Müdafaa Akademi", "akademi.html"], alt: ["SS Sözlüğü", "akademi.html?bolum=ss-sozlugu"], ikon: "dosya", liste: function () { return S.akademi.sozluk.map(function (t) { return { baslik: t[0], metin: t[1], ikon: "dosya" }; }); }, bolumler: [["Tanım", "bilgi"], ["Nerede kullanılır", "envanter"]], gorsel: "assets/foto/hangar-altay.jpg" },
    kisi: { ust: ["Müdafaa Hafızası", "hafiza.html"], alt: ["Kurucular ve Öncüler", "hafiza.html?bolum=kurucular-ve-onculer"], ikon: "kisi", liste: function () { return S.hafiza.kisiler; }, bolumler: [["Hayatı", "kisi"], ["Çalışmaları", "disli"], ["Bıraktığı miras", "hafiza"]] },
    proje: { ust: ["Müdafaa Hafızası", "hafiza.html"], alt: ["İlk Projeler", "hafiza.html?bolum=ilk-projeler"], ikon: "hangar", liste: function () { return S.hafiza.projeler; }, bolumler: [["Projenin hikâyesi", "dosya"], ["Teknik özellikler", "grafik"], ["Belgeler ve fotoğraflar", "foto"]] },
    muze: { ust: ["Müdafaa Hafızası", "hafiza.html"], alt: ["Müzeler ve Gezilecek Yerler", "hafiza.html?bolum=muzeler-ve-gezilecek-yerler"], ikon: "hafiza", liste: function () { return S.hafiza.muzeler.map(function (m, n) { return { baslik: m.baslik, metin: m.alt, ust: m.ust, gorsel: demo(n + 9) }; }); }, bolumler: [["Müzede neler var", "hafiza"], ["Ziyaret bilgileri", "saat"], ["Ulaşım", "konum"]] },
    juri: { ust: ["Ödüller", "oduller.html"], alt: ["Jüri", "oduller.html?bolum=juri"], ikon: "odul", liste: function () { return S.oduller.juri; }, bolumler: [["Özgeçmiş", "kisi"], ["Jürideki rolü", "odul"]] },
    yil: { ust: ["Ödüller", "oduller.html"], alt: ["Geçmiş Yıllar", "oduller.html?bolum=gecmis-yillar"], ikon: "odul", liste: function () { return S.oduller.gecmis.map(function (g) { return { baslik: g.baslik, metin: g.alt, ust: g.ust }; }); }, bolumler: [["Kazananlar", "odul"], ["Jüri notları", "dosya"], ["Fotoğraflar", "foto"]] }
  };
  SAYFALAR.detay = function () {
    if (DETAY_EK[P.get("tur")]) { DETAY_EK[P.get("tur")](); return; }
    var T = DETAY[P.get("tur")]; if (!T) { bulunamadi(); return; }
    var l = T.liste(), no = Number(P.get("id")), x = l[no - 1]; if (!x) { bulunamadi(); return; }
    ustAlan({ yol: [T.ust, T.alt, [x.baslik]], etiket: x.ust || T.alt[0], baslik: x.baslik, anahtar: T.ust[1].replace(".html", "") });
    var kap = bolum("bolum--sayfa fd2-sayfa");
    ekle(kap, el("div", { class: "dt" }, [
      el("figure", { class: "dt__gorsel" }, [el("img", { src: x.gorsel || T.gorsel || demo(no + 4), alt: "" }), el("span", { class: "dt__ikon" }, [ik(x.ikon || T.ikon)])]),
      el("div", { class: "dt__govde" }, [el("p", { class: "dt__ozet", text: x.metin }),
        el("div", { class: "dt__bolumler" }, T.bolumler.map(function (b) { return el("section", { class: "dt__bolum" }, [el("h2", { class: "dt__bas" }, [ik(b[1]), el("span", { text: b[0] })]), el("p", { class: "ud-bekle dt__bekle", text: "Bu bölümün içeriği editör ekibi tarafından kaynağıyla eklenecek." })]); })),
        el("div", { class: "dt__d" }, [ikd("paylas", "Paylaş", function (d) { paylasEt(x.baslik, d); }), ikd("bayrak", "Düzeltme bildir", "metin.html?s=duzeltme-bildir"), okBag(T.alt[0] + " sayfasına dön", T.alt[1], "hap hap--ikon")])])]));
    zebra("Aynı bölümden", T.ikon, [I.satirlar(l.map(function (y, n) { return { y: y, n: n }; }).filter(function (o) { return o.n !== no - 1; }).slice(0, 5).map(function (o) { return { ust: o.y.ust || T.alt[0], baslik: o.y.baslik, alt: o.y.metin, url: "detay.html?tur=" + P.get("tur") + "&id=" + (o.n + 1) }; }))]);
  };

  /* Arama sonuçları: tür sekmeleri ve sayılarla */
  function aramaDizini() {
    return [].concat(
      HABERLER.map(function (h) { return { tur: "Haber", ikon: "gundem", ad: h.baslik, alt: h.kategori + " · " + h.tarih, url: "haber.html?id=" + encodeURIComponent(h.id), gorsel: h.gorsel }; }),
      URUNLER.map(function (u) { return { tur: "Ürün", ikon: "envanter", ad: u.ad, alt: u.tur + " · " + u.uretici + " · " + u.mense, url: "urun.html?id=" + encodeURIComponent(u.id), gorsel: u.gorsel }; }),
      D.firmalar.map(function (f) { return { tur: "Firma", ikon: "firmalar", ad: f.ad, alt: f.tur + " · " + f.sehir, url: "firma.html?id=" + encodeURIComponent(f.id) }; }),
      I.etGelecek().map(function (e) { return { tur: "Etkinlik", ikon: "takvim", ad: e.ad, alt: e.gun + " " + e.ay + " · " + e.sehir + " / " + e.ulke, url: "etkinlik.html?id=" + encodeURIComponent(e.id), gorsel: e.gorsel }; }),
      TUM_VIDEO.map(function (v) { return { tur: "Medya", ikon: "oynat", ad: v.baslik, alt: "Video · " + v.raf, url: "video.html?id=" + v.id, gorsel: v.gorsel }; }),
      S.infografik.map(function (i) { return { tur: "Medya", ikon: "grafik", ad: i.baslik, alt: "İnfografik · " + i.konu, url: "infografik.html?id=" + i.id, gorsel: i.gorsel }; }),
      S.albumler.map(function (g) { return { tur: "Medya", ikon: "foto", ad: g.baslik, alt: "Foto galeri · " + g.adet + " fotoğraf", url: "galeri.html?id=" + g.id, gorsel: g.gorseller[0] }; }),
      UK.map(function (u) { return { tur: "Ülke", ikon: "dunya", ad: u.ad, alt: u.bolge + " · " + u.baskent, url: "ulke.html?id=" + u.iso }; })
    );
  }
  SAYFALAR.arama = function () {
    var q0 = (P.get("q") || "").slice(0, 60), tur = "Tümü";
    ustAlan({ yol: [["Arama"]], etiket: "Sitede ara", baslik: q0 ? "“" + q0 + "” için sonuçlar" : "Arama", anahtar: "gundem" });
    var kap = bolum("bolum--sayfa ar-sayfa"), dizin = aramaDizini(), sonuc = el("div"), sayac = el("p", { class: "et-sayi", "aria-live": "polite" }), seritK = el("div", { class: "lk__ray", role: "group", "aria-label": "Sonuç türü" });
    var kutu = el("input", { type: "search", class: "ev2-ara__kutu", value: q0, placeholder: "Haber, ürün, firma, etkinlik ya da ülke ara", maxlength: "60", "aria-label": "Sitede ara" });
    function ciz() {
      var q = norm(kutu.value.trim()), bul = q.length < 2 ? [] : dizin.filter(function (k) { return norm(k.ad + " " + k.alt).indexOf(q) !== -1; });
      var turler = ["Tümü", "Haber", "Ürün", "Firma", "Etkinlik", "Medya", "Ülke"];
      seritK.replaceChildren.apply(seritK, turler.map(function (t) { var n = t === "Tümü" ? bul.length : bul.filter(function (k) { return k.tur === t; }).length; var d = el("button", { type: "button", class: "lk__cip", "aria-pressed": t === tur ? "true" : "false" }, [el("span", { text: t + " " }), el("span", { class: "rakam ar-sayi", text: String(n) })]); if (!n && t !== "Tümü") { d.disabled = true; } d.addEventListener("click", function () { tur = t; ciz(); }); return d; }));
      var l = bul.filter(function (k) { return tur === "Tümü" || k.tur === tur; });
      sayac.replaceChildren(el("span", { class: "rakam", text: l.length + " sonuç" }), el("span", { class: "lb__sayi-alt", text: q.length < 2 ? " · aramak için en az 2 harf yaz" : "" }));
      sonuc.replaceChildren(l.length ? el("ul", { class: "ar-liste" }, l.slice(0, 60).map(function (k) { return el("li", {}, [el("a", { class: "ar-oge", href: k.url }, [k.gorsel ? el("img", { src: k.gorsel, alt: "", loading: "lazy" }) : el("span", { class: "ar-oge__ikon" }, [ik(k.ikon)]), el("span", { class: "ar-oge__govde" }, [el("span", { class: "ar-oge__tur" }, [ik(k.ikon), el("span", { text: k.tur })]), el("strong", { text: k.ad }), el("span", { class: "ar-oge__alt", text: k.alt })]), ik("sag")])]); })) : q.length >= 2 ? el("div", { class: "ar-bos" }, [ik("ara"), el("p", { text: "Bu aramayla sonuç bulunamadı. Başka bir kelime dene ya da aşağıdaki bölümlere göz at." }), el("div", { class: "ar-bos__d" }, [["Gündem", "gundem.html"], ["Envanter", "envanter.html"], ["Firmalar", "firmalar.html"], ["Etkinlikler", "etkinlikler.html"]].map(function (x) { return okBag(x[0], x[1]); }))]) : el("div"));
    }
    var zm = null; kutu.addEventListener("input", function () { window.clearTimeout(zm); zm = window.setTimeout(function () { adresGuncelle("q", kutu.value.trim()); ciz(); }, 180); });
    var sik = el("div", { class: "ar-sik" }, [el("p", { class: "ar-sik__bas", text: "Sık arananlar" })].concat((D.sikArananlar || []).concat(["Altay", "Kızılelma", "Fuar", "Burs"]).slice(0, 10).map(function (t) { var d = el("button", { type: "button", class: "ev2-ara__cip ar-sik__cip", text: t }); d.addEventListener("click", function () { kutu.value = t; adresGuncelle("q", t); tur = "Tümü"; ciz(); }); return d; })));
    ekle(kap, el("label", { class: "ev2-ara ev2-ara--acik ar-kutu" }, [ik("ara"), kutu, el("kbd", { class: "ar-kbd", text: "⌘K" })]), el("div", { class: "lk et-serit" }, [el("div", { class: "lk__ic" }, [el("p", { class: "lk__ad", text: "Tür" }), seritK])]), sayac, sonuc, sik, el("p", { class: "kaynak", text: "İpucu: Her sayfadan ⌘K (Windows'ta Ctrl + K) ya da / tuşuyla hızlı aramayı açabilirsin." }));
    ciz(); kutu.focus();
  };

  /* 404: bulunamayan sayfa */
  /* 404: bölüm kartları tek satırda kayan şerit; oklar ve parmakla kaydırma */
  function ykSerit() {
    var liste = el("ul", { class: "yk__bolum", "aria-label": "Bölümler" }, [["gundem", "Gündem", "gundem.html"], ["hangar", "Hangar", "hangar.html"], ["envanter", "Envanter", "envanter.html"], ["firmalar", "Firmalar", "firmalar.html"], ["takvim", "Etkinlikler", "etkinlikler.html"], ["medya", "Medya", "medya.html"], ["veri", "Veri ve Harita", "veri.html"], ["akademi", "Akademi", "akademi.html"], ["hafiza", "Hafıza", "hafiza.html"], ["odul", "Ödüller", "oduller.html"]].map(function (b) { return el("li", {}, [el("a", { class: "yk__kart", href: b[2] }, [ik(b[0]), el("span", { text: b[1] })])]); }));
    var kay = function (y) { liste.scrollBy({ left: y * liste.clientWidth * 0.8, behavior: azHareket ? "auto" : "smooth" }); };
    var geri = ikd("sol", "Önceki bölümler", function () { kay(-1); }, "yk__ok"), ileri = ikd("sag", "Sonraki bölümler", function () { kay(1); }, "yk__ok");
    function durum() { geri.disabled = liste.scrollLeft < 4; ileri.disabled = liste.scrollLeft + liste.clientWidth > liste.scrollWidth - 4; }
    liste.addEventListener("scroll", durum, { passive: true }); window.requestAnimationFrame(durum);
    return el("div", { class: "yk__serit" }, [geri, liste, ileri]);
  }
  SAYFALAR.yok = function () {
    ustAlan({ yol: [["Sayfa bulunamadı"]], etiket: "Hata 404", baslik: "Aradığın sayfayı bulamadık", anahtar: "hangar" });
    var kap = bolum("bolum--sayfa yk-sayfa");
    var kutu = el("input", { type: "search", class: "ev2-ara__kutu", placeholder: "Sitede ara", maxlength: "60", "aria-label": "Sitede ara" });
    var f = el("form", { class: "ev2-ara ev2-ara--acik", role: "search" }, [ik("ara"), kutu, el("button", { type: "submit", class: "es2__dugme" }, [ik("ara"), el("span", { text: "Ara" })])]);
    f.addEventListener("submit", function (e) { e.preventDefault(); if (kutu.value.trim().length >= 2) { window.location.href = "arama.html?q=" + encodeURIComponent(kutu.value.trim()); } });
    ekle(kap, el("div", { class: "yk" }, [el("p", { class: "yk__kod", "aria-hidden": "true" }, [el("span", { text: "4" }), el("span", { class: "yk__radar" }, [ik("yayin")]), el("span", { text: "4" })]), el("p", { class: "yk__metin", text: "Bu adres taşınmış, kaldırılmış ya da hiç var olmamış olabilir. Radarımızda görünmüyor; aşağıdan aramayı dene ya da bir bölüme geç." }), f,
      ykSerit(),
      okBag("Ana sayfaya dön", "index.html", "hap hap--dolu hap--ikon")]));
  };
  /* Bakım sayfası */
  SAYFALAR.bakim = function () {
    ustAlan({ yol: [["Bakım"]], etiket: "Geçici olarak kapalı", baslik: "Kısa bir bakımdayız", anahtar: "hangar" });
    var kap = bolum("bolum--sayfa yk-sayfa");
    ekle(kap, el("div", { class: "yk" }, [el("p", { class: "yk__kod yk__kod--bakim", "aria-hidden": "true" }, [el("span", { class: "yk__radar" }, [ik("disli")])]), el("p", { class: "yk__metin", text: "Milli Müdafaa'yı daha iyi hâle getirmek için kısa bir bakım yapıyoruz. Birazdan yeniden yayındayız. Bu sırada e-bültene abone olabilir, gelişmeleri sosyal medya hesaplarımızdan takip edebilirsin." }), el("ul", { class: "yk__bolum" }, [["zarf", "E-bültene abone ol", "medya.html?bolum=bulten"], ["dunya", "Ana sayfaya dön", "index.html"]].map(function (b) { return el("li", {}, [el("a", { class: "yk__kart", href: b[2] }, [ik(b[0]), el("span", { text: b[1] })])]); }))]));
  };
  /* Kaydedilenler: bu tarayıcıda tutulur */
  SAYFALAR.kaydedilenler = function () {
    var kUye = M.hesap && M.hesap.oku();
    ustAlan({ yol: [["Kaydedilenler"]], etiket: kUye ? "Hesabında" : "Bu cihazda", baslik: "Kaydedilenler", anahtar: "gundem" });
    var kap = bolum("bolum--sayfa kd-sayfa"), alan = el("div");
    function ciz() { var l = depoOku(KAYIT, []); alan.replaceChildren(l.length ? el("ul", { class: "ar-liste" }, l.map(function (k) { var sil = ikd("kapat", "Listeden çıkar", function () { kayitDegis(k); gecis(ciz); }, "kd-sil"); return el("li", { class: "kd-oge" }, [el("a", { class: "ar-oge", href: k.url }, [k.gorsel ? el("img", { src: k.gorsel, alt: "", loading: "lazy" }) : el("span", { class: "ar-oge__ikon" }, [ik("yerimi")]), el("span", { class: "ar-oge__govde" }, [el("span", { class: "ar-oge__tur" }, [ik("yerimi"), el("span", { text: k.tur })]), el("strong", { text: k.baslik }), el("span", { class: "ar-oge__alt", text: "Kaydedildi: " + k.tarih })]), ik("sag")]), sil]); })) : el("div", { class: "ar-bos" }, [ik("yerimi"), el("p", { text: "Henüz kaydettiğin içerik yok. Haber, video ve galerilerdeki kaydet düğmesine dokunduğunda burada listelenir." }), el("div", { class: "ar-bos__d" }, [okBag("Gündeme git", "gundem.html"), okBag("Medyaya git", "medya.html")])])); }
    ekle(kap, kUye ? el("p", { class: "ev2-not", text: "Kaydettiklerin " + kUye.ad + " hesabında; giriş yaptığın her yerde açılır." }) : el("p", { class: "ev2-not kd-misafir" }, [el("span", { text: "Misafir olarak kaydettiklerin bu cihazda durur. Üye olursan listen hesabına taşınır ve giriş yaptığın her yerde açılır. " }), bag("Üye ol", "giris.html?sekme=uye-ol&donus=kaydedilenler.html")]), alan); ciz();
  };
  /* Yazar sayfası */
  SAYFALAR.yazar = function () {
    var y = kimlikle(S.yazarlar); if (y === false) { return; } if (!y) { y = S.yazarlar[0]; }
    ustAlan({ yol: [["Yazarlar"], [y.ad]], etiket: y.unvan, baslik: y.ad, anahtar: "gundem" });
    var kap = bolum("bolum--sayfa fd2-sayfa"), haberler = HABERLER.slice(0, 9);
    ekle(kap, el("div", { class: "fd2-kimlik yz" }, [el("div", { class: "fd2-kimlik__logo", "aria-hidden": "true" }, [el("span", { class: "fd2-kimlik__harf" }, [ik("kisi")]), el("span", { class: "fd2-kimlik__kisa", text: y.unvan })]), el("div", { class: "fd2-kimlik__govde" }, [el("ul", { class: "fd2-kimlik__kat" }, [el("li", { text: y.unvan })]), el("p", { class: "fd2-kimlik__tanim", text: y.bio }), el("dl", { class: "fd2-kimlik__ist" }, [["gundem", "Haber", String(haberler.length)], ["takvim", "Son yazı", haberler[0].tarih]].map(function (r) { return el("div", {}, [ik(r[0]), el("dt", { text: r[1] }), el("dd", { text: r[2] })]); }))])]));
    zebra(y.ad + " imzalı içerikler", "gundem", [el("div", { class: "ud-haberler" }, haberler.map(listeKart))]);
  };
  /* Etiket sayfası */
  SAYFALAR.etiket = function () {
    var ad = (P.get("ad") || "").slice(0, 60); if (!ad) { bulunamadi(); return; }
    ustAlan({ yol: [["Etiketler"], [ad]], etiket: "Etiket", baslik: ad, anahtar: "gundem" });
    var kap = bolum("bolum--sayfa"), q = norm(ad), d = aramaDizini().filter(function (k) { return norm(k.ad + " " + k.alt).indexOf(q) !== -1; });
    var haberler = HABERLER.filter(function (h) { return norm(h.kategori + " " + h.baslik).indexOf(q) !== -1; }); if (!haberler.length) { haberler = HABERLER.slice(0, 6); }
    ekle(kap, el("p", { class: "ev2-not", text: "“" + ad + "” etiketiyle ilişkili haberler ve içerikler." }), el("h2", { class: "zb__baslik et-bas2" }, [ik("gundem"), el("span", { text: "Haberler" })]), el("div", { class: "ud-haberler" }, haberler.slice(0, 9).map(listeKart)));
    if (d.length) { zebra("Diğer içerikler", "etiket", [el("ul", { class: "ar-liste" }, d.slice(0, 8).map(function (k) { return el("li", {}, [el("a", { class: "ar-oge", href: k.url }, [k.gorsel ? el("img", { src: k.gorsel, alt: "", loading: "lazy" }) : el("span", { class: "ar-oge__ikon" }, [ik(k.ikon)]), el("span", { class: "ar-oge__govde" }, [el("span", { class: "ar-oge__tur" }, [ik(k.ikon), el("span", { text: k.tur })]), el("strong", { text: k.ad }), el("span", { class: "ar-oge__alt", text: k.alt })]), ik("sag")])]); }))]); }
  };

  /* ───────── Başlat ───────── */
  /* Var olan detay sayfalarında bilinmeyen kimlik 404'e gider */
  /* ───────── Kurumsal ve yasal sayfalar: her biri kendi düzeninde; yan liste yok, içerik ortada ───────── */
  var KURUMSAL = [["hakkimizda", "Hakkımızda", "asker"], ["kunye", "Künye", "dosya"], ["yayin-ilkeleri", "Yayın İlkeleri", "gundem"], ["duzeltme-bildir", "Düzeltme Bildir", "bilgi"], ["iletisim", "İletişim", "zarf"], ["reklam-ve-sponsorluk", "Reklam ve Sponsorluk", "yayin"]];
  function kuBolum(baslik, ikonAd, govde, cls) { return el("section", { class: "ku-bolum " + (cls || "") }, [el("h2", { class: "ku-bolum__bas" }, [ik(ikonAd), el("span", { text: baslik })])].concat(govde)); }
  function kuDiger(simdiki) { return kuBolum("Diğer kurumsal sayfalar", "zincir", [el("ul", { class: "ku-diger" }, KURUMSAL.filter(function (k) { return k[0] !== simdiki; }).map(function (k) { return el("li", {}, [el("a", { href: "metin.html?s=" + k[0] }, [el("span", { class: "ku-diger__ikon" }, [ik(k[2])]), el("span", { text: k[1] }), ik("sag")])]); }))], "ku-bolum--diger"); }
  function metinGovde(bloklar) { var g = el("div", { class: "ku-govde" }), liste = null; (bloklar || []).forEach(function (b) { if (b[0] === "h") { g.appendChild(el("h2", { class: "ku-govde__bas", id: "b-" + slug(b[1]), text: b[1] })); } else if (b[0] === "p") { g.appendChild(el("p", { text: b[1] })); } else if (b[0] === "l") { g.appendChild(el("ul", { class: "ku-liste" }, b[1].map(function (x) { return el("li", {}, [ik("tik"), el("span", { text: x })]); }))); } }); return g; }
  function takipNo(on) { return on + "-" + new Date().getFullYear() + "-" + String(Math.floor(1000 + Math.random() * 9000)); }
  SAYFALAR.metin = function () {
    var anahtar = P.get("s") || "hakkimizda", m = S.metin[anahtar];
    if (!m) { bulunamadi(); return; }
    ustAlan({ yol: [[m.yasal ? "Yasal" : "Kurumsal"], [m.ad]], etiket: m.yasal ? "Yasal metin" : "Kurumsal", baslik: m.ad, anahtar: "" });
    var k = bolum("bolum--sayfa ku-sayfa"), kap = el("div", { class: "ku" }); k.appendChild(kap);
    var giriP = (m.bloklar || []).filter(function (b) { return b[0] === "p"; })[0];
    if (anahtar === "hakkimizda") {
      /* Dada Gastro Hakkımızda düzeni: açılış + üç çapa, rakam şeridi, hikâye, misyon-vizyon-değerler, sayılarla, yasal metinler, kapanış */
      k.parentNode.remove(); kok.replaceChildren();
      var lh = ustAlan({ yol: [["Kurumsal"], ["Hakkımızda"]], etiket: "Hikâyemiz", baslik: "Savunma sektörünü tek yerden, kaynağıyla izlemek için", metin: giriP ? giriP[1] : "", anahtar: "" });
      document.title = "Hakkımızda | Milli Müdafaa"; lh.querySelector(".lh__ic").appendChild(el("nav", { class: "hz-capa", "aria-label": "Sayfa içi" }, [["#hz-hikaye", "Hikâyemiz", "dosya"], ["#hz-degerler", "Değerlerimiz", "hedef"], ["#hz-yasal", "Künye ve yasal metinler", "bilgi"]].map(function (c) { return el("a", { class: "hz-capa__a", href: c[0] }, [ik(c[2]), el("span", { text: c[1] })]); })));
      var kp = bolum("bolum--sayfa hz-sayfa");
      var R = [[URUNLER.length, "ürün kartı envanterde"], [D.firmalar.length, "firma rehberde"], [(D.etkinlikler || []).length, "etkinlik takvimde"]];
      ekle(kp, el("ul", { class: "hz-serit" }, R.map(function (r) { return el("li", {}, [el("strong", { class: "rakam", text: String(r[0]) }), el("span", { text: r[1] })]); })),
        el("section", { class: "hz-hikaye", id: "hz-hikaye" }, [el("div", { class: "hz-hikaye__bas" }, [el("p", { class: "hz-ust", text: "Hikâyemiz" }), el("h2", { class: "hz-h2" }, [ik("dosya"), el("span", { text: "Dağınık bilgiyi bir araya getirmek için kurulduk" })])]),
          el("div", { class: "hz-hikaye__metin" }, [el("p", { text: "Savunma sektörüyle ilgili haber, ürün bilgisi, firma ve etkinlik takvimi farklı kaynaklara dağılmış durumda. Bir ürünü araştıran öğrenci, bir firmayı tanımak isteyen yatırımcı ya da sektöre girmek isteyen genç mühendis bu bilgileri tek tek aramak zorunda kalıyor." }), el("p", { text: "Milli Müdafaa, bu bilgileri birbirine bağlı biçimde sunmak için kuruldu: bir haberden ilgili ürüne, üründen üreticisine, üreticiden açık staj ilanına tek dokunuşla geçilebilir." }), el("p", { class: "hz-vurgu", text: "İlkemiz basit: her bilgi kaynağıyla birlikte, her kayıt düzeltmeye açık." }),
            el("h3", { class: "hz-h3", text: "Ne yapıyoruz" }), el("ul", { class: "hz-yap" }, [["gundem", "Gündem", "Sektördeki gelişmeleri kaynağıyla haberleştiriyoruz."], ["envanter", "Envanter", "Türk ve dünya ürünlerini karşılaştırılabilir kartlarla derliyoruz."], ["firmalar", "Firma Rehberi", "Firmaların kendi onayladığı profilleri yayımlıyoruz."], ["akademi", "Akademi", "Gençleri sektöre giden yolda programlarla buluşturuyoruz."]].map(function (x) { return el("li", {}, [el("span", { class: "hz-yap__ikon" }, [ik(x[0])]), el("strong", { text: x[1] }), el("span", { text: x[2] })]); }))])]));
      var dv = bolum("bolum--sayfa hz-deger-bant"); dv.parentNode.id = "hz-degerler";
      ekle(dv, el("h2", { class: "hz-h2" }, [ik("hedef"), el("span", { text: "Misyon, vizyon ve değerler" })]), el("div", { class: "hz-mvd" }, [["hedef", "Misyon", "Savunma sektörüne dair doğru bilgiyi kaynağıyla, herkesin anlayacağı dilde ve tek yerde sunmak."], ["dunya", "Vizyon", "Sektörü izleyen herkesin ilk başvurduğu, güvenilir ve bağımsız bilgi merkezi olmak."], ["tik", "Değerler", "Kaynaklılık, düzeltmeye açıklık, bağımsızlık ve gizli bilgiye saygı."]].map(function (x) { return el("article", { class: "hz-mvd__k" }, [el("span", { class: "hz-mvd__ikon" }, [ik(x[0])]), el("h3", { text: x[1] }), el("p", { text: x[2] })]); })));
      var sy = bolum("bolum--sayfa hz-sayi-bant");
      ekle(sy, el("h2", { class: "hz-h2" }, [ik("grafik"), el("span", { text: "Sayılarla Milli Müdafaa" })]), el("ul", { class: "hz-sayilar" }, [[URUNLER.length, "ürün kartı", "envanter"], [D.firmalar.length, "firma", "firmalar"], [HABERLER.length, "haber", "gundem"], [(S.dunyaUlkeler || []).length || 0, "ülke", "dunya"]].map(function (r) { return el("li", {}, [ik(r[2]), el("strong", { class: "rakam", text: String(r[0]) }), el("span", { text: r[1] })]); })));
      zebra("Künye ve yasal metinler", "bilgi", [el("ul", { class: "hz-yasal" }, KURUMSAL.filter(function (x) { return x[0] !== "hakkimizda"; }).map(function (x) { return el("li", {}, [el("a", { href: "metin.html?s=" + x[0] }, [ik(x[2]), el("strong", { text: x[1] }), ik("sag")])]); })), el("p", { class: "hz-not" }, [ik("zarf"), el("span", {}, [el("span", { text: "İçerik şikâyetleri için " }), bag("iletişim formunu", "metin.html?s=iletisim"), el("span", { text: " kullanabilirsin." })])])]);
      kok.lastElementChild.id = "hz-yasal";
      var cta = bolum("bolum--sayfa hz-cta-bant");
      ekle(cta, el("section", { class: "hz-cta" }, [el("img", { class: "hz-cta__g", src: "assets/foto/hangar-anadolu.jpg", alt: "" }), el("div", { class: "hz-cta__ic" }, [el("h2", { class: "hz-cta__bas", text: "Birlikte büyüyelim" }), el("p", { text: "Firmanı rehbere ekle, etkinliğini takvime taşı ya da üye olup sektörü yakından takip et." }), el("div", { class: "hz-cta__eylem" }, [bag("Firma Öner / Ekle", "firmalar.html?bolum=firma-oner", "hap hap--dolu hap--ikon"), bag("Üye ol", "giris.html?sekme=uye-ol", "hap hap--ikon od-hap--acik")])])]));
      return;
    }
    if (anahtar === "kunye") {
      var KI = { "Yayın adı": "asker", "Yayın türü": "yayin", "Yayın dili": "dunya", "İmtiyaz sahibi": "kisi", "Sorumlu yazı işleri müdürü": "kisi", "Yönetim yeri": "konum", "İletişim": "zarf", "Yer sağlayıcı": "disli" };
      ekle(kap,
        el("section", { class: "ku-kunye" }, [el("div", { class: "ku-kunye__ust" }, [el("img", { src: "assets/logo-beyaz.svg", alt: "Milli Müdafaa", class: "ku-kunye__logo" }), el("p", { text: "Basın ve yayın künyesi" })]),
          el("dl", { class: "ku-kunye__liste" }, (m.tablo || []).map(function (r, n) { var bos = /panelden/i.test(r[1]); return el("div", { class: "ku-kunye__oge" + (bos ? " ku-kunye__oge--bos" : ""), style: "--i:" + n }, [el("span", { class: "ku-kunye__ikon" }, [ik(KI[r[0]] || "bilgi")]), el("dt", { text: r[0] }), el("dd", { text: r[1] })]); }))]),
        el("p", { class: "ku-not", text: "Künye bilgileri 5187 sayılı Basın Kanunu kapsamında panelden güncellenir." }),
        kuDiger(anahtar));
      return;
    }
    if (anahtar === "duzeltme-bildir") {
      var A = [["İçerik", "zincir", "Hangi içerikte hata var?"], ["Hata türü", "bayrak", "Hata ne tür?"], ["Açıklama", "dosya", "Doğrusu ne olmalı?"], ["İletişim", "zarf", "Sonucu nereye bildirelim?"]];
      var veri = { adres: "", tur: "", aciklama: "", kaynak: "", eposta: "" }, adim = 0, ustA = el("ol", { class: "eb3-adimlar ku-sihirbaz__adimlar" }), panelD = el("div", { class: "eb3-panel" });
      var geri = el("button", { type: "button", class: "eb3-geri" }, [ik("sol"), el("span", { text: "Geri" })]), ileri = el("button", { type: "button", class: "eb3-devam" }, [el("span", { text: "Devam" }), ik("sag")]);
      var d = A.map(function (a, n) { var b = el("button", { type: "button", class: "eb3-adim" }, [el("span", { class: "eb3-adim__no" }, [el("span", { class: "rakam", text: String(n + 1) }), ik("tik")]), el("span", { class: "eb3-adim__metin" }, [el("strong", { text: a[0] })])]); b.addEventListener("click", function () { if (n < adim) { adim = n; ciz(-1); } }); ustA.appendChild(el("li", { class: "eb3-adimlar__oge" }, [b])); return b; });
      var gecerli = [function () { return veri.adres.trim().length > 3; }, function () { return !!veri.tur; }, function () { return veri.aciklama.trim().length > 9; }, function () { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(veri.eposta.trim()); }];
      function alan(tip, ad, anahtarAd, ph) { var g = el(tip === "textarea" ? "textarea" : "input", tip === "textarea" ? { class: "form__alan", rows: "5", maxlength: "1500", placeholder: ph, "aria-label": ad } : { type: tip, class: "form__alan", maxlength: "300", placeholder: ph, "aria-label": ad }); g.value = veri[anahtarAd]; g.addEventListener("input", function () { veri[anahtarAd] = g.value; durumY(); }); return el("label", { class: "ku-alan" }, [el("span", { text: ad }), g]); }
      function govdeA(n) {
        if (n === 0) { return [alan("url", "Sayfa bağlantısı ya da başlık", "adres", "Örneğin haber.html?id=… ya da haberin başlığı")]; }
        if (n === 1) { return [el("div", { class: "eb3-izgara" }, [["Yanlış bilgi", "bilgi", "Rakam, tarih, ad ya da olay"], ["Eksik kaynak", "zincir", "Kaynak gösterilmemiş"], ["Yazım hatası", "dosya", "Dil ve imla"], ["Görsel hatası", "foto", "Yanlış ya da hak ihlali"], ["Güncel değil", "saat", "Bilgi değişmiş"], ["Diğer", "ileti", "Başka bir sorun"]].map(function (x) { var b = el("button", { type: "button", class: "eb-konu", "aria-pressed": veri.tur === x[0] ? "true" : "false" }, [el("span", { class: "eb-konu__ikon" }, [ik(x[1])]), el("strong", { text: x[0] }), el("span", { text: x[2] }), el("span", { class: "eb-konu__tik", "aria-hidden": "true" }, [ik("tik")])]); b.addEventListener("click", function () { veri.tur = x[0]; b.parentNode.querySelectorAll(".eb-konu").forEach(function (z) { z.setAttribute("aria-pressed", z === b ? "true" : "false"); }); durumY(); }); return b; }))]; }
        if (n === 2) { return [alan("textarea", "Doğru bilgi ve açıklama", "aciklama", "Hatanın ne olduğunu ve doğrusunu yaz"), alan("url", "Kaynak bağlantısı (isteğe bağlı)", "kaynak", "https://")]; }
        return [alan("email", "E-posta adresin", "eposta", "ornek@eposta.com"), el("p", { class: "ku-not", text: "Adresin yalnızca bu bildirimin sonucunu iletmek için kullanılır." })];
      }
      var sonuc = el("p", { class: "eb-durum", role: "status" });
      function durumY() { d.forEach(function (b, n) { b.dataset.durum = n === adim ? "acik" : n < adim ? "tamam" : "bekliyor"; b.disabled = n > adim; }); ustA.style.setProperty("--ilerleme", (adim / (A.length - 1) * 100) + "%"); geri.disabled = adim === 0; ileri.disabled = !gecerli[adim](); ileri.replaceChildren(el("span", { text: adim === A.length - 1 ? "Bildirimi gönder" : "Devam" }), ik(adim === A.length - 1 ? "zarf" : "sag")); }
      function ciz(yon) { panelD.replaceChildren(el("div", { class: "eb3-panel__ic" + (yon ? " eb3-panel__ic--" + (yon > 0 ? "ileri" : "geri") : "") }, [el("div", { class: "eb3-panel__bas" }, [el("span", { class: "eb3-panel__ikon" }, [ik(A[adim][1])]), el("h2", { class: "eb3-panel__soru", text: A[adim][2] }), el("span", { class: "eb3-panel__adim rakam", text: "Adım " + (adim + 1) + " / " + A.length })])].concat(govdeA(adim)))); durumY(); }
      geri.addEventListener("click", function () { if (adim > 0) { adim -= 1; ciz(-1); } });
      ileri.addEventListener("click", function () { if (!gecerli[adim]()) { return; } if (adim < A.length - 1) { adim += 1; ciz(1); return; } var no = takipNo("DZ"); panelD.replaceChildren(el("div", { class: "ku-tamam" }, [el("span", { class: "ku-tamam__ikon" }, [ik("tik")]), el("p", { class: "ku-tamam__bas", text: "Bildirimin alındı" }), el("p", { text: "Takip numaran: " }), el("strong", { class: "rakam ku-tamam__no", text: no }), el("p", { text: veri.eposta + " adresine inceleme sonucunu ileteceğiz. Düzeltme yapılırsa içeriğe düzeltme notu eklenir." })])); d.forEach(function (b) { b.dataset.durum = "tamam"; }); ileri.hidden = true; geri.hidden = true; });
      ekle(kap, el("p", { class: "ku-giris", text: giriP ? giriP[1] : "" }), el("div", { class: "eb3 ku-sihirbaz" }, [ustA, panelD, el("div", { class: "eb3-alt" }, [el("div", { class: "eb3-alt__metin" }, [el("p", { class: "eb3-ipucu" }, [ik("bilgi"), el("span", { text: "Her bildirim editör tarafından incelenir." })])]), el("div", { class: "eb3-alt__d" }, [geri, ileri])]), sonuc]), kuDiger(anahtar));
      ciz(0);
      return;
    }
    if (anahtar === "iletisim" || anahtar === "reklam-ve-sponsorluk") {
      var konular = anahtar === "iletisim" ? [["gundem", "Haber ihbarı", "Sahadan bilgi ya da belge"], ["yayin", "Reklam", "Görünürlük ve sponsorluk"], ["firmalar", "Firma kaydı", "Katalogda yer almak"], ["mikrofon", "Basın", "Röportaj ve açıklama"], ["ileti", "Genel", "Diğer konular"]] : [["gundem", "Sponsorlu içerik", "Açıkça işaretlenen içerik"], ["medya", "Video ve podcast", "Yapım ortaklığı"], ["takvim", "Etkinlik ortaklığı", "Fuar ve zirve görünürlüğü"], ["zarf", "E-bülten", "Bülten sponsorluğu"]];
      var secili = konular[0][1], konuD = konular.map(function (x) { var b = el("button", { type: "button", class: "ku-konu", "aria-pressed": x[1] === secili ? "true" : "false" }, [el("span", { class: "ku-konu__ikon" }, [ik(x[0])]), el("strong", { text: x[1] }), el("span", { text: x[2] })]); b.addEventListener("click", function () { secili = x[1]; konuD.forEach(function (z) { z.setAttribute("aria-pressed", z === b ? "true" : "false"); }); konuYazi.textContent = "Konu: " + secili; }); return b; });
      var konuYazi = el("p", { class: "ku-konu-secili", text: "Konu: " + secili });
      ekle(kap, el("p", { class: "ku-giris", text: giriP ? giriP[1] : "" }),
        kuBolum(anahtar === "iletisim" ? "Ne hakkında yazıyorsun?" : "Hangi alanda iş birliği?", "hedef", [el("div", { class: "ku-konular" }, konuD)]),
        el("div", { class: "ku-iletisim" }, [el("div", { class: "ku-iletisim__form" }, [konuYazi, m.form ? I.form(m.form) : null]), el("aside", { class: "ku-iletisim__yan" }, [el("div", { class: "ku-harita", "aria-hidden": "true" }, [el("span", { class: "fd2-adres__pin" }, [ikon("konum")])]), el("dl", { class: "ku-iletisim__bilgi" }, [["konum", "Adres", "Panelden girilecek"], ["zarf", "E-posta", "Panelden girilecek"], ["saat", "Yanıt süresi", "İş günlerinde 48 saat içinde"]].map(function (r) { return el("div", {}, [ik(r[0]), el("dt", { text: r[1] }), el("dd", { text: r[2] })]); }))])]),
        kuDiger(anahtar));
      return;
    }
    /* Yayın ilkeleri ve yasal metinler: başlıklar kart ya da içindekiler olur */
    var hBloklar = (m.bloklar || []).filter(function (b) { return b[0] === "h"; });
    if (anahtar === "yayin-ilkeleri") {
      var IK = ["tik", "kilit", "bilgi", "asker", "kisi", "dunya", "dosya", "hedef"], kartlar2 = [], bl = m.bloklar || [];
      bl.forEach(function (b, n) { if (b[0] === "h") { var p2 = bl[n + 1] && bl[n + 1][0] === "p" ? bl[n + 1][1] : ""; kartlar2.push([b[1], p2]); } });
      ekle(kap, el("p", { class: "ku-giris", text: "Milli Müdafaa'da yayımlanan her içerik aşağıdaki ilkelere göre hazırlanır. İlkelere aykırı bir içerik gördüğünde bize bildirebilirsin." }),
        el("ol", { class: "ku-ilke ku-ilke--numara" }, kartlar2.map(function (x, n) { return el("li", { style: "--i:" + n }, [el("span", { class: "ku-ilke__no rakam", text: String(n + 1).padStart(2, "0") }), el("span", { class: "ku-ilke__ikon" }, [ik(IK[n % IK.length])]), el("strong", { text: x[0] }), el("p", { text: x[1] })]); })),
        el("section", { class: "ku-cta" }, [el("div", {}, [el("p", { class: "ku-cta__bas", text: "Bir ilkeye aykırılık mı gördün?" }), el("p", { text: "Düzeltme bildir sayfasından içeriği ve sorunu bize ilet." })]), el("div", { class: "ku-cta__d" }, [okBag("Düzeltme bildir", "metin.html?s=duzeltme-bildir", "hap hap--ikon")])]),
        kuDiger(anahtar));
      return;
    }
    var ic = el("nav", { class: "ku-ic", "aria-label": "Bu sayfada" }, [el("p", { class: "ku-ic__bas", text: "Bu sayfada" }), el("ol", {}, hBloklar.map(function (b) { return el("li", {}, [el("a", { href: "#b-" + slug(b[1]), text: b[1] })]); }))]);
    ekle(kap, el("div", { class: "ku-yasal" + (hBloklar.length ? "" : " ku-yasal--tek") }, [hBloklar.length ? ic : null, el("div", {}, [el("p", { class: "ku-guncel" }, [ik("takvim"), el("span", { text: "Son güncelleme: panelden girilecek" })]), metinGovde(m.bloklar), m.tablo ? I.tablo(["Alan", "Bilgi"], m.tablo) : null, m.form ? I.form(m.form) : null])]), kuDiger(anahtar));
  };
  /* ───────── Üyelik: giriş / üye ol ve Hesabım ───────── */
  var HK = M.hesap;
  var UYE_HAK = [["zil", "Takip ve bildirim", "Firma, ülke, ürün ve etiketleri takip et; yenilik olunca haberin olsun."], ["yerimi", "Kaydedilenler hesabında", "Kaydettiğin içerikler hesabında durur, giriş yaptığın her yerde açılır."], ["zarf", "Bülten ve tercihler", "E-bülten aboneliğini ve konu tercihlerini tek yerden yönet."], ["dosya", "Başvurularını izle", "Firma ve etkinlik önerilerinin durumunu takip numarasıyla izle."]];
  function donusAdresi() { var d = P.get("donus") || ""; return /^[a-z0-9-]+\.html(\?[^<>"'#]*)?(#[a-z0-9-]+)?$/i.test(d) && !/^(giris|hesap|404|bakim|arama)\.html/.test(d) ? d : (/^(404|bakim|arama)\.html/.test(d) ? "index.html" : "hesap.html"); }
  function sifreAlani(id, otomatik) {
    var g = el("input", { id: id, type: "password", autocomplete: otomatik, minlength: "8", maxlength: "72", required: "", "aria-required": "true" });
    var goster = el("button", { type: "button", class: "uy-goster", "aria-label": "Şifreyi göster", "aria-pressed": "false" }, [ik("goz")]);
    goster.addEventListener("click", function () { var a = g.type === "password"; g.type = a ? "text" : "password"; goster.setAttribute("aria-pressed", a ? "true" : "false"); goster.setAttribute("aria-label", a ? "Şifreyi gizle" : "Şifreyi göster"); g.focus(); });
    return { giris: g, kutu: el("div", { class: "uy-sifre" }, [g, goster]) };
  }
  function uyAlan(etiket, giris, ek) { return el("div", { class: "form__alan" }, [el("label", { for: giris.giris ? giris.giris.id : giris.id }, [el("span", { text: etiket })]), giris.kutu || giris].concat(ek || [])); }
  /* ───────── Giriş / Üye ol: "Üye kartı" konsepti ─────────
     Üst görsel alan yok; koyu, silik hangar fotoğraflı tek parça ekran. Solda akreditasyon kartı, sağda form.
     Üye ol formu doldukça ad, e-posta ve üye numarası karta canlı yazılır; kayıt bitince kart döner.
     Adımlar (sekme=): giris, uye-ol, sifremi-unuttum, dogrula. Kodlar bu sürümde canlandırmadır. */
  var ORNEK_KOD = "123456";
  SAYFALAR.giris = function () {
    var donus = donusAdresi(), istenen = P.get("sekme") || "", mevcut = HK.oku();
    if (mevcut && istenen !== "dogrula") { window.location.replace(donus); return; }
    document.title = "Giriş yap | Milli Müdafaa";
    var EP = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    /* Kart */
    var kAd = el("span", { class: "uk-kart__ad", text: "Adın Soyadın" }), kEp = el("span", { class: "uk-kart__ep", text: "eposta@adresin.com" }), kNo = el("span", { class: "uk-kart__no rakam", text: "MM-" + new Date().getFullYear() + "-····" }), kHarf = el("span", { class: "uk-kart__harf", "aria-hidden": "true" }, [ik("kisi")]), kDurum = el("span", { class: "uk-kart__durum", text: "Misafir" });
    var kart = el("div", { class: "uk-kart", "aria-hidden": "true" }, [
      el("div", { class: "uk-kart__on" }, [
        el("div", { class: "uk-kart__ust" }, [el("img", { class: "uk-kart__logo", src: "assets/logo-beyaz.svg", alt: "" }), kDurum]),
        el("div", { class: "uk-kart__govde" }, [kHarf, el("div", { class: "uk-kart__bilgi" }, [kAd, kEp])]),
        el("div", { class: "uk-kart__alt" }, [el("span", {}, [el("span", { class: "uk-kart__etiket", text: "Üye no" }), kNo]), el("span", { class: "uk-kart__barkod" })])
      ]),
      el("div", { class: "uk-kart__arka" }, [el("span", { class: "uk-kart__muhur" }, [ik("tik")]), el("strong", { text: "Kart basıldı" }), el("span", { class: "uk-kart__arka-alt", text: "Son adım: e-postanı doğrula." })])
    ]);
    function kartYaz(ad, ep, durum) {
      var a = (ad || "").trim(), e = (ep || "").trim();
      kAd.textContent = a || "Adın Soyadın"; kEp.textContent = e || "eposta@adresin.com";
      kNo.textContent = EP.test(e) ? HK.uyeNo(e) : "MM-" + new Date().getFullYear() + "-····";
      var bas = a ? a.split(/\s+/).map(function (x) { return x.charAt(0); }).join("").slice(0, 2).toLocaleUpperCase("tr") : "";
      kHarf.replaceChildren(bas ? el("span", { text: bas }) : ik("kisi"));
      kDurum.textContent = durum || "Misafir"; kart.classList.toggle("uk-kart--dolu", !!(a || e));
    }
    /* Ortak alan yapıcılar */
    function alan(etiket, g, ek) { return el("div", { class: "form__alan" }, [el("label", { for: g.giris ? g.giris.id : g.id }, [el("span", { text: etiket })]), g.kutu || g].concat(ek || [])); }
    function eposta(id) { return el("input", { id: id, type: "email", autocomplete: "email", maxlength: "120", required: "", placeholder: "ornek@eposta.com" }); }
    function gucCubugu(g) { var c = el("span", { class: "uy-guc", "aria-hidden": "true" }, [el("span"), el("span"), el("span"), el("span")]), m = el("span", { class: "uy-guc__metin", "aria-live": "polite", text: "En az 8 karakter" }); g.addEventListener("input", function () { var v = g.value, p = (v.length >= 8) + (v.length >= 12) + (/[A-ZÇĞİÖŞÜ]/.test(v) && /[a-zçğıöşü]/.test(v)) + (/\d/.test(v) && /[^A-Za-z0-9çğıöşüÇĞİÖŞÜ]/.test(v)); c.dataset.p = String(v.length < 8 ? 0 : p); m.textContent = v.length < 8 ? "En az 8 karakter" : ["", "Zayıf", "Orta", "İyi", "Güçlü"][p]; }); return el("div", { class: "uy-guc-satir" }, [c, m]); }
    function durumP() { return el("p", { class: "form__durum", role: "status", "aria-live": "polite" }); }
    function hata(d, g, metin) { d.className = "form__durum form__durum--hata"; d.textContent = metin; if (g) { g.setAttribute("aria-invalid", "true"); g.focus(); } return false; }
    function temizle(f) { f.querySelectorAll("[aria-invalid]").forEach(function (x) { x.setAttribute("aria-invalid", "false"); }); }
    /* Kod kutusu: 6 hane, yapıştırmayı ve geri silmeyi destekler */
    function kodKutusu(id) {
      var hucre = [0, 1, 2, 3, 4, 5].map(function (n) { var i = el("input", { class: "uk-kod__h rakam", inputmode: "numeric", maxlength: "1", autocomplete: n ? "off" : "one-time-code", "aria-label": (n + 1) + ". hane", id: n ? null : id, placeholder: ORNEK_KOD.charAt(n) }); return i; });
      hucre.forEach(function (i, n) {
        i.addEventListener("input", function () { i.value = i.value.replace(/\D/g, "").slice(-1); if (i.value && hucre[n + 1]) { hucre[n + 1].focus(); } });
        i.addEventListener("keydown", function (e) { if (e.key === "Backspace" && !i.value && hucre[n - 1]) { hucre[n - 1].focus(); } });
        i.addEventListener("paste", function (e) { var t = (e.clipboardData || window.clipboardData).getData("text").replace(/\D/g, "").slice(0, 6); if (!t) { return; } e.preventDefault(); t.split("").forEach(function (c, k) { if (hucre[k]) { hucre[k].value = c; } }); (hucre[t.length] || hucre[5]).focus(); });
      });
      return { kutu: el("div", { class: "uk-kod", role: "group", "aria-label": "6 haneli kod" }, hucre), deger: function () { return hucre.map(function (i) { return i.value; }).join(""); }, odak: function () { hucre[0].focus(); }, temizle: function () { hucre.forEach(function (i) { i.value = ""; }); } };
    }
    function tekrarGonder(etiket) { var b = el("button", { type: "button", class: "uy-bag uk-tekrar" }), kalan = 0, z = 0; function yaz() { b.disabled = kalan > 0; b.textContent = kalan > 0 ? etiket + " (" + kalan + " sn)" : etiket; } b.addEventListener("click", function () { kalan = 60; yaz(); window.clearInterval(z); z = window.setInterval(function () { kalan -= 1; yaz(); if (kalan <= 0) { window.clearInterval(z); } }, 1000); }); yaz(); b.baslat = function () { b.click(); }; return b; }
    /* Panel ve adımlar */
    var panel = el("div", { class: "uk-panel" }), baslik = el("h1", { class: "uk-baslik" }), alt = el("p", { class: "uk-alt" });
    var sekRay = el("div", { class: "uy-sekmeler", role: "tablist", "aria-label": "Giriş ya da üyelik" });
    var sek = [["giris", "Giriş yap", "kilit"], ["uye-ol", "Üye ol", "kisi"]].map(function (x) { var b = el("button", { type: "button", class: "uy-sekme", role: "tab", "aria-selected": "false" }, [ik(x[2]), el("span", { text: x[1] })]); b.dataset.adim = x[0]; b.addEventListener("click", function () { git(x[0]); }); sekRay.appendChild(b); return b; });
    sekRay.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { var i = sek.indexOf(document.activeElement); if (i !== -1) { var j = (i + 1) % 2; sek[j].click(); sek[j].focus(); } } });
    var govde = el("div", { class: "uk-govde", role: "tabpanel" });
    var neden = P.get("neden");
    var nedenP = neden ? el("p", { class: "uy-neden", role: "status" }, [ik("bilgi"), el("span", { text: neden === "takip" ? "Takip etmek için giriş yap ya da ücretsiz üye ol." : "Bu işlem için giriş yapman gerekiyor." })]) : null;
    var misafir = el("a", { class: "uy-misafir", href: donus === "hesap.html" ? "index.html" : donus }, [el("span", {}, [el("strong", { text: "Misafir olarak devam et" }), el("span", { text: "Okumak, dinlemek ve izlemek için üyelik gerekmez." })]), ik("sag")]);
    var ornek = el("p", { class: "uy-ornek" });
    var ADIM = {
      "giris": function (onEp) {
        baslik.textContent = "Tekrar hoş geldin"; alt.textContent = "Takip ettiklerin, kayıtların ve başvuruların seni bekliyor.";
        var e = eposta("uy-g-eposta"); e.value = onEp || ""; var s = sifreAlani("uy-g-sifre", "current-password"), hat = el("input", { type: "checkbox", id: "uy-hatirla", checked: "" }), d = durumP();
        var unuttum = el("button", { type: "button", class: "uy-bag", text: "Şifremi unuttum" }); unuttum.addEventListener("click", function () { git("sifremi-unuttum", e.value.trim()); });
        e.addEventListener("input", function () { kartYaz("", e.value, "Üye"); });
        var f = el("form", { class: "form uy-form", novalidate: "" }, [alan("E-posta", e), alan("Şifre", s), el("div", { class: "uy-satir" }, [el("label", { class: "form__onay", for: "uy-hatirla" }, [hat, el("span", { text: "Beni hatırla" })]), unuttum]), el("button", { class: "hap hap--dolu uy-gonder", type: "submit", text: "Giriş yap" }), d]);
        f.addEventListener("submit", function (ev) { ev.preventDefault(); temizle(f); var v = e.value.trim(); if (!EP.test(v)) { return hata(d, e, "Geçerli bir e-posta adresi yaz."); } if (s.giris.value.length < 8) { return hata(d, s.giris, "Şifre en az 8 karakter olmalı."); } HK.ac("", v, false, hat.checked); d.className = "form__durum form__durum--tamam"; d.textContent = "Giriş yapıldı, yönlendiriliyorsun…"; kart.classList.add("uk-kart--onay"); window.setTimeout(function () { window.location.href = donus; }, 650); });
        
        return { f: f, odak: e };
      },
      "uye-ol": function () {
        baslik.textContent = "Üye kartını oluştur"; alt.textContent = "Bilgilerini yazdıkça kartın hazırlanıyor. Üyelik ücretsiz.";
        var ad = el("input", { id: "uy-u-ad", type: "text", autocomplete: "name", maxlength: "80", required: "", placeholder: "Adın ve soyadın" }), e = eposta("uy-u-eposta"), s = sifreAlani("uy-u-sifre", "new-password");
        var kvkk = el("input", { type: "checkbox", id: "uy-kvkk" }), bul = el("input", { type: "checkbox", id: "uy-bulten" }), d = durumP();
        var guncelle = function () { kartYaz(ad.value, e.value, "Yeni üye"); }; ad.addEventListener("input", guncelle); e.addEventListener("input", guncelle);
        var f = el("form", { class: "form uy-form", novalidate: "" }, [alan("Adın soyadın", ad), alan("E-posta", e), alan("Şifre", s, [gucCubugu(s.giris)]),
          el("div", { class: "form__onay" }, [kvkk, el("span", {}, [el("label", { for: "uy-kvkk", text: "Okudum, kabul ediyorum: " }), bag("Kullanım Koşulları", "metin.html?s=kullanim-kosullari"), el("span", { text: " ve " }), bag("Aydınlatma Metni", "metin.html?s=aydinlatma-metni")])]),
          el("label", { class: "form__onay", for: "uy-bulten" }, [bul, el("span", { text: "Günün özetini e-posta ile almak istiyorum (isteğe bağlı)." })]),
          el("button", { class: "hap hap--dolu uy-gonder", type: "submit", text: "Kartımı oluştur" }), d]);
        f.addEventListener("submit", function (ev) {
          ev.preventDefault(); temizle(f); var a = ad.value.trim(), v = e.value.trim();
          if (a.length < 2) { return hata(d, ad, "Adını ve soyadını yaz."); } if (!EP.test(v)) { return hata(d, e, "Geçerli bir e-posta adresi yaz."); } if (s.giris.value.length < 8) { return hata(d, s.giris, "Şifre en az 8 karakter olmalı."); } if (!kvkk.checked) { return hata(d, kvkk, "Devam etmek için koşulları onayla."); }
          HK.ac(a, v, bul.checked, true, true); kartYaz(a, v, "Doğrulama bekliyor"); kart.classList.add("uk-kart--basildi");
          d.className = "form__durum form__durum--tamam"; d.textContent = "Kartın basıldı. Şimdi e-postanı doğrula.";
          window.setTimeout(function () { git("dogrula"); }, azHareket ? 0 : 1100);
        });
        
        guncelle(); return { f: f, odak: ad };
      },
      "dogrula": function () {
        var h = HK.oku(); if (!h) { return ADIM["uye-ol"](); }
        if (h.dogrulandi) { window.location.replace(donus); return { f: el("div") }; }
        baslik.textContent = "E-postanı doğrula"; alt.replaceChildren(el("span", { text: "6 haneli kodu " }), el("strong", { text: h.eposta }), el("span", { text: " adresine gönderdik." }));
        kartYaz(h.ad, h.eposta, "Doğrulama bekliyor"); kart.classList.add("uk-kart--basildi");
        var k = kodKutusu("uy-kod"), d = durumP(), tekrar = tekrarGonder("Kodu tekrar gönder");
        var degistir = el("button", { type: "button", class: "uy-bag", text: "E-posta adresini değiştir" }); degistir.addEventListener("click", function () { HK.cikis(); git("uye-ol"); });
        var f = el("form", { class: "form uy-form", novalidate: "" }, [el("div", { class: "form__alan" }, [el("label", { for: "uy-kod", text: "Doğrulama kodu" }), k.kutu]), el("button", { class: "hap hap--dolu uy-gonder", type: "submit", text: "Doğrula" }), d, el("div", { class: "uy-satir" }, [tekrar, degistir]),
          el("p", { class: "uk-sonra" }, [el("span", { text: "Şimdi değil mi? " }), bag("Doğrulamadan devam et", donus)])]);
        f.addEventListener("submit", function (ev) { ev.preventDefault(); var v = k.deger(); if (v.length < 6) { return hata(d, null, "Kodun 6 hanesini de yaz."); } if (v !== ORNEK_KOD) { k.temizle(); k.odak(); return hata(d, null, "Kod hatalı. Tekrar dene ya da yeni kod iste."); } HK.guncelle(function (x) { x.dogrulandi = true; }); kart.classList.remove("uk-kart--basildi"); kart.classList.add("uk-kart--onay"); kartYaz(h.ad, h.eposta, "Üye"); d.className = "form__durum form__durum--tamam"; d.textContent = "E-postan doğrulandı. Hoş geldin!"; window.setTimeout(function () { window.location.href = donus; }, 900); });
        tekrar.baslat(); 
        return { f: f, odak: { focus: k.odak } };
      },
      "sifremi-unuttum": function (onEp) {
        baslik.textContent = "Şifreni yenile"; var adim = 1, ep = onEp || "";
        var d = durumP(), kap2 = el("div", { class: "uk-adimlar" });
        var cubuk = el("ol", { class: "uk-ilerleme", "aria-label": "Adımlar" }, ["E-posta", "Kod", "Yeni şifre"].map(function (t, n) { return el("li", { "data-n": String(n + 1), text: t }); }));
        function ciz() {
          cubuk.querySelectorAll("li").forEach(function (li, n) { li.className = n + 1 < adim ? "uk-ilerleme--tamam" : n + 1 === adim ? "uk-ilerleme--simdi" : ""; if (n + 1 === adim) { li.setAttribute("aria-current", "step"); } else { li.removeAttribute("aria-current"); } });
          d.className = "form__durum"; d.textContent = "";
          if (adim === 1) {
            alt.textContent = "Hesabının e-posta adresini yaz; şifre yenileme kodunu gönderelim.";
            var e = eposta("uy-s-eposta"); e.value = ep;
            var f1 = el("form", { class: "form uy-form", novalidate: "" }, [alan("E-posta", e), el("button", { class: "hap hap--dolu uy-gonder", type: "submit", text: "Kod gönder" }), d]);
            f1.addEventListener("submit", function (ev) { ev.preventDefault(); var v = e.value.trim(); if (!EP.test(v)) { return hata(d, e, "Geçerli bir e-posta adresi yaz."); } ep = v; adim = 2; gecis(ciz); });
            kap2.replaceChildren(f1); window.setTimeout(function () { e.focus(); }, 30);
          } else if (adim === 2) {
            alt.replaceChildren(el("span", { text: "Kodu " }), el("strong", { text: ep }), el("span", { text: " adresine gönderdik. Kod 10 dakika geçerli." }));
            var k = kodKutusu("uy-s-kod"), tk = tekrarGonder("Kodu tekrar gönder"), geri = el("button", { type: "button", class: "uy-bag", text: "Adresi değiştir" }); geri.addEventListener("click", function () { adim = 1; gecis(ciz); });
            var f2 = el("form", { class: "form uy-form", novalidate: "" }, [el("div", { class: "form__alan" }, [el("label", { for: "uy-s-kod", text: "Doğrulama kodu" }), k.kutu]), el("button", { class: "hap hap--dolu uy-gonder", type: "submit", text: "Devam" }), d, el("div", { class: "uy-satir" }, [tk, geri])]);
            f2.addEventListener("submit", function (ev) { ev.preventDefault(); var v = k.deger(); if (v.length < 6) { return hata(d, null, "Kodun 6 hanesini de yaz."); } if (v !== ORNEK_KOD) { k.temizle(); k.odak(); return hata(d, null, "Kod hatalı. Tekrar dene ya da yeni kod iste."); } adim = 3; gecis(ciz); });
            kap2.replaceChildren(f2); tk.baslat(); window.setTimeout(k.odak, 30); 
          } else if (adim === 3) {
            alt.textContent = "Yeni şifreni belirle. Daha önce kullanmadığın bir şifre seç.";
            var s1 = sifreAlani("uy-s-yeni", "new-password"), s2 = sifreAlani("uy-s-tekrar", "new-password");
            var f3 = el("form", { class: "form uy-form", novalidate: "" }, [alan("Yeni şifre", s1, [gucCubugu(s1.giris)]), alan("Yeni şifre (tekrar)", s2), el("button", { class: "hap hap--dolu uy-gonder", type: "submit", text: "Şifremi yenile" }), d]);
            f3.addEventListener("submit", function (ev) { ev.preventDefault(); temizle(f3); if (s1.giris.value.length < 8) { return hata(d, s1.giris, "Şifre en az 8 karakter olmalı."); } if (s1.giris.value !== s2.giris.value) { return hata(d, s2.giris, "Şifreler aynı değil."); } adim = 4; gecis(ciz); });
            kap2.replaceChildren(f3); window.setTimeout(function () { s1.giris.focus(); }, 30);
          } else {
            alt.textContent = "Şifren yenilendi. Yeni şifrenle giriş yapabilirsin.";
            var gir = el("button", { type: "button", class: "hap hap--dolu uy-gonder", text: "Giriş yap" }); gir.addEventListener("click", function () { git("giris", ep); });
            kap2.replaceChildren(el("div", { class: "uk-tamam" }, [el("span", { class: "uk-tamam__ikon" }, [ik("tik")]), el("p", { class: "uk-tamam__bas", text: "Şifren yenilendi" }), gir])); gir.focus();
          }
          cubuk.hidden = adim > 3;
        }
        var geriG = el("button", { type: "button", class: "uk-geri" }, [ik("sol"), el("span", { text: "Girişe dön" })]); geriG.addEventListener("click", function () { git("giris"); });
        ciz(); ornek.textContent = "";
        return { f: el("div", { class: "uk-sifre" }, [geriG, cubuk, kap2]) };
      }
    };
    function git(ad, veri) {
      if (!ADIM[ad]) { ad = "giris"; }
      var f = function () {
        sek.forEach(function (b) { var v = b.dataset.adim === ad; b.setAttribute("aria-selected", v ? "true" : "false"); b.tabIndex = v ? 0 : -1; });
        sekRay.hidden = !(ad === "giris" || ad === "uye-ol"); misafir.hidden = ad === "dogrula";
        alt.replaceChildren(); ornek.textContent = "";
        if (ad !== "dogrula") { kart.classList.remove("uk-kart--basildi", "uk-kart--onay"); }
        if (ad === "giris" || ad === "sifremi-unuttum") { kartYaz("", veri || "", "Üye"); }
        var r = ADIM[ad](veri); govde.replaceChildren(r.f); adresGuncelle("sekme", ad === "giris" ? "" : ad);
        if (r.odak && document.activeElement && document.activeElement !== document.body) { r.odak.focus(); }
      };
      if (govde.childNodes.length) { gecis(f); } else { f(); }
    }
    var sahne = el("section", { class: "uk" }, [
      el("img", { class: "uk__fon", src: "assets/foto/hangar-altay.jpg", alt: "" }),
      el("div", { class: "kap uk__ic" }, [
        el("div", { class: "uk__sol" }, [el("div", { class: "uk-ip", "aria-hidden": "true" }), kart, el("ul", { class: "uk-hak" }, UYE_HAK.map(function (h) { return el("li", {}, [ik(h[0]), el("span", { text: h[1] })]); }))]),
        el("div", { class: "uk__sag" }, [el("div", { class: "uk-panel" }, [nedenP, baslik, alt, sekRay, govde, misafir, ornek])])
      ])
    ]);
    kok.appendChild(sahne);
    git(istenen === "uye-ol" || istenen === "sifremi-unuttum" || istenen === "dogrula" ? istenen : "giris");
  };
  /* Takip edilenden üretilen örnek bildirimler */
  function bildirimler(h) { return h.takip.slice(0, 8).map(function (t, n) { var hb = HABERLER[(n * 3 + 2) % HABERLER.length]; return { id: t.url + "#" + n, ikon: t.ikon || "zil", metin: t.ad + " için yeni içerik: " + hb.baslik, url: hb.url || ("haber.html?id=" + hb.id), zaman: ["Bugün", "Dün", "2 gün önce", "Bu hafta"][n % 4] }; }); }
  SAYFALAR.hesap = function () {
    var h = HK.oku(); if (!h) { window.location.replace("giris.html?donus=" + encodeURIComponent("hesap.html" + window.location.search)); return; }
    ustAlan({ yol: [["Hesabım"]], etiket: "Üye · " + h.eposta, baslik: "Merhaba, " + h.ad.split(" ")[0], anahtar: "akademi" });
    var kap = bolum("bolum--sayfa uy-sayfa");
    function bosDurum(ikonAd, baslik, metin, bagAd, url) { return el("div", { class: "uy-bos" }, [el("span", { class: "uy-bos__ikon" }, [ik(ikonAd)]), el("p", { class: "uy-bos__bas", text: baslik }), el("p", { text: metin }), url ? bag(bagAd, url, "hap hap--dolu hap--kucuk") : null]); }
    function takipS() {
      var l = HK.oku().takip; if (!l.length) { return bosDurum("zil", "Henüz kimseyi takip etmiyorsun", "Firma, ülke, ürün ya da etiket sayfalarındaki Takip et düğmesine bas; yenilikler Bildirimler'e düşer.", "Firmalara göz at", "firmalar.html"); }
      return el("ul", { class: "uy-liste" }, l.map(function (t) { var b = el("button", { type: "button", class: "hap hap--kucuk", text: "Takibi bırak" }); b.addEventListener("click", function () { HK.takipDegis(t); gecis(function () { sk.panel.replaceChildren(takipS()); }); }); return el("li", { class: "uy-oge" }, [el("span", { class: "uy-oge__ikon" }, [ik(t.ikon || "zil")]), el("span", { class: "uy-oge__metin" }, [bag(t.ad, t.url), el("span", { text: t.tur + " · " + t.tarih })]), b]); }));
    }
    function kayitS() {
      var l = depoOku(KAYIT, []); if (!l.length) { return bosDurum("yerimi", "Kaydettiğin içerik yok", "Haber, ürün ya da videolardaki kaydet düğmesine bas; burada toplanır.", "Gündeme git", "gundem.html"); }
      return el("ul", { class: "uy-liste" }, l.map(function (k) { return el("li", { class: "uy-oge" }, [k.gorsel ? el("img", { class: "uy-oge__g", src: k.gorsel, alt: "", loading: "lazy" }) : el("span", { class: "uy-oge__ikon" }, [ik("yerimi")]), el("span", { class: "uy-oge__metin" }, [bag(k.baslik, k.url), el("span", { text: k.tur + (k.tarih ? " · " + k.tarih : "") })])]); }));
    }
    function bildirimS() {
      var hh = HK.oku(), b = bildirimler(hh); if (!b.length) { return bosDurum("zil", "Bildirim yok", "Takip ettiğin firma, ülke ya da ürünlerle ilgili yenilikler burada görünür.", "Takip edebileceklerine bak", "firmalar.html"); }
      var hepsi = el("button", { type: "button", class: "hap hap--kucuk", text: "Tümünü okundu say" }); hepsi.addEventListener("click", function () { HK.guncelle(function (x) { x.bildirimOkundu = b.map(function (y) { return y.id; }); }); gecis(function () { sk.panel.replaceChildren(bildirimS()); }); });
      return el("div", {}, [el("div", { class: "uy-ust" }, [hepsi]), el("ul", { class: "uy-liste" }, b.map(function (x) { var ok = hh.bildirimOkundu.indexOf(x.id) !== -1; return el("li", { class: "uy-oge" + (ok ? "" : " uy-oge--yeni") }, [el("span", { class: "uy-oge__ikon" }, [ik(x.ikon)]), el("span", { class: "uy-oge__metin" }, [bag(x.metin, x.url), el("span", { text: x.zaman })]), ok ? null : el("span", { class: "uy-yeni", text: "Yeni" })]); }))]);
    }
    function bultenS() {
      var hh = HK.oku(), b = hh.bulten || { abone: false, konular: [] }, konular = (b.konular || []).slice();
      var durum = el("p", { class: "form__durum", role: "status", "aria-live": "polite" });
      var abone = el("input", { type: "checkbox", id: "uy-abone" }); abone.checked = !!b.abone;
      var kartlar = S.bultenKonu.map(function (k) { var d = el("button", { type: "button", class: "eb-konu", "aria-pressed": konular.indexOf(k[0]) !== -1 ? "true" : "false" }, [el("span", { class: "eb-konu__ikon" }, [ik(k[0])]), el("strong", { text: k[1] }), el("span", { text: k[2] }), el("span", { class: "eb-konu__tik" }, [ik("tik")])]); d.addEventListener("click", function () { var i = konular.indexOf(k[0]); if (i === -1) { konular.push(k[0]); } else { konular.splice(i, 1); } d.setAttribute("aria-pressed", i === -1 ? "true" : "false"); }); return d; });
      var kaydet = el("button", { type: "button", class: "hap hap--dolu", text: "Tercihleri kaydet" });
      kaydet.addEventListener("click", function () { if (abone.checked && !konular.length) { durum.className = "form__durum form__durum--hata"; durum.textContent = "Abone kalmak için en az bir konu seç."; return; } HK.guncelle(function (x) { x.bulten = Object.assign({}, x.bulten, { abone: abone.checked, konular: konular.slice() }); }); durum.className = "form__durum form__durum--tamam"; durum.textContent = abone.checked ? "Tercihlerin kaydedildi; bülten " + hh.eposta + " adresine gelecek." : "Bülten aboneliğin kapatıldı."; });
      return el("div", { class: "uy-bulten" }, [el("label", { class: "uy-anahtar", for: "uy-abone" }, [abone, el("span", { class: "uy-anahtar__ray", "aria-hidden": "true" }), el("span", {}, [el("strong", { text: "E-bülten aboneliği" }), el("span", { text: hh.eposta })])]), el("h3", { class: "uy-alt-bas", text: "Konular" }), el("div", { class: "eb3-izgara" }, kartlar), el("div", { class: "form__alt" }, [kaydet, durum]), el("p", { class: "uy-ornek" }, [el("span", { text: "Gönderim zamanı ve biçim için " }), bag("bülten sihirbazını", "medya.html?bolum=bulten"), el("span", { text: " kullanabilirsin." })])]);
    }
    function basvuruS() {
      var l = HK.oku().basvuru; if (!l.length) { return el("div", {}, [bosDurum("dosya", "Başvurun yok", "Firma ya da etkinlik önerdiğinde takip numarasıyla burada izlersin.", "Firma Öner / Ekle", "firmalar.html?bolum=firma-oner"), el("p", { class: "uy-ornek" }, [el("span", { text: "Etkinlik önermek için " }), bag("Etkinlik öner", "etkinlikler.html?bolum=etkinlik-oner"), el("span", { text: "." })])]); }
      var ADIMLAR = ["Alındı", "İnceleniyor", "Yayımlandı"];
      return el("ul", { class: "uy-liste" }, l.map(function (b) { var i = Math.max(0, ADIMLAR.indexOf(b.durum)); return el("li", { class: "uy-oge uy-oge--basvuru" }, [el("span", { class: "uy-oge__ikon" }, [ik("dosya")]), el("span", { class: "uy-oge__metin" }, [el("strong", { text: b.tur + (b.ad ? ": " + b.ad : "") }), el("span", { class: "rakam", text: b.no + " · " + b.tarih })]), el("ol", { class: "uy-durum", "aria-label": "Başvuru durumu" }, ADIMLAR.map(function (a, n) { return el("li", { class: n <= i ? "uy-durum--tamam" : "", "aria-current": n === i ? "step" : null, text: a }); }))]); }));
    }
    function profilS() {
      var hh = HK.oku(), ad = el("input", { id: "uy-p-ad", type: "text", maxlength: "80", autocomplete: "name", value: hh.ad }), ep = el("input", { id: "uy-p-eposta", type: "email", maxlength: "120", autocomplete: "email", value: hh.eposta });
      var durum = el("p", { class: "form__durum", role: "status", "aria-live": "polite" });
      var f = el("form", { class: "form uy-form uy-form--profil", novalidate: "" }, [el("div", { class: "form__izgara" }, [uyAlan("Adın soyadın", ad), uyAlan("E-posta", ep)]), el("div", { class: "form__alt" }, [el("button", { class: "hap hap--dolu", type: "submit", text: "Kaydet" }), durum])]);
      f.addEventListener("submit", function (ev) { ev.preventDefault(); var a = ad.value.trim(), e = ep.value.trim(); var hata = a.length < 2 ? [ad, "Adını yaz."] : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) ? [ep, "Geçerli bir e-posta adresi yaz."] : null; durum.className = "form__durum " + (hata ? "form__durum--hata" : "form__durum--tamam"); if (hata) { durum.textContent = hata[1]; hata[0].focus(); return; } HK.guncelle(function (x) { x.ad = a; x.eposta = e; }); durum.textContent = "Bilgilerin kaydedildi."; });
      var cikis = el("button", { type: "button", class: "hap uy-cikis" }, [ik("cikis"), el("span", { text: "Çıkış yap" })]); cikis.addEventListener("click", function () { HK.cikis(); window.location.href = "index.html"; });
      var silOnay = el("div", { class: "uy-sil", hidden: "" }, [el("p", { text: "Hesabın, takip listen, başvuru kayıtların ve kaydettiğin içerikler silinecek. Bu işlem geri alınamaz." }), el("div", { class: "uy-sil__d" })]);
      var silEvet = el("button", { type: "button", class: "hap hap--dolu uy-sil__evet", text: "Evet, hesabımı sil" }), silVazgec = el("button", { type: "button", class: "hap", text: "Vazgeç" });
      silOnay.lastChild.append(silEvet, silVazgec);
      var sil = el("button", { type: "button", class: "uy-bag uy-bag--tehlike", text: "Hesabımı sil" }); sil.addEventListener("click", function () { silOnay.hidden = false; silVazgec.focus(); });
      silVazgec.addEventListener("click", function () { silOnay.hidden = true; sil.focus(); }); silEvet.addEventListener("click", function () { HK.sil(); window.location.href = "index.html"; });
      /* Şifre değiştir */
      var sm = sifreAlani("uy-p-mevcut", "current-password"), sy = sifreAlani("uy-p-yeni", "new-password"), st = sifreAlani("uy-p-tekrar", "new-password"), sd = el("p", { class: "form__durum", role: "status", "aria-live": "polite" });
      var sf = el("form", { class: "form uy-form uy-form--profil", novalidate: "" }, [el("h3", { class: "uy-alt-bas", text: "Şifre değiştir" }), el("div", { class: "form__izgara" }, [uyAlan("Mevcut şifre", sm), uyAlan("Yeni şifre", sy), uyAlan("Yeni şifre (tekrar)", st)]), el("div", { class: "form__alt" }, [el("button", { class: "hap hap--dolu", type: "submit", text: "Şifreyi değiştir" }), sd])]);
      sf.addEventListener("submit", function (ev) { ev.preventDefault(); [sm, sy, st].forEach(function (x) { x.giris.setAttribute("aria-invalid", "false"); }); var hh2 = sm.giris.value.length < 8 ? [sm, "Mevcut şifreni yaz."] : sy.giris.value.length < 8 ? [sy, "Yeni şifre en az 8 karakter olmalı."] : sy.giris.value === sm.giris.value ? [sy, "Yeni şifre eskisiyle aynı olamaz."] : sy.giris.value !== st.giris.value ? [st, "Yeni şifreler aynı değil."] : null; sd.className = "form__durum " + (hh2 ? "form__durum--hata" : "form__durum--tamam"); if (hh2) { sd.textContent = hh2[1]; hh2[0].giris.setAttribute("aria-invalid", "true"); hh2[0].giris.focus(); return; } sd.textContent = "Şifren değiştirildi."; sf.reset(); });
      /* Bildirim ayarları */
      var ay = Object.assign({ takip: true, ozet: true, basvuru: true, siklik: "Anında" }, hh.bildirimAyar || {}), bd = el("p", { class: "form__durum", role: "status", "aria-live": "polite" });
      var anahtarlar = [["takip", "Takip ettiklerimdeki yenilikler", "Firma, ülke, ürün ve etkinlik güncellemeleri"], ["ozet", "Haftalık özet", "Takip ettiklerinden haftanın derlemesi"], ["basvuru", "Başvuru durumu", "Önerilerin incelendiğinde ve yayımlandığında"]].map(function (r) { var c = el("input", { type: "checkbox", id: "uy-b-" + r[0] }); c.checked = !!ay[r[0]]; return { k: r[0], c: c, el: el("label", { class: "uy-anahtar", for: c.id }, [c, el("span", { class: "uy-anahtar__ray", "aria-hidden": "true" }), el("span", {}, [el("strong", { text: r[1] }), el("span", { text: r[2] })])]) }; });
      var siklik = el("div", { class: "eb3-dil-ray", role: "radiogroup", "aria-label": "Bildirim sıklığı" }, ["Anında", "Günlük", "Haftalık"].map(function (x) { var b = el("button", { type: "button", class: "eb3-dil uy-siklik", role: "radio", "aria-checked": x === ay.siklik ? "true" : "false" }, [el("span", { class: "eb3-dil__ad", text: x })]); b.addEventListener("click", function () { ay.siklik = x; siklik.querySelectorAll("button").forEach(function (z) { z.setAttribute("aria-checked", z === b ? "true" : "false"); }); }); return b; }));
      var bk = el("button", { type: "button", class: "hap hap--dolu", text: "Bildirim ayarlarını kaydet" }); bk.addEventListener("click", function () { anahtarlar.forEach(function (a) { ay[a.k] = a.c.checked; }); HK.guncelle(function (x) { x.bildirimAyar = Object.assign({}, ay); }); bd.className = "form__durum form__durum--tamam"; bd.textContent = "Bildirim ayarların kaydedildi."; });
      var bAyar = el("section", { class: "uy-bildirim" }, [el("h3", { class: "uy-alt-bas", text: "Bildirim ayarları" }), el("div", { class: "uy-bildirim__liste" }, anahtarlar.map(function (a) { return a.el; })), el("p", { class: "uy-ornek", text: "Sıklık" }), siklik, el("div", { class: "form__alt" }, [bk, bd])]);
      return el("div", { class: "uy-profil" }, [f, sf, bAyar, el("div", { class: "uy-profil__alt" }, [el("p", { class: "uy-ornek", text: "Üyelik tarihi: " + new Date(hh.uye).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) }), cikis]), el("div", { class: "uy-tehlike" }, [sil, silOnay])]);
    }
    var okunmamis = bildirimler(h).filter(function (x) { return h.bildirimOkundu.indexOf(x.id) === -1; }).length;
    var ozet = el("ul", { class: "uy-ozet" }, [["zil", h.takip.length, "takip"], ["yerimi", depoOku(KAYIT, []).length, "kayıt"], ["ileti", okunmamis, "yeni bildirim"], ["dosya", h.basvuru.length, "başvuru"]].map(function (r) { return el("li", {}, [el("span", { class: "uy-ozet__ikon" }, [ik(r[0])]), el("span", { class: "rakam", text: String(r[1]) }), el("span", { text: r[2] })]); }));
    var sk = { panel: null };
    var s = sekmeler([["Takip ettiklerim", "zil", takipS], ["Kaydedilenler", "yerimi", kayitS], ["Bildirimler", "ileti", bildirimS], ["Bülten", "zarf", bultenS], ["Başvurularım", "dosya", basvuruS], ["Profil", "kisi", profilS]], "bolum", "uy-sk");
    var uyari = h.dogrulandi === false ? el("div", { class: "uy-uyari", role: "status" }, [ik("zarf"), el("span", {}, [el("strong", { text: "E-postanı henüz doğrulamadın. " }), el("span", { text: h.eposta + " adresine gönderdiğimiz kodu gir; bildirimler doğrulamadan sonra gelir." })]), bag("Şimdi doğrula", "giris.html?sekme=dogrula&donus=hesap.html", "hap hap--dolu hap--kucuk")]) : null;
    ekle(kap, uyari, ozet, s); sk.panel = s.querySelector(".sk__panel");
  };
  var KONTROL = { haber: function () { return HABERLER; }, roportaj: I.rListe, dosya: I.dListe, bulten: I.bListe, firma: function () { return D.firmalar; } };
  if (KONTROL[M.SAYFA] && P.get("id") !== null && !KONTROL[M.SAYFA]().some(function (x) { return String(x.id) === P.get("id"); })) { bulunamadi(); return; }
  if ((M.SAYFA === "veri" || M.SAYFA === "harita") && /^(veri|harita)$/.test(P.get("gorunum") || "")) { M.SAYFA = P.get("gorunum"); document.body.setAttribute("data-sayfa", M.SAYFA); }
  var cizici = SAYFALAR[M.SAYFA];
  if (!cizici) { SAYFALAR.yok(); } else { cizici(); }
  /* Bölüm başlıklarına dolgulu ikon: ikonsuz kalan her h2 konusuna göre ikon alır (sonradan çizilen sekmeler dahil) */
  var BASLIK_IKON = [[/üye|hesab|takip ett/, "kisi"], [/bildirim/, "zil"], [/röportaj|söyleşi|konuk/, "mikrofon"], [/okur|yorum/, "yorum"], [/ilgili|diğer|haber|gündem|son /, "gundem"], [/bağlantı|ek(ler)?$/, "zincir"], [/kurum|firma|üretici|küme|katalog/, "firmalar"], [/sonraki|adım/, "sag"], [/etkinlik|takvim|ajanda|program/, "takvim"], [/envanter|platform|ürün/, "envanter"], [/harita|ülke|dünya/, "dunya"], [/veri|rakam|ihracat|grafik/, "grafik"], [/video|vitrin/, "oynat"], [/podcast|dinle/, "kulaklik"], [/foto|galeri|infografik/, "foto"], [/dergi|dosya|bülten|sayı/, "dosya"], [/akademi|meslek|eğitim|program/, "akademi"], [/hafıza|zaman|tarih/, "hafiza"], [/ödül|kategori|ölçüt/, "odul"], [/konum|adres|mekân/, "konum"], [/ara|sonuç/, "ara"], [/özet|beş|gelişme/, "saat"], [/öner|ekle|form|başvur/, "ileti"], [/hakkında|bilgi|genel/, "bilgi"], [/rapor/, "grafik"]];
  function baslikIkonu(h) {
    var makaleBolumu = /okurlar|yayımlayan|bağlantılar ve|sonraki adım/i.test(h.textContent || "") && !h.closest("a, li, [class*='kart']");
    if (h.querySelector("svg") || h.classList.contains("gorunmez") || (!makaleBolumu && h.closest("article, a, li, figure, dialog, .lh, .kahraman, [class*='kart'], [class*='karo'], .hn-metin, .ds-metin, .hn-govde, .dsy__govde, .gm-one, .es2, .fz, .hg-sahne, .hangar-sahne, .eb3-panel__bas"))) { return; }
    /* Başlığın yanında (küçük kapsayıcıda) zaten ikon varsa ikinci ikon eklenmez */
    for (var u = h.parentElement, d = 0; u && u !== kok && d < 3; u = u.parentElement, d += 1) {
      if (u.children.length > 3) { break; }
      if ([].some.call(u.children, function (x) { return !x.contains(h) && !(x.textContent || "").trim() && (x.matches(".ikon, svg, [class*='ikon']") || !!x.querySelector(":scope > .ikon, :scope > svg")); })) { return; }
    }
    var t = (h.textContent || "").toLocaleLowerCase("tr"), ad = "nokta";
    for (var i = 0; i < BASLIK_IKON.length; i += 1) { if (BASLIK_IKON[i][0].test(t)) { ad = BASLIK_IKON[i][1]; break; } }
    var s = ik(ad); s.classList.add("baslik-ikon"); h.insertBefore(s, h.firstChild);
  }
  /* Görünür adı olmayan düğme ve bağlantılar (yazısı ekranda gizlenen ikon düğmeleri) gizli yazısını erişilebilir ad olarak alır */
  function adVer() { document.querySelectorAll("button:not([aria-label]), a[href]:not([aria-label])").forEach(function (b) { var t = (b.textContent || "").replace(/\s+/g, " ").trim(); if (t && !(b.innerText || "").trim() && b.offsetWidth) { b.setAttribute("aria-label", t); } }); }
  function basliklaraIkon() { var k = kok; if (k) { k.querySelectorAll("h2").forEach(baslikIkonu); } adVer(); }
  basliklaraIkon();
  if (window.MutationObserver && kok) { var bIz = 0; new MutationObserver(function () { if (!bIz) { bIz = window.requestAnimationFrame(function () { bIz = 0; basliklaraIkon(); }); } }).observe(kok, { childList: true, subtree: true }); }
  /* Veri ve Harita: iki görünüm arasında sayfa yeniden yüklenmeden geçiş; kaydırma korunur, adres ve geri tuşu çalışır */
  function vhCiz(hedef, yon) {
    if (!SAYFALAR[hedef]) { return; } var y = window.scrollY;
    var degis = function () { kok.replaceChildren(); M.SAYFA = hedef; document.body.setAttribute("data-sayfa", hedef); SAYFALAR[hedef](); window.scrollTo(0, Math.min(y, document.documentElement.scrollHeight - window.innerHeight)); };
    document.documentElement.dataset.vhYon = yon; gecis(degis); window.setTimeout(function () { delete document.documentElement.dataset.vhYon; }, 800);
  }
  if (M.SAYFA === "veri" || M.SAYFA === "harita") {
    document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest(".vh__d"); if (!a || a.getAttribute("aria-current") === "page" || e.metaKey || e.ctrlKey) { return; } e.preventDefault(); var hedef = /harita/.test(a.getAttribute("href")) ? "harita" : "veri"; try { window.history.pushState({ vh: hedef }, "", a.getAttribute("href")); } catch (h) { try { window.history.pushState({ vh: hedef }, "", window.location.pathname.split("/").pop() + "?gorunum=" + hedef); } catch (h2) { /* adres değişmeden devam */ } } vhCiz(hedef, hedef === "veri" ? "sol" : "sag"); });
    window.addEventListener("popstate", function () { var g = new URLSearchParams(window.location.search).get("gorunum"), hedef = /^(veri|harita)$/.test(g || "") ? g : (/harita\.html/.test(window.location.pathname) ? "harita" : "veri"); if (hedef !== M.SAYFA) { vhCiz(hedef, hedef === "veri" ? "sol" : "sag"); } });
  }
  /* Sayfa çizildikten sonra çalışan ortak işler: ilk yüklemede ve sayfa içi geçişten sonra */
  /* Mobil alt çubuk: alt bilgi göründüğünde geri çekilir (alt bilgiyi örtmez) */
  function altCubukGozcu() {
    var alt = document.querySelector("footer, .alt"); if (!alt || !("IntersectionObserver" in window) || altCubukGozcu.kuruldu) { return; }
    altCubukGozcu.kuruldu = true;
    new IntersectionObserver(function (g) { var gor = g[0].isIntersecting; document.querySelectorAll(".ak-mobil-cubuk").forEach(function (c) { c.classList.toggle("ak-mobil-cubuk--gizli", gor); }); }).observe(alt);
  }
  function sonrasi() {
    altCubukGozcu();
    perdeKur();
    if (typeof odulRozetiEkle === "function") { odulRozetiEkle(); }
    /* Takip et düğmesi: firma, ülke, ürün, etiket ve yazar sayfalarında başlığın altında */
    (function () {
      var T = { firma: ["Firma", "firmalar"], ulke: ["Ülke", "dunya"], urun: ["Ürün", "envanter"], etiket: ["Etiket", "etiket"], yazar: ["Yazar", "kisi"] }[M.SAYFA];
      var h1 = document.querySelector(".lh h1"); if (!T || !h1 || !HK) { return; }
      var url = window.location.pathname.split("/").pop() + window.location.search, o = { url: url, ad: h1.textContent.trim(), tur: T[0], ikon: T[1] };
      var d = el("button", { type: "button", class: "takip-d" }); 
      function yaz() { var v = HK.takipte(url); d.setAttribute("aria-pressed", v ? "true" : "false"); d.replaceChildren(ik(v ? "tik" : "zil"), el("span", { text: v ? "Takip ediliyor" : "Takip et" })); }
      d.addEventListener("click", function () { if (!HK.girisli()) { window.location.href = "giris.html?neden=takip&donus=" + encodeURIComponent(url); return; } HK.takipDegis(o); yaz(); });
      yaz(); h1.insertAdjacentElement("afterend", d);
    })();
    (function () { var hs = document.querySelector(".hn__govde > .hn-araclar"); if (hs) { aracSutunu(hs, document.querySelector(".hn__ana") || hs.parentNode); } })();
    (function () { var tur = ({ etkinlik: "Etkinlik", firma: "Firma", video: "Video", infografik: "İnfografik", galeri: "Galeri", detay: "İçerik" })[M.SAYFA]; if (tur && (P.has("id") || M.SAYFA === "video")) { detaySutunu(tur); } })();
  }
  sonrasi();
  /* Sayfa içi geçiş: aynı türdeki detaya (etkinlik, ürün, firma, ülke, içerik) giden bağlantılar sayfayı yeniden
     yüklemez; içerik yumuşak geçişle değişir, adres güncellenir, geri tuşu çalışır. */
  var IC_GECIS = ["etkinlik", "urun", "firma", "ulke", "detay", "oduller", "hafiza", "akademi"];
  /* Çapa: tıklanan bağlantı [data-capa] taşıyan bir şeritteyse (alt menü, aşama seçici), yeni sayfada aynı şerit ekranda aynı yerde kalır */
  function capaKonum(ad) { var c = document.querySelector('[data-capa="' + ad + '"]'); if (!c) { return null; } var e = c.style.position; c.style.position = "static"; var y = c.getBoundingClientRect().top + window.scrollY; c.style.position = e; return y; }
  function icGecis(href, geriMi, capa) {
    var u; try { u = new URL(href, window.location.href); } catch (e) { return false; }
    var hedef = (u.pathname.split("/").pop() || "").replace(/\.html$/, "");
    if (hedef !== M.SAYFA || IC_GECIS.indexOf(hedef) === -1 || !SAYFALAR[hedef] || u.pathname !== window.location.pathname && !geriMi) { return false; }
    if (!geriMi) { try { window.history.pushState({ ic: 1 }, "", hedef + ".html" + u.search + u.hash); } catch (e) { return false; } }
    var degis = function () {
      Array.from(P.keys()).forEach(function (k) { P.delete(k); }); u.searchParams.forEach(function (v, k) { P.set(k, v); });
      document.querySelectorAll("body > .ikd-sutun, body > .arac-sutun").forEach(function (x) { x.remove(); });
      var ilk = capa ? capa.ust : null; document.querySelectorAll("body > .ak-mobil-cubuk").forEach(function (x) { x.remove(); });
      kok.replaceChildren(); kok.style.minHeight = ""; SAYFALAR[hedef](); sonrasi(); M.baglantilar();
      var y = capa && ilk !== null ? capaKonum(capa.ad) : null;
      if (y !== null) { var gerek = y - ilk + window.innerHeight - (kok.getBoundingClientRect().top + window.scrollY); if (kok.offsetHeight < gerek) { kok.style.minHeight = Math.ceil(gerek) + "px"; } window.scrollTo({ top: Math.max(0, y - ilk), behavior: "instant" }); } else { window.scrollTo(0, 0); }
      var h1 = document.querySelector("h1"); if (h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
    };
    if (capa) { degis(); } else { gecis(degis); } return true;
  }
  if (IC_GECIS.indexOf(M.SAYFA) !== -1) {
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
      var a = e.target.closest && e.target.closest("a[href]"); if (!a || a.target === "_blank" || !kok.contains(a) && !a.closest(".ikd-sutun")) { return; }
      var h = a.getAttribute("href"); if (!/^[a-z0-9-]+\.html(\?|#|$)/i.test(h) || h.split(/[?#]/)[0] !== M.SAYFA + ".html") { return; }
      var cp = a.closest("[data-capa]"), capa = cp ? { ad: cp.getAttribute("data-capa"), ust: cp.getBoundingClientRect().top } : null;
      if (icGecis(h, false, capa)) { e.preventDefault(); }
    });
    window.addEventListener("popstate", function () { icGecis(window.location.href, true); });
  }
  M.baglantilar();
  haberSesBagla(); haberKayitBagla();
  /* Bulunamayan kimlik: detay sayfaları 404'e yönlenir (kimlikle yardımcısında) */
})();
