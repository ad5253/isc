// Build script: node build.js <outDir>
// Reads script.src.js + style.src.css, writes minified script.js, admin.js, style.css into <outDir>
// and stamps the ?v=<hash> numbers into <outDir>/index.html and the admin loader. Needs: acorn, acorn-walk, esbuild.
const NM = process.env.NM || '/opt/npm-tools/node_modules';
const acorn = require(NM + '/acorn'), walk = require(NM + '/acorn-walk'), esbuild = require(NM + '/esbuild');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const out = path.resolve(process.argv[2] || '..');
const src = fs.readFileSync(path.join(__dirname, 'script.src.js'), 'utf8');
const lines = src.split('\n');
const ln = (re) => lines.findIndex(l => re.test(l)) + 1;
const A0 = ln(/^  \/\/ ── Admin Dashboard/), A1 = ln(/^  \/\/ ═══ 4 Dec 2026: accounts, money check/) - 1,
      B0 = ln(/^  \/\/ ── Admin: health box/), B1 = ln(/^  \/\/ ── Utility ──/) - 1;
if (!(A0 && A1 > A0 && B0 && B1 > B0)) throw new Error('admin markers not found ' + [A0, A1, B0, B1]);
const ast = acorn.parse(src, { ecmaVersion: 2022, locations: true });
const body = ast.body[0].expression.callee.body.body;
const inAdm = (l) => (l >= A0 && l <= A1) || (l >= B0 && l <= B1);
const namesOf = (s) => { const o = []; const g = (p) => { if (!p) return; if (p.type === 'Identifier') o.push(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach(q => g(q.value || q.argument)); else if (p.type === 'ArrayPattern') p.elements.forEach(g); else if (p.type === 'AssignmentPattern') g(p.left); };
  if (s.type === 'FunctionDeclaration') o.push(s.id.name); if (s.type === 'VariableDeclaration') s.declarations.forEach(d => g(d.id)); return o; };
const refs = (s) => { const set = new Set(); walk.full(s, n => { if (n.type === 'Identifier') set.add(n.name); }); return set; };
const stm = body.map(s => ({ s, names: namesOf(s), admin: inAdm(s.loc.start.line) }));
const KEEP = new Set(['initAdminUI', 'enterAdmin', 'refreshAdmin']);
for (let it = 0; it < 30; it++) {
  const an = new Map(); stm.filter(x => x.admin).forEach(x => x.names.forEach(n => an.set(n, x)));
  const need = new Set(); stm.filter(x => !x.admin).forEach(x => refs(x.s).forEach(n => { if (an.has(n) && !KEEP.has(n)) need.add(an.get(n)); }));
  if (!need.size) break; need.forEach(x => x.admin = false);
}
const A = stm.filter(x => x.admin), O = stm.filter(x => !x.admin);
const adminNames = new Set(), outerNames = new Map();
A.forEach(x => x.names.forEach(n => adminNames.add(n)));
O.forEach(x => x.names.forEach(n => outerNames.set(n, x.s.type === 'VariableDeclaration' ? x.s.kind : 'function')));
// names the admin file needs from the outer part
const needIn = new Set(); A.forEach(x => refs(x.s).forEach(n => { if (outerNames.has(n) && !adminNames.has(n)) needIn.add(n); }));
// outer variables that get reassigned anywhere -> must be read live (getter) instead of copied
const assignedAll = new Set(); walk.full(ast, n => { if (n.type === 'AssignmentExpression' && n.left.type === 'Identifier') assignedAll.add(n.left.name); if (n.type === 'UpdateExpression' && n.argument.type === 'Identifier') assignedAll.add(n.argument.name); });
const live = [...needIn].filter(n => outerNames.get(n) !== 'function' && assignedAll.has(n));
// safety: admin must never assign an outer variable
A.forEach(x => walk.full(x.s, n => { const nm = n.type === 'AssignmentExpression' && n.left.type === 'Identifier' ? n.left.name : n.type === 'UpdateExpression' && n.argument.type === 'Identifier' ? n.argument.name : null; if (nm && needIn.has(nm)) throw new Error('admin assigns outer variable ' + nm); }));
// admin pieces assigned from outside?
O.forEach(x => walk.full(x.s, n => { const nm = n.type === 'AssignmentExpression' && n.left.type === 'Identifier' ? n.left.name : null; if (nm && adminNames.has(nm)) throw new Error('outer assigns admin variable ' + nm); }));
// ---- admin text, with live variables rewritten to ctx.<name>
let adminText = '';
A.forEach(x => {
  let t = src.slice(x.s.start, x.s.end); const edits = [];
  walk.ancestor(x.s, { Identifier(n, st, anc) {
    if (!live.includes(n.name)) return; const p = anc[anc.length - 2];
    if (p && p.type === 'MemberExpression' && p.property === n && !p.computed) return;
    if (p && p.type === 'Property' && p.key === n && !p.computed && !p.shorthand) return;
    if (p && p.type === 'Property' && p.shorthand) { edits.push([n.start - x.s.start, n.end - x.s.start, n.name + ': ctx.' + n.name]); return; }
    edits.push([n.start - x.s.start, n.end - x.s.start, 'ctx.' + n.name]); } });
  edits.sort((a, b) => b[0] - a[0]).forEach(([a, b, r]) => { t = t.slice(0, a) + r + t.slice(b); });
  adminText += t + '\n';
});
const plain = [...needIn].filter(n => !live.includes(n));
const adminSrc = '(function(){"use strict";window.__c12admin=function(ctx){const {' + plain.join(',') + '}=ctx;\n' + adminText +
  '\nreturn {initAdminUI,enterAdmin,refreshAdmin};};})();\n';
const adminMin = esbuild.transformSync(adminSrc, { minify: true, target: 'es2020', legalComments: 'none' }).code;
const h = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 10);
const adminHash = h(adminMin);
fs.writeFileSync(path.join(out, 'admin.js'), adminMin);
// ---- outer text: remove admin statements, add the lazy loader
let outer = '', pos = 0;
A.forEach(x => { outer += src.slice(pos, x.s.start); pos = x.s.end; }); outer += src.slice(pos);
const ctxObj = plain.map(n => n).join(', ') + (live.length ? ', ' + live.map(n => 'get ' + n + '() { return ' + n + '; }').join(', ') : '');
const stub = `
  // ── Admin panel: its code lives in admin.js and is fetched only when someone opens the admin screen ──
  let __admMod = null, __admWait = null;
  function __loadAdmin() {
    if (__admMod) return Promise.resolve(__admMod);
    if (__admWait) return __admWait;
    __admWait = new Promise((resolve, reject) => {
      const s = document.createElement("script"); s.src = "admin.js?v=${adminHash}";
      s.onload = () => { try { __admMod = window.__c12admin({ ${ctxObj} }); __admMod.initAdminUI(); resolve(__admMod); } catch (e) { __admWait = null; reject(e); } };
      s.onerror = () => { __admWait = null; reject(new Error("admin.js did not load")); };
      document.head.appendChild(s);
    });
    return __admWait;
  }
  function initAdminUI() { /* nothing to do until admin is opened */ }
  function enterAdmin() { __loadAdmin().then(a => a.enterAdmin()).catch(() => showToast("Couldn't open the admin panel. Check your internet and try again.")); }
  function refreshAdmin(fresh) { if (__admMod) return __admMod.refreshAdmin(fresh); }
`;
const last = body[body.length - 1]; const cut = last.end - (pos > 0 ? 0 : 0);
// insert stub after the last remaining top-level statement of the IIFE body
const lastKept = O[O.length - 1].s; // position in original src
const idx = outer.length - (src.length - lastKept.end); // translate to outer coordinates (tail is untouched after pos)
outer = outer.slice(0, idx) + '\n' + stub + outer.slice(idx);
const outerMin = esbuild.transformSync(outer, { minify: true, target: 'es2020', legalComments: 'none' }).code;
fs.writeFileSync(path.join(out, 'script.js'), outerMin);
const css = esbuild.transformSync(fs.readFileSync(path.join(__dirname, 'style.src.css'), 'utf8'), { loader: 'css', minify: true }).code;
fs.writeFileSync(path.join(out, 'style.css'), css);
// ---- stamp index.html
const ip = path.join(out, 'index.html'); let html = fs.readFileSync(ip, 'utf8');
html = html.replace(/script\.js\?v=[\w]+/, 'script.js?v=' + h(outerMin)).replace(/style\.css\?v=[\w]+/, 'style.css?v=' + h(css));
fs.writeFileSync(ip, html);
console.log({ adminBytes: adminMin.length, outerBytes: outerMin.length, cssBytes: css.length, imports: plain.length, live, adminHash, srcBytes: src.length });
