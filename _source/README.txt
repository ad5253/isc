HOW THIS SITE IS BUILT (for future Claude sessions)
Edit ONLY: _source/script.src.js (all site code, admin included) and _source/style.src.css.
Then run:  node _source/build.js .   (from the repo folder; needs acorn, acorn-walk, esbuild)
It writes the minified script.js, admin.js (admin panel, loaded only when admin opens), style.css,
and stamps ?v=<fingerprint> into index.html. Never edit script.js / admin.js / style.css by hand.
Backend: gas/Code.gs and src/app.js live in the isc-core repo (separate).
