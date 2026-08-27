const Autopilot = {
  running: false,
  timer: null,
  stepIndex: 0,

  // Strict NCERT Syllabus Case Sequences:
  // Concave Mirror: 6 cases | Convex Mirror: 2 cases
  // Convex Lens: 6 cases    | Concave Lens: 2 cases
  sequence: [
    // 1. Concave Mirror (6 Cases)
    { optic: 'concave_mirror', u: -520, f: 120, label: "Concave Mirror (Case 1/6): At Infinity (Point image at F)" },
    { optic: 'concave_mirror', u: -340, f: 120, label: "Concave Mirror (Case 2/6): Beyond C (Diminished, Real, Inverted)" },
    { optic: 'concave_mirror', u: -240, f: 120, label: "Concave Mirror (Case 3/6): At C (Same size at C, Real, Inverted)" },
    { optic: 'concave_mirror', u: -180, f: 120, label: "Concave Mirror (Case 4/6): Between C & F (Magnified beyond C, Real)" },
    { optic: 'concave_mirror', u: -120, f: 120, label: "Concave Mirror (Case 5/6): At Focus F (Parallel beam to Infinity)" },
    { optic: 'concave_mirror', u: -60,  f: 120, label: "Concave Mirror (Case 6/6): Inside F (Virtual, Erect, Magnified behind mirror)" },

    // 2. Convex Mirror (2 Cases)
    { optic: 'convex_mirror',  u: -520, f: 120, label: "Convex Mirror (Case 1/2): At Infinity (Virtual point image at F)" },
    { optic: 'convex_mirror',  u: -220, f: 120, label: "Convex Mirror (Case 2/2): Between Infinity & Pole (Virtual, Erect, Diminished)" },

    // 3. Convex Lens (6 Cases)
    { optic: 'convex_lens',    u: -520, f: 120, label: "Convex Lens (Case 1/6): At Infinity (Real point image at F2)" },
    { optic: 'convex_lens',    u: -340, f: 120, label: "Convex Lens (Case 2/6): Beyond 2F1 (Diminished, Real, between F2 & 2F2)" },
    { optic: 'convex_lens',    u: -240, f: 120, label: "Convex Lens (Case 3/6): At 2F1 (Same size at 2F2, Real, Inverted)" },
    { optic: 'convex_lens',    u: -180, f: 120, label: "Convex Lens (Case 4/6): Between 2F1 & F1 (Magnified beyond 2F2, Real)" },
    { optic: 'convex_lens',    u: -120, f: 120, label: "Convex Lens (Case 5/6): At Focus F1 (Parallel beam to Infinity)" },
    { optic: 'convex_lens',    u: -60,  f: 120, label: "Convex Lens (Case 6/6): Inside F1 (Magnifying Glass: Virtual, Erect, Magnified)" },

    // 4. Concave Lens (2 Cases)
    { optic: 'concave_lens',   u: -520, f: 120, label: "Concave Lens (Case 1/2): At Infinity (Virtual point image at F1)" },
    { optic: 'concave_lens',   u: -220, f: 120, label: "Concave Lens (Case 2/2): Between Infinity & O (Virtual, Erect, Diminished)" }
  ],

  start() {
    this.running = true;
    this.stepIndex = 0;
    const btn = document.getElementById('btnAutopilot');
    if (btn) {
      btn.classList.add('active');
      btn.textContent = 'AUTOPILOT: ON';
    }
    this.tick();
  },

  stop() {
    this.running = false;
    clearTimeout(this.timer);
    const btn = document.getElementById('btnAutopilot');
    if (btn) {
      btn.classList.remove('active');
      btn.textContent = 'AUTOPILOT';
    }
  },

  toggle() {
    if (this.running) this.stop();
    else this.start();
  },

  tick() {
    if (!this.running) return;
    const step = this.sequence[this.stepIndex];

    if (State.type !== step.optic) {
      State.type = step.optic;
      const elOptic = document.getElementById('opticSelect');
      if (elOptic) {
        elOptic.value = step.optic;
        // Trigger landmark bar update
        if (typeof renderLandmarkBar === 'function') renderLandmarkBar();
      }
    }

    State.f = step.f;
    State.targetU = step.u;

    this.stepIndex = (this.stepIndex + 1) % this.sequence.length;
    this.timer = setTimeout(() => this.tick(), 3200);
  }
};
