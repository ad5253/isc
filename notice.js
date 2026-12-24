/* The one-time "please read this once" message on notes, practicals and labs, and the small line under practicals.
   The acceptance (date, time, version) is saved with the student's account. New Terms = new V here,
   in script.js (sign-up) and in the server's TERMS_VERSION. */
(function () {
  var V = "2026-12-23";
  var LINE = "Made for quick revision. Syllabus can change by board and school, so always follow your own board\u2019s syllabus and your school\u2019s instructions. No claim can be made if a topic is missing or not asked.";
  var me = document.currentScript;
  // A lab page is written into the same window, so this file runs a second time there: only show the line.
  if (window.C12Notice) { if (me && me.getAttribute("data-at") === "lab") window.C12Notice.tip(); return; }
  var ROOT = new URL("./", me && me.src ? me.src : location.href);
  function who() { try { return JSON.parse(sessionStorage.getItem("c12_name") || "null"); } catch (e) { return null; } }
  function norm(s) { return String(s || "").trim().replace(/\s+/g, " ").toLowerCase(); }
  function key() { var w = who(); return "c12_ack_" + norm(w && w.name); }
  function get() { try { return JSON.parse(localStorage.getItem(key()) || "null"); } catch (e) { return null; } }
  function put(o) { try { localStorage.setItem(key(), JSON.stringify(o)); } catch (e) {} }
  function ok() { var a = get(); return !!(a && a.v === V); }

  // Tell the server; if that fails (no internet), it is tried again the next time a page opens.
  function send() {
    var a = get(), w = who();
    if (!a || a.v !== V || a.sent || !w || !w.name) return;
    var cfg = (typeof SITE_CONFIG !== "undefined" && SITE_CONFIG) || null;
    if (!cfg) {
      var s = document.createElement("script"); s.src = new URL("config.js", ROOT).href; s.onload = function () { if (typeof SITE_CONFIG !== "undefined") send(); };
      document.head.appendChild(s); return;
    }
    var url = cfg.logging && cfg.logging.endpoint, dt = "";
    try { dt = localStorage.getItem("c12_dt_" + norm(w.name)) || ""; } catch (e) {}
    if (!url) return;
    fetch(url, { method: "POST", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ type: "termsAck", name: w.name, pt: dt, version: V, at: a.at, where: a.where }) })
      .then(function (r) { return r.json(); }).then(function (d) { if (d && d.ok) { a.sent = 1; put(a); } }).catch(function () {});
  }

  function css() {
    if (document.getElementById("c12n-css")) return;
    var st = document.createElement("style"); st.id = "c12n-css";
    st.textContent = ".c12n{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(6,6,10,.78);font-family:Archivo,system-ui,-apple-system,'Segoe UI',sans-serif}" +
      ".c12n__b{box-sizing:border-box;width:100%;max-width:480px;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto;background:#17171f;color:#f4f1e8;border:1px solid rgba(201,161,90,.4);border-radius:18px;padding:22px 22px 18px;text-align:left}" +
      ".c12n__b:focus{outline:none}.c12n h2{margin:0 0 10px;font-size:20px;line-height:1.3;color:#f4f1e8}.c12n ul{margin:0 0 12px;padding-left:20px}.c12n li{margin:0 0 8px;font-size:15px;line-height:1.5;color:#dcd8cc}.c12n p{margin:0 0 14px;font-size:13px;line-height:1.5;color:#b9b4a6}.c12n a{color:#d9b46f}" +
      ".c12n__r{display:flex;flex-wrap:wrap;gap:10px}.c12n button{font:inherit;font-size:15px;min-height:46px;border-radius:12px;padding:0 18px;cursor:pointer;border:1px solid rgba(244,241,232,.25);background:transparent;color:#f4f1e8}.c12n .c12n__y{flex:1 1 220px;background:#c9a15a;border-color:#c9a15a;color:#17130a;font-weight:700}.c12n button:focus-visible{outline:3px solid #fff;outline-offset:2px}" +
      ".c12n-line{box-sizing:border-box;max-width:760px;margin:26px auto 14px;padding:0 18px;text-align:center;font-size:12px;line-height:1.5;opacity:.72}" +
      ".c12n-tip{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:2147482000;width:max-content;max-width:min(620px,calc(100vw - 24px));box-sizing:border-box;padding:8px 14px;border-radius:10px;background:rgba(10,10,16,.88);color:#f4f1e8;font:12px/1.45 system-ui,-apple-system,'Segoe UI',sans-serif;text-align:center;pointer-events:none;transition:opacity .5s}";
    document.head.appendChild(st);
  }

  var open = null, shut = null;
  // yes: after accepting. no: when the student goes back instead.
  function ask(where, yes, no) {
    if (ok()) { send(); if (yes) yes(); return; }
    if (open) return;
    css();
    var last = document.activeElement, d = document.createElement("div"), l = function (f, t) { return '<a href="' + new URL(f, ROOT).href + '" target="_blank" rel="noopener">' + t + "</a>"; };
    d.className = "c12n"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "c12n-h");
    d.innerHTML = '<div class="c12n__b" tabindex="-1"><h2 id="c12n-h">A quick note before you start</h2><ul>' +
      "<li>Made for <b>quick revision</b>, along with your textbook and teachers. It does not promise what will come in your exam.</li>" +
      "<li>Syllabuses can change. Your <b>board and school</b> always have the final word, so please check with them.</li>" +
      "<li>Found a mistake? Tell us and we will correct it. <b>Refunds or claims are not given</b> for a mistake, a missing topic or your marks.</li>" +
      "<li>The labs are computer simulations. Do real experiments only with your teacher.</li></ul>" +
      "<p>I am 18 or older, or my parent or guardian has agreed. I have read and I accept the " + l("terms.html", "Terms of Use") + ", " + l("refund.html", "Refund Policy") + " and " + l("privacy.html", "Privacy Policy") + ". The date and time of this acceptance is saved with my account.</p>" +
      '<div class="c12n__r"><button type="button" class="c12n__y">I understand and accept</button><button type="button" class="c12n__n">Go back</button></div></div>';
    function close() { d.remove(); open = null; document.removeEventListener("keydown", keys, true); try { last && last.focus && last.focus(); } catch (e) {} }
    function keys(e) {
      e.stopPropagation();                                   // the page behind must not react (Escape, arrows, "/")
      if (e.key !== "Tab") return;
      var f = d.querySelectorAll("a,button"), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === a || !d.contains(document.activeElement) || document.activeElement === d.firstChild)) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
    d.querySelector(".c12n__y").onclick = function () { put({ v: V, at: new Date().toISOString(), where: where }); close(); send(); if (yes) yes(); };
    d.querySelector(".c12n__n").onclick = function () { close(); if (no) no(); };
    document.addEventListener("keydown", keys, true);
    document.body.appendChild(d); open = d; shut = function () { close(); if (yes) yes(); };
    d.querySelector(".c12n__b").focus({ preventScroll: true });
  }

  // The small line under a practicals page, and for a few seconds over the bottom of a lab (never blocks a tap).
  function line() { css(); var p = document.createElement("p"); p.className = "c12n-line"; p.textContent = LINE; (document.querySelector("main") || document.body).appendChild(p); }
  function tip() { css(); var p = document.createElement("div"); p.className = "c12n-tip"; p.textContent = LINE; document.body.appendChild(p); setTimeout(function () { p.style.opacity = "0"; }, 8000); setTimeout(function () { p.remove(); }, 8700); }
  // Already accepted (at sign-up, or on another device): the server has it, so do not ask again.
  function saved(name, v) {
    if (v !== V) return;
    try { localStorage.setItem("c12_ack_" + norm(name), JSON.stringify({ v: V, at: new Date().toISOString(), where: "saved", sent: 1 })); } catch (e) {}
    if (open && ok()) shut();
  }
  window.C12Notice = { ok: ok, saved: saved, ask: ask, line: line, tip: tip };

  // Main site: ask when notes, sheets or solutions are opened.
  function main() {
    var v = document.getElementById("viewer"); if (!v) return;
    function see() { if (!v.classList.contains("hidden") && who()) ask("notes", null, function () { var x = document.getElementById("viewerClose"); if (x) x.click(); }); }
    new MutationObserver(see).observe(v, { attributes: true, attributeFilter: ["class"] }); see();
  }
  function start() {
    var m = me && me.getAttribute("data-at");
    if (m === "list") { line(); if (who()) ask("practicals", null, function () { location.href = ROOT.href; }); }
    else if (m === "lab") tip();
    else if (!m) main();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
