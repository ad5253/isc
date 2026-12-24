/* ISC Class 12 - "install the app" helper.
   Android (Chrome/Edge/Samsung): small bar -> one tap -> the phone's own Install dialog -> done.
   iPhone/iPad: Apple does not allow websites to install themselves, so a small bar shows the two taps.
   Rules: never on the login screen or payment window, never while typing, never inside the installed app,
   "Not now" hides it for 14 days, installing hides it for good. */
(function () {
  "use strict";
  if (window.__c12Install) return;
  window.__c12Install = true;

  var KEY = "c12_install_v1", DAY = 86400000;
  var DELAY = typeof window.C12_INSTALL_DELAY === "number" ? window.C12_INSTALL_DELAY : 8000;    // wait before the first ask
  function read() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function write(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }

  var secure = location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1";
  if ("serviceWorker" in navigator && secure) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js", { scope: "./", updateViaCache: "none" }).then(function (reg) {
        document.addEventListener("visibilitychange", function () { if (!document.hidden) { try { reg.update(); } catch (e) {} } });
      }).catch(function () {});
    });
  }

  var standalone = false;
  try { standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; } catch (e) {}
  if (standalone) return;

  var ua = navigator.userAgent || "";
  var isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var iosSafari = isIOS && /safari/i.test(ua) && !/crios|fxios|edgios|opios|gsa\/|instagram|fban|fbav|line\//i.test(ua);
  if (!(isIOS || /android|mobile/i.test(ua))) return;   // phones and tablets only: no pop-up on laptops
  var deferred = null, shown = false, t0 = Date.now(), poll = null;

  function snoozed() { var s = read(); return s.done || (s.until && Date.now() < s.until); }
  function snooze(days) { var s = read(); s.until = Date.now() + days * DAY; write(s); }
  function finish() { var s = read(); s.done = true; write(s); }

  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; });
  window.addEventListener("appinstalled", function () { finish(); hide(); });

  function hiddenEl(id) { var el = document.getElementById(id); return !el || el.classList.contains("hidden"); }
  function quiet() {
    if (document.hidden) return false;
    if (!hiddenEl("payModal")) return false;            // payment window open (the login screen is fine: that is where people arrive)
    var a = document.activeElement; if (a && /^(input|textarea|select)$/i.test(a.tagName) && (a.value || "").length) return false;   // someone is typing
    if (document.documentElement.classList.contains("resuming")) return false;
    return true;
  }

  function oneTap(done) {
    var d = deferred; deferred = null;
    if (!d) { if (done) done(false); return; }
    try { d.prompt(); (d.userChoice || Promise.resolve({})).then(function (c) { var okk = !!(c && c.outcome === "accepted"); if (okk) finish(); else snooze(14); if (done) done(okk); }); } catch (e) { snooze(14); if (done) done(false); }
  }
  var inApp = /instagram|fban|fbav|fb_iab|line\/|snapchat|micromessenger|telegram|twitter|linkedinapp|; wv\)/i.test(ua);
  var bar = null;
  function hide() { if (bar) { bar.remove(); bar = null; } shown = false; if (poll) { clearInterval(poll); poll = null; } }
  function css() {
    if (document.getElementById("c12InstallCss")) return;
    var s = document.createElement("style"); s.id = "c12InstallCss";
    s.textContent = "#c12Install{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:1500;max-width:460px;margin:0 auto;display:flex;align-items:center;gap:12px;padding:12px 12px 12px 14px;border-radius:18px;background:#1c1c25;color:#f4f1e8;border:1px solid rgba(201,161,90,.35);box-shadow:0 14px 40px rgba(0,0,0,.45);font:14px/1.35 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;animation:c12up .35s ease-out}" +
      "#c12Install img{width:44px;height:44px;border-radius:11px;flex:none}#c12Install .t{flex:1;min-width:0}#c12Install b{display:block;font-size:15px;margin-bottom:2px}#c12Install span.s{color:rgba(244,241,232,.72);font-size:13px}" +
      "#c12Install button{font:600 14px system-ui,sans-serif;border:0;border-radius:999px;cursor:pointer;padding:10px 16px;min-height:40px}#c12Install .go{background:#c9a15a;color:#17120a}#c12Install .no{background:transparent;color:rgba(244,241,232,.65);padding:10px 8px}" +
      "#c12Install svg{vertical-align:-3px;margin:0 1px}@keyframes c12up{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}@media (prefers-reduced-motion:reduce){#c12Install{animation:none}}";
    document.head.appendChild(s);
  }
  var SHARE = "<svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='#c9a15a' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M12 3v12M8 7l4-4 4 4M5 11v9h14v-9'/></svg>";
  function show(kind) {
    if (shown) return; shown = true; css();
    bar = document.createElement("div"); bar.id = "c12Install"; bar.setAttribute("role", "dialog"); bar.setAttribute("aria-label", "Install the Portal");
    var html = "<img src='icon-192.png' alt=''><div class='t'>";
    if (kind === "android") html += "<b>Install the Portal</b><span class='s'>Opens like an icon on your home screen and keeps you signed in on your own phone.</span></div><button class='no' type='button'>Not now</button><button class='go' type='button'>Install</button>";
    else if (kind === "ios") html += "<b>Add to home screen</b><span class='s'>Stay signed in on your phone. Tap " + SHARE + " Share, then <b style='display:inline;font-size:13px'>Add to Home Screen</b>.</span></div><button class='go' type='button'>Got it</button>";
    else html += "<b>Add to home screen</b><span class='s'>Open this page in <b style='display:inline;font-size:13px'>Safari</b>, tap " + SHARE + " Share, then Add to Home Screen.</span></div><button class='go' type='button'>Got it</button>";
    bar.innerHTML = html; document.body.appendChild(bar);
    var go = bar.querySelector(".go"), no = bar.querySelector(".no");
    if (no) no.addEventListener("click", function () { snooze(5); hide(); });
    go.addEventListener("click", function () {
      if (kind !== "android") { snooze(30); hide(); return; }
      hide(); oneTap();
    });
  }

  function tick() {
    if (shown || snoozed()) { if (snoozed()) hide(); return; }
    if (Date.now() - t0 < DELAY || !quiet()) return;
    if (isIOS) show(iosSafari ? "ios" : "ios-other");
    else if (deferred) show("android");
  }

  // ───────── "Add to home screen": permanent button, picture guide, home-screen strip ─────────
  function gcss() {
    if (document.getElementById("c12GuideCss")) return;
    var s = document.createElement("style"); s.id = "c12GuideCss";
    s.textContent =
      "#c12Guide{position:fixed;inset:0;z-index:2700;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.66)}" +
      "#c12Guide .g{width:100%;max-width:480px;max-height:92vh;overflow:auto;background:#1c1c25;color:#f4f1e8;border-radius:22px 22px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom));border:1px solid rgba(201,161,90,.3);font-family:system-ui,sans-serif}" +
      "#c12Guide h3{margin:0 0 4px;font-size:19px}#c12Guide p{margin:0 0 12px;font-size:13.5px;line-height:1.5;color:rgba(244,241,232,.75)}" +
      "#c12Guide .x{float:right;background:transparent;border:0;color:#f4f1e8;font-size:26px;line-height:1;cursor:pointer;padding:0 4px}" +
      "#c12Guide .st{display:flex;gap:12px;align-items:center;margin:10px 0;padding:10px;border-radius:14px;background:rgba(255,255,255,.05)}" +
      "#c12Guide .st svg{flex:none;width:88px;height:68px}#c12Guide .st b{display:block;font-size:14.5px;margin-bottom:2px}#c12Guide .st span{font-size:13px;color:rgba(244,241,232,.72);line-height:1.45}" +
      "#c12Guide .n{flex:none;width:22px;height:22px;border-radius:50%;background:#c9a15a;color:#17120a;font:700 12px system-ui;display:flex;align-items:center;justify-content:center}" +
      "#c12Guide .go{display:block;width:100%;border:0;border-radius:999px;background:#c9a15a;color:#17120a;font:700 15px system-ui,sans-serif;padding:13px;margin:6px 0 8px;cursor:pointer}" +
      "#c12Guide .warn{padding:10px 12px;border-radius:12px;background:rgba(201,161,90,.14);border:1px solid rgba(201,161,90,.35);margin:0 0 10px;font-size:13.5px;line-height:1.5}" +
      ".c12strip{display:flex;align-items:center;gap:10px;margin:0 0 14px;padding:10px 8px 10px 12px;border-radius:14px;background:rgba(201,161,90,.1);border:1px solid rgba(201,161,90,.32);color:inherit}" +
      ".c12strip img{width:34px;height:34px;border-radius:9px;flex:none}.c12strip .t{flex:1;min-width:0;font-size:13px;line-height:1.35}.c12strip .t b{display:block;font-size:14px}" +
      ".c12strip .go{border:0;border-radius:999px;background:#c9a15a;color:#17120a;font:700 13px system-ui,sans-serif;padding:9px 14px;cursor:pointer;min-height:36px}.c12strip .no{border:0;background:transparent;color:inherit;opacity:.6;font-size:22px;line-height:1;cursor:pointer;padding:4px 8px}";
    document.head.appendChild(s);
  }
  var C = "#c9a15a", W = "#f4f1e8", BG = "#2a2a36";
  function svg(inner) { return "<svg viewBox='0 0 88 68' aria-hidden='true'><rect x='1' y='1' width='86' height='66' rx='10' fill='" + BG + "'/>" + inner + "</svg>"; }
  var ART = {
    iShare: svg("<rect x='8' y='50' width='72' height='12' rx='6' fill='#3a3a48'/><g transform='translate(36,16) scale(1.1)' fill='none' stroke='" + C + "' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M8 2v14M3 7l5-5 5 5M1 11v11h14V11'/></g><circle cx='44' cy='56' r='3' fill='" + C + "'/>"),
    iAdd: svg("<rect x='10' y='12' width='68' height='14' rx='5' fill='#3a3a48'/><rect x='10' y='30' width='68' height='14' rx='5' fill='none' stroke='" + C + "' stroke-width='2'/><rect x='16' y='34' width='7' height='7' rx='1.5' fill='none' stroke='" + C + "' stroke-width='1.6'/><path d='M19.5 35.5v4M17.5 37.5h4' stroke='" + C + "' stroke-width='1.4'/><rect x='30' y='35' width='38' height='4' rx='2' fill='" + W + "' opacity='.8'/><rect x='10' y='48' width='68' height='10' rx='5' fill='#3a3a48'/>"),
    done: svg("<rect x='12' y='10' width='20' height='20' rx='5' fill='#3a3a48'/><rect x='38' y='10' width='20' height='20' rx='5' fill='#3a3a48'/><rect x='64' y='10' width='14' height='20' rx='5' fill='#3a3a48'/><rect x='12' y='38' width='20' height='20' rx='5' fill='" + C + "'/><text x='22' y='53' text-anchor='middle' font-family='system-ui' font-weight='700' font-size='11' fill='#17120a'>AM</text><rect x='38' y='38' width='20' height='20' rx='5' fill='#3a3a48'/>"),
    aDots: svg("<rect x='8' y='8' width='72' height='12' rx='6' fill='#3a3a48'/><circle cx='70' cy='14' r='1.8' fill='" + C + "'/><circle cx='70' cy='14' r='1.8' fill='" + C + "' transform='translate(0,-5)'/><circle cx='70' cy='14' r='1.8' fill='" + C + "' transform='translate(0,5)'/><rect x='22' y='30' width='60' height='8' rx='4' fill='#3a3a48'/><rect x='22' y='42' width='60' height='8' rx='4' fill='#3a3a48'/>"),
    aInstall: svg("<rect x='14' y='8' width='66' height='52' rx='8' fill='#3a3a48'/><rect x='22' y='16' width='36' height='6' rx='3' fill='" + W + "' opacity='.6'/><rect x='22' y='28' width='50' height='9' rx='4.5' fill='none' stroke='" + C + "' stroke-width='2'/><rect x='26' y='31' width='26' height='3' rx='1.5' fill='" + W + "' opacity='.85'/><rect x='22' y='42' width='36' height='6' rx='3' fill='" + W + "' opacity='.4'/>")
  };
  function stp(n, art, title, txt) { return "<div class='st'><div class='n'>" + n + "</div>" + ART[art] + "<div><b>" + title + "</b><span>" + txt + "</span></div></div>"; }
  function openGuide() {
    gcss(); var old = document.getElementById("c12Guide"); if (old) old.remove();
    var h = "<h3>Add to home screen <button class='x' type='button' aria-label='Close'>&times;</button></h3><p>Opens in one tap from your home screen and keeps you signed in on your own phone. It takes less than a minute.</p>";
    var canOne = !!deferred;
    if (inApp) h += "<div class='warn'><b>First, open this page in your phone&rsquo;s browser.</b> You are inside another program (like WhatsApp or Instagram), which can&rsquo;t add websites to your home screen. Tap <b>&#8942;</b> or <b>&middot;&middot;&middot;</b> at the top and choose <b>" + (isIOS ? "Open in Safari" : "Open in Chrome") + "</b>. Then come back to this page and tap <b>Add to home screen</b> again.</div>";
    if (isIOS) {
      if (!iosSafari && !inApp) h += "<div class='warn'>On iPhone this works from <b>Safari</b>. Open this page in Safari first, then follow these steps.</div>";
      h += stp(1, "iShare", "Tap the Share button", "The square with an arrow, at the bottom of Safari (on iPad it is at the top).") +
           stp(2, "iAdd", "Tap &ldquo;Add to Home Screen&rdquo;", "Scroll the list a little if you can&rsquo;t see it.") +
           stp(3, "done", "Tap &ldquo;Add&rdquo;", "The portal icon now sits on your home screen. Open it from there.");
    } else {
      if (canOne) h += "<button type='button' class='go' id='c12GuideGo'>Install now</button><p style='text-align:center;margin:0 0 6px'>If nothing happens, follow the steps below.</p>";
      h += stp(1, "aDots", "Tap the menu &#8942;", "The three dots at the top right of Chrome.") +
           stp(2, "aInstall", "Tap &ldquo;Install app&rdquo;", "If you see &ldquo;Add to Home screen&rdquo; instead, tap that, then tap Install.") +
           stp(3, "done", "Open it from your home screen", "Look for the portal icon on your home screen or in your phone&rsquo;s list of icons.");
    }
    var o = document.createElement("div"); o.id = "c12Guide"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Add to home screen");
    o.innerHTML = "<div class='g'>" + h + "</div>"; document.body.appendChild(o);
    function close() { o.remove(); }
    o.addEventListener("click", function (e) { if (e.target === o) close(); });
    o.querySelector(".x").addEventListener("click", close);
    var g = document.getElementById("c12GuideGo");
    if (g) g.addEventListener("click", function () { close(); oneTap(); });
  }
  window.C12App = { open: openGuide, installed: false };

  // footer button (always there on phones) — the button itself lives in index.html
  function wireFooter() {
    var b = document.getElementById("getAppBtn"); if (!b) return;
    b.classList.remove("hidden"); b.addEventListener("click", openGuide);
  }
  // thin strip on the home screen only (never on the sign-in screen), can be closed for 14 days
  function stripOff() { var s = read(); return s.done || (s.stripUntil && Date.now() < s.stripUntil); }
  function addStrip() {
    var c = document.getElementById("content"); if (!c || stripOff()) return;
    var grid = c.querySelector(".subjects"); if (!grid || c.querySelector(".c12strip")) return;
    gcss();
    var d = document.createElement("div"); d.className = "c12strip";
    d.innerHTML = "<img src='icon-192.png' alt=''><div class='t'><b>Add to home screen</b>" + (inApp ? "Open in your browser first, then add it to your phone." : "Opens in one tap and keeps you signed in.") + "</div><button class='go' type='button'>" + (inApp ? "How" : "Add") + "</button><button class='no' type='button' aria-label='Close'>&times;</button>";
    d.querySelector(".go").addEventListener("click", openGuide);
    d.querySelector(".no").addEventListener("click", function () { var s = read(); s.stripUntil = Date.now() + 14 * DAY; write(s); d.remove(); });
    grid.parentNode.insertBefore(d, grid);
  }
  var raf = 0;
  function watch() {
    var c = document.getElementById("content"); if (!c) return;
    new MutationObserver(function () { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; addStrip(); }); }).observe(c, { childList: true });
    addStrip();
  }
  window.addEventListener("appinstalled", function () { var f = document.getElementById("getAppBtn"); if (f) f.classList.add("hidden"); var st = document.querySelector(".c12strip"); if (st) st.remove(); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { wireFooter(); watch(); }); else { wireFooter(); watch(); }

  poll = setInterval(tick, Math.min(3000, Math.max(200, DELAY / 2)));
})();
