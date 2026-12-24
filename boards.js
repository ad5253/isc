/* AM Study Portal - boards and State Boards (one place for the state list and for which 3D labs each state sees).
   A student's board is saved as "ISC", "CBSE" or "ST-XX" (State Board, XX = a code below).
   Adding a state: add it here AND to STATE_CODES in the backend (isc-core/gas/Code.gs). */
(function () {
  var STATES = {
    AP: "Andhra Pradesh", AS: "Assam", CG: "Chhattisgarh", GA: "Goa", GJ: "Gujarat", HR: "Haryana",
    HP: "Himachal Pradesh", JK: "Jammu & Kashmir", JH: "Jharkhand", KA: "Karnataka", KL: "Kerala",
    MP: "Madhya Pradesh", ML: "Meghalaya", MZ: "Mizoram", RJ: "Rajasthan", TR: "Tripura",
    UP: "Uttar Pradesh", UK: "Uttarakhand",
    /* Boards whose own books differ from NCERT: listed, with a pop-up before sign-up (see PARTIAL). */
    PB: "Punjab", MN: "Manipur", MH: "Maharashtra", BR: "Bihar", NL: "Nagaland",
    TN: "Tamil Nadu", TS: "Telangana", WB: "West Bengal", OD: "Odisha"
  };
  /* Extra words a student may type to find their board. */
  var KEYS = { MH: "msbshse hsc", PB: "pseb", BR: "bseb", TN: "tnbse", TS: "tsbie telangana bie", WB: "wbchse",
    OD: "chse orissa", MN: "cohsem", NL: "nbse", AP: "bieap", KA: "puc kseab", KL: "dhse", UP: "upmsp",
    RJ: "rbse", MP: "mpbse", GJ: "gseb gshseb", HR: "hbse", HP: "hpbose", JK: "jkbose", JH: "jac", UK: "ubse",
    CG: "cgbse", AS: "ahsec", GA: "gbshse", TR: "tbse", ML: "mbose", MZ: "mbse" };
  /* Union Territories (and states without their own Class 12 board): schools follow CBSE. */
  var UTS = ["Delhi", "Chandigarh", "Puducherry", "Sikkim", "Arunachal Pradesh", "Andaman & Nicobar Islands", "Ladakh",
    "Lakshadweep", "Dadra & Nagar Haveli and Daman & Diu"];
  /* Partly covered boards: chapters of their syllabus that our notes (NCERT books) do not have yet, and the
     practicals line shown in the pop-up. Filled from STEP2B_MISSING_STATES_RESEARCH.md. */
  var PARTIAL = {
    MN: { labs: "Most of your practical list is covered by our 3D labs.", notes: {}, lead: "Every chapter is covered. (Based on the latest syllabus we could find; your school may have dropped some of these.)" },
    NL: { labs: "Most of your practical list is covered by our 3D labs.", notes: {}, lead: "Every chapter on your board’s 2027 question paper blueprint is covered." },
    BR: { labs: "Physics: every experiment we found on your list is covered. Chemistry covers the main experiments on your list. Biology: all of it is covered.", notes: {}, lead: "Every chapter we found on your board’s syllabus is covered." },
    WB: { labs: "Biology: every practical on your board’s list is covered. Physics: every experiment on your board’s list is covered. Chemistry: almost all of it is covered (not yet: the preparation of benzilic acid).", notes: {}, lead: "Every chapter we found on your board’s syllabus is covered." },
    MH: { labs: "Physics and Biology: every experiment we found in your practical handbook is covered. Chemistry: every experiment is covered, but not yet a few of the small activities.", notes: {}, lead: "Every chapter we found on your board’s syllabus is covered. Topics that are not in the NCERT books have their own notes." },
    TN: { labs: "Physics: all of your practical book is covered. Chemistry is almost fully covered. Biology: all of the Botany book, and all of the Zoology book except marking wildlife sanctuaries on a map.", notes: {}, lead: "Every chapter we found on your board’s syllabus is covered. Topics that are not in the NCERT books have their own notes." },
    TS: { labs: "Physics: all of your practical list is covered. Chemistry and Biology: most of it is covered.", notes: {}, lead: "Every chapter we found on your board’s syllabus is covered. Topics that are not in the NCERT books have their own notes." }
  };

  /* Extra chapters made for State Boards. On Backblaze: "Chemistry/State Board Chapters/<name> Notes.pdf" and "<name> Formulas.pdf".
     Only the boards named here see them. A new file in that folder stays hidden until its name is added here. */
  var CHAPTERS = {
    physics: { "Communication Systems": ["TS", "BR", "MN", "NL", "WB", "TN"], "Transistors & Logic Gates": ["MN", "WB", "MH", "TN", "TS"],
      "Rotational Dynamics": ["MH"], "Mechanical Properties of Fluids": ["MH"], "Kinetic Theory & Radiation": ["MH"], "Thermodynamics": ["MH"],
      "Oscillations": ["MH"], "Superposition of Waves": ["MH", "TS"], "Recent Developments in Physics": ["TN"] },
    maths: { "Mathematical Logic": ["MH"], "Pair of Straight Lines": ["MH"], "Trigonometric Functions": ["MH"], "Probability Distributions": ["MH", "TN", "TS", "WB"],
      "Complex Numbers & De Moivre Theorem": ["TS", "TN"], "Theory of Equations": ["TS", "TN"], "Quadratic Expressions": ["TS"], "Permutations & Combinations": ["TS"],
      "Binomial Theorem": ["TS"], "Partial Fractions": ["TS"], "Measures of Dispersion": ["TS"], "Circles & Conic Sections": ["TS", "TN"], "System of Circles": ["TS"],
      "Differentials & Partial Derivatives": ["TN"], "Discrete Mathematics": ["TN"] },
    chemistry: {
      "Solid State": ["MH", "TN", "TS", "BR", "MN"], "p-Block Elements": ["MH", "TN", "TS", "BR", "MN", "WB"],
      "Surface Chemistry": ["TN", "TS", "BR", "MN"], "Metallurgy (Isolation of Elements)": ["TN", "TS", "BR", "MN"],
      "Polymers": ["MH", "TS", "BR", "MN", "WB"], "Chemistry in Everyday Life": ["TN", "TS", "BR", "MN", "WB"],
      "Ionic Equilibrium": ["MH", "TN"], "Chemical Thermodynamics": ["MH"], "Green Chemistry & Nanochemistry": ["MH"] }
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
    KA: { checked: ["chemistry"], hide: ["surface-chemistry-colloids", "kinetics-iodide-h2o2", "glucose-tests", "proteins"] },
    /* These boards also ask Class 12 students for experiments that we keep in the Class 11 section (xi, see XI_LABS). */
    TS: { checked: ["physics", "chemistry", "biology"], extra: true, add: ["stomatal-distribution-leaf", "amylase-enzyme-action"],
      xi: ["resonance-tube", "hcl-vs-sodium-carbonate", "naoh-vs-oxalic-acid", "osmosis-potato-osmometer", "plasmolysis", "transpiration-rate", "plant-pigments-chromatography",
        "ts-root-stem-dicot-monocot", "respiration-seeds", "food-tests", "spotting-physiology-setups", "spotting-skeleton-joints"] },
    MH: { checked: ["physics", "chemistry", "biology"], extra: true, add: ["internal-resistance", "stomatal-distribution-leaf", "soil-analysis-comparative", "ts-flower-ovary-placentation"],
      xi: ["spring-constant", "capillary-rise", "cooling-curve", "sonometer-frequency-length", "sonometer-length-tension", "resonance-tube", "simple-pendulum",
        "activity-detergent-capillary", "activity-heat-loss-factors", "preparation-potash-alum", "osmosis-potato-osmometer", "plasmolysis", "transpiration-rate",
        "plant-pigments-chromatography", "spotting-blood-cells"] },
    TN: { checked: ["physics", "chemistry", "biology"], extra: true, add: ["soil-analysis-comparative", "ts-xerophyte-leaf-nerium", "ts-hydrophyte-stem-hydrilla", "ls-monocot-dicot-seeds"], xi: ["naoh-vs-oxalic-acid"] },
    WB: { checked: ["physics", "chemistry", "biology"], extra: true, add: ["internal-resistance"] },
    BR: { checked: ["physics", "chemistry", "biology"], extra: true, add: ["soil-analysis-comparative", "amylase-enzyme-action"] },
    /* Official 2026-27 lists: Jammu & Kashmir (jkbose.jk.gov.in) and Mizoram (mbse.edu.in, from 2024-25). */
    JK: { checked: ["physics", "chemistry", "biology"], extra: true, add: ["soil-analysis-comparative", "amylase-enzyme-action"] },
    MZ: { checked: ["physics", "chemistry", "biology"], extra: true, add: ["soil-analysis-comparative", "amylase-enzyme-action"] },
    /* Kerala (SCERT practical guidelines): the Class 12 practical exam also asks one Class 11 Physics experiment, and Class 11 work in Botany and Zoology. */
    KL: { checked: ["physics", "chemistry", "biology"], extra: true, add: ["stomatal-distribution-leaf", "amylase-enzyme-action", "taxonomy-solanaceae-petunia"],
      xi: ["parallelogram-law-vectors", "vernier-callipers", "screw-gauge", "spherometer", "beam-balance", "activity-metre-scale-moments", "limiting-friction", "simple-pendulum", "spring-constant", "capillary-rise", "viscosity-terminal-velocity", "specific-heat-solid", "cooling-curve", "resonance-tube", "sonometer-tuning-fork", "sonometer-length-tension",
        "hcl-vs-sodium-carbonate", "naoh-vs-oxalic-acid",
        "ts-root-stem-dicot-monocot", "plant-pigments-chromatography", "food-tests", "urine-tests", "spotting-plant-kingdom", "spotting-animal-kingdom", "spotting-skeleton-joints", "spotting-blood-cells", "cockroach-morphology", "animal-tissue-slides"] }
  };
  /* Class 11 labs that some boards want in Class 12. The server has the same list (STATE_XI in isc-core/gas/Code.gs): change both. */
  var XI_LABS = {
    physics: [
      ["parallelogram-law-vectors", "Parallelogram Law of Vectors", "Check the parallelogram law of vectors and find the weight of a given body with it."],
      ["spring-constant", "Spring-Mass Oscillator: Force Constant of a Spring", "Find the force constant of a helical spring from its load\u2013extension graph and study its oscillations."],
      ["capillary-rise", "Surface Tension by Capillary Rise", "Find the surface tension of water by the capillary rise method."],
      ["cooling-curve", "Newton\u2019s Law of Cooling", "Study the fall of temperature of hot water with time and verify Newton\u2019s law of cooling."],
      ["sonometer-frequency-length", "Sonometer: Law of Length", "Study the relation between frequency and length of a wire under constant tension."],
      ["sonometer-length-tension", "Sonometer: Law of Tension", "Study the relation between the length and tension of a wire at constant frequency."],
      ["resonance-tube", "Resonance Tube: Speed of Sound in Air", "Find the speed of sound in air at room temperature using a resonance tube and tuning forks."],
      ["sonometer-tuning-fork", "Sonometer: Frequency of a Tuning Fork", "Find the frequency of a given tuning fork with a sonometer."],
      ["vernier-callipers", "Vernier Callipers", "Measure the diameter of a sphere and the depth of a beaker with vernier callipers, and find their volumes."],
      ["screw-gauge", "Screw Gauge", "Measure the diameter of a wire, the thickness of a sheet and the volume of an irregular lamina."],
      ["spherometer", "Spherometer", "Find the radius of curvature of a spherical surface with a spherometer."],
      ["beam-balance", "Beam Balance", "Find the mass of a body with a beam balance and a weight box."],
      ["limiting-friction", "Limiting Friction", "Study limiting friction and normal reaction, and find the coefficient of friction."],
      ["viscosity-terminal-velocity", "Viscosity by Terminal Velocity", "Find the coefficient of viscosity of a liquid from the terminal velocity of small balls."],
      ["specific-heat-solid", "Specific Heat Capacity of a Solid", "Find the specific heat capacity of a solid by the method of mixtures."],
      ["activity-metre-scale-moments", "Mass by the Principle of Moments", "Find the mass of a body with a metre scale and the principle of moments."],
      ["activity-detergent-capillary", "Effect of Detergent on Surface Tension", "See how a detergent changes the surface tension of water by watching the capillary rise.", "activity"],
      ["simple-pendulum", "Seconds Pendulum", "Study how the time period of a pendulum depends on its length and find the seconds pendulum length.", "activity"],
      ["activity-heat-loss-factors", "Factors Affecting the Rate of Loss of Heat", "Study how surface colour, surface area and a lid affect the cooling of hot water.", "activity"]],
    chemistry: [
      ["hcl-vs-sodium-carbonate", "HCl vs Standard Sodium Carbonate Titration", "Find the strength of a given HCl solution with a standard sodium carbonate solution."],
      ["naoh-vs-oxalic-acid", "NaOH vs Standard Oxalic Acid Titration", "Find the strength of a given NaOH solution with a standard oxalic acid solution."],
      ["preparation-potash-alum", "Preparation of Potash Alum Crystals", "Prepare crystals of potash alum."]],
    biology: [
      ["osmosis-potato-osmometer", "Osmosis by Potato Osmometer", "Demonstrate osmosis using a potato osmometer."],
      ["plasmolysis", "Plasmolysis in Epidermal Peels", "Study plasmolysis in the epidermal peel of Rhoeo or onion leaf cells."],
      ["transpiration-rate", "Rate of Transpiration", "Measure the rate of transpiration with a potometer and cobalt chloride paper."],
      ["plant-pigments-chromatography", "Separation of Plant Pigments by Chromatography", "Separate the pigments of a leaf extract by paper chromatography."],
      ["ts-root-stem-dicot-monocot", "T.S. of Dicot and Monocot Roots and Stems", "Prepare and identify transverse sections of dicot and monocot roots and stems."],
      ["respiration-seeds", "Respiration in Germinating Seeds and Yeast", "Show that germinating seeds release CO\u2082, and that yeast releases CO\u2082 without oxygen."],
      ["food-tests", "Food Tests: Sugar, Starch, Proteins & Fats", "Test for sugar, starch, proteins and fats in plant and animal materials."],
      ["urine-tests", "Urine Tests: Urea, Sugar, Albumin and Bile Salts", "Test normal and abnormal urine samples for urea, sugar, albumin and bile salts."],
      ["spotting-plant-kingdom", "Spotting: Plant Kingdom", "Identify thirteen specimens from bacteria to flowering plants with their features.", "Spotting"],
      ["spotting-animal-kingdom", "Spotting: Animal Kingdom", "Identify nineteen animals from Amoeba to rabbit with their features.", "Spotting"],
      ["spotting-physiology-setups", "Spotting: Plant Physiology Set-ups", "Identify osmosis, transpiration and photosynthesis set-ups with aim, observation and inference.", "Spotting"],
      ["spotting-skeleton-joints", "Spotting: Human Skeleton and Joints", "Identify parts of the skeleton and types of joints with their features.", "Spotting"],
      ["spotting-blood-cells", "Spotting: Human Blood Smear", "Identify the cells in a stained blood smear.", "Spotting"],
      ["cockroach-morphology", "Cockroach: Body, Mouthparts and Systems", "Study the body, mouthparts and organ systems of the cockroach from models and charts.", "Spotting"],
      ["animal-tissue-slides", "Animal Tissues: Prepared Slides", "Identify epithelium, muscle, adipose tissue, cartilage and bone from prepared slides.", "Spotting"]]
  };
  /* Class 12 labs made for State Boards. Only the boards named at the end of each row see them. */
  var STATE_LABS = {
    physics: [
      ["zener-diode", "Zener Diode Characteristics", "Draw the reverse characteristic of a Zener diode and find its breakdown voltage.", ["MH", "TN", "WB", "BR", "MN", "NL", "PB", "OD"]],
      ["transistor-characteristics", "Transistor Characteristics (Common Emitter)", "Draw the input and output curves of a transistor and find its current gain.", ["MH", "TN", "TS", "WB", "MN", "NL", "PB", "OD"]],
      ["compare-emf-potentiometer", "Comparing the EMFs of Two Cells", "Compare the EMFs of a Leclanch\u00e9 and a Daniell cell with a potentiometer.", ["MH", "WB", "MN", "NL", "PB", "OD"]],
      ["magnetic-field-lines", "Magnetic Field Lines and Neutral Points", "Draw the field lines of a bar magnet and find the neutral points.", ["TS", "WB"]],
      ["tangent-galvanometer", "Tangent Galvanometer", "Find the reduction factor and the horizontal component of the Earth\u2019s field.", ["TN", "TS"]],
      ["logic-gates", "Logic Gates and De Morgan\u2019s Theorems", "Verify the truth tables of six logic gates and both of De Morgan\u2019s theorems with ICs.", ["MH", "TN"]],
      ["spectrometer", "Spectrometer: Prism and Grating", "Find the refractive index of a prism and the wavelengths of the mercury lines with a spectrometer.", ["TN", "BR"]],
      ["galvanometer-kelvin-method", "Galvanometer Resistance by Kelvin’s Method", "Find the resistance of a galvanometer with a metre bridge, using the galvanometer itself as the detector.", ["MH"]],
      ["refractive-index-ratio-liquids", "Ratio of Refractive Indices of Two Liquids", "Compare the refractive indices of two liquids that do not mix, with a travelling microscope.", ["MH"]],
      ["meldes-experiment", "Melde’s Experiment", "Find the frequency of a tuning fork from the loops on a vibrating string.", ["MH"]],
      ["field-axis-circular-coil", "Field on the Axis of a Circular Coil", "Find the horizontal component of the Earth’s field with a current-carrying coil and a compass.", ["TN"]]],
    chemistry: [
      ["kinetics-temperature-thiosulphate", "Temperature and Rate of Reaction", "Study how temperature changes the rate of the reaction of sodium thiosulphate with hydrochloric acid.", ["MH"]],
      ["enthalpy-zinc-copper-sulphate", "Enthalpy of Displacement: Zinc and Copper Sulphate", "Find the heat given out when zinc displaces copper from copper sulphate solution.", ["MH"]],
      ["preparation-2-naphthol-aniline-dye", "Preparation of 2-Naphthol Aniline Dye", "Prepare the orange-red azo dye, then find its yield and melting point.", ["MH", "WB"]],
      ["kinetics-ester-hydrolysis", "Rate of Hydrolysis of an Ester", "Study the rate of hydrolysis of an ester in an acidic medium.", ["WB"]],
      ["potentiometric-titrations", "Potentiometric Titrations", "Find the strength of ferrous and silver nitrate solutions from the jump in EMF.", ["WB"]],
      ["preparation-iodoform", "Preparation of Iodoform", "Prepare yellow iodoform from acetone, then find its yield and melting point.", ["WB"]]],
    biology: [
      ["water-samples", "Study of Water Samples", "Compare the pH, clarity and living organisms of pond, river and tap water.", ["MH", "TN", "BR", "NL", "PB", "JK", "MZ"]],
      ["air-particles", "Suspended Particles in Air", "Catch and count the particles in the air at different places.", ["MH", "BR", "NL", "PB", "JK", "MZ"]],
      ["milk-tests", "Milk Tests: Adulterants and SNF", "Find starch, urea and added water in milk, and its solids-not-fat.", ["MH"]],
      ["drosophila-wing-eye", "Drosophila: Wing Shape and Eye Colour", "Study wing shape and eye colour in fruit flies and count normal and mutant flies.", ["MH"]],
      ["barr-body-karyotypes", "Barr Body and Human Karyotypes", "Look for the Barr body in cheek cells and study normal and abnormal karyotypes.", ["MH", "TN"]],
      ["imbibition-seeds-raisins", "Imbibition in Seeds and Raisins", "Measure the water taken in by dry seeds and raisins.", ["MH", "TS"]],
      ["ovule-types", "Structure and Types of Ovules", "Study the parts of an anatropous ovule and compare the types of ovules.", ["MH", "TN"]],
      ["human-eye-ear-brain", "Human Eye, Ear and Brain", "Study models of the human eye, ear and brain and name their parts.", ["MH", "KL"]],
      ["mendel-monohybrid-dihybrid", "Mendel’s Laws with Beads", "Verify Mendel’s monohybrid and dihybrid ratios with coloured beads.", ["TN"]],
      ["energy-flow-ecological-pyramids", "Energy Flow and Ecological Pyramids", "Study the ten per cent law and the pyramids of number, biomass and energy.", ["TN"]],
      ["chromosome-aberrations-linkage-maps", "Chromosome Aberrations and Linkage Maps", "Show chromosome aberrations with beads and make a genetic map.", ["TN"]],
      ["vector-pbr322-tissue-culture", "Cloning Vector pBR322 and Tissue Culture", "Study the parts of pBR322, and callus with plantlets in tissue culture.", ["TN", "KL"]],
      ["anther-pollinia-calotropis", "Anther T.S. and Pollinia of Calotropis", "Study a section of an anther and lift out the pollinia of Calotropis.", ["TN", "KL"]],
      ["plant-propagation-dispersal-habitats", "Plant Specimens: Propagation, Dispersal, Habitats", "Identify ten plant specimens: how they multiply, spread and fit their habitat.", ["TN"]],
      ["economic-plants-products", "Useful Plants and Plant Products", "Identify useful plants and plant products with their botanical names and uses.", ["TN"]],
      ["yeast-fermentation", "Fermentation by Yeast", "Compare fermentation in three sugar samples and test the gas given out.", ["TN", "KL"]],
      ["abo-blood-grouping", "ABO and Rh Blood Grouping", "Find blood groups by the agglutination test.", ["TN"]],
      ["mendelian-traits-population", "Mendelian Traits in a Population", "Record human traits such as tongue rolling in a group and find their percentages.", ["TN"]],
      ["zoology-prepared-slides", "Zoology: Prepared Slides", "Identify prepared slides under the microscope from their features.", ["TN", "TS"]],
      ["animal-associations-specimens", "Animal Specimens and Associations", "Identify animal specimens and the way they live together.", ["TN", "TS"]],
      ["pedigree-haemophilia-sickle-cell", "Pedigree Charts: Haemophilia and Sickle Cell", "Analyse pedigree charts of haemophilia and sickle cell anaemia.", ["TN"]],
      ["trna-cloning-insulin", "tRNA, Cloning and Human Insulin", "Study the models of tRNA, Dolly the sheep and human insulin.", ["TN"]]]
  };
  function own(b, subject) { var c = code(b); return (STATE_LABS[subject] || []).filter(function (x) { return x[3].indexOf(c) !== -1; }); }
  function code(b) { var m = /^ST-([A-Z]{2})$/.exec(String(b || "").trim().toUpperCase()); return m && STATES[m[1]] ? m[1] : ""; }
  function rule(b) { return LABS[code(b)] || {}; }
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  window.C12Boards = {
    states: STATES,
    /* "ISC", "CBSE", "ST-XX", or "" when it is none of them */
    norm: function (b) { var s = String(b || "").trim().toUpperCase(); return s === "ISC" || s === "CBSE" || code(s) ? s : ""; },
    state: function (b) { return STATES[code(b)] || ""; },
    label: function (b) { return STATES[code(b)] ? "State Board (" + STATES[code(b)] + ")" : String(b || ""); },
    /* States whose notes fully match (used in "Now open for" text). */
    names: function () { return Object.keys(STATES).filter(function (k) { return !PARTIAL[k]; }).map(function (k) { return STATES[k]; }); },
    partial: function (b) { return PARTIAL[code(b)] || null; },
    /* May this board see this file of the "State Board Chapters" folder? */
    chapter: function (b, subject, file) {
      var l = (CHAPTERS[subject] || {})[String(file || "").replace(/\s+(Notes|Formulas)$/i, "").trim()];
      return !!l && l.indexOf(code(b)) !== -1;
    },
    /* Every state and UT, A to Z. UTs carry value "CBSE". */
    options: function () {
      var list = Object.keys(STATES).map(function (k) { return { n: STATES[k], h: '<option value="ST-' + k + '" data-k="' + (KEYS[k] || "") + '">' + esc(STATES[k]) + "</option>" }; })
        .concat(UTS.map(function (u) { return { n: u, h: '<option value="CBSE" data-ut="' + esc(u) + '" data-k="ut cbse">' + esc(u) + " (schools follow CBSE)</option>" }; }));
      return list.sort(function (a, b) { return a.n < b.n ? -1 : 1; }).map(function (x) { return x.h; }).join("");
    },
    /* The labs of one subject that this board should see. */
    labs: function (all, b, subject) {
      var base = code(b) ? "CBSE" : b === "CBSE" ? "CBSE" : "ISC", r = rule(b);
      return all.filter(function (e) {
        if ((r.add || []).indexOf(e.slug) !== -1) return true;
        return (!e.boards || e.boards.indexOf(base) !== -1) && (r.hide || []).indexOf(e.slug) === -1;
      }).concat((XI_LABS[subject] || []).filter(function (x) { return (r.xi || []).indexOf(x[0]) !== -1; }).map(function (x) {
        return { slug: "../class11/" + subject + "/" + x[0], num: 99, title: x[1], blurb: x[2], tag: x[3] === "Spotting" ? "Spotting" : "3D", cbseGroup: x[3] === "activity" ? "activity" : "experiment" };
      })).concat(own(b, subject).map(function (x) { return { slug: x[0], num: 99, title: x[1], blurb: x[2], tag: "3D", cbseGroup: "experiment" }; }));
    },
    /* How many labs the board sees in all subjects together. */
    total: function (b) { var r = rule(b); return b === "ISC" ? 67 : b === "CBSE" || code(b) ? 88 - (r.hide || []).length + (r.add || []).length + (r.xi || []).length + Object.keys(STATE_LABS).reduce(function (n, s) { return n + own(b, s).length; }, 0) : 108; },
    note: function (b, subject) {
      var s = STATES[code(b)]; if (!s) return "";
      var cl = (window.C12Cls && C12Cls.mine && C12Cls.mine() === "11") ? "11" : "12";
      if (rule(b).extra && cl === "12") return "Includes every lab we have from the " + s + " Class 12 " + subject + " practical list, plus other standard Class 12 labs.";
      return (rule(b).checked || []).indexOf(subject) !== -1
        ? "Labs chosen from the " + s + " Class " + cl + " " + subject + " practical list."
        : "NCERT Class " + cl + " " + subject + " labs. Your school\u2019s list may be slightly different.";
    }
  };

  /* ---- Sign-up helpers: type-to-search state box, and the pop-up for partly covered states / UTs ---- */
  var WA = "https://wa.me/919106657054?text=";
  function css() {
    if (document.getElementById("c12sCss")) return;
    var st = document.createElement("style"); st.id = "c12sCss";
    st.textContent = ".c12s{position:relative}.c12s__list{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:60;max-height:240px;overflow:auto;" +
      "background:var(--ink-raised-2,#1c1c25);border:1px solid var(--line-strong,rgba(244,241,232,.22));border-radius:12px;padding:4px;box-shadow:0 12px 30px rgba(0,0,0,.45)}" +
      ".c12s__opt{display:block;width:100%;text-align:left;background:none;border:0;color:var(--paper,#f4f1e8);font:inherit;font-size:15px;padding:10px 12px;border-radius:8px;cursor:pointer}" +
      ".c12s__opt small{color:var(--paper-faint,rgba(244,241,232,.5));margin-left:6px;font-size:12px}" +
      ".c12s__opt[aria-selected=true],.c12s__opt:hover{background:rgba(201,161,90,.16)}.c12s__none{padding:10px 12px;color:var(--paper-faint,#999);font-size:14px}" +
      ".c12p{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(8,8,12,.72);backdrop-filter:blur(6px)}" +
      ".c12p__box{width:100%;max-width:440px;max-height:88vh;overflow:auto;background:var(--ink-raised,#17171f);border:1px solid var(--line-strong,rgba(244,241,232,.22));" +
      "border-radius:20px;padding:22px 20px;color:var(--paper,#f4f1e8);font-size:15px;line-height:1.5;box-shadow:0 20px 60px rgba(0,0,0,.5)}" +
      ".c12p__box h3{font-size:19px;margin:0 0 12px}.c12p__ok{background:rgba(111,170,120,.14);border:1px solid rgba(111,170,120,.45);border-radius:14px;padding:12px 14px;margin:0 0 10px}" +
      ".c12p__warn{background:rgba(201,161,90,.1);border:1px solid rgba(201,161,90,.4);border-radius:14px;padding:12px 14px;margin:0 0 14px}" +
      ".c12p__box ul{margin:6px 0 0 18px}.c12p__box li{margin:2px 0}.c12p__btns{display:flex;flex-direction:column;gap:8px}" +
      ".c12p__btn{border:0;border-radius:999px;padding:12px 16px;font:inherit;font-weight:600;cursor:pointer;background:var(--brass,#c9a15a);color:#121218;text-align:center;text-decoration:none}" +
      ".c12p__btn--ghost{background:none;border:1px solid var(--line-strong,rgba(244,241,232,.22));color:var(--paper,#f4f1e8)}.c12p--11 .c12p__btn:not(.c12p__btn--ghost){background:#57d2bf}";
    document.head.appendChild(st);
  }
  function popup(html, cl) {
    css();
    var o = document.createElement("div"); o.className = cl === "11" ? "c12p c12p--11" : "c12p"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
    o.innerHTML = '<div class="c12p__box">' + html + "</div>";
    function close() { o.remove(); }
    o.addEventListener("click", function (e) { if (e.target === o || e.target.closest("[data-c12p-close]")) close(); });
    document.body.appendChild(o);
    var b = o.querySelector("[data-c12p-close]"); if (b) b.focus();
  }
  /* The class these pop-ups should talk about: the student's own when signed in, else the one chosen in the sign-up form. */
  function clsFor(sel) {
    var C = window.C12Cls || {};
    var c = sel.id === "bpState" ? (C.mine && C.mine()) : (window.__c12SignCls || (C.pick && C.pick()));
    return c === "11" ? "11" : "12";
  }
  function btns(name, cl) {
    return '<div class="c12p__btns"><button type="button" class="c12p__btn" data-c12p-close>I understand, continue</button>' +
      '<a class="c12p__btn c12p__btn--ghost" target="_blank" rel="noopener" href="' + WA + encodeURIComponent("Hi, I am a " + name + " Board Class " + cl + " student. I have a question before I join.") + '">Ask us on WhatsApp</a></div>';
  }
  function partialPopup(k, cl) {
    var p = PARTIAL[k], name = STATES[k];
    if (cl === "11") return popup("<h3>" + esc(name) + " Board, Class 11: please read before you continue</h3>" +
      '<div class="c12p__ok"><b>\u2705 You get:</b> 122 interactive 3D practical labs (Physics 35, Chemistry 45, Biology 42), plus formula sheets and NCERT Solutions for Physics, Chemistry and Maths.</div>' +
      '<div class="c12p__warn"><b>\u26A0\uFE0F Please note:</b> everything follows the <b>NCERT Class 11 books</b>. Some chapters or practicals in your board\u2019s own syllabus may be different.</div>' + btns(name, cl), cl);
    var miss = Object.keys(p.notes).map(function (sub) { return "<li><b>" + sub + ":</b> " + esc(p.notes[sub].join(", ")) + "</li>"; }).join("");
    var extra = Object.keys(CHAPTERS).map(function (sub) { return Object.keys(CHAPTERS[sub]).filter(function (c) { return CHAPTERS[sub][c].indexOf(k) !== -1; }); })
      .reduce(function (a, b) { return a.concat(b); }, []);
    popup("<h3>" + esc(name) + " Board: please read before you continue</h3>" +
      '<div class="c12p__ok"><b>\u2705 3D practical labs:</b> ' + p.labs + "</div>" +
      (extra.length ? '<div class="c12p__ok"><b>\u2705 Extra chapters for your board:</b> ' + esc(extra.join(", ")) + "</div>" : "") +
      '<div class="' + (miss ? "c12p__warn" : "c12p__ok") + '"><b>' + (miss ? "\u26A0\uFE0F" : "\u2705") + ' Chapter notes:</b> our notes follow the NCERT books. ' + (p.lead || "These chapters of your syllabus are <b>not in our notes yet</b>:") +
      (miss ? "<ul>" + miss + "</ul>" : "") + (p.tail ? '<p style="margin-top:8px">' + p.tail + "</p>" : "") + "</div>" +
      btns(name, cl));
  }
  function utPopup(u, cl) {
    popup("<h3>" + esc(u) + "</h3><p>Schools in " + esc(u) + " follow <b>CBSE</b>, so we have chosen <b>CBSE</b> for you: " +
      (cl === "11" ? "formula sheets, NCERT Solutions and 122 Class 11 3D practical labs" : "NCERT notes, formula sheets, NCERT Solutions and all CBSE 3D practical labs") + ".</p>" +
      '<div class="c12p__btns" style="margin-top:14px"><button type="button" class="c12p__btn" data-c12p-close>OK</button></div>', cl);
  }
  /* Turn a <select> of states into a search box. The select stays in the page (hidden) and keeps driving the form. */
  function enhance(sel) {
    if (sel.dataset.c12s) return; sel.dataset.c12s = "1"; css();
    var wrap = document.createElement("div"), inp = document.createElement("input"), list = document.createElement("div"), cur = -1, items = [];
    wrap.className = "c12s"; inp.type = "text"; inp.className = sel.className; inp.autocomplete = "off"; inp.spellcheck = false;
    inp.placeholder = "Type your state, e.g. Maharashtra"; inp.setAttribute("role", "combobox"); inp.setAttribute("aria-expanded", "false");
    inp.setAttribute("aria-autocomplete", "list"); if (sel.id) { inp.id = sel.id + "Search"; var lb = document.querySelector('label[for="' + sel.id + '"]'); if (lb) lb.htmlFor = inp.id; }
    list.className = "c12s__list"; list.setAttribute("role", "listbox"); list.hidden = true;
    sel.parentNode.insertBefore(wrap, sel); wrap.appendChild(inp); wrap.appendChild(list); wrap.appendChild(sel); sel.style.display = "none";
    function shown() { var o = sel.options[sel.selectedIndex]; return o && o.value ? o.textContent : ""; }
    function render() {
      var q = inp.value.trim().toLowerCase(); if (q === shown().toLowerCase()) q = "";
      items = Array.prototype.filter.call(sel.options, function (o) {
        return o.value && (!q || (o.textContent + " " + (o.dataset.k || "")).toLowerCase().indexOf(q) !== -1);
      });
      cur = items.length ? 0 : -1;
      list.innerHTML = items.length ? items.map(function (o, i) {
        var t = esc(o.textContent).replace(" (schools follow CBSE)", "<small>schools follow CBSE</small>");
        return '<button type="button" class="c12s__opt" role="option" aria-selected="' + (i === cur) + '" data-i="' + o.index + '">' + t + "</button>";
      }).join("") : '<div class="c12s__none">No match. Try another spelling, or pick \u201CMy state is not in this list\u201D.</div>';
      list.hidden = false; inp.setAttribute("aria-expanded", "true");
    }
    function hide() { list.hidden = true; inp.setAttribute("aria-expanded", "false"); }
    function choose(idx) {
      sel.selectedIndex = idx; inp.value = shown(); hide();
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }
    function mark() { Array.prototype.forEach.call(list.children, function (b, i) { b.setAttribute && b.setAttribute("aria-selected", String(i === cur)); if (i === cur && b.scrollIntoView) b.scrollIntoView({ block: "nearest" }); }); }
    inp.addEventListener("focus", function () { inp.select(); render(); });
    inp.addEventListener("input", render);
    inp.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (list.hidden) render(); if (!items.length) return; cur = (cur + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length; mark(); }
      else if (e.key === "Enter") { if (!list.hidden && items[cur]) { e.preventDefault(); choose(items[cur].index); } }
      else if (e.key === "Escape") { inp.value = shown(); hide(); }
    });
    list.addEventListener("mousedown", function (e) { e.preventDefault(); });
    list.addEventListener("click", function (e) { var b = e.target.closest("[data-i]"); if (b) choose(+b.dataset.i); });
    inp.addEventListener("blur", function () { setTimeout(function () { inp.value = shown(); hide(); }, 150); });
    sel.addEventListener("change", function () { if (document.activeElement !== inp) inp.value = shown(); });
  }
  function scan() { ["payState", "bpState"].forEach(function (id) { var el = document.getElementById(id); if (el) enhance(el); }); }
  document.addEventListener("change", function (e) {
    var sel = e.target; if (!sel || (sel.id !== "payState" && sel.id !== "bpState")) return;
    boardPopup(sel);
  });
  var told = "";  // class the last sign-up pop-up was written for
  function boardPopup(sel) {
    var o = sel.options[sel.selectedIndex], cl = clsFor(sel); told = "";
    if (!o) return;
    if (o.dataset.ut) utPopup(o.dataset.ut, cl);
    else if (PARTIAL[code(o.value)]) partialPopup(code(o.value), cl);
    else return;
    told = cl;
  }
  /* State chosen first, class changed after: show the pop-up for the right class. */
  document.addEventListener("click", function (e) {
    if (!e.target.closest || !e.target.closest("[data-scls]")) return;
    var sel = document.getElementById("payState"), box = document.getElementById("payStateBox");
    if (sel && told && told !== clsFor(sel) && box && !box.classList.contains("hidden")) boardPopup(sel);
  });
  if (typeof MutationObserver !== "undefined") {
    var go = function () { scan(); new MutationObserver(scan).observe(document.body, { childList: true, subtree: true }); };
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", go) : go();
  }
})();
