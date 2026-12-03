(function () {
  "use strict";

  const GAME_STATES = Object.freeze({
    BOOT: "boot",
    TITLE: "title",
    PLAYING: "playing",
    PAUSED: "paused"
  });

  const CONFIG = Object.freeze({
    MAX_DELTA_TIME: 0.1,
    MAX_DPR: 2,
    EMBER_COUNT: 32,
    TITLE_TEXT: "OBSIDIAN PANTOGRAPH"
  });

  const engine = {
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    dpr: 1,
    rafId: null,
    lastTimestamp: 0,
    totalTime: 0,
    embers: [],
    state: {
      current: GAME_STATES.BOOT,
      previous: null,
      elapsed: 0
    }
  };

  /**
   * Transitions the game to a valid target state.
   * @param {string} nextState
   */
  function setState(nextState) {
    const validStates = Object.values(GAME_STATES);
    if (!validStates.includes(nextState) || engine.state.current === nextState) {
      return;
    }

    engine.state.previous = engine.state.current;
    engine.state.current = nextState;
    engine.state.elapsed = 0;
  }

  /**
   * Resizes the canvas backing buffer to match the viewport and device pixel ratio.
   */
  function resizeCanvas() {
    if (!engine.canvas || !engine.ctx) {
      return;
    }

    const rect = engine.canvas.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width || window.innerWidth));
    const height = Math.max(1, Math.floor(rect.height || window.innerHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.MAX_DPR);

    engine.width = width;
    engine.height = height;
    engine.dpr = dpr;

    engine.canvas.width = Math.floor(width * dpr);
    engine.canvas.height = Math.floor(height * dpr);
    engine.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /**
   * Creates ambient volcanic ember particles for the temporary background.
   */
  function createAmbientEmbers() {
    engine.embers = [];
    for (let i = 0; i < CONFIG.EMBER_COUNT; i++) {
      engine.embers.push({
        xRatio: Math.random(),
        yRatio: Math.random(),
        radius: 1 + Math.random() * 2.2,
        speedY: 0.015 + Math.random() * 0.035,
        driftPhase: Math.random() * Math.PI * 2,
        driftSpeed: 0.6 + Math.random() * 1.1,
        alpha: 0.18 + Math.random() * 0.45
      });
    }
  }

  /**
   * Initializes canvas, listeners, initial state, and starts the loop.
   */
  function init() {
    engine.canvas = document.getElementById("game-canvas");
    if (!engine.canvas) {
      return;
    }

    engine.ctx = engine.canvas.getContext("2d");
    if (!engine.ctx) {
      return;
    }

    resizeCanvas();
    createAmbientEmbers();
    window.addEventListener("resize", resizeCanvas);

    setState(GAME_STATES.TITLE);
    engine.lastTimestamp = performance.now();
    engine.rafId = requestAnimationFrame(gameLoop);
  }

  /**
   * Main requestAnimationFrame loop with delta-time calculation.
   * @param {number} timestamp
   */
  function gameLoop(timestamp) {
    const rawDelta = (timestamp - engine.lastTimestamp) / 1000;
    const dt = Math.min(Math.max(rawDelta, 0), CONFIG.MAX_DELTA_TIME);
    engine.lastTimestamp = timestamp;

    update(dt);
    render();

    engine.rafId = requestAnimationFrame(gameLoop);
  }

  /**
   * Updates time-based ambient animation and state timers.
   * @param {number} dt - Delta time in seconds.
   */
  function update(dt) {
    engine.totalTime += dt;
    engine.state.elapsed += dt;

    for (let i = 0; i < engine.embers.length; i++) {
      const ember = engine.embers[i];
      ember.yRatio -= ember.speedY * dt;
      ember.driftPhase += ember.driftSpeed * dt;

      if (ember.yRatio < -0.05) {
        ember.yRatio = 1.05;
        ember.xRatio = Math.random();
      }
    }
  }

  /**
   * Draws the temporary dark volcanic quarry atmosphere.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   */
  function renderVolcanicBackground(ctx, width, height) {
    const baseGradient = ctx.createLinearGradient(0, 0, 0, height);
    baseGradient.addColorStop(0, "#07070b");
    baseGradient.addColorStop(0.55, "#100d13");
    baseGradient.addColorStop(1, "#1e100d");
    ctx.fillStyle = baseGradient;
    ctx.fillRect(0, 0, width, height);

    const pulse = 0.88 + Math.sin(engine.totalTime * 1.3) * 0.12;
    const lavaGlow = ctx.createRadialGradient(
      width * 0.5,
      height * 1.06,
      width * 0.05,
      width * 0.5,
      height * 1.02,
      Math.max(width, height) * 0.72
    );
    lavaGlow.addColorStop(0, `rgba(255, 112, 36, ${0.28 * pulse})`);
    lavaGlow.addColorStop(0.45, `rgba(212, 66, 18, ${0.14 * pulse})`);
    lavaGlow.addColorStop(1, "rgba(10, 8, 12, 0)");
    ctx.fillStyle = lavaGlow;
    ctx.fillRect(0, 0, width, height);

    // Subtle volcanic quarry silhouette ridge near the lower edge.
    ctx.fillStyle = "#0a090e";
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, height * 0.86);
    ctx.lineTo(width * 0.14, height * 0.82);
    ctx.lineTo(width * 0.28, height * 0.88);
    ctx.lineTo(width * 0.43, height * 0.84);
    ctx.lineTo(width * 0.58, height * 0.89);
    ctx.lineTo(width * 0.74, height * 0.81);
    ctx.lineTo(width * 0.89, height * 0.87);
    ctx.lineTo(width, height * 0.83);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Faint ambient embers drifting upward.
    for (let i = 0; i < engine.embers.length; i++) {
      const ember = engine.embers[i];
      const x = ember.xRatio * width + Math.sin(ember.driftPhase) * 14;
      const y = ember.yRatio * height;
      const flicker = 0.65 + 0.35 * Math.sin(engine.totalTime * 3 + ember.driftPhase);

      ctx.fillStyle = `rgba(255, 140, 52, ${ember.alpha * flicker})`;
      ctx.beginPath();
      ctx.arc(x, y, ember.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft outer vignette for depth.
    const vignette = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      Math.min(width, height) * 0.25,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.78
    );
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(4, 4, 7, 0.68)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
  }

  /**
   * Draws the centered title for the current TITLE state.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   */
  function renderTitleScreen(ctx, width, height) {
    const centerX = width * 0.5;
    const centerY = height * 0.5;
    const fontSize = Math.max(22, Math.min(width * 0.052, 64));

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${fontSize}px "Segoe UI", "Trebuchet MS", sans-serif`;

    // Subtle molten ambient glow behind the title.
    ctx.shadowColor = "rgba(255, 108, 36, 0.45)";
    ctx.shadowBlur = 24;
    ctx.fillStyle = "#f2ede6";
    ctx.fillText(CONFIG.TITLE_TEXT, centerX, centerY);

    // Crisp hairline accent above and below the title.
    const ruleHalfWidth = Math.min(width * 0.28, 220);
    const ruleOffsetY = fontSize * 0.85;
    const ruleGradient = ctx.createLinearGradient(
      centerX - ruleHalfWidth,
      0,
      centerX + ruleHalfWidth,
      0
    );
    ruleGradient.addColorStop(0, "rgba(64, 212, 255, 0)");
    ruleGradient.addColorStop(0.5, "rgba(64, 212, 255, 0.7)");
    ruleGradient.addColorStop(1, "rgba(64, 212, 255, 0)");

    ctx.shadowBlur = 0;
    ctx.strokeStyle = ruleGradient;
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(centerX - ruleHalfWidth, centerY - ruleOffsetY);
    ctx.lineTo(centerX + ruleHalfWidth, centerY - ruleOffsetY);
    ctx.moveTo(centerX - ruleHalfWidth, centerY + ruleOffsetY);
    ctx.lineTo(centerX + ruleHalfWidth, centerY + ruleOffsetY);
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Main render pass dispatched by current game state.
   */
  function render() {
    const ctx = engine.ctx;
    if (!ctx) {
      return;
    }

    renderVolcanicBackground(ctx, engine.width, engine.height);

    if (engine.state.current === GAME_STATES.TITLE) {
      renderTitleScreen(ctx, engine.width, engine.height);
    }
  }

  // Expose minimal read-only state hook for future phases and debugging.
  window.ObsidianPantograph = Object.freeze({
    GAME_STATES,
    getState: () => engine.state.current,
    setState
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
