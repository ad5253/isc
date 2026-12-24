/* Class 11 / Class 12 (Step 3, Dec 2026).
   - C12Cls: remembers each student's class (the server sends it at sign-in) and the class picked on the sign-in page.
   - Sign-in page: "CLASS 11 · CLASS 12" tabs in the "Welcome to" line. ?class=11 opens on Class 11.
   - Sign-up: the plan page shows the chosen class and its price (Class 11 = Rs 199, till 30 April 2027).
   - Signed-in Class 11 students get the same home as Class 12, filled with the Class 11 PDFs (catalog physics11/
     chemistry11/maths11). Formula sheets: every board. ISC sees "ISC 2027 Solved Banks", others "NCERT Solutions".
   The server decides the real price and which labs open; this file only changes what is shown. */
(function () {
  "use strict";
  var LABS11 = 122, PRICE11 = 199, END11 = "30 April 2027";
  function norm(n) { return String(n || "").trim().replace(/\s+/g, " ").toLowerCase(); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
  function session() { try { return JSON.parse(sessionStorage.getItem("c12_name") || "null"); } catch (e) { return null; } }
  var C = window.C12Cls = {
    get: function (name) { return ls("c12_cls_" + norm(name)) === "11" ? "11" : "12"; },
    set: function (name, cls) {
      var c = String(cls) === "11" ? "11" : "12"; ls("c12_cls_" + norm(name), c);
      try { var s = session(); if (s && norm(s.name) === norm(name)) { s.cls = c; sessionStorage.setItem("c12_name", JSON.stringify(s)); } } catch (e) {}
      apply();
    },
    mine: function () { var s = session(); return s && s.name ? (s.cls === "11" || C.get(s.name) === "11" ? "11" : "12") : ""; },
    pick: function () { return ls("c12_pickcls") === "11" ? "11" : "12"; },
    setPick: function (c) { ls("c12_pickcls", c === "11" ? "11" : null); paintPick(); }
  };
  try { var q = new URLSearchParams(location.search).get("class"); if (q === "11" || q === "12") C.setPick(q); } catch (e) {}

  var E = "cubic-bezier(.32,.72,0,1)";
  var css = document.createElement("style");
  css.textContent =
    ".k-num{display:inline-grid;color:var(--brass)}.k-num>span{grid-area:1/1;transition:opacity .55s " + E + ",filter .55s " + E + ",transform .55s " + E + "}" +
    ".k-num>span.out{opacity:0;filter:blur(10px);transform:translateY(-.18em) scale(.96)}.k-num>span.in0{opacity:0;filter:blur(10px);transform:translateY(.18em) scale(.96)}" +
    ".k-pill{display:inline-grid!important}.k-pill>span{grid-area:1/1;transition:opacity .45s " + E + ",filter .45s " + E + "}.k-pill>span.off{opacity:0;filter:blur(6px)}" +
    ".k-tabs{position:relative;display:inline-flex;gap:14px;margin-left:12px;vertical-align:baseline}" +
    ".k-tabs button{all:unset;cursor:pointer;font:600 12px var(--sans);letter-spacing:1px;color:var(--paper-faint);transition:color .4s " + E + ";padding-bottom:3px}" +
    ".k-tabs button.on{color:var(--paper)}.k-tabs button:focus-visible{outline:2px solid var(--brass);outline-offset:3px}" +
    ".k-tabs i{position:absolute;left:0;bottom:-1px;height:1.5px;background:var(--brass);border-radius:2px;transition:transform .55s " + E + ",width .55s " + E + "}" +
    ".k-cls{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 14px}" +
    ".k-cls button{all:unset;box-sizing:border-box;cursor:pointer;text-align:center;padding:10px 8px;border-radius:12px;border:1px solid rgba(255,255,255,.14);font:600 14px var(--sans);color:var(--paper-dim)}" +
    ".k-cls button small{display:block;font-weight:500;font-size:12px;opacity:.8;margin-top:2px}" +
    ".k-cls button.on{border-color:var(--brass);color:var(--paper);background:rgba(201,161,90,.12)}" +
    ".k-cls button:focus-visible{outline:2px solid var(--brass);outline-offset:2px}";
  document.head.appendChild(css);

  // ── Sign-in page: Class 11 / Class 12 tabs ─────────────────────────────────
  var gateCur = "12", gateHooks = [];
  function setupGate() {
    var h = document.querySelector(".gate__title"), pill = document.querySelector(".gate__hero-pill"), eb = document.querySelector(".gate__eyebrow");
    if (!h || !pill || !eb || eb.querySelector(".k-tabs")) return;
    var P = { "12": pill.innerHTML, "11": LABS11 + " Interactive 3D Labs &middot; ISC, CBSE &amp; State Boards &middot; &#8377;" + PRICE11 };
    pill.classList.add("k-pill");
    pill.innerHTML = '<span data-c="12">' + P["12"] + '</span><span data-c="11" class="off">' + P["11"] + "</span>";
    h.innerHTML = 'Class <span class="k-num"><span>12</span><span class="in0">11</span></span>';
    eb.insertAdjacentHTML("beforeend", '<span class="k-tabs" role="tablist" aria-label="Choose your class"><button type="button" role="tab" data-c="11">CLASS 11</button><button type="button" role="tab" data-c="12" class="on">CLASS 12</button><i></i></span>');
    var t = eb.querySelector(".k-tabs"), ul = t.querySelector("i");
    function place(c) {
      var b = t.querySelector('[data-c="' + c + '"]');
      ul.style.width = b.offsetWidth + "px"; ul.style.transform = "translateX(" + b.offsetLeft + "px)";
      t.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b ? "true" : "false"); });
    }
    function morph(c) {
      var sp = h.querySelectorAll(".k-num>span"), show = c === "12" ? sp[0] : sp[1], hide = c === "12" ? sp[1] : sp[0];
      hide.className = "out"; show.className = "";
      setTimeout(function () { if (hide.className === "out") hide.className = "in0"; }, 560);
    }
    gateHooks.push(function (c) {
      place(c); morph(c);
      pill.querySelectorAll("span[data-c]").forEach(function (s) { s.classList.toggle("off", s.getAttribute("data-c") !== c); });
    });
    t.addEventListener("click", function (ev) { var b = ev.target.closest("[data-c]"); if (b) C.setPick(b.getAttribute("data-c")); });
    requestAnimationFrame(function () { place(gateCur); });
    window.addEventListener("resize", function () { place(gateCur); });
    paintPick(true);
  }

  // ── Sign-up plan page ─────────────────────────────────────────────────────
  var saved = null;
  function $(id) { return document.getElementById(id); }
  function paintPay() {
    var s0 = $("payS0"); if (!s0) return;
    var is11 = C.pick() === "11", hero = s0.querySelector(".pay__top-hero");
    if (hero && !s0.querySelector(".k-cls")) {
      hero.insertAdjacentHTML("afterbegin", '<div class="k-cls" role="radiogroup" aria-label="Choose your class"><button type="button" role="radio" data-c="11">Class 11<small>&#8377;' + PRICE11 + ' &middot; ' + LABS11 + ' labs</small></button><button type="button" role="radio" data-c="12">Class 12<small>Full Class 12 access</small></button></div>');
      s0.querySelector(".k-cls").addEventListener("click", function (ev) { var b = ev.target.closest("[data-c]"); if (b) C.setPick(b.getAttribute("data-c")); });
    }
    s0.querySelectorAll(".k-cls [data-c]").forEach(function (b) { var on = b.getAttribute("data-c") === C.pick(); b.classList.toggle("on", on); b.setAttribute("aria-checked", on ? "true" : "false"); });
    var ids = ["payPlanName", "payPlanSub", "payChips", "payStart", "payTicksList", "payTicksHead"];
    if (is11) {
      if (!saved) { saved = {}; ids.forEach(function (i) { if ($(i)) saved[i] = $(i).innerHTML; }); }
      var set = function (i, v) { if ($(i) && $(i).innerHTML !== v) $(i).innerHTML = v; };
      set("payPlanName", "Class 11 Access");
      set("payPlanSub", "Compatible with <b>ISC, CBSE &amp; State Boards</b> &mdash; " + LABS11 + " interactive 3D labs for Class 11 Physics, Chemistry &amp; Biology practicals, till " + END11 + ".");
      set("payChips", "<li><b>" + LABS11 + "</b> 3D labs</li><li><b>ISC, CBSE</b> &amp; State</li><li><b>Phone &amp; laptop</b></li>");
      set("payStart", "Get instant access &mdash; &#8377;" + PRICE11);
      set("payTicksHead", "Included in your Class 11 pass");
      set("payTicksList", ["<b>" + LABS11 + " interactive 3D labs</b><span>Physics 35 &middot; Chemistry 45 &middot; Biology 42 &middot; Practice, Exam &amp; Auto modes</span>", "<b>Formula sheets &amp; NCERT solutions</b><span>Formula sheets for Physics, Chemistry &amp; Maths; NCERT solutions (CBSE &amp; State Boards)</span>", "<b>Phone, tablet &amp; laptop</b><span>Private login, no ads</span>"].map(function (w) { return "<li><svg class=\"tick\" width=\"16\" height=\"16\" viewBox=\"0 0 20 20\" aria-hidden=\"true\"><circle cx=\"10\" cy=\"10\" r=\"10\" fill=\"currentColor\" opacity=\".18\"/><path d=\"M5.5 10.4l3 3 6-6.4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg><div>" + w + "</div></li>"; }).join(""));
    } else if (saved) {
      ids.forEach(function (i) { if ($(i) && saved[i] != null) $(i).innerHTML = saved[i]; }); saved = null;
    }
    var wa = $("payParentWa");
    if (wa) {
      if (!wa.getAttribute("data-href12")) wa.setAttribute("data-href12", wa.getAttribute("href") || "");
      wa.setAttribute("href", is11 ? "https://wa.me/?text=" + encodeURIComponent("Hi, I want to join AM Study Portal for Class 11 (" + LABS11 + " interactive 3D Physics, Chemistry & Biology practical labs). It costs Rs " + PRICE11 + " one-time, valid till " + END11 + ". Link: https://ad5253.github.io/isc/?class=11") : wa.getAttribute("data-href12"));
    }
    ["payBioPop", "payCbseBtn", "payHaveCode", "payPromoForm", "payPromoMsg"].forEach(function (i) { var e = $(i); if (e) e.style.display = is11 ? "none" : ""; });
    document.querySelectorAll(".pay__plan-price>span, .pay__amount>span:last-child").forEach(function (e) {
      var t = e.textContent; if (/30 (June|April) 2027/.test(t)) { var v = t.replace(/30 (June|April) 2027/, is11 ? END11 : "30 June 2027"); if (v !== t) e.textContent = v; }
    });
    if (window.__c12Tt) { try { window.__c12Tt(); } catch (e) {} }
  }
  // Brand colour: Class 11 = teal logo and tab icon, Class 12 = gold (Stage F).
  function paintBrand() {
    var is11 = (C.mine() || C.pick()) === "11";
    document.querySelectorAll("img.am-mark").forEach(function (im) {
      var s = im.getAttribute("src") || "", t = s.replace(/(logo-(?:full|mark|am))(?:-11)?\.(webp|png)$/, is11 ? "$1-11.$2" : "$1.$2");
      if (t !== s) im.setAttribute("src", t);
    });
    document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]').forEach(function (l) {
      var s = l.getAttribute("href") || "", t = s.replace(/(favicon(?:-32)?|apple-touch-icon)(?:-11)?\.(svg|png)$/, is11 ? "$1-11.$2" : "$1.$2");
      if (t !== s) l.setAttribute("href", t);
    });
  }
  function paintPick(instant) {
    paintBrand();
    var c = C.pick();
    if (c !== gateCur) { gateCur = c; gateHooks.forEach(function (f) { f(c); }); }
    else if (instant) gateHooks.forEach(function (f) { f(c); });
    paintPay();
  }
  // The plan page rewrites its own text when a board is chosen: put the Class 11 text back afterwards.
  document.addEventListener("click", function (ev) { if (ev.target.closest && ev.target.closest(".pay__panel, #payStart, [data-board]")) setTimeout(paintPay, 0); }, true);

  // ── Signed-in Class 11: the normal home, filled with the Class 11 PDFs ──────
  // script.js loads catalog "physics11/chemistry11/maths11" for Class 11 (see __c12Bo / __c12CatCls).
  // If the class becomes known after the catalog loaded, load it again for the right class.
  var reloading = false;
  function apply() {
    var mine = C.mine(), is11 = mine === "11";
    document.documentElement.classList.toggle("c11", is11);
    paintBrand();
    if (mine && window.__c12Bo && window.__c12CatCls && window.__c12CatCls !== mine && !reloading) {
      reloading = true; Promise.resolve(window.__c12Bo()).then(function () { reloading = false; }, function () { reloading = false; });
    }
  }
  function start() {
    setupGate(); paintPay(); apply();
    var c = $("content"), app = $("app");
    if (c) new MutationObserver(apply).observe(c, { childList: true });
    if (app) new MutationObserver(apply).observe(app, { attributes: true, attributeFilter: ["class"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
