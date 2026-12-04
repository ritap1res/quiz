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
    toastTimer = setTimeout(function () { toastEl.classList.remove("on"); }, 5500);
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
        '<button class="botao papel-btn" data-act="share">' + esc(t.buttons[4]) + "</button>" + shareHint() +
        '<button class="link" data-act="restart">' + esc(t.buttons[5]) + "</button>" +
      "</div></section>";
  }

  var EXTRA = {
    pt: { cta: "Venha descobrir o seu.", bio: "Link na bio de @ritapirescollage", dica: "No computador, o botão baixa a imagem do seu resultado e copia o texto. É só postar no Instagram e colar a legenda.", feito: "Imagem baixada e texto copiado. Poste a imagem no Instagram e cole o texto na legenda." },
    es: { cta: "Ven a descubrir el tuyo.", bio: "Link en la bio de @ritapirescollage", dica: "En el ordenador, el botón descarga la imagen de tu resultado y copia el texto. Solo súbela a Instagram y pega el texto.", feito: "Imagen descargada y texto copiado. Sube la imagen a Instagram y pega el texto en el pie." },
    en: { cta: "Come find yours.", bio: "Link in the bio of @ritapirescollage", dica: "On a computer, the button downloads your result image and copies the text. Just post it on Instagram and paste the caption.", feito: "Image downloaded and text copied. Post the image on Instagram and paste the text as the caption." }
  };
  function isTouch() { return !!(window.matchMedia && matchMedia("(pointer: coarse)").matches); }
  function shareHint() {
    return isTouch() ? "" : '<p class="dica-share" style="font-size:14px;line-height:1.45;margin:10px 0 0;text-align:center;color:var(--rodape)">' + esc((EXTRA[state.lang] || EXTRA.pt).dica) + "</p>";
  }

  /* ---------- convite de e-mail (opcional) ---------- */
  var EMAIL_APP = "https://script.google.com/macros/s/AKfycbxWJUxIQQ-tWfkFIlyPouNfdYcXVJcPTuPgOtci6se1ZiZvFCIEvb3jTnahJj9B8fH6/exec";
  var NEWS = {
    pt: { titulo: "Quer receber novidades de @ritapirescollage?", opcional: "(opcional)", campo: "seu e-mail", caixa: "Quero receber novidades sobre futuros projetos.", enviar: "Enviar", enviando: "Enviando…", ok: "Pronto! Obrigada.", erro: "Não deu certo. Tente de novo.", nota: "Seu e-mail fica só comigo. Para sair da lista, é só escrever para contato.ritapires@gmail.com.", mais: "Saiba mais", detalhe: "Responsável: Rita Pires Collage. Guardamos seu e-mail, o idioma, o resultado do quiz e a data, para enviar novidades sobre futuros projetos, com o seu consentimento. Não vendemos nem alugamos esses dados. Eles ficam em serviços do Google (planilha e e-mail), que podem usar servidores fora do Brasil. Você pode pedir para ver, corrigir ou apagar seus dados, ou retirar o consentimento, escrevendo para contato.ritapires@gmail.com." },
    es: { titulo: "¿Quieres recibir novedades de @ritapirescollage?", opcional: "(opcional)", campo: "tu correo", caixa: "Quiero recibir novedades sobre futuros proyectos.", enviar: "Enviar", enviando: "Enviando…", ok: "¡Listo! Gracias.", erro: "No funcionó. Inténtalo de nuevo.", nota: "Tu correo queda solo conmigo. Para salir de la lista, escribe a contato.ritapires@gmail.com.", mais: "Saber más", detalhe: "Responsable: Rita Pires Collage. Guardamos tu correo, el idioma, el resultado del quiz y la fecha, para enviarte novedades sobre futuros proyectos, con tu consentimiento. No vendemos ni alquilamos estos datos. Quedan en servicios de Google (hoja de cálculo y correo), que pueden usar servidores fuera de tu país. Puedes pedir ver, corregir o eliminar tus datos, o retirar tu consentimiento, escribiendo a contato.ritapires@gmail.com." },
    en: { titulo: "Would you like news from @ritapirescollage?", opcional: "(optional)", campo: "your email", caixa: "I want to receive news about future projects.", enviar: "Send", enviando: "Sending…", ok: "Done! Thank you.", erro: "That didn't work. Please try again.", nota: "Your email stays with me only. To leave the list, just write to contato.ritapires@gmail.com.", mais: "Learn more", detalhe: "Controller: Rita Pires Collage. We store your email, language, quiz result and date, to send you news about future projects, with your consent. We don't sell or rent this data. It is kept in Google services (spreadsheet and email), which may use servers outside your country. You can ask to see, correct or delete your data, or withdraw your consent, by writing to contato.ritapires@gmail.com." }
  };
  function newsBox() {
    var n = NEWS[state.lang] || NEWS.pt;
    return '<form class="news">' +
      "<h3>" + esc(n.titulo) + "</h3><p>" + esc(n.opcional) + "</p>" +
      '<input type="email" name="email" required maxlength="254" autocomplete="email" placeholder="' + esc(n.campo) + '" aria-label="' + esc(n.campo) + '">' +
      '<label><input type="checkbox" name="consentimento" value="sim" required> ' + esc(n.caixa) + "</label>" +
      '<input class="isca" type="text" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<button type="submit" class="botao papel-btn">' + esc(n.enviar) + "</button>" +
      '<p class="news-resposta" role="status"></p>' +
      '<p class="news-nota">' + esc(n.nota) + "</p>" +
      '<details class="news-nota"><summary>' + esc(n.mais) + "</summary><p>" + esc(n.detalhe) + "</p></details></form>";
  }
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f.classList.contains("news")) return;
    e.preventDefault();
    var n = NEWS[state.lang] || NEWS.pt;
    var dados = new URLSearchParams(new FormData(f));
    dados.set("idioma", state.lang);
    dados.set("perfil", SLUG[state.primary]);
    var botao = f.querySelector("button"), r = f.querySelector(".news-resposta");
    botao.disabled = true;
    r.textContent = n.enviando;
    fetch(EMAIL_APP, { method: "POST", body: dados })
      .then(function (res) { return res.json(); })
      .then(function (j) {
        if (!j.ok) throw new Error();
        r.textContent = n.ok;
        f.reset();
      })
      .catch(function () { r.textContent = n.erro; botao.disabled = false; });
  });

  /* ---------- contagem anônima (GoatCounter) ---------- */
  var CONTAGEM = {
    pt: "Este quiz conta visitas e downloads de forma anônima, sem cookies.",
    es: "Este quiz cuenta visitas y descargas de forma anónima, sin cookies.",
    en: "This quiz counts visits and downloads anonymously, without cookies."
  };
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-evento]");
    if (!a || !window.goatcounter || !window.goatcounter.count) return;
    window.goatcounter.count({ path: a.getAttribute("data-evento"), title: "Download do kit", event: true });
  });

  function viewDownload() {
    var t = T(), slug = SLUG[state.primary];
    var href = "kits/kit-" + slug + "-ritapirescollage.zip";
    return '<section class="tela download">' +
      '<div class="papel rasgado entra" style="--i:0">' +
        "<h2>" + esc(t.ui["Sucesso"]) + "</h2>" +
        '<a class="botao" style="text-decoration:none;display:flex;align-items:center;justify-content:center;text-align:center" href="' + href + '" data-evento="download-' + slug + "-" + state.lang + '" download>' + esc(t.ui["Botão do formulário"]) + "</a>" +
        '<div class="nota-cel"><p>' + fmt(t.ui["No celular"]) + "</p></div>" +
        '<button class="botao papel-btn" style="margin-top:22px" data-act="share">' + esc(t.buttons[4]) + "</button>" + shareHint().replace("var(--rodape)", "var(--tinta)") +
        newsBox() +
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
      '<p class="contagem">' + esc(CONTAGEM[state.lang] || CONTAGEM.pt) + "</p>" +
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
    if (state.stage === "result" || state.stage === "download") prepareCard();
  }

  /* ---------- compartilhar (imagem do resultado + texto) ---------- */
  var CARD_BG = { arquiteta: "#D9C29A", provocadora: "#A8392F", sonhadora: "#A9B3A5", guardia: "#2F4F6B", rasgadora: "#F4DFA8", poeta: "#232019" };
  var CARD_FG = { arquiteta: "#3b3322", provocadora: "#F6EEDD", sonhadora: "#26301f", guardia: "#F0EBDD", rasgadora: "#3b3322", poeta: "#EDE7D6" };

  function loadImg(src) {
    return new Promise(function (res, rej) {
      var i = new Image();
      i.onload = function () { res(i); };
      i.onerror = rej;
      i.src = src;
    });
  }
  function wrapText(ctx, text, maxW) {
    var words = text.split(" "), lines = [], line = "";
    words.forEach(function (w) {
      var t = line ? line + " " + w : w;
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else { line = t; }
    });
    if (line) lines.push(line);
    return lines;
  }
  function fitFont(ctx, text, weight, size, family, maxW) {
    do { ctx.font = weight + " " + size + "px " + family; size -= 2; } while (ctx.measureText(text).width > maxW && size > 30);
  }

  function drawCard() {
    var t = T(), p = t.profiles[state.primary], slug = SLUG[state.primary];
    var fontsReady = Promise.all([
      document.fonts.load('700 70px Fraunces'), document.fonts.load('500 46px Fraunces'),
      document.fonts.load('italic 400 40px Fraunces'), document.fonts.load('34px "Special Elite"')
    ]).catch(function () { /* usa a fonte reserva */ });
    return Promise.all([
      loadImg("img/resultado-" + slug + ".jpg"), loadImg("img/faixa-" + slug + ".jpg"),
      loadImg("img/fita-1.png"), loadImg("img/fita-2.png"), fontsReady
    ]).then(function (r) {
      var art = r[0], faixa = r[1], f1 = r[2], f2 = r[3];
      var W = 1080, H = 1920;
      var c = document.createElement("canvas"); c.width = W; c.height = H;
      var ctx = c.getContext("2d");
      ctx.fillStyle = CARD_BG[slug]; ctx.fillRect(0, 0, W, H);

      /* faixa no topo */
      ctx.save(); ctx.shadowColor = "rgba(35,32,25,.3)"; ctx.shadowOffsetX = 4; ctx.shadowOffsetY = 6;
      var srcW = 200 * (W / 130);
      ctx.drawImage(faixa, (faixa.width - srcW) / 2, 0, srcW, faixa.height, 0, 50, W, 130);
      ctx.restore();

      /* foto presa com fita */
      ctx.save(); ctx.translate(540, 625); ctx.rotate(-0.022);
      ctx.shadowColor = "rgba(35,32,25,.32)"; ctx.shadowOffsetX = 6; ctx.shadowOffsetY = 8;
      ctx.fillStyle = "#FBF8EF"; ctx.fillRect(-420, -420, 840, 886);
      ctx.shadowColor = "transparent";
      ctx.drawImage(art, -396, -396, 792, 792);
      ctx.fillStyle = "#232019"; ctx.font = '30px "Special Elite", monospace'; ctx.textBaseline = "alphabetic";
      ctx.fillText(t.ui["Legenda das artes"], -396, 442);
      ctx.save(); ctx.translate(-400, -420); ctx.rotate(-0.25); ctx.drawImage(f1, -110, -30, 230, 230 * f1.height / f1.width); ctx.restore();
      ctx.save(); ctx.translate(400, -415); ctx.rotate(0.2); ctx.drawImage(f2, -120, -30, 240, 240 * f2.height / f2.width); ctx.restore();
      ctx.restore();

      /* bloco de papel com o nome e a frase */
      var BLK = 1135;
      var names = p.names, x0 = 100, bw = 880, tx = 150, maxW = 780, y = BLK + 112;
      fitFont(ctx, names[0], "700", 76, "Fraunces, Georgia, serif", maxW);
      var f1font = ctx.font;
      var f2font = null;
      if (names[1]) { fitFont(ctx, names[1], "500", 48, "Fraunces, Georgia, serif", maxW); f2font = ctx.font; }
      ctx.font = 'italic 400 40px Fraunces, Georgia, serif';
      var lines = wrapText(ctx, p.phrase, maxW);
      var bh = 112 + (names[1] ? 62 : 0) + 24 + lines.length * 52 + 56;
      ctx.save(); ctx.shadowColor = "rgba(35,32,25,.3)"; ctx.shadowOffsetX = 5; ctx.shadowOffsetY = 7;
      ctx.fillStyle = "#FBF8EF"; ctx.beginPath();
      var j = [7, 1, 6, 0, 5, 1, 7, 0, 5, 1, 6, 0, 4, 1], k;
      ctx.moveTo(x0, BLK + j[0]);
      for (k = 1; k < j.length; k++) ctx.lineTo(x0 + (bw * k) / (j.length - 1), BLK + j[k]);
      for (k = j.length - 1; k >= 0; k--) ctx.lineTo(x0 + (bw * k) / (j.length - 1), BLK + bh - j[(k + 5) % j.length]);
      ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.fillStyle = "#232019"; ctx.textBaseline = "alphabetic";
      ctx.font = f1font; ctx.fillText(names[0], tx, y);
      if (names[1]) { y += 62; ctx.font = f2font; ctx.fillText(names[1], tx, y); }
      y += 76; ctx.fillStyle = "#2F4F6B"; ctx.font = 'italic 400 40px Fraunces, Georgia, serif';
      lines.forEach(function (l) { ctx.fillText(l, tx, y); y += 52; });

      /* pé: convite e perfis */
      ctx.fillStyle = CARD_FG[slug]; ctx.textAlign = "center";
      fitFont(ctx, t.title, "700", 58, "Fraunces, Georgia, serif", 940);
      var fy = Math.min(BLK + bh + 90, 1530);
      var ex = EXTRA[state.lang] || EXTRA.pt;
      ctx.fillText(t.title, W / 2, fy);
      ctx.font = 'italic 400 42px Fraunces, Georgia, serif';
      ctx.fillText(ex.cta, W / 2, fy + 56);
      ctx.font = '34px "Special Elite", monospace';
      ctx.fillText(ex.bio, W / 2, fy + 108);
      ctx.font = '32px "Special Elite", monospace';
      ctx.fillText("@redecollagebrasil", W / 2, fy + 156);
      return new Promise(function (res2) { c.toBlob(res2, "image/png"); });
    });
  }

  var cardFile = null, cardKey = "";
  function prepareCard() {
    if (!state.primary) return Promise.resolve(null);
    var key = state.primary + state.lang;
    if (cardFile && cardKey === key) return Promise.resolve(cardFile);
    return drawCard().then(function (blob) {
      if (!blob) return null;
      cardKey = key;
      cardFile = new File([blob], "colagista-" + SLUG[state.primary] + "-ritapirescollage.png", { type: "image/png" });
      return cardFile;
    }).catch(function () { return null; });
  }

  function shareText() {
    var t = T(), names = t.profiles[state.primary].names.join(" / ");
    var link = location.href.split("#")[0].split("?")[0] + "?lang=" + state.lang;
    return { text: t.ui["Texto de compartilhamento"].replace("{nome}", names).replace("{link}", link), url: link };
  }
  function copyText(txt, done) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = txt; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { /* nada */ }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback);
    else fallback();
  }
  /* celular que não envia a imagem (ex.: navegador do Instagram): mostra na tela */
  var VER = {
    pt: { instr: "Toque na imagem para ver em tela cheia e tire um print. Depois poste nos stories e marque @ritapirescollage e @redecollagebrasil.", copiar: "Copiar o texto com o link", copiado: "Texto copiado.", fechar: "Fechar" },
    es: { instr: "Toca la imagen para verla en pantalla completa y haz una captura. Después súbela a tus historias y etiqueta a @ritapirescollage y @redecollagebrasil.", copiar: "Copiar el texto con el enlace", copiado: "Texto copiado.", fechar: "Cerrar" },
    en: { instr: "Tap the image to see it full screen and take a screenshot. Then post it to your stories and tag @ritapirescollage and @redecollagebrasil.", copiar: "Copy the text with the link", copiado: "Text copied.", fechar: "Close" }
  };
  function closeImage() {
    var el = document.querySelector(".ver-imagem");
    if (el) el.remove();
  }
  function showImage(file, text) {
    var v = VER[state.lang] || VER.pt, reader = new FileReader();
    reader.onload = function () {
      closeImage();
      var el = document.createElement("div");
      el.className = "ver-imagem";
      el.setAttribute("role", "dialog");
      el.setAttribute("aria-modal", "true");
      el.innerHTML = '<button type="button" class="botao papel-btn fechar">' + esc(v.fechar) + "</button>" +
        "<p>" + esc(v.instr) + "</p>" +
        '<img src="' + reader.result + '" alt="' + esc(T().profiles[state.primary].names.join(" / ")) + '">' +
        '<button type="button" class="botao copiar">' + esc(v.copiar) + "</button>";
      el.querySelector(".fechar").onclick = closeImage;
      el.querySelector("img").onclick = function () { el.classList.toggle("so-arte"); };
      el.querySelector(".copiar").onclick = function () { copyText(text, function () { toast(v.copiado); }); };
      document.body.appendChild(el);
    };
    reader.readAsDataURL(file);
  }
  function share() {
    var s = shareText();
    var toque = isTouch();
    prepareCard().then(function (file) {
      if (toque && file) {
        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          return navigator.share({ text: s.text, files: [file] }).catch(function (e) {
            if (!e || e.name !== "AbortError") showImage(file, s.text); /* AbortError = a pessoa cancelou */
          });
        }
        return showImage(file, s.text);
      }
      if (toque && navigator.share) return navigator.share({ text: s.text }).catch(function () { /* cancelado */ });
      /* computador: baixa a imagem e copia o texto */
      if (file) {
        var a = document.createElement("a");
        a.href = URL.createObjectURL(file); a.download = file.name;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      }
      copyText(s.text, function () { toast((EXTRA[state.lang] || EXTRA.pt).feito); });
    });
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
