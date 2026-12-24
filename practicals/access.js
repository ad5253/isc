/* Sign-in check for the Practicals list pages.
   Anyone who is not signed in is sent to the login page (and brought back here afterwards).
   Loaded in the <head> so the page never shows to a signed-out visitor.
   Labs do the same check inside track.js. */
(function () {
  var me = document.currentScript;
  if (!me || !me.src) return;
  var ROOT = new URL("../", me.src);
  function signedIn() {
    try {
      var s = JSON.parse(sessionStorage.getItem("c12_name") || "null");
      var min = Number(localStorage.getItem("c12_expmin")) || 15;
      return !!(s && s.name && s.ts && Date.now() - s.ts <= min * 60000);
    } catch (e) { return false; }
  }
  if (signedIn()) {
    // Class 11 and Class 12 never mix: each student is sent to their own class's Practicals.
    try {
      var who = JSON.parse(sessionStorage.getItem("c12_name") || "null"), here = location.pathname.slice(ROOT.pathname.length);
      var in11 = /^practicals\/class11\//.test(here), is11 = String(who && who.cls || "") === "11";
      if (/^practicals\//.test(here) && !/^practicals\/demo\//.test(here) && in11 !== is11) {
        document.documentElement.style.display = "none";
        // Same subject in the student's own class (this is also where "Labs" leads after a Class 12 State Board student leaves a Class 11 lab).
        var sub = /^practicals\/(?:class11\/)?((?:physics|chemistry|biology)\/)/.exec(here);
        location.replace(ROOT.href + (is11 ? "practicals/class11/" : "practicals/") + (sub ? sub[1] : ""));
      }
    } catch (e) {}
    // The small line under the page and the one-time message.
    if (!/^practicals\/demo\//.test(location.pathname.slice(ROOT.pathname.length))) {
      var nt = document.createElement("script"); nt.src = new URL("notice.js?v=2", ROOT).href; nt.setAttribute("data-at", "list"); document.head.appendChild(nt);
    }
    return;
  }
  document.documentElement.style.display = "none";
  var path = location.pathname.slice(ROOT.pathname.length).replace(/index\.html$/, "");
  location.replace(ROOT.href + "?next=" + encodeURIComponent(path));
})();
