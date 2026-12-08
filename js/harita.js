/* Nokta dokulu dünya haritası. Kara maskesi 5 derecelik ızgaradır: şematik bir görünümdür, sınır veya ölçek bilgisi taşımaz.
   Her satır: [enlem, [boylamBaşlangıç, boylamBitiş], ...]. İşaretler enlem/boylamla verilir. */
(function () {
  "use strict";
  var KARA = [
    [75, [-120, -80], [-60, -20], [90, 110]],
    [70, [-165, -140], [-135, -80], [-55, -22], [20, 180]],
    [65, [-165, -65], [-52, -38], [-22, -18], [10, 180]],
    [60, [-165, -140], [-135, -95], [-78, -62], [-48, -44], [5, 165]],
    [55, [-162, -156], [-130, -88], [-78, -60], [-6, 0], [8, 140], [156, 162]],
    [50, [-127, -55], [-5, 1], [5, 140]],
    [45, [-124, -65], [-1, 28], [35, 47], [55, 135], [141, 144]],
    [40, [-124, -74], [-9, 3], [14, 18], [20, 48], [54, 126], [139, 141]],
    [35, [-120, -76], [-6, 10], [36, 120], [126, 128], [132, 140]],
    [30, [-115, -82], [-10, 33], [35, 48], [51, 122]],
    [25, [-110, -97], [-81, -80], [-15, 35], [37, 57], [62, 120]],
    [20, [-105, -87], [-80, -75], [-17, 37], [41, 57], [70, 87], [93, 108]],
    [15, [-92, -84], [-17, 40], [43, 52], [74, 80], [98, 109], [120, 124]],
    [10, [-85, -78], [-75, -61], [-14, 51], [76, 79], [99, 108], [122, 126]],
    [5, [-77, -52], [-9, 48], [96, 103], [110, 118]],
    [0, [-80, -50], [9, 43], [100, 104], [109, 117], [120, 123]],
    [-5, [-81, -35], [12, 40], [103, 106], [119, 121], [132, 150]],
    [-10, [-78, -36], [13, 40], [106, 114], [124, 126], [132, 136], [142, 148]],
    [-15, [-76, -39], [12, 40], [46, 50], [124, 145]],
    [-20, [-70, -40], [13, 35], [44, 49], [115, 148]],
    [-25, [-70, -48], [15, 33], [44, 46], [113, 153]],
    [-30, [-71, -50], [17, 31], [115, 153]],
    [-35, [-72, -57], [19, 25], [116, 118], [137, 150]],
    [-40, [-73, -62], [145, 147], [174, 176]],
    [-45, [-73, -66], [168, 171]],
    [-50, [-74, -68]],
    [-55, [-70, -66]]
  ];
  var NS = "http://www.w3.org/2000/svg";
  var ADIM = 5, OLCEK = 2.6, UST = 75;
  function x(boylam) { return (boylam + 180) / ADIM * OLCEK * 2 + OLCEK; }
  function y(enlem) { return (UST - enlem) / ADIM * OLCEK * 2 + OLCEK; }
  function svg(tag, attrs) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }
  function sinif(durum) { return String(durum).toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ç/g, "c"); }
  /* İşaret düğümü: tıklanır, üstüne gelinir, klavyeyle seçilir */
  function dugum(kok, i, sira, cx, cy, sec, r) {
    var g = svg("g", { class: "harita__isaret harita__isaret--" + sinif(i.durum), tabindex: "0", role: "button", "aria-label": i.ad + ", " + i.bolge + ", " + i.durum });
    g.appendChild(svg("circle", { cx: cx.toFixed(1), cy: cy.toFixed(1), r: (r * 2.2).toFixed(1), class: "harita__hale" }));
    g.appendChild(svg("circle", { cx: cx.toFixed(1), cy: cy.toFixed(1), r: r.toFixed(1), class: "harita__nokta" }));
    function etkin() { sec(sira); }
    g.addEventListener("click", etkin);
    g.addEventListener("mouseenter", etkin);
    g.addEventListener("focus", etkin);
    g.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); etkin(); } });
    kok.appendChild(g);
    return g;
  }
  function secici(dugumler, hatlar) {
    return function isaretle(sira) {
      dugumler.forEach(function (d, k) { d.classList.toggle("harita__isaret--secili", k === sira); });
      hatlar.forEach(function (h) { if (h) { h.classList.remove("harita__hat--secili"); } });
      if (hatlar[sira]) { hatlar[sira].classList.add("harita__hat--secili"); }
    };
  }
  function yazi(kok, x0, y0, metin, cls, hiza) {
    var t = svg("text", { x: x0.toFixed(1), y: y0.toFixed(1), class: cls });
    if (hiza) { t.setAttribute("text-anchor", hiza); }
    t.textContent = metin;
    kok.appendChild(t);
    return t;
  }

  /* A. Türkiye merkezli yaylar: harita Türkiye ortada kalacak biçimde kaydırılır */
  function yayCiz(host, isaretler, sec, merkez) {
    function xs(boylam) { return x(((boylam - merkez.boylam + 540) % 360) - 180); }
    var gen = x(180) + OLCEK, yuk = y(-55) + OLCEK;
    var kok = svg("svg", { viewBox: "0 0 " + gen + " " + yuk, class: "harita__svg harita__svg--yay", role: "img", "aria-label": "Türkiye merkezli şematik dünya haritası; Türkiye'den çıkan hatlar ve işaretli kayıtlar listede yazılıdır." });
    var kara = svg("g", { class: "harita__kara" });
    KARA.forEach(function (satir) {
      satir.slice(1).forEach(function (a) {
        for (var b = a[0]; b <= a[1]; b += ADIM) {
          var bb = Math.round(b / ADIM) * ADIM;
          var tr = satir[0] >= 35 && satir[0] <= 40 && bb >= 25 && bb <= 45;
          var c = svg("circle", { cx: xs(bb).toFixed(1), cy: y(satir[0]).toFixed(1), r: (OLCEK * (tr ? 0.95 : 0.78)).toFixed(2) });
          if (tr) { c.setAttribute("class", "harita__kara-tr"); }
          kara.appendChild(c);
        }
      });
    });
    kok.appendChild(kara);
    var mx = xs(merkez.boylam), my = y(merkez.enlem), hatlar = [];
    isaretler.forEach(function (i) {
      var px = xs(i.boylam), py = y(i.enlem), ox = (mx + px) / 2, oy = Math.min(my, py) - Math.abs(px - mx) * 0.28 - 6;
      var d = "M" + mx.toFixed(1) + " " + my.toFixed(1) + " Q" + ox.toFixed(1) + " " + oy.toFixed(1) + " " + px.toFixed(1) + " " + py.toFixed(1);
      var hat = svg("path", { d: d, class: "harita__hat harita__hat--" + sinif(i.durum), pathLength: "100" });
      kok.appendChild(hat); hatlar.push(hat);
      kok.appendChild(svg("path", { d: d, class: "harita__akis harita__hat--" + sinif(i.durum), pathLength: "100" }));
    });
    var dugumler = isaretler.map(function (i, sira) { return dugum(kok, i, sira, xs(i.boylam), y(i.enlem), sec, OLCEK * 1.1); });
    var m = svg("g", { class: "harita__merkez" });
    m.appendChild(svg("circle", { cx: mx.toFixed(1), cy: my.toFixed(1), r: OLCEK * 5, class: "harita__merkez-hale harita__merkez-hale--gec" }));
    m.appendChild(svg("circle", { cx: mx.toFixed(1), cy: my.toFixed(1), r: OLCEK * 3.2, class: "harita__merkez-hale" }));
    m.appendChild(svg("circle", { cx: mx.toFixed(1), cy: my.toFixed(1), r: OLCEK * 1.7, class: "harita__merkez-nokta" }));
    kok.appendChild(m);
    yazi(kok, mx, my - OLCEK * 4, merkez.ad, "harita__merkez-ad", "middle");
    host.appendChild(kok);
    return secici(dugumler, hatlar);
  }

  /* B. Radar: Türkiye merkezde; her kayıt yönüne ve uzaklığına göre yerleşir */
  function rad(d) { return d * Math.PI / 180; }
  function uzaklik(a, b) {
    var dE = rad(b.enlem - a.enlem), dB = rad(b.boylam - a.boylam);
    var s = Math.sin(dE / 2) * Math.sin(dE / 2) + Math.cos(rad(a.enlem)) * Math.cos(rad(b.enlem)) * Math.sin(dB / 2) * Math.sin(dB / 2);
    return 6371 * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
  }
  function yon(a, b) {
    var dB = rad(b.boylam - a.boylam);
    return Math.atan2(Math.sin(dB) * Math.cos(rad(b.enlem)), Math.cos(rad(a.enlem)) * Math.sin(rad(b.enlem)) - Math.sin(rad(a.enlem)) * Math.cos(rad(b.enlem)) * Math.cos(dB));
  }
  function radarCiz(host, isaretler, sec, merkez) {
    var dar = host.clientWidth < 560, W = dar ? 320 : 560, H = 250, cx = W / 2, cy = H / 2, R = 108, EN = 12500;
    function r(km) { return Math.sqrt(Math.min(km, EN) / EN) * R; }
    var kok = svg("svg", { viewBox: "0 0 " + W + " " + H, class: "harita__svg harita__svg--radar", role: "img", "aria-label": "Radar görünümü; Türkiye merkezde, kayıtlar yönüne ve uzaklığına göre yerleşir. Kayıtlar listede yazılıdır." });
    [1000, 4000, 8000, 12500].forEach(function (km) {
      kok.appendChild(svg("circle", { cx: cx, cy: cy, r: r(km).toFixed(1), class: "harita__halka" }));
      yazi(kok, cx + 3, cy - r(km) + 9, km.toLocaleString("tr-TR") + " km", "harita__olcek");
    });
    for (var a = 0; a < 360; a += 30) {
      var s = Math.sin(rad(a)), c = Math.cos(rad(a)), ic = a % 90 === 0 ? 0 : R - 6;
      kok.appendChild(svg("line", { x1: (cx + s * ic).toFixed(1), y1: (cy - c * ic).toFixed(1), x2: (cx + s * R).toFixed(1), y2: (cy - c * R).toFixed(1), class: "harita__halka" }));
    }
    [["K", 0, -1], ["D", 1, 0], ["G", 0, 1], ["B", -1, 0]].forEach(function (p) { yazi(kok, cx + p[1] * (R + 9), cy + p[2] * (R + 9) + 3.5, p[0], "harita__pusula", "middle"); });
    var tarama = svg("g", { class: "harita__tarama" });
    tarama.style.transformOrigin = cx + "px " + cy + "px";
    [[40, "1"], [26, "2"], [12, "3"]].forEach(function (k) {
      var u = rad(-k[0]);
      tarama.appendChild(svg("path", { d: "M" + cx + " " + cy + " L" + cx + " " + (cy - R) + " A" + R + " " + R + " 0 0 0 " + (cx + Math.sin(u) * R).toFixed(1) + " " + (cy - Math.cos(u) * R).toFixed(1) + " Z", class: "harita__tarama-dilim harita__tarama-dilim--" + k[1] }));
    });
    kok.appendChild(tarama);
    var hatlar = [], yerler = isaretler.map(function (i) {
      var rr = r(uzaklik(merkez, i)), b = yon(merkez, i), px = cx + Math.sin(b) * rr, py = cy - Math.cos(b) * rr;
      var hat = svg("path", { d: "M" + cx + " " + cy + " L" + px.toFixed(1) + " " + py.toFixed(1), class: "harita__hat harita__hat--" + sinif(i.durum), pathLength: "100" });
      kok.appendChild(hat); hatlar.push(hat);
      return [px, py];
    });
    var dugumler = isaretler.map(function (i, sira) {
      var g = dugum(kok, i, sira, yerler[sira][0], yerler[sira][1], sec, 4);
      var sagda = yerler[sira][0] >= cx;
      var t = svg("text", { x: (yerler[sira][0] + (sagda ? 8 : -8)).toFixed(1), y: (yerler[sira][1] + 3).toFixed(1), class: "harita__etiket", "text-anchor": sagda ? "start" : "end" });
      t.textContent = dar ? i.bolge : i.bolge + ", " + (Math.round(uzaklik(merkez, i) / 100) * 100).toLocaleString("tr-TR") + " km";
      g.appendChild(t);
      return g;
    });
    var m = svg("g", { class: "harita__merkez" });
    m.appendChild(svg("circle", { cx: cx, cy: cy, r: 11, class: "harita__merkez-hale" }));
    m.appendChild(svg("circle", { cx: cx, cy: cy, r: 5, class: "harita__merkez-nokta" }));
    kok.appendChild(m);
    yazi(kok, cx, cy + 20, merkez.ad, "harita__merkez-ad harita__merkez-ad--buyuk", "middle");
    host.appendChild(kok);
    return secici(dugumler, hatlar);
  }

  /* C. Bölge panosu: solda Türkiye, sağda bölgeler; bant kalınlığı kayıt sayısını gösterir */
  /* Türkiye dış hattı (boylam, enlem): şematik çizim, resmî sınır verisi değildir */
  var TR = [[26.05, 40.72], [26.36, 41.25], [26.6, 41.35], [26.33, 41.71], [26.57, 41.93], [27.07, 42.09], [27.56, 41.95], [28.03, 41.98], [28.2, 41.55], [28.6, 41.36], [29.1, 41.23], [29.9, 41.14], [30.3, 41.2], [31.4, 41.32], [32, 41.6], [32.3, 41.73], [33.3, 42.02], [34.3, 41.95], [34.9, 42.1], [35.15, 42.03], [35.25, 41.72], [35.95, 41.73], [36.35, 41.28], [36.65, 41.38], [37, 41.2], [37.3, 41.13], [38.4, 40.92], [39.7, 41], [40.5, 41.05], [41.3, 41.4], [41.55, 41.52], [42.5, 41.44], [42.85, 41.58], [43.45, 41.12], [43.75, 40.74], [43.6, 40.3], [44, 40.02], [44.8, 39.72], [44.4, 39.4], [44.05, 39.38], [44.4, 38.4], [44.3, 37.98], [44.6, 37.72], [44.8, 37.2], [44.3, 37], [43.9, 37.25], [42.8, 37.35], [42.35, 37.1], [41.2, 37.08], [40.2, 36.9], [39.2, 36.67], [38.2, 36.9], [37.4, 36.65], [36.7, 36.8], [36.65, 36.25], [36.4, 36.2], [36.15, 35.82], [35.92, 35.93], [35.97, 36.3], [36.2, 36.6], [35.6, 36.57], [35.35, 36.55], [34.65, 36.8], [33.95, 36.22], [33.65, 36.15], [32.8, 36.02], [32.3, 36.2], [32, 36.55], [31, 36.85], [30.6, 36.8], [30.4, 36.25], [29.65, 36.12], [29.1, 36.7], [28.4, 36.75], [28.25, 36.85], [27.35, 36.68], [28, 37.02], [27.25, 37], [27.6, 37.25], [27.2, 37.4], [27.25, 37.95], [26.75, 38.2], [26.3, 38.3], [26.4, 38.65], [27.1, 38.45], [26.75, 38.7], [26.9, 39.1], [26.6, 39.3], [26.95, 39.55], [26.07, 39.48], [26.17, 40], [26.4, 40.15], [26.75, 40.4], [27.3, 40.42], [27.9, 40.5], [28, 40.36], [29, 40.38], [29.15, 40.65], [29.9, 40.72], [29.3, 40.8], [29, 41.02], [28.6, 40.97], [28, 41.03], [27.5, 40.97], [27, 40.6], [26.7, 40.42], [26.2, 40.07], [26.3, 40.3], [26.8, 40.62]];
  var dokuNo = 0;
  function bolgeCiz(host, isaretler, sec, merkez) {
    var dar = host.clientWidth < 560, W = dar ? 320 : 560, H = 250;
    var olc = dar ? 6.6 : 11.8, solX = dar ? 6 : 20, orta = H / 2;
    function px(b) { return solX + (b - 26) * olc; }
    function py(e) { return orta + (39 - e) * olc * 1.28; }
    var kok = svg("svg", { viewBox: "0 0 " + W + " " + H, class: "harita__svg harita__svg--bolge", role: "img", "aria-label": "Bölge panosu; Türkiye'den bölgelere giden bantların kalınlığı kayıt sayısını gösterir. Kayıtlar listede yazılıdır." });
    var bolgeler = [];
    isaretler.forEach(function (i, sira) {
      var b = bolgeler.filter(function (k) { return k.ad === i.bolge; })[0];
      if (!b) { b = { ad: i.bolge, kayitlar: [] }; bolgeler.push(b); }
      b.kayitlar.push(sira);
    });
    var doku = "tr-doku-" + (dokuNo += 1), tanim = svg("defs", {}), desen = svg("pattern", { id: doku, width: 4, height: 4, patternUnits: "userSpaceOnUse" });
    desen.appendChild(svg("circle", { cx: 2, cy: 2, r: 1.15, class: "harita__ulke-nokta" }));
    tanim.appendChild(desen); kok.appendChild(tanim);
    var d = TR.map(function (p, k) { return (k ? "L" : "M") + px(p[0]).toFixed(1) + " " + py(p[1]).toFixed(1); }).join(" ") + " Z";
    kok.appendChild(svg("path", { d: d, class: "harita__ulke-zemin" }));
    var dolgu = svg("path", { d: d, class: "harita__ulke-doku" });
    dolgu.style.fill = "url(#" + doku + ")";
    kok.appendChild(dolgu);
    kok.appendChild(svg("path", { d: d, class: "harita__ulke" }));
    var mx = px(32.85), my = py(39.93), satirX = dar ? 204 : 372, ara = (H - 40) / Math.max(1, bolgeler.length - 1);
    var hatlar = [], dugumler = [];
    bolgeler.forEach(function (b, n) {
      var sy = 20 + n * ara, kalin = 2 + b.kayitlar.length * 3, ox = (px(45) + satirX) / 2;
      var bant = svg("path", { d: "M" + mx.toFixed(1) + " " + my.toFixed(1) + " C" + ox.toFixed(1) + " " + my.toFixed(1) + " " + ox.toFixed(1) + " " + sy.toFixed(1) + " " + (satirX - 6) + " " + sy.toFixed(1), class: "harita__hat harita__bant", pathLength: "100" });
      bant.style.strokeWidth = kalin + "px";
      kok.appendChild(bant);
      kok.appendChild(svg("path", { d: bant.getAttribute("d"), class: "harita__akis harita__akis--bant", pathLength: "100" }));
      yazi(kok, satirX + 2, sy - 2, b.ad, "harita__bolge-ad");
      yazi(kok, W - 6, sy - 2, b.kayitlar.length + " kayıt", "harita__olcek", "end");
      b.kayitlar.forEach(function (sira, k) {
        hatlar[sira] = bant;
        dugumler[sira] = dugum(kok, isaretler[sira], sira, satirX + 7 + k * 15, sy + 10, sec, 4);
      });
    });
    var m = svg("g", { class: "harita__merkez" });
    m.appendChild(svg("circle", { cx: mx.toFixed(1), cy: my.toFixed(1), r: 10, class: "harita__merkez-hale" }));
    m.appendChild(svg("circle", { cx: mx.toFixed(1), cy: my.toFixed(1), r: 4, class: "harita__merkez-nokta" }));
    kok.appendChild(m);
    yazi(kok, px(35.5), py(35.8) + 16, merkez.ad, "harita__merkez-ad harita__merkez-ad--buyuk", "middle");
    host.appendChild(kok);
    return secici(dugumler, hatlar);
  }

  function ciz(host, isaretler, sec, merkez, tur) {
    host.replaceChildren();
    return (tur === "radar" ? radarCiz : tur === "bolge" ? bolgeCiz : yayCiz)(host, isaretler, sec, merkez);
  }
  window.MM_HARITA = { ciz: ciz };
})();
