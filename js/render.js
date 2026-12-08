/* Arayüz katmanı. Veriyi MM_DATA'dan okur; tüm metinler textContent ile yazılır (HTML enjeksiyonu yok). */
(function () {
  "use strict";
  var D = window.MM_DATA;
  if (!D) { return; }
  var SAYFA = document.body.getAttribute("data-sayfa") || "ana";
  var azHareket = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* Adres tablosu: bölüm anahtarı hangi sayfaya gider. Tüm bağlantılar buradan üretilir. */
  var YOL = { ana: "index.html", gundem: "gundem.html", envanter: "envanter.html", hangar: "hangar.html", firmalar: "firmalar.html", etkinlikler: "etkinlikler.html", medya: "medya.html", akademi: "akademi.html", hafiza: "hafiza.html", veri: "veri.html", harita: "harita.html", fuar: "fuar.html", oduller: "oduller.html", "kisa-video": "medya.html?bolum=video", podcast: "medya.html?bolum=podcast", infografik: "medya.html?bolum=infografik", "foto-galeri": "medya.html?bolum=foto-galeri", dergi: "medya.html?bolum=dergi", "e-bulten": "medya.html?bolum=bulten", dosyalar: "gundem.html?bolum=analiz-ve-dosyalar", borsa: "veri.html?bolum=savunma-borsasi", ozet: "gundem.html?bolum=gunun-ozeti", bulten: "index.html#bulten" };
  function adres(hedef, bolum) { var y = YOL[hedef]; if (!y) { return "#" + hedef; } return bolum ? y.split("?")[0] + "?bolum=" + bolum : y; }

  /* Tek tip dolu ikon seti (24 birimlik ızgara, tek renk dolgu) */
  var IKON = {
    ev: "M12 3 2 11.5h3V21h5.5v-6h3v6H19v-9.5h3z",
    yerimi: "M6 3h12v18l-6-4.5L6 21z",
    paylas: "M18 8.5a3 3 0 1 0-2.9-3.8L8.7 8a3 3 0 1 0 0 4.2l6.4 3.3a3 3 0 1 0 .9-1.8l-6.4-3.3a3 3 0 0 0 0-.6L16 6.5a3 3 0 0 0 2 2z",
    etiket: "M3 3h8.5L21 12.5 12.5 21 3 11.5z",
    yorum: "M3 4h18v12H10l-5 4.5V16H3z",
    kilit: "M7 10V7a5 5 0 0 1 10 0v3h-2.5V7a2.5 2.5 0 0 0-5 0v3zM5 10h14v11H5z",
    begen: "M2 10h4v11H2zM8 10l4-8a3 3 0 0 1 3 3v3h5.5a2 2 0 0 1 2 2.4l-1.6 8A2 2 0 0 1 19 21H8z",
    bayrak: "M5 3h2v1h12l-3 4.5 3 4.5H7v8H5z",
    zincir: "M9.5 14.5a4.2 4.2 0 0 0 6 0l4-4a4.2 4.2 0 0 0-6-6l-1.2 1.2 1.9 1.9 1.2-1.2a1.5 1.5 0 0 1 2.2 2.2l-4 4a1.5 1.5 0 0 1-2.2 0zM14.5 9.5a4.2 4.2 0 0 0-6 0l-4 4a4.2 4.2 0 0 0 6 6l1.2-1.2-1.9-1.9-1.2 1.2a1.5 1.5 0 0 1-2.2-2.2l4-4a1.5 1.5 0 0 1 2.2 0z",
    nokta: "M3.5 10h4v4h-4zM10 10h4v4h-4zM16.5 10h4v4h-4z",
    zil: "M12 2a6 6 0 0 0-6 6v4l-2 3v1h16v-1l-2-3V8a6 6 0 0 0-6-6zm-2 16a2 2 0 0 0 4 0z",
    cikis: "M4 3h9v2H6v14h7v2H4zm12.6 4.6L21 12l-4.4 4.4-1.4-1.4 2-2H10v-2h7.2l-2-2z",
    kisi: "M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm0 2c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5z",
    sirala: "M4 5h9v2.5H4zM4 10.75h7v2.5H4zM4 16.5h5V19H4zM17 4h2.5v11.5H22L18.25 20 14.5 15.5H17z",
    ara: "M10.5 3a7.5 7.5 0 1 0 4.5 13.5l4.9 4.9 2.1-2.1-4.9-4.9A7.5 7.5 0 0 0 10.5 3zM10.5 5.6v1.8a3.1 3.1 0 0 0-3.1 3.1H5.6a4.9 4.9 0 0 1 4.9-4.9z",
    menu: "M3 5h18v3H3zM3 10.5h18v3H3zM3 16h18v3H3z",
    kapat: "M6.4 4.3 12 9.9l5.6-5.6 2.1 2.1-5.6 5.6 5.6 5.6-2.1 2.1-5.6-5.6-5.6 5.6-2.1-2.1 5.6-5.6-5.6-5.6z",
    sol: "M15.5 4 7 12l8.5 8 2-2.1L11.3 12l6.2-5.9z",
    sag: "M8.5 4 17 12l-8.5 8-2-2.1L12.7 12 6.5 6.1z",
    asagi: "M4 8.5 12 17l8-8.5-2.1-2L12 12.7 6.1 6.5z",
    oynat: "M7 4v16l13-8z",
    duraklat: "M6 4h4v16H6zM14 4h4v16h-4z",
    ses: "M3 9h4l5-5v16l-5-5H3zM15.5 8.5a5 5 0 0 1 0 7l-1.4-1.4a3 3 0 0 0 0-4.2zM18.4 5.6a9 9 0 0 1 0 12.8L17 17a7 7 0 0 0 0-9.9z",
    sessiz: "M3 9h4l5-5v16l-5-5H3zM15.3 9.3l1.4-1.4L19 10.2l2.3-2.3 1.4 1.4-2.3 2.3 2.3 2.3-1.4 1.4-2.3-2.3-2.3 2.3-1.4-1.4 2.3-2.3z",
    arti: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1 5h2v4h4v2h-4v4h-2v-4H7v-2h4z",
    geri15: "M12 3a9 9 0 1 1-8.5 12h2.2A7 7 0 1 0 12 5v3L7 4l5-4zM8.5 10H11v7H9.5v-5.5h-1zM12.5 10H16v1.4h-2.2l-.1 1.2a2.5 2.5 0 1 1-1.3 4.1l1-.9a1.1 1.1 0 1 0 .8-1.9 1.2 1.2 0 0 0-.9.4l-1.2-.4z",
    ileri15: "M12 3a9 9 0 1 0 8.5 12h-2.2A7 7 0 1 1 12 5v3l5-4-5-4zM8.5 10H11v7H9.5v-5.5h-1zM12.5 10H16v1.4h-2.2l-.1 1.2a2.5 2.5 0 1 1-1.3 4.1l1-.9a1.1 1.1 0 1 0 .8-1.9 1.2 1.2 0 0 0-.9.4l-1.2-.4z",
    mini: "M2 4h20v16H2zm2 2v12h16V6zm7 5h8v6h-8z",
    kuyruk: "M3 5h13v2H3zM3 10h13v2H3zM3 15h8v2H3zM14 14l7 4-7 4z",
    zamanlayici: "M9 1h6v2H9zM12 4a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm-1 4v6l4.5 2.6 1-1.7-3.5-2V8z",
    mikrofon: "M12 2a4 4 0 0 0-4 4v5a4 4 0 0 0 8 0V6a4 4 0 0 0-4-4zM5 10h2v1a5 5 0 0 0 10 0v-1h2v1a7 7 0 0 1-6 6.9V21h-2v-3.1A7 7 0 0 1 5 11z",
    grafik: "M3 20h18v2H3zM4 11h4v8H4zM10 4h4v15h-4zM16 8h4v11h-4z",
    foto: "M8.5 4h7l1.5 2.5H21V20H3V6.5h4zM12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
    dosya: "M5 2h9l5 5v15H5zM13 3.5V8h4.5zM8 12h8v2H8zM8 16h8v2H8z",
    takvim: "M7 2h2v2h6V2h2v2h4v5H3V4h4zM3 11h18v11H3zM6.5 14v2.5H9V14zM11 14v2.5h2.5V14z",
    goz: "M12 5c5.5 0 9.5 4.6 10.8 7-1.3 2.4-5.3 7-10.8 7S2.5 14.4 1.2 12C2.5 9.6 6.5 5 12 5zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2.2a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z",
    asker: "M12 2 21 5.5v6.2c0 5-3.7 8.8-9 10.3-5.3-1.5-9-5.3-9-10.3V5.5zM12 7l-1.3 2.7-3 .4 2.2 2.1-.5 3 2.6-1.4 2.6 1.4-.5-3 2.2-2.1-3-.4z",
    saat: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5h-2v6l5 3 1-1.7-4-2.4z",
    gundem: "M3 4h14v4h4v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM6 7v4h8V7zM6 13h8v1.5H6zM6 16h8v1.5H6zM17 10v8h2v-8z",
    envanter: "M12 2 22 7.5 12 13 2 7.5zM4.3 11 12 15.2 19.7 11 22 12.3 12 17.8 2 12.3zM4.3 15.5 12 19.7l7.7-4.2 2.3 1.3L12 22.3 2 16.8z",
    hangar: "M2 21V11C2 6 6.5 3 12 3s10 3 10 8v10h-4v-8H6v8zM8 15h8v2H8zM8 19h8v2H8z",
    firmalar: "M3 21V4h11v5h7v12zM6 7v2h2V7zM10 7v2h2V7zM6 11v2h2v-2zM10 11v2h2v-2zM6 15v2h2v-2zM10 15v2h2v-2zM16 12v2h2v-2zM16 16v2h2v-2z",
    veri: "M3 6l5.5-2v14L3 20zM10 4l4 2v14l-4-2zM15.5 6L21 4v14l-5.5 2z",
    akademi: "M12 3 1 9l11 6 9-4.9V17h2V9zM5 13.2V17c0 1.7 3.1 3 7 3s7-1.3 7-3v-3.8l-7 3.8z",
    medya: "M3 4h18v16H3zM10 8.5v7l6-3.5z",
    hafiza: "M12 2 2 7v2h20V7zM4 10.5h3v7.5H4zM10.5 10.5h3v7.5h-3zM17 10.5h3v7.5h-3zM2 19h20v3H2z",
    odul: "M12 2a6 6 0 0 1 4.2 10.3L18 22l-6-3-6 3 1.8-9.7A6 6 0 0 1 12 2zM12 5.1l-.9 1.8-2 .3 1.5 1.4-.4 2 1.8-1 1.8 1-.4-2 1.5-1.4-2-.3z",
    ucak: "M12 2c.8 0 1.5 1.2 1.5 3v4.5L21 14v2l-7.5-2.2V18l2.5 1.8V21l-4-1-4 1v-1.2L10.5 18v-4.2L3 16v-2l7.5-4.5V5c0-1.8.7-3 1.5-3z",
    gunes: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4zM4.2 5.6l1.4-1.4 2.8 2.8-1.4 1.4zM15.6 17l1.4-1.4 2.8 2.8-1.4 1.4zM4.2 18.4l2.8-2.8 1.4 1.4-2.8 2.8zM15.6 7l2.8-2.8 1.4 1.4L17 8.4z",
    zarf: "M2 5h20v14H2zM4.5 7.5v1.2L12 13.5l7.5-4.8V7.5L12 12z",
    borsa: "M3 20h18v2H3zM5 9h3v9H5zM6 5h1v4H6zM10.5 6h3v8h-3zM11.5 3h1v3h-1zM11.5 14h1v4h-1zM16 10h3v8h-3zM17 7h1v3h-1z",
    yayin: "M12 9.5a2.5 2.5 0 0 1 1 4.8V21h-2v-6.7a2.5 2.5 0 0 1 1-4.8zM7.4 7.4l1.4 1.4a4.5 4.5 0 0 0 0 6.4l-1.4 1.4a6.5 6.5 0 0 1 0-9.2zm9.2 0a6.5 6.5 0 0 1 0 9.2l-1.4-1.4a4.5 4.5 0 0 0 0-6.4zM4.6 4.6 6 6a8.5 8.5 0 0 0 0 12l-1.4 1.4a10.5 10.5 0 0 1 0-14.8zm14.8 0a10.5 10.5 0 0 1 0 14.8L18 18a8.5 8.5 0 0 0 0-12z",
    eksi: "M5 10.5h14v3H5z",
    altyazi: "M3 5h18v14H3zM7 10v4h4v-1.5H8.5v-1H11V10zM13 10v4h4v-1.5h-2.5v-1H17V10z",
    git: "M4 4h16v16H4zM9.5 8v2h3.1l-4.3 4.3 1.4 1.4 4.3-4.3v3.1h2V8z",
    konum: "M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7zm0 4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
    kara: "M2 15h20l1 2.5-1 2.5H2l-1-2.5zM5 11h10l2 4H4zM14 8.5h8V10h-8zM8 8.5h5V11H8z",
    deniz: "M12 2a3 3 0 0 1 1 5.8V9h3v2h-3v8.9a6 6 0 0 0 4.9-4.4l-1.9.5 2.5-4 2.5 4-1.1-.3A8 8 0 0 1 12 22a8 8 0 0 1-7.9-6.3l-1.1.3 2.5-4 2.5 4-1.9-.5A6 6 0 0 0 11 19.9V11H8V9h3V7.8A3 3 0 0 1 12 2zm0 2a1 1 0 1 0 0 2 1 1 0 0 0 0-2z",
    uzay: "M12 2c3 2 5 6 5 10l2 3v4l-4-2H9l-4 2v-4l2-3c0-4 2-8 5-10zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM10 19h4l-2 3z",
    insansiz: "M5 2.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM19 2.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM5 16.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM19 16.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM6.5 7.9 7.9 6.5 12 10.6 16.1 6.5 17.5 7.9 13.4 12 17.5 16.1 16.1 17.5 12 13.4 7.9 17.5 6.5 16.1 10.6 12z",
    artis: "M12 5l8 12H4z",
    azalis: "M12 19l8-12H4z",
    dunya: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 3.6c2.2 0 4.2 3.7 4.2 8.4s-2 8.4-4.2 8.4-4.2-3.7-4.2-8.4 2-8.4 4.2-8.4zM12 5c-1.4 0-2.8 3-2.8 7s1.4 7 2.8 7 2.8-3 2.8-7-1.4-7-2.8-7zM2.6 11.3h18.8v1.4H2.6z",
    bilgi: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM10.8 6.5h2.4v2.4h-2.4zM10.8 10.5h2.4v7h-2.4z",
    onceki: "M6 5h2.6v14H6zM20 5v14l-10-7z",
    sonraki: "M15.4 5H18v14h-2.6zM4 5l10 7-10 7z",
    ileti: "M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
    canta: "M9 3h6a2 2 0 0 1 2 2v2h3a2 2 0 0 1 2 2v3H2V9a2 2 0 0 1 2-2h3V5a2 2 0 0 1 2-2zm0 4h6V5H9zM2 14h8v2h4v-2h8v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z",
    ag: "M12 4a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zM5 7a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM19 7a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM12 12.5c3.3 0 6 2 6 4.5v3H6v-3c0-2.5 2.7-4.5 6-4.5zM4.3 13.5C2.4 13.9 1 15.200 1 16.800V19h3.500v-2c0-1.300.5-2.500 1.300-3.400zM19.700 13.500c1.900.4 3.300 1.700 3.300 3.300V19h-3.500v-2c0-1.300-.5-2.500-1.300-3.400z",
    buyut: "M3 3h8v3H8.1l3.4 3.4-2.1 2.1L6 8.1V11H3zM21 21h-8v-3h2.9l-3.4-3.4 2.1-2.1L18 15.9V13h3zM13 3h8v8h-3V8.1l-3.4 3.4-2.1-2.1L15.900 6H13zM11 21H3v-8h3v2.900l3.400-3.400 2.100 2.100L8.100 18H11z",
    kulaklik: "M12 3a9 9 0 0 0-9 9v6a3 3 0 0 0 3 3h3v-8H5.500v-1a6.500 6.500 0 0 1 13 0v1H15v8h3a3 3 0 0 0 3-3v-6a9 9 0 0 0-9-9z",
    hedef: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM11 4.600h2V9h-2zM11 15h2v4.400h-2zM4.600 11H9v2H4.600zM15 11h4.400v2H15zM12 10.300a1.700 1.700 0 1 1 0 3.400 1.700 1.700 0 0 1 0-3.400z",
    disli: "M10.3 2h3.4l.5 2.600 1.900.8 2.200-1.500 2.400 2.400-1.500 2.200.8 1.900 2.600.5v3.400l-2.600.5-.8 1.900 1.500 2.200-2.400 2.400-2.200-1.500-1.900.8-.5 2.600h-3.400l-.5-2.600-1.900-.8-2.200 1.500-2.400-2.400 1.500-2.200-.8-1.900L2 13.700v-3.400l2.600-.5.8-1.900-1.500-2.200 2.400-2.400 2.200 1.500 1.900-.8zM12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z",
    suzgec: "M3 4h18v3l-7 7v6l-4-2v-4L3 7z",
    tik: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.2 14.2-4.2-4.2 1.4-1.4 2.8 2.8 5.6-5.6 1.4 1.4z",
    telefon: "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 3v12h10V5zm5 13.2a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z"
  };
  function ikon(ad) {
    var ns = "http://www.w3.org/2000/svg";
    var s = document.createElementNS(ns, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", "ikon__svg");
    var p = document.createElementNS(ns, "path");
    p.setAttribute("d", IKON[ad] || ""); p.setAttribute("fill", "currentColor"); p.setAttribute("fill-rule", "evenodd");
    s.appendChild(p);
    return s;
  }
  document.querySelectorAll("[data-ikon]").forEach(function (n) { n.appendChild(ikon(n.getAttribute("data-ikon"))); });

  function el(tag, opts, kids) {
    var n = document.createElement(tag);
    opts = opts || {};
    Object.keys(opts).forEach(function (k) {
      if (k === "text") { n.textContent = opts[k]; }
      else if (k === "class") { n.className = opts[k]; }
      else { n.setAttribute(k, opts[k]); }
    });
    (kids || []).forEach(function (c) { if (c) { n.appendChild(c); } });
    return n;
  }
  function byId(id) { return document.getElementById(id); }
  function fill(id, nodes) { var host = byId(id); if (host) { nodes.forEach(function (n) { host.appendChild(n); }); } return host; }
  function link(text, hedef, cls) { return el("a", { href: adres(hedef), text: text, class: cls || "" }); }
  function bag(text, url, cls) { return el("a", { href: url, text: text, class: cls || "" }); }
  function slug(s) { return norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function haberBag(h) { return bag(h.baslik, "haber.html?id=" + encodeURIComponent(h.id)); }
  function norm(s) { return String(s).toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/[çğöşüâîû]/g, function (c) { return { "ç": "c", "ğ": "g", "ö": "o", "ş": "s", "ü": "u", "â": "a", "î": "i", "û": "u" }[c]; }); }
  function sayi(n) { return n.toLocaleString("tr-TR"); }
  function iki(n) { return (n < 10 ? "0" : "") + n; }

  /* Fotoğraf alanı: kayıtta gorsel varsa <img> ve telif satırı, yoksa yer tutucu. */
  function foto(kayit, cls, alt, rozetsiz) {
    var kids = [];
    if (kayit && kayit.gorsel) {
      kids.push(el("img", { src: kayit.gorsel, alt: alt || "", loading: "lazy" }));
    } else {
      kids.push(el("span", { class: "foto__bos", text: "Fotoğraf alanı" }));
    }
    if (!rozetsiz && medyaRozetleri(kayit).length) { kids.push(el("span", { class: "foto__medya" }, medyaRozetleri(kayit))); }
    return el("div", { class: "foto" + (cls ? " " + cls : "") }, kids);
  }
  function meta(parcalar) {
    return el("p", { class: "meta" }, parcalar.filter(function (p) { return p && p[1]; }).map(function (p) {
      var s = el("span", { class: "meta__parca" }, [el("span", { class: "ikon" }, [ikon(p[0])]), el("span", { text: p[1] })]);
      return s;
    }));
  }
  /* Görüntülenme kısa yazımı: 8.296 -> "8,3 B" (bin) */
  function kisaSayi(n) { return n >= 1000 ? (Math.round(n / 100) / 10).toLocaleString("tr-TR") + " B" : String(n); }
  function okunma(h) { return [["takvim", h.tarih], ["saat", h.okuma], ["goz", h.goruntulenme ? kisaSayi(h.goruntulenme) : ""]]; }
  /* Haberde video ya da sesli dinleme varsa görsel üstünde ikonlu rozet */
  function medyaRozetleri(k) {
    var liste = [];
    if (k && k.video) { liste.push(el("span", { class: "rozet-cam" }, [el("span", { class: "ikon" }, [ikon("oynat")]), el("span", { class: "rakam", text: "Video " + k.video })])); }
    if (k && k.dinle) { liste.push(el("span", { class: "rozet-cam" }, [el("span", { class: "ikon" }, [ikon("mikrofon")]), el("span", { class: "rakam", text: "Dinle " + k.dinle })])); }
    return liste;
  }
  /* Kural: video ve dinleme rozetleri her kartta görselin sağ üst köşesinde durur */
  function medyaKose(k) { var r = medyaRozetleri(k); return r.length ? el("div", { class: "medya-kose" }, r) : null; }
  function tumHaberler() { return D.manset.concat(D.digerManset, [].concat.apply([], D.haberSekmeleri.map(function (s) { return s.haberler.map(function (h) { if (!h.kategori) { h.kategori = s.ad; } return h; }); }))); }
  function isaret(metin) { return metin ? el("span", { class: "isaret", text: metin }) : null; }
  function haberKart(h, hedef) {
    return el("article", { class: "kart" }, [
      foto(h, "", h.baslik),
      el("div", { class: "kart__govde" }, [
        el("p", { class: "etiket", text: h.kategori }),
        el("h3", {}, [haberBag(h)]),
        isaret(h.isaret),
        meta(okunma(h))
      ])
    ]);
  }

  /* Kayan gösterge: seçili sekmenin altındaki dolgu, seçim değişince yeni sekmeye kayar */
  var kayanlar = [];
  function kayanKur(host) {
    var iz = el("span", { class: "sekmeler__kayan", "aria-hidden": "true" }), son = null;
    host.classList.add("sekmeler--kayan");
    host.appendChild(iz);
    function tasi(b) {
      if (b) { son = b; }
      if (!son) { return; }
      iz.style.width = son.offsetWidth + "px";
      iz.style.transform = "translateX(" + son.offsetLeft + "px)";
      if (b && host.scrollWidth > host.clientWidth) { host.scrollLeft = Math.max(0, son.offsetLeft - (host.clientWidth - son.offsetWidth) / 2); }
    }
    kayanlar.push(function () { tasi(); });
    return tasi;
  }
  function kayanlariYenile() { kayanlar.forEach(function (k) { k(); }); }
  window.addEventListener("resize", kayanlariYenile);
  window.addEventListener("load", kayanlariYenile);
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(kayanlariYenile); }

  /* Sekme (tab) kurucu: ok tuşlarıyla gezilir, seçim panoyu yeniden çizer */
  function sekmeKur(hostId, panoId, adlar, ciz) {
    var host = byId(hostId), pano = byId(panoId), kayan = kayanKur(host);
    var dugmeler = adlar.map(function (ad, i) {
      var metin = typeof ad === "string" ? ad : ad.ad;
      var b = el("button", { type: "button", class: "sekme", role: "tab", id: hostId + "-" + i, "aria-selected": "false", "aria-controls": panoId, tabindex: "-1" }, [ad.ikon ? el("span", { class: "ikon" }, [ikon(ad.ikon)]) : null, el("span", { text: metin })]);
      b.addEventListener("click", function () { sec(i, false); });
      b.addEventListener("keydown", function (ev) {
        var yon = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
        if (yon) { ev.preventDefault(); sec((i + yon + adlar.length) % adlar.length, true); }
      });
      host.appendChild(b);
      return b;
    });
    function sec(i, odak) {
      dugmeler.forEach(function (b, k) { b.setAttribute("aria-selected", k === i ? "true" : "false"); b.setAttribute("tabindex", k === i ? "0" : "-1"); });
      pano.setAttribute("aria-labelledby", dugmeler[i].id);
      kayan(dugmeler[i]);
      pano.replaceChildren();
      ciz(i, pano);
      pano.classList.remove("pano-gecis"); void pano.offsetWidth; pano.classList.add("pano-gecis");
      if (odak) { dugmeler[i].focus(); }
    }
    sec(0, false);
    return sec;
  }
  function gunFarki(iso) { return Math.round((Date.parse(iso + "T00:00:00Z") - Date.parse(D.bugunIso + "T00:00:00Z")) / 86400000); }

  /* Üst alan */
  byId("bugun").textContent = D.bugun;
  fill("hava", [el("span", { class: "ikon" }, [ikon("gunes")]), el("span", { text: D.hava.sehir + " " + D.hava.derece }), el("span", { class: "gorunmez", text: ", " + D.hava.durum })]);
  byId("hava").setAttribute("title", D.hava.durum);
  fill("ust-serit", D.ustSerit.map(function (u) {
    return el("li", {}, [el("a", { href: "#" + u.hedef }, [el("span", { class: "ikon" }, [ikon(u.ikon)]), el("span", { text: u.ad })])]);
  }));
  /* Dil seçici: yalnızca etkin dil seçilebilir, diğerleri hazırlanıyor */
  var dilListe = byId("dil-liste"), dilDugme = byId("dil-ac");
  byId("dil-etkin").textContent = (D.diller.filter(function (d) { return d.etkin; })[0] || D.diller[0]).kod;
  fill("dil-liste", D.diller.map(function (d) {
    return el("li", { class: "dil-satir" + (d.etkin ? " dil-satir--etkin" : ""), "aria-current": d.etkin ? "true" : "false" }, [
      el("span", { class: "dil-satir__kod", text: d.kod }), el("span", { lang: d.kod.toLowerCase(), text: d.ad }), d.etkin ? null : el("span", { class: "dil-satir__not", text: "Hazırlanıyor" })
    ]);
  }));
  function dilKapat() { dilListe.hidden = true; dilDugme.setAttribute("aria-expanded", "false"); }
  /* Kural: üst alanda aynı anda tek açılır pencere durur. Biri açılırken diğeri kapanır. */
  dilDugme.addEventListener("click", function () { var ac = dilListe.hidden; if (ac) { megaKapat(); } dilListe.hidden = !ac; dilDugme.setAttribute("aria-expanded", ac ? "true" : "false"); });
  document.addEventListener("click", function (ev) { if (!ev.target.closest(".dil-secici")) { dilKapat(); } });
  window.addEventListener("scroll", function () { if (!dilListe.hidden) { dilKapat(); } }, { passive: true });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !dilListe.hidden) { dilKapat(); dilDugme.focus(); } });
  /* Sosyal düğme: önce genel ikon çizilir. Marka ikon kütüphanesi yüklenirse marka alanı olan düğmelerde platformun kendi ikonuna geçilir;
     yüklenmezse genel ikon kalır, düğme hiçbir durumda boş görünmez. */
  var sosyalMarkalar = [];
  function sosyalDugum(s) {
    var kutu = el("span", { class: "sosyal__ikon" }, [s.dosya ? el("img", { src: s.dosya, alt: "" }) : ikon(s.ikon)]);
    if (s.marka && !s.dosya) { sosyalMarkalar.push([kutu, s.marka]); }
    return el("li", {}, [s.url
      ? el("a", { class: "sosyal", href: s.url, target: "_blank", rel: "noopener noreferrer", "aria-label": s.ad, title: s.ad }, [kutu])
      : el("span", { class: "sosyal sosyal--bos", role: "img", title: s.ad, "aria-label": s.ad + ", hesap adresi henüz girilmedi" }, [kutu])]);
  }
  if (document.fonts && document.fonts.load) {
    document.fonts.load('400 1em "Font Awesome 6 Brands"', "\uf16d").then(function (yuklenen) {
      if (!yuklenen || !yuklenen.length) { return; }
      var KOD = { "instagram": "\uf16d", "youtube": "\uf167", "x-twitter": "\ue61b", "linkedin-in": "\uf0e1", "facebook-f": "\uf39e", "tiktok": "\ue07b", "whatsapp": "\uf232" };
      sosyalMarkalar.forEach(function (m) { if (KOD[m[1]]) { m[0].replaceChildren(el("span", { class: "sosyal__marka", "aria-hidden": "true", text: KOD[m[1]] })); } });
    }).catch(function () {});
  }
  fill("sosyal", D.sosyal.map(sosyalDugum));
  fill("alt-sosyal", D.sosyal.map(sosyalDugum));
  function altHedef(a, m) { return Array.isArray(a) ? { ad: a[0], url: adres(a[1]) } : { ad: a, url: adres(m.hedef, slug(a)) }; }

  /* Mega menü (masaüstü) */
  var mega = byId("mega");
  var acikDugme = null;
  function megaKapat() {
    mega.hidden = true;
    if (acikDugme) { acikDugme.setAttribute("aria-expanded", "false"); acikDugme = null; }
  }
  function megaAc(dugme, m) {
    if (acikDugme === dugme) { megaKapat(); return; }
    megaKapat();
    dilKapat();
    byId("mega-ad").textContent = m.ad + " ana sayfası";
    byId("mega-tumu").setAttribute("href", adres(m.hedef));
    var liste = byId("mega-liste");
    liste.replaceChildren();
    m.alt.forEach(function (a) { var h = altHedef(a, m); liste.appendChild(el("li", {}, [el("a", { href: h.url }, [el("span", { class: "acilir__nokta", "aria-hidden": "true" }), el("span", { text: h.ad })])])); });
    mega.hidden = false;
    /* Liste, tıklanan başlığın hemen altına hizalanır; sağdan taşarsa içeri çekilir */
    var kutu = byId("ust").getBoundingClientRect(), d = dugme.getBoundingClientRect();
    var sol = Math.min(d.left - kutu.left, kutu.width - mega.offsetWidth - 16);
    mega.style.left = Math.max(16, sol) + "px";
    dugme.setAttribute("aria-expanded", "true");
    acikDugme = dugme;
  }
  var fareIle = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var megaZaman = null;
  fill("ana-menu", D.moduller.map(function (m) {
    var b = el("button", { type: "button", class: "ust__menu-dugme-metin", "aria-expanded": "false", "aria-controls": "mega" }, [el("span", { text: m.ad }), el("span", { class: "ikon ust__menu-ok" }, [ikon("asagi")])]);
    /* Fareyle açılmış liste, başlığa tıklanınca kapanmaz; klavyede (Enter/Boşluk) aç-kapa çalışır */
    b.addEventListener("click", function (ev) { if (fareIle && acikDugme === b && ev.detail > 0) { return; } megaAc(b, m); });
    /* Fareyle üzerine gelince açılır; klavyede ve dokunmatikte tıklamayla çalışır */
    if (fareIle) { b.addEventListener("pointerenter", function () { window.clearTimeout(megaZaman); if (acikDugme !== b) { megaAc(b, m); } }); }
    return el("li", {}, [b]);
  }));
  if (fareIle) {
    byId("ust").addEventListener("pointerleave", function () { megaZaman = window.setTimeout(megaKapat, 250); });
    byId("ust").addEventListener("pointerenter", function () { window.clearTimeout(megaZaman); });
  }
  mega.addEventListener("click", function (ev) { if (ev.target.closest("a")) { megaKapat(); } });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && acikDugme) { var d = acikDugme; megaKapat(); d.focus(); } });
  document.addEventListener("click", function (ev) { if (acikDugme && !ev.target.closest("#ust")) { megaKapat(); } });

  /* Çekmece menü (mobil): tüm bölümler ve alt sayfalar */
  var tumBolumler = D.moduller.concat(D.ustSerit);
  var cekmeceMenu = fill("cekmece-menu", tumBolumler.map(function (k) {
    return el("details", { class: "cekmece__grup" }, [
      el("summary", { text: k.ad }),
      el("ul", {}, [el("li", {}, [link(k.ad + " ana sayfası", k.hedef, "cekmece__ana")])].concat(k.alt.map(function (a) { var h = altHedef(a, k); return el("li", {}, [bag(h.ad, h.url)]); })))
    ]);
  }));
  fill("cekmece-diller", D.diller.map(function (d) {
    return el("li", { class: "cekmece__dil" + (d.etkin ? " cekmece__dil--etkin" : ""), "aria-current": d.etkin ? "true" : "false", title: d.etkin ? d.ad : d.ad + " hazırlanıyor" }, [el("span", { class: "cekmece__dil-kod", text: d.kod }), el("span", { lang: d.kod.toLowerCase(), text: d.ad })]);
  }));
  fill("cekmece-sosyal", D.sosyal.map(sosyalDugum));
  /* Alt bölüm menüleri: dar ekranda tıklanınca açılan gruplar */
  document.querySelectorAll(".alt__grup-dugme").forEach(function (b) {
    b.addEventListener("click", function () { var ac = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", ac ? "true" : "false"); b.parentNode.classList.toggle("alt__grup--acik", ac); });
  });
  var cekmece = byId("cekmece");
  var acDugme = byId("menu-ac");
  acDugme.addEventListener("click", function () { megaKapat(); dilKapat(); cekmece.showModal(); acDugme.setAttribute("aria-expanded", "true"); });
  byId("menu-kapat").addEventListener("click", function () { cekmece.close(); });
  cekmece.addEventListener("close", function () { acDugme.setAttribute("aria-expanded", "false"); });
  cekmece.addEventListener("click", function (ev) { if (ev.target === cekmece) { cekmece.close(); } });
  cekmeceMenu.addEventListener("click", function (ev) { if (ev.target.closest("a")) { cekmece.close(); } });

  /* Ortak yardımcılar: sayarak yazma, görününce çalıştırma, borsa değişim rozeti, ses dalgası */
  function sayarakYaz(dugum, hedefMetin, sure) {
    var m = /^(\D*)([\d.]*)(?:,(\d+))?(.*)$/.exec(hedefMetin);
    if (azHareket || !m || !m[2]) { dugum.textContent = hedefMetin; return; }
    var ondalik = m[3] ? m[3].length : 0, hedef = parseFloat(m[2].replace(/\./g, "") + (ondalik ? "." + m[3] : "")), basla = null;
    function adim(t) {
      if (basla === null) { basla = t; }
      var o = Math.min(1, (t - basla) / sure), e = 1 - Math.pow(1 - o, 3);
      dugum.textContent = o === 1 ? hedefMetin : m[1] + (hedef * e).toLocaleString("tr-TR", { minimumFractionDigits: ondalik, maximumFractionDigits: ondalik }) + m[4];
      if (o < 1) { window.requestAnimationFrame(adim); }
    }
    window.requestAnimationFrame(adim);
  }
  function gorununce(dugum, is) {
    if (azHareket || !("IntersectionObserver" in window)) { is(); return; }
    var g = new IntersectionObserver(function (k) { if (k[0].isIntersecting) { g.disconnect(); is(); } }, { threshold: 0.3 });
    g.observe(dugum);
  }
  function degisimDugumu(deger) {
    var artti = deger >= 0;
    return el("span", { class: "borsa__degisim rakam " + (artti ? "borsa__degisim--artis" : "borsa__degisim--azalis") }, [el("span", { class: "ikon" }, [ikon(artti ? "artis" : "azalis")]), el("span", { text: (artti ? "+" : "−") + "%" + Math.abs(deger).toLocaleString("tr-TR") }), el("span", { class: "gorunmez", text: artti ? " yükseldi" : " düştü" })]);
  }
  function dalga(n, gecen) { return Array.apply(null, Array(n)).map(function (_, i) { var c = el("span"); c.style.height = (25 + ((i * 37) % 70)) + "%"; c.style.animationDelay = (i % 7) * 90 + "ms"; if (i < n * (gecen || 0)) { c.className = "dalga__gecen"; } return c; }); }

  /* ───────── Ana sayfa bölümleri: yalnızca ana sayfada çalışır ───────── */
  if (SAYFA === "ana") {
  /* Son gelişmeler */
  /* Son dakika: kesintisiz kayan şerit. İkinci kopya yalnızca döngü içindir ve ekran okuyucudan gizlenir. */
  function sonDakikaSatirlari(gizli) {
    return D.sonDakika.map(function (s) {
      var a = link(s.metin, "gundem");
      if (gizli) { a.setAttribute("tabindex", "-1"); }
      var li = el("li", {}, [el("time", { class: "rakam", text: s.saat }), a]);
      if (gizli) { li.setAttribute("aria-hidden", "true"); }
      return li;
    });
  }
  fill("son-dakika", sonDakikaSatirlari(false).concat(sonDakikaSatirlari(true)));

  /* Manşet sürgüsü */
  var ray = fill("surgu-ray", D.manset.map(function (m, i) {
    return el("li", { class: "surgu__kare", "aria-label": (i + 1) + " / " + D.manset.length }, [
      el("article", { class: "manset" }, [
        foto(m, "foto--manset", m.baslik, true),
        medyaKose(m),
        el("div", { class: "manset__metin" }, [
          el("p", { class: "manset__ust" }, [el("span", { class: "etiket etiket--dolu", text: m.kategori })].concat(m.rozetler.map(function (r) { return el("span", { class: "rozet-cam", text: r }); }))),
          el("h2", {}, [haberBag(m)]),
          el("p", { class: "manset__ozet", text: m.ozet }),
          meta(okunma(m))
        ])
      ])
    ]);
  }));
  var sayac = byId("surgu-sayac");
  function aktif() { return Math.round(ray.scrollLeft / Math.max(1, ray.clientWidth)); }
  function sayacYaz() { sayac.textContent = iki(aktif() + 1) + " / " + iki(D.manset.length); }
  function git(n) {
    var hedef = (n + D.manset.length) % D.manset.length;
    ray.scrollTo({ left: hedef * ray.clientWidth, behavior: "smooth" });
  }
  byId("surgu-geri").addEventListener("click", function () { git(aktif() - 1); });
  byId("surgu-ileri").addEventListener("click", function () { git(aktif() + 1); });
  ray.addEventListener("keydown", function (ev) {
    if (ev.key === "ArrowRight") { ev.preventDefault(); git(aktif() + 1); }
    if (ev.key === "ArrowLeft") { ev.preventDefault(); git(aktif() - 1); }
  });
  ray.addEventListener("scroll", sayacYaz, { passive: true });
  sayacYaz();
  fill("diger-manset", D.digerManset.map(function (h) {
    return el("li", {}, [el("article", { class: "kare kare--yatay" }, [
      foto(h, "foto--dik", h.baslik, true),
      medyaKose(h),
      el("div", { class: "kare__metin" }, [el("p", { class: "manset__ust" }, [el("span", { class: "etiket etiket--dolu", text: h.kategori })]), el("h3", {}, [haberBag(h)]), meta(okunma(h))])
    ])]);
  }));

  /* Sektörde Bugün: kategori sekmeleri; ilk haber büyük, diğerleri küçük */
  sekmeKur("haber-sekmeler", "haber-pano", D.haberSekmeleri, function (i, pano) {
    var s = D.haberSekmeleri[i], ilk = s.haberler[0];
    pano.appendChild(el("article", { class: "kare kare--buyuk" }, [
      foto(ilk, "foto--dik", ilk.baslik, true),
      medyaKose(ilk),
      el("div", { class: "kare__metin" }, [el("p", { class: "manset__ust" }, [el("span", { class: "etiket etiket--dolu", text: s.ad })]), el("h3", {}, [haberBag(ilk)]), el("p", { class: "kare__ozet", text: ilk.ozet }), meta(okunma(ilk))])
    ]));
    pano.appendChild(el("ul", { class: "haber-pano__liste" }, s.haberler.slice(1).map(function (h) {
      return el("li", {}, [el("article", { class: "yatay yatay--genis" }, [foto(h, "foto--yatay", h.baslik), el("div", {}, [el("p", { class: "etiket", text: s.ad }), el("h3", {}, [haberBag(h)]), isaret(h.isaret), meta(okunma(h))])])]);
    })));
  });

  /* Hangar vitrini: sınıf sekmeleri; solda ürün listesi, sağda seçilen ürünün büyük görseli */
  sekmeKur("hangar-sekmeler", "hangar-pano", D.hangar, function (i, pano) {
    var sinif = D.hangar[i];
    var sahne = el("div", { class: "hangar-sahne" });
    var dugmeler = sinif.urunler.map(function (u, k) {
      var b = el("button", { type: "button", class: "hangar-urun", "aria-pressed": "false" }, [el("span", { class: "hangar-urun__kucuk" }, [el("img", { src: u.gorsel, alt: "", loading: "lazy" })]), el("span", { class: "hangar-urun__metin" }, [el("span", { class: "hangar-urun__ad", text: u.ad }), el("span", { class: "hangar-urun__tur", text: u.tur })])]);
      b.addEventListener("click", function () { goster(k); });
      return b;
    });
    function goster(k) {
      var u = sinif.urunler[k];
      dugmeler.forEach(function (b, n) { b.setAttribute("aria-pressed", n === k ? "true" : "false"); });
      sahne.replaceChildren(
        el("img", { class: "hangar-sahne__foto", src: u.gorsel, alt: u.gercek ? u.ad : "" }),
        el("div", { class: "hangar-sahne__metin" }, [el("p", { class: "etiket etiket--dolu", text: sinif.ad }), el("h3", { text: u.ad }), el("p", { class: "hangar-sahne__tur", text: u.tur }), el("div", { class: "hangar-sahne__eylem" }, [link("Hangar'da incele", "hangar", "hap hap--dolu"), link("Envanter kartı", "envanter", "hap hap--acik")])])
      );
      sahne.classList.remove("pano-gecis"); void sahne.offsetWidth; sahne.classList.add("pano-gecis");
    }
    pano.appendChild(el("div", { class: "hangar-liste", role: "group", "aria-label": sinif.ad + " platformları" }, dugmeler));
    pano.appendChild(sahne);
    goster(0);
  });

  /* Veri: göstergeler ve aylık grafik ekrana girince sayarak ve yükselerek açılır */
  var gostergeDegerleri = [];
  fill("gostergeler", D.gostergeler.map(function (g) {
    var deger = el("span", { class: "gosterge__deger rakam", text: g.deger });
    gostergeDegerleri.push([deger, g.deger]);
    return el("div", { class: "gosterge" }, [el("dt", { text: g.etiket }), el("dd", {}, [deger, el("span", { class: "gosterge__birim", text: g.birim }), el("span", { class: "gosterge__degisim", text: g.degisim })])]);
  }));
  gorununce(byId("gostergeler"), function () { gostergeDegerleri.forEach(function (g) { sayarakYaz(g[0], g[1], 1400); }); });
  byId("grafik-baslik").replaceChildren(el("span", { text: D.ihracat.baslik }), el("span", { class: "grafik__birim", text: " (" + D.ihracat.birim + ")" }));
  var tepe = Math.max.apply(null, D.ihracat.seri.map(function (s) { return s[1]; }));
  var grafikDegerleri = [], grafikHost = byId("grafik-cubuklar");
  fill("grafik-cubuklar", D.ihracat.seri.map(function (s, n) {
    var c = el("span", { class: "grafik__cubuk" }), d = el("span", { class: "grafik__deger rakam", text: sayi(s[1]) });
    c.style.setProperty("--oran", (s[1] / tepe).toFixed(3));
    c.style.transitionDelay = n * 90 + "ms";
    grafikDegerleri.push([d, sayi(s[1])]);
    return el("li", { tabindex: "0", "aria-label": s[0] + ": " + sayi(s[1]) + " " + D.ihracat.birim }, [d, el("span", { class: "grafik__alan" }, [c]), el("span", { class: "grafik__ay", text: s[0] })]);
  }));
  gorununce(grafikHost, function () {
    grafikHost.classList.add("grafik__cubuklar--acik");
    grafikDegerleri.forEach(function (g, n) { window.setTimeout(function () { sayarakYaz(g[0], g[1], 900); }, azHareket ? 0 : n * 90); });
  });
  byId("grafik-kaynak").textContent = "Güncelleme: " + D.ihracat.guncelleme + ". " + D.ihracat.kaynak + ".";
  if (window.MM_HARITA) {
    var haritaListe = byId("harita-liste"), haritaTuval = byId("harita-tuval"), isaretle = function () {}, seciliKayit = 0;
    fill("harita-lejant", ["Anlaşma", "Teslimat", "Kullanımda"].map(function (t) { return el("li", { class: "harita__lejant-oge harita__lejant-oge--" + norm(t), text: t }); }));
    var satirlar = D.haritaIsaretleri.map(function (i, sira) {
      var b = el("button", { type: "button", class: "harita__satir harita__satir--" + norm(i.durum) }, [el("span", { class: "harita__ad", text: i.ad }), el("span", { class: "kaynak", text: i.bolge + ", " + i.urun + ", " + i.durum.toLocaleLowerCase("tr") })]);
      b.addEventListener("click", function () { haritaSec(sira); });
      haritaListe.appendChild(el("li", {}, [b]));
      return b;
    });
    var haritaSec = function (sira) {
      seciliKayit = sira;
      isaretle(sira);
      satirlar.forEach(function (s, k) { s.setAttribute("aria-pressed", k === sira ? "true" : "false"); });
      var oge = satirlar[sira].parentNode;
      if (oge.offsetLeft < haritaListe.scrollLeft || oge.offsetLeft + oge.offsetWidth > haritaListe.scrollLeft + haritaListe.clientWidth) { haritaListe.scrollLeft = oge.offsetLeft - haritaListe.offsetLeft; }
    };
    var gorunumler = [["yay", "Yaylar"], ["radar", "Radar"], ["bolge", "Bölgeler"]];
    var gorunumDugmeleri = gorunumler.map(function (g) {
      var b = el("button", { type: "button", class: "sekme harita__gorunum", "aria-pressed": "false", text: g[1] });
      b.addEventListener("click", function () { gorunumSec(g[0]); });
      return b;
    });
    var haritaKayan = kayanKur(byId("harita-secici"));
    fill("harita-secici", gorunumDugmeleri);
    byId("harita-geri").addEventListener("click", function () { haritaListe.scrollBy({ left: -haritaListe.clientWidth * 0.8, behavior: "smooth" }); });
    byId("harita-ileri").addEventListener("click", function () { haritaListe.scrollBy({ left: haritaListe.clientWidth * 0.8, behavior: "smooth" }); });
    var gorunumSec = function (tur) {
      gorunumDugmeleri.forEach(function (b, k) { b.setAttribute("aria-pressed", gorunumler[k][0] === tur ? "true" : "false"); if (gorunumler[k][0] === tur) { haritaKayan(b); } });
      haritaTuval.setAttribute("data-gorunum", tur);
      isaretle = window.MM_HARITA.ciz(haritaTuval, D.haritaIsaretleri, function (sira) { haritaSec(sira); }, D.haritaMerkez, tur);
      haritaSec(seciliKayit);
    };
    gorunumSec("yay");
  }
  fill("veri-satirlar", D.veriSatirlari.map(function (v) {
    return el("li", {}, [el("a", { href: "#veri", class: "veri-satir" }, [el("span", { class: "veri-satir__ad", text: v.baslik }), el("span", { class: "veri-satir__deger" }, [el("span", { class: "rakam", text: v.deger }), el("span", { class: "veri-satir__birim", text: v.birim })]), el("span", { class: "ikon" }, [ikon("sag")])])]);
  }));

  /* Savunma Borsası: döviz şeridi gibi kompakt; Yerel ve Küresel sekmeleri başlıkta */
  byId("borsa-saat").textContent = D.borsa.saat;
  byId("borsa-not").textContent = D.borsa.not;
  byId("borsa-bilgi").addEventListener("click", function () {
    var not = byId("borsa-not"), acik = not.hidden;
    not.hidden = !acik;
    this.setAttribute("aria-expanded", acik ? "true" : "false");
  });
  sekmeKur("borsa-sekmeler", "borsa-pano", D.borsa.gruplar.map(function (g) { return g.ad.replace(" şirketler", ""); }), function (i, pano) {
    var g = D.borsa.gruplar[i];
    pano.appendChild(el("li", { class: "kur kur--endeks" }, [el("span", { class: "kur__ad" }, [el("span", { class: "kur__kod", text: "Endeks" }), el("span", { class: "kur__sirket", text: g.endeks.ad })]), el("span", { class: "kur__deger rakam", text: g.endeks.deger }), degisimDugumu(g.endeks.degisim)]));
    g.kalemler.forEach(function (k) {
      pano.appendChild(el("li", { class: "kur" }, [el("span", { class: "kur__ad" }, [el("span", { class: "kur__kod", text: k.kod }), el("span", { class: "kur__sirket", text: k.ad })]), el("span", { class: "kur__deger rakam", text: k.deger }), degisimDugumu(k.degisim)]));
    });
  });

  /* Etkinlikler: tür sekmeleri, tarih vurgusu, konum ve geri sayım */
  sekmeKur("etkinlik-sekmeler", "takvim", D.etkinlikTurleri, function (i, pano) {
    var tur = D.etkinlikTurleri[i];
    var liste = D.etkinlikler.filter(function (e) { return tur === "Tümü" || e.tur === tur; }).slice(0, 4);
    if (!liste.length) { pano.appendChild(el("p", { class: "bos", text: "Bu türde yaklaşan etkinlik yok. Takvimin tamamına bakabilirsin." })); return; }
    liste.forEach(function (e) {
      var kalan = gunFarki(e.iso);
      pano.appendChild(el("article", { class: "etkinlik" }, [
        el("div", { class: "etkinlik__gorsel" }, [foto(e, "foto--orta", "", true), el("p", { class: "etkinlik__tarih" }, [el("span", { class: "etkinlik__gun rakam", text: e.gun }), el("span", { class: "etkinlik__ay", text: e.ay })]), el("span", { class: "etiket etiket--dolu etkinlik__tur", text: e.tur })]),
        el("div", { class: "etkinlik__govde" }, [
          el("h3", {}, [bag(e.ad, "etkinlik.html?id=" + encodeURIComponent(e.id))]),
          el("p", { class: "etkinlik__yer" }, [el("span", { class: "ikon" }, [ikon("konum")]), el("span", { class: "etkinlik__konum", text: e.sehir + " / " + e.ulke }), el("span", { class: "etkinlik__kosul", text: e.kosul })])
        ]),
        el("p", { class: "etkinlik__sayim" }, [el("span", { class: "etkinlik__sayim-deger rakam", text: String(kalan) }), el("span", { text: kalan === 0 ? "bugün" : "gün kaldı" })])
      ]));
    });
  });

  /* Günün Özeti: solda günün damgası ve sesli dinleme, sağda üç satır */
  /* Günün Özeti: beş gelişme. Solda sahne (üstte beş parçalı süre çubuğu), sağda beş satır.
     Her gelişme bir süre ekranda kalır, sonra sıradakine geçer; üstüne gelince durur. */
  (function () {
    var K = D.ozetKartlari, sahne = byId("ozet-sahne"), secili = -1;
    var gorseller = K.map(function (k) { return el("img", { class: "ozet5__gorsel", src: k.gorsel, alt: "", loading: "lazy" }); });
    var parcalar = K.map(function () { return el("span", { class: "ozet5__parca" }, [el("span", { class: "ozet5__dolu" })]); });
    var etiket = el("p", { class: "etiket etiket--dolu" }), baslik = el("a", { href: "#gundem" }), sira = el("span", { class: "ozet5__sira rakam" });
    /* Sesli özet: oynat düğmesi dinlemeyi başlatır; süre çubuğu ve dalga dinleme boyunca ilerler */
    var dIkon = el("span", { class: "ikon" }), dMetin = el("span", { class: "gorunmez" });
    var dDugme = el("button", { type: "button", class: "ozet5__oynat", "aria-pressed": "false" }, [dIkon, dMetin]);
    var dinle = el("div", { class: "ozet5__dinle" }, [dDugme, el("div", { class: "ozet5__dinle-metin" }, [el("p", { class: "ozet5__dinle-bas" }, [el("span", { class: "ikon" }, [ikon("mikrofon")]), el("span", { text: "Sesli özet" })]), sira]), el("span", { class: "dalga dalga--ozet", "aria-hidden": "true" }, dalga(26, 0))]);
    function dinleYaz(acik) {
      sahne.parentNode.classList.toggle("ozet5--dinleniyor", acik);
      dDugme.setAttribute("aria-pressed", acik ? "true" : "false");
      dIkon.replaceChildren(ikon(acik ? "duraklat" : "oynat"));
      dMetin.textContent = acik ? "Sesli özeti duraklat" : "Sesli özeti dinle";
    }
    dDugme.addEventListener("click", function () { dinleYaz(dDugme.getAttribute("aria-pressed") !== "true"); });
    dinleYaz(false);
    fill("ozet-sahne", gorseller.concat([
      el("div", { class: "ozet5__ust" }, [el("div", { class: "ozet5__cubuk", "aria-hidden": "true" }, parcalar), el("p", { class: "ozet5__tarih" }, [el("span", { class: "ikon" }, [ikon("takvim")]), el("span", { text: D.bugun.split(",")[0] })])]),
      el("div", { class: "ozet5__metin" }, [etiket, el("h3", { "aria-live": "polite" }, [baslik]), dinle])
    ]));
    var satirlar = K.map(function (k, n) {
      var b = el("button", { type: "button", class: "ozet5__satir", "aria-pressed": "false" }, [
        el("span", { class: "ozet5__no rakam", "aria-hidden": "true", text: iki(n + 1) }),
        el("span", { class: "ozet5__ikon" }, [ikon(k.ikon)]),
        el("span", { class: "ozet5__govde" }, [el("span", { class: "etiket", text: k.kategori }), el("span", { class: "ozet5__baslik", text: k.metin })]),
        el("span", { class: "ozet5__dk rakam", text: (n + 1) + ". dk" })
      ]);
      b.addEventListener("click", function () { sec(n); });
      return b;
    });
    fill("ozet-liste", satirlar.map(function (b) { return el("li", {}, [b]); }));
    function sec(n) {
      secili = n;
      gorseller.forEach(function (g, m) { g.classList.toggle("ozet5__gorsel--acik", m === n); });
      parcalar.forEach(function (p, m) { p.className = "ozet5__parca" + (m < n ? " ozet5__parca--gecti" : m === n ? " ozet5__parca--simdi" : ""); });
      void sahne.offsetWidth;
      satirlar.forEach(function (b, m) { b.setAttribute("aria-pressed", m === n ? "true" : "false"); });
      etiket.textContent = K[n].kategori; baslik.textContent = K[n].metin; sira.textContent = (n + 1) + ". dakika, toplam " + K.length + " dk";
    }
    parcalar.forEach(function (p) { p.firstChild.addEventListener("animationend", function () { sec((secili + 1) % K.length); }); });
    sec(0);
  })();

  /* Podcast: son dört bölüm, yan yana dikey kartlar. Kapakta bölüm numarası ve dinlenme, ortada dinle düğmesi;
     altında dizi, başlık, dalga, süre ve tek satırda konuk. */
  (function () {
    var P = [D.podcast[0], D.podcast[1], D.podcast[3], D.podcast[5]], calan = -1;
    var kartlar = P.map(function (p, n) {
      var ik = el("span", { class: "ikon" });
      var d = el("button", { type: "button", class: "poynat poynat--orta", "aria-pressed": "false", "aria-label": p.baslik + ": dinle" }, [ik]);
      d.addEventListener("click", function () { calan = calan === n ? -1 : n; yaz(); });
      var kart = el("article", { class: "pk-kart" }, [
        el("div", { class: "pk-kart__kapak" }, [
          el("img", { src: p.gorsel, alt: "", loading: "lazy" }),
          el("span", { class: "pk-kart__no rakam", text: p.no + ". bölüm" }),
          el("span", { class: "pk-kart__dinlenme" }, [el("span", { class: "ikon" }, [ikon("kulaklik")]), el("span", { class: "rakam", text: kisaSayi(p.dinlenme) }), el("span", { class: "gorunmez", text: " dinlenme" })]),
          d
        ]),
        el("div", { class: "pk-kart__govde" }, [
          el("p", { class: "pdizi", text: p.dizi }),
          el("h3", {}, [link(p.baslik, "podcast")]),
          el("div", { class: "pses" }, [el("span", { class: "dalga dalga--pd", "aria-hidden": "true" }, dalga(26, 0.15 + n * 0.17)), el("span", { class: "pses__sure rakam", text: p.sure })]),
          el("p", { class: "pk-kart__konuk", title: p.konuk }, [el("span", { class: "ikon" }, [ikon("mikrofon")]), el("span", { class: "pk-kart__konuk-ad", text: p.konuk })])
        ])
      ]);
      return { kart: kart, d: d, ik: ik };
    });
    function yaz() { kartlar.forEach(function (k, n) { var bu = n === calan; k.kart.classList.toggle("caliyor", bu); k.d.setAttribute("aria-pressed", bu ? "true" : "false"); k.ik.replaceChildren(ikon(bu ? "duraklat" : "yayin")); }); }
    fill("podcast-liste", kartlar.map(function (k) { return el("li", {}, [k.kart]); }));
    yaz();
  })();

  /* Firmalar, dosyalar, akademi */
  fill("firma-liste", D.firmalar.map(function (f) {
    return el("li", {}, [el("a", { href: "firma.html?id=" + encodeURIComponent(f.id), class: "firma" }, [
      el("span", { class: "firma__logo", "aria-hidden": "true", text: f.ad.replace("Örnek ", "").charAt(0) }),
      el("span", { class: "firma__metin" }, [el("span", { class: "firma__ad", text: f.ad }), el("span", { class: "firma__tur", text: f.tur + (f.dogrulanmis ? ", doğrulanmış" : "") })])
    ])]);
  }));
  fill("dosya-liste", D.dosyalar.map(function (d) {
    return el("li", {}, [el("h3", {}, [link(d.baslik, "dosyalar")]), el("p", { text: d.metin })]);
  }));
  /* Sektöre İlk Adım: dört sade kart. Büyük dolu ikon, başlık, kısa açıklama ve ok; üstüne gelince kart yeşile dolar. */
  fill("akademi-izgara", D.akademi.map(function (a) {
    return el("li", {}, [el("article", { class: "adim" }, [
      el("span", { class: "adim__iz", "aria-hidden": "true" }, [ikon(a.ikon)]),
      el("span", { class: "adim__ikon" }, [ikon(a.ikon)]),
      el("p", { class: "adim__ust", text: a.adim }),
      el("h3", {}, [link(a.baslik, "akademi")]),
      el("p", { class: "adim__metin", text: a.metin }),
      el("span", { class: "adim__ok", "aria-hidden": "true" }, [el("span", { class: "ikon" }, [ikon("sag")])])
    ])]);
  }));

  /* 60 Saniyede Bir Sistem: dikey kapaklar sonsuz döngüde yana kayar; ortadaki büyür, yanlardakiler küçülüp solar.
     Liste üç kopya halinde dizilir; kaydırma durunca görünüm sessizce ortadaki kopyaya alınır, böylece baş ve son yoktur. */
  (function () {
    var ray = byId("video-liste"), V = D.kisaVideo, N = V.length, oynayan = -1, ogeler = [];
    for (var kopya = 0; kopya < 3; kopya += 1) {
      V.forEach(function (v, n) {
        var asil = kopya === 1, dIkon = el("span", { class: "ikon" });
        var dugme = el("button", { type: "button", class: "akis__oynat", "aria-pressed": "false", "aria-label": v.baslik + ": oynat" }, [dIkon]);
        var dolu = el("span", { class: "akis__dolu" }), bag = link(v.baslik, "kisa-video");
        var kart = el("article", { class: "akis__kart" }, [el("img", { class: "akis__gorsel", src: v.gorsel, alt: "", loading: "lazy" }), el("span", { class: "akis__cubuk", "aria-hidden": "true" }, [dolu]), el("span", { class: "rozet-cam rakam akis__sure", text: v.sure }), dugme, el("div", { class: "akis__metin" }, [el("p", { class: "akis__no rakam", text: "60 saniye" }), el("h3", {}, [bag])])]);
        var li = el("li", {}, [kart]);
        if (!asil) { li.setAttribute("aria-hidden", "true"); dugme.setAttribute("tabindex", "-1"); bag.setAttribute("tabindex", "-1"); }
        var sira = ogeler.length;
        dugme.addEventListener("click", function () { oynayan = oynayan === n ? -1 : n; ortala(sira, true); yaz(); });
        dolu.addEventListener("animationend", function () { if (oynayan === n) { oynayan = -1; yaz(); ortala(odakBul() + 1, true); } });
        ogeler.push({ li: li, kart: kart, dugme: dugme, ikon: dIkon, n: n });
        ray.appendChild(li);
      });
    }
    function yaz() { ogeler.forEach(function (k) { var bu = k.n === oynayan; k.kart.classList.toggle("akis__kart--oynuyor", bu); k.dugme.setAttribute("aria-pressed", bu ? "true" : "false"); k.ikon.replaceChildren(ikon(bu ? "duraklat" : "oynat")); }); }
    function hedef(s) { var li = ogeler[s].li; return li.offsetLeft - ray.offsetLeft - (ray.clientWidth - li.offsetWidth) / 2; }
    function ortala(s, yumusak) { s = Math.max(0, Math.min(ogeler.length - 1, s)); ray.scrollTo({ left: hedef(s), behavior: yumusak && !azHareket ? "smooth" : "auto" }); }
    function odakBul() { var orta = ray.scrollLeft + ray.clientWidth / 2, en = 0, fark = Infinity; ogeler.forEach(function (k, s) { var f = Math.abs(k.li.offsetLeft - ray.offsetLeft + k.li.offsetWidth / 2 - orta); if (f < fark) { fark = f; en = s; } }); return en; }
    function odakYaz() { var en = odakBul(); ogeler.forEach(function (k, s) { var u = s - en, m = Math.abs(u); k.li.classList.toggle("akis__oge--odak", m === 0); k.li.classList.toggle("akis__oge--komsu", m === 1); k.li.style.setProperty("--kay", m < 2 ? "0%" : (u < 0 ? "" : "-") + (m - 1) * 11 + "%"); }); return en; }
    function ortaKopyayaAl() {
      var en = odakBul();
      if (en >= N && en < 2 * N) { return; }
      var yeni = N + (en % N);
      ray.classList.add("akis--aninda");
      ray.scrollLeft = hedef(yeni);
      odakYaz();
      void ray.offsetWidth;
      ray.classList.remove("akis--aninda");
    }
    var cizim = null, durma = null;
    ray.addEventListener("scroll", function () {
      if (!cizim) { cizim = window.requestAnimationFrame(function () { cizim = null; odakYaz(); }); }
      window.clearTimeout(durma); durma = window.setTimeout(ortaKopyayaAl, 160);
    }, { passive: true });
    window.addEventListener("resize", function () { ray.classList.add("akis--aninda"); ray.scrollLeft = hedef(N + (odakBul() % N)); odakYaz(); void ray.offsetWidth; ray.classList.remove("akis--aninda"); });
    byId("video-geri").addEventListener("click", function () { ortala(odakBul() - 1, true); });
    byId("video-ileri").addEventListener("click", function () { ortala(odakBul() + 1, true); });
    function ilk() { ray.classList.add("akis--aninda"); ray.scrollLeft = hedef(N); odakYaz(); void ray.offsetWidth; ray.classList.remove("akis--aninda"); }
    yaz(); ilk();
    window.addEventListener("load", ilk);
  })();

  fill("info-izgara", D.infografik.map(function (i) {
    return el("article", { class: "kart" }, [foto(i, "foto--kare", i.baslik), el("div", { class: "kart__govde" }, [el("h3", {}, [link(i.baslik, "infografik")]), el("p", { class: "kaynak", text: i.kaynak })])]);
  }));

  /* Hafıza ve Ödüller */
  (function () {
    var p = D.bugun.split(",")[0].split(" "), bg = new Date(), kayit = (D.tarihteBugun || []).filter(function (t) { return t.gun === String(bg.getMonth() + 1).padStart(2, "0") + "-" + String(bg.getDate()).padStart(2, "0"); })[0];
    fill("hafiza", [
      foto(kayit ? { gorsel: kayit.gorsel, baslik: kayit.baslik } : D.hafiza, "foto--hafiza", "", true),
      el("p", { class: "hafiza__damga" }, [el("span", { class: "hafiza__gun rakam", text: p[0] }), el("span", { class: "hafiza__ay", text: p[1] })]),
      el("div", { class: "hafiza__govde" }, [el("p", { class: "bolum__ust" }, [el("span", { class: "ikon" }, [ikon("hafiza")]), el("span", { text: "Müdafaa Hafızası: bugün tarihte" })]), el("h3", { text: kayit ? kayit.baslik + " (" + kayit.yil + ")" : "Bugün için kayıt yok" }), el("p", { text: kayit ? kayit.metin : "Arşivde bu güne ait bir olay henüz yok; zaman çizelgesinde dönem dönem gezebilirsin." }), el("a", { class: "hap hap--dolu hap--ikon", href: kayit && kayit.olay ? "detay.html?tur=olay&id=" + kayit.olay : "hafiza.html" }, [el("span", { text: "Zaman çizelgesini aç" }), el("span", { class: "ikon" }, [ikon("sag")])])])
    ]);
    fill("oduller", [
      el("div", { class: "odul__bas" }, [el("span", { class: "odul__ikon" }, [ikon("odul")]), el("p", { class: "odul__yil rakam", text: D.oduller.yil }), el("span", { class: "durum", text: D.oduller.durum })]),
      el("p", { class: "bolum__ust", text: "Ödüller" }),
      el("h3", { text: "Yılın Listesi için aday göster" }),
      el("p", { class: "odul__metin", text: D.oduller.metin }),
      el("ul", { class: "odul__kategoriler" }, D.oduller.kategoriler.map(function (k) { return el("li", { text: k }); })),
      el("a", { class: "hap hap--ikon", href: "#oduller" }, [el("span", { text: "Kategorileri ve ölçütleri oku" }), el("span", { class: "ikon" }, [ikon("sag")])])
    ]);
  })();

  }

  /* Alt bölüm */
  byId("alt-hakkinda").textContent = D.hakkinda;
  fill("uygulamalar", D.uygulamalar.map(function (u) {
    var ic = [el("span", { class: "ikon" }, [ikon("telefon")]), el("span", { class: "uygulama__metin" }, [el("span", { class: "uygulama__ad", text: u.ad }), el("span", { class: "uygulama__alt", text: u.url ? u.alt : "Uygulama yakında" })])];
    return el("li", {}, [u.url ? el("a", { class: "uygulama", href: u.url, target: "_blank", rel: "noopener noreferrer" }, ic) : el("span", { class: "uygulama uygulama--pasif" }, ic)]);
  }));
  fill("alt-bolumler", tumBolumler.map(function (m) { return el("li", {}, [link(m.ad, m.hedef)]); }));
  byId("alt-not").textContent = D.altNot;
  fill("alt-kurumsal", D.kurumsal.map(function (a) { return el("li", {}, [bag(a, "metin.html?s=" + slug(a))]); }));
  fill("alt-yasal", D.yasal.map(function (a) { return el("li", {}, [bag(a, "metin.html?s=" + slug(a))]); }));

  /* Müdafaa Spiker: küçükken halka içinde portre, tıklanınca büyüyen bülten kartı. Şimdilik ses yok; ilerleme arayüzü gösterir. */
  var spiker = byId("spiker"), spKart = byId("spiker-kart"), spOynat = byId("spiker-oynat"), spSatir = byId("spiker-satir"), spIlerleme = byId("spiker-ilerleme");
  var spCalisiyor = false, spAdim = 0, spSayac = null, spHizlar = [1, 1.25, 1.5], spHiz = 0, SP_ADIM = 20, SP_TOPLAM = D.gununOzeti.length * SP_ADIM, SP_SANIYE = 300;
  function spPortre() { return D.spiker.gorsel ? el("img", { src: D.spiker.gorsel, alt: "" }) : el("span", { class: "spiker__siluet", "aria-hidden": "true" }, [ikon("asker")]); }
  byId("spiker-yuz-kucuk").appendChild(spPortre());
  byId("spiker-portre").appendChild(spPortre());
  byId("spiker-ad").textContent = D.spiker.ad;
  byId("spiker-slogan").textContent = D.spiker.slogan;
  byId("spiker-saat").textContent = D.spiker.saat;
  byId("spiker-baslik").textContent = D.spiker.saat + " " + D.spiker.baslik;
  byId("spiker-siradaki").textContent = D.gununOzeti.join("  •  ");
  function spSure(sn) { var m = Math.floor(sn / 60), s = Math.floor(sn % 60); return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s; }
  function spYaz() {
    var sira = Math.min(D.gununOzeti.length - 1, Math.floor(spAdim / SP_ADIM));
    byId("spiker-sira").textContent = (sira + 1) + " / " + D.gununOzeti.length + ", " + D.spiker.saat;
    byId("spiker-sure").textContent = spSure((spAdim / SP_TOPLAM) * SP_SANIYE) + " / " + D.spiker.sure;
    spSatir.textContent = D.gununOzeti[sira];
    spIlerleme.style.width = (spAdim / SP_TOPLAM) * 100 + "%";
    byId("spiker-ikon").replaceChildren(ikon(spCalisiyor ? "duraklat" : "oynat"));
    byId("spiker-eylem").textContent = spCalisiyor ? "Duraklat" : "Bülteni oynat";
    spOynat.setAttribute("aria-pressed", spCalisiyor ? "true" : "false");
    spiker.classList.toggle("spiker--caliyor", spCalisiyor);
  }
  function spDur() { spCalisiyor = false; window.clearInterval(spSayac); spYaz(); }
  function spBasla() {
    window.clearInterval(spSayac);
    spCalisiyor = true;
    spSayac = window.setInterval(function () { spAdim += 1; if (spAdim >= SP_TOPLAM) { spAdim = 0; spDur(); return; } spYaz(); }, 200 / spHizlar[spHiz]);
    spYaz();
  }
  spOynat.addEventListener("click", function () { if (spCalisiyor) { spDur(); } else { spBasla(); } });
  function spAc(acik) {
    spKart.hidden = !acik;
    spiker.classList.toggle("spiker--kucuk", !acik);
    byId("spiker-ac").setAttribute("aria-expanded", acik ? "true" : "false");
    if (acik) { byId("spiker-kucult").focus(); } 
  }
  byId("spiker-ac").addEventListener("click", function () { spAc(true); });
  byId("spiker-kucult").addEventListener("click", function () { spAc(false); byId("spiker-ac").focus(); });
  byId("spiker-altyazi").addEventListener("click", function (ev) {
    var acik = spSatir.hidden; spSatir.hidden = !acik; ev.currentTarget.setAttribute("aria-pressed", acik ? "true" : "false");
  });
  byId("spiker-hiz").addEventListener("click", function (ev) {
    spHiz = (spHiz + 1) % spHizlar.length;
    ev.currentTarget.textContent = String(spHizlar[spHiz]).replace(".", ",") + "x";
    if (spCalisiyor) { spBasla(); }
  });
  byId("spiker-sor").addEventListener("click", function () { megaKapat(); dilKapat(); aramaPencere.showModal(); aramaKutu.focus(); });
  byId("spiker-haber").addEventListener("click", function () { spAc(false); });
  document.querySelectorAll('a[href="#spiker"]').forEach(function (a) { a.addEventListener("click", function (ev) { ev.preventDefault(); spAc(true); if (!spCalisiyor) { spBasla(); } }); });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !spKart.hidden && !aramaPencere.open) { spAc(false); byId("spiker-ac").focus(); } });
  spYaz();

  /* Yukarı çık: uçak düğmesi */
  var yukari = byId("yukari");
  window.addEventListener("scroll", function () {
    yukari.hidden = window.scrollY < 600;
    /* Sayfa sonunda sabit düğmeler, sağ alttaki imza satırının üstüne çıkar */
    document.documentElement.classList.toggle("sayfa-sonu", window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24);
  }, { passive: true });
  yukari.addEventListener("click", function () {
    yukari.classList.add("yukari--kalkis");
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.setTimeout(function () { yukari.classList.remove("yukari--kalkis"); }, 900);
  });

  /* Arama: tür süzgeci, sık arananlar ve yazarken sonuç. Mock veri üzerinde, Türkçe karakter farkına dayanıklı. */
  var aramaPencere = byId("arama-pencere"), aramaKutu = byId("arama-kutu"), aramaTur = "Tümü";
  byId("arama-ac").addEventListener("click", function () { megaKapat(); dilKapat(); aramaPencere.showModal(); aramaKutu.focus(); });
  byId("arama-kapat").addEventListener("click", function () { aramaPencere.close(); });
  aramaPencere.addEventListener("click", function (ev) { if (ev.target === aramaPencere || ev.target.closest(".arama__sonuc a")) { aramaPencere.close(); } });
  var dizin = [].concat(
    tumBolumler.map(function (x) { return { ad: x.ad, tur: "Bölüm", url: adres(x.hedef), ikon: x.ikon }; }),
    D.urunler.map(function (u) { return { ad: u.ad + " (" + u.tur + ")", tur: "Ürün", url: "urun.html?id=" + encodeURIComponent(u.id), ikon: "envanter" }; }),
    D.firmalar.map(function (f) { return { ad: f.ad, tur: "Firma", url: "firma.html?id=" + encodeURIComponent(f.id), ikon: "firmalar" }; }),
    D.etkinlikler.map(function (e) { return { ad: e.ad, tur: "Etkinlik", url: "etkinlik.html?id=" + encodeURIComponent(e.id), ikon: "takvim" }; }),
    tumHaberler().map(function (h) { return { ad: h.baslik, tur: "Haber", url: "haber.html?id=" + encodeURIComponent(h.id), ikon: "gundem" }; }),
    D.dosyalar.map(function (d) { return { ad: d.baslik, tur: "Dosya", url: adres("dosyalar"), ikon: "dosya" }; })
  );
  function aramaYap(zorunlu) {
    var q = aramaKutu.value.trim();
    var durum = byId("arama-durum"), liste = byId("arama-sonuc");
    liste.replaceChildren();
    if (q.length < 2) { durum.textContent = zorunlu ? "Aramak için en az 2 karakter yaz." : ""; return; }
    var bulunan = dizin.filter(function (k) { return (aramaTur === "Tümü" || k.tur === aramaTur) && norm(k.ad).indexOf(norm(q)) !== -1; }).slice(0, 8);
    if (!bulunan.length) { durum.textContent = "Sonuç bulunamadı. Başka bir kelime dene ya da tür süzgecini değiştir."; return; }
    durum.textContent = bulunan.length + " sonuç:";
    bulunan.forEach(function (k) {
      liste.appendChild(el("li", {}, [el("span", { class: "rozet-ikon rozet-ikon--kucuk" }, [ikon(k.ikon)]), el("span", { class: "arama__govde" }, [el("span", { class: "arama__tur", text: k.tur }), bag(k.ad, k.url)])]));
    });
  }
  var suzgecler = ["Tümü", "Ürün", "Firma", "Haber", "Etkinlik", "Dosya"].map(function (t) {
    var b = el("button", { type: "button", class: "suzgec", "aria-pressed": t === aramaTur ? "true" : "false", text: t });
    b.addEventListener("click", function () { aramaTur = t; suzgecler.forEach(function (s) { s.setAttribute("aria-pressed", s === b ? "true" : "false"); }); aramaYap(false); });
    return b;
  });
  fill("arama-suzgec", suzgecler);
  fill("arama-sik", D.sikArananlar.map(function (s) {
    var b = el("button", { type: "button", class: "suzgec suzgec--cizgi", text: s });
    b.addEventListener("click", function () { aramaKutu.value = s; aramaYap(true); aramaKutu.focus(); });
    return el("li", {}, [b]);
  }));
  aramaKutu.addEventListener("input", function () { aramaYap(false); });
  byId("arama-form").addEventListener("submit", function (ev) { ev.preventDefault(); aramaYap(true); });

  if (byId("bulten-form")) {
  /* Bülten formu: gönderim zamanı seçimi, e-posta ve onay */
  var bultenZaman = 0;
  var bultenDugmeler = D.bulten.secenekler.map(function (s, i) {
    var b = el("button", { type: "button", class: "zaman", "aria-pressed": i === 0 ? "true" : "false" }, [el("span", { class: "zaman__ad", text: s.ad }), el("span", { class: "zaman__saat rakam", text: s.saat })]);
    b.addEventListener("click", function () { bultenZaman = i; bultenDugmeler.forEach(function (x, k) { x.setAttribute("aria-pressed", k === i ? "true" : "false"); }); });
    return b;
  });
  fill("bulten-secenekler", bultenDugmeler);
  byId("bulten-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var kutu = byId("bulten-eposta"), durum = byId("bulten-durum"), onay = byId("bulten-onay");
    var v = kutu.value.trim();
    var gecerli = v.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    kutu.setAttribute("aria-invalid", gecerli ? "false" : "true");
    var tamam = gecerli && onay.checked;
    durum.className = "bulten__durum " + (tamam ? "bulten__durum--tamam" : "bulten__durum--hata");
    var s = D.bulten.secenekler[bultenZaman];
    durum.textContent = !gecerli ? "Geçerli bir e-posta adresi yaz, örneğin ad@ornek.com." : !onay.checked ? "Devam etmek için onay kutusunu işaretle." : s.ad + " bülteni (" + s.saat + ") seçildi. Onay e-postası gelen kutuna gönderilecek.";
  });

  }
  /* Fuar Modu: site geneli durum. Canlıda panelden gelir; buradaki anahtar geliştirme içindir. */
  function fuarAyarla(acik) {
    document.documentElement.setAttribute("data-fuar", acik ? "acik" : "kapali");
    byId("fuar-bandi").hidden = !acik;
  }
  byId("fuar-adi").textContent = D.fuarModu.etkinlik + ", " + D.fuarModu.tarih;
  byId("fuar-mesaj").textContent = D.fuarModu.mesaj;
  fuarAyarla(D.fuarModu.aktif);
  window.MM_FUAR = fuarAyarla;

  /* Sabit bağlantılar: sayfadaki "#bolum" adresleri adres tablosundaki sayfalara çevrilir */
  function baglantilar() {
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      var k = a.getAttribute("href").slice(1);
      if (!YOL[k] || (SAYFA === "ana" && (k === "ozet" || k === "bulten"))) { return; }
      a.setAttribute("href", adres(k));
    });
  }
  baglantilar();
  /* İç sayfaların kullandığı ortak araçlar */
  /* ───────── Üyelik (ön yüz prototipi) ─────────
     Hesap bu sürümde yalnızca bu tarayıcıda canlandırılır; şifre hiçbir yerde saklanmaz.
     Sunucu bağlandığında aynı arayüz gerçek oturum servisine bağlanır. */
  var HESAP_ANAHTAR = "mm-hesap", KAYIT_ANAHTAR = "mm-kayitlar";
  /* "Beni hatırla" işaretliyse hesap kalıcı depoda, değilse yalnız bu sekme oturumunda tutulur */
  function hDepo() { try { return window.sessionStorage.getItem(HESAP_ANAHTAR) ? window.sessionStorage : window.localStorage; } catch (e) { return null; } }
  function hOku() { try { var d = hDepo(), h = d && JSON.parse(d.getItem(HESAP_ANAHTAR) || "null"); return h && h.eposta ? h : null; } catch (e) { return null; } }
  function hYaz(h, hatirla) { try { var d = hatirla === undefined ? hDepo() : (hatirla ? window.localStorage : window.sessionStorage); window.localStorage.removeItem(HESAP_ANAHTAR); window.sessionStorage.removeItem(HESAP_ANAHTAR); if (h && d) { d.setItem(HESAP_ANAHTAR, JSON.stringify(h)); } } catch (e) { /* depolama kapalı */ } hesapDugmesi(); }
  var hesap = {
    oku: hOku,
    girisli: function () { return !!hOku(); },
    ac: function (ad, eposta, bulten, hatirla, yeni) { var h = hOku() || { takip: [], basvuru: [], bildirimOkundu: [], bulten: { abone: false, konular: [], siklik: "Günlük" }, bildirimAyar: { takip: true, ozet: true, basvuru: true, siklik: "Anında" } }; h.ad = ad || h.ad || eposta.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, function (c) { return c.toLocaleUpperCase("tr"); }); h.eposta = eposta; h.uye = h.uye || new Date().toISOString().slice(0, 10); h.no = h.no || hesap.uyeNo(eposta); if (yeni) { h.dogrulandi = false; } else if (h.dogrulandi === undefined) { h.dogrulandi = true; } if (bulten) { h.bulten.abone = true; } hYaz(h, hatirla !== false); return h; },
    uyeNo: function (eposta) { var n = 0; String(eposta || "").split("").forEach(function (c) { n = (n * 31 + c.charCodeAt(0)) % 9000; }); return "MM-" + new Date().getFullYear() + "-" + String(1000 + n); },
    cikis: function () { hYaz(null); },
    sil: function () { hYaz(null); try { window.localStorage.removeItem(KAYIT_ANAHTAR); } catch (e) { /* yok */ } },
    guncelle: function (f) { var h = hOku(); if (!h) { return null; } f(h); hYaz(h); return h; },
    takipte: function (url) { var h = hOku(); return !!h && h.takip.some(function (t) { return t.url === url; }); },
    takipDegis: function (o) { var v = false; hesap.guncelle(function (h) { var i = -1; h.takip = h.takip || []; h.takip.forEach(function (t, n) { if (t.url === o.url) { i = n; } }); if (i === -1) { o.tarih = new Date().toISOString().slice(0, 10); h.takip.unshift(o); v = true; } else { h.takip.splice(i, 1); } }); return v; },
    basvuruEkle: function (o) { return hesap.guncelle(function (h) { (h.basvuru = h.basvuru || []).unshift(o); }); },
    girisAdresi: function () { return "giris.html?donus=" + encodeURIComponent(window.location.pathname.split("/").pop() + window.location.search); }
  };
  function hesapDugmesi() {
    var ara = byId("arama-ac"); if (!ara) { return; }
    var d = byId("hesap-ac"), h = hOku();
    if (!d) { d = el("a", { class: "ikon-dugme ust__hesap", id: "hesap-ac" }); ara.insertAdjacentElement("afterend", d); }
    d.href = h ? "hesap.html" : hesap.girisAdresi();
    d.setAttribute("aria-label", h ? "Hesabım: " + h.ad : "Giriş yap ya da üye ol");
    var bas = h ? (h.ad || "?").trim().split(/\s+/).map(function (x) { return x.charAt(0); }).join("").slice(0, 2).toLocaleUpperCase("tr") : "";
    d.replaceChildren(h ? el("span", { class: "ust__hesap-harf", "aria-hidden": "true", text: bas }) : el("span", { class: "ikon" }, [ikon("kisi")]), el("span", { class: "ikon-dugme__ad", text: h ? "Hesabım" : "Giriş" }));
    d.classList.toggle("ust__hesap--uye", !!h);
    if (SAYFA === "giris" || SAYFA === "hesap") { d.setAttribute("aria-current", "page"); }
  }
  hesapDugmesi();
  window.addEventListener("storage", function (e) { if (e.key === HESAP_ANAHTAR) { hesapDugmesi(); } });
  window.addEventListener("pageshow", hesapDugmesi);
  window.MM = { hesap: hesap, D: D, SAYFA: SAYFA, el: el, ikon: ikon, byId: byId, fill: fill, link: link, bag: bag, adres: adres, slug: slug, norm: norm, sayi: sayi, iki: iki, foto: foto, meta: meta, okunma: okunma, kisaSayi: kisaSayi, medyaKose: medyaKose, haberKart: haberKart, haberBag: haberBag, tumHaberler: tumHaberler, kayanKur: kayanKur, gunFarki: gunFarki, sayarakYaz: sayarakYaz, gorununce: gorununce, degisimDugumu: degisimDugumu, dalga: dalga, baglantilar: baglantilar, fuar: fuarAyarla, azHareket: azHareket };

  /* Bölüm geçişleri: kaydırdıkça yumuşak giriş. Hareket azaltma tercihinde kapalıdır. */
  var azalt = azHareket;
  if (!azalt && "IntersectionObserver" in window) {
    document.documentElement.classList.add("hareketli");
    var gozcu = new IntersectionObserver(function (kayitlar) {
      kayitlar.forEach(function (k) {
        if (!k.isIntersecting) { return; }
        /* Yana kayan sıralarda ekran dışındaki kardeşler de birlikte görünür olur; kaydırınca boş kart çıkmaz */
        var es = k.target.parentNode ? k.target.parentNode.children : [k.target];
        Array.prototype.forEach.call(es, function (n) { if (n.classList.contains("giris")) { n.classList.add("gorundu"); gozcu.unobserve(n); } });
        k.target.classList.add("gorundu"); gozcu.unobserve(k.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    var girisler = document.querySelectorAll(".bolum__bas, .izgara > *, .haber-pano, .vitrin-hangar, .akis, .gosterge, .harita, .veri__yan, .borsa-seridi__liste, .etkinlik-pano, .ozet5 > *, .pk > *, .firmalar > *, .dosyalar > *, .adimlar > *, .kimlik > *, .bulten > *");
    girisler.forEach(function (n, i) {
      n.classList.add("giris");
      n.style.transitionDelay = (i % 6) * 60 + "ms";
      gozcu.observe(n);
    });
    /* Güvence: gözlemci kaçırırsa, ekrana girmiş her öğe kaydırmada görünür yapılır */
    window.addEventListener("scroll", function () {
      document.querySelectorAll(".giris:not(.gorundu)").forEach(function (n) { if (n.getBoundingClientRect().top < window.innerHeight * 0.98) { n.classList.add("gorundu"); } });
    }, { passive: true });
  }
})();
