/* ============================================================================
 * ADMIN SALES COMMAND CENTER — Stripe / Linear Grade Interactive Analytics
 * Self-contained module exposing window.C12Sales
 * ============================================================================ */
(function () {
  "use strict";

  const IST_OFFSET_MS = 19800000; // +05:30
  const DAY_MS = 86400000;
  const GOAL_KEY = "c12_sales_goal";
  const PINS_KEY = "c12_sales_pins";
  const FOLLOW_KEY = "c12_followed_leads";
  const POLL_KEY = "c12_sales_poll";
  const FUNNEL_KEY = "c12_sales_funnel";

  const st = {
    range: "30",       // today | yesterday | 7 | 30 | 90 | month | all | custom
    startDate: "",
    endDate: "",
    board: "ALL",      // ALL | ISC | CBSE | STATE (all State Boards) | ST-XX
    price: "ALL",      // ALL | 249 | 799 | PROMO
    cls: "ALL",        // ALL | 11 | 12
    method: "ALL",     // ALL | AUTO | MANUAL
    account: "ALL",    // ALL | hdfc | indus | fampay | qr2 | untagged
    chartMode: "rev",  // rev | orders | cum | hourly
    compare: true,
    leadFilter: "todo", // todo | done | all
    selectedDay: null,
    data: null,
    renderedAt: 0,
    ro: null,
    lastChart: null,
    lastPlotPoints: [],
    lastPrevPoints: [],
    scrollBound: false,
  };

  function safeJson(k, fb) {
    try { const raw = localStorage.getItem(k); return raw ? JSON.parse(raw) : fb; } catch { return fb; }
  }
  function saveJson(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function inr(n) {
    return "\u20B9" + Math.round(Number(n) || 0).toLocaleString("en-IN");
  }
  function parseMs(v) {
    if (typeof v === "number") return isFinite(v) ? v : 0;
    if (!v) return 0;
    const n = Number(v);
    return isFinite(n) && n > 0 ? n : (Date.parse(String(v)) || 0);
  }
  function toIST(ms) {
    const t = parseMs(ms);
    if (!t) return null;
    return new Date(t + IST_OFFSET_MS);
  }
  function istDayKey(ms) {
    const dt = toIST(ms);
    if (!dt) return null;
    return dt.getUTCFullYear() + "-" + String(dt.getUTCMonth() + 1).padStart(2, "0") + "-" + String(dt.getUTCDate()).padStart(2, "0");
  }
  function istStartOfDayMs(dayKey) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dayKey || "");
    if (!m) return 0;
    return Date.UTC(+m[1], +m[2] - 1, +m[3]) - IST_OFFSET_MS;
  }
  function fmtShortDate(dk) {
    const ms = istStartOfDayMs(dk) + IST_OFFSET_MS;
    const d = new Date(ms);
    const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return d.getUTCDate() + " " + M[d.getUTCMonth()];
  }
  function fmtISTTime(ms) {
    const d = toIST(ms);
    if (!d) return "";
    let h = d.getUTCHours();
    const min = String(d.getUTCMinutes()).padStart(2, "0");
    const ap = h >= 12 ? "PM" : "AM";
    h = (h % 12) || 12;
    return h + ":" + min + " " + ap;
  }
  function fmtHr(h) {
    return ((h % 12) || 12) + (h < 12 ? "a" : "p");
  }

  function getTooltip() {
    let tip = document.getElementById("c12SalesTooltip");
    if (!tip) {
      tip = document.createElement("div");
      tip.id = "c12SalesTooltip";
      tip.className = "sales-tooltip hidden";
      document.body.appendChild(tip);
    }
    return tip;
  }
  function hideTooltip() {
    const tip = document.getElementById("c12SalesTooltip");
    if (tip) tip.classList.add("hidden");
  }
  function showTooltip(clientX, clientY, html) {
    const tip = getTooltip();
    tip.innerHTML = html;
    tip.classList.remove("hidden");
    const w = tip.offsetWidth || 200, h = tip.offsetHeight || 90;
    const x = Math.min(window.innerWidth - w - 12, Math.max(10, clientX + 14));
    const y = Math.min(window.innerHeight - h - 12, Math.max(10, clientY - h - 10));
    tip.style.left = x + "px";
    tip.style.top = y + "px";
  }

  function getWindowBounds(nowMs, allApproved) {
    const todayDk = istDayKey(nowMs);
    const todayStart = istStartOfDayMs(todayDk);
    let startMs = 0, endMs = nowMs + 1, spanDays = 30;

    if (st.range === "today") {
      startMs = todayStart; spanDays = 1;
    } else if (st.range === "yesterday") {
      startMs = todayStart - DAY_MS; endMs = todayStart; spanDays = 1;
    } else if (st.range === "7" || st.range === "30" || st.range === "90") {
      spanDays = Number(st.range);
      startMs = todayStart - (spanDays - 1) * DAY_MS;
    } else if (st.range === "month") {
      const dt = toIST(nowMs);
      const mk = dt.getUTCFullYear() + "-" + String(dt.getUTCMonth() + 1).padStart(2, "0") + "-01";
      startMs = istStartOfDayMs(mk);
      spanDays = Math.max(1, Math.round((todayStart - startMs) / DAY_MS) + 1);
    } else if (st.range === "custom" && st.startDate && st.endDate) {
      startMs = istStartOfDayMs(st.startDate);
      endMs = istStartOfDayMs(st.endDate) + DAY_MS;
      spanDays = Math.max(1, Math.round((endMs - startMs) / DAY_MS));
    } else {
      const times = allApproved.map(p => parseMs(p.decidedAt || p.time)).filter(Boolean);
      const earliest = times.length ? Math.min(...times) : todayStart - 29 * DAY_MS;
      startMs = istStartOfDayMs(istDayKey(earliest));
      spanDays = Math.max(7, Math.round((todayStart - startMs) / DAY_MS) + 1);
    }
    const prevStart = st.range === "all" ? 0 : startMs - spanDays * DAY_MS;
    const prevEnd = startMs;
    return { startMs, endMs, prevStart, prevEnd, spanDays, todayDk, todayStart };
  }

  function buildBoardLookup(data) {
    const map = Object.create(null);
    const arr = Array.isArray(data.users) ? data.users : [];
    arr.forEach(u => {
      if (u && u.name && u.board) map[String(u.name).toLowerCase()] = u.board;
    });
    return map;
  }

  function acctOf(p) {
    if (!p) return "";
    if (p.payAcct === "hdfc" || p.payAcct === "indus" || p.payAcct === "qr2" || p.payAcct === "fampay") return p.payAcct;
    if (/Automatic/i.test(p.method || "")) return "fampay";
    if (/Paid another way/i.test(p.method || "")) return "qr2";
    return "";
  }
  function acctLabel(p) {
    const a = acctOf(p);
    return a === "hdfc" ? "HDFC" : a === "indus" ? "IndusInd" : a === "fampay" ? "FamPay" : a === "qr2" ? "DCB" : "Untagged";
  }

  function applyFacetFilters(records, bMap, skipAccount) {
    return records.filter(p => {
      const b = p.board || bMap[String(p.name || "").toLowerCase()] || "Unspecified";
      if (st.board !== "ALL" && (st.board === "STATE" ? !C12Boards.state(b) : b !== st.board)) return false;
      if (st.cls !== "ALL" && (p.cls === "11" ? "11" : "12") !== st.cls) return false;
      const amt = Number(p.amount) || 0;
      const hasPromo = !!(p.promo && String(p.promo).trim());
      if (st.price === "249" && amt !== 249) return false;
      if (st.price === "799" && amt !== 799) return false;
      if (st.price === "199" && amt !== 199) return false;
      if (st.price === "PROMO" && !hasPromo) return false;
      const isAuto = /Automatic/i.test(p.method || "");
      if (st.method === "AUTO" && !isAuto) return false;
      if (st.method === "MANUAL" && isAuto) return false;
      if (!skipAccount && st.account !== "ALL") {
        const a = acctOf(p);
        if (st.account === "untagged" ? !!a : a !== st.account) return false;
      }
      return true;
    });
  }

  function sparkSvg(vals, color) {
    const list = vals.length > 1 ? vals : [0, vals[0] || 0];
    const maxV = Math.max(1, ...list);
    const W = 78, H = 24;
    const pts = list.map((v, idx) => {
      const x = (idx / Math.max(1, list.length - 1)) * W;
      const y = H - 3 - (v / maxV) * (H - 6);
      return x.toFixed(1) + "," + y.toFixed(1);
    }).join(" ");
    return `<svg class="sales-kpi__spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polyline fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/></svg>`;
  }

  function drawMainCanvas(canvas, series, prevSeries, pins) {
    if (!canvas || !canvas.parentElement) return;
    const wrap = canvas.parentElement;
    const W = Math.max(300, wrap.clientWidth || 640);
    const H = Math.max(200, wrap.clientHeight || 260);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const padL = 52, padR = 16, padT = 22, padB = 30;
    const pW = W - padL - padR, pH = H - padT - padB;
    const getVal = d => st.chartMode === "orders" ? d.orders : st.chartMode === "cum" ? d.cumRev : d.rev;
    const vals = series.map(getVal);
    const prevVals = (st.compare && prevSeries.length === series.length && st.chartMode !== "hourly")
      ? prevSeries.map(d => st.chartMode === "orders" ? d.orders : st.chartMode === "cum" ? d.cumRev : d.rev)
      : [];
    const maxV = Math.max(st.chartMode === "orders" ? 4 : 250, ...vals, ...prevVals) * 1.12;

    const xOf = i => series.length <= 1 ? padL + pW / 2 : padL + ((i + 0.5) * pW) / series.length;
    const yOf = v => padT + pH - (v / maxV) * pH;

    // Subtle horizontal grid
    ctx.font = "11px Archivo, system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let g = 0; g <= 4; g++) {
      const v = (maxV * g) / 4;
      const y = yOf(v);
      ctx.strokeStyle = "rgba(244,241,232,0.07)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      const lbl = st.chartMode === "orders"
        ? String(Math.round(v))
        : (v >= 1000 ? "\u20B9" + (v / 1000).toFixed(1) + "k" : "\u20B9" + Math.round(v));
      ctx.fillStyle = "rgba(244,241,232,0.52)";
      ctx.fillText(lbl, padL - 8, y);
    }

    // Subtle background bars for daily clarity
    const bw = Math.max(2, Math.min(24, (pW / Math.max(1, series.length)) * 0.56));
    series.forEach((d, idx) => {
      const x = xOf(idx), v = vals[idx], y = yOf(v);
      ctx.fillStyle = d.key === st.selectedDay ? "rgba(201,161,90,0.45)" : "rgba(201,161,90,0.18)";
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x - bw / 2, y, bw, Math.max(0, padT + pH - y), [3, 3, 0, 0]);
      else ctx.rect(x - bw / 2, y, bw, Math.max(0, padT + pH - y));
      ctx.fill();
    });

    // Previous-period dashed line
    if (prevVals.length === series.length && series.length > 1) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(148,163,184,0.48)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      prevVals.forEach((v, idx) => {
        const x = xOf(idx), y = yOf(v);
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();
    }

    // Primary smooth area fill + gold/sky line
    if (series.length > 0) {
      const grad = ctx.createLinearGradient(0, padT, 0, padT + pH);
      const strokeCol = st.chartMode === "orders" ? "#38bdf8" : "#c9a15a";
      grad.addColorStop(0, st.chartMode === "orders" ? "rgba(56,189,248,0.28)" : "rgba(201,161,90,0.30)");
      grad.addColorStop(1, "rgba(201,161,90,0.01)");

      ctx.beginPath();
      series.forEach((_, idx) => {
        const x = xOf(idx), y = yOf(vals[idx]);
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.lineTo(xOf(series.length - 1), padT + pH);
      ctx.lineTo(xOf(0), padT + pH);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      series.forEach((_, idx) => {
        const x = xOf(idx), y = yOf(vals[idx]);
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // Points, selected marker & campaign pins
    st.lastPlotPoints = [];
    const stepLbl = Math.max(1, Math.ceil(series.length / 7));
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    series.forEach((d, idx) => {
      const x = xOf(idx), y = yOf(vals[idx]);
      st.lastPlotPoints.push({ x, y, d, val: vals[idx], prev: prevVals[idx] || 0 });
      if (pins[d.key]) {
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath(); ctx.arc(x, padT - 9, 4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(56,189,248,0.35)";
        ctx.beginPath(); ctx.moveTo(x, padT - 4); ctx.lineTo(x, padT + pH); ctx.stroke();
      }
      if (series.length <= 31 || vals[idx] > 0 || d.key === st.selectedDay) {
        ctx.fillStyle = d.key === st.selectedDay ? "#34d399" : "#f4f1e8";
        ctx.beginPath(); ctx.arc(x, y, d.key === st.selectedDay ? 4.5 : 2.3, 0, Math.PI * 2); ctx.fill();
      }
      if (idx % stepLbl === 0 || idx === series.length - 1) {
        ctx.fillStyle = "rgba(244,241,232,0.52)";
        ctx.fillText(d.label, x, padT + pH + 8);
      }
    });
  }

  function wireCanvasInteractions(canvas, pins) {
    if (!canvas) return;
    const findNearest = (clientX) => {
      const rect = canvas.getBoundingClientRect();
      const lx = clientX - rect.left;
      let best = null, bestDist = 1e9;
      for (const pt of st.lastPlotPoints) {
        const dist = Math.abs(pt.x - lx);
        if (dist < bestDist) { bestDist = dist; best = pt; }
      }
      return best;
    };
    canvas.onmousemove = ev => {
      const pt = findNearest(ev.clientX);
      if (!pt) return hideTooltip();
      const d = pt.d;
      const pinNote = pins[d.key] ? `<div class="sales-tooltip__pin">Campaign: ${esc(pins[d.key])}</div>` : "";
      const prevLine = st.compare && st.chartMode !== "hourly"
        ? `<div class="sales-tooltip__row"><span>Prev period</span><b>${st.chartMode === "orders" ? pt.prev : inr(pt.prev)}</b></div>` : "";
      showTooltip(ev.clientX, ev.clientY, `
        <div class="sales-tooltip__d">${esc(d.fullLabel || d.label)}</div>
        <div class="sales-tooltip__row"><span>Revenue</span><b>${inr(d.rev)}</b></div>
        <div class="sales-tooltip__row"><span>Orders</span><b>${d.orders} (Avg ${d.orders ? inr(d.rev / d.orders) : "\u2014"})</b></div>
        <div class="sales-tooltip__row"><span>ISC / CBSE / State</span><b>${d.isc} / ${d.cbse} / ${d.state}</b></div>
        ${prevLine}${pinNote}
      `);
    };
    canvas.onmouseleave = hideTooltip;
    canvas.onclick = ev => {
      const pt = findNearest(ev.clientX);
      if (!pt || st.chartMode === "hourly") return;
      st.selectedDay = st.selectedDay === pt.d.key ? null : pt.d.key;
      renderSales();
    };
  }

  function renderSales(incomingData) {
    if (incomingData) {
      st.data = incomingData;
      st.renderedAt = Date.now();
    }
    const root = document.getElementById("admSalesRoot");
    if (!root || !st.data) return;

    const data = st.data;
    const bMap = buildBoardLookup(data);
    // Class + test lookups by name (accounts carry cls/test/owner; old records may not)
    const userInfo = Object.create(null);
    (Array.isArray(data.users) ? data.users : []).forEach(u => {
      if (!u || !u.name) return;
      const info = { cls: u.cls === "11" ? "11" : (u.cls ? "12" : ""), skip: !!(u.test || u.owner || u.isOwner || /^adnan merchant$/i.test(String(u.name).trim())) };
      userInfo[String(u.name).toLowerCase()] = info;
      (u.aliases || []).forEach(a => { userInfo[String(a).toLowerCase()] = info; });
    });
    const infoOf = p => userInfo[String(p && p.name || "").toLowerCase()] || {};
    // Make every record carry its real class (never default a Class 11 sale to 12)
    const allPaid = (Array.isArray(data.paid) ? data.paid : [])
      .filter(p => !(p.test || p.owner || infoOf(p).skip))
      .map(p => (p.cls === "11" || p.cls === "12") ? p : Object.assign({}, p, { cls: infoOf(p).cls || "12" }));
    const approvedBase = applyFacetFilters(allPaid.filter(p => p.status === "approved"), bMap, true);
    const approvedAll = applyFacetFilters(allPaid.filter(p => p.status === "approved"), bMap, false);
    const refundedAll = applyFacetFilters(allPaid.filter(p => p.status === "refunded"), bMap, false);
    const now = Date.now();
    const { startMs, endMs, prevStart, prevEnd, spanDays, todayDk, todayStart } = getWindowBounds(now, approvedAll);
    const tsOf = p => parseMs(p.decidedAt || p.time);

    const inWin = approvedAll.filter(p => { const t = tsOf(p); return t >= startMs && t < endMs; });
    const inWinBase = approvedBase.filter(p => { const t = tsOf(p); return t >= startMs && t < endMs; });
    const hdfOrders = inWinBase.filter(p => acctOf(p) === "hdfc");
    const indOrders = inWinBase.filter(p => acctOf(p) === "indus");
    const famOrders = inWinBase.filter(p => acctOf(p) === "fampay");
    const qr2Orders = inWinBase.filter(p => acctOf(p) === "qr2");
    const unOrders = inWinBase.filter(p => !acctOf(p));
    const prevWin = st.range === "all" ? [] : approvedAll.filter(p => { const t = tsOf(p); return t >= prevStart && t < prevEnd; });
    const refInWin = refundedAll.filter(p => { const t = tsOf(p); return t >= startMs && t < endMs; });

    const sumRev = arr => arr.reduce((a, p) => a + (Number(p.amount) || 0), 0);
    const refRev = refInWin.reduce((a, p) => a + (Number(p.refundedAmount != null ? p.refundedAmount : p.amount) || 0), 0);
    const c11 = inWin.filter(p => p.cls === "11"), c12 = inWin.filter(p => p.cls !== "11");
    const curRev = sumRev(inWin), prvRev = sumRev(prevWin);
    const curCnt = inWin.length, prvCnt = prevWin.length;
    const revDelta = prvRev > 0 ? Math.round(((curRev - prvRev) * 100) / prvRev) : (curRev > 0 ? 100 : 0);
    const cntDelta = prvCnt > 0 ? Math.round(((curCnt - prvCnt) * 100) / prvCnt) : (curCnt > 0 ? 100 : 0);

    // Daily buckets for selected window
    const dayKeys = [];
    for (let i = 0; i < spanDays; i++) dayKeys.push(istDayKey(startMs + i * DAY_MS));
    const bucket = Object.create(null);
    dayKeys.forEach(dk => { bucket[dk] = { key: dk, label: fmtShortDate(dk), fullLabel: fmtShortDate(dk) + " (Click to inspect)", rev: 0, orders: 0, isc: 0, cbse: 0, state: 0, cumRev: 0, items: [] }; });
    inWin.forEach(p => {
      const dk = istDayKey(tsOf(p));
      if (!dk || !bucket[dk]) return;
      const b = p.board || bMap[String(p.name || "").toLowerCase()] || "";
      bucket[dk].rev += Number(p.amount) || 0;
      bucket[dk].orders += 1;
      if (b === "ISC") bucket[dk].isc += 1; else if (b === "CBSE") bucket[dk].cbse += 1; else if (C12Boards.state(b)) bucket[dk].state += 1;
      bucket[dk].items.push(p);
    });
    let runningCum = 0;
    const series = dayKeys.map(dk => {
      runningCum += bucket[dk].rev;
      bucket[dk].cumRev = runningCum;
      return bucket[dk];
    });

    // Previous period buckets (aligned index-by-index)
    const prevSeries = [];
    if (st.range !== "all") {
      let pCum = 0;
      for (let i = 0; i < spanDays; i++) {
        const dk = istDayKey(prevStart + i * DAY_MS);
        const items = prevWin.filter(p => istDayKey(tsOf(p)) === dk);
        const rv = sumRev(items);
        pCum += rv;
        prevSeries.push({ key: dk, rev: rv, orders: items.length, cumRev: pCum });
      }
    }

    // Hourly today breakdown
    const hourlyToday = Array.from({ length: 24 }, (_, h) => ({ key: String(h), label: h % 3 === 0 ? fmtHr(h) : "", fullLabel: fmtHr(h) + " – " + fmtHr((h + 1) % 24) + " IST Today", rev: 0, orders: 0, isc: 0, cbse: 0, state: 0, cumRev: 0 }));
    const todayOrders = approvedAll.filter(p => istDayKey(tsOf(p)) === todayDk);
    todayOrders.forEach(p => {
      const d = toIST(tsOf(p));
      if (!d) return;
      const hr = d.getUTCHours();
      const b = p.board || bMap[String(p.name || "").toLowerCase()] || "";
      hourlyToday[hr].rev += Number(p.amount) || 0;
      hourlyToday[hr].orders += 1;
      if (b === "ISC") hourlyToday[hr].isc += 1; else if (b === "CBSE") hourlyToday[hr].cbse += 1; else if (C12Boards.state(b)) hourlyToday[hr].state += 1;
    });

    // Funnel & Leads data
    const todo = data.todo || {};
    const queueArr = (Array.isArray(data.queue) && data.queue.length) ? data.queue : (Array.isArray(todo.waiting) ? todo.waiting : []);
    const failedArr = Array.isArray(todo.failed) ? todo.failed : [];
    const seenDp = new Set();
    const didntPayArr = [...(Array.isArray(todo.didntPay) ? todo.didntPay : []), ...allPaid.filter(p => p.status === "didntpay")].filter(x => {
      const k = String(x.name || x.phone || x.time || "").trim().toLowerCase();
      if (!k || seenDp.has(k)) return false;
      seenDp.add(k);
      return true;
    });
    const unmatchedArr = Array.isArray(todo.unmatched) ? todo.unmatched : [];
    const funnelLocal = safeJson(FUNNEL_KEY, { payOpened: 0, demoClicked: 0, step1: 0, step4: 0 });

    const allLeads = [
      ...didntPayArr.map(x => ({ id: "dp:" + (x.name || x.phone || x.time), name: x.name || "Student", phone: x.phone || "", email: x.email || "", board: x.board || "", step: "Unpaid after QR", time: parseMs(x.time) })),
      ...failedArr.map(x => ({ id: "fl:" + (x.name || x.email || x.phone || x.time), name: x.name || x.email || "Visitor", phone: x.phone || "", email: x.email || "", board: x.board || "", step: x.step || x.reason || "Sign-up form", time: parseMs(x.time) }))
    ].sort((a, b) => b.time - a.time);

    const followedMap = safeJson(FOLLOW_KEY, {});
    const unfollowed = allLeads.filter(l => !followedMap[l.id]);
    const recoverableAmt = unfollowed.length * 249;

    // Month revenue & Goal
    const dtNow = toIST(now);
    const monthPrefix = dtNow.getUTCFullYear() + "-" + String(dtNow.getUTCMonth() + 1).padStart(2, "0");
    const monthPaid = approvedAll.filter(p => (istDayKey(tsOf(p)) || "").startsWith(monthPrefix));
    const monthRev = sumRev(monthPaid);
    const daysElapsed = Math.max(1, dtNow.getUTCDate());
    const daysInMonth = new Date(Date.UTC(dtNow.getUTCFullYear(), dtNow.getUTCMonth() + 1, 0)).getUTCDate();
    const runRate = Math.round((monthRev / daysElapsed) * daysInMonth);
    const goal = Math.max(1000, Number(safeJson(GOAL_KEY, 25000)) || 25000);
    const goalPct = Math.min(100, Math.round((monthRev * 100) / goal));
    const perDayNeeded = Math.max(0, Math.round((goal - monthRev) / Math.max(1, daysInMonth - daysElapsed + 1)));

    const totalStarted = approvedAll.length + queueArr.length + allLeads.length;
    const convRate = totalStarted ? Math.round((approvedAll.length * 100) / totalStarted) : 0;
    const todayRev = sumRev(todayOrders);

    // 7x24 IST Heatmap Matrix (Mon=0 .. Sun=6)
    const hmGrid = Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => ({ n: 0, rev: 0 })));
    inWin.forEach(p => {
      const d = toIST(tsOf(p));
      if (!d) return;
      const wd = (d.getUTCDay() + 6) % 7;
      const hr = d.getUTCHours();
      hmGrid[wd][hr].n += 1;
      hmGrid[wd][hr].rev += Number(p.amount) || 0;
    });
    const maxCellN = Math.max(1, ...hmGrid.flat().map(c => c.n));
    const hrTotals = Array(24).fill(0);
    hmGrid.forEach(row => row.forEach((c, h) => { hrTotals[h] += c.n; }));
    const topHours = hrTotals.map((n, h) => ({ n, h })).filter(x => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 3);

    // Offer vs Regular & Referrals
    const promoOrders = inWin.filter(p => p.promo && String(p.promo).trim());
    const regOrders = inWin.filter(p => !(p.promo && String(p.promo).trim()));
    const refMap = Object.create(null);
    inWin.forEach(p => {
      if (p.ref) {
        const rk = String(p.ref).trim();
        if (rk) refMap[rk] = (refMap[rk] || 0) + 1;
      }
    });
    const topRefs = Object.entries(refMap).sort((a, b) => b[1] - a[1]).slice(0, 5);

    const pins = safeJson(PINS_KEY, {});
    const pollArr = safeJson(POLL_KEY, []);
    const pollCounts = Object.create(null);
    pollArr.forEach(r => { if (r && r.reason) pollCounts[r.reason] = (pollCounts[r.reason] || 0) + 1; });

    const activeChartSeries = st.chartMode === "hourly" ? hourlyToday : series;
    const syncedSecs = Math.max(0, Math.round((Date.now() - (data.loadedAt || st.renderedAt)) / 1000));

    // Drill-down list for clicked day
    const drillOrders = st.selectedDay && bucket[st.selectedDay] ? bucket[st.selectedDay].items : [];

    // Lead table rows
    const shownLeads = st.leadFilter === "todo" ? unfollowed
      : st.leadFilter === "done" ? allLeads.filter(l => !!followedMap[l.id])
      : allLeads;

    root.innerHTML = `
      <!-- 1. TOP COMMAND BAR -->
      <div class="sales-cmd">
        <div class="sales-cmd__top">
          <div>
            <h1 class="sales-cmd__title">Sales Command Center <span class="sales-live-dot">Synced ${syncedSecs < 5 ? "live" : syncedSecs + "s ago"}</span></h1>
          </div>
          <div class="sales-cmd__actions">
            <button type="button" class="sales-btn" data-act="refresh">&#8635; Refresh</button>
            <button type="button" class="sales-btn" data-act="csv">&#8681; Export CSV</button>
            <button type="button" class="sales-btn sales-btn--accent" data-act="copy">&#128203; Copy Report</button>
          </div>
        </div>
        <div class="sales-filters">
          <div class="sales-seg" role="group" aria-label="Timeframe">
            ${[["today", "Today"], ["yesterday", "Yesterday"], ["7", "7D"], ["30", "30D"], ["90", "90D"], ["month", "This Month"], ["all", "All"], ["custom", "Custom"]].map(([k, lbl]) => `<button type="button" class="sales-seg__btn ${st.range === k ? "is-on" : ""}" data-range="${k}">${lbl}</button>`).join("")}
          </div>
          ${st.range === "custom" ? `<div class="sales-custom-dates"><input type="date" class="sales-date" id="c12SalesD1" value="${esc(st.startDate)}"><span>to</span><input type="date" class="sales-date" id="c12SalesD2" value="${esc(st.endDate)}"></div>` : ""}
          <select class="sales-select" id="c12SalesBoard" aria-label="Filter by board">
            <option value="ALL" ${st.board === "ALL" ? "selected" : ""}>Board: All</option>
            <option value="ISC" ${st.board === "ISC" ? "selected" : ""}>Board: ISC</option>
            <option value="CBSE" ${st.board === "CBSE" ? "selected" : ""}>Board: CBSE</option>
            <option value="STATE" ${st.board === "STATE" ? "selected" : ""}>Board: All State Boards</option>
            ${Object.keys(C12Boards.states).map(k => `<option value="ST-${k}" ${st.board === "ST-" + k ? "selected" : ""}>State: ${esc(C12Boards.states[k])}</option>`).join("")}
          </select>
          <select class="sales-select" id="c12SalesClass" aria-label="Filter by class">
            <option value="ALL" ${st.cls === "ALL" ? "selected" : ""}>Class: All</option>
            <option value="12" ${st.cls === "12" ? "selected" : ""}>Class 12</option>
            <option value="11" ${st.cls === "11" ? "selected" : ""}>Class 11</option>
          </select>
          <select class="sales-select" id="c12SalesPrice" aria-label="Filter by price or promo">
            <option value="ALL" ${st.price === "ALL" ? "selected" : ""}>Price: All</option>
            <option value="249" ${st.price === "249" ? "selected" : ""}>Price: ₹249</option>
            <option value="799" ${st.price === "799" ? "selected" : ""}>Price: ₹799</option>
            <option value="199" ${st.price === "199" ? "selected" : ""}>Price: ₹199</option>
            <option value="PROMO" ${st.price === "PROMO" ? "selected" : ""}>Promo codes only</option>
          </select>
          <select class="sales-select" id="c12SalesMethod" aria-label="Filter by approval">
            <option value="ALL" ${st.method === "ALL" ? "selected" : ""}>Approval: All</option>
            <option value="AUTO" ${st.method === "AUTO" ? "selected" : ""}>Auto-approved</option>
            <option value="MANUAL" ${st.method === "MANUAL" ? "selected" : ""}>Manual</option>
          </select>
          <select class="sales-select" id="c12SalesAcct" aria-label="Filter by payment account">
            <option value="ALL" ${st.account === "ALL" ? "selected" : ""}>Account: All</option>
            <option value="hdfc" ${st.account === "hdfc" ? "selected" : ""}>HDFC (Account A)</option>
            <option value="indus" ${st.account === "indus" ? "selected" : ""}>IndusInd (Account B)</option>
            <option value="qr2" ${st.account === "qr2" ? "selected" : ""}>DCB (Account C)</option>
            <option value="fampay" ${st.account === "fampay" ? "selected" : ""}>FamPay (old, paused)</option>
            <option value="untagged" ${st.account === "untagged" ? "selected" : ""}>Untagged (Older)</option>
          </select>
          <label class="sales-toggle"><input type="checkbox" id="c12SalesCmp" ${st.compare ? "checked" : ""}>Compare prev</label>
        </div>
      </div>

      <!-- 2. SALES PULSE -->
      <div class="sales-pulse ${st.range === "all" ? "" : (curRev >= prvRev ? "sales-pulse--up" : "sales-pulse--down")}">
        <b>${st.range === "all" ? `All-time cumulative revenue: ${inr(curRev)} across ${curCnt} paid students` : (curRev >= prvRev ? `&#9650; Revenue UP ${prvRev > 0 ? "+" + revDelta + "%" : "(new momentum)"} vs previous period (${inr(curRev)} vs ${inr(prvRev)})` : `&#9660; Revenue DOWN ${revDelta}% vs previous period (${inr(curRev)} vs ${inr(prvRev)})`)}</b>
        <span class="sales-pulse__sub">${unfollowed.length ? `${unfollowed.length} warm lead${unfollowed.length === 1 ? "" : "s"} (${inr(recoverableAmt)}) awaiting WhatsApp follow-up` : "All caught up on lead follow-ups!"}</span>
      </div>

      <!-- 3. 4 EXECUTIVE KPI CARDS -->
      <div class="sales-kpis">
        <div class="sales-kpi">
          <div class="sales-kpi__head"><span class="sales-kpi__label">Net Revenue</span><span class="sales-kpi__delta ${revDelta > 0 ? "sales-kpi__delta--up" : revDelta < 0 ? "sales-kpi__delta--down" : "sales-kpi__delta--flat"}">${st.range === "all" ? "ALL" : (revDelta >= 0 ? "+" : "") + revDelta + "%"}</span></div>
          <div class="sales-kpi__val">${inr(curRev)}</div>
          <div class="sales-kpi__foot"><span class="sales-kpi__sub">Avg ${curCnt ? inr(curRev / curCnt) : "\u2014"} &middot; Refunded ${inr(refRev)} (${refInWin.length})</span>${sparkSvg(series.slice(-14).map(d => d.rev), "#c9a15a")}</div>
        </div>
        <div class="sales-kpi">
          <div class="sales-kpi__head"><span class="sales-kpi__label">Paid Students</span><span class="sales-kpi__delta ${cntDelta > 0 ? "sales-kpi__delta--up" : cntDelta < 0 ? "sales-kpi__delta--down" : "sales-kpi__delta--flat"}">${st.range === "all" ? convRate + "% conv" : (cntDelta >= 0 ? "+" : "") + cntDelta + "%"}</span></div>
          <div class="sales-kpi__val">${curCnt}</div>
          <div class="sales-kpi__foot"><span class="sales-kpi__sub">${curCnt ? Math.round(inWin.filter(p => /Automatic/i.test(p.method || "")).length * 100 / curCnt) + "% auto" : "0%"} &middot; ${unmatchedArr.length} unmatched &middot; Class 11: ${c11.length} (${inr(sumRev(c11))}) &middot; Class 12: ${c12.length} (${inr(sumRev(c12))})</span>${sparkSvg(series.slice(-14).map(d => d.orders), "#38bdf8")}</div>
        </div>
        <div class="sales-kpi">
          <div class="sales-kpi__head"><span class="sales-kpi__label">Today (IST)</span><span class="sales-kpi__delta sales-kpi__delta--up">${todayOrders.length} today</span></div>
          <div class="sales-kpi__val">${inr(todayRev)}</div>
          <div class="sales-kpi__foot"><span class="sales-kpi__sub">Pace: ~${inr(runRate)}/mo</span>${sparkSvg(hourlyToday.slice(Math.max(0, dtNow.getUTCHours() - 10), dtNow.getUTCHours() + 1).map(h => h.rev), "#34d399")}</div>
        </div>
        <div class="sales-kpi">
          <div class="sales-kpi__head"><span class="sales-kpi__label">Recoverable Revenue</span><span class="sales-kpi__delta sales-kpi__delta--flat">${unfollowed.length} leads</span></div>
          <div class="sales-kpi__val">${inr(recoverableAmt)}</div>
          <div class="sales-kpi__foot"><span class="sales-kpi__sub">Unpaid &amp; stuck sign-ups</span></div>
        </div>
      </div>

      <!-- 3B. PAYMENT ACCOUNT SPLIT (HDFC A, IndusInd B, DCB C, FamPay old) -->
      <div class="sales-accts" aria-label="Payment account split">
        <button type="button" class="sales-acct sales-acct--hdf ${st.account === "hdfc" ? "is-active" : ""}" data-acctpick="hdfc">
          <div class="sales-acct__top"><span>HDFC (Account A)</span><b>${hdfOrders.length} orders</b></div>
          <div class="sales-acct__val">${inr(sumRev(hdfOrders))}</div>
        </button>
        <button type="button" class="sales-acct sales-acct--ind ${st.account === "indus" ? "is-active" : ""}" data-acctpick="indus">
          <div class="sales-acct__top"><span>IndusInd (Account B)</span><b>${indOrders.length} orders</b></div>
          <div class="sales-acct__val">${inr(sumRev(indOrders))}</div>
        </button>
        <button type="button" class="sales-acct sales-acct--qr2 ${st.account === "qr2" ? "is-active" : ""}" data-acctpick="qr2">
          <div class="sales-acct__top"><span>DCB (Account C)</span><b>${qr2Orders.length} orders</b></div>
          <div class="sales-acct__val">${inr(sumRev(qr2Orders))}</div>
        </button>
        <button type="button" class="sales-acct sales-acct--fam ${st.account === "fampay" ? "is-active" : ""}" data-acctpick="fampay">
          <div class="sales-acct__top"><span>FamPay (old, paused)</span><b>${famOrders.length} orders</b></div>
          <div class="sales-acct__val">${inr(sumRev(famOrders))}</div>
        </button>
        ${unOrders.length ? `<button type="button" class="sales-acct sales-acct--un ${st.account === "untagged" ? "is-active" : ""}" data-acctpick="untagged">
          <div class="sales-acct__top"><span>Untagged (Older)</span><b>${unOrders.length} orders</b></div>
          <div class="sales-acct__val">${inr(sumRev(unOrders))}</div>
        </button>` : ""}
      </div>

      <!-- 4. MONTHLY GOAL TRACKER -->
      <div class="sales-goal">
        <div class="sales-goal__top">
          <span><b>Monthly Target:</b> ${inr(monthRev)} of ${inr(goal)} (${goalPct}%) &middot; ${perDayNeeded > 0 ? `Need ${inr(perDayNeeded)}/day to hit goal` : "Monthly goal achieved!"}</span>
          <button type="button" class="sales-btn" data-act="goal">Edit goal</button>
        </div>
        <div class="sales-goal__track"><div class="sales-goal__fill" style="width:${goalPct}%"></div></div>
      </div>

      <!-- 5. INTERACTIVE MAIN CHART + CLICK TO INSPECT -->
      <div class="sales-card">
        <div class="sales-card__head">
          <div>
            <h2 class="sales-card__title">Interactive Revenue &amp; Orders Trend</h2>
            <p class="sales-card__sub">Hover any point for exact breakdown &middot; Click any day to inspect students who paid &middot; Pin Instagram campaigns</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <div class="sales-seg">
              ${[["rev", "Revenue ₹"], ["orders", "Orders"], ["cum", "Cumulative"], ["hourly", "Hourly Today"]].map(([m, l]) => `<button type="button" class="sales-seg__btn ${st.chartMode === m ? "is-on" : ""}" data-cmode="${m}">${l}</button>`).join("")}
            </div>
            <button type="button" class="sales-btn" data-act="addpin">+ Pin Campaign</button>
          </div>
        </div>
        <div class="sales-canvas-wrap"><canvas id="c12SalesCanvas"></canvas></div>
        ${Object.keys(pins).length ? `<div class="sales-pin-bar">${Object.entries(pins).map(([dk, txt]) => `<span class="sales-pin-chip"><b>${esc(dk.slice(5))}:</b> ${esc(txt)} <button type="button" data-delpin="${esc(dk)}" aria-label="Remove pin">&times;</button></span>`).join("")}</div>` : ""}
        ${st.selectedDay ? `
          <div class="sales-drill">
            <div class="sales-drill__head">
              <span>Orders on ${esc(st.selectedDay)} (${drillOrders.length} &middot; ${inr(sumRev(drillOrders))})</span>
              <button type="button" class="sales-btn" data-act="closedrill">Close</button>
            </div>
            ${drillOrders.length ? `<div class="sales-table-wrap"><table class="sales-table"><thead><tr><th>Time (IST)</th><th>Student</th><th>Board</th><th>Amount</th><th>Account</th><th>Promo</th><th>UTR</th><th>Mode</th></tr></thead><tbody>${drillOrders.map(o => { const ac = acctOf(o); return `<tr><td>${esc(fmtISTTime(tsOf(o)))}</td><td><b>${esc(o.name || "")}</b></td><td><span class="sales-tag sales-tag--blue">${esc(o.board || bMap[String(o.name || "").toLowerCase()] || "\u2014")}</span></td><td>${inr(o.amount)}</td><td><span class="sales-tag ${ac === "fampay" ? "sales-tag--green" : ac === "qr2" ? "sales-tag--blue" : ac === "indus" ? "sales-tag--gold" : ""}">${acctLabel(o)}</span></td><td>${o.promo ? `<span class="sales-tag sales-tag--gold">${esc(o.promo)}</span>` : "\u2014"}</td><td>${esc(o.utr || "\u2014")}</td><td>${/Automatic/i.test(o.method || "") ? '<span class="sales-tag sales-tag--green">Auto</span>' : "Manual"}</td></tr>`; }).join("")}</tbody></table></div>` : `<p class="sales-card__sub">No paid orders recorded on ${esc(st.selectedDay)} under current filters.</p>`}
          </div>` : ""}
      </div>

      <!-- 6. 7x24 HEATMAP + DROP-OFF FUNNEL & MIX -->
      <div class="sales-grid2">
        <div class="sales-card">
          <div class="sales-card__head">
            <div>
              <h2 class="sales-card__title">7&times;24 IST Purchase Heatmap</h2>
              <p class="sales-card__sub">Exact day &amp; hour students pay in India Standard Time</p>
            </div>
          </div>
          <div class="sales-hm-wrap">
            <div class="sales-hm" id="c12SalesHm">
              <span></span>${Array.from({ length: 24 }, (_, h) => `<span class="sales-hm__hd">${h % 3 === 0 ? fmtHr(h) : ""}</span>`).join("")}
              ${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((dn, w) => `<span class="sales-hm__day">${dn}</span>` + hmGrid[w].map((c, h) => {
                const lv = c.n === 0 ? "" : c.n >= maxCellN * 0.75 ? "lv4" : c.n >= maxCellN * 0.45 ? "lv3" : c.n >= maxCellN * 0.2 ? "lv2" : "lv1";
                return `<span class="sales-hm__cell ${lv}" data-hmd="${dn}" data-hmh="${h}" data-hmn="${c.n}" data-hmr="${c.rev}"></span>`;
              }).join("")).join("")}
            </div>
          </div>
          <div class="sales-golden">
            ${topHours.length ? topHours.map((x, idx) => `<span>#${idx + 1} Peak: ${fmtHr(x.h)}–${fmtHr((x.h + 1) % 24)} IST (${x.n} sales)</span>`).join("") : `<span>Golden posting windows appear automatically once sales are in range</span>`}
          </div>
        </div>

        <div class="sales-card">
          <div class="sales-card__head">
            <div>
              <h2 class="sales-card__title">Drop-Off Funnel, Offers &amp; Board Mix</h2>
              <p class="sales-card__sub">Where prospects drop + which board / price converts best</p>
            </div>
          </div>
          <div class="sales-funnel">
            ${[
              ["Sign-ups Started", totalStarted, "#38bdf8"],
              ["Reached QR / Waiting", approvedAll.length + queueArr.length + didntPayArr.length, "#a78bfa"],
              ["Paid & Approved", approvedAll.length, "#34d399"]
            ].map(([lbl, cnt, col]) => {
              const pct = totalStarted ? Math.round((cnt * 100) / totalStarted) : 0;
              return `<div class="sales-fn-row"><div class="sales-fn-meta"><span>${lbl}</span><b>${cnt} (${pct}%)</b></div><div class="sales-fn-track"><i style="width:${pct}%;background:${col}"></i></div></div>`;
            }).join("")}
          </div>
          <div class="sales-grid2" style="margin-top:14px">
            <div>
              <div class="sales-mix-blk">
                <h4>By Board &amp; Offer</h4>
                ${[["ISC", inWin.filter(p => (p.board || bMap[String(p.name || "").toLowerCase()]) === "ISC").length],
                   ["CBSE", inWin.filter(p => (p.board || bMap[String(p.name || "").toLowerCase()]) === "CBSE").length],
                   ["State Boards", inWin.filter(p => C12Boards.state(p.board || bMap[String(p.name || "").toLowerCase()])).length],
                   ["Promo Orders", promoOrders.length],
                   ["Full / Direct", regOrders.length]
                  ].map(([k, v]) => `<div class="sales-mix-row"><span>${k}</span><div class="sales-mix-bar"><i style="width:${curCnt ? Math.round(v * 100 / curCnt) : 0}%"></i></div><b>${v}</b></div>`).join("")}
              </div>
            </div>
            <div>
              <div class="sales-mix-blk">
                <h4>Exit Reasons &amp; Referrals</h4>
                ${Object.entries(pollCounts).length
                  ? Object.entries(pollCounts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `<div class="sales-mix-row"><span>${esc(k)}</span><div class="sales-mix-bar"><i style="width:100%;background:#f87171"></i></div><b>${v}</b></div>`).join("")
                  : `<p class="sales-card__sub">Local funnel hits: ${funnelLocal.payOpened || 0} opens &middot; ${funnelLocal.demoClicked || 0} demos</p>`}
                ${topRefs.length ? `<h4 style="margin-top:8px">Top Referrers</h4>` + topRefs.map(([k, v]) => `<div class="sales-mix-row"><span>@${esc(k)}</span><div class="sales-mix-bar"><i style="width:100%;background:#34d399"></i></div><b>${v}</b></div>`).join("") : ""}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 7. CRM LEAD RECOVERY TABLE -->
      <div class="sales-card">
        <div class="sales-card__head">
          <div>
            <h2 class="sales-card__title">CRM Lead Recovery (${unfollowed.length} pending follow-up)</h2>
            <p class="sales-card__sub">Unpaid &amp; stuck sign-ups — send a 1-click WhatsApp nudge and mark Followed Up so you never double-message</p>
          </div>
          <div class="sales-seg">
            ${[["todo", `Needs Follow-up (${unfollowed.length})`], ["done", `Followed Up (${allLeads.length - unfollowed.length})`], ["all", `All (${allLeads.length})`]].map(([k, l]) => `<button type="button" class="sales-seg__btn ${st.leadFilter === k ? "is-on" : ""}" data-lfilt="${k}">${l}</button>`).join("")}
          </div>
        </div>
        ${shownLeads.length ? `
          <div class="sales-table-wrap">
            <table class="sales-table">
              <thead><tr><th>Student</th><th>Stopped At</th><th>Phone / Board</th><th>Action</th></tr></thead>
              <tbody>
                ${shownLeads.slice(0, 20).map(l => {
                  const ph = String(l.phone || "").replace(/[^0-9]/g, "");
                  const isDone = !!followedMap[l.id];
                  const waHref = ph.length >= 10
                    ? "https://wa.me/" + (ph.length === 10 ? "91" + ph : ph) + "?text=" + encodeURIComponent("Hi " + (l.name || "") + "! Saw you started signing up for AM Study Portal, Class 12 (108+ 3D Physics, Chemistry & Biology practical labs + notes). Need any help unlocking your access?")
                    : "";
                  return `<tr>
                    <td><b>${esc(l.name)}</b></td>
                    <td><span class="sales-tag">${esc(l.step)}</span></td>
                    <td>${esc(l.phone || l.email || "\u2014")} ${l.board ? `<span class="sales-tag sales-tag--blue">${esc(C12Boards.label(l.board))}</span>` : ""}</td>
                    <td style="display:flex;gap:6px;flex-wrap:wrap">
                      ${waHref ? `<a class="sales-btn sales-btn--wa" href="${waHref}" target="_blank" rel="noopener">WhatsApp</a>` : ""}
                      <button type="button" class="sales-btn ${isDone ? "sales-btn--done" : ""}" data-follow="${esc(l.id)}">${isDone ? "Followed Up ✓" : "Mark Followed Up"}</button>
                    </td>
                  </tr>`;
                }).join("")}
              </tbody>
            </table>
          </div>` : `<p class="sales-card__sub">No leads in this view.</p>`}
      </div>
    `;

    // Wire canvas & interactions (store latest series on st.lastChart so ResizeObserver never draws stale zero data)
    st.lastChart = { series: activeChartSeries, prev: prevSeries, pins };
    const canvas = document.getElementById("c12SalesCanvas");
    drawMainCanvas(canvas, activeChartSeries, prevSeries, pins);
    wireCanvasInteractions(canvas, pins);

    if (!st.scrollBound) {
      st.scrollBound = true;
      window.addEventListener("scroll", hideTooltip, { passive: true });
    }

    if (!st.ro && typeof ResizeObserver === "function") {
      st.ro = new ResizeObserver(() => {
        const cv = document.getElementById("c12SalesCanvas");
        if (cv && cv.offsetParent !== null && st.lastChart) {
          drawMainCanvas(cv, st.lastChart.series, st.lastChart.prev, st.lastChart.pins);
        }
      });
      st.ro.observe(root);
    }

    // Heatmap hover tooltip
    const hm = document.getElementById("c12SalesHm");
    if (hm) {
      hm.onmousemove = ev => {
        const cell = ev.target.closest(".sales-hm__cell");
        if (!cell) return hideTooltip();
        const dn = cell.dataset.hmd, hr = Number(cell.dataset.hmh), n = Number(cell.dataset.hmn), rv = Number(cell.dataset.hmr);
        showTooltip(ev.clientX, ev.clientY, `<div class="sales-tooltip__d">${dn} &middot; ${fmtHr(hr)}–${fmtHr((hr + 1) % 24)} IST</div><div class="sales-tooltip__row"><span>Orders</span><b>${n}</b></div><div class="sales-tooltip__row"><span>Revenue</span><b>${inr(rv)}</b></div>`);
      };
      hm.onmouseleave = hideTooltip;
    }

    // Event bindings (single clean delegated listener)
    root.onclick = ev => {
      const rBtn = ev.target.closest("[data-range]");
      if (rBtn) {
        st.range = rBtn.dataset.range;
        if (st.range === "custom" && (!st.startDate || !st.endDate)) {
          st.startDate = istDayKey(todayStart - 6 * DAY_MS) || todayDk;
          st.endDate = todayDk;
        }
        st.selectedDay = null;
        return renderSales();
      }
      const apBtn = ev.target.closest("[data-acctpick]");
      if (apBtn) {
        const pick = apBtn.dataset.acctpick;
        st.account = st.account === pick ? "ALL" : pick;
        st.selectedDay = null;
        return renderSales();
      }
      const cBtn = ev.target.closest("[data-cmode]");
      if (cBtn) { st.chartMode = cBtn.dataset.cmode; return renderSales(); }
      const lBtn = ev.target.closest("[data-lfilt]");
      if (lBtn) { st.leadFilter = lBtn.dataset.lfilt; return renderSales(); }
      const delPin = ev.target.closest("[data-delpin]");
      if (delPin) {
        const p = safeJson(PINS_KEY, {});
        delete p[delPin.dataset.delpin];
        saveJson(PINS_KEY, p);
        return renderSales();
      }
      const flw = ev.target.closest("[data-follow]");
      if (flw) {
        const fm = safeJson(FOLLOW_KEY, {});
        const id = flw.dataset.follow;
        if (fm[id]) delete fm[id]; else fm[id] = Date.now();
        saveJson(FOLLOW_KEY, fm);
        return renderSales();
      }
      const actBtn = ev.target.closest("[data-act]");
      if (!actBtn) return;
      const act = actBtn.dataset.act;
      if (act === "closedrill") { st.selectedDay = null; return renderSales(); }
      if (act === "refresh" && typeof st.data.onRefresh === "function") { st.data.onRefresh(); return; }
      if (act === "goal") {
        const next = prompt("Enter monthly revenue goal in ₹:", String(goal));
        if (next && Number(next) >= 500) { saveJson(GOAL_KEY, Math.round(Number(next))); renderSales(); }
        return;
      }
      if (act === "addpin") {
        const dk = prompt("Date (YYYY-MM-DD, IST):", st.selectedDay || todayDk);
        if (!dk || !/^\d{4}-\d{2}-\d{2}$/.test(dk)) return;
        const note = prompt("Campaign / Offer note (e.g. 'Last Day ₹249 IG Story'):", "");
        if (!note) return;
        const p = safeJson(PINS_KEY, {}); p[dk] = note.trim(); saveJson(PINS_KEY, p);
        return renderSales();
      }
      if (act === "copy") {
        const txt = [
          `AM Study Portal — Sales Report (${st.range === "all" ? "All Time" : st.range + " Window"} · Board: ${st.board} · Account: ${st.account})`,
          `Revenue: ${inr(curRev)} (${curCnt} paid · Avg ${curCnt ? inr(curRev / curCnt) : "—"})`,
          `Accounts: HDFC ${inr(sumRev(hdfOrders))} (${hdfOrders.length}) | IndusInd ${inr(sumRev(indOrders))} (${indOrders.length}) | FamPay (old) ${inr(sumRev(famOrders))} (${famOrders.length}) | DCB ${inr(sumRev(qr2Orders))} (${qr2Orders.length})`,
          `Today (IST): ${todayOrders.length} paid · ${inr(todayRev)}`,
          `Month Goal: ${inr(monthRev)} / ${inr(goal)} (${goalPct}%)`,
          `Golden Hours (IST): ${topHours.length ? topHours.map(x => fmtHr(x.h) + " (" + x.n + ")").join(", ") : "N/A"}`,
          `Funnel: ${totalStarted} started -> ${approvedAll.length} paid (${convRate}%) | ${unfollowed.length} leads to nudge (${inr(recoverableAmt)})`
        ].join("\n");
        try { navigator.clipboard.writeText(txt); } catch {}
        actBtn.textContent = "Copied ✓";
        setTimeout(() => renderSales(), 1500);
        return;
      }
      if (act === "csv") {
        const rows = [["Date_IST", "Time_IST", "Student", "Board", "Amount", "Account", "Promo", "UTR", "Mode", "Phone", "Email"]];
        inWin.forEach(p => {
          const t = tsOf(p);
          rows.push([
            istDayKey(t) || "", fmtISTTime(t), p.name || "",
            p.board || bMap[String(p.name || "").toLowerCase()] || "",
            Number(p.amount || 0), acctLabel(p), p.promo || "", p.utr || "", p.method || "", p.phone || "", p.email || ""
          ].map(v => { let q = String(v); if (/^[=+\-@\t\r]/.test(q) && !/^[+-]?\d+(\.\d+)?$/.test(q)) q = "'" + q; return `"${q.replace(/"/g, '""')}"`; }));
        });
        const blob = new Blob([rows.map(r => r.join(",")).join("\n")], { type: "text/csv;charset=utf-8;" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `class12-sales-${todayDk}.csv`;
        a.click();
      }
    };

    root.onchange = ev => {
      if (ev.target.id === "c12SalesBoard") { st.board = ev.target.value; st.selectedDay = null; renderSales(); }
      else if (ev.target.id === "c12SalesClass") { st.cls = ev.target.value; st.selectedDay = null; renderSales(); }
      else if (ev.target.id === "c12SalesPrice") { st.price = ev.target.value; st.selectedDay = null; renderSales(); }
      else if (ev.target.id === "c12SalesMethod") { st.method = ev.target.value; st.selectedDay = null; renderSales(); }
      else if (ev.target.id === "c12SalesAcct") { st.account = ev.target.value; st.selectedDay = null; renderSales(); }
      else if (ev.target.id === "c12SalesCmp") { st.compare = !!ev.target.checked; renderSales(); }
      else if (ev.target.id === "c12SalesD1") { st.startDate = ev.target.value; st.selectedDay = null; renderSales(); }
      else if (ev.target.id === "c12SalesD2") { st.endDate = ev.target.value; st.selectedDay = null; renderSales(); }
    };
  }

  window.C12Sales = {
    render: renderSales,
    getState: () => Object.assign({}, st),
  };
})();
