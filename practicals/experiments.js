/* ──────────────────────────────────────────────────────────────
   THE ONLY FILE YOU EDIT TO ADD A NEW PHYSICS EXPERIMENT.

   1. Make a folder:  practicals/physics/<slug>/
   2. Save your finished lab inside it as  index.html
   3. Add one block like the ones below, then upload.

   slug  = the folder name (lowercase, dashes, no spaces)
   num   = experiment number shown on the card
   title = card heading
   blurb = one or two lines of description
   tag   = "3D" or "2D"
   ────────────────────────────────────────────────────────────── */
window.PHYSICS_EXPERIMENTS = [
  {
    slug: "ohms-law",
    num: 1,
    title: "Resistance of a Wire & Ohm's Law",
    blurb: "Find the resistance per unit length of a wire and verify Ohm's law with an ammeter and voltmeter.",
    tag: "3D"
  },
  {
    slug: "resistivity-wheatstone-bridge",
    num: 2,
    title: "Resistivity of a Wire by Wheatstone Bridge",
    blurb: "Measure the wire's diameter with a screw gauge and use the Wheatstone bridge principle to find its resistivity.",
    tag: "3D"
  },
  {
    slug: "combination-of-resistances",
    num: 3,
    title: "Laws of Combination of Resistances",
    blurb: "Verify the series and parallel laws of resistances using a meter bridge.",
    tag: "3D"
  },
  {
    slug: "internal-resistance",
    num: 4,
    title: "Internal Resistance of a Cell",
    blurb: "Use a potentiometer to find the internal resistance of a cell. Wire the circuit, slide the jockey, take readings.",
    tag: "3D",
    boards: ["ISC"]
  },
  {
    slug: "potential-fall-potentiometer",
    num: 5,
    title: "Potential Fall along a Potentiometer Wire",
    blurb: "Set up a potentiometer, slide the jockey along the wire and measure the fall of potential to find the potential gradient.",
    tag: "3D",
    cbseGroup: "activity"
  },
  {
    slug: "convex-lens-uv",
    num: 6,
    title: "Focal Length of a Convex Lens (u–v Method)",
    blurb: "Place the object, lens and screen on an optical bench, remove parallax and find the focal length from u and v readings.",
    tag: "3D"
  },
  {
    slug: "convex-lens-displacement",
    num: 7,
    title: "Convex Lens by the Displacement Method",
    blurb: "Move the lens between two positions that both give a sharp image, then find the focal length from the displacement.",
    tag: "3D",
    boards: ["ISC"]
  },
  {
    slug: "two-convex-lenses",
    num: 8,
    title: "Convex Lens Combined with Another Convex Lens",
    blurb: "Combine two convex lenses (not in contact) on the bench to find the focal length of the second lens.",
    tag: "3D",
    cbseGroup: "activity"
  },
  {
    slug: "concave-lens",
    num: 9,
    title: "Concave Lens Combined with a Convex Lens",
    blurb: "Use a convex lens to form a real image, add the concave lens and work out its focal length.",
    tag: "3D"
  },
  {
    slug: "refractive-index-water",
    num: 10,
    title: "Refractive Index of Water (Convex Lens and Plane Mirror)",
    blurb: "Use a convex lens and a plane mirror with a water layer to find the focal lengths and work out the refractive index of water.",
    tag: "3D"
  },
  {
    slug: "concave-mirror",
    num: 11,
    title: "Focal Length of a Concave Mirror (u–v Method)",
    blurb: "Use two pins on an optical bench, remove parallax and find the focal length of a concave mirror.",
    tag: "3D"
  },
  {
    slug: "convex-mirror",
    num: 12,
    title: "Focal Length of a Convex Mirror using a Convex Lens",
    blurb: "Form a real image with a convex lens, place the convex mirror in the beam and find its focal length from the pin position.",
    tag: "3D"
  },
  {
    slug: "galvanometer-half-deflection",
    num: 13,
    title: "Resistance & Figure of Merit of a Galvanometer",
    blurb: "Use the half-deflection method with high resistance R and shunt S to find G and figure of merit k.",
    tag: "3D",
    boards: ["CBSE"],
    cbseGroup: "experiment"
  },
  {
    slug: "galvanometer-conversion",
    num: 14,
    title: "Conversion of Galvanometer into Voltmeter & Ammeter",
    blurb: "Calculate series multiplier R or low shunt S, wire the circuit and verify against a standard meter.",
    tag: "3D",
    boards: ["CBSE"],
    cbseGroup: "experiment"
  },
  {
    slug: "sonometer-ac-frequency",
    num: 15,
    title: "Frequency of AC Mains using a Sonometer",
    blurb: "Place an electromagnet over a tensioned steel wire, find resonance spans and compute AC mains frequency.",
    tag: "3D",
    boards: ["CBSE"],
    cbseGroup: "experiment"
  },
  {
    slug: "prism-minimum-deviation",
    num: 16,
    title: "Angle of Minimum Deviation of a Glass Prism",
    blurb: "Trace rays for different angles of incidence, plot the \u03b4 vs i curve and calculate the prism's refractive index.",
    tag: "3D",
    boards: ["CBSE"],
    cbseGroup: "experiment"
  },
  {
    slug: "glass-slab-travelling-microscope",
    num: 17,
    title: "Refractive Index of a Glass Slab (Travelling Microscope)",
    blurb: "Focus on the cross-mark directly, through the slab and on lycopodium powder using the 0.001 cm Vernier scale.",
    tag: "3D",
    boards: ["CBSE"],
    cbseGroup: "experiment"
  },
  {
    slug: "liquid-refractive-index-concave-mirror",
    num: 18,
    title: "Refractive Index of a Liquid using a Concave Mirror",
    blurb: "Locate the centre of curvature with an empty mirror and with a thin liquid layer to find \u03bc = R / R\u2032.",
    tag: "3D",
    boards: ["CBSE"],
    cbseGroup: "experiment"
  },
  {
    slug: "pn-junction-diode",
    num: 19,
    title: "I\u2013V Characteristic Curve of a p-n Junction Diode",
    blurb: "Switch between forward bias (mA) and reverse bias (\u03bcA), plot the I\u2013V curve and find knee voltage and dynamic resistance.",
    tag: "3D",
    boards: ["CBSE"],
    cbseGroup: "experiment"
  },
  {
    slug: "activity-inductor-impedance",
    num: 20,
    cbseCode: "Activity A1",
    section: "A",
    title: "Resistance & Impedance of an Inductor (With & Without Iron Core)",
    blurb: "Measure DC resistance and AC impedance of an inductor coil, then insert a soft-iron core to observe the sharp jump in inductive reactance XL and impedance Z.",
    tag: "3D",
    boards: ["CBSE"],
    cbseGroup: "activity"
  },
  {
    slug: "activity-multimeter-usage",
    num: 21,
    cbseCode: "Activity A2",
    section: "A",
    title: "Using a Multimeter: Resistance, AC/DC Voltage, AC Current & Continuity",
    blurb: "Operate a rotary digital/analog multimeter to measure carbon-resistor bands, DC battery voltage, AC mains step-down voltage, AC current, and circuit continuity beep.",
    tag: "3D",
    boards: ["CBSE"],
    cbseGroup: "activity"
  },
  {
    slug: "activity-household-circuit",
    num: 22,
    cbseCode: "Activity A3",
    section: "A",
    title: "Assemble a Household Circuit (3 Bulbs, 3 Switches, Fuse & Power Source)",
    blurb: "Wire three incandescent bulbs in parallel with individual on/off switches on the live line, protected by a main glass-cartridge fuse and AC power supply.",
    tag: "3D",
    boards: ["CBSE"],
    cbseGroup: "activity"
  },
  {
    slug: "activity-assemble-circuit",
    num: 23,
    cbseCode: "Activity A4",
    section: "A",
    title: "Assemble the Components of a Given Electrical Circuit",
    blurb: "Assemble a standard DC circuit with battery eliminator, rheostat, unknown resistor, plug key, ammeter in series, and voltmeter in parallel, then verify current flow.",
    tag: "3D",
    boards: ["CBSE"],
    cbseGroup: "activity"
  },
  {
    slug: "activity-correct-open-circuit",
    num: 24,
    cbseCode: "Activity A6",
    section: "A",
    title: "Diagnose & Correct a Faulty Open Electrical Circuit",
    blurb: "Inspect a pre-wired faulty circuit containing deliberate wiring mistakes (swapped meters, reversed polarity, wrong rheostat terminals), identify every error, and rewire it correctly.",
    tag: "3D",
    boards: ["CBSE"],
    cbseGroup: "activity"
  },
  {
    slug: "activity-identify-components",
    num: 25,
    cbseCode: "Activity B1",
    section: "B",
    title: "Identify a Diode, LED, Resistor & Capacitor from a Mixed Collection",
    blurb: "Examine physical markings and test terminals with a multimeter to distinguish a p-n junction diode, LED, carbon resistor, and electrolytic/ceramic capacitor.",
    tag: "3D",
    boards: ["CBSE"],
    cbseGroup: "activity"
  },
  {
    slug: "activity-multimeter-diode-led",
    num: 26,
    cbseCode: "Activity B2",
    section: "B",
    title: "Unidirectional Current in Diode & LED & Working-Order Check (Multimeter)",
    blurb: "Use a multimeter in diode/resistance mode to verify unidirectional conduction in a p-n diode and LED and distinguish healthy, open-circuited, and shorted components.",
    tag: "3D",
    boards: ["CBSE"],
    cbseGroup: "activity"
  },
  {
    slug: "activity-ldr-intensity",
    num: 27,
    cbseCode: "Activity B3",
    section: "B",
    title: "Effect of Light Intensity on a Light Dependent Resistor (LDR)",
    blurb: "Move a glowing tungsten/LED lamp along a graduated 100 cm optical scale toward a mounted LDR and record how resistance drops with inverse-square intensity (1/d^2).",
    tag: "3D",
    boards: ["CBSE"],
    cbseGroup: "activity"
  },
  {
    slug: "activity-glass-slab-lateral-deviation",
    num: 28,
    cbseCode: "Activity B4",
    section: "B",
    title: "Refraction & Lateral Deviation of Light through a Glass Slab",
    blurb: "Trace an oblique ray through a thick rectangular glass slab using optical pins at varying angles of incidence (30°–60°), verify emergent ray parallelism (i = e), and measure lateral shift d.",
    tag: "3D",
    boards: ["CBSE"],
    cbseGroup: "activity"
  },
  {
    slug: "activity-thin-slit-diffraction",
    num: 29,
    cbseCode: "Activity B5",
    section: "B",
    title: "Observe Diffraction of Light Due to a Thin Slit",
    blurb: "Direct a monochromatic red/green laser beam through a razor-blade single slit onto a dark viewing screen and observe the bright central maximum flanked by alternating dark & secondary fringes.",
    tag: "3D",
    boards: ["CBSE"],
    cbseGroup: "activity"
  },
  {
    slug: "activity-image-formation-lens-mirror",
    num: 30,
    cbseCode: "Activity B6",
    section: "B",
    title: "Image Formation by a Convex Lens & Concave Mirror (Candle & Screen)",
    blurb: "Switch between a convex lens and a concave mirror on an optical bench, move a flickering candle across all 6 NCERT object zones (beyond 2F, at 2F, between F & 2F, at F, inside F), and inspect image nature & size on the screen.",
    tag: "3D",
    boards: ["CBSE"],
    cbseGroup: "activity"
  }
];
