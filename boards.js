/* Class 12 Portal - boards and State Boards (one place for the state list and for which 3D labs each state sees).
   A student's board is saved as "ISC", "CBSE" or "ST-XX" (State Board, XX = a code below).
   Adding a state: add it here AND to STATE_CODES in the backend (isc-core/gas/Code.gs). */
(function () {
  var STATES = {
    AP: "Andhra Pradesh", AS: "Assam", CG: "Chhattisgarh", GA: "Goa", GJ: "Gujarat", HR: "Haryana",
    HP: "Himachal Pradesh", JK: "Jammu & Kashmir", JH: "Jharkhand", KA: "Karnataka", KL: "Kerala",
    MP: "Madhya Pradesh", ML: "Meghalaya", MZ: "Mizoram", RJ: "Rajasthan", TR: "Tripura",
    UP: "Uttar Pradesh", UK: "Uttarakhand"
  };
  var ACTIVITIES = ["activity-inductor-impedance", "activity-multimeter-usage", "activity-household-circuit", "activity-assemble-circuit",
    "activity-correct-open-circuit", "activity-identify-components", "activity-multimeter-diode-led", "activity-ldr-intensity",
    "activity-glass-slab-lateral-deviation", "activity-thin-slit-diffraction", "activity-image-formation-lens-mirror"];
  /* Starting point for every state = the CBSE (NCERT) labs.
     checked: subjects where the state's own practical list was read. hide: labs not on that list. add: ISC labs that are on it.
     States not named here get the full NCERT set until their list is checked. */
  var LABS = {
    HR: { checked: ["physics", "chemistry"], hide: ["surface-chemistry-colloids", "kinetics-iodide-h2o2", "paper-chromatography", "kmno4-vs-fas", "salt-analysis-co-no3-2"] },
    UK: { checked: ["physics", "chemistry", "biology"], hide: ["spotting-xeric-aquatic-adaptations"] },
    HP: { checked: ["physics", "chemistry"], hide: ["potential-fall-potentiometer", "two-convex-lenses", "surface-chemistry-colloids"] },
    CG: { checked: ["physics", "chemistry"], hide: ["liquid-refractive-index-concave-mirror", "activity-multimeter-diode-led", "activity-ldr-intensity"] },
    AS: { checked: ["physics", "chemistry"], hide: ["combination-of-resistances", "two-convex-lenses", "refractive-index-water", "concave-mirror", "convex-mirror",
      "galvanometer-half-deflection", "galvanometer-conversion", "sonometer-ac-frequency", "glass-slab-travelling-microscope", "liquid-refractive-index-concave-mirror",
      "activity-inductor-impedance", "activity-multimeter-diode-led", "activity-ldr-intensity", "activity-thin-slit-diffraction"] },
    GA: { checked: ["physics"], hide: ["potential-fall-potentiometer", "two-convex-lenses", "concave-lens"].concat(ACTIVITIES) },
    TR: { checked: ["physics", "chemistry"], hide: ["potential-fall-potentiometer", "two-convex-lenses", "concave-lens", "liquid-refractive-index-concave-mirror",
      "kinetics-thiosulphate", "kinetics-iodide-h2o2", "glucose-tests", "proteins", "surface-chemistry-colloids", "thermochemistry-enthalpy", "electrochemistry-daniell-cell",
      "paper-chromatography", "preparation-mohrs-salt", "preparation-acetanilide", "salt-analysis-nh4-no2"].concat(ACTIVITIES) },
    UP: { checked: ["physics", "chemistry", "biology"], add: ["internal-resistance", "convex-lens-displacement"],
      hide: ["potential-fall-potentiometer", "two-convex-lenses", "sonometer-ac-frequency", "liquid-refractive-index-concave-mirror", "spotting-xeric-aquatic-adaptations"].concat(ACTIVITIES) },
    KA: { checked: ["chemistry"], hide: ["surface-chemistry-colloids", "kinetics-iodide-h2o2", "glucose-tests", "proteins"] }
  };
  function code(b) { var m = /^ST-([A-Z]{2})$/.exec(String(b || "").trim().toUpperCase()); return m && STATES[m[1]] ? m[1] : ""; }
  function rule(b) { return LABS[code(b)] || {}; }
  window.C12Boards = {
    states: STATES,
    /* "ISC", "CBSE", "ST-XX", or "" when it is none of them */
    norm: function (b) { var s = String(b || "").trim().toUpperCase(); return s === "ISC" || s === "CBSE" || code(s) ? s : ""; },
    state: function (b) { return STATES[code(b)] || ""; },
    label: function (b) { return STATES[code(b)] ? "State Board (" + STATES[code(b)] + ")" : String(b || ""); },
    names: function () { return Object.keys(STATES).map(function (k) { return STATES[k]; }); },
    options: function () { return Object.keys(STATES).map(function (k) { return '<option value="ST-' + k + '">' + STATES[k].replace("&", "&amp;") + "</option>"; }).join(""); },
    /* The labs of one subject that this board should see. */
    labs: function (all, b) {
      var base = code(b) ? "CBSE" : b === "CBSE" ? "CBSE" : "ISC", r = rule(b);
      return all.filter(function (e) {
        if ((r.add || []).indexOf(e.slug) !== -1) return true;
        return (!e.boards || e.boards.indexOf(base) !== -1) && (r.hide || []).indexOf(e.slug) === -1;
      });
    },
    /* How many labs the board sees in all subjects together. */
    total: function (b) { var r = rule(b); return b === "ISC" ? 67 : b === "CBSE" || code(b) ? 88 - (r.hide || []).length + (r.add || []).length : 108; },
    note: function (b, subject) {
      var s = STATES[code(b)]; if (!s) return "";
      return (rule(b).checked || []).indexOf(subject) !== -1
        ? "Labs chosen from the " + s + " Class 12 " + subject + " practical list."
        : "NCERT Class 12 " + subject + " labs. Your school\u2019s list may be slightly different.";
    }
  };
})();
