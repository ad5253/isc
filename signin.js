/* Sign-in & sign-up page (Stage G, Dec 2026):
   - Rolling number Class 11 (teal) / Class 12 (gold) switch on sign-in
   - Tilted laptop (tap to try a 3D lab) + tilted notes / formula sheet page
   - Sign-up Step 0: 3 clips per class, big price with savings pill, Class 11 lab list & sample pages
   - Mandatory unselected Class 11 / 12 picker on the sign-up form + confirmed badges on later steps
   Needs class11.js (window.C12Cls). Every id script.js uses stays in index.html. */
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (ch) {
      return ch === "&" ? "&amp;" : ch === "<" ? "&lt;" : ch === ">" ? "&gt;" : ch === '"' ? "&quot;" : "&#39;";
    });
  }
  function num(t) { var m = String(t || "").replace(/,/g, "").match(/(\d+)/); return m ? Number(m[1]) : 0; }
  function txt(el, t) { if (el && el.textContent !== t) el.textContent = t; }
  function html(el, h) { if (el && el.getAttribute("data-sg-h") !== h) { el.setAttribute("data-sg-h", h); el.innerHTML = h; } }

  var K = {
    "12": {
      lap: "preview/c12-laptop.jpg",
      page: "preview/notes-1.jpg",
      pageAlt: "A page from the handwritten chapter notes",
      pageCap: "Handwritten notes",
      clsSub: "108 labs &middot; ISC, CBSE &amp; State Boards",
      clsHint: "Class 11? Tap the number",
      sub: "108 labs, notes &amp; formula sheets"
    },
    "11": {
      lap: "preview/c11-laptop.jpg",
      page: "preview/c11-page-1.jpg",
      pageAlt: "A sample Class 11 physics formula sheet page",
      pageCap: "Formula sheets &amp; NCERT",
      clsSub: "122 labs &middot; ISC, CBSE &amp; State Boards",
      clsHint: "Class 12? Tap the number",
      sub: "122 labs, solutions &amp; formula sheets"
    }
  };
  var WAS = { "12": 399, "11": 299 };
  var LABS = { "12": 108, "11": 122 };
  var END = { "12": "till 30 June 2027", "11": "till 30 April 2027" };
  var END_SHORT = { "12": "till 30 Jun 2027", "11": "till 30 Apr 2027" };

  function pick() { return window.C12Cls && window.C12Cls.pick() === "11" ? "11" : "12"; }
  function activeSignCls() {
    return window.__c12SignCls === "11" || window.__c12SignCls === "12" ? window.__c12SignCls : "";
  }

  function paint() {
    var c = pick(), k = K[c];
    document.documentElement.setAttribute("data-pick", c);
    var roll = $("sgRoll");
    if (roll) roll.setAttribute("aria-label", "Class " + c + " selected. Tap to switch class");
    html($("sgClsSub"), k.clsSub);
    html($("sgClsHint"), k.clsHint);
    var lapImg = $("sgLapImg");
    if (lapImg && lapImg.getAttribute("src") !== k.lap) lapImg.setAttribute("src", k.lap);
    var notes = $("sgNotes");
    if (notes) {
      notes.classList.remove("hidden");
      var nImg = notes.querySelector("img");
      if (nImg && nImg.getAttribute("src") !== k.page) { nImg.setAttribute("src", k.page); nImg.setAttribute("alt", k.pageAlt); }
      html(notes.querySelector("figcaption"), k.pageCap);
    }
    var solve = $("sgSolve");
    if (solve) solve.classList.add("hidden");
    html($("sgCreateSub"), k.sub);
  }

  // Someone who signed in on this device before: greet them above the sign-in fields.
  function returning() {
    var n = ""; try { n = localStorage.getItem("c12_lastname") || ""; } catch (e) {}
    if (!n || !$("sgOrText")) return;
    var first = n.trim().split(/[\s._-]+/)[0] || "";
    first = first.charAt(0).toUpperCase() + first.slice(1);
    document.documentElement.classList.add("sg-back");
    $("sgOrText").textContent = "Welcome back" + (first && first.length <= 20 ? ", " + first : "") + " \u00b7 sign in";
  }

  // Class 11: the same demo buttons open the Class 11 demo labs.
  function demoRoute() {
    var f = $("demoFrame"); if (!f) return;
    new MutationObserver(function () {
      var s = f.getAttribute("src") || "", m = s.match(/practicals\/demo\/(physics|chemistry|biology)\/index\.html/);
      if (m && pick() === "11") f.setAttribute("src", s.replace(m[0], "practicals/demo/" + m[1] + "11/index.html"));
    }).observe(f, { attributes: true, attributeFilter: ["src"] });
  }

  // ── Lightbox helper for sample pages ──────────────────────────────────────
  function openLightbox(src, alt) {
    var j = document.createElement("div");
    j.className = "pay__lightbox";
    var rt = new Image();
    rt.src = src; rt.alt = alt || "Sample page"; rt.draggable = false;
    j.appendChild(rt);
    j.addEventListener("click", function () { j.remove(); });
    document.body.appendChild(j);
  }

  // ── Class 11 sample pages row inside #payNotes ────────────────────────────
  function ensureNotes11() {
    var wrap = $("payNotes"), r12 = $("payNotesRow");
    if (!wrap || !r12) return null;
    var r11 = $("payNotesRow11");
    if (r11) return r11;
    r11 = document.createElement("div");
    r11.id = "payNotesRow11";
    r11.className = "pay__notes-row hidden";
    var pages = [
      { src: "preview/c11-page-1.jpg", alt: "Class 11 Physics formula sheet sample", cap: "Sample page \u00b7 tap to read", open: true },
      { src: "preview/c11-page-2.jpg", alt: "Class 11 NCERT solutions preview", cap: "NCERT solutions \u00b7 unlock to read", open: false },
      { src: "preview/c11-page-3.jpg", alt: "Class 11 Chemistry formula sheet preview", cap: "Formula sheet \u00b7 unlock to read", open: false }
    ];
    pages.forEach(function (pg) {
      var card = document.createElement("div");
      card.className = "pay__note-wrap" + (pg.open ? " pay__note-wrap--open" : "");
      var im = new Image();
      im.src = pg.src; im.alt = pg.alt; im.draggable = false; im.className = "pay__note"; im.loading = "lazy";
      var cap = document.createElement("span");
      cap.textContent = pg.cap;
      card.appendChild(im);
      card.appendChild(cap);
      if (pg.open) card.addEventListener("click", function () { openLightbox(pg.src, pg.alt); });
      r11.appendChild(card);
    });
    r12.insertAdjacentElement("afterend", r11);
    return r11;
  }

  // ── Class 11 "See all 122 practicals" modal ────────────────────────────────
  var labs11Promise = null;
  function loadLabs11() {
    if (window.LABS11) return Promise.resolve(window.LABS11);
    if (labs11Promise) return labs11Promise;
    labs11Promise = new Promise(function (resolve) {
      var sc = document.createElement("script");
      sc.src = "practicals/labs11.js";
      sc.async = true;
      sc.onload = function () { resolve(window.LABS11 || null); };
      sc.onerror = function () { resolve(null); };
      document.head.appendChild(sc);
    });
    return labs11Promise;
  }
  function renderLabItems(arr) {
    return arr.map(function (title, idx) {
      return '<li><span class="prl__n">' + (idx + 1) + '</span><span class="prl__t">' + esc(title) + '</span></li>';
    }).join("");
  }
  function openLabs11Modal() {
    var gm = $("gm"), body = $("gmBody");
    if (!gm || !body) return;
    body.innerHTML = '<h3 class="gm__h">Class 11 practicals</h3><p class="gm__p">Loading&hellip;</p>';
    gm.classList.remove("hidden");
    loadLabs11().then(function (data) {
      if (!data || (!data.phy && !data.chem && !data.bio)) {
        body.innerHTML = '<h3 class="gm__h">Class 11 practicals</h3><p class="gm__p">Couldn&rsquo;t load the list. Please try again.</p>';
        return;
      }
      var phy = data.phy || [], chem = data.chem || [], bio = data.bio || [];
      var total = phy.length + chem.length + bio.length;
      body.innerHTML =
        '<h3 class="gm__h">All Class 11 practicals (' + total + ')</h3>' +
        '<p class="gm__p" style="margin-bottom:8px">Every lab is an interactive 3D simulation with procedure, observations and calculations.</p>' +
        '<div class="prl">' +
        '<h4>Physics &middot; ' + phy.length + '</h4><ol>' + renderLabItems(phy) + '</ol>' +
        '<h4>Chemistry &middot; ' + chem.length + '</h4><ol>' + renderLabItems(chem) + '</ol>' +
        '<h4>Biology (Practicals Only) &middot; ' + bio.length + '</h4><ol>' + renderLabItems(bio) + '</ol>' +
        '</div>';
    });
  }

  // ── Mandatory unselected class picker & confirmation badges ───────────────
  var updatingFormCls = false;
  function setPickerButtons(cls) {
    ["sgFormCls", "sgFormClsS3", "sgFormClsS4"].forEach(function (id) {
      var grp = $(id); if (!grp) return;
      grp.classList.remove("sg-clspick--err");
      grp.querySelectorAll("[data-scls]").forEach(function (b) {
        var on = cls !== "" && b.getAttribute("data-scls") === cls;
        b.classList.toggle("pay__board--on", on);
        b.setAttribute("aria-checked", on ? "true" : "false");
      });
    });
  }
  function updateBoardSubtitles(cls) {
    var pickEl = $("payBoardPick"); if (!pickEl) return;
    var isc = pickEl.querySelector('[data-board="ISC"] small');
    var cbse = pickEl.querySelector('[data-board="CBSE"] small');
    if (isc) isc.textContent = cls ? "CISCE Class " + cls : "CISCE";
    if (cbse) cbse.textContent = cls ? "NCERT Class " + cls : "NCERT";
  }
  function currentPriceFor(cls) {
    if (cls === "11") return 199;
    var p = num($("payPlanPrice") && $("payPlanPrice").textContent);
    return p || 249;
  }
  function paintConfirmBars() {
    var cls = activeSignCls();
    var cShow = cls || pick();
    var amt = cShow === "11" ? 199 : currentPriceFor(cShow);
    var barS3 = $("sgClsBarS3"), txtS3 = $("sgClsBarS3Txt"), wrapS3 = $("sgFormClsWrapS3");
    if (barS3 && txtS3 && wrapS3) {
      if (cls) {
        barS3.classList.remove("hidden");
        barS3.classList.toggle("is-11", cls === "11");
        html(txtS3, 'Joining: <b>Class ' + cls + '</b> &middot; &#8377;' + amt + ' &middot; ' + END_SHORT[cls]);
      } else {
        barS3.classList.add("hidden");
        wrapS3.classList.remove("hidden");
      }
    }
    var barS4 = $("sgClsBarS4"), txtS4 = $("sgClsBarS4Txt");
    if (barS4 && txtS4) {
      barS4.classList.toggle("is-11", cShow === "11");
      html(txtS4, '<b>Class ' + cShow + '</b> &middot; &#8377;' + amt + ' &middot; ' + END[cShow]);
    }
    var barS5 = $("sgClsBarS5"), txtS5 = $("sgClsBarS5Txt");
    if (barS5 && txtS5) {
      barS5.classList.remove("hidden");
      barS5.classList.toggle("is-11", cShow === "11");
      html(txtS5, '<b>Class ' + cShow + '</b> &middot; &#8377;' + amt + ' &middot; ' + END_SHORT[cShow]);
    }
  }
  function resetFormClass() {
    window.__c12SignCls = "";
    setPickerButtons("");
    updateBoardSubtitles("");
    var wrapS3 = $("sgFormClsWrapS3"); if (wrapS3) wrapS3.classList.remove("hidden");
    var wrapS4 = $("sgFormClsWrapS4"); if (wrapS4) wrapS4.classList.add("hidden");
    paintConfirmBars();
  }
  function confirmSignClass(cls) {
    if (cls !== "11" && cls !== "12") return;
    updatingFormCls = true;
    window.__c12SignCls = cls;
    setPickerButtons(cls);
    updateBoardSubtitles(cls);
    var wrapS3 = $("sgFormClsWrapS3"); if (wrapS3) wrapS3.classList.add("hidden");
    var wrapS4 = $("sgFormClsWrapS4"); if (wrapS4) wrapS4.classList.add("hidden");
    ["payE1", "payE3"].forEach(function (eid) { var el = $(eid); if (el && /select Class 11 or Class 12/i.test(el.textContent)) el.classList.add("hidden"); });
    if (window.C12Cls && window.C12Cls.pick() !== cls) window.C12Cls.setPick(cls);
    if (window.__c12Tt) { try { window.__c12Tt(); } catch (e) {} }
    paintConfirmBars();
    paintPay();
    updatingFormCls = false;
  }

  // ── Sign-up first step ────────────────────────────────────────────────────
  var payMutating = false;
  function paintPay() {
    if (payMutating) return;
    payMutating = true;
    try {
      var c = pick(), pre = c === "11" ? "c11-" : "c12-";
      document.querySelectorAll(".sg-dclip").forEach(function (b) {
        var v = b.querySelector("video"), k = b.getAttribute("data-k"), src = "preview/" + pre + k + ".mp4";
        if (v && v.getAttribute("data-src") !== src) {
          v.setAttribute("poster", "preview/" + pre + k + ".jpg");
          v.setAttribute("data-src", src);
          if (v.getAttribute("src")) {
            v.setAttribute("src", src);
            try { v.load(); var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
          }
        }
      });

      var now = num($("payPlanPrice") && $("payPlanPrice").textContent);
      var was = WAS[c];
      var w = $("sgWas");
      if (w) {
        var wh = now && now < was
          ? '<span class="sg-was__tag">Limited-time</span> Goes up to &#8377;' + was + ' &middot; ~&#8377;' + (now / LABS[c]).toFixed(2) + '/lab'
          : (now ? 'About &#8377;' + (now / LABS[c]).toFixed(2) + '/lab' : '');
        html(w, wh);
      }

      // Price right column: struck-through future price + Save pill (inside a DIV so class11.js >span selector stays clean)
      var ps = document.querySelector("#payS0 .pay__plan-price");
      if (ps) {
        var top = ps.querySelector(".sg-price-top");
        if (!top) {
          top = document.createElement("div");
          top.className = "sg-price-top";
          var strike0 = document.createElement("s");
          strike0.className = "sg-strike";
          var save0 = document.createElement("em");
          save0.className = "sg-save";
          top.appendChild(strike0);
          top.appendChild(save0);
          var validSpan = ps.querySelector(":scope > span");
          if (validSpan) ps.insertBefore(top, validSpan);
          else ps.appendChild(top);
        }
        var strikeEl = top.querySelector(".sg-strike");
        var saveEl = top.querySelector(".sg-save");
        var disc = now && now < was ? was - now : 0;
        txt(strikeEl, disc > 0 ? "\u20b9" + was : "");
        txt(saveEl, disc > 0 ? "Save \u20b9" + disc : "");
      }

      txt($("sgBarNow"), now ? "\u20b9" + now : "");
      txt($("sgBarWas"), now && now < was ? "\u20b9" + was : "");
      txt($("sgBarEnd"), "one-time \u00b7 " + END[c]);

      // Tappable "See all ›" and "See pages ›" rows for BOTH Class 12 and Class 11
      var list = $("payTicksList");
      if (list) {
        var li = list.querySelectorAll("li");
        if (li[0] && li[0].getAttribute("data-sg") !== "labs") li[0].setAttribute("data-sg", "labs");
        if (li[1] && li[1].getAttribute("data-sg") !== "notes") li[1].setAttribute("data-sg", "notes");
      }

      // Keep "See all X practicals inside" aligned with the selected class
      var pracBtn = $("payPracBtn");
      if (pracBtn) {
        pracBtn.style.display = "";
        var wantLabel = c === "11" ? "See all 122 practicals inside" : "See all 108 practicals inside";
        txt(pracBtn, wantLabel);
      }

      // Swap notes/formula preview section for Class 12 vs Class 11
      var notesWrap = $("payNotes"), r12 = $("payNotesRow");
      if (notesWrap && r12) {
        notesWrap.style.display = "";
        notesWrap.classList.remove("hidden");
        var r11 = ensureNotes11();
        if (r11) {
          r12.classList.toggle("hidden", c === "11");
          r11.classList.toggle("hidden", c !== "11");
        }
        var nh = notesWrap.querySelector(".pay__plan-h");
        var ns = notesWrap.querySelector(".pay__notes-sub");
        txt(nh, c === "11" ? "A peek at the sheets & solutions" : "A peek at the notes");
        txt(ns, c === "11"
          ? "Formula sheets & NCERT solutions \u2014 tap the first sample page to read."
          : "Handwritten notes, typed notes & formula sheets \u2014 tap the first sample page to read.");
      }

      paintConfirmBars();
    } finally {
      payMutating = false;
    }
  }

  function showFormErr(step, msg, grpId) {
    var err = $("payE" + step);
    if (err) { err.textContent = msg; err.classList.remove("hidden"); }
    var grp = $(grpId);
    if (grp) {
      grp.classList.add("sg-clspick--err");
      try { grp.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {}
    }
  }

  function payInit() {
    var s0 = $("payS0"); if (!s0) return;

    // Step 0 clip + included row clicks
    s0.addEventListener("click", function (ev) {
      var d = ev.target.closest(".sg-dclip");
      if (d) { var t = $(d.getAttribute("data-try")); if (t) t.click(); return; }
      var li = ev.target.closest("#payTicksList li[data-sg]");
      if (li) {
        if (li.getAttribute("data-sg") === "labs") { var pb = $("payPracBtn"); if (pb) pb.click(); }
        else { var n = $("payNotes"); if (n) n.scrollIntoView({ behavior: "smooth", block: "start" }); }
      }
    });

    // Capture-phase override for #payPracBtn so Class 11 shows the 122 Class 11 labs
    var pracBtn = $("payPracBtn");
    if (pracBtn) {
      pracBtn.addEventListener("click", function (ev) {
        if (pick() === "11") {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          openLabs11Modal();
        }
      }, true);
    }

    // Sticky phone bottom bar on Step 0
    var go = $("sgBarGo");
    if (go) go.addEventListener("click", function () { var b = $("payStart"); if (b) b.click(); });
    var bar = $("sgPaybar"), start = $("payStart");
    if (bar && start && "IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        var vis = es[0].isIntersecting, onS0 = !s0.classList.contains("hidden");
        bar.classList.toggle("on", !vis && onS0);
        bar.setAttribute("aria-hidden", (!vis && onS0) ? "false" : "true");
        if (go) go.tabIndex = (!vis && onS0) ? 0 : -1;
      }, { threshold: 0 }).observe(start);
    }

    // Reset class selection every time the user clicks "Get instant access"
    if (start) {
      start.addEventListener("click", function () {
        resetFormClass();
      }, true);
    }

    // Wire all 3 inline class pickers (Step 1, Step 2, Step 3)
    ["sgFormCls", "sgFormClsS3", "sgFormClsS4"].forEach(function (id) {
      var grp = $(id); if (!grp) return;
      grp.addEventListener("click", function (ev) {
        var b = ev.target.closest("[data-scls]");
        if (b) confirmSignClass(b.getAttribute("data-scls"));
      });
    });

    // Wire "Change" buttons on Step 2 and Step 3 banners
    var chgS3 = $("sgClsChgS3");
    if (chgS3) chgS3.addEventListener("click", function () {
      var w = $("sgFormClsWrapS3");
      if (w) w.classList.toggle("hidden");
    });
    var chgS4 = $("sgClsChgS4");
    if (chgS4) chgS4.addEventListener("click", function () {
      var w = $("sgFormClsWrapS4");
      if (w) w.classList.toggle("hidden");
    });

    // Capture-phase validation guards on Step 1 (#payF1) and Step 2 (#payF3)
    var f1 = $("payF1");
    if (f1) {
      f1.addEventListener("submit", function (ev) {
        if (!activeSignCls()) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          showFormErr(1, "Please select Class 11 or Class 12 first.", "sgFormCls");
        }
      }, true);
    }
    var f3 = $("payF3");
    if (f3) {
      f3.addEventListener("submit", function (ev) {
        if (!activeSignCls()) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          var w = $("sgFormClsWrapS3"); if (w) w.classList.remove("hidden");
          showFormErr(3, "Please confirm Class 11 or Class 12 above before continuing.", "sgFormClsS3");
        }
      }, true);
    }

    // Keep Step 2 & 3 bars synced if a saved draft jumps straight to Step 2
    ["payS3", "payS4", "payS5"].forEach(function (sid) {
      var sec = $(sid); if (!sec) return;
      new MutationObserver(function () {
        if (!sec.classList.contains("hidden") && !updatingFormCls) paintConfirmBars();
      }).observe(sec, { attributes: true, attributeFilter: ["class"] });
    });

    new MutationObserver(function () { paintPay(); }).observe(s0, { childList: true, subtree: true, characterData: true });
    paintPay();
  }

  function init() {
    var C = window.C12Cls;
    if (C && !C.__sg) {
      var setPick = C.setPick; C.__sg = 1;
      C.setPick = function (c) { setPick.call(C, c); paint(); paintPay(); };
    }
    var roll = $("sgRoll");
    if (roll) roll.addEventListener("click", function () {
      if (window.C12Cls) window.C12Cls.setPick(pick() === "11" ? "12" : "11");
    });
    var lap = $("sgLap");
    if (lap) lap.addEventListener("click", function () {
      var t = $("payTryPhy");
      if (t) t.click();
      else if ($("gateDemoLink")) $("gateDemoLink").click();
    });
    paint(); returning(); demoRoute(); payInit();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
