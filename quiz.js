/* Que colagista você é? — Rita Pires Collage
   Página simples, sem cadastro e sem servidor. Textos em dados.js. */
(function () {
  "use strict";

  var D = window.QUIZ;
  var LANGS = ["pt", "es", "en"];
  var LANG_NAMES = { pt: "Português", es: "Español", en: "English" };
  var SLUG = { A: "arquiteta", P: "provocadora", S: "sonhadora", G: "guardia", R: "rasgadora", V: "poeta" };
  var ORDER = ["A", "P", "S", "G", "R", "V"];
  var ART_QUESTIONS = [0, 2, 4, 5, 7]; /* perguntas 1, 3, 5, 6 e 8 */
  var INSTAGRAM = "https://www.instagram.com/ritapirescollage";
  var VECTEEZY = "https://www.vecteezy.com";

  var app = document.getElementById("tela");
  var navIdiomas = document.getElementById("idiomas");
  var rodape = document.getElementById("rodape");
  var toastEl = document.getElementById("toast");

  /* ---------- utilidades ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function fmt(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>"); }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function rnd(min, max) { return (Math.random() * (max - min) + min).toFixed(2); }
  function browserLang() {
    var l = (navigator.language || "pt").slice(0, 2).toLowerCase();
    return LANGS.indexOf(l) >= 0 ? l : "pt";
  }
  function urlLang() {
    try {
      var l = new URLSearchParams(location.search).get("lang");
      return LANGS.indexOf(l) >= 0 ? l : null;
    } catch (e) { return null; }
  }
  var toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("on"); }, 2600);
  }

  /* ---------- estado ---------- */
  var fromUrl = urlLang();
  var state = {
    lang: fromUrl || browserLang(),
    stage: fromUrl ? "cover" : "language",
    q: 0,
    answers: [],
    orders: {},
    tieProfiles: [],
    tieOrder: [],
    primary: null,
    other: null
  };

  function T() { return D[state.lang]; }

  /* ---------- pontuação ---------- */
  function scores() {
    var s = { A: 0, P: 0, S: 0, G: 0, R: 0, V: 0 };
    state.answers.forEach(function (a) { if (a) s[a]++; });
    return s;
  }
  function lastIndex(p) {
    var idx = -1;
    state.answers.forEach(function (a, i) { if (a === p) idx = i; });
    return idx;
  }
  function pickOther(primary) {
    var s = scores();
    var best = null;
    ORDER.forEach(function (p) {
      if (p === primary) return;
      if (best === null) { best = p; return; }
      if (s[p] > s[best] || (s[p] === s[best] && lastIndex(p) > lastIndex(best))) best = p;
    });
    return best;
  }
  function finish() {
    var s = scores();
    var max = Math.max.apply(null, ORDER.map(function (p) { return s[p]; }));
    var top = ORDER.filter(function (p) { return s[p] === max; });
    if (top.length === 1) {
      state.primary = top[0];
      state.other = pickOther(top[0]);
      go("result");
    } else {
      state.tieProfiles = top;
      state.tieOrder = shuffle(top);
      go("tie");
    }
  }
  function chooseTie(p) {
    state.primary = p;
    state.other = pickOther(p);
    go("result");
  }

  /* ---------- navegação ---------- */
  function go(stage) {
    state.stage = stage;
    render();
    window.scrollTo(0, 0);
  }
  function restart() {
    state.answers = []; state.orders = {}; state.q = 0;
    state.primary = null; state.other = null; state.tieProfiles = []; state.tieOrder = [];
    go("cover");
  }
  function setLang(l) {
    state.lang = l;
    if (state.stage === "language") state.stage = "cover";
    render();
  }

  /* ---------- peças ---------- */
  function fita(cls, n) { return '<img class="fita ' + cls + '" src="img/fita-' + n + '.png" alt="">'; }
  function foto(src, legenda, extra) {
    return '<figure class="foto ' + (extra || "") + '">' + fita("a", 1) + fita("b", 2) +
      '<img class="arte" src="img/' + src + '" alt="">' +
      (legenda ? "<figcaption>" + esc(legenda) + "</figcaption>" : "") + "</figure>";
  }
  function entra(i, extra) { return ' class="entra ' + (extra || "") + '" style="--i:' + i + '"'; }

  var TESOURA = '<svg class="tesoura" viewBox="0 0 34 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' +
    '<circle cx="6" cy="6" r="4"/><circle cx="6" cy="20" r="4"/><path d="M9 8 L32 19"/><path d="M9 18 L32 7"/></svg>';

  /* ---------- telas ---------- */
  function viewLanguage() {
    var bl = browserLang();
    return '<section class="tela tela-idioma">' + LANGS.map(function (l, i) {
      return '<button class="botao ' + (l === bl ? "destaque" : "") + ' entra" style="--i:' + i + '" data-lang="' + l + '">' + LANG_NAMES[l] + "</button>";
    }).join("") + "</section>";
  }

  function viewCover() {
    var t = T();
    return '<section class="tela cover">' +
      '<div class="entra" style="--i:0">' + foto("capa.jpg", "", "") + "</div>" +
      '<h1 class="titulo entra" style="--i:2">' + esc(t.title) + "</h1>" +
      '<p class="subtitulo entra" style="--i:3">' + esc(t.subtitle) + "</p>" +
      '<button class="botao entra" style="--i:4;margin-left:0" data-act="start">' + esc(t.buttons[0]) + " &rarr;</button>" +
      '</section>';
  }

  function viewQuestion() {
    var t = T(), q = state.q, Q = t.questions[q];
    if (!state.orders[q]) state.orders[q] = shuffle(Q.opts.map(function (o) { return o[0]; }));
    var txt = {}; Q.opts.forEach(function (o) { txt[o[0]] = o[1]; });
    var chosen = state.answers[q];
    var pct = q / 8;
    var left = (6 + pct * 88).toFixed(1);
    var label = t.ui["Progresso"].replace("{n}", q + 1);
    var arte = ART_QUESTIONS.indexOf(q) >= 0 ? foto("pergunta-" + (q + 1) + ".jpg", "", q % 2 ? "inclina-d" : "") : "";
    return '<section class="tela pergunta">' +
      '<div class="progresso"><p class="rotulo">' + esc(label) + '</p><div class="trilho" aria-hidden="true">' +
      '<span class="linha-feita" style="width:' + left + '%"></span><span class="linha-falta" style="width:' + (100 - left) + '%"></span>' +
      '<span class="tesoura-box" style="position:absolute;left:' + left + '%;top:0">' + TESOURA.replace("<svg ", '<svg style="position:absolute;left:-17px;top:4px" ') + "</span></div></div>" +
      arte +
      '<h2 class="entra" style="--i:1">' + esc(Q.q) + "</h2>" +
      '<ul class="opcoes">' + state.orders[q].map(function (k, i) {
        return '<li class="entra' + (i % 2 ? "" : " da-esquerda") + '" style="--i:' + (i + 2) + '"><button class="opcao' + (chosen === k ? " escolhida" : "") + '" data-k="' + k + '">' +
          '<img class="fita-op" src="img/fita-' + ((i % 2) + 1) + '.png" alt="">' + esc(txt[k]) + "</button></li>";
      }).join("") + "</ul>" +
      '<div class="voltar fora-papel"><button class="link" data-act="back">&larr; ' + esc(t.buttons[2]) + "</button></div></section>";
  }

  function viewTie() {
    var t = T(), Q = t.tie;
    var txt = {}; Q.opts.forEach(function (o) { txt[o[0]] = o[1]; });
    return '<section class="tela pergunta">' +
      '<h2 class="entra" style="--i:0;margin-top:30px">' + esc(Q.q) + "</h2>" +
      '<ul class="opcoes">' + state.tieOrder.map(function (k, i) {
        return '<li class="entra' + (i % 2 ? "" : " da-esquerda") + '" style="--i:' + (i + 1) + '"><button class="opcao" data-tie="' + k + '">' +
          '<img class="fita-op" src="img/fita-' + ((i % 2) + 1) + '.png" alt="">' + esc(txt[k]) + "</button></li>";
      }).join("") + "</ul>" +
      '<div class="voltar fora-papel"><button class="link" data-act="back-tie">&larr; ' + esc(t.buttons[2]) + "</button></div></section>";
  }

  function viewResult() {
    var t = T(), p = t.profiles[state.primary], o = t.other[state.other];
    var slug = SLUG[state.primary];
    var names = p.names;
    var nameHtml = '<h2 class="perfil-nome">' + esc(names[0]) + "</h2>" +
      (names[1] ? '<div class="perfil-nome2">' + esc(names[1]) + "</div>" : "");
    return '<section class="tela resultado">' +
      '<img class="faixa entra da-esquerda" style="--i:0" src="img/faixa-' + slug + '.jpg" alt="">' +
      '<div class="entra" style="--i:1;margin-top:22px">' + foto("resultado-" + slug + ".jpg", t.ui["Legenda das artes"]) + "</div>" +
      '<div class="papel rasgado entra" style="--i:3">' +
        nameHtml +
        '<p class="frase">' + esc(p.phrase) + "</p>" +
        '<h3 class="sec">' + esc(t.labels[0]) + "</h3>" + p.who.map(function (x) { return "<p>" + fmt(x) + "</p>"; }).join("") +
        '<h3 class="sec">' + esc(t.labels[1]) + "</h3><p>" + fmt(p.strength) + "</p>" +
        '<h3 class="sec">' + esc(t.labels[2]) + "</h3><p>" + fmt(p.shadow) + "</p>" +
        '<hr class="pontilhado">' +
        '<h3 class="sec">' + esc(t.labels[3]) + "</h3>" +
        '<h3 class="outro">' + esc(o.name) + " &middot; " + esc(o.tag) + "</h3><p>" + fmt(o.body) + "</p>" +
        '<hr class="pontilhado">' +
        '<p class="aviso">' + esc(t.preview) + "</p>" +
      "</div>" +
      '<div class="botoes entra" style="--i:5">' +
        '<button class="botao" data-act="kit">' + esc(t.buttons[3]) + "</button>" +
        '<button class="botao papel-btn" data-act="share">' + esc(t.buttons[4]) + "</button>" +
        '<button class="link" data-act="restart">' + esc(t.buttons[5]) + "</button>" +
      "</div></section>";
  }

  function viewDownload() {
    var t = T(), slug = SLUG[state.primary];
    var href = "kits/kit-" + slug + "-ritapirescollage.zip";
    return '<section class="tela download">' +
      '<div class="papel rasgado entra" style="--i:0">' +
        "<h2>" + esc(t.ui["Sucesso"]) + "</h2>" +
        '<a class="botao" style="text-decoration:none;display:flex;align-items:center;justify-content:center;text-align:center" href="' + href + '" download>' + esc(t.ui["Botão do formulário"]) + "</a>" +
        '<div class="nota-cel"><p>' + fmt(t.ui["No celular"]) + "</p></div>" +
        '<button class="botao papel-btn" style="margin-top:22px" data-act="share">' + esc(t.buttons[4]) + "</button>" +
      "</div>" +
      '<div class="voltar fora-papel"><button class="link" data-act="back-result">&larr; ' + esc(t.buttons[2]) + "</button></div></section>";
  }

  /* ---------- rodapé e topo ---------- */
  function renderChrome() {
    var t = T();
    navIdiomas.innerHTML = LANGS.map(function (l) {
      return '<button data-lang="' + l + '" aria-pressed="' + (l === state.lang) + '" aria-label="' + LANG_NAMES[l] + '">' + l.toUpperCase() + "</button>";
    }).join("");
    rodape.innerHTML = '<div class="linha"><a class="insta" href="' + INSTAGRAM + '" target="_blank" rel="noopener noreferrer">@ritapirescollage</a></div>' +
      '<p class="credito"><a href="' + VECTEEZY + '" target="_blank" rel="noopener noreferrer">' + esc(t.ui["Crédito no rodapé"]) + "</a></p>" +
      (t.transNote ? '<p class="traducao">' + esc(t.transNote) + "</p>" : "");
    document.documentElement.lang = state.lang;
    document.title = t.title + " — Rita Pires Collage";
    var d = document.querySelector('meta[name="description"]');
    if (d) d.setAttribute("content", t.subtitle);
    var ot = document.querySelector('meta[property="og:title"]');
    if (ot) ot.setAttribute("content", t.title);
    var od = document.querySelector('meta[property="og:description"]');
    if (od) od.setAttribute("content", t.subtitle);
    try {
      if (history.replaceState && state.stage !== "language") {
        history.replaceState(null, "", "?lang=" + state.lang);
      }
    } catch (e) { /* sem problema */ }
  }

  function render() {
    var views = { language: viewLanguage, cover: viewCover, question: viewQuestion, tie: viewTie, result: viewResult, download: viewDownload };
    var tema = (state.stage === "result" || state.stage === "download") && state.primary ? SLUG[state.primary] : "";
    document.body.setAttribute("data-tema", tema);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", { arquiteta: "#D9C29A", provocadora: "#A8392F", sonhadora: "#A9B3A5", guardia: "#2F4F6B", rasgadora: "#F4DFA8", poeta: "#232019" }[tema] || "#EFE9D8");
    app.innerHTML = views[state.stage]();
    /* pequenas inclinações variadas em cada tela */
    var figs = app.querySelectorAll(".foto");
    for (var i = 0; i < figs.length; i++) figs[i].style.transform = "rotate(" + rnd(-1.8, 1.8) + "deg)";
    renderChrome();
  }

  /* ---------- compartilhar ---------- */
  function shareText() {
    var t = T(), names = t.profiles[state.primary].names.join(" / ");
    var link = location.href.split("#")[0].split("?")[0] + "?lang=" + state.lang;
    return { text: t.ui["Texto de compartilhamento"].replace("{nome}", names).replace("{link}", link), url: link };
  }
  function share() {
    var s = shareText(), t = T();
    var toque = window.matchMedia && matchMedia("(pointer: coarse)").matches;
    if (navigator.share && toque) {
      navigator.share({ text: s.text }).catch(function () { /* cancelado */ });
      return;
    }
    function ok() { toast(t.ui["Texto copiado"]); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(s.text).then(ok, fallback);
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = s.text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); ok(); } catch (e) { /* nada */ }
      document.body.removeChild(ta);
    }
  }

  /* ---------- eventos ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button, a");
    if (!b) return;
    if (b.dataset.lang) { setLang(b.dataset.lang); return; }
    if (b.dataset.k) {
      var q = state.q;
      b.classList.add("escolhida");
      var btns = app.querySelectorAll(".opcao");
      for (var i = 0; i < btns.length; i++) btns[i].disabled = true;
      state.answers[q] = b.dataset.k;
      setTimeout(function () {
        if (q < 8) { state.q = q + 1; go("question"); } else { finish(); }
      }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 80 : 420);
      return;
    }
    if (b.dataset.tie) {
      var k = b.dataset.tie;
      b.classList.add("escolhida");
      var bs = app.querySelectorAll(".opcao");
      for (var j = 0; j < bs.length; j++) bs[j].disabled = true;
      setTimeout(function () { chooseTie(k); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 80 : 420);
      return;
    }
    switch (b.dataset.act) {
      case "start": state.q = 0; go("question"); break;
      case "back":
        if (state.q === 0) go("cover"); else { state.q--; go("question"); }
        break;
      case "back-tie": state.q = 8; go("question"); break;
      case "kit": go("download"); break;
      case "back-result": go("result"); break;
      case "share": share(); break;
      case "restart": restart(); break;
    }
  });

  render();
})();
