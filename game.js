(function () {
  "use strict";

  const GAME_STATES = Object.freeze({
    BOOT: "boot",
    MENU: "menu",
    TITLE: "menu",
    LEVEL_SELECT: "level_select",
    AUDIO_SETTINGS: "audio_settings",
    PLAYING: "playing",
    PAUSED: "paused",
    LEVEL_COMPLETE: "level_complete",
    GAME_OVER: "game_over",
    VICTORY: "victory"
  });

  const PROGRESS_STORAGE_KEY = "obsidian_pantograph_progress_v1";
  const AUDIO_STORAGE_KEY = "obsidian_pantograph_audio_v1";

  const VFX_QUALITY = Object.freeze({
    HIGH: "high",
    REDUCED: "reduced",
    MINIMAL: "minimal"
  });

  const VFX_LIMITS = Object.freeze({
    MAX_POOL_SIZE: 96
  });

  const CONFIG = Object.freeze({
    MAX_DELTA_TIME: 0.1,
    MAX_DPR: 2,
    WORLD_WIDTH: 1280,
    WORLD_HEIGHT: 720,
    EMBER_COUNT: 42,
    SPARK_COUNT: 28,
    ASH_MOTE_COUNT: 30,
    GLINT_COUNT: 12,
    SHADOW_DELAY_SECONDS: 3,
    SHADOW_TRAIL_SECONDS: 1.5,
    SHADOW_SAMPLE_INTERVAL: 0.015,
    TITLE_TEXT: "OBSIDIAN PANTOGRAPH"
  });

  const PALETTE = Object.freeze({
    skyTop: "#050509",
    skyMid: "#0d0b14",
    skyHorizon: "#1c1010",
    farMountain: "#0d0c14",
    midMountain: "#13111c",
    quarryRock: "#100f17",
    quarryRockHighlight: "#1c1b28",
    obsidianTop: "#1a1c29",
    obsidianMid: "#0e0f17",
    obsidianDeep: "#07070c",
    cyanGlow: "rgba(64, 214, 255, 0.82)",
    cyanSoft: "rgba(56, 198, 244, 0.24)",
    lavaCore: "#fff0b3",
    lavaBright: "#ff9b29",
    lavaDeep: "#e64812",
    lavaCrust: "#2b0d09",
    playerCloakTop: "#1f2433",
    playerCloakMid: "#121520",
    playerCloakDark: "#090b12",
    playerSuit: "#171a26",
    playerTrim: "#4ee0ff",
    playerTrimBright: "#c8f8ff",
    playerBrass: "#c88a4b",
    mechSteelLight: "#30384e",
    mechSteelMid: "#1b202e",
    mechSteelDark: "#0b0d14",
    mechTrimCyan: "#42d8ff",
    mechCoreWhite: "#d8fbff",
    blueprintBgTop: "#061529",
    blueprintBgBottom: "#040d1b",
    blueprintBorder: "rgba(74, 220, 255, 0.7)",
    blueprintGridMinor: "rgba(64, 206, 255, 0.1)",
    blueprintGridMajor: "rgba(78, 218, 255, 0.24)",
    blueprintLineGlow: "rgba(66, 216, 255, 0.35)",
    blueprintLineCore: "#9cf2ff",
    blueprintLabel: "#c8f4ff",
    shadowTrailGlow: "rgba(156, 86, 255, 0.45)",
    shadowTrailCore: "rgba(116, 228, 255, 0.68)"
  });

  const CHARACTER_THEMES = Object.freeze({
    PLAYER: {
      isShadow: false,
      cloakTop: PALETTE.playerCloakTop,
      cloakMid: PALETTE.playerCloakMid,
      cloakDark: PALETTE.playerCloakDark,
      suitTop: "#1d2233",
      suitBottom: "#0d0f18",
      hoodTop: "#272e44",
      hoodMid: "#141826",
      hoodBottom: "#090b12",
      rimCool: "rgba(116, 226, 255, 0.52)",
      rimHood: "rgba(130, 236, 255, 0.68)",
      rimWarm: "rgba(255, 134, 58, 0.3)",
      visorOuter: PALETTE.playerTrim,
      visorInner: PALETTE.playerTrimBright,
      visorBloom: "92, 232, 255",
      coreGlow: "120, 240, 255",
      coreDiamond: PALETTE.playerTrimBright,
      groundGlow: "78, 224, 255",
      brass: PALETTE.playerBrass,
      bootRear: "#0c0e17",
      bootFrontTop: "#1c2132",
      bootFrontBottom: "#0d1019",
      armFill: "#161a28",
      armRearFill: "#101420",
      packFill: "#10131e",
      packStroke: "rgba(110, 220, 255, 0.32)"
    },
    SHADOW: {
      isShadow: true,
      cloakTop: "rgba(38, 20, 68, 0.84)",
      cloakMid: "rgba(22, 12, 42, 0.84)",
      cloakDark: "rgba(10, 6, 22, 0.88)",
      suitTop: "rgba(32, 18, 56, 0.84)",
      suitBottom: "rgba(12, 8, 26, 0.86)",
      hoodTop: "rgba(52, 28, 92, 0.88)",
      hoodMid: "rgba(26, 14, 50, 0.88)",
      hoodBottom: "rgba(12, 7, 24, 0.9)",
      rimCool: "rgba(182, 114, 255, 0.88)",
      rimHood: "rgba(130, 234, 255, 0.9)",
      rimWarm: "rgba(112, 228, 255, 0.55)",
      visorOuter: "#c47dff",
      visorInner: "#eef6ff",
      visorBloom: "184, 114, 255",
      coreGlow: "178, 108, 255",
      coreDiamond: "#a8f4ff",
      groundGlow: "168, 98, 255",
      brass: "rgba(142, 194, 255, 0.75)",
      bootRear: "rgba(18, 10, 34, 0.82)",
      bootFrontTop: "rgba(36, 22, 62, 0.86)",
      bootFrontBottom: "rgba(16, 9, 30, 0.88)",
      armFill: "rgba(30, 18, 54, 0.85)",
      armRearFill: "rgba(20, 12, 38, 0.82)",
      packFill: "rgba(22, 14, 42, 0.84)",
      packStroke: "rgba(176, 112, 255, 0.55)"
    }
  });

  const PLAYER_SPAWN = Object.freeze({
    platformId: "west-shelf",
    offsetX: 114,
    width: 34,
    height: 54,
    colliderWidth: 22,
    colliderHeight: 50
  });

  const PLAYER_PHYSICS = Object.freeze({
    MAX_SPEED: 340,
    GROUND_ACCEL: 2200,
    GROUND_DECEL: 2500,
    AIR_ACCEL: 1550,
    AIR_DECEL: 900,
    GRAVITY: 1500,
    JUMP_VELOCITY: -690,
    MAX_FALL_SPEED: 920,
    CLIMB_SPEED: 185,
    CLIMB_GRAB_RADIUS: 58,
    CLIMB_DETACH_JUMP_FACTOR: 0.9,
    BOUND_LEFT: 78,
    BOUND_RIGHT: 1202,
    BOUND_TOP: 12,
    WORLD_GROUND_Y: 660
  });

  const GLASS_CONFIG = Object.freeze({
    CRACK_DURATION: 0.72,
    SHADOW_CRACK_MULTIPLIER: 2.2,
    FRAGMENT_GRAVITY: 1180,
    FRAGMENT_MIN_LIFE: 1.15,
    FRAGMENT_MAX_LIFE: 1.85,
    MAX_FRAGMENTS: 48,
    MAX_SPARKS: 64
  });

  const DEFAULT_CRYSTAL_FACETS = Object.freeze([
    [0.12, 0.14, 0.42, 0.86, 0.24, 0.92],
    [0.54, 0.12, 0.84, 0.86, 0.68, 0.14]
  ]);

  function buildPlatformSpec(spec) {
    return Object.freeze({
      id: spec.id,
      fragile: Boolean(spec.fragile),
      x: spec.x,
      y: spec.y,
      w: spec.w,
      h: spec.h,
      bevel: spec.bevel || (spec.h >= 44 ? 12 : 10),
      underJags: spec.underJags || [0.28, 0.7],
      facets: spec.facets || DEFAULT_CRYSTAL_FACETS
    });
  }

  // Five distinct, complete playable chambers across increasing mechanics and challenge.
  const LEVELS = Object.freeze([
    // =========================================================================
    // LEVEL 1 – THE VOLCANIC QUARRY (Easy)
    // =========================================================================
    {
      number: 1,
      id: "level-1-quarry",
      name: "THE VOLCANIC QUARRY",
      difficulty: "Easy",
      subtitle: "Learn quarry platforming, pantograph linkage climb, and basic blueprint scaling.",
      theme: {
        lavaGlow: "255, 118, 36",
        lavaMid: "214, 62, 18",
        mistColor: "46, 168, 224"
      },
      spawn: { platformId: "l1-start", offsetX: 84 },
      platforms: [
        buildPlatformSpec({ id: "l1-start", fragile: false, x: 80, y: 520, w: 220, h: 46 }),
        buildPlatformSpec({ id: "l1-mid-low", fragile: false, x: 376, y: 480, w: 200, h: 42 }),
        buildPlatformSpec({ id: "l1-panto-base", fragile: false, x: 640, y: 440, w: 220, h: 42 }),
        buildPlatformSpec({ id: "l1-high-east", fragile: false, x: 632, y: 290, w: 168, h: 36 }),
        buildPlatformSpec({ id: "l1-exit-ledge", fragile: false, x: 970, y: 380, w: 220, h: 46 })
      ],
      lavaFissures: [
        { x: 338, topY: 506, bottomY: 676, width: 28, bend: -8, phase: 0.2 },
        { x: 924, topY: 492, bottomY: 676, width: 28, bend: 10, phase: 2.1 }
      ],
      pantographs: [
        {
          id: "l1-pantograph",
          anchorA: { x: 704, y: 440 },
          anchorB: { x: 754, y: 440 },
          length1: 112,
          length2: 108,
          bendSign: -1,
          restOffset: { x: -16, y: -152 },
          activeOffset: { x: 4, y: -170 },
          sweepAmp: { x: 10, y: 8 },
          sweepSpeed: 1.05,
          proximityRadius: 210,
          phase: 0.4
        }
      ],
      blueprint: {
        id: "quarry-triad-01",
        title: "MINI BLUEPRINT",
        scaleFactor: 2.0,
        widthUnits: 100,
        heightUnits: 70,
        nodes: [
          { id: "A", nx: 0.18, ny: 0.8, kind: "anchor" },
          { id: "B", nx: 0.82, ny: 0.8, kind: "anchor" },
          { id: "E", nx: 0.5, ny: 0.18, kind: "apex" }
        ],
        primarySegments: [
          [0, 2],
          [2, 1],
          [0, 1]
        ],
        constructionSegments: []
      },
      worldBlueprintRect: { x: 348, y: 244, w: 240, h: 160 },
      shadowHazards: [
        { id: "l1-vent-w", label: "WEST FISSURE", x: 316, y: 540, w: 46, h: 120, phase: 0.3 },
        { id: "l1-vent-e", label: "EAST FISSURE", x: 900, y: 518, w: 48, h: 142, phase: 2.0 }
      ],
      shadowMechanisms: null,
      puzzles: {
        switches: [],
        plates: [],
        nodes: [],
        movingPlatforms: [],
        stages: [
          {
            id: "l1-blueprint",
            title: "I. QUARRY BLUEPRINT",
            hint: "Press [T] to project, then trace all 3 lines ([1-3] + [F]) and climb to the Exit Portal.",
            pantographId: "l1-pantograph",
            reqs: { blueprintComplete: true },
            links: [
              ["slate", "world", "pantograph", "l1-pantograph"],
              ["pantograph", "l1-pantograph", "exit", "exit"]
            ]
          }
        ]
      },
      exitPortal: { id: "exit-portal", platformId: "l1-exit-ledge", x: 1094, y: 316, w: 48, h: 64 }
    },

    // =========================================================================
    // LEVEL 2 – THE PANTOGRAPH CHAMBER (Easy to Medium)
    // =========================================================================
    {
      number: 2,
      id: "level-2-pantograph",
      name: "THE PANTOGRAPH CHAMBER",
      difficulty: "Easy to Medium",
      subtitle: "Climb linked mechanical arms, raise twin quarry lifts, and scale the chamber blueprint.",
      theme: {
        lavaGlow: "255, 134, 48",
        lavaMid: "204, 72, 24",
        mistColor: "62, 198, 255"
      },
      spawn: { platformId: "l2-spawn", offsetX: 64 },
      platforms: [
        buildPlatformSpec({ id: "l2-spawn", fragile: false, x: 84, y: 540, w: 210, h: 44 }),
        buildPlatformSpec({ id: "l2-west-loft", fragile: false, x: 146, y: 286, w: 146, h: 36 }),
        buildPlatformSpec({ id: "l2-center-dock", fragile: false, x: 374, y: 540, w: 220, h: 42 }),
        buildPlatformSpec({ id: "l2-apex-forge", fragile: false, x: 546, y: 230, w: 200, h: 36 }),
        buildPlatformSpec({ id: "l2-east-dock", fragile: false, x: 950, y: 440, w: 240, h: 44 })
      ],
      lavaFissures: [
        { x: 334, topY: 500, bottomY: 676, width: 28, bend: -8, phase: 0.6 },
        { x: 690, topY: 492, bottomY: 676, width: 32, bend: 8, phase: 1.9 },
        { x: 910, topY: 492, bottomY: 676, width: 28, bend: 10, phase: 3.1 }
      ],
      pantographs: [
        {
          id: "l2-panto-west",
          anchorA: { x: 256, y: 540 },
          anchorB: { x: 204, y: 540 },
          length1: 124,
          length2: 120,
          bendSign: -1,
          restOffset: { x: 46, y: -168 },
          activeOffset: { x: 66, y: -188 },
          sweepAmp: { x: 10, y: 10 },
          sweepSpeed: 1.1,
          proximityRadius: 210,
          phase: 0.3
        },
        {
          id: "l2-panto-mid",
          anchorA: { x: 542, y: 540 },
          anchorB: { x: 584, y: 540 },
          length1: 112,
          length2: 108,
          bendSign: 1,
          restOffset: { x: -10, y: -140 },
          activeOffset: { x: -18, y: -158 },
          sweepAmp: { x: 10, y: 8 },
          sweepSpeed: 1.25,
          proximityRadius: 190,
          phase: 1.8
        },
        {
          id: "l2-panto-east",
          anchorA: { x: 990, y: 440 },
          anchorB: { x: 1038, y: 440 },
          length1: 108,
          length2: 104,
          bendSign: 1,
          restOffset: { x: -12, y: -142 },
          activeOffset: { x: -18, y: -160 },
          sweepAmp: { x: 12, y: 9 },
          sweepSpeed: 1.18,
          proximityRadius: 200,
          phase: 3.2
        }
      ],
      blueprint: {
        id: "chamber-diamond-02",
        title: "MINI BLUEPRINT",
        scaleFactor: 2.5,
        widthUnits: 120,
        heightUnits: 80,
        nodes: [
          { id: "A", nx: 0.16, ny: 0.5, kind: "anchor" },
          { id: "B", nx: 0.84, ny: 0.5, kind: "anchor" },
          { id: "C", nx: 0.5, ny: 0.16, kind: "apex" },
          { id: "D", nx: 0.5, ny: 0.84, kind: "pivot" }
        ],
        primarySegments: [
          [0, 2],
          [2, 1],
          [1, 3],
          [3, 0]
        ],
        constructionSegments: [
          [0, 1],
          [2, 3]
        ]
      },
      worldBlueprintRect: { x: 520, y: 274, w: 256, h: 170 },
      shadowHazards: [
        { id: "l2-vent-w", label: "WEST FISSURE", x: 312, y: 540, w: 46, h: 120, phase: 0.5 },
        { id: "l2-vent-m", label: "CORE VENT", x: 666, y: 518, w: 48, h: 142, phase: 1.7 },
        { id: "l2-vent-e", label: "EAST FISSURE", x: 888, y: 518, w: 46, h: 142, phase: 3.0 }
      ],
      shadowMechanisms: null,
      puzzles: {
        switches: [
          {
            id: "l2-switch-1",
            stageId: "l2-linkage",
            ownerType: "player",
            label: "LOFT LEVER",
            x: 176,
            y: 252,
            w: 32,
            h: 34,
            platformId: "l2-west-loft",
            pantographId: "l2-panto-west"
          }
        ],
        plates: [
          {
            id: "l2-plate-mid",
            stageId: "l2-linkage",
            ownerType: "player",
            label: "LIFT PLATE",
            requiresSwitchId: "l2-switch-1",
            x: 386,
            y: 526,
            w: 54,
            h: 14,
            holdDuration: 0
          }
        ],
        nodes: [
          {
            id: "l2-node-apex",
            stageId: "l2-chamber-bp",
            ownerType: "player",
            label: "FORGE NODE",
            requiresBlueprint: true,
            x: 626,
            y: 184,
            w: 36,
            h: 46,
            pantographId: "l2-panto-mid"
          }
        ],
        movingPlatforms: [
          {
            id: "l2-lift-west",
            stageId: "l2-linkage",
            label: "CHAMBER LIFT",
            axis: "y",
            x: 452,
            y: 522,
            w: 76,
            h: 16,
            startX: 452,
            startY: 522,
            endX: 452,
            endY: 280,
            speed: 1.05
          },
          {
            id: "l2-bridge-east",
            stageId: "l2-chamber-bp",
            label: "EAST LINK BRIDGE",
            axis: "x",
            x: 766,
            y: 280,
            w: 88,
            h: 18,
            startX: 766,
            startY: 280,
            endX: 874,
            endY: 280,
            speed: 0.95
          }
        ],
        stages: [
          {
            id: "l2-linkage",
            title: "I. LINKAGE LIFT",
            hint: "Climb west arm -> [E] Loft Lever -> Step on Lift Plate to raise Chamber Lift.",
            pantographId: "l2-panto-west",
            reqs: { switchId: "l2-switch-1", plateId: "l2-plate-mid" },
            links: [
              ["switch", "l2-switch-1", "pantograph", "l2-panto-west"],
              ["plate", "l2-plate-mid", "moving", "l2-lift-west"]
            ]
          },
          {
            id: "l2-chamber-bp",
            title: "II. CHAMBER BLUEPRINT",
            hint: "Trace 4-line Diamond ([T], [1-4]+[F]) -> Ride Lift -> [E] Forge Node -> Exit East.",
            pantographId: "l2-panto-mid",
            reqs: { blueprintComplete: true, nodeId: "l2-node-apex" },
            links: [
              ["slate", "world", "node", "l2-node-apex"],
              ["node", "l2-node-apex", "moving", "l2-bridge-east"],
              ["moving", "l2-bridge-east", "exit", "exit"]
            ]
          }
        ]
      },
      exitPortal: { id: "exit-portal", platformId: "l2-east-dock", x: 1110, y: 376, w: 48, h: 64 }
    },

    // =========================================================================
    // LEVEL 3 – THE SHADOW PASSAGE (Medium)
    // =========================================================================
    {
      number: 3,
      id: "level-3-shadow",
      name: "THE SHADOW PASSAGE",
      difficulty: "Medium",
      subtitle: "Coordinate with your 3-second delayed shadow to unlock the passage gate and echo conduits.",
      theme: {
        lavaGlow: "238, 92, 64",
        lavaMid: "178, 38, 72",
        mistColor: "152, 92, 248"
      },
      spawn: { platformId: "l3-spawn", offsetX: 158 },
      platforms: [
        buildPlatformSpec({ id: "l3-spawn", fragile: false, x: 80, y: 500, w: 250, h: 46 }),
        buildPlatformSpec({ id: "l3-step-1", fragile: false, x: 404, y: 520, w: 180, h: 42 }),
        buildPlatformSpec({ id: "l3-passage-east", fragile: false, x: 660, y: 520, w: 252, h: 42 }),
        buildPlatformSpec({ id: "l3-shadow-sanctum", fragile: false, x: 974, y: 440, w: 226, h: 46 })
      ],
      lavaFissures: [
        { x: 366, topY: 504, bottomY: 676, width: 28, bend: -6, phase: 0.4 },
        { x: 622, topY: 504, bottomY: 676, width: 28, bend: 8, phase: 1.6 },
        { x: 942, topY: 492, bottomY: 676, width: 28, bend: 10, phase: 2.9 }
      ],
      pantographs: [
        {
          id: "l3-panto-passage",
          anchorA: { x: 866, y: 520 },
          anchorB: { x: 904, y: 520 },
          length1: 96,
          length2: 92,
          bendSign: 1,
          restOffset: { x: -16, y: -118 },
          activeOffset: { x: -24, y: -136 },
          sweepAmp: { x: 10, y: 8 },
          sweepSpeed: 1.25,
          proximityRadius: 185,
          phase: 1.4
        }
      ],
      blueprint: {
        id: "shadow-prism-03",
        title: "MINI BLUEPRINT",
        scaleFactor: 2.2,
        widthUnits: 110,
        heightUnits: 75,
        nodes: [
          { id: "A", nx: 0.16, ny: 0.78, kind: "anchor" },
          { id: "B", nx: 0.84, ny: 0.78, kind: "anchor" },
          { id: "C", nx: 0.34, ny: 0.24, kind: "pivot" },
          { id: "D", nx: 0.66, ny: 0.24, kind: "apex" }
        ],
        primarySegments: [
          [0, 2],
          [2, 3],
          [3, 1],
          [0, 1]
        ],
        constructionSegments: [[0, 3], [1, 2]]
      },
      worldBlueprintRect: { x: 420, y: 242, w: 240, h: 162 },
      shadowHazards: [
        { id: "l3-vent-w", label: "WEST FISSURE", x: 344, y: 518, w: 46, h: 142, phase: 0.4 },
        { id: "l3-vent-m", label: "CENTER FISSURE", x: 600, y: 518, w: 46, h: 142, phase: 1.6 },
        { id: "l3-vent-e", label: "EAST FISSURE", x: 920, y: 518, w: 46, h: 142, phase: 2.9 }
      ],
      shadowMechanisms: {
        plate: { id: "echo-plate-west", x: 108, y: 486, w: 62, h: 14, holdDuration: 6.5 },
        gate: { id: "vault-gate", x: 720, y: 430, w: 18, h: 90 },
        relay: { id: "echo-relay-vault", x: 812, y: 480, w: 34, h: 40 }
      },
      puzzles: {
        switches: [
          {
            id: "l3-switch-sync",
            stageId: "l3-shadow-pad",
            ownerType: "player",
            label: "PASSAGE LEVER",
            x: 472,
            y: 486,
            w: 32,
            h: 34,
            platformId: "l3-step-1",
            pantographId: "l3-panto-passage"
          }
        ],
        plates: [
          {
            id: "l3-shadow-pad-2",
            stageId: "l3-shadow-pad",
            ownerType: "shadow",
            label: "SANCTUM ECHO PAD",
            requiresSwitchId: "l3-switch-sync",
            x: 1004,
            y: 426,
            w: 58,
            h: 14,
            holdDuration: 4.5
          }
        ],
        nodes: [
          {
            id: "l3-node-sanctum",
            stageId: "l3-shadow-pad",
            ownerType: "shadow",
            label: "SANCTUM NODE",
            requiresPlateId: "l3-shadow-pad-2",
            x: 1072,
            y: 394,
            w: 30,
            h: 46,
            pantographId: "l3-panto-passage"
          }
        ],
        movingPlatforms: [],
        stages: [
          {
            id: "l3-echo-vault",
            title: "I. ECHO VAULT GATE",
            hint: "Stand on West Echo Pad -> Cross as 3s Shadow opens Echo Gate & charges Relay.",
            pantographId: "l3-panto-passage",
            reqs: { shadowRelay: true },
            links: [
              ["shadowPlate", "echo-plate-west", "shadowRelay", "echo-relay-vault"]
            ]
          },
          {
            id: "l3-shadow-pad",
            title: "II. SANCTUM ECHO",
            hint: "[E] Flip Passage Lever -> Stand on Sanctum Echo Pad & step back for 3s Shadow.",
            pantographId: "l3-panto-passage",
            reqs: { switchId: "l3-switch-sync", plateId: "l3-shadow-pad-2", nodeId: "l3-node-sanctum" },
            links: [
              ["switch", "l3-switch-sync", "plate", "l3-shadow-pad-2"],
              ["plate", "l3-shadow-pad-2", "node", "l3-node-sanctum"],
              ["node", "l3-node-sanctum", "exit", "exit"]
            ]
          }
        ]
      },
      exitPortal: { id: "exit-portal", platformId: "l3-shadow-sanctum", x: 1134, y: 376, w: 48, h: 64 }
    },

    // =========================================================================
    // LEVEL 4 – THE SHATTERED DEPTHS (Medium to Hard)
    // =========================================================================
    {
      number: 4,
      id: "level-4-shattered",
      name: "THE SHATTERED DEPTHS",
      difficulty: "Medium to Hard",
      subtitle: "Navigate fragile obsidian glass shelves alongside pantograph lifts and shadow relays.",
      theme: {
        lavaGlow: "255, 102, 34",
        lavaMid: "194, 48, 22",
        mistColor: "52, 226, 224"
      },
      spawn: { platformId: "l4-spawn", offsetX: 84 },
      platforms: [
        buildPlatformSpec({ id: "l4-spawn", fragile: false, x: 80, y: 520, w: 210, h: 44 }),
        buildPlatformSpec({ id: "l4-glass-west", fragile: true, x: 136, y: 296, w: 148, h: 36 }),
        buildPlatformSpec({ id: "l4-solid-mid", fragile: false, x: 374, y: 540, w: 192, h: 42 }),
        buildPlatformSpec({ id: "l4-glass-mid", fragile: true, x: 546, y: 404, w: 190, h: 36 }),
        buildPlatformSpec({ id: "l4-apex", fragile: false, x: 556, y: 212, w: 176, h: 36 }),
        buildPlatformSpec({ id: "l4-glass-east", fragile: true, x: 946, y: 290, w: 184, h: 36 }),
        buildPlatformSpec({ id: "l4-east-base", fragile: false, x: 946, y: 500, w: 250, h: 44 })
      ],
      lavaFissures: [
        { x: 332, topY: 488, bottomY: 676, width: 28, bend: -10, phase: 0.2 },
        { x: 640, topY: 492, bottomY: 678, width: 34, bend: 8, phase: 1.7 },
        { x: 904, topY: 486, bottomY: 676, width: 28, bend: 12, phase: 3.1 }
      ],
      pantographs: [
        {
          id: "l4-panto-west",
          anchorA: { x: 256, y: 520 },
          anchorB: { x: 206, y: 520 },
          length1: 122,
          length2: 118,
          bendSign: -1,
          restOffset: { x: 44, y: -158 },
          activeOffset: { x: 60, y: -184 },
          sweepAmp: { x: 12, y: 11 },
          sweepSpeed: 1.2,
          proximityRadius: 210,
          phase: 0.4
        },
        {
          id: "l4-panto-east",
          anchorA: { x: 1054, y: 500 },
          anchorB: { x: 1094, y: 500 },
          length1: 118,
          length2: 114,
          bendSign: 1,
          restOffset: { x: -16, y: -156 },
          activeOffset: { x: -24, y: -178 },
          sweepAmp: { x: 12, y: 10 },
          sweepSpeed: 1.22,
          proximityRadius: 205,
          phase: 2.6
        }
      ],
      blueprint: {
        id: "shattered-truss-04",
        title: "MINI BLUEPRINT",
        scaleFactor: 2.5,
        widthUnits: 120,
        heightUnits: 80,
        nodes: [
          { id: "A", nx: 0.16, ny: 0.8, kind: "anchor" },
          { id: "B", nx: 0.84, ny: 0.8, kind: "anchor" },
          { id: "C", nx: 0.28, ny: 0.42, kind: "pivot" },
          { id: "D", nx: 0.72, ny: 0.42, kind: "pivot" },
          { id: "E", nx: 0.5, ny: 0.16, kind: "apex" },
          { id: "O", nx: 0.5, ny: 0.56, kind: "focus" }
        ],
        primarySegments: [
          [0, 2],
          [2, 4],
          [4, 3],
          [3, 1],
          [2, 3]
        ],
        constructionSegments: [[0, 5], [1, 5], [5, 4], [0, 1]]
      },
      worldBlueprintRect: { x: 512, y: 248, w: 256, h: 170 },
      shadowHazards: [
        { id: "l4-vent-w", label: "WEST FISSURE", x: 310, y: 518, w: 46, h: 142, phase: 0.3 },
        { id: "l4-vent-c", label: "CENTER FISSURE", x: 614, y: 518, w: 52, h: 142, phase: 1.8 },
        { id: "l4-vent-e", label: "EAST FISSURE", x: 882, y: 518, w: 46, h: 142, phase: 3.1 }
      ],
      shadowMechanisms: null,
      puzzles: {
        switches: [
          {
            id: "l4-switch-west",
            stageId: "l4-west-conduit",
            ownerType: "player",
            label: "GLASS LEVER W",
            x: 162,
            y: 262,
            w: 32,
            h: 34,
            platformId: "l4-glass-west",
            pantographId: "l4-panto-west"
          },
          {
            id: "l4-switch-east",
            stageId: "l4-east-echo",
            ownerType: "player",
            label: "GLASS LEVER E",
            x: 1068,
            y: 256,
            w: 32,
            h: 34,
            platformId: "l4-glass-east",
            pantographId: "l4-panto-east"
          }
        ],
        plates: [
          {
            id: "l4-plate-lift",
            stageId: "l4-west-conduit",
            ownerType: "player",
            label: "DEPTHS LIFT PLATE",
            requiresSwitchId: "l4-switch-west",
            x: 384,
            y: 526,
            w: 52,
            h: 14,
            holdDuration: 0
          },
          {
            id: "l4-shadow-pad",
            stageId: "l4-east-echo",
            ownerType: "shadow",
            label: "DEPTHS ECHO PAD",
            requiresSwitchId: "l4-switch-east",
            x: 1124,
            y: 486,
            w: 58,
            h: 14,
            holdDuration: 4.5
          }
        ],
        nodes: [
          {
            id: "l4-node-apex",
            stageId: "l4-blueprint-apex",
            ownerType: "player",
            label: "DEPTHS NODE",
            requiresBlueprint: true,
            x: 626,
            y: 166,
            w: 36,
            h: 46,
            pantographId: "l4-panto-east"
          },
          {
            id: "l4-node-east",
            stageId: "l4-east-echo",
            ownerType: "shadow",
            label: "ECHO CRYSTAL",
            requiresPlateId: "l4-shadow-pad",
            x: 1078,
            y: 454,
            w: 30,
            h: 46,
            pantographId: "l4-panto-east"
          }
        ],
        movingPlatforms: [
          {
            id: "l4-lift-mid",
            stageId: "l4-west-conduit",
            label: "DEPTHS LIFT",
            axis: "y",
            x: 450,
            y: 522,
            w: 74,
            h: 16,
            startX: 450,
            startY: 522,
            endX: 450,
            endY: 286,
            speed: 1.12
          },
          {
            id: "l4-sky-east",
            stageId: "l4-blueprint-apex",
            label: "VITRIC BRIDGE",
            axis: "x",
            x: 752,
            y: 266,
            w: 84,
            h: 18,
            startX: 752,
            startY: 266,
            endX: 856,
            endY: 266,
            speed: 0.98
          }
        ],
        stages: [
          {
            id: "l4-west-conduit",
            title: "I. SHATTERED WEST",
            hint: "Climb west linkage -> [E] Glass Lever W -> Step on Depths Lift Plate.",
            pantographId: "l4-panto-west",
            reqs: { switchId: "l4-switch-west", plateId: "l4-plate-lift" },
            links: [
              ["switch", "l4-switch-west", "pantograph", "l4-panto-west"],
              ["plate", "l4-plate-lift", "moving", "l4-lift-mid"]
            ]
          },
          {
            id: "l4-blueprint-apex",
            title: "II. VITRIC APEX",
            hint: "Trace 5-line Blueprint ([T], [1-6]+[F]) -> Ride Lift -> [E] Depths Node.",
            pantographId: "l4-panto-east",
            reqs: { blueprintComplete: true, nodeId: "l4-node-apex" },
            links: [
              ["slate", "world", "node", "l4-node-apex"],
              ["node", "l4-node-apex", "moving", "l4-sky-east"]
            ]
          },
          {
            id: "l4-east-echo",
            title: "III. ECHO SANCTUM",
            hint: "Cross to fragile Glass E -> [E] Lever E -> Use 3s Shadow on Depths Echo Pad -> Exit.",
            pantographId: "l4-panto-east",
            reqs: { switchId: "l4-switch-east", plateId: "l4-shadow-pad", nodeId: "l4-node-east" },
            links: [
              ["switch", "l4-switch-east", "plate", "l4-shadow-pad"],
              ["plate", "l4-shadow-pad", "node", "l4-node-east"],
              ["node", "l4-node-east", "exit", "exit"]
            ]
          }
        ]
      },
      exitPortal: { id: "exit-portal", platformId: "l4-east-base", x: 966, y: 436, w: 48, h: 64 }
    },

    // =========================================================================
    // LEVEL 5 – THE OBSIDIAN CORE (Hard – Final Chamber -> VICTORY)
    // =========================================================================
    {
      number: 5,
      id: "level-5-core",
      name: "THE OBSIDIAN CORE",
      difficulty: "Hard",
      subtitle: "Master pantograph linkages, 5-line scaling, fragile obsidian, and 3s shadow echoes.",
      theme: {
        lavaGlow: "255, 88, 28",
        lavaMid: "212, 34, 18",
        mistColor: "136, 120, 255"
      },
      spawn: { platformId: "west-shelf", offsetX: 114 },
      platforms: [
        buildPlatformSpec({
          id: "west-shelf",
          fragile: false,
          x: 78,
          y: 500,
          w: 228,
          h: 46,
          underJags: [0.22, 0.52, 0.78]
        }),
        buildPlatformSpec({ id: "west-upper", fragile: true, x: 132, y: 282, w: 146, h: 38 }),
        buildPlatformSpec({ id: "center-low-left", fragile: false, x: 374, y: 554, w: 186, h: 42 }),
        buildPlatformSpec({ id: "center-bridge", fragile: true, x: 526, y: 424, w: 228, h: 40 }),
        buildPlatformSpec({ id: "center-apex", fragile: false, x: 534, y: 204, w: 212, h: 36 }),
        buildPlatformSpec({ id: "center-low-right", fragile: false, x: 720, y: 554, w: 186, h: 42 }),
        buildPlatformSpec({ id: "east-upper", fragile: true, x: 1002, y: 282, w: 146, h: 38 }),
        buildPlatformSpec({
          id: "east-shelf",
          fragile: false,
          x: 974,
          y: 500,
          w: 228,
          h: 46,
          underJags: [0.24, 0.54, 0.8]
        })
      ],
      lavaFissures: [
        { x: 340, topY: 486, bottomY: 676, width: 28, bend: -10, phase: 0.2 },
        { x: 640, topY: 492, bottomY: 678, width: 34, bend: 8, phase: 1.7 },
        { x: 940, topY: 486, bottomY: 676, width: 28, bend: 12, phase: 3.1 }
      ],
      pantographs: [
        {
          id: "west-pantograph",
          anchorA: { x: 266, y: 500 },
          anchorB: { x: 214, y: 500 },
          length1: 124,
          length2: 120,
          bendSign: -1,
          restOffset: { x: 34, y: -158 },
          activeOffset: { x: 46, y: -184 },
          sweepAmp: { x: 12, y: 12 },
          sweepSpeed: 1.15,
          proximityRadius: 210,
          phase: 0.3
        },
        {
          id: "bridge-pantograph",
          anchorA: { x: 766, y: 554 },
          anchorB: { x: 816, y: 554 },
          length1: 108,
          length2: 104,
          bendSign: 1,
          restOffset: { x: -24, y: -112 },
          activeOffset: { x: -34, y: -126 },
          sweepAmp: { x: 11, y: 9 },
          sweepSpeed: 1.32,
          proximityRadius: 190,
          phase: 2.1
        },
        {
          id: "east-pantograph",
          anchorA: { x: 1014, y: 500 },
          anchorB: { x: 1066, y: 500 },
          length1: 124,
          length2: 120,
          bendSign: 1,
          restOffset: { x: -34, y: -158 },
          activeOffset: { x: -46, y: -184 },
          sweepAmp: { x: 12, y: 12 },
          sweepSpeed: 1.15,
          proximityRadius: 210,
          phase: 3.7
        }
      ],
      blueprint: {
        id: "obsidian-core-05",
        title: "MINI BLUEPRINT",
        scaleFactor: 2.5,
        widthUnits: 120,
        heightUnits: 80,
        nodes: [
          { id: "A", nx: 0.16, ny: 0.8, kind: "anchor" },
          { id: "B", nx: 0.84, ny: 0.8, kind: "anchor" },
          { id: "C", nx: 0.28, ny: 0.42, kind: "pivot" },
          { id: "D", nx: 0.72, ny: 0.42, kind: "pivot" },
          { id: "E", nx: 0.5, ny: 0.16, kind: "apex" },
          { id: "O", nx: 0.5, ny: 0.56, kind: "focus" }
        ],
        primarySegments: [
          [0, 2],
          [2, 4],
          [4, 3],
          [3, 1],
          [2, 3]
        ],
        constructionSegments: [[0, 5], [1, 5], [5, 4], [0, 1]]
      },
      worldBlueprintRect: { x: 512, y: 248, w: 256, h: 170 },
      shadowHazards: [
        { id: "west-vent-hazard", label: "WEST FISSURE", x: 316, y: 518, w: 48, h: 142, phase: 0.3 },
        { id: "center-vent-hazard", label: "CENTER FISSURE", x: 614, y: 518, w: 52, h: 142, phase: 1.8 },
        { id: "east-vent-hazard", label: "EAST FISSURE", x: 916, y: 518, w: 48, h: 142, phase: 3.2 }
      ],
      shadowMechanisms: {
        plate: { id: "echo-plate-west", x: 102, y: 486, w: 58, h: 14, holdDuration: 5.5 },
        gate: { id: "vault-gate", x: 742, y: 464, w: 18, h: 90 },
        relay: { id: "echo-relay-vault", x: 850, y: 514, w: 34, h: 40 }
      },
      puzzles: {
        switches: [
          {
            id: "switch-west",
            stageId: "west-conduit",
            ownerType: "player",
            label: "WEST LEVER",
            x: 156,
            y: 248,
            w: 32,
            h: 34,
            platformId: "west-upper",
            pantographId: "west-pantograph"
          },
          {
            id: "switch-east",
            stageId: "east-convergence",
            ownerType: "player",
            label: "EAST LEVER",
            x: 1094,
            y: 248,
            w: 32,
            h: 34,
            platformId: "east-upper",
            pantographId: "east-pantograph"
          }
        ],
        plates: [
          {
            id: "plate-center-left",
            stageId: "west-conduit",
            ownerType: "player",
            label: "LIFT PLATE",
            requiresSwitchId: "switch-west",
            x: 380,
            y: 540,
            w: 50,
            h: 14,
            holdDuration: 0
          },
          {
            id: "shadow-plate-east",
            stageId: "east-convergence",
            ownerType: "shadow",
            label: "SHADOW CONDUIT PAD",
            requiresSwitchId: "switch-east",
            x: 1126,
            y: 486,
            w: 58,
            h: 14,
            holdDuration: 4.5
          }
        ],
        nodes: [
          {
            id: "node-apex",
            stageId: "blueprint-apex",
            ownerType: "player",
            label: "APEX NODE",
            requiresBlueprint: true,
            x: 576,
            y: 158,
            w: 36,
            h: 46,
            pantographId: "bridge-pantograph"
          },
          {
            id: "node-east",
            stageId: "east-convergence",
            ownerType: "shadow",
            label: "EAST CONDUIT NODE",
            requiresPlateId: "shadow-plate-east",
            x: 1084,
            y: 454,
            w: 30,
            h: 46,
            pantographId: "east-pantograph"
          }
        ],
        movingPlatforms: [
          {
            id: "move-lift-west",
            stageId: "west-conduit",
            label: "WEST QUARRY LIFT",
            axis: "y",
            x: 440,
            y: 534,
            w: 74,
            h: 16,
            startX: 440,
            startY: 534,
            endX: 440,
            endY: 286,
            speed: 1.05
          },
          {
            id: "move-sky-east",
            stageId: "blueprint-apex",
            label: "APEX SKY BRIDGE",
            axis: "x",
            x: 774,
            y: 268,
            w: 84,
            h: 18,
            startX: 774,
            startY: 268,
            endX: 862,
            endY: 268,
            speed: 0.92
          }
        ],
        stages: [
          {
            id: "west-conduit",
            title: "I. WEST CONDUIT",
            hint: "Climb west linkage -> [E] West Lever -> Step on Lift Plate.",
            pantographId: "west-pantograph",
            reqs: { switchId: "switch-west", plateId: "plate-center-left" },
            links: [
              ["switch", "switch-west", "pantograph", "west-pantograph"],
              ["plate", "plate-center-left", "moving", "move-lift-west"]
            ]
          },
          {
            id: "blueprint-apex",
            title: "II. APEX RESONANCE",
            hint: "Trace 5-line Blueprint ([T], [1-6]+[F]) -> Ride Lift -> [E] Apex Node.",
            pantographId: "bridge-pantograph",
            reqs: { blueprintComplete: true, nodeId: "node-apex" },
            links: [
              ["slate", "world", "node", "node-apex"],
              ["node", "node-apex", "moving", "move-sky-east"]
            ]
          },
          {
            id: "east-convergence",
            title: "III. EAST SHADOW ECHO",
            hint: "[E] East Lever -> Shadow on East Pad -> Ascend back to Apex Exit!",
            pantographId: "east-pantograph",
            reqs: { switchId: "switch-east", plateId: "shadow-plate-east", nodeId: "node-east" },
            links: [
              ["switch", "switch-east", "pantograph", "east-pantograph"],
              ["plate", "shadow-plate-east", "node", "node-east"],
              ["node", "node-east", "exit", "exit"]
            ]
          }
        ]
      },
      exitPortal: { id: "exit-portal", platformId: "center-apex", x: 676, y: 140, w: 48, h: 64 }
    }
  ]);

  // Helper getters referencing the active chamber configuration cleanly.
  function getLevelByNumber(num) {
    const idx = Math.max(0, Math.min(LEVELS.length - 1, (Number(num) || 1) - 1));
    return LEVELS[idx];
  }

  function getCurrentLevel() {
    return getLevelByNumber(engine.currentLevelNumber);
  }

  // Legacy default views bound to Level 5 (the full quarry layout) / active level.
  const QUARRY_PLATFORMS = LEVELS[4].platforms;
  const LAVA_FISSURES = LEVELS[4].lavaFissures;
  const CLIFF_VEINS = Object.freeze([
    { points: [[190, 320], [176, 396], [192, 466], [182, 540], [196, 648]], phase: 0.4 },
    { points: [[462, 260], [450, 336], [468, 412], [454, 510]], phase: 1.9 },
    { points: [[818, 250], [834, 344], [814, 428], [826, 514]], phase: 2.8 },
    { points: [[1094, 320], [1110, 404], [1092, 476], [1106, 558], [1090, 648]], phase: 4.1 }
  ]);
  const PANTOGRAPH_SPECS = LEVELS[4].pantographs;
  const BLUEPRINT_SCHEMATIC = LEVELS[4].blueprint;
  const SHADOW_HAZARD_ZONES = LEVELS[4].shadowHazards;
  const SHADOW_MECHANISM_SPECS = LEVELS[4].shadowMechanisms;
  const ENVIRONMENTAL_PUZZLE_SPECS = Object.freeze({
    INTERACT_RADIUS: 56,
    switches: LEVELS[4].puzzles.switches,
    plates: LEVELS[4].puzzles.plates,
    nodes: LEVELS[4].puzzles.nodes,
    movingPlatforms: LEVELS[4].puzzles.movingPlatforms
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
    sparks: [],
    ashMotes: [],
    glints: [],
    platforms: [],
    glassFragments: [],
    glassSparks: [],
    pantographs: [],
    blueprint: null,
    player: null,
    shadow: null,
    shadowWorld: null,
    puzzles: null,
    exitPortal: null,
    hud: null,
    vfx: null,
    vfxQuality: VFX_QUALITY.HIGH,
    renderCache: null,
    initialized: false,
    audioCtx: null,
    audio: {
      ctx: null,
      unlocked: false,
      masterGain: null,
      musicGain: null,
      sfxGain: null,
      noiseBuffer: null,
      settings: {
        masterVolume: 0.75,
        musicVolume: 0.55,
        sfxVolume: 0.85,
        muted: false
      },
      returnState: GAME_STATES.MENU,
      currentTrack: "silent",
      stepIndex: 0,
      nextNoteTime: 0,
      voiceEndTimes: [],
      cooldowns: {},
      ambientTimer: 1.6,
      footstepTimer: 0,
      missingFiles: {}
    },
    ui: null,
    listenersRegistered: false,
    menuSubscreen: "main",
    levelSelectReturnState: GAME_STATES.MENU,
    currentLevelNumber: 1,
    progress: {
      unlockedLevel: 1,
      completedLevels: []
    },
    runElapsed: 0,
    outcome: {
      type: null,
      reason: "",
      elapsedSeconds: 0
    },
    input: {
      left: false,
      right: false,
      up: false,
      down: false,
      jump: false,
      jumpBuffered: false,
      interactBuffered: false,
      projectBlueprintBuffered: false,
      cycleNodeStep: 0,
      directNodeIndex: -1,
      traceSelectBuffered: false,
      traceResetBuffered: false
    },
    state: {
      current: GAME_STATES.BOOT,
      previous: null,
      elapsed: 0
    }
  };

  /**
   * Transitions the game to a valid target state and syncs overlay screens and inputs cleanly.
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

    if (nextState !== GAME_STATES.PLAYING) {
      resetInputState();
    } else if (engine.state.previous !== GAME_STATES.PAUSED) {
      resetInputState();
    }

    if (nextState === GAME_STATES.MENU) {
      engine.menuSubscreen = "main";
    }

    syncMusicTrackToState();
    if (nextState === GAME_STATES.PAUSED && engine.state.previous === GAME_STATES.PLAYING) {
      playSfx("ui_pause");
    } else if (nextState === GAME_STATES.PLAYING && engine.state.previous === GAME_STATES.PAUSED) {
      playSfx("ui_resume");
    } else if (nextState === GAME_STATES.LEVEL_COMPLETE) {
      playSfx("level_complete");
    } else if (nextState === GAME_STATES.VICTORY) {
      playSfx("victory_fanfare");
    } else if (nextState === GAME_STATES.GAME_OVER) {
      playSfx("gameover");
    }

    syncOverlayScreens();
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
   * Computes uniform scale and centering offset to map 1280x720 world coordinates
   * onto the current responsive canvas while preserving single-screen framing.
   * @param {number} width
   * @param {number} height
   * @returns {{scale: number, offsetX: number, offsetY: number}}
   */
  function getWorldTransform(width, height) {
    const scale = Math.min(width / CONFIG.WORLD_WIDTH, height / CONFIG.WORLD_HEIGHT);
    const offsetX = (width - CONFIG.WORLD_WIDTH * scale) * 0.5;
    const offsetY = (height - CONFIG.WORLD_HEIGHT * scale) * 0.5;
    return { scale, offsetX, offsetY };
  }

  /**
   * Resets a rising lava fissure spark at one of the quarry fissures or lava basin.
   * @param {object} spark
   * @param {boolean} randomizeProgress
   */
  function resetSpark(spark, randomizeProgress) {
    const levelFissures = getCurrentLevel().lavaFissures || LAVA_FISSURES;
    const fromFissure = Math.random() < 0.72 && levelFissures.length > 0;
    if (fromFissure) {
      const fissure = levelFissures[Math.floor(Math.random() * levelFissures.length)];
      spark.x = fissure.x + (Math.random() - 0.5) * fissure.width * 0.75;
      spark.y = fissure.topY + Math.random() * (fissure.bottomY - fissure.topY) * 0.55;
    } else {
      spark.x = 60 + Math.random() * (CONFIG.WORLD_WIDTH - 120);
      spark.y = 656 + Math.random() * 14;
    }

    spark.vx = (Math.random() - 0.5) * 34;
    spark.vy = -(55 + Math.random() * 95);
    spark.life = randomizeProgress ? Math.random() * 1.4 : 0;
    spark.maxLife = 1.1 + Math.random() * 1.3;
    spark.size = 1.2 + Math.random() * 2.1;
    spark.hueShift = Math.random();
  }

  /**
   * Creates atmospheric embers, fissure sparks, cavern ash motes, and edge glints.
   */
  function createAtmosphericParticles() {
    engine.embers = [];
    for (let i = 0; i < CONFIG.EMBER_COUNT; i++) {
      engine.embers.push({
        xRatio: Math.random(),
        yRatio: Math.random(),
        radius: 0.9 + Math.random() * 2.1,
        speedY: 0.016 + Math.random() * 0.036,
        driftPhase: Math.random() * Math.PI * 2,
        driftSpeed: 0.7 + Math.random() * 1.2,
        alpha: 0.22 + Math.random() * 0.48
      });
    }

    engine.sparks = [];
    for (let i = 0; i < CONFIG.SPARK_COUNT; i++) {
      const spark = {};
      resetSpark(spark, true);
      engine.sparks.push(spark);
    }

    engine.ashMotes = [];
    for (let i = 0; i < CONFIG.ASH_MOTE_COUNT; i++) {
      engine.ashMotes.push({
        x: Math.random() * CONFIG.WORLD_WIDTH,
        y: Math.random() * (CONFIG.WORLD_HEIGHT * 0.85),
        vx: 6 + Math.random() * 12,
        vy: -3 + Math.random() * 6,
        radius: 1 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        isCyan: Math.random() < 0.35
      });
    }

    const levelPlatforms = getCurrentLevel().platforms || QUARRY_PLATFORMS;
    engine.glints = [];
    for (let i = 0; i < CONFIG.GLINT_COUNT; i++) {
      const platform = levelPlatforms[i % levelPlatforms.length];
      engine.glints.push({
        platformId: platform.id,
        x: platform.x + 14 + Math.random() * Math.max(10, platform.w - 28),
        y: platform.y + 1,
        phase: Math.random() * Math.PI * 2,
        speed: 1.2 + Math.random() * 1.8,
        size: 4 + Math.random() * 5
      });
    }
  }

  /**
   * Resets all directional and jump input flags (used on window blur or state pause).
   */
  function resetInputState() {
    engine.input.left = false;
    engine.input.right = false;
    engine.input.up = false;
    engine.input.down = false;
    engine.input.jump = false;
    engine.input.jumpBuffered = false;
    engine.input.interactBuffered = false;
    engine.input.projectBlueprintBuffered = false;
    engine.input.cycleNodeStep = 0;
    engine.input.directNodeIndex = -1;
    engine.input.traceSelectBuffered = false;
    engine.input.traceResetBuffered = false;
  }

  /**
   * Maps keyboard events to movement and blueprint tracing flags without interfering
   * with browser/system shortcuts.
   * @param {KeyboardEvent} event
   * @param {boolean} isDown
   */
  function handleKeyEvent(event, isDown) {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    const activeTag = document.activeElement && document.activeElement.tagName;
    const activeType = document.activeElement && document.activeElement.type;
    const code = event.code;
    const key = event.key ? event.key.toLowerCase() : "";

    if (activeTag === "TEXTAREA" || activeTag === "SELECT") {
      return;
    }
    if (activeTag === "INPUT" && activeType !== "range" && code !== "Escape") {
      return;
    }

    if (isDown) {
      unlockAudio();
    }

    // Global Mute/Unmute toggle [M].
    if (isDown && !event.repeat && (code === "KeyM" || key === "m")) {
      toggleMute();
      event.preventDefault();
      return;
    }

    // State transition shortcuts (Pause/Resume & Overlay confirm/back).
    if (isDown && !event.repeat && (code === "Escape" || code === "KeyP" || key === "escape" || key === "p")) {
      if (engine.state.current === GAME_STATES.PLAYING) {
        pauseGame();
        event.preventDefault();
        return;
      }
      if (engine.state.current === GAME_STATES.PAUSED) {
        resumeGame();
        event.preventDefault();
        return;
      }
      if (engine.state.current === GAME_STATES.AUDIO_SETTINGS) {
        playSfx("ui_click");
        setState(engine.audio.returnState || GAME_STATES.MENU);
        event.preventDefault();
        return;
      }
      if (engine.state.current === GAME_STATES.LEVEL_SELECT && (code === "Escape" || key === "escape")) {
        playSfx("ui_click");
        setState(engine.levelSelectReturnState || GAME_STATES.MENU);
        event.preventDefault();
        return;
      }
      if (
        engine.state.current === GAME_STATES.MENU &&
        (code === "Escape" || key === "escape") &&
        engine.menuSubscreen !== "main"
      ) {
        setMenuSubscreen("main");
        event.preventDefault();
        return;
      }
    }

    if (isDown && !event.repeat && (code === "Enter" || key === "enter")) {
      if (engine.state.current === GAME_STATES.MENU && engine.menuSubscreen === "main") {
        startNewGame();
        event.preventDefault();
        return;
      }
      if (engine.state.current === GAME_STATES.LEVEL_COMPLETE) {
        continueToNextLevel();
        event.preventDefault();
        return;
      }
      if (engine.state.current === GAME_STATES.GAME_OVER) {
        retryGame();
        event.preventDefault();
        return;
      }
      if (engine.state.current === GAME_STATES.VICTORY) {
        restartGame();
        event.preventDefault();
        return;
      }
    }

    // Prevent gameplay inputs from buffering behind menu, pause, game-over, or victory overlays.
    if (engine.state.current !== GAME_STATES.PLAYING) {
      return;
    }

    if (code === "KeyA" || code === "ArrowLeft" || key === "a" || key === "arrowleft") {
      engine.input.left = isDown;
      if (code === "ArrowLeft" || key === "arrowleft") {
        event.preventDefault();
      }
      return;
    }

    if (code === "KeyD" || code === "ArrowRight" || key === "d" || key === "arrowright") {
      engine.input.right = isDown;
      if (code === "ArrowRight" || key === "arrowright") {
        event.preventDefault();
      }
      return;
    }

    if (code === "KeyW" || code === "ArrowUp" || key === "w" || key === "arrowup") {
      engine.input.up = isDown;
      if (code === "ArrowUp" || key === "arrowup") {
        event.preventDefault();
      }
      return;
    }

    if (code === "KeyS" || code === "ArrowDown" || key === "s" || key === "arrowdown") {
      engine.input.down = isDown;
      if (code === "ArrowDown" || key === "arrowdown") {
        event.preventDefault();
      }
      return;
    }

    if (code === "KeyE" || key === "e") {
      if (isDown && !event.repeat) {
        engine.input.interactBuffered = true;
      }
      return;
    }

    if (code === "KeyT" || key === "t") {
      if (isDown && !event.repeat) {
        engine.input.projectBlueprintBuffered = true;
      }
      return;
    }

    if (code === "KeyQ" || key === "q") {
      if (isDown && !event.repeat) {
        engine.input.cycleNodeStep += event.shiftKey ? -1 : 1;
      }
      return;
    }

    if (code === "KeyF" || key === "f") {
      if (isDown && !event.repeat) {
        engine.input.traceSelectBuffered = true;
      }
      return;
    }

    if (code === "KeyR" || key === "r") {
      if (isDown && !event.repeat) {
        engine.input.traceResetBuffered = true;
      }
      return;
    }

    if (code === "KeyV" || key === "v") {
      if (isDown && !event.repeat) {
        toggleVfxQuality();
      }
      return;
    }

    if (isDown && !event.repeat && key >= "1" && key <= "6") {
      engine.input.directNodeIndex = Number(key) - 1;
      return;
    }

    if (code === "Space" || key === " ") {
      if (isDown && !event.repeat && !engine.input.jump) {
        engine.input.jumpBuffered = true;
      }
      engine.input.jump = isDown;
      event.preventDefault();
      return;
    }
  }

  /**
   * Registers keyboard and focus-loss listeners once cleanly.
   */
  function setupInputListeners() {
    if (engine.listenersRegistered) {
      return;
    }
    engine.listenersRegistered = true;
    window.addEventListener("keydown", (event) => handleKeyEvent(event, true));
    window.addEventListener("keyup", (event) => handleKeyEvent(event, false));
    window.addEventListener("pointerdown", unlockAudio);
    window.addEventListener("blur", resetInputState);
    window.addEventListener("resize", resizeCanvas);
    setupOverlayListeners();
  }

  /**
   * Creates the custom explorer character anchored on the starting quarry platform.
   */
  function createPlayer() {
    const level = getCurrentLevel();
    const levelPlatforms = level.platforms || QUARRY_PLATFORMS;
    const spawn = level.spawn || PLAYER_SPAWN;
    const platform =
      levelPlatforms.find((p) => p.id === spawn.platformId) || levelPlatforms[0];
    const startX = platform.x + spawn.offsetX;
    const startY = platform.y;

    engine.player = {
      x: startX,
      y: startY,
      prevX: startX,
      prevY: startY,
      vx: 0,
      vy: 0,
      width: PLAYER_SPAWN.width,
      height: PLAYER_SPAWN.height,
      colliderWidth: PLAYER_SPAWN.colliderWidth,
      colliderHeight: PLAYER_SPAWN.colliderHeight,
      facing: 1,
      onGround: true,
      standingPlatformId: platform.id,
      shadowY: startY,
      climb: null,
      nearbyClimbTarget: null,
      anim: {
        state: "idle",
        timer: 0,
        breathPhase: 0,
        walkPhase: 0,
        climbPhase: 0,
        climbTilt: 0,
        stride: 0,
        glowPulse: 1,
        blinkCooldown: 3.4,
        blinkProgress: 0
      }
    };
  }

  /**
   * Returns the player's axis-aligned collision box in world coordinates.
   * @param {object} player
   * @returns {{x: number, y: number, w: number, h: number, halfW: number}}
   */
  function getPlayerCollider(player) {
    const halfW = player.colliderWidth * 0.5;
    return {
      x: player.x - halfW,
      y: player.y - player.colliderHeight,
      w: player.colliderWidth,
      h: player.colliderHeight,
      halfW
    };
  }

  /**
   * Returns solid environment colliders for player physics resolution.
   * Excludes shattered fragile platforms and includes locked Phase 11 gate.
   * @returns {Array<{id: string, x: number, y: number, w: number, h: number, type: string}>}
   */
  function getEnvironmentColliders() {
    const colliders = [];
    const sourcePlatforms =
      engine.platforms.length > 0 ? engine.platforms : getCurrentLevel().platforms || QUARRY_PLATFORMS;
    for (let i = 0; i < sourcePlatforms.length; i++) {
      const p = sourcePlatforms[i];
      if (p.state === "shattered") {
        continue;
      }
      colliders.push({
        id: p.id,
        x: p.x,
        y: p.y,
        w: p.w,
        h: p.h,
        type: p.fragile ? "fragile-platform" : "platform"
      });
    }

    const gate = engine.shadowWorld && engine.shadowWorld.gate;
    if (gate && !gate.isOpen) {
      const player = engine.player;
      const blockedByPlayer = player && rectsOverlap(getPlayerCollider(player), gate);
      if (!blockedByPlayer) {
        colliders.push({
          id: gate.id,
          x: gate.x,
          y: gate.y,
          w: gate.w,
          h: gate.h,
          type: "gate"
        });
      }
    }

    const moving = engine.puzzles && engine.puzzles.movingPlatforms;
    if (moving) {
      for (let i = 0; i < moving.length; i++) {
        const mp = moving[i];
        colliders.push({
          id: mp.id,
          x: mp.x,
          y: mp.y,
          w: mp.w,
          h: mp.h,
          type: "moving-platform"
        });
      }
    }

    return colliders;
  }

  /**
   * Strict AABB overlap check between two rectangles.
   * @param {{x: number, y: number, w: number, h: number}} a
   * @param {{x: number, y: number, w: number, h: number}} b
   * @returns {boolean}
   */
  function rectsOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  /**
   * Moves a scalar value toward a target by at most maxDelta.
   * @param {number} current
   * @param {number} target
   * @param {number} maxDelta
   * @returns {number}
   */
  function moveToward(current, target, maxDelta) {
    if (Math.abs(target - current) <= maxDelta) {
      return target;
    }
    return current + Math.sign(target - current) * maxDelta;
  }

  /**
   * Applies horizontal acceleration/deceleration and updates character facing direction.
   * @param {object} player
   * @param {number} moveDir
   * @param {number} dt
   */
  function applyHorizontalMovement(player, moveDir, dt) {
    if (moveDir !== 0) {
      player.facing = moveDir;
    }

    const targetVx = moveDir * PLAYER_PHYSICS.MAX_SPEED;
    const accel = player.onGround
      ? (moveDir !== 0 ? PLAYER_PHYSICS.GROUND_ACCEL : PLAYER_PHYSICS.GROUND_DECEL)
      : (moveDir !== 0 ? PLAYER_PHYSICS.AIR_ACCEL : PLAYER_PHYSICS.AIR_DECEL);

    player.vx = moveToward(player.vx, targetVx, accel * dt);
    player.x += player.vx * dt;
  }

  /**
   * Resolves horizontal world boundaries and solid platform side collisions.
   * @param {object} player
   * @param {number} prevX
   * @param {Array} colliders
   */
  function resolveHorizontalCollisions(player, prevX, colliders) {
    const halfW = player.colliderWidth * 0.5;
    const minX = PLAYER_PHYSICS.BOUND_LEFT + halfW;
    const maxX = PLAYER_PHYSICS.BOUND_RIGHT - halfW;

    if (player.x < minX) {
      player.x = minX;
      if (player.vx < 0) {
        player.vx = 0;
      }
    } else if (player.x > maxX) {
      player.x = maxX;
      if (player.vx > 0) {
        player.vx = 0;
      }
    }

    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      const box = getPlayerCollider(player);
      const verticalOverlap = Math.min(box.y + box.h, c.y + c.h) - Math.max(box.y, c.y);

      if (verticalOverlap <= 0.5 || !rectsOverlap(box, c)) {
        continue;
      }

      if (prevX + halfW <= c.x + 0.5 || (player.vx > 0 && prevX < c.x + c.w * 0.5)) {
        player.x = c.x - halfW;
        if (player.vx > 0) {
          player.vx = 0;
        }
      } else if (prevX - halfW >= c.x + c.w - 0.5 || (player.vx < 0 && prevX > c.x + c.w * 0.5)) {
        player.x = c.x + c.w + halfW;
        if (player.vx < 0) {
          player.vx = 0;
        }
      } else {
        const pushLeft = (box.x + box.w) - c.x;
        const pushRight = (c.x + c.w) - box.x;
        if (pushLeft <= pushRight) {
          player.x = c.x - halfW;
        } else {
          player.x = c.x + c.w + halfW;
        }
        player.vx = 0;
      }
    }
  }

  /**
   * Applies jump impulse (only when grounded) and gravity integration.
   * Vertical climbing via W / Up Arrow is reserved for pantograph structures in later phases.
   * @param {object} player
   * @param {number} dt
   */
  function applyVerticalMovement(player, dt) {
    if (engine.input.jumpBuffered && player.onGround) {
      player.vy = PLAYER_PHYSICS.JUMP_VELOCITY;
      player.onGround = false;
      player.standingPlatformId = null;
      playSfx("jump");
      spawnVfxBurst(player.x, player.y - 2, 5, {
        kind: "dust",
        color: "dust",
        speedMin: 26,
        speedMax: 78,
        gravity: 120,
        sizeMin: 2.2,
        sizeMax: 4.2,
        lifeMin: 0.28,
        lifeMax: 0.45,
        upwardBias: 24
      });
    }
    engine.input.jumpBuffered = false;

    // W / Up Arrow is tracked cleanly in engine.input.up; upward climb awaits climbable linkages.
    player.vy = Math.min(player.vy + PLAYER_PHYSICS.GRAVITY * dt, PLAYER_PHYSICS.MAX_FALL_SPEED);
    player.y += player.vy * dt;
  }

  /**
   * Resolves vertical platform top/bottom collisions, top ceiling bound, and world ground floor.
   * @param {object} player
   * @param {number} prevY
   * @param {Array} colliders
   */
  function resolveVerticalCollisions(player, prevY, colliders) {
    player.onGround = false;
    player.standingPlatformId = null;

    const minY = PLAYER_PHYSICS.BOUND_TOP + player.colliderHeight;
    if (player.y < minY) {
      player.y = minY;
      if (player.vy < 0) {
        player.vy = 0;
      }
    }

    const prevTop = prevY - player.colliderHeight;

    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      const box = getPlayerCollider(player);
      const horizontalOverlap = Math.min(box.x + box.w, c.x + c.w) - Math.max(box.x, c.x);

      if (horizontalOverlap <= 0.5 || !rectsOverlap(box, c)) {
        continue;
      }

      if (player.vy >= 0 && prevY <= c.y + 1) {
        player.y = c.y;
        player.vy = 0;
        player.onGround = true;
        player.standingPlatformId = c.id;
      } else if (player.vy < 0 && prevTop >= c.y + c.h - 1) {
        player.y = c.y + c.h + player.colliderHeight;
        player.vy = 0;
      } else {
        const overlapTop = (box.y + box.h) - c.y;
        const overlapBottom = (c.y + c.h) - box.y;
        if (overlapTop <= overlapBottom) {
          player.y = c.y;
          player.vy = Math.min(0, player.vy);
          player.onGround = true;
          player.standingPlatformId = c.id;
        } else {
          player.y = c.y + c.h + player.colliderHeight;
          player.vy = Math.max(0, player.vy);
        }
      }
    }

    if (player.y >= PLAYER_PHYSICS.WORLD_GROUND_Y) {
      player.y = PLAYER_PHYSICS.WORLD_GROUND_Y;
      player.vy = 0;
      player.onGround = true;
      player.standingPlatformId = "quarry-ground";
    }
  }

  /**
   * Finds the highest solid surface Y at or below the player for ground shadow projection.
   * @param {object} player
   * @param {Array} colliders
   * @returns {number}
   */
  function findGroundSurfaceBelow(player, colliders) {
    let surfaceY = PLAYER_PHYSICS.WORLD_GROUND_Y;
    const halfW = player.colliderWidth * 0.5;
    const left = player.x - halfW;
    const right = player.x + halfW;

    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (right > c.x && left < c.x + c.w && c.y >= player.y - 0.5) {
        surfaceY = Math.min(surfaceY, c.y);
      }
    }
    return surfaceY;
  }

  /**
   * Computes closest point, normalized parameter t in [0, 1], and distance from (px, py) to segment ab.
   * @param {number} px
   * @param {number} py
   * @param {{x: number, y: number}} a
   * @param {{x: number, y: number}} b
   * @returns {{x: number, y: number, t: number, dist: number}}
   */
  function closestPointOnSegment(px, py, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const lenSq = dx * dx + dy * dy;
    const rawT = lenSq > 0 ? ((px - a.x) * dx + (py - a.y) * dy) / lenSq : 0;
    const t = Math.max(0, Math.min(1, rawT));
    const x = a.x + dx * t;
    const y = a.y + dy * t;
    return {
      x,
      y,
      t,
      dist: Math.hypot(px - x, py - y)
    };
  }

  /**
   * Finds the nearest climbable pantograph rod point within grab range of the player.
   * @param {object} player
   * @returns {object|null}
   */
  function findNearestClimbTarget(player) {
    const grabX = player.x;
    const grabY = player.y - player.colliderHeight * 0.52;
    let best = null;

    for (let i = 0; i < engine.pantographs.length; i++) {
      const p = engine.pantographs[i];
      for (let s = 0; s < p.climbSegments.length; s++) {
        const seg = p.climbSegments[s];
        const hit = closestPointOnSegment(grabX, grabY, seg.a, seg.b);
        if (hit.dist <= PLAYER_PHYSICS.CLIMB_GRAB_RADIUS && (!best || hit.dist < best.dist)) {
          best = {
            pantographId: p.id,
            segmentIndex: s,
            t: hit.t,
            point: { x: hit.x, y: hit.y },
            dist: hit.dist
          };
        }
      }
    }

    return best;
  }

  /**
   * Computes an upright-oriented lean angle (radians) matching the slope of segment ab.
   * @param {{x: number, y: number}} a
   * @param {{x: number, y: number}} b
   * @returns {number}
   */
  function getSegmentTilt(a, b) {
    let dx = b.x - a.x;
    let dy = b.y - a.y;
    if (dy > 0) {
      dx = -dx;
      dy = -dy;
    }
    const angle = Math.atan2(dx, -dy);
    return Math.max(-0.55, Math.min(0.55, angle));
  }

  /**
   * Syncs player position onto the currently gripped pantograph segment and parameter t.
   * @param {object} player
   * @param {object} pantograph
   */
  function syncPlayerToClimbArm(player, pantograph) {
    const seg = pantograph.climbSegments[player.climb.segmentIndex];
    const cx = seg.a.x + (seg.b.x - seg.a.x) * player.climb.t;
    const cy = seg.a.y + (seg.b.y - seg.a.y) * player.climb.t;
    const halfW = player.colliderWidth * 0.5;

    player.x = Math.max(
      PLAYER_PHYSICS.BOUND_LEFT + halfW,
      Math.min(PLAYER_PHYSICS.BOUND_RIGHT - halfW, cx)
    );
    player.y = Math.max(
      PLAYER_PHYSICS.BOUND_TOP + player.colliderHeight,
      Math.min(cy + 26, pantograph.anchorA.y)
    );
  }

  /**
   * Attaches the player cleanly to the target pantograph linkage arm.
   * @param {object} player
   * @param {object} target
   */
  function attachToLinkage(player, target) {
    const pantograph = engine.pantographs.find((p) => p.id === target.pantographId);
    if (!pantograph) {
      return;
    }

    player.climb = {
      pantographId: target.pantographId,
      segmentIndex: target.segmentIndex,
      t: target.t,
      speed: 0
    };
    player.nearbyClimbTarget = null;
    player.vx = 0;
    player.vy = 0;
    player.onGround = false;
    player.standingPlatformId = null;

    const seg = pantograph.climbSegments[target.segmentIndex];
    player.anim.climbTilt = getSegmentTilt(seg.a, seg.b);
    syncPlayerToClimbArm(player, pantograph);
    playSfx("pantograph_grab");
    spawnVfxBurst(target.point.x, target.point.y, 7, {
      kind: "spark",
      color: "cyan",
      speedMin: 40,
      speedMax: 115,
      gravity: 160,
      sizeMin: 1.5,
      sizeMax: 2.8,
      lifeMin: 0.22,
      lifeMax: 0.4
    });
  }

  /**
   * Safely detaches the player from a linkage arm back into normal movement and collisions.
   * @param {object} player
   * @param {boolean} shouldJump
   * @param {Array} colliders
   */
  function detachFromLinkage(player, shouldJump, colliders) {
    player.climb = null;
    player.anim.climbTilt = 0;

    // If releasing right beside a supporting platform top, step safely onto its surface.
    const box = getPlayerCollider(player);
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (box.x + box.w > c.x && box.x < c.x + c.w && rectsOverlap(box, c)) {
        if (player.y - c.y <= 34) {
          player.y = c.y;
          player.vy = 0;
          player.onGround = true;
          player.standingPlatformId = c.id;
          break;
        }
      }
    }

    if (shouldJump) {
      const moveDir = (engine.input.right ? 1 : 0) - (engine.input.left ? 1 : 0);
      player.vy = PLAYER_PHYSICS.JUMP_VELOCITY * PLAYER_PHYSICS.CLIMB_DETACH_JUMP_FACTOR;
      player.vx = moveDir * PLAYER_PHYSICS.MAX_SPEED * 0.85;
      player.onGround = false;
      player.standingPlatformId = null;
    } else if (!player.onGround) {
      resolveHorizontalCollisions(player, player.prevX, colliders);
      resolveVerticalCollisions(player, player.prevY, colliders);
    }
  }

  /**
   * Updates directional climbing movement along and across connected linkage segments.
   * @param {object} player
   * @param {number} dt
   * @param {Array} colliders
   */
  function updatePlayerClimbing(player, dt, colliders) {
    const climb = player.climb;
    const pantograph = engine.pantographs.find((p) => p.id === climb.pantographId);
    if (!pantograph) {
      detachFromLinkage(player, false, colliders);
      return;
    }

    if (engine.input.interactBuffered) {
      engine.input.interactBuffered = false;
      detachFromLinkage(player, false, colliders);
      return;
    }

    if (engine.input.jumpBuffered) {
      engine.input.jumpBuffered = false;
      detachFromLinkage(player, true, colliders);
      return;
    }

    const inX = (engine.input.right ? 1 : 0) - (engine.input.left ? 1 : 0);
    const inY = (engine.input.down ? 1 : 0) - (engine.input.up ? 1 : 0);
    if (inX !== 0) {
      player.facing = inX;
    }

    const seg = pantograph.climbSegments[climb.segmentIndex];
    const dx = seg.b.x - seg.a.x;
    const dy = seg.b.y - seg.a.y;
    const segLen = Math.hypot(dx, dy) || 1;
    const tx = dx / segLen;
    const ty = dy / segLen;

    climb.speed = 0;

    if (inX !== 0 || inY !== 0) {
      const inLen = Math.hypot(inX, inY);
      const ux = inX / inLen;
      const uy = inY / inLen;
      const proj = ux * tx + uy * ty;

      if (Math.abs(proj) > 0.14) {
        const deltaT = (proj * PLAYER_PHYSICS.CLIMB_SPEED * dt) / segLen;
        climb.t += deltaT;
        climb.speed = proj * PLAYER_PHYSICS.CLIMB_SPEED;

        if (climb.t > 1) {
          if (climb.segmentIndex === 0 && pantograph.climbSegments.length > 1) {
            const nextSeg = pantograph.climbSegments[1];
            const ndx = nextSeg.b.x - nextSeg.a.x;
            const ndy = nextSeg.b.y - nextSeg.a.y;
            const nLen = Math.hypot(ndx, ndy) || 1;
            const nextProj = ux * (ndx / nLen) + uy * (ndy / nLen);

            if (nextProj > 0.08 || (inY !== 0 && nextProj >= -0.05)) {
              const overflow = (climb.t - 1) * segLen;
              climb.segmentIndex = 1;
              climb.t = Math.min(1, overflow / nLen);
            } else {
              climb.t = 1;
              climb.speed = 0;
            }
          } else {
            climb.t = 1;
            climb.speed = 0;
          }
        } else if (climb.t < 0) {
          if (climb.segmentIndex === 1) {
            const prevSeg = pantograph.climbSegments[0];
            const pdx = prevSeg.b.x - prevSeg.a.x;
            const pdy = prevSeg.b.y - prevSeg.a.y;
            const pLen = Math.hypot(pdx, pdy) || 1;
            const prevProj = ux * (-pdx / pLen) + uy * (-pdy / pLen);

            if (prevProj > 0.08 || (inY !== 0 && prevProj >= -0.05)) {
              const underflow = -climb.t * segLen;
              climb.segmentIndex = 0;
              climb.t = Math.max(0, 1 - underflow / pLen);
            } else {
              climb.t = 0;
              climb.speed = 0;
            }
          } else {
            climb.t = 0;
            climb.speed = 0;
          }
        }
      }
    }

    const activeSeg = pantograph.climbSegments[climb.segmentIndex];
    syncPlayerToClimbArm(player, pantograph);
    player.anim.climbTilt = moveToward(
      player.anim.climbTilt,
      getSegmentTilt(activeSeg.a, activeSeg.b),
      dt * 7
    );
    player.vx = 0;
    player.vy = 0;
    player.onGround = false;
    player.shadowY = findGroundSurfaceBelow(player, colliders);
  }

  /**
   * Updates idle, walking, climbing, and airborne animation timers on the player.
   * @param {object} player
   * @param {number} dt
   */
  function updatePlayerAnimation(player, dt) {
    const anim = player.anim;
    anim.timer += dt;
    anim.breathPhase += dt * 2.3;
    anim.glowPulse = 0.8 + 0.2 * Math.sin(anim.timer * 3.1);

    if (anim.blinkProgress > 0) {
      anim.blinkProgress = Math.max(0, anim.blinkProgress - dt * 6.5);
    } else {
      anim.blinkCooldown -= dt;
      if (anim.blinkCooldown <= 0) {
        anim.blinkProgress = 1;
        anim.blinkCooldown = 3.2 + Math.random() * 2.8;
      }
    }

    if (player.climb) {
      anim.state = "climb";
      if (Math.abs(player.climb.speed) > 8) {
        anim.climbPhase += dt * 9.5;
      }
      anim.stride = moveToward(anim.stride, 0, dt * 10);
      return;
    }

    anim.climbTilt = moveToward(anim.climbTilt, 0, dt * 8);

    const absVx = Math.abs(player.vx);
    if (!player.onGround) {
      anim.state = player.vy < 0 ? "jump" : "fall";
      anim.stride = moveToward(anim.stride, 0.35, dt * 4);
      return;
    }

    if (absVx > 14) {
      anim.state = "walk";
      const speedFactor = absVx / PLAYER_PHYSICS.MAX_SPEED;
      anim.walkPhase += dt * (8.5 + speedFactor * 4.5);
      anim.stride = moveToward(anim.stride, speedFactor, dt * 10);
    } else {
      anim.state = "idle";
      anim.stride = moveToward(anim.stride, 0, dt * 10);
    }
  }

  /**
   * Updates player movement, linkage climbing, gravity, collisions, and animation state.
   * @param {number} dt
   */
  function updatePlayer(dt) {
    const player = engine.player;
    if (!player) {
      return;
    }

    if (engine.state.current === GAME_STATES.BOOT || engine.state.current === GAME_STATES.PAUSED) {
      updatePlayerAnimation(player, dt);
      return;
    }

    player.prevX = player.x;
    player.prevY = player.y;

    const colliders = getEnvironmentColliders();

    if (player.climb) {
      updatePlayerClimbing(player, dt, colliders);
      updatePlayerAnimation(player, dt);
      return;
    }

    player.nearbyClimbTarget = findNearestClimbTarget(player);
    if (engine.input.interactBuffered) {
      engine.input.interactBuffered = false;
      const usedPuzzleObject = tryInteractWithPuzzleObject(player);
      if (!usedPuzzleObject && player.nearbyClimbTarget) {
        attachToLinkage(player, player.nearbyClimbTarget);
        updatePlayerAnimation(player, dt);
        return;
      }
    }

    const moveDir = (engine.input.right ? 1 : 0) - (engine.input.left ? 1 : 0);
    const wasOnGround = player.onGround;
    const preLandVy = player.vy;

    applyHorizontalMovement(player, moveDir, dt);
    resolveHorizontalCollisions(player, player.prevX, colliders);

    applyVerticalMovement(player, dt);
    resolveVerticalCollisions(player, player.prevY, colliders);

    if (!wasOnGround && player.onGround && preLandVy > 95) {
      const impactScale = Math.min(1.5, preLandVy / 480);
      playSfx("land", { intensity: impactScale });
      spawnVfxBurst(player.x, player.y - 2, Math.round(5 + impactScale * 3), {
        kind: "dust",
        color: "dust",
        speedMin: 30 * impactScale,
        speedMax: 95 * impactScale,
        gravity: 90,
        sizeMin: 2.4,
        sizeMax: 4.6,
        lifeMin: 0.28,
        lifeMax: 0.48,
        upwardBias: 18
      });
    }

    if (player.onGround && !player.climb && Math.abs(player.vx) > 70) {
      engine.audio.footstepTimer -= dt;
      if (engine.audio.footstepTimer <= 0) {
        engine.audio.footstepTimer = 0.29;
        playSfx("step");
      }
    } else {
      engine.audio.footstepTimer = 0.08;
    }

    player.nearbyClimbTarget = findNearestClimbTarget(player);
    player.shadowY = findGroundSurfaceBelow(player, colliders);
    updatePlayerAnimation(player, dt);
  }

  /**
   * Solves exact 2-link planar inverse kinematics between origin and target.
   * @param {{x: number, y: number}} origin
   * @param {{x: number, y: number}} target
   * @param {number} len1
   * @param {number} len2
   * @param {number} bendSign - +1 or -1 for elbow bend orientation.
   * @returns {{elbow: {x: number, y: number}, head: {x: number, y: number}}}
   */
  function solveTwoLinkIK(origin, target, len1, len2, bendSign) {
    const dx = target.x - origin.x;
    const dy = target.y - origin.y;
    const rawDist = Math.hypot(dx, dy) || 1;
    const minReach = Math.abs(len1 - len2) + 6;
    const maxReach = len1 + len2 - 6;
    const dist = Math.min(Math.max(rawDist, minReach), maxReach);

    const ux = dx / rawDist;
    const uy = dy / rawDist;
    const head = {
      x: origin.x + ux * dist,
      y: origin.y + uy * dist
    };

    const a = (len1 * len1 - len2 * len2 + dist * dist) / (2 * dist);
    const h = Math.sqrt(Math.max(0, len1 * len1 - a * a));
    const midX = origin.x + ux * a;
    const midY = origin.y + uy * a;

    return {
      elbow: {
        x: midX - uy * bendSign * h,
        y: midY + ux * bendSign * h
      },
      head
    };
  }

  /**
   * Recomputes all connected rods, parallelogram joints, and climbable segments
   * for a single pantograph assembly.
   * @param {object} p
   */
  function updatePantographKinematics(p) {
    const sweep = p.pulsePhase;
    const oscX = Math.sin(sweep * p.sweepSpeed + p.phase) * p.sweepAmp.x;
    const oscY = Math.cos(sweep * p.sweepSpeed * 0.85 + p.phase) * p.sweepAmp.y;

    const blend = p.proximity;
    const targetX =
      p.anchorA.x +
      p.restOffset.x * (1 - blend) +
      p.activeOffset.x * blend +
      oscX * (1 + blend * 0.25);
    const targetY =
      p.anchorA.y +
      p.restOffset.y * (1 - blend) +
      p.activeOffset.y * blend +
      oscY * (1 + blend * 0.25);

    const solved = solveTwoLinkIK(
      p.anchorA,
      { x: targetX, y: targetY },
      p.length1,
      p.length2,
      p.bendSign
    );

    p.elbow = solved.elbow;
    p.head = solved.head;

    p.midA = {
      x: p.anchorA.x + (p.elbow.x - p.anchorA.x) * 0.52,
      y: p.anchorA.y + (p.elbow.y - p.anchorA.y) * 0.52
    };
    p.midB = {
      x: p.elbow.x + (p.head.x - p.elbow.x) * 0.48,
      y: p.elbow.y + (p.head.y - p.elbow.y) * 0.48
    };
    p.paraJoint = {
      x: p.midA.x + (p.midB.x - p.elbow.x),
      y: p.midA.y + (p.midB.y - p.elbow.y)
    };

    const tipDx = p.head.x - p.elbow.x;
    const tipDy = p.head.y - p.elbow.y;
    const tipLen = Math.hypot(tipDx, tipDy) || 1;
    p.stylusTip = {
      x: p.head.x + (tipDx / tipLen) * 20,
      y: p.head.y + (tipDy / tipLen) * 20
    };

    // Standardized segment descriptors for Phase 7 climbing interactions.
    p.climbSegments = [
      { a: p.anchorA, b: p.elbow },
      { a: p.elbow, b: p.head }
    ];
  }

  /**
   * Initializes all mechanical pantograph assemblies from PANTOGRAPH_SPECS.
   */
  function createPantographs() {
    const specs = getCurrentLevel().pantographs || [];
    engine.pantographs = specs.map((spec) => {
      const assembly = {
        id: spec.id,
        anchorA: { x: spec.anchorA.x, y: spec.anchorA.y },
        anchorB: { x: spec.anchorB.x, y: spec.anchorB.y },
        length1: spec.length1,
        length2: spec.length2,
        bendSign: spec.bendSign,
        restOffset: { x: spec.restOffset.x, y: spec.restOffset.y },
        activeOffset: { x: spec.activeOffset.x, y: spec.activeOffset.y },
        sweepAmp: { x: spec.sweepAmp.x, y: spec.sweepAmp.y },
        sweepSpeed: spec.sweepSpeed,
        proximityRadius: spec.proximityRadius,
        phase: spec.phase,
        pulsePhase: 0,
        proximity: 0,
        puzzleBoost: false,
        energyGlow: 0.45,
        elbow: { x: spec.anchorA.x, y: spec.anchorA.y - spec.length1 },
        head: { x: spec.anchorA.x + spec.restOffset.x, y: spec.anchorA.y + spec.restOffset.y },
        midA: { x: 0, y: 0 },
        midB: { x: 0, y: 0 },
        paraJoint: { x: 0, y: 0 },
        stylusTip: { x: 0, y: 0 },
        climbSegments: []
      };
      updatePantographKinematics(assembly);
      return assembly;
    });
  }

  /**
   * Updates mechanical linkage oscillation, player proximity response, and joint positions.
   * @param {number} dt
   */
  function updatePantographs(dt) {
    const player = engine.player;
    const playerCenterY = player ? player.y - player.colliderHeight * 0.5 : 0;

    for (let i = 0; i < engine.pantographs.length; i++) {
      const p = engine.pantographs[i];
      let targetProximity = 0;

      if (player) {
        if (player.climb && player.climb.pantographId === p.id) {
          targetProximity = 1;
        } else {
          const sensorX = (p.anchorA.x + p.head.x) * 0.5;
          const sensorY = (p.anchorA.y + p.head.y) * 0.5;
          const dist = Math.hypot(player.x - sensorX, playerCenterY - sensorY);
          if (dist < p.proximityRadius) {
            targetProximity = 1 - dist / p.proximityRadius;
          }
        }
      }

      const prevProximity = p.proximity;
      p.proximity = moveToward(p.proximity, targetProximity, dt * 2.6);
      if (prevProximity < 0.5 && p.proximity >= 0.5) {
        playSfx("pantograph_activate");
      }
      if (player && player.climb && player.climb.pantographId === p.id && Math.abs(player.climb.speed) > 16) {
        playSfx("pantograph_move");
      }
      p.pulsePhase += dt * (1 + p.proximity * 0.85);
      const puzzleResonance =
        (engine.blueprint && engine.blueprint.isComplete ? 0.14 : 0) +
        (p.puzzleBoost ? 0.24 : 0);
      p.energyGlow =
        0.48 +
        0.18 * Math.sin(engine.totalTime * 2.8 + p.phase) +
        p.proximity * 0.42 +
        puzzleResonance;

      updatePantographKinematics(p);
    }
  }

  /**
   * Returns interactive pantograph segments and head pivots for Phase 7 climbing hooks.
   * @returns {Array<object>}
   */
  function getPantographInteractiveNodes() {
    return engine.pantographs.map((p) => ({
      id: p.id,
      anchorA: p.anchorA,
      elbow: p.elbow,
      head: p.head,
      proximity: p.proximity,
      climbSegments: p.climbSegments
    }));
  }

  // Target world-space wall drafting slate (exact 120:80 proportion, 1:2.5 scale projection).
  const WORLD_BLUEPRINT_RECT = Object.freeze({
    x: 512,
    y: 248,
    w: 256,
    h: 170
  });

  /**
   * Returns the world-space target rectangle for the scaled quarry blueprint projection.
   * @returns {{x: number, y: number, w: number, h: number}}
   */
  function getWorldBlueprintRect() {
    return getCurrentLevel().worldBlueprintRect || WORLD_BLUEPRINT_RECT;
  }

  /**
   * Initializes the miniature blueprint data model and Phase 9 tracing/scaling state.
   */
  function createBlueprint() {
    const schema = getCurrentLevel().blueprint || BLUEPRINT_SCHEMATIC;
    const segCount = schema.primarySegments.length;
    engine.blueprint = {
      id: schema.id,
      title: schema.title,
      scaleFactor: schema.scaleFactor,
      widthUnits: schema.widthUnits,
      heightUnits: schema.heightUnits,
      nodes: schema.nodes.map((node) => ({
        id: node.id,
        nx: node.nx,
        ny: node.ny,
        kind: node.kind
      })),
      primarySegments: schema.primarySegments.map((seg) => [seg[0], seg[1]]),
      constructionSegments: (schema.constructionSegments || []).map((seg) => [seg[0], seg[1]]),
      isProjected: false,
      scaleProgress: 0,
      rayFlash: 0,
      cursorNodeIndex: 0,
      selectedNodeIndex: null,
      completedSegments: new Array(segCount).fill(false),
      segmentAnim: new Array(segCount).fill(0),
      completedCount: 0,
      isComplete: false,
      completionPulse: 0,
      errorFeedback: null,
      statusMessage: "",
      statusTimer: 0
    };
  }

  /**
   * Checks whether two blueprint node indices form a required primary connection (undirected).
   * @param {object} bp
   * @param {number} indexA
   * @param {number} indexB
   * @returns {number} Matching segment index or -1 if invalid.
   */
  function findBlueprintSegmentIndex(bp, indexA, indexB) {
    if (!bp || indexA === indexB) {
      return -1;
    }

    for (let i = 0; i < bp.primarySegments.length; i++) {
      const [u, v] = bp.primarySegments[i];
      if ((u === indexA && v === indexB) || (u === indexB && v === indexA)) {
        return i;
      }
    }
    return -1;
  }

  /**
   * Checks whether a given node still has at least one untraced primary segment.
   * @param {object} bp
   * @param {number} nodeIndex
   * @returns {boolean}
   */
  function hasRemainingSegmentForNode(bp, nodeIndex) {
    for (let i = 0; i < bp.primarySegments.length; i++) {
      if (bp.completedSegments[i]) {
        continue;
      }
      const [u, v] = bp.primarySegments[i];
      if (u === nodeIndex || v === nodeIndex) {
        return true;
      }
    }
    return false;
  }

  /**
   * Returns current blueprint tracing progress summary.
   * @param {object} bp
   * @returns {{completed: number, total: number, ratio: number, isComplete: boolean}}
   */
  function getBlueprintProgress(bp) {
    if (!bp) {
      return { completed: 0, total: 0, ratio: 0, isComplete: false };
    }
    const total = bp.primarySegments.length;
    const completed = bp.completedCount;
    return {
      completed,
      total,
      ratio: total > 0 ? completed / total : 0,
      isComplete: bp.isComplete
    };
  }

  /**
   * Activates or pulses the miniature-to-wall scaling projection transfer.
   * @param {object} bp
   */
  function activateBlueprintProjection(bp) {
    if (!bp) {
      return;
    }
    if (engine.state.current === GAME_STATES.TITLE) {
      setState(GAME_STATES.PLAYING);
    }
    bp.isProjected = true;
    bp.rayFlash = 1;
    bp.statusMessage = `PROJECTED AT 1:${bp.scaleFactor} SCALE`;
    bp.statusTimer = 1.6;
    playSfx("blueprint_project");
  }

  /**
   * Resets traced segments while keeping the blueprint projection ready.
   * @param {object} bp
   */
  function resetBlueprintTrace(bp) {
    if (!bp) {
      return;
    }
    playSfx("ui_click");
    for (let i = 0; i < bp.completedSegments.length; i++) {
      bp.completedSegments[i] = false;
      bp.segmentAnim[i] = 0;
    }
    bp.completedCount = 0;
    bp.isComplete = false;
    bp.completionPulse = 0;
    bp.selectedNodeIndex = null;
    bp.errorFeedback = null;
    bp.rayFlash = 0.7;
    bp.statusMessage = "TRACE RESET";
    bp.statusTimer = 1.4;
  }

  /**
   * Handles selecting a reference point or validating a connection between two points.
   * @param {object} bp
   * @param {number} nodeIndex
   * @returns {{accepted: boolean, reason: string}}
   */
  function selectOrConnectBlueprintNode(bp, nodeIndex) {
    if (!bp || nodeIndex < 0 || nodeIndex >= bp.nodes.length) {
      return { accepted: false, reason: "invalid-node" };
    }

    if (!bp.isProjected) {
      activateBlueprintProjection(bp);
    }

    if (bp.isComplete) {
      bp.statusMessage = "BLUEPRINT COMPLETE — PRESS R TO RESET";
      bp.statusTimer = 1.6;
      return { accepted: false, reason: "already-complete" };
    }

    if (bp.selectedNodeIndex === null) {
      bp.selectedNodeIndex = nodeIndex;
      bp.statusMessage = `SELECTED NODE ${bp.nodes[nodeIndex].id}`;
      bp.statusTimer = 1.4;
      playSfx("ui_click");
      return { accepted: true, reason: "selected" };
    }

    if (bp.selectedNodeIndex === nodeIndex) {
      bp.selectedNodeIndex = null;
      bp.statusMessage = "SELECTION CLEARED";
      bp.statusTimer = 1.1;
      return { accepted: true, reason: "deselected" };
    }

    const fromIndex = bp.selectedNodeIndex;
    const toIndex = nodeIndex;
    const fromNode = bp.nodes[fromIndex];
    const toNode = bp.nodes[toIndex];
    const segIndex = findBlueprintSegmentIndex(bp, fromIndex, toIndex);

    if (segIndex === -1) {
      bp.errorFeedback = {
        from: fromIndex,
        to: toIndex,
        timer: 0.75,
        duration: 0.75
      };
      bp.selectedNodeIndex = null;
      bp.statusMessage = `INVALID LINK: ${fromNode.id} \u2014 ${toNode.id}`;
      bp.statusTimer = 1.6;
      playSfx("blueprint_error");
      return { accepted: false, reason: "invalid-connection" };
    }

    if (bp.completedSegments[segIndex]) {
      bp.errorFeedback = {
        from: fromIndex,
        to: toIndex,
        timer: 0.65,
        duration: 0.65
      };
      bp.selectedNodeIndex = null;
      bp.statusMessage = `ALREADY TRACED: ${fromNode.id} \u2014 ${toNode.id}`;
      bp.statusTimer = 1.4;
      playSfx("blueprint_error");
      return { accepted: false, reason: "duplicate-connection" };
    }

    bp.completedSegments[segIndex] = true;
    bp.segmentAnim[segIndex] = 0.01;
    bp.completedCount += 1;
    bp.errorFeedback = null;

    // Emit glowing blueprint spark + ring on traced world point.
    const slateRect = getWorldBlueprintRect();
    const tracePt = projectBlueprintPoint(toNode, {
      x: slateRect.x + 8,
      y: slateRect.y + 22,
      w: slateRect.w - 16,
      h: slateRect.h - 40
    });
    spawnVfxBurst(tracePt.x, tracePt.y, 7, {
      kind: "spark",
      color: "cyan",
      speedMin: 36,
      speedMax: 110,
      gravity: 40,
      sizeMin: 1.5,
      sizeMax: 2.8,
      lifeMin: 0.25,
      lifeMax: 0.48
    });
    spawnVfxRing(tracePt.x, tracePt.y, 26, "cyan");

    if (bp.completedCount >= bp.primarySegments.length) {
      bp.isComplete = true;
      bp.completionPulse = 1;
      bp.selectedNodeIndex = null;
      bp.statusMessage = `BLUEPRINT TRACED (1:${bp.scaleFactor} COMPLETE)`;
      bp.statusTimer = 3.0;
      playSfx("blueprint_complete");
      spawnVfxRing(slateRect.x + slateRect.w * 0.5, slateRect.y + slateRect.h * 0.5, 118, "cyan");
      return { accepted: true, reason: "completed" };
    }

    bp.selectedNodeIndex = hasRemainingSegmentForNode(bp, toIndex) ? toIndex : null;
    bp.statusMessage = `LINKED ${fromNode.id} \u2014 ${toNode.id} (${bp.completedCount}/${bp.primarySegments.length})`;
    bp.statusTimer = 1.6;
    playSfx("blueprint_node");
    return { accepted: true, reason: "connected" };
  }

  /**
   * Cycles the highlighted blueprint cursor node by step (+1 or -1).
   * @param {object} bp
   * @param {number} step
   */
  function cycleBlueprintCursor(bp, step) {
    if (!bp || bp.nodes.length === 0) {
      return;
    }
    if (!bp.isProjected) {
      activateBlueprintProjection(bp);
    }
    const count = bp.nodes.length;
    bp.cursorNodeIndex = (((bp.cursorNodeIndex + step) % count) + count) % count;
  }

  /**
   * Processes blueprint scaling/tracing inputs and updates smooth animation timers.
   * @param {number} dt
   */
  function updateBlueprint(dt) {
    const bp = engine.blueprint;
    if (!bp) {
      return;
    }

    if (engine.state.current !== GAME_STATES.BOOT && engine.state.current !== GAME_STATES.PAUSED) {
      if (engine.input.projectBlueprintBuffered) {
        engine.input.projectBlueprintBuffered = false;
        activateBlueprintProjection(bp);
      }

      if (engine.input.cycleNodeStep !== 0) {
        const step = engine.input.cycleNodeStep;
        engine.input.cycleNodeStep = 0;
        cycleBlueprintCursor(bp, step);
      }

      if (engine.input.directNodeIndex >= 0) {
        const idx = engine.input.directNodeIndex;
        engine.input.directNodeIndex = -1;
        if (idx < bp.nodes.length) {
          if (!bp.isProjected) {
            activateBlueprintProjection(bp);
          }
          bp.cursorNodeIndex = idx;
        }
      }

      if (engine.input.traceSelectBuffered) {
        engine.input.traceSelectBuffered = false;
        selectOrConnectBlueprintNode(bp, bp.cursorNodeIndex);
      }

      if (engine.input.traceResetBuffered) {
        engine.input.traceResetBuffered = false;
        resetBlueprintTrace(bp);
      }
    }

    if (bp.isProjected) {
      bp.scaleProgress = moveToward(bp.scaleProgress, 1, dt * 1.9);
    }
    if (bp.rayFlash > 0) {
      bp.rayFlash = Math.max(0, bp.rayFlash - dt * 1.15);
    }
    if (bp.completionPulse > 0) {
      bp.completionPulse = Math.max(0, bp.completionPulse - dt * 0.75);
    }
    if (bp.statusTimer > 0) {
      bp.statusTimer = Math.max(0, bp.statusTimer - dt);
    }
    if (bp.errorFeedback) {
      bp.errorFeedback.timer -= dt;
      if (bp.errorFeedback.timer <= 0) {
        bp.errorFeedback = null;
      }
    }

    for (let i = 0; i < bp.segmentAnim.length; i++) {
      if (bp.completedSegments[i] && bp.segmentAnim[i] < 1) {
        bp.segmentAnim[i] = Math.min(1, bp.segmentAnim[i] + dt * 3.4);
      }
    }
  }

  /**
   * Captures a compact timestamped snapshot of the player's current motion and animation state.
   * @param {object} player
   * @param {number} time
   * @returns {object}
   */
  function createShadowSnapshot(player, time) {
    return {
      time,
      x: player.x,
      y: player.y,
      vx: player.vx,
      vy: player.vy,
      facing: player.facing,
      onGround: player.onGround,
      shadowY: player.shadowY,
      animState: player.anim.state,
      walkPhase: player.anim.walkPhase,
      climbPhase: player.anim.climbPhase,
      climbTilt: player.anim.climbTilt,
      stride: player.anim.stride
    };
  }

  /**
   * Initializes the 3-second delayed shadow replay state and history buffer.
   */
  function createShadowReplay() {
    const player = engine.player;
    const initial = player
      ? createShadowSnapshot(player, 0)
      : {
          time: 0,
          x: 192,
          y: 500,
          vx: 0,
          vy: 0,
          facing: 1,
          onGround: true,
          shadowY: 500,
          animState: "idle",
          walkPhase: 0,
          climbPhase: 0,
          climbTilt: 0,
          stride: 0
        };

    engine.shadow = {
      clock: 0,
      lastSampleTime: 0,
      delaySeconds: CONFIG.SHADOW_DELAY_SECONDS,
      remainingDelay: CONFIG.SHADOW_DELAY_SECONDS,
      active: false,
      opacity: 0.25,
      x: initial.x,
      y: initial.y,
      vx: initial.vx,
      vy: initial.vy,
      facing: initial.facing,
      onGround: initial.onGround,
      shadowY: initial.shadowY,
      climb: null,
      history: [initial],
      headIndex: 0,
      anim: {
        state: initial.animState,
        timer: 0,
        breathPhase: 0,
        walkPhase: initial.walkPhase,
        climbPhase: initial.climbPhase,
        climbTilt: initial.climbTilt,
        stride: initial.stride,
        glowPulse: 1,
        blinkProgress: 0
      }
    };
  }

  /**
   * Linearly interpolates between a and b by t in [0, 1].
   * @param {number} a
   * @param {number} b
   * @param {number} t
   * @returns {number}
   */
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  /**
   * Interpolates recorded movement snapshots at targetTime using binary search.
   * @param {object} shadow
   * @param {number} targetTime
   * @returns {object}
   */
  function sampleShadowHistory(shadow, targetTime) {
    const history = shadow.history;
    const start = shadow.headIndex;
    const end = history.length - 1;

    if (start >= end || targetTime <= history[start].time) {
      return history[start];
    }
    if (targetTime >= history[end].time) {
      return history[end];
    }

    let lo = start;
    let hi = end;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (history[mid].time <= targetTime) {
        lo = mid;
      } else {
        hi = mid;
      }
    }

    const a = history[lo];
    const b = history[hi];
    const span = b.time - a.time;
    const alpha = span > 0 ? Math.max(0, Math.min(1, (targetTime - a.time) / span)) : 0;

    return {
      time: targetTime,
      x: lerp(a.x, b.x, alpha),
      y: lerp(a.y, b.y, alpha),
      vx: lerp(a.vx, b.vx, alpha),
      vy: lerp(a.vy, b.vy, alpha),
      facing: alpha < 0.5 ? a.facing : b.facing,
      onGround: alpha < 0.5 ? a.onGround : b.onGround,
      shadowY: lerp(a.shadowY, b.shadowY, alpha),
      animState: alpha < 0.5 ? a.animState : b.animState,
      walkPhase: lerp(a.walkPhase, b.walkPhase, alpha),
      climbPhase: lerp(a.climbPhase, b.climbPhase, alpha),
      climbTilt: lerp(a.climbTilt, b.climbTilt, alpha),
      stride: lerp(a.stride, b.stride, alpha)
    };
  }

  /**
   * Prunes movement history older than the active shadow trail window to bound memory.
   * @param {object} shadow
   * @param {number} pruneCutoffTime
   */
  function pruneShadowHistory(shadow, pruneCutoffTime) {
    const history = shadow.history;
    while (shadow.headIndex + 1 < history.length && history[shadow.headIndex + 1].time <= pruneCutoffTime) {
      shadow.headIndex += 1;
    }

    if (shadow.headIndex >= 64) {
      shadow.history = history.slice(shadow.headIndex);
      shadow.headIndex = 0;
    }
  }

  /**
   * Records player movement with elapsed timestamps and replays the shadow exactly 3 seconds behind.
   * @param {number} dt
   */
  function updateShadowReplay(dt) {
    const shadow = engine.shadow;
    const player = engine.player;
    if (!shadow || !player) {
      return;
    }

    if (engine.state.current === GAME_STATES.BOOT || engine.state.current === GAME_STATES.PAUSED) {
      return;
    }

    shadow.clock += dt;
    shadow.anim.timer += dt;
    shadow.anim.breathPhase += dt * 2.3;
    shadow.anim.glowPulse = 0.78 + 0.22 * Math.sin(shadow.anim.timer * 3.6);

    const last = shadow.history[shadow.history.length - 1];
    const stateChanged =
      !last ||
      last.animState !== player.anim.state ||
      last.facing !== player.facing;

    if (stateChanged || shadow.clock - shadow.lastSampleTime >= CONFIG.SHADOW_SAMPLE_INTERVAL) {
      shadow.history.push(createShadowSnapshot(player, shadow.clock));
      shadow.lastSampleTime = shadow.clock;
    }

    const targetTime = shadow.clock - shadow.delaySeconds;
    if (targetTime < 0) {
      shadow.active = false;
      shadow.remainingDelay = Math.max(0, -targetTime);
      shadow.opacity = 0.26 + 0.34 * (1 - shadow.remainingDelay / shadow.delaySeconds);
      return;
    }

    const wasActive = shadow.active;
    shadow.active = true;
    shadow.remainingDelay = 0;
    shadow.opacity = moveToward(shadow.opacity, 0.9, dt * 3.2);
    if (!wasActive) {
      playSfx("shadow_appear");
    }

    const sample = sampleShadowHistory(shadow, targetTime);
    shadow.x = sample.x;
    shadow.y = sample.y;
    shadow.vx = sample.vx;
    shadow.vy = sample.vy;
    shadow.facing = sample.facing;
    shadow.onGround = sample.onGround;
    shadow.shadowY = sample.shadowY;
    shadow.climb = sample.animState === "climb" ? { speed: 1 } : null;

    shadow.anim.state = sample.animState;
    shadow.anim.walkPhase = sample.walkPhase;
    shadow.anim.climbPhase = sample.climbPhase;
    shadow.anim.climbTilt = sample.climbTilt;
    shadow.anim.stride = sample.stride;

    pruneShadowHistory(shadow, targetTime - CONFIG.SHADOW_TRAIL_SECONDS);
  }

  /**
   * Returns the shadow's axis-aligned collision box in world coordinates.
   * Kept separate from getPlayerCollider so shadow interactions remain independent.
   * @param {object} shadow
   * @returns {{x: number, y: number, w: number, h: number, halfW: number}}
   */
  function getShadowCollider(shadow) {
    const halfW = PLAYER_SPAWN.colliderWidth * 0.5;
    return {
      x: shadow.x - halfW,
      y: shadow.y - PLAYER_SPAWN.colliderHeight,
      w: PLAYER_SPAWN.colliderWidth,
      h: PLAYER_SPAWN.colliderHeight,
      halfW
    };
  }

  /**
   * Initializes Phase 11 shadow hazard zones and shadow-activated puzzle mechanisms.
   */
  function createShadowInteractions() {
    const level = getCurrentLevel();
    const hazards = level.shadowHazards || [];
    const mech = level.shadowMechanisms;

    engine.shadowWorld = {
      stability: 100,
      hazardHits: 0,
      activeHazardId: null,
      feedbackMessage: "",
      feedbackTone: "info",
      feedbackTimer: 0,
      hazards: hazards.map((h) => ({
        id: h.id,
        label: h.label,
        x: h.x,
        y: h.y,
        w: h.w,
        h: h.h,
        phase: h.phase,
        shadowInside: false,
        surgePulse: 0
      })),
      plate: mech && mech.plate
        ? {
            id: mech.plate.id,
            x: mech.plate.x,
            y: mech.plate.y,
            w: mech.plate.w,
            h: mech.plate.h,
            holdDuration: mech.plate.holdDuration || 4.5,
            active: false,
            shadowInside: false,
            playerInside: false,
            charge: 0
          }
        : null,
      gate: mech && mech.gate
        ? {
            id: mech.gate.id,
            x: mech.gate.x,
            y: mech.gate.y,
            w: mech.gate.w,
            h: mech.gate.h,
            isOpen: false,
            openProgress: 0,
            holdTimer: 0
          }
        : null,
      relay: mech && mech.relay
        ? {
            id: mech.relay.id,
            x: mech.relay.x,
            y: mech.relay.y,
            w: mech.relay.w,
            h: mech.relay.h,
            activated: false,
            shadowInside: false,
            pulse: 0
          }
        : null
    };
  }

  /**
   * Updates the shadow interaction HUD status banner message and tone.
   * @param {string} message
   * @param {"info"|"success"|"hazard"} tone
   * @param {number} duration
   */
  function setShadowFeedback(message, tone, duration) {
    if (!engine.shadowWorld) {
      return;
    }
    engine.shadowWorld.feedbackMessage = message;
    engine.shadowWorld.feedbackTone = tone;
    engine.shadowWorld.feedbackTimer = duration;
  }

  /**
   * Evaluates shadow collisions against volcanic hazard zones and puzzle mechanisms.
   * @param {number} dt
   */
  function updateShadowInteractions(dt) {
    const sw = engine.shadowWorld;
    const shadow = engine.shadow;
    if (!sw || !shadow) {
      return;
    }

    if (engine.state.current === GAME_STATES.BOOT || engine.state.current === GAME_STATES.PAUSED) {
      return;
    }

    if (sw.feedbackTimer > 0) {
      sw.feedbackTimer = Math.max(0, sw.feedbackTimer - dt);
    }

    // Track whether the player is inspecting the echo plate for clear HUD guidance.
    const player = engine.player;
    if (sw.plate) {
      sw.plate.playerInside = Boolean(
        player && rectsOverlap(getPlayerCollider(player), sw.plate)
      );
    }

    sw.activeHazardId = null;
    let inAnyHazard = false;

    if (shadow.active) {
      const shadowBox = getShadowCollider(shadow);

      // 1. Evaluate thermal fissure hazard zones.
      for (let i = 0; i < sw.hazards.length; i++) {
        const hazard = sw.hazards[i];
        const overlaps = rectsOverlap(shadowBox, hazard);

        if (overlaps) {
          inAnyHazard = true;
          sw.activeHazardId = hazard.id;
          hazard.surgePulse = Math.max(hazard.surgePulse, 0.72);

          if (!hazard.shadowInside) {
            hazard.shadowInside = true;
            hazard.surgePulse = 1;
            sw.hazardHits += 1;
            sw.stability = Math.max(0, sw.stability - 25);
            playSfx("shadow_hazard");

            if (sw.gate && sw.gate.holdTimer > 0.45) {
              sw.gate.holdTimer = 0.45;
              setShadowFeedback(
                `HAZARD: ${hazard.label} DISRUPTED GATE ECHO!`,
                "hazard",
                2.2
              );
            } else {
              setShadowFeedback(
                `SHADOW IN HAZARD ZONE: ${hazard.label}`,
                "hazard",
                1.8
              );
            }
          }
        } else {
          hazard.shadowInside = false;
        }
      }

      // 2. Evaluate shadow-keyed echo pressure plate -> opens vault resonance gate.
      if (sw.plate) {
        const onPlate = rectsOverlap(shadowBox, sw.plate);
        if (onPlate) {
          if (!sw.plate.shadowInside) {
            sw.plate.shadowInside = true;
            playSfx("shadow_mechanism");
            setShadowFeedback(
              "SHADOW ACTIVATED ECHO PLATE — VAULT GATE OPEN!",
              "success",
              2.4
            );
          }
          sw.plate.active = true;
          sw.plate.charge = moveToward(sw.plate.charge, 1, dt * 6);
          if (sw.gate) {
            sw.gate.holdTimer = sw.plate.holdDuration;
          }
        } else {
          sw.plate.shadowInside = false;
          sw.plate.active = false;
          sw.plate.charge = moveToward(sw.plate.charge, 0, dt * 2.5);
        }
      }

      // 3. Evaluate vault resonance relay crystal.
      if (sw.relay) {
        const onRelay = rectsOverlap(shadowBox, sw.relay);
        if (onRelay) {
          sw.relay.shadowInside = true;
          if (!sw.relay.activated) {
            sw.relay.activated = true;
            sw.relay.pulse = 1;
            playSfx("shadow_mechanism");
            setShadowFeedback(
              "SHADOW CHARGED VAULT RELAY — CONDUIT UNLOCKED!",
              "success",
              2.8
            );
          }
        } else {
          sw.relay.shadowInside = false;
        }
      }
    }

    // Decay hazard visual pulses and recover echo stability when out of hazards.
    for (let i = 0; i < sw.hazards.length; i++) {
      if (!sw.hazards[i].shadowInside) {
        sw.hazards[i].surgePulse = Math.max(0, sw.hazards[i].surgePulse - dt * 1.8);
      }
    }
    if (!inAnyHazard) {
      sw.stability = Math.min(100, sw.stability + dt * 10);
    }

    if (sw.relay && sw.relay.pulse > 0) {
      sw.relay.pulse = Math.max(0, sw.relay.pulse - dt * 0.9);
    }

    // Update vault gate open/close state smoothly.
    if (sw.gate) {
      if (sw.gate.holdTimer > 0) {
        sw.gate.holdTimer = Math.max(0, sw.gate.holdTimer - dt);
        sw.gate.isOpen = true;
        sw.gate.openProgress = moveToward(sw.gate.openProgress, 1, dt * 4.6);
      } else {
        sw.gate.isOpen = false;
        sw.gate.openProgress = moveToward(sw.gate.openProgress, 0, dt * 3.4);
      }
    }
  }

  /**
   * Generates deterministic branching crack paths across a fragile obsidian glass platform.
   * @param {object} spec
   * @returns {Array<object>}
   */
  function generatePlatformCrackLines(spec) {
    const cracks = [];
    const branches = 7;
    for (let i = 0; i < branches; i++) {
      const startX = spec.w * (0.14 + (i / (branches - 1)) * 0.72);
      const startY = i % 2 === 0 ? 2 : spec.h * 0.25;
      const midX = startX + ((i % 2 === 0 ? 1 : -1) * (10 + (i % 3) * 6));
      const midY = spec.h * (0.45 + (i % 3) * 0.12);
      const endX = midX + ((i % 2 === 0 ? -1 : 1) * (8 + (i % 2) * 8));
      const endY = spec.h - 2;

      cracks.push({
        threshold: i * 0.11,
        points: [
          [startX, startY],
          [midX, midY],
          [endX, endY]
        ]
      });
    }
    return cracks;
  }

  /**
   * Initializes runtime platform instances so fragile glass planes can crack and shatter.
   */
  function createPlatforms() {
    const level = getCurrentLevel();
    const specs = level.platforms || QUARRY_PLATFORMS;
    engine.glassFragments = [];
    engine.glassSparks = [];
    engine.platforms = specs.map((spec) => ({
      id: spec.id,
      fragile: Boolean(spec.fragile),
      x: spec.x,
      y: spec.y,
      w: spec.w,
      h: spec.h,
      bevel: spec.bevel,
      underJags: spec.underJags.slice(),
      facets: spec.facets.map((f) => f.slice()),
      state: "intact",
      crackProgress: 0,
      shakePhase: 0,
      shatteredBy: null,
      cracks: spec.fragile ? generatePlatformCrackLines(spec) : []
    }));

    const portalSpec = level.exitPortal;
    engine.exitPortal = portalSpec
      ? {
          id: portalSpec.id,
          platformId: portalSpec.platformId,
          x: portalSpec.x,
          y: portalSpec.y,
          w: portalSpec.w,
          h: portalSpec.h,
          isOpen: false,
          openProgress: 0,
          nearby: false
        }
      : null;

    engine.glints = [];
    for (let i = 0; i < CONFIG.GLINT_COUNT && engine.platforms.length > 0; i++) {
      const platform = engine.platforms[i % engine.platforms.length];
      engine.glints.push({
        platformId: platform.id,
        hostPlatform: platform,
        x: platform.x + 14 + Math.random() * Math.max(10, platform.w - 28),
        y: platform.y + 1,
        phase: Math.random() * Math.PI * 2,
        speed: 1.2 + Math.random() * 1.8,
        size: 4 + Math.random() * 5
      });
    }
  }

  /**
   * Plays a crystalline glass-shatter sound through the Phase 18 Web Audio SFX bus.
   */
  function playGlassShatterSound() {
    playSfx("glass_shatter");
  }

  /**
   * Spawns rotating polygonal obsidian glass shards for a shattered platform.
   * @param {object} platform
   */
  function createGlassFragments(platform) {
    const cols = 6;
    const rows = 3;
    const cellW = platform.w / cols;
    const cellH = platform.h / rows;
    const centerX = platform.x + platform.w * 0.5;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const fx = platform.x + (c + 0.5) * cellW + (Math.random() - 0.5) * 8;
        const fy = platform.y + (r + 0.5) * cellH + (Math.random() - 0.5) * 6;
        const radiusX = cellW * (0.36 + Math.random() * 0.22);
        const radiusY = cellH * (0.4 + Math.random() * 0.25);

        const vertices = [
          [-radiusX * (0.6 + Math.random() * 0.4), -radiusY * (0.5 + Math.random() * 0.5)],
          [radiusX * (0.5 + Math.random() * 0.5), -radiusY * (0.4 + Math.random() * 0.5)],
          [radiusX * (0.6 + Math.random() * 0.4), radiusY * (0.5 + Math.random() * 0.5)],
          [-radiusX * (0.4 + Math.random() * 0.5), radiusY * (0.4 + Math.random() * 0.5)]
        ];

        engine.glassFragments.push({
          x: fx,
          y: fy,
          vx: (fx - centerX) * 1.15 + (Math.random() - 0.5) * 150,
          vy: -(35 + Math.random() * 145) + r * 20,
          angle: Math.random() * Math.PI * 2,
          angularVel: (Math.random() - 0.5) * 11,
          vertices,
          life: 0,
          maxLife:
            GLASS_CONFIG.FRAGMENT_MIN_LIFE +
            Math.random() * (GLASS_CONFIG.FRAGMENT_MAX_LIFE - GLASS_CONFIG.FRAGMENT_MIN_LIFE),
          isBrightShard: Math.random() < 0.55
        });
      }
    }
  }

  /**
   * Spawns glowing cyan and ember sparks during a glass shatter burst.
   * @param {object} platform
   */
  function createGlassSparks(platform) {
    const count = 22;
    for (let i = 0; i < count; i++) {
      engine.glassSparks.push({
        x: platform.x + Math.random() * platform.w,
        y: platform.y + Math.random() * platform.h,
        vx: (Math.random() - 0.5) * 240,
        vy: -(50 + Math.random() * 190),
        radius: 1.3 + Math.random() * 2.2,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.5,
        isCyan: Math.random() < 0.72
      });
    }
  }

  /**
   * Transitions a fragile glass platform permanently to shattered and clears player support if needed.
   * @param {object} platform
   * @param {"player"|"shadow"} source
   */
  function shatterGlassPlatform(platform, source) {
    if (!platform || !platform.fragile || platform.state === "shattered") {
      return;
    }

    platform.state = "shattered";
    platform.crackProgress = 1;
    platform.shatteredBy = source;

    if (engine.player && engine.player.standingPlatformId === platform.id) {
      engine.player.onGround = false;
      engine.player.standingPlatformId = null;
    }

    createGlassFragments(platform);
    createGlassSparks(platform);
    if (engine.glassFragments.length > GLASS_CONFIG.MAX_FRAGMENTS) {
      engine.glassFragments.splice(0, engine.glassFragments.length - GLASS_CONFIG.MAX_FRAGMENTS);
    }
    if (engine.glassSparks.length > GLASS_CONFIG.MAX_SPARKS) {
      engine.glassSparks.splice(0, engine.glassSparks.length - GLASS_CONFIG.MAX_SPARKS);
    }
    spawnVfxRing(platform.x + platform.w * 0.5, platform.y + platform.h * 0.5, 58, "cyan");
    playGlassShatterSound();

    if (source === "shadow") {
      setShadowFeedback(
        "SHADOW RESONANCE SHATTERED CLEAVAGE GLASS!",
        "hazard",
        2.2
      );
    }
  }

  /**
   * Evaluates player weight contact against intact/cracking fragile glass platforms.
   * @param {object} p
   * @param {number} dt
   */
  function updatePlayerGlassInteraction(p, dt) {
    const player = engine.player;
    if (!player || player.climb) {
      return;
    }

    const standingOn =
      player.onGround && player.standingPlatformId === p.id;
    if (!standingOn) {
      return;
    }

    p.state = "cracking";
    p.crackProgress += dt / GLASS_CONFIG.CRACK_DURATION;
    if (p.crackProgress >= 1) {
      shatterGlassPlatform(p, "player");
    }
  }

  /**
   * Evaluates 3-second delayed shadow contact against intact/cracking fragile glass platforms.
   * Kept separate from player glass interactions.
   * @param {object} p
   * @param {number} dt
   */
  function updateShadowGlassInteraction(p, dt) {
    const shadow = engine.shadow;
    if (!shadow || !shadow.active || p.state === "shattered") {
      return;
    }

    const shadowBox = getShadowCollider(shadow);
    const onTop =
      shadow.onGround &&
      Math.abs(shadow.y - p.y) <= 2.5 &&
      shadowBox.x + shadowBox.w > p.x &&
      shadowBox.x < p.x + p.w;

    if (!onTop && !rectsOverlap(shadowBox, p)) {
      return;
    }

    p.state = "cracking";
    p.crackProgress +=
      (dt / GLASS_CONFIG.CRACK_DURATION) * GLASS_CONFIG.SHADOW_CRACK_MULTIPLIER;
    if (p.crackProgress >= 1) {
      shatterGlassPlatform(p, "shadow");
    }
  }

  /**
   * Updates fragile glass platforms, falling rotating fragments, and shatter particles.
   * @param {number} dt
   */
  function updateGlassSystem(dt) {
    if (engine.state.current === GAME_STATES.BOOT || engine.state.current === GAME_STATES.PAUSED) {
      return;
    }

    for (let i = 0; i < engine.platforms.length; i++) {
      const p = engine.platforms[i];
      if (!p.fragile || p.state === "shattered") {
        continue;
      }

      updatePlayerGlassInteraction(p, dt);
      if (p.state !== "shattered") {
        updateShadowGlassInteraction(p, dt);
      }

      if (p.state === "cracking") {
        p.shakePhase += dt * 42;
      }
    }

    // Update falling glass fragments with gravity, rotation, and cleanup.
    for (let i = engine.glassFragments.length - 1; i >= 0; i--) {
      const frag = engine.glassFragments[i];
      frag.life += dt;
      if (frag.life >= frag.maxLife || frag.y > CONFIG.WORLD_HEIGHT + 60) {
        engine.glassFragments.splice(i, 1);
        continue;
      }

      frag.vy += GLASS_CONFIG.FRAGMENT_GRAVITY * dt;
      frag.x += frag.vx * dt;
      frag.y += frag.vy * dt;
      frag.angle += frag.angularVel * dt;
    }

    // Update burst sparks from shattering glass and prune expired particles.
    for (let i = engine.glassSparks.length - 1; i >= 0; i--) {
      const sp = engine.glassSparks[i];
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        engine.glassSparks.splice(i, 1);
        continue;
      }

      sp.vy += 520 * dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
    }
  }

  // ============================================================================
  // PHASE 13: ENVIRONMENTAL PUZZLES SYSTEM
  // ============================================================================

  /**
   * Initializes Quarry environmental puzzle objects, stages, switches, plates, lifts, and nodes.
   */
  function createEnvironmentalPuzzles() {
    const levelPuzzles = getCurrentLevel().puzzles || ENVIRONMENTAL_PUZZLE_SPECS;
    engine.puzzles = {
      solvedCount: 0,
      allSolved: false,
      convergencePulse: 0,
      nearbyInteractableId: null,
      feedbackMessage: "",
      feedbackTone: "info",
      feedbackTimer: 0,
      stages: (levelPuzzles.stages || []).map((st) => ({
        id: st.id,
        title: st.title,
        hint: st.hint,
        pantographId: st.pantographId || null,
        reqs: st.reqs || {},
        links: st.links || [],
        solved: false,
        completePulse: 0
      })),
      switches: (levelPuzzles.switches || []).map((spec) => ({
        id: spec.id,
        stageId: spec.stageId,
        ownerType: spec.ownerType,
        kind: "switch",
        label: spec.label,
        x: spec.x,
        y: spec.y,
        w: spec.w,
        h: spec.h,
        platformId: spec.platformId,
        pantographId: spec.pantographId,
        activated: false,
        animProgress: 0,
        lockFlash: 0,
        nearby: false
      })),
      plates: (levelPuzzles.plates || []).map((spec) => ({
        id: spec.id,
        stageId: spec.stageId,
        ownerType: spec.ownerType,
        kind: "plate",
        label: spec.label,
        requiresSwitchId: spec.requiresSwitchId || null,
        x: spec.x,
        y: spec.y,
        w: spec.w,
        h: spec.h,
        holdDuration: spec.holdDuration || 0,
        active: false,
        latched: false,
        holdTimer: 0,
        occupantInside: false,
        playerInside: false,
        charge: 0,
        lockFlash: 0
      })),
      nodes: (levelPuzzles.nodes || []).map((spec) => ({
        id: spec.id,
        stageId: spec.stageId,
        ownerType: spec.ownerType,
        kind: "node",
        label: spec.label,
        requiresBlueprint: Boolean(spec.requiresBlueprint),
        requiresPlateId: spec.requiresPlateId || null,
        x: spec.x,
        y: spec.y,
        w: spec.w,
        h: spec.h,
        pantographId: spec.pantographId,
        activated: false,
        animProgress: 0,
        lockFlash: 0,
        nearby: false,
        pulse: 0
      })),
      movingPlatforms: (levelPuzzles.movingPlatforms || []).map((spec) => ({
        id: spec.id,
        stageId: spec.stageId,
        label: spec.label,
        axis: spec.axis,
        x: spec.x,
        y: spec.y,
        w: spec.w,
        h: spec.h,
        startX: spec.startX,
        startY: spec.startY,
        endX: spec.endX,
        endY: spec.endY,
        speed: spec.speed,
        active: false,
        phase: 0,
        dx: 0,
        dy: 0,
        glow: 0
      }))
    };
  }

  /**
   * Displays a temporary feedback banner message for Phase 13 environmental puzzles.
   * @param {string} message
   * @param {"info"|"success"|"hazard"} tone
   * @param {number} duration
   */
  function setPuzzleFeedback(message, tone, duration) {
    if (!engine.puzzles) {
      return;
    }
    engine.puzzles.feedbackMessage = message;
    engine.puzzles.feedbackTone = tone;
    engine.puzzles.feedbackTimer = duration;
  }

  /**
   * Finds a puzzle mechanism item by ID inside a list.
   * @param {Array<object>} list
   * @param {string|null} id
   * @returns {object|null}
   */
  function findPuzzleItemById(list, id) {
    if (!list || !id) {
      return null;
    }
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === id) {
        return list[i];
      }
    }
    return null;
  }

  /**
   * Evaluates prerequisite activation conditions for a puzzle mechanism.
   * @param {object} item
   * @returns {{met: boolean, reason: string}}
   */
  function checkPuzzleCondition(item) {
    const pz = engine.puzzles;
    if (!pz || !item) {
      return { met: false, reason: "MECHANISM OFFLINE" };
    }

    if (item.requiresSwitchId) {
      const reqSwitch = findPuzzleItemById(pz.switches, item.requiresSwitchId);
      if (!reqSwitch || !reqSwitch.activated) {
        const label = reqSwitch ? reqSwitch.label : "REQUIRED SWITCH";
        return {
          met: false,
          reason: `LOCKED: FLIP ${label} FIRST`
        };
      }
    }

    if (item.requiresBlueprint) {
      if (!engine.blueprint || !engine.blueprint.isComplete) {
        return {
          met: false,
          reason: "LOCKED: COMPLETE BLUEPRINT TRACE (T, Q/1-6, F) FIRST"
        };
      }
    }

    if (item.requiresPlateId) {
      const reqPlate = findPuzzleItemById(pz.plates, item.requiresPlateId);
      if (!reqPlate || (!reqPlate.active && !reqPlate.latched)) {
        const label = reqPlate ? reqPlate.label : "CONDUIT PAD";
        return {
          met: false,
          reason: `LOCKED: ACTIVATE ${label} WITH SHADOW FIRST`
        };
      }
    }

    return { met: true, reason: "" };
  }

  /**
   * Attempts to activate a switch, plate, or energy node on behalf of a specific actor source.
   * @param {object} item
   * @param {"player"|"shadow"} source
   * @returns {boolean}
   */
  function activatePuzzleMechanism(item, source) {
    if (!item || item.ownerType !== source) {
      return false;
    }

    const cond = checkPuzzleCondition(item);
    if (!cond.met) {
      item.lockFlash = 1;
      if (source === "player") {
        playSfx("blueprint_error");
      }
      setPuzzleFeedback(cond.reason, "hazard", 2.4);
      return false;
    }

    if (item.activated) {
      return true;
    }

    item.activated = true;
    if (typeof item.pulse === "number") {
      item.pulse = 1;
    }
    playSfx(source === "shadow" ? "shadow_mechanism" : "interact");
    const cx = item.x + item.w * 0.5;
    const cy = item.y + item.h * 0.5;
    spawnVfxBurst(cx, cy, 10, {
      kind: "spark",
      color: source === "shadow" ? "purple" : "cyan",
      speedMin: 48,
      speedMax: 135,
      gravity: 110,
      sizeMin: 1.8,
      sizeMax: 3.1,
      lifeMin: 0.28,
      lifeMax: 0.55
    });
    spawnVfxRing(cx, cy, 34, source === "shadow" ? "purple" : "cyan");
    setPuzzleFeedback(`${item.label} ACTIVATED!`, "success", 2.2);
    return true;
  }

  /**
   * Finds the closest player-interactive puzzle switch or energy node within reach.
   * @param {object} player
   * @returns {object|null}
   */
  function findNearestPuzzleInteractable(player) {
    const pz = engine.puzzles;
    if (!pz || !player) {
      return null;
    }

    const px = player.x;
    const py = player.y - player.colliderHeight * 0.48;
    const maxDistSq = ENVIRONMENTAL_PUZZLE_SPECS.INTERACT_RADIUS * ENVIRONMENTAL_PUZZLE_SPECS.INTERACT_RADIUS;
    let best = null;
    let bestDistSq = maxDistSq;

    function scanInteractables(list) {
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        item.nearby = false;
        if (item.ownerType !== "player" || item.activated) {
          continue;
        }
        const dx = px - (item.x + item.w * 0.5);
        const dy = py - (item.y + item.h * 0.5);
        const distSq = dx * dx + dy * dy;
        if (distSq <= bestDistSq) {
          best = item;
          bestDistSq = distSq;
        }
      }
    }

    scanInteractables(pz.switches);
    scanInteractables(pz.nodes);

    if (best) {
      best.nearby = true;
    }
    pz.nearbyInteractableId = best ? best.id : null;
    return best;
  }

  /**
   * Handles [E] player interaction against switches and energy nodes separately from pantograph climbing.
   * @param {object} player
   * @returns {boolean}
   */
  function tryInteractWithPuzzleObject(player) {
    const target = findNearestPuzzleInteractable(player);
    if (!target) {
      return false;
    }
    activatePuzzleMechanism(target, "player");
    return true;
  }

  /**
   * Updates active movable platforms and carries the standing player smoothly along their motion.
   * @param {number} dt
   */
  function updateMovingPlatformsMotion(dt) {
    const pz = engine.puzzles;
    if (!pz) {
      return;
    }
    if (engine.state.current === GAME_STATES.BOOT || engine.state.current === GAME_STATES.PAUSED) {
      return;
    }

    const player = engine.player;
    for (let i = 0; i < pz.movingPlatforms.length; i++) {
      const mp = pz.movingPlatforms[i];
      const prevX = mp.x;
      const prevY = mp.y;

      if (mp.active) {
        mp.phase += dt * mp.speed;
        const travel = 0.5 - 0.5 * Math.cos(mp.phase);
        mp.x = mp.startX + (mp.endX - mp.startX) * travel;
        mp.y = mp.startY + (mp.endY - mp.startY) * travel;
        mp.glow = moveToward(mp.glow, 1, dt * 2.5);
      } else {
        mp.x = moveToward(mp.x, mp.startX, dt * 90);
        mp.y = moveToward(mp.y, mp.startY, dt * 90);
        mp.glow = moveToward(mp.glow, 0, dt * 2.0);
      }

      mp.dx = mp.x - prevX;
      mp.dy = mp.y - prevY;

      if (
        player &&
        !player.climb &&
        player.onGround &&
        player.standingPlatformId === mp.id &&
        (mp.dx !== 0 || mp.dy !== 0)
      ) {
        const halfW = player.colliderWidth * 0.5;
        player.x = Math.max(
          PLAYER_PHYSICS.BOUND_LEFT + halfW,
          Math.min(PLAYER_PHYSICS.BOUND_RIGHT - halfW, player.x + mp.dx)
        );
        player.y += mp.dy;
      }
    }
  }

  /**
   * Evaluates player collisions with player-designated puzzle pressure plates.
   * @param {number} dt
   */
  function updatePlayerPuzzleInteractions(dt) {
    const pz = engine.puzzles;
    const player = engine.player;
    if (!pz || !player) {
      return;
    }

    if (!player.climb) {
      findNearestPuzzleInteractable(player);
    } else {
      pz.nearbyInteractableId = null;
    }

    const playerBox = getPlayerCollider(player);

    for (let i = 0; i < pz.plates.length; i++) {
      const plate = pz.plates[i];
      const overlaps = rectsOverlap(playerBox, plate);
      plate.playerInside = overlaps;

      if (plate.ownerType !== "player") {
        // Player stepped onto a shadow-only pad -> show lock/echo guidance without activating it.
        if (overlaps && !plate.occupantInside) {
          const cond = checkPuzzleCondition(plate);
          if (!cond.met) {
            plate.lockFlash = 1;
            setPuzzleFeedback(cond.reason, "hazard", 2.2);
          }
        }
        continue;
      }

      if (overlaps) {
        const cond = checkPuzzleCondition(plate);
        if (!cond.met) {
          if (!plate.occupantInside) {
            plate.lockFlash = 1;
            setPuzzleFeedback(cond.reason, "hazard", 2.4);
          }
          plate.occupantInside = true;
          plate.active = false;
        } else {
          if (!plate.occupantInside && !plate.latched) {
            playSfx("interact");
            setPuzzleFeedback(`${plate.label} ENGAGED — LIFT ONLINE!`, "success", 2.4);
          }
          plate.occupantInside = true;
          plate.active = true;
          plate.latched = true;
          plate.charge = moveToward(plate.charge, 1, dt * 6);
        }
      } else {
        plate.occupantInside = false;
        plate.active = plate.latched;
        plate.charge = moveToward(plate.charge, plate.latched ? 0.85 : 0, dt * 3);
      }
    }
  }

  /**
   * Evaluates 3-second delayed shadow collisions with shadow-designated puzzle pads and nodes.
   * @param {number} dt
   */
  function updateShadowPuzzleInteractions(dt) {
    const pz = engine.puzzles;
    const shadow = engine.shadow;
    if (!pz || !shadow) {
      return;
    }

    const shadowBox = shadow.active ? getShadowCollider(shadow) : null;

    for (let i = 0; i < pz.plates.length; i++) {
      const plate = pz.plates[i];
      if (plate.ownerType !== "shadow") {
        continue;
      }

      const overlaps = Boolean(shadowBox && rectsOverlap(shadowBox, plate));
      if (overlaps) {
        const cond = checkPuzzleCondition(plate);
        if (!cond.met) {
          if (!plate.occupantInside) {
            plate.lockFlash = 1;
            setPuzzleFeedback(cond.reason, "hazard", 2.4);
          }
          plate.occupantInside = true;
          plate.active = false;
        } else {
          if (!plate.occupantInside && !plate.latched) {
            setPuzzleFeedback(
              `SHADOW POWERED ${plate.label} — EAST CONDUIT ONLINE!`,
              "success",
              2.6
            );
          }
          plate.occupantInside = true;
          plate.active = true;
          plate.latched = true;
          plate.holdTimer = plate.holdDuration;
          plate.charge = moveToward(plate.charge, 1, dt * 6);
        }
      } else {
        plate.occupantInside = false;
        if (plate.holdTimer > 0) {
          plate.holdTimer = Math.max(0, plate.holdTimer - dt);
        }
        plate.active = plate.holdTimer > 0 || plate.latched;
        plate.charge = moveToward(plate.charge, plate.latched ? 0.9 : 0, dt * 2.5);
      }
    }

    // Energize shadow-driven nodes automatically when their shadow pad condition is satisfied.
    for (let i = 0; i < pz.nodes.length; i++) {
      const node = pz.nodes[i];
      if (node.ownerType !== "shadow" || node.activated) {
        continue;
      }
      const cond = checkPuzzleCondition(node);
      if (cond.met) {
        activatePuzzleMechanism(node, "shadow");
      }
    }
  }

  /**
   * Marks an environmental puzzle stage complete and triggers visual feedback.
   * @param {object} stage
   */
  function completePuzzleStage(stage) {
    if (!stage || stage.solved) {
      return;
    }
    stage.solved = true;
    stage.completePulse = 1;
    playSfx("mechanism_solved");
    setPuzzleFeedback(`${stage.title} SOLVED!`, "success", 3.0);
  }

  /**
   * Checks whether a stage's configured requirements are currently satisfied.
   * @param {object} reqs
   * @returns {boolean}
   */
  function areStageRequirementsMet(reqs) {
    const pz = engine.puzzles;
    if (!pz || !reqs) {
      return false;
    }
    if (reqs.blueprintComplete && (!engine.blueprint || !engine.blueprint.isComplete)) {
      return false;
    }
    if (reqs.switchId) {
      const sw = findPuzzleItemById(pz.switches, reqs.switchId);
      if (!sw || !sw.activated) {
        return false;
      }
    }
    if (reqs.plateId) {
      const pl = findPuzzleItemById(pz.plates, reqs.plateId);
      if (!pl || (!pl.latched && !pl.active)) {
        return false;
      }
    }
    if (reqs.nodeId) {
      const nd = findPuzzleItemById(pz.nodes, reqs.nodeId);
      if (!nd || !nd.activated) {
        return false;
      }
    }
    if (reqs.shadowRelay) {
      if (!engine.shadowWorld || !engine.shadowWorld.relay || !engine.shadowWorld.relay.activated) {
        return false;
      }
    }
    return true;
  }

  /**
   * Evaluates completion rules across all level stages, moving platforms, exit portal, and pantographs.
   * @param {number} dt
   */
  function evaluateEnvironmentalPuzzleStages(dt) {
    const pz = engine.puzzles;
    if (!pz) {
      return;
    }

    for (let i = 0; i < pz.stages.length; i++) {
      const stage = pz.stages[i];
      if (!stage.solved && areStageRequirementsMet(stage.reqs)) {
        completePuzzleStage(stage);
      }
    }

    // Activate movable platforms belonging to solved stages.
    for (let i = 0; i < pz.movingPlatforms.length; i++) {
      const mp = pz.movingPlatforms[i];
      const stage = findPuzzleItemById(pz.stages, mp.stageId);
      mp.active = Boolean(stage && stage.solved);
    }

    // Synchronize pantograph harmonic boosts with puzzle / blueprint progress.
    const bpComplete = Boolean(engine.blueprint && engine.blueprint.isComplete);
    for (let i = 0; i < engine.pantographs.length; i++) {
      const pant = engine.pantographs[i];
      let boosted = bpComplete;
      if (!boosted) {
        for (let s = 0; s < pz.stages.length; s++) {
          const st = pz.stages[s];
          if (st.solved && st.pantographId === pant.id) {
            boosted = true;
            break;
          }
        }
      }
      pant.puzzleBoost = boosted;
    }

    // Count solved stages and unlock Exit Portal when all level objectives solve.
    let solved = 0;
    for (let i = 0; i < pz.stages.length; i++) {
      if (pz.stages[i].solved) {
        solved++;
      }
      if (pz.stages[i].completePulse > 0) {
        pz.stages[i].completePulse = Math.max(0, pz.stages[i].completePulse - dt * 0.75);
      }
    }
    pz.solvedCount = solved;

    if (solved === pz.stages.length && !pz.allSolved) {
      pz.allSolved = true;
      pz.convergencePulse = 1;
      setPuzzleFeedback("EXIT PORTAL UNLOCKED — ENTER TO COMPLETE LEVEL!", "success", 4.0);
    }
    if (pz.convergencePulse > 0) {
      pz.convergencePulse = Math.max(0, pz.convergencePulse - dt * 0.55);
    }

    if (engine.exitPortal) {
      engine.exitPortal.isOpen = Boolean(pz.allSolved);
      engine.exitPortal.openProgress = moveToward(
        engine.exitPortal.openProgress,
        engine.exitPortal.isOpen ? 1 : 0,
        dt * 2.5
      );
    }
  }

  /**
   * Main Phase 13 update pass combining player, shadow, animation, and stage condition checks.
   * @param {number} dt
   */
  function updateEnvironmentalPuzzles(dt) {
    const pz = engine.puzzles;
    if (!pz) {
      return;
    }
    if (engine.state.current === GAME_STATES.BOOT || engine.state.current === GAME_STATES.PAUSED) {
      return;
    }

    if (pz.feedbackTimer > 0) {
      pz.feedbackTimer = Math.max(0, pz.feedbackTimer - dt);
    }

    updatePlayerPuzzleInteractions(dt);
    updateShadowPuzzleInteractions(dt);
    evaluateEnvironmentalPuzzleStages(dt);

    // Smoothly animate switches, plates, and energy nodes.
    for (let i = 0; i < pz.switches.length; i++) {
      const sw = pz.switches[i];
      sw.animProgress = moveToward(sw.animProgress, sw.activated ? 1 : 0, dt * 4.5);
      sw.lockFlash = Math.max(0, sw.lockFlash - dt * 1.8);
    }
    for (let i = 0; i < pz.plates.length; i++) {
      pz.plates[i].lockFlash = Math.max(0, pz.plates[i].lockFlash - dt * 1.8);
    }
    for (let i = 0; i < pz.nodes.length; i++) {
      const node = pz.nodes[i];
      node.animProgress = moveToward(node.animProgress, node.activated ? 1 : 0, dt * 3.2);
      node.lockFlash = Math.max(0, node.lockFlash - dt * 1.8);
      node.pulse = Math.max(0, node.pulse - dt * 0.9);
    }
  }

  // ============================================================================
  // PHASE 17: POOLED ADVANCED VISUAL EFFECTS SYSTEM
  // ============================================================================

  /**
   * Pre-allocates a fixed-size reusable particle pool so bursts never allocate per frame.
   */
  function createVfxSystem() {
    const pool = new Array(VFX_LIMITS.MAX_POOL_SIZE);
    for (let i = 0; i < VFX_LIMITS.MAX_POOL_SIZE; i++) {
      pool[i] = {
        active: false,
        kind: "dust",
        color: "cyan",
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        gravity: 0,
        size: 2,
        maxRadius: 24,
        life: 0,
        maxLife: 0.4
      };
    }

    engine.vfx = {
      pool,
      cursor: 0,
      activeCount: 0,
      ambientStatusTimer: 0
    };
  }

  /**
   * Returns particle density multiplier for the active VFX quality mode.
   * @returns {number}
   */
  function getVfxDensityScale() {
    if (engine.vfxQuality === VFX_QUALITY.MINIMAL) {
      return 0;
    }
    if (engine.vfxQuality === VFX_QUALITY.REDUCED) {
      return 0.5;
    }
    return 1;
  }

  /**
   * Sets visual effects quality ("high", "reduced", or "minimal") for hardware scaling.
   * @param {string} mode
   */
  function setVfxQuality(mode) {
    if (mode !== VFX_QUALITY.HIGH && mode !== VFX_QUALITY.REDUCED && mode !== VFX_QUALITY.MINIMAL) {
      return;
    }
    engine.vfxQuality = mode;
    if (mode === VFX_QUALITY.MINIMAL && engine.vfx) {
      for (let i = 0; i < engine.vfx.pool.length; i++) {
        engine.vfx.pool[i].active = false;
      }
      engine.vfx.activeCount = 0;
    }
    setPuzzleFeedback(`VISUAL EFFECTS: ${mode.toUpperCase()}  [V]`, "info", 1.8);
  }

  /**
   * Cycles VFX quality mode cleanly via keyboard [V] or API.
   * @returns {string}
   */
  function toggleVfxQuality() {
    const next =
      engine.vfxQuality === VFX_QUALITY.HIGH
        ? VFX_QUALITY.REDUCED
        : engine.vfxQuality === VFX_QUALITY.REDUCED
          ? VFX_QUALITY.MINIMAL
          : VFX_QUALITY.HIGH;
    setVfxQuality(next);
    return next;
  }

  /**
   * Allocates a slot from the pre-allocated VFX pool without creating garbage objects.
   * @param {object} spec
   */
  function spawnVfxParticle(spec) {
    const vfx = engine.vfx;
    if (!vfx || getVfxDensityScale() === 0) {
      return;
    }

    let slot = null;
    for (let attempt = 0; attempt < vfx.pool.length; attempt++) {
      const idx = (vfx.cursor + attempt) % vfx.pool.length;
      if (!vfx.pool[idx].active) {
        slot = vfx.pool[idx];
        vfx.cursor = (idx + 1) % vfx.pool.length;
        break;
      }
    }
    if (!slot) {
      slot = vfx.pool[vfx.cursor];
      vfx.cursor = (vfx.cursor + 1) % vfx.pool.length;
    }

    slot.active = true;
    slot.kind = spec.kind || "spark";
    slot.color = spec.color || "cyan";
    slot.x = spec.x;
    slot.y = spec.y;
    slot.vx = spec.vx || 0;
    slot.vy = spec.vy || 0;
    slot.gravity = spec.gravity || 0;
    slot.size = spec.size || 2;
    slot.maxRadius = spec.maxRadius || 24;
    slot.life = 0;
    slot.maxLife = spec.maxLife || 0.4;
  }

  /**
   * Spawns a lightweight burst of dust or spark particles scaled by VFX quality.
   * @param {number} x
   * @param {number} y
   * @param {number} count
   * @param {object} opts
   */
  function spawnVfxBurst(x, y, count, opts) {
    const density = getVfxDensityScale();
    if (density === 0) {
      return;
    }
    const n = Math.max(1, Math.round(count * density));
    const speedMin = opts.speedMin || 28;
    const speedMax = opts.speedMax || 96;
    const upwardBias = opts.upwardBias || 0;

    for (let i = 0; i < n; i++) {
      const angle = opts.kind === "dust"
        ? -Math.PI * (0.15 + Math.random() * 0.7)
        : Math.random() * Math.PI * 2;
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      spawnVfxParticle({
        kind: opts.kind || "spark",
        color: opts.color || "cyan",
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 4,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - upwardBias,
        gravity: opts.gravity || 0,
        size: (opts.sizeMin || 1.6) + Math.random() * ((opts.sizeMax || 3) - (opts.sizeMin || 1.6)),
        life: 0,
        maxLife: (opts.lifeMin || 0.24) + Math.random() * ((opts.lifeMax || 0.48) - (opts.lifeMin || 0.24))
      });
    }
  }

  /**
   * Spawns an expanding glowing shock/completion ring at world coordinates (x, y).
   * @param {number} x
   * @param {number} y
   * @param {number} maxRadius
   * @param {"cyan"|"purple"|"orange"} color
   */
  function spawnVfxRing(x, y, maxRadius, color) {
    spawnVfxParticle({
      kind: "ring",
      color: color || "cyan",
      x,
      y,
      maxRadius: maxRadius || 32,
      maxLife: 0.42
    });
  }

  /**
   * Advances all active pooled VFX particles and retires expired slots cleanly.
   * @param {number} dt
   */
  function updateVfxSystem(dt) {
    const vfx = engine.vfx;
    if (!vfx) {
      return;
    }

    let count = 0;
    for (let i = 0; i < vfx.pool.length; i++) {
      const p = vfx.pool[i];
      if (!p.active) {
        continue;
      }
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      count++;
    }
    vfx.activeCount = count;
  }

  /**
   * Renders active pooled dust, spark, and expanding halo ring effects in world space.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderVfxSystem(ctx) {
    const vfx = engine.vfx;
    if (!vfx || vfx.activeCount === 0) {
      return;
    }

    ctx.save();
    for (let i = 0; i < vfx.pool.length; i++) {
      const p = vfx.pool[i];
      if (!p.active) {
        continue;
      }

      const t = p.life / p.maxLife;
      const alpha = Math.max(0, 1 - t);

      if (p.kind === "ring") {
        const radius = Math.max(2, p.maxRadius * t);
        ctx.strokeStyle =
          p.color === "purple"
            ? `rgba(186, 122, 255, ${0.72 * alpha})`
            : p.color === "orange"
              ? `rgba(255, 146, 68, ${0.72 * alpha})`
              : `rgba(116, 246, 255, ${0.76 * alpha})`;
        ctx.lineWidth = 2.4 * alpha + 0.6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === "dust") {
        const r = p.size * (0.75 + t * 0.65);
        ctx.fillStyle = `rgba(188, 214, 232, ${0.42 * alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle =
          p.color === "purple"
            ? `rgba(196, 138, 255, ${0.9 * alpha})`
            : p.color === "orange"
              ? `rgba(255, 166, 78, ${0.9 * alpha})`
              : `rgba(138, 246, 255, ${0.92 * alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.6, p.size * alpha), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // ============================================================================
  // PHASE 18: SOUND EFFECTS AND BACKGROUND MUSIC SYSTEM (WEB AUDIO API)
  // ============================================================================

  const AUDIO_LIMITS = Object.freeze({
    MAX_ACTIVE_VOICES: 12,
    LOOKAHEAD_SECONDS: 0.22
  });

  const SFX_COOLDOWNS_MS = Object.freeze({
    step: 220,
    pantograph_move: 185,
    lava_bubble: 1200,
    volcanic_ambience: 2600,
    ui_hover: 55,
    ui_click: 45,
    blueprint_node: 50,
    glass_shatter: 90,
    pantograph_activate: 240,
    shadow_hazard: 350
  });

  const MUSIC_TRACK_STEPS = Object.freeze({
    menu: { stepDuration: 0.56, length: 16 },
    gameplay: { stepDuration: 0.28, length: 16 },
    victory: { stepDuration: 0.34, length: 16 },
    gameover: { stepDuration: 0.62, length: 8 }
  });

  function clampUnit(value, fallback) {
    const num = Number(value);
    if (!Number.isFinite(num)) {
      return fallback;
    }
    return Math.min(1, Math.max(0, num));
  }

  function setAudioParamAt(param, value, time) {
    if (!param) {
      return;
    }
    if (typeof param.setValueAtTime === "function") {
      param.setValueAtTime(value, time);
    } else {
      param.value = value;
    }
  }

  function rampAudioParamExp(param, value, endTime) {
    if (!param) {
      return;
    }
    const safeVal = Math.max(0.0001, value);
    if (typeof param.exponentialRampToValueAtTime === "function") {
      param.exponentialRampToValueAtTime(safeVal, endTime);
    } else {
      param.value = safeVal;
    }
  }

  function smoothAudioParam(param, value, time, tau) {
    if (!param) {
      return;
    }
    if (typeof param.setTargetAtTime === "function") {
      param.setTargetAtTime(value, time, tau);
    } else if (typeof param.setValueAtTime === "function") {
      param.setValueAtTime(value, time);
    } else {
      param.value = value;
    }
  }

  /**
   * Loads saved audio preferences from localStorage safely.
   */
  function loadAudioSettings() {
    const settings = engine.audio.settings;
    try {
      const storage = typeof localStorage !== "undefined" ? localStorage : null;
      if (!storage) {
        return;
      }
      const raw = storage.getItem(AUDIO_STORAGE_KEY);
      if (!raw) {
        return;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") {
        return;
      }
      settings.masterVolume = clampUnit(parsed.masterVolume, 0.75);
      settings.musicVolume = clampUnit(parsed.musicVolume, 0.55);
      settings.sfxVolume = clampUnit(parsed.sfxVolume, 0.85);
      settings.muted = Boolean(parsed.muted);
    } catch (_) {
      // Ignore storage errors cleanly.
    }
  }

  /**
   * Persists current audio volume and mute settings to localStorage safely.
   */
  function saveAudioSettings() {
    try {
      const storage = typeof localStorage !== "undefined" ? localStorage : null;
      if (!storage) {
        return;
      }
      storage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(engine.audio.settings));
    } catch (_) {
      // Ignore quota/private-mode storage errors safely.
    }
  }

  /**
   * Synchronizes HTML Sound Settings sliders, values, mute button, and badge.
   */
  function syncAudioSettingsUi() {
    const ui = engine.ui;
    const s = engine.audio.settings;
    if (!ui) {
      return;
    }

    const masterPct = Math.round(s.masterVolume * 100);
    const musicPct = Math.round(s.musicVolume * 100);
    const sfxPct = Math.round(s.sfxVolume * 100);

    if (ui.audioMasterSlider) {
      ui.audioMasterSlider.value = String(masterPct);
    }
    if (ui.audioMusicSlider) {
      ui.audioMusicSlider.value = String(musicPct);
    }
    if (ui.audioSfxSlider) {
      ui.audioSfxSlider.value = String(sfxPct);
    }
    if (ui.audioMasterVal) {
      ui.audioMasterVal.textContent = `${masterPct}%`;
    }
    if (ui.audioMusicVal) {
      ui.audioMusicVal.textContent = `${musicPct}%`;
    }
    if (ui.audioSfxVal) {
      ui.audioSfxVal.textContent = `${sfxPct}%`;
    }
    if (ui.btnAudioMute) {
      ui.btnAudioMute.textContent = s.muted ? "Unmute Audio" : "Mute Audio";
    }
    if (ui.audioStatusBadge) {
      ui.audioStatusBadge.textContent = s.muted
        ? "AUDIO ENGINE · MUTED"
        : engine.audio.unlocked
          ? `AUDIO ENGINE · ACTIVE (${engine.audio.currentTrack.toUpperCase()})`
          : "AUDIO ENGINE · CLICK TO ENABLE";
    }
  }

  /**
   * Updates Web Audio gain buses immediately from settings and pause ducking state.
   */
  function applyAudioVolumes() {
    const audio = engine.audio;
    if (!audio.ctx || !audio.masterGain || !audio.musicGain || !audio.sfxGain) {
      return;
    }
    const now = audio.ctx.currentTime || 0;
    const s = audio.settings;
    const isPaused =
      engine.state.current === GAME_STATES.PAUSED ||
      (engine.state.current === GAME_STATES.AUDIO_SETTINGS &&
        audio.returnState === GAME_STATES.PAUSED);
    const masterGainVal = s.muted ? 0 : s.masterVolume;
    const musicDuck = isPaused ? 0.32 : 1;

    smoothAudioParam(audio.masterGain.gain, masterGainVal, now, 0.03);
    smoothAudioParam(audio.musicGain.gain, s.musicVolume * musicDuck, now, 0.06);
    smoothAudioParam(audio.sfxGain.gain, s.sfxVolume, now, 0.02);
  }

  /**
   * Creates or returns the shared Web Audio Context and master/music/sfx gain graph.
   * @returns {AudioContext|null}
   */
  function ensureAudioContext() {
    const audio = engine.audio;
    if (audio.ctx) {
      return audio.ctx;
    }
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) {
        return null;
      }
      const ctx = new AudioCtor();
      const masterGain = ctx.createGain();
      const musicGain = ctx.createGain();
      const sfxGain = ctx.createGain();

      musicGain.connect(masterGain);
      sfxGain.connect(masterGain);
      masterGain.connect(ctx.destination);

      audio.ctx = ctx;
      engine.audioCtx = ctx;
      audio.masterGain = masterGain;
      audio.musicGain = musicGain;
      audio.sfxGain = sfxGain;
      applyAudioVolumes();
      return ctx;
    } catch (_) {
      return null;
    }
  }

  /**
   * Unlocks Web Audio safely on a valid user gesture in compliance with browser autoplay policies.
   */
  function unlockAudio() {
    const audio = engine.audio;
    const ctx = ensureAudioContext();
    if (!ctx) {
      return false;
    }
    try {
      if (ctx.state === "suspended" && typeof ctx.resume === "function") {
        const res = ctx.resume();
        if (res && typeof res.catch === "function") {
          res.catch(() => {});
        }
      }
      if (!audio.unlocked) {
        audio.unlocked = true;
        syncMusicTrackToState();
      }
      syncAudioSettingsUi();
      return true;
    } catch (_) {
      return false;
    }
  }

  /**
   * Builds or returns a cached 0.4s noise buffer for volcanic ambience, shatter, and footsteps.
   * @param {AudioContext} ctx
   * @returns {AudioBuffer|null}
   */
  function getNoiseBuffer(ctx) {
    if (engine.audio.noiseBuffer) {
      return engine.audio.noiseBuffer;
    }
    try {
      const sampleRate = ctx.sampleRate || 44100;
      const length = Math.floor(sampleRate * 0.4);
      const buffer = ctx.createBuffer(1, length, sampleRate);
      if (buffer && typeof buffer.getChannelData === "function") {
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      }
      engine.audio.noiseBuffer = buffer;
      return buffer;
    } catch (_) {
      return null;
    }
  }

  /**
   * Updates audio preferences cleanly, applies volumes immediately, and persists to localStorage.
   * @param {object} partial
   */
  function setAudioSettings(partial) {
    if (!partial || typeof partial !== "object") {
      return;
    }
    const s = engine.audio.settings;
    if ("masterVolume" in partial) {
      s.masterVolume = clampUnit(partial.masterVolume, s.masterVolume);
    }
    if ("musicVolume" in partial) {
      s.musicVolume = clampUnit(partial.musicVolume, s.musicVolume);
    }
    if ("sfxVolume" in partial) {
      s.sfxVolume = clampUnit(partial.sfxVolume, s.sfxVolume);
    }
    if ("muted" in partial) {
      s.muted = Boolean(partial.muted);
    }
    applyAudioVolumes();
    saveAudioSettings();
    syncAudioSettingsUi();
  }

  /**
   * Toggles global audio mute/unmute state cleanly and persists the preference.
   * @returns {boolean} New mute state.
   */
  function toggleMute() {
    unlockAudio();
    const nextMuted = !engine.audio.settings.muted;
    setAudioSettings({ muted: nextMuted });
    if (!nextMuted) {
      playSfx("ui_click");
    }
    if (engine.state.current === GAME_STATES.PLAYING) {
      setPuzzleFeedback(nextMuted ? "AUDIO MUTED [M]" : "AUDIO UNMUTED [M]", "info", 1.6);
    }
    return nextMuted;
  }

  /**
   * Opens the Sound Settings overlay panel and remembers where Back should return.
   * @param {string} [returnState]
   */
  function openAudioSettings(returnState) {
    unlockAudio();
    engine.audio.returnState = returnState || engine.state.current || GAME_STATES.MENU;
    setState(GAME_STATES.AUDIO_SETTINGS);
    syncAudioSettingsUi();
  }

  /**
   * Tracks active scheduled audio voices to cap overlaps cleanly.
   * @param {number} nowSec
   * @param {number} durationSec
   * @returns {boolean}
   */
  function reserveAudioVoice(nowSec, durationSec) {
    const endTimes = engine.audio.voiceEndTimes;
    for (let i = endTimes.length - 1; i >= 0; i--) {
      if (endTimes[i] <= nowSec) {
        endTimes.splice(i, 1);
      }
    }
    if (endTimes.length >= AUDIO_LIMITS.MAX_ACTIVE_VOICES) {
      return false;
    }
    endTimes.push(nowSec + durationSec);
    return true;
  }

  /**
   * Emits a shaped oscillator voice connected to the requested Web Audio destination bus.
   */
  function spawnAudioTone(ctx, dest, opts) {
    const now = opts.when !== undefined ? opts.when : ctx.currentTime || 0;
    const dur = Math.max(0.03, opts.duration || 0.16);
    if (!opts.bypassLimit && !reserveAudioVoice(now, dur)) {
      return;
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = opts.wave || "sine";

    const fStart = Math.max(25, opts.freqStart || 440);
    const fEnd = Math.max(25, opts.freqEnd || fStart);
    setAudioParamAt(osc.frequency, fStart, now);
    if (fEnd !== fStart) {
      rampAudioParamExp(osc.frequency, fEnd, now + dur);
    }

    const attack = Math.min(dur * 0.45, opts.attack || 0.008);
    const peak = Math.max(0.001, opts.gain || 0.12);
    setAudioParamAt(gain.gain, 0.0001, now);
    if (typeof gain.gain.linearRampToValueAtTime === "function") {
      gain.gain.linearRampToValueAtTime(peak, now + attack);
    } else {
      setAudioParamAt(gain.gain, peak, now + attack);
    }
    rampAudioParamExp(gain.gain, 0.0001, now + dur);

    if (opts.filterFreq && typeof ctx.createBiquadFilter === "function") {
      const filter = ctx.createBiquadFilter();
      filter.type = opts.filterType || "lowpass";
      setAudioParamAt(filter.frequency, opts.filterFreq, now);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  /**
   * Emits a shaped filtered noise burst connected to the requested Web Audio destination bus.
   */
  function spawnAudioNoise(ctx, dest, opts) {
    const buffer = getNoiseBuffer(ctx);
    if (!buffer || typeof ctx.createBufferSource !== "function") {
      return;
    }
    const now = opts.when !== undefined ? opts.when : ctx.currentTime || 0;
    const dur = Math.max(0.03, opts.duration || 0.12);
    if (!opts.bypassLimit && !reserveAudioVoice(now, dur)) {
      return;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = typeof ctx.createBiquadFilter === "function" ? ctx.createBiquadFilter() : null;
    if (filter) {
      filter.type = opts.filterType || "bandpass";
      setAudioParamAt(filter.frequency, opts.filterFreq || 900, now);
      if (opts.q !== undefined && filter.Q) {
        setAudioParamAt(filter.Q, opts.q, now);
      }
    }

    const gain = ctx.createGain();
    const peak = Math.max(0.001, opts.gain || 0.08);
    setAudioParamAt(gain.gain, peak, now);
    rampAudioParamExp(gain.gain, 0.0001, now + dur);

    if (filter) {
      src.connect(filter);
      filter.connect(gain);
    } else {
      src.connect(gain);
    }
    gain.connect(dest);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  /**
   * Plays a procedural Phase 18 sound effect safely with rate-limiting and zero console errors.
   * Handles optional local audio path failures gracefully without disturbing gameplay.
   * @param {string} kind
   * @param {object} [opts]
   */
  function playSfx(kind, opts) {
    try {
      const audio = engine.audio;
      if (opts && opts.audioFile && !audio.missingFiles[opts.audioFile]) {
        if (typeof fetch !== "function") {
          audio.missingFiles[opts.audioFile] = true;
        }
      }
      if (!audio.unlocked && !(opts && opts.allowPreUnlock)) {
        return false;
      }
      const ctx = ensureAudioContext();
      if (!ctx || !audio.sfxGain || audio.settings.muted) {
        return false;
      }

      const nowMs = typeof performance !== "undefined" ? performance.now() : Date.now();
      const cooldown = SFX_COOLDOWNS_MS[kind] || 35;
      if (audio.cooldowns[kind] && nowMs - audio.cooldowns[kind] < cooldown) {
        return false;
      }
      audio.cooldowns[kind] = nowMs;

      const t = ctx.currentTime || 0;
      const dest = audio.sfxGain;
      const intensity = opts && typeof opts.intensity === "number" ? clampUnit(opts.intensity, 1) : 1;

      switch (kind) {
        case "jump":
          spawnAudioTone(ctx, dest, { wave: "triangle", freqStart: 190, freqEnd: 460, duration: 0.14, gain: 0.15 });
          spawnAudioNoise(ctx, dest, { filterType: "highpass", filterFreq: 1400, duration: 0.08, gain: 0.045 });
          break;
        case "land":
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 135, freqEnd: 52, duration: 0.14, gain: 0.14 * Math.max(0.45, intensity) });
          spawnAudioNoise(ctx, dest, { filterType: "lowpass", filterFreq: 520, duration: 0.09, gain: 0.08 * Math.max(0.45, intensity) });
          break;
        case "step":
          spawnAudioNoise(ctx, dest, { filterType: "bandpass", filterFreq: 680, q: 2.2, duration: 0.045, gain: 0.045 });
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 105, freqEnd: 68, duration: 0.05, gain: 0.04 });
          break;
        case "interact":
          spawnAudioTone(ctx, dest, { wave: "triangle", freqStart: 420, freqEnd: 690, duration: 0.1, gain: 0.13 });
          break;
        case "hurt":
        case "gameover":
          spawnAudioTone(ctx, dest, { wave: "sawtooth", freqStart: 240, freqEnd: 68, duration: 0.42, gain: 0.16, filterFreq: 780 });
          spawnAudioTone(ctx, dest, { wave: "triangle", freqStart: 180, freqEnd: 52, duration: 0.46, gain: 0.14, when: t + 0.05 });
          break;
        case "pantograph_grab":
          spawnAudioTone(ctx, dest, { wave: "square", freqStart: 220, freqEnd: 340, duration: 0.09, gain: 0.08, filterFreq: 1100 });
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 620, freqEnd: 880, duration: 0.11, gain: 0.1, when: t + 0.025 });
          break;
        case "pantograph_move":
          spawnAudioTone(ctx, dest, { wave: "triangle", freqStart: 165, freqEnd: 142, duration: 0.065, gain: 0.045, filterFreq: 640 });
          break;
        case "pantograph_activate":
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 392, freqEnd: 587, duration: 0.16, gain: 0.11 });
          spawnAudioTone(ctx, dest, { wave: "triangle", freqStart: 587, freqEnd: 784, duration: 0.18, gain: 0.08, when: t + 0.05 });
          break;
        case "mechanism_solved":
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 523.25, freqEnd: 523.25, duration: 0.18, gain: 0.14 });
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 659.25, freqEnd: 659.25, duration: 0.2, gain: 0.14, when: t + 0.07 });
          spawnAudioTone(ctx, dest, { wave: "triangle", freqStart: 783.99, freqEnd: 783.99, duration: 0.28, gain: 0.13, when: t + 0.14 });
          break;
        case "blueprint_project":
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 320, freqEnd: 960, duration: 0.2, gain: 0.11 });
          spawnAudioNoise(ctx, dest, { filterType: "bandpass", filterFreq: 1900, q: 3, duration: 0.14, gain: 0.04 });
          break;
        case "blueprint_node":
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 740, freqEnd: 1080, duration: 0.13, gain: 0.13 });
          break;
        case "blueprint_error":
          spawnAudioTone(ctx, dest, { wave: "sawtooth", freqStart: 220, freqEnd: 145, duration: 0.15, gain: 0.09, filterFreq: 700 });
          break;
        case "blueprint_complete":
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 440, freqEnd: 440, duration: 0.22, gain: 0.14 });
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 587.33, freqEnd: 587.33, duration: 0.24, gain: 0.14, when: t + 0.07 });
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 880, freqEnd: 880, duration: 0.34, gain: 0.15, when: t + 0.14 });
          break;
        case "shadow_appear":
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 293.66, freqEnd: 440, duration: 0.32, gain: 0.12 });
          spawnAudioTone(ctx, dest, { wave: "triangle", freqStart: 523.25, freqEnd: 659.25, duration: 0.3, gain: 0.09, when: t + 0.06 });
          break;
        case "shadow_mechanism":
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 349.23, freqEnd: 523.25, duration: 0.22, gain: 0.13 });
          spawnAudioTone(ctx, dest, { wave: "triangle", freqStart: 523.25, freqEnd: 698.46, duration: 0.24, gain: 0.11, when: t + 0.05 });
          break;
        case "shadow_hazard":
          spawnAudioNoise(ctx, dest, { filterType: "bandpass", filterFreq: 1150, q: 2.5, duration: 0.16, gain: 0.09 });
          spawnAudioTone(ctx, dest, { wave: "sawtooth", freqStart: 195, freqEnd: 120, duration: 0.18, gain: 0.09, filterFreq: 680 });
          break;
        case "glass_shatter":
          spawnAudioTone(ctx, dest, { wave: "triangle", freqStart: 1780, freqEnd: 620, duration: 0.19, gain: 0.12 });
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 2640, freqEnd: 980, duration: 0.15, gain: 0.1, when: t + 0.015 });
          spawnAudioNoise(ctx, dest, { filterType: "highpass", filterFreq: 2400, duration: 0.16, gain: 0.09 });
          break;
        case "lava_bubble":
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 110 + Math.random() * 65, freqEnd: 290 + Math.random() * 90, duration: 0.11, gain: 0.05 });
          break;
        case "volcanic_ambience":
          spawnAudioNoise(ctx, dest, { filterType: "lowpass", filterFreq: 260, duration: 0.36, gain: 0.045 });
          break;
        case "ui_hover":
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 780, freqEnd: 920, duration: 0.04, gain: 0.04 });
          break;
        case "ui_click":
          spawnAudioTone(ctx, dest, { wave: "triangle", freqStart: 520, freqEnd: 740, duration: 0.065, gain: 0.09 });
          break;
        case "ui_pause":
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 520, freqEnd: 330, duration: 0.14, gain: 0.11 });
          break;
        case "ui_resume":
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 350, freqEnd: 580, duration: 0.14, gain: 0.11 });
          break;
        case "level_complete":
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 440, freqEnd: 440, duration: 0.16, gain: 0.14 });
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 554.37, freqEnd: 554.37, duration: 0.18, gain: 0.14, when: t + 0.08 });
          spawnAudioTone(ctx, dest, { wave: "triangle", freqStart: 659.25, freqEnd: 659.25, duration: 0.24, gain: 0.15, when: t + 0.16 });
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 880, freqEnd: 880, duration: 0.38, gain: 0.16, when: t + 0.24 });
          break;
        case "victory_fanfare":
          spawnAudioTone(ctx, dest, { wave: "triangle", freqStart: 293.66, freqEnd: 293.66, duration: 0.26, gain: 0.15 });
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 440, freqEnd: 440, duration: 0.26, gain: 0.15, when: t + 0.1 });
          spawnAudioTone(ctx, dest, { wave: "sine", freqStart: 587.33, freqEnd: 587.33, duration: 0.3, gain: 0.16, when: t + 0.2 });
          spawnAudioTone(ctx, dest, { wave: "triangle", freqStart: 880, freqEnd: 880, duration: 0.52, gain: 0.17, when: t + 0.3 });
          break;
        default:
          break;
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  /**
   * Resolves which original atmospheric music track corresponds to the current game state.
   * @param {string} state
   * @returns {"menu"|"gameplay"|"victory"|"gameover"}
   */
  function resolveTargetMusicTrack(state) {
    if (
      state === GAME_STATES.PLAYING ||
      state === GAME_STATES.PAUSED ||
      (state === GAME_STATES.AUDIO_SETTINGS && engine.audio.returnState === GAME_STATES.PAUSED)
    ) {
      return "gameplay";
    }
    if (state === GAME_STATES.LEVEL_COMPLETE || state === GAME_STATES.VICTORY) {
      return "victory";
    }
    if (state === GAME_STATES.GAME_OVER) {
      return "gameover";
    }
    return "menu";
  }

  /**
   * Switches active music track without duplicating schedulers or overlapping streams.
   * @param {string} trackName
   */
  function setMusicTrack(trackName) {
    const audio = engine.audio;
    if (audio.currentTrack === trackName) {
      return;
    }
    audio.currentTrack = trackName;
    audio.stepIndex = 0;
    if (audio.ctx) {
      audio.nextNoteTime = (audio.ctx.currentTime || 0) + 0.04;
    }
    syncAudioSettingsUi();
  }

  /**
   * Synchronizes the background music track and pause attenuation to current engine state.
   */
  function syncMusicTrackToState() {
    const targetTrack = resolveTargetMusicTrack(engine.state.current);
    setMusicTrack(targetTrack);
    applyAudioVolumes();
  }

  /**
   * Schedules a single seamless step of original atmospheric music via Web Audio API.
   * @param {string} trackName
   * @param {number} stepIdx
   * @param {number} when
   */
  function scheduleMusicStep(trackName, stepIdx, when) {
    const audio = engine.audio;
    const ctx = audio.ctx;
    if (!ctx || !audio.musicGain) {
      return;
    }
    const dest = audio.musicGain;

    if (trackName === "menu") {
      const drones = [73.42, 0, 0, 0, 87.31, 0, 0, 0, 65.41, 0, 0, 0, 55.0, 0, 0, 0];
      const bells = [293.66, 0, 440, 0, 349.23, 0, 523.25, 0, 392.0, 0, 440, 0, 329.63, 0, 293.66, 0];
      if (drones[stepIdx]) {
        spawnAudioTone(ctx, dest, { wave: "triangle", freqStart: drones[stepIdx], duration: 1.9, attack: 0.25, gain: 0.075, filterFreq: 340, when, bypassLimit: true });
      }
      if (bells[stepIdx]) {
        spawnAudioTone(ctx, dest, { wave: "sine", freqStart: bells[stepIdx], duration: 0.72, attack: 0.03, gain: 0.048, when, bypassLimit: true });
      }
      return;
    }

    if (trackName === "gameplay") {
      const bass = [73.42, 0, 73.42, 0, 65.41, 0, 65.41, 0, 58.27, 0, 58.27, 0, 55.0, 0, 65.41, 0];
      const lead = [293.66, 349.23, 440, 349.23, 392.0, 440, 523.25, 440, 293.66, 392.0, 440, 523.25, 440, 392.0, 349.23, 329.63];
      if (bass[stepIdx]) {
        spawnAudioTone(ctx, dest, { wave: "sawtooth", freqStart: bass[stepIdx], duration: 0.34, attack: 0.02, gain: 0.055, filterFreq: 260, when, bypassLimit: true });
      }
      if (stepIdx % 2 === 0 && lead[stepIdx]) {
        spawnAudioTone(ctx, dest, { wave: "triangle", freqStart: lead[stepIdx], duration: 0.28, attack: 0.015, gain: 0.042, filterFreq: 1200, when, bypassLimit: true });
      }
      if (stepIdx % 4 === 2) {
        spawnAudioTone(ctx, dest, { wave: "sine", freqStart: lead[stepIdx] * 2, duration: 0.2, attack: 0.01, gain: 0.022, when, bypassLimit: true });
      }
      return;
    }

    if (trackName === "victory") {
      const roots = [146.83, 0, 0, 0, 174.61, 0, 0, 0, 196.0, 0, 0, 0, 220.0, 0, 0, 0];
      const arp = [293.66, 369.99, 440, 587.33, 349.23, 440, 523.25, 698.46, 392.0, 493.88, 587.33, 783.99, 440, 554.37, 659.25, 880];
      if (roots[stepIdx]) {
        spawnAudioTone(ctx, dest, { wave: "triangle", freqStart: roots[stepIdx], duration: 1.25, attack: 0.08, gain: 0.075, filterFreq: 520, when, bypassLimit: true });
      }
      if (arp[stepIdx]) {
        spawnAudioTone(ctx, dest, { wave: "sine", freqStart: arp[stepIdx], duration: 0.42, attack: 0.02, gain: 0.055, when, bypassLimit: true });
      }
      return;
    }

    if (trackName === "gameover") {
      const lowNotes = [65.41, 0, 58.27, 0, 55.0, 0, 49.0, 0];
      if (lowNotes[stepIdx]) {
        spawnAudioTone(ctx, dest, { wave: "triangle", freqStart: lowNotes[stepIdx], duration: 1.15, attack: 0.14, gain: 0.065, filterFreq: 240, when, bypassLimit: true });
      }
    }
  }

  /**
   * Advances seamless lookahead background music scheduling and subtle volcanic quarry ambience.
   * @param {number} dt
   */
  function updateAudioSystem(dt) {
    const audio = engine.audio;
    if (!audio.unlocked || !audio.ctx) {
      return;
    }
    const trackMeta = MUSIC_TRACK_STEPS[audio.currentTrack];
    if (trackMeta && !audio.settings.muted) {
      const now = audio.ctx.currentTime || 0;
      if (audio.nextNoteTime < now - 0.1) {
        audio.nextNoteTime = now;
      }
      let guard = 0;
      while (audio.nextNoteTime < now + AUDIO_LIMITS.LOOKAHEAD_SECONDS && guard < 4) {
        scheduleMusicStep(audio.currentTrack, audio.stepIndex, audio.nextNoteTime);
        audio.nextNoteTime += trackMeta.stepDuration;
        audio.stepIndex = (audio.stepIndex + 1) % trackMeta.length;
        guard++;
      }
    }

    if (engine.state.current === GAME_STATES.PLAYING) {
      audio.ambientTimer -= dt;
      if (audio.ambientTimer <= 0) {
        audio.ambientTimer = 1.8 + Math.random() * 2.4;
        playSfx(Math.random() < 0.65 ? "lava_bubble" : "volcanic_ambience");
      }
    }
  }

  // ============================================================================
  // PHASE 14: HUD STATE & UPDATE LOGIC
  // ============================================================================

  /**
   * Initializes smoothed transition state for all Phase 14 HUD panels.
   */
  function createHudState() {
    engine.hud = {
      blueprintProgressSmooth: 0,
      blueprintCompleteGlow: 0,
      shadowActiveSmooth: 0,
      shadowMechanismPulse: 0,
      shadowTriggerLabel: "STANDBY",
      hazardWarningPulse: 0,
      playerMotionSmooth: 0,
      puzzleProgressSmooth: 0,
      puzzleSolvedGlow: 0
    };
  }

  /**
   * Updates smooth HUD transition ratios and context indicators strictly from existing state.
   * @param {number} dt
   */
  function updateHud(dt) {
    const hud = engine.hud;
    if (!hud) {
      return;
    }

    const bp = engine.blueprint;
    if (bp) {
      const progress = getBlueprintProgress(bp);
      hud.blueprintProgressSmooth = moveToward(hud.blueprintProgressSmooth, progress.ratio, dt * 3.2);
      hud.blueprintCompleteGlow = moveToward(
        hud.blueprintCompleteGlow,
        bp.isComplete ? 1 : bp.isProjected ? 0.35 : 0,
        dt * 2.4
      );
    }

    const shadow = engine.shadow;
    const sw = engine.shadowWorld;
    const pz = engine.puzzles;

    if (shadow) {
      hud.shadowActiveSmooth = moveToward(hud.shadowActiveSmooth, shadow.active ? 1 : 0, dt * 3.0);
    }

    let shadowTriggered = false;
    let triggerLabel = "STANDBY";
    const eastPad = pz && findPuzzleItemById(pz.plates, "shadow-plate-east");
    if (eastPad && eastPad.active && eastPad.occupantInside) {
      shadowTriggered = true;
      triggerLabel = "EAST PAD CHARGED";
    } else if (sw && sw.relay && sw.relay.shadowInside) {
      shadowTriggered = true;
      triggerLabel = "VAULT RELAY SYNC";
    } else if (sw && sw.plate && sw.plate.active) {
      shadowTriggered = true;
      triggerLabel = "ECHO PLATE ACTIVE";
    } else if (sw && sw.gate && sw.gate.isOpen) {
      shadowTriggered = true;
      triggerLabel = "ECHO GATE OPEN";
    } else if (eastPad && eastPad.latched) {
      triggerLabel = "EAST CONDUIT ON";
    } else if (sw && sw.relay && sw.relay.activated) {
      triggerLabel = "VAULT RELAY ON";
    }

    hud.shadowTriggerLabel = triggerLabel;
    if (shadowTriggered) {
      hud.shadowMechanismPulse = moveToward(hud.shadowMechanismPulse, 1, dt * 5.0);
    } else {
      hud.shadowMechanismPulse = Math.max(0, hud.shadowMechanismPulse - dt * 1.4);
    }

    const player = engine.player;
    const standingGlass =
      player &&
      player.standingPlatformId &&
      engine.platforms.find((p) => p.id === player.standingPlatformId);
    const inThermalHazard = Boolean(sw && sw.activeHazardId);
    const onCrackingGlass = Boolean(standingGlass && standingGlass.state === "cracking");

    hud.hazardWarningPulse = moveToward(
      hud.hazardWarningPulse,
      inThermalHazard || onCrackingGlass ? 1 : 0,
      dt * 4.2
    );

    if (player) {
      const targetMotion = player.climb
        ? 1
        : Math.min(1, Math.hypot(player.vx, player.vy * 0.35) / PLAYER_PHYSICS.MAX_SPEED);
      hud.playerMotionSmooth = moveToward(hud.playerMotionSmooth, targetMotion, dt * 5.5);
    }

    if (pz) {
      const puzzleRatio = pz.stages.length > 0 ? pz.solvedCount / pz.stages.length : 0;
      hud.puzzleProgressSmooth = moveToward(hud.puzzleProgressSmooth, puzzleRatio, dt * 2.8);
      hud.puzzleSolvedGlow = moveToward(hud.puzzleSolvedGlow, pz.allSolved ? 1 : 0, dt * 2.2);
    }
  }

  // ============================================================================
  // PHASE 15: GAME STATES & OVERLAY CONTROLLER
  // ============================================================================

  /**
   * Formats elapsed gameplay seconds into mm:ss for Pause, Game Over, and Victory summaries.
   * @param {number} seconds
   * @returns {string}
   */
  function formatRunTime(seconds) {
    const safe = Math.max(0, Math.floor(seconds || 0));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  }

  /**
   * Loads saved level unlock progress from localStorage safely.
   */
  function loadProgress() {
    let unlocked = 1;
    let completed = [];
    try {
      if (typeof localStorage !== "undefined" && localStorage) {
        const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Number.isInteger(parsed.unlockedLevel)) {
            unlocked = Math.max(1, Math.min(LEVELS.length, parsed.unlockedLevel));
          }
          if (parsed && Array.isArray(parsed.completedLevels)) {
            completed = parsed.completedLevels.filter(
              (n) => Number.isInteger(n) && n >= 1 && n <= LEVELS.length
            );
          }
        }
      }
    } catch (_) {
      // Safe fallback when storage is unavailable.
    }
    engine.progress = {
      unlockedLevel: unlocked,
      completedLevels: completed
    };
  }

  /**
   * Persists unlocked and completed levels to localStorage safely.
   */
  function saveProgress() {
    try {
      if (typeof localStorage !== "undefined" && localStorage) {
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(engine.progress));
      }
    } catch (_) {
      // Ignore storage quota/sandbox restrictions cleanly.
    }
  }

  /**
   * Caches optional HTML overlay elements safely (no-op in headless canvas-only tests).
   */
  function cacheOverlayDom() {
    if (engine.ui) {
      return;
    }
    const screenMenu = document.getElementById("screen-menu");
    if (!screenMenu) {
      return;
    }
    engine.ui = {
      screenMenu,
      screenLevels: document.getElementById("screen-levels"),
      screenAudio: document.getElementById("screen-audio"),
      screenLevelComplete: document.getElementById("screen-level-complete"),
      screenPause: document.getElementById("screen-pause"),
      screenGameOver: document.getElementById("screen-gameover"),
      screenVictory: document.getElementById("screen-victory"),
      subMain: document.getElementById("menu-sub-main"),
      subInstructions: document.getElementById("menu-sub-instructions"),
      subCredits: document.getElementById("menu-sub-credits"),
      menuProgressBadge: document.getElementById("menu-progress-badge"),
      levelsProgressBadge: document.getElementById("levels-progress-badge"),
      levelCardsGrid: document.getElementById("level-cards-grid"),
      audioStatusBadge: document.getElementById("audio-status-badge"),
      audioMasterSlider: document.getElementById("audio-master-slider"),
      audioMusicSlider: document.getElementById("audio-music-slider"),
      audioSfxSlider: document.getElementById("audio-sfx-slider"),
      audioMasterVal: document.getElementById("audio-master-val"),
      audioMusicVal: document.getElementById("audio-music-val"),
      audioSfxVal: document.getElementById("audio-sfx-val"),
      completeBadge: document.getElementById("complete-badge"),
      completeHeading: document.getElementById("complete-heading"),
      completeUnlockNote: document.getElementById("complete-unlock-note"),
      completeStats: document.getElementById("complete-stats"),
      pauseLevel: document.getElementById("pause-level"),
      pauseStats: document.getElementById("pause-stats"),
      gameOverLevel: document.getElementById("gameover-level"),
      gameOverReason: document.getElementById("gameover-reason"),
      gameOverStats: document.getElementById("gameover-stats"),
      victoryLevel: document.getElementById("victory-level"),
      victoryMessage: document.getElementById("victory-message"),
      victoryStats: document.getElementById("victory-stats"),
      btnPlay: document.getElementById("btn-play"),
      btnLevelSelect: document.getElementById("btn-level-select"),
      btnAudioSettings: document.getElementById("btn-audio-settings"),
      btnInstructions: document.getElementById("btn-instructions"),
      btnCredits: document.getElementById("btn-credits"),
      btnInstructionsBack: document.getElementById("btn-instructions-back"),
      btnCreditsBack: document.getElementById("btn-credits-back"),
      btnLevelsBack: document.getElementById("btn-levels-back"),
      btnAudioMute: document.getElementById("btn-audio-mute"),
      btnAudioTest: document.getElementById("btn-audio-test"),
      btnAudioBack: document.getElementById("btn-audio-back"),
      btnContinue: document.getElementById("btn-continue"),
      btnCompleteReplay: document.getElementById("btn-complete-replay"),
      btnCompleteLevels: document.getElementById("btn-complete-levels"),
      btnCompleteMenu: document.getElementById("btn-complete-menu"),
      btnResume: document.getElementById("btn-resume"),
      btnPauseRestart: document.getElementById("btn-pause-restart"),
      btnPauseAudio: document.getElementById("btn-pause-audio"),
      btnPauseLevels: document.getElementById("btn-pause-levels"),
      btnPauseMenu: document.getElementById("btn-pause-menu"),
      btnRetry: document.getElementById("btn-retry"),
      btnGameOverLevels: document.getElementById("btn-gameover-levels"),
      btnGameOverMenu: document.getElementById("btn-gameover-menu"),
      btnVictoryRestart: document.getElementById("btn-victory-restart"),
      btnVictoryLevels: document.getElementById("btn-victory-levels"),
      btnVictoryMenu: document.getElementById("btn-victory-menu")
    };
  }

  /**
   * Renders the five level cards inside the Level Selection grid when running in a browser DOM.
   */
  function renderLevelSelectCards() {
    const ui = engine.ui;
    if (!ui || !ui.levelCardsGrid || typeof document.createElement !== "function") {
      return;
    }

    const grid = ui.levelCardsGrid;
    grid.innerHTML = "";

    for (let i = 0; i < LEVELS.length; i++) {
      const lvl = LEVELS[i];
      const isLocked = lvl.number > engine.progress.unlockedLevel;
      const isCompleted = engine.progress.completedLevels.includes(lvl.number);

      const card = document.createElement("button");
      card.type = "button";
      card.className = "level-card" +
        (isLocked ? " level-card--locked" : isCompleted ? " level-card--completed" : "");
      card.disabled = isLocked;
      card.dataset.levelNumber = String(lvl.number);

      const statusText = isLocked ? "LOCKED" : isCompleted ? "COMPLETED" : "UNLOCKED";
      const actionText = isLocked
        ? `Complete Level ${lvl.number - 1} to unlock`
        : isCompleted
          ? "Replay Chamber"
          : "Enter Chamber";

      card.innerHTML =
        `<div class="level-card__top">` +
          `<span class="level-card__num">LEVEL ${lvl.number} / ${LEVELS.length}</span>` +
          `<span class="level-card__status">${statusText}</span>` +
        `</div>` +
        `<div class="level-card__title">${lvl.name}</div>` +
        `<div class="level-card__diff">Difficulty: ${lvl.difficulty}</div>` +
        `<div class="level-card__action">${actionText}</div>`;

      if (!isLocked) {
        card.addEventListener("mouseenter", () => playSfx("ui_hover"));
        card.addEventListener("click", (event) => {
          unlockAudio();
          playSfx("ui_click");
          if (event && event.currentTarget && typeof event.currentTarget.blur === "function") {
            event.currentTarget.blur();
          }
          startLevel(lvl.number);
        });
      }

      grid.appendChild(card);
    }
  }

  /**
   * Toggles visibility of Main Menu sub-panels ("main", "instructions", "credits").
   * @param {"main"|"instructions"|"credits"} subscreen
   */
  function setMenuSubscreen(subscreen) {
    const valid = subscreen === "instructions" || subscreen === "credits" ? subscreen : "main";
    engine.menuSubscreen = valid;
    syncOverlayScreens();
  }

  /**
   * Synchronizes HTML overlay screen visibility and live status text with current engine state.
   */
  function syncOverlayScreens() {
    const ui = engine.ui;
    if (!ui) {
      return;
    }

    const cur = engine.state.current;
    const screenMap = [
      [ui.screenMenu, cur === GAME_STATES.MENU],
      [ui.screenLevels, cur === GAME_STATES.LEVEL_SELECT],
      [ui.screenAudio, cur === GAME_STATES.AUDIO_SETTINGS],
      [ui.screenLevelComplete, cur === GAME_STATES.LEVEL_COMPLETE],
      [ui.screenPause, cur === GAME_STATES.PAUSED],
      [ui.screenGameOver, cur === GAME_STATES.GAME_OVER],
      [ui.screenVictory, cur === GAME_STATES.VICTORY]
    ];

    for (let i = 0; i < screenMap.length; i++) {
      const el = screenMap[i][0];
      const active = screenMap[i][1];
      if (!el) {
        continue;
      }
      el.hidden = !active;
      if (el.classList) {
        el.classList.toggle("is-active", active);
      }
    }

    const subMap = [
      [ui.subMain, engine.menuSubscreen === "main"],
      [ui.subInstructions, engine.menuSubscreen === "instructions"],
      [ui.subCredits, engine.menuSubscreen === "credits"]
    ];
    for (let i = 0; i < subMap.length; i++) {
      const subEl = subMap[i][0];
      const shown = subMap[i][1];
      if (!subEl) {
        continue;
      }
      subEl.hidden = !shown;
      if (subEl.classList) {
        subEl.classList.toggle("is-visible", shown);
      }
    }

    if (cur === GAME_STATES.LEVEL_SELECT) {
      renderLevelSelectCards();
    }

    const level = getCurrentLevel();
    const solvedCount = engine.puzzles ? engine.puzzles.solvedCount : 0;
    const totalCount = engine.puzzles ? engine.puzzles.stages.length : 1;
    const bp = engine.blueprint ? getBlueprintProgress(engine.blueprint) : { completed: 0, total: 3 };
    const statsText = `Circuits Solved: ${solvedCount} / ${totalCount}  ·  Blueprint: ${bp.completed} / ${bp.total}  ·  Time: ${formatRunTime(engine.runElapsed)}`;

    if (ui.menuProgressBadge) {
      ui.menuProgressBadge.textContent = `PROGRESS · LEVEL ${engine.progress.unlockedLevel} / ${LEVELS.length} UNLOCKED`;
    }
    if (ui.levelsProgressBadge) {
      ui.levelsProgressBadge.textContent = `QUARRY EXPEDITION · LEVEL ${engine.progress.unlockedLevel} / ${LEVELS.length} UNLOCKED`;
    }
    if (ui.pauseLevel) {
      ui.pauseLevel.textContent = `LEVEL ${level.number} / ${LEVELS.length} · ${level.name}`;
    }
    if (ui.pauseStats) {
      ui.pauseStats.textContent = statsText;
    }
    if (ui.completeBadge) {
      ui.completeBadge.textContent = `LEVEL ${level.number} / ${LEVELS.length} COMPLETE`;
    }
    if (ui.completeHeading) {
      ui.completeHeading.textContent = level.name;
    }
    if (ui.completeUnlockNote) {
      const nextLvl = getLevelByNumber(Math.min(LEVELS.length, level.number + 1));
      ui.completeUnlockNote.textContent =
        level.number < LEVELS.length
          ? `Next Chamber Unlocked: Level ${nextLvl.number} — ${nextLvl.name}`
          : "All chambers unlocked!";
    }
    if (ui.completeStats) {
      ui.completeStats.textContent = statsText;
    }
    if (ui.gameOverLevel) {
      ui.gameOverLevel.textContent = `LEVEL ${level.number} / ${LEVELS.length} · ${level.name}`;
    }
    if (ui.gameOverReason) {
      ui.gameOverReason.textContent =
        engine.outcome.reason || "Consumed by volcanic quarry hazard.";
    }
    if (ui.gameOverStats) {
      ui.gameOverStats.textContent = statsText;
    }
    if (ui.victoryLevel) {
      ui.victoryLevel.textContent = `LEVEL ${LEVELS.length} / ${LEVELS.length} · THE OBSIDIAN CORE`;
    }
    if (ui.victoryMessage && engine.outcome.reason) {
      ui.victoryMessage.textContent = engine.outcome.reason;
    }
    if (ui.victoryStats) {
      ui.victoryStats.textContent = statsText;
    }
  }

  /**
   * Resets all interactive quarry entities cleanly for the current level without recreating loops/listeners.
   */
  function resetGameplaySession() {
    engine.totalTime = 0;
    engine.runElapsed = 0;
    engine.glassFragments = [];
    engine.glassSparks = [];
    engine.outcome = { type: null, reason: "", elapsedSeconds: 0 };

    createPlatforms();
    createPantographs();
    createBlueprint();
    createPlayer();
    createShadowReplay();
    createShadowInteractions();
    createEnvironmentalPuzzles();
    createHudState();
    createVfxSystem();
    resetInputState();
  }

  /**
   * Loads and starts a specific unlocked level without erasing existing unlock progress.
   * @param {number} levelNumber
   * @returns {boolean}
   */
  function startLevel(levelNumber) {
    const num = Number(levelNumber);
    if (!Number.isInteger(num) || num < 1 || num > LEVELS.length) {
      return false;
    }
    if (num > engine.progress.unlockedLevel) {
      return false;
    }
    engine.currentLevelNumber = num;
    resetGameplaySession();
    setState(GAME_STATES.PLAYING);
    return true;
  }

  function startNewGame() {
    const targetLevel =
      engine.currentLevelNumber >= 1 && engine.currentLevelNumber <= engine.progress.unlockedLevel
        ? engine.currentLevelNumber
        : engine.progress.unlockedLevel;
    startLevel(targetLevel);
  }

  function openLevelSelect(returnState) {
    engine.levelSelectReturnState = returnState || engine.state.current || GAME_STATES.MENU;
    setState(GAME_STATES.LEVEL_SELECT);
  }

  function continueToNextLevel() {
    const nextLevel = Math.min(LEVELS.length, engine.currentLevelNumber + 1);
    startLevel(nextLevel);
  }

  function pauseGame() {
    if (engine.state.current === GAME_STATES.PLAYING) {
      setState(GAME_STATES.PAUSED);
    }
  }

  function resumeGame() {
    if (engine.state.current === GAME_STATES.PAUSED) {
      setState(GAME_STATES.PLAYING);
    }
  }

  function restartGame() {
    resetGameplaySession();
    setState(GAME_STATES.PLAYING);
  }

  function retryGame() {
    resetGameplaySession();
    setState(GAME_STATES.PLAYING);
  }

  function returnToMainMenu() {
    resetGameplaySession();
    setState(GAME_STATES.MENU);
  }

  /**
   * Marks the active level completed, unlocks the next chamber, persists progress, and opens Complete/Victory screen.
   */
  function completeCurrentLevel() {
    const lvlNum = engine.currentLevelNumber;
    if (!engine.progress.completedLevels.includes(lvlNum)) {
      engine.progress.completedLevels.push(lvlNum);
    }
    if (lvlNum < LEVELS.length && engine.progress.unlockedLevel < lvlNum + 1) {
      engine.progress.unlockedLevel = lvlNum + 1;
    }
    saveProgress();

    if (lvlNum >= LEVELS.length) {
      engine.outcome = {
        type: "victory",
        reason: "All Obsidian Pantograph chambers converged across time and glass!",
        elapsedSeconds: engine.runElapsed
      };
      setState(GAME_STATES.VICTORY);
    } else {
      engine.outcome = {
        type: "level_complete",
        reason: `${getCurrentLevel().name} cleared!`,
        elapsedSeconds: engine.runElapsed
      };
      setState(GAME_STATES.LEVEL_COMPLETE);
    }
  }

  /**
   * Registers click listeners for Menu, Level Select, Level Complete, Pause, Game Over, and Victory buttons once.
   */
  function setupOverlayListeners() {
    cacheOverlayDom();
    const ui = engine.ui;
    if (!ui) {
      return;
    }

    function bind(btn, handler) {
      if (!btn) {
        return;
      }
      btn.addEventListener("mouseenter", () => playSfx("ui_hover"));
      btn.addEventListener("click", (event) => {
        unlockAudio();
        playSfx("ui_click");
        if (event && event.currentTarget && typeof event.currentTarget.blur === "function") {
          event.currentTarget.blur();
        }
        handler();
      });
    }

    function bindSlider(slider, key) {
      if (!slider) {
        return;
      }
      slider.addEventListener("input", () => {
        const nextVal = Number(slider.value) / 100;
        unlockAudio();
        setAudioSettings({ [key]: nextVal });
      });
    }

    bind(ui.btnPlay, startNewGame);
    bind(ui.btnLevelSelect, () => openLevelSelect(GAME_STATES.MENU));
    bind(ui.btnAudioSettings, () => openAudioSettings(GAME_STATES.MENU));
    bind(ui.btnInstructions, () => setMenuSubscreen("instructions"));
    bind(ui.btnCredits, () => setMenuSubscreen("credits"));
    bind(ui.btnInstructionsBack, () => setMenuSubscreen("main"));
    bind(ui.btnCreditsBack, () => setMenuSubscreen("main"));
    bind(ui.btnLevelsBack, () => setState(engine.levelSelectReturnState || GAME_STATES.MENU));
    bind(ui.btnAudioMute, () => toggleMute());
    bind(ui.btnAudioTest, () => {
      unlockAudio();
      playSfx("mechanism_solved", { allowPreUnlock: true });
    });
    bind(ui.btnAudioBack, () => setState(engine.audio.returnState || GAME_STATES.MENU));
    bindSlider(ui.audioMasterSlider, "masterVolume");
    bindSlider(ui.audioMusicSlider, "musicVolume");
    bindSlider(ui.audioSfxSlider, "sfxVolume");
    bind(ui.btnContinue, continueToNextLevel);
    bind(ui.btnCompleteReplay, restartGame);
    bind(ui.btnCompleteLevels, () => openLevelSelect(GAME_STATES.MENU));
    bind(ui.btnCompleteMenu, returnToMainMenu);
    bind(ui.btnResume, resumeGame);
    bind(ui.btnPauseRestart, restartGame);
    bind(ui.btnPauseAudio, () => openAudioSettings(GAME_STATES.PAUSED));
    bind(ui.btnPauseLevels, () => openLevelSelect(GAME_STATES.PAUSED));
    bind(ui.btnPauseMenu, returnToMainMenu);
    bind(ui.btnRetry, retryGame);
    bind(ui.btnGameOverLevels, () => openLevelSelect(GAME_STATES.MENU));
    bind(ui.btnGameOverMenu, returnToMainMenu);
    bind(ui.btnVictoryRestart, restartGame);
    bind(ui.btnVictoryLevels, () => openLevelSelect(GAME_STATES.MENU));
    bind(ui.btnVictoryMenu, returnToMainMenu);
  }

  /**
   * Evaluates win (unlocked exit portal reached) and loss (lava vent fall / echo collapse) conditions.
   */
  function evaluateGameOutcome() {
    if (engine.state.current !== GAME_STATES.PLAYING) {
      return;
    }

    const player = engine.player;
    if (player && engine.exitPortal && engine.exitPortal.isOpen) {
      const playerBox = getPlayerCollider(player);
      engine.exitPortal.nearby = rectsOverlap(playerBox, engine.exitPortal);
      if (engine.exitPortal.nearby) {
        completeCurrentLevel();
        return;
      }
    }

    const hazards = getCurrentLevel().shadowHazards || [];
    if (player && !player.climb) {
      const playerBox = getPlayerCollider(player);
      for (let i = 0; i < hazards.length; i++) {
        const hz = hazards[i];
        const magmaPool = {
          x: hz.x + 6,
          y: PLAYER_PHYSICS.WORLD_GROUND_Y - 14,
          w: hz.w - 12,
          h: 16
        };
        if (rectsOverlap(playerBox, magmaPool)) {
          engine.outcome = {
            type: "game_over",
            reason: `Explorer fell into the ${hz.label} magma basin.`,
            elapsedSeconds: engine.runElapsed
          };
          setState(GAME_STATES.GAME_OVER);
          return;
        }
      }
    }

    if (engine.shadowWorld && engine.shadowWorld.stability <= 0) {
      engine.outcome = {
        type: "game_over",
        reason: "Shadow Echo stability collapsed inside volcanic fissure hazards.",
        elapsedSeconds: engine.runElapsed
      };
      setState(GAME_STATES.GAME_OVER);
    }
  }

  /**
   * Initializes canvas, saved progression, listeners, initial state, and starts the single main loop.
   */
  function init() {
    if (engine.initialized) {
      return;
    }
    engine.canvas = document.getElementById("game-canvas");
    if (!engine.canvas) {
      return;
    }

    engine.ctx = engine.canvas.getContext("2d");
    if (!engine.ctx) {
      return;
    }

    engine.initialized = true;
    loadProgress();
    loadAudioSettings();
    engine.currentLevelNumber = 1;
    resizeCanvas();
    createPlatforms();
    createAtmosphericParticles();
    createPantographs();
    createBlueprint();
    createPlayer();
    createShadowReplay();
    createShadowInteractions();
    createEnvironmentalPuzzles();
    createHudState();
    createVfxSystem();
    setupInputListeners();

    setState(GAME_STATES.MENU);
    syncAudioSettingsUi();
    engine.lastTimestamp = performance.now();
    if (engine.rafId !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(engine.rafId);
    }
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
    updateAudioSystem(dt);
    render();

    engine.rafId = requestAnimationFrame(gameLoop);
  }

  /**
   * Updates ambient atmosphere and active gameplay systems strictly according to game state.
   * @param {number} dt - Delta time in seconds.
   */
  function update(dt) {
    if (engine.state.current === GAME_STATES.BOOT || engine.state.current === GAME_STATES.PAUSED) {
      return;
    }

    engine.state.elapsed += dt;

    for (let i = 0; i < engine.embers.length; i++) {
      const ember = engine.embers[i];
      ember.yRatio -= ember.speedY * dt;
      ember.driftPhase += ember.driftSpeed * dt;

      if (ember.yRatio < -0.05) {
        ember.yRatio = 1.04;
        ember.xRatio = Math.random();
      }
    }

    for (let i = 0; i < engine.sparks.length; i++) {
      const spark = engine.sparks[i];
      spark.life += dt;
      if (spark.life >= spark.maxLife) {
        resetSpark(spark, false);
        continue;
      }

      spark.vx += Math.sin(engine.totalTime * 4.5 + i) * 24 * dt;
      spark.vy += 32 * dt;
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
    }

    for (let i = 0; i < engine.ashMotes.length; i++) {
      const mote = engine.ashMotes[i];
      mote.phase += dt * 1.4;
      mote.x += mote.vx * dt;
      mote.y += (mote.vy + Math.sin(mote.phase) * 5) * dt;

      if (mote.x > CONFIG.WORLD_WIDTH + 20) {
        mote.x = -20;
        mote.y = Math.random() * (CONFIG.WORLD_HEIGHT * 0.85);
      }
    }

    for (let i = 0; i < engine.glints.length; i++) {
      engine.glints[i].phase += engine.glints[i].speed * dt;
    }

    // Freeze all gameplay entities and timers behind Menu, Game Over, and Victory screens.
    if (engine.state.current !== GAME_STATES.PLAYING) {
      return;
    }

    engine.totalTime += dt;
    engine.runElapsed += dt;

    updatePantographs(dt);
    updateMovingPlatformsMotion(dt);
    updatePlayer(dt);
    updateShadowReplay(dt);
    updateShadowInteractions(dt);
    updateGlassSystem(dt);
    updateBlueprint(dt);
    updateEnvironmentalPuzzles(dt);
    updateVfxSystem(dt);
    updateHud(dt);
    evaluateGameOutcome();
  }

  /**
   * Draws the deep volcanic sky gradient and rising molten horizon glow.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   */
  /**
   * Caches viewport- and level-dependent static Canvas gradients to eliminate per-frame allocations.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   * @returns {object}
   */
  function ensureRenderCache(ctx, width, height) {
    const levelNumber = engine.currentLevelNumber;
    const cache = engine.renderCache;
    if (
      cache &&
      cache.ctx === ctx &&
      cache.width === width &&
      cache.height === height &&
      cache.levelNumber === levelNumber
    ) {
      return cache;
    }

    const levelTheme = getCurrentLevel().theme || {};
    const mistRgb = levelTheme.mistColor || "46, 168, 224";

    const skyGradient = ctx.createLinearGradient(0, 0, 0, height);
    skyGradient.addColorStop(0, PALETTE.skyTop);
    skyGradient.addColorStop(0.55, PALETTE.skyMid);
    skyGradient.addColorStop(1, PALETTE.skyHorizon);

    const upperMist = ctx.createRadialGradient(
      width * 0.5,
      height * 0.14,
      10,
      width * 0.5,
      height * 0.2,
      Math.max(width, height) * 0.55
    );
    upperMist.addColorStop(0, `rgba(${mistRgb}, 0.075)`);
    upperMist.addColorStop(1, "rgba(10, 12, 20, 0)");

    const farGrad = ctx.createLinearGradient(0, height * 0.26, 0, height * 0.9);
    farGrad.addColorStop(0, "#121320");
    farGrad.addColorStop(0.65, PALETTE.farMountain);
    farGrad.addColorStop(1, "#1e1112");

    const midGrad = ctx.createLinearGradient(0, height * 0.5, 0, height);
    midGrad.addColorStop(0, "#151420");
    midGrad.addColorStop(0.7, "#110e15");
    midGrad.addColorStop(1, "#26120e");

    const rays = [
      { xTop: 0.22, widthTop: 0.06, skew: 0.14, alpha: 0.035 },
      { xTop: 0.52, widthTop: 0.09, skew: 0.1, alpha: 0.045 },
      { xTop: 0.78, widthTop: 0.05, skew: -0.1, alpha: 0.03 }
    ];
    const rayGrads = [];
    for (let i = 0; i < rays.length; i++) {
      const ray = rays[i];
      const topX = width * ray.xTop;
      const botX = topX + width * ray.skew;
      const g = ctx.createLinearGradient(topX, 0, botX, height * 0.8);
      g.addColorStop(0, `rgba(92, 214, 255, ${ray.alpha})`);
      g.addColorStop(0.7, `rgba(56, 178, 224, ${ray.alpha * 0.35})`);
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      rayGrads.push(g);
    }

    const pillarSpecs = [
      { x: 170, w: 68, top: 280 },
      { x: 422, w: 58, top: 470 },
      { x: 802, w: 58, top: 470 },
      { x: 1042, w: 68, top: 280 }
    ];
    const pillarGrads = [];
    for (let i = 0; i < pillarSpecs.length; i++) {
      const p = pillarSpecs[i];
      const pg = ctx.createLinearGradient(p.x, p.top, p.x, 680);
      pg.addColorStop(0, "#14131d");
      pg.addColorStop(0.75, "#0d0c14");
      pg.addColorStop(1, "#24110c");
      pillarGrads.push(pg);
    }

    const vignetteGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      Math.min(width, height) * 0.28,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.78
    );
    vignetteGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignetteGrad.addColorStop(1, "rgba(4, 4, 8, 0.68)");

    engine.renderCache = {
      ctx,
      width,
      height,
      levelNumber,
      skyGradient,
      upperMist,
      farGrad,
      midGrad,
      rays,
      rayGrads,
      pillarSpecs,
      pillarGrads,
      vignetteGrad
    };
    return engine.renderCache;
  }

  function renderSkyAndGlow(ctx, width, height) {
    const cache = ensureRenderCache(ctx, width, height);
    ctx.fillStyle = cache.skyGradient;
    ctx.fillRect(0, 0, width, height);

    const levelTheme = getCurrentLevel().theme || {};
    const glowRgb = levelTheme.lavaGlow || "255, 118, 36";
    const midRgb = levelTheme.lavaMid || "214, 62, 18";
    const pulse = 0.88 + Math.sin(engine.totalTime * 1.25) * 0.12;
    const lavaGlow = ctx.createRadialGradient(
      width * 0.5,
      height * 1.03,
      width * 0.04,
      width * 0.5,
      height * 0.98,
      Math.max(width, height) * 0.74
    );
    lavaGlow.addColorStop(0, `rgba(${glowRgb}, ${0.34 * pulse})`);
    lavaGlow.addColorStop(0.42, `rgba(${midRgb}, ${0.16 * pulse})`);
    lavaGlow.addColorStop(1, "rgba(8, 7, 12, 0)");
    ctx.fillStyle = lavaGlow;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = cache.upperMist;
    ctx.fillRect(0, 0, width, height);
  }

  /**
   * Draws layered jagged volcanic mountain silhouettes across the full width.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   */
  function renderMountains(ctx, width, height) {
    const cache = ensureRenderCache(ctx, width, height);
    const playerOffset = engine.player ? engine.player.x - CONFIG.WORLD_WIDTH * 0.5 : 0;
    const parallaxFactor = engine.vfxQuality === VFX_QUALITY.MINIMAL ? 0 : 1;
    const farShift = -playerOffset * 0.018 * parallaxFactor;
    const midShift = -playerOffset * 0.036 * parallaxFactor;

    const farPeaks = [
      [-0.08, 0.58], [0.08, 0.44], [0.17, 0.52], [0.27, 0.34], [0.36, 0.47],
      [0.48, 0.31], [0.58, 0.45], [0.69, 0.29], [0.79, 0.46], [0.89, 0.37],
      [0.96, 0.48], [1.08, 0.42]
    ];

    ctx.fillStyle = cache.farGrad;

    ctx.beginPath();
    ctx.moveTo(-80, height);
    for (let i = 0; i < farPeaks.length; i++) {
      ctx.lineTo(farPeaks[i][0] * width + farShift, farPeaks[i][1] * height);
    }
    ctx.lineTo(width + 80, height);
    ctx.closePath();
    ctx.fill();

    // Subtle cyan rim-light along distant mountain ridges.
    ctx.strokeStyle = "rgba(74, 186, 232, 0.14)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < farPeaks.length; i++) {
      const px = farPeaks[i][0] * width + farShift;
      const py = farPeaks[i][1] * height;
      if (i === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.stroke();

    const midRidges = [
      [-0.08, 0.68], [0.06, 0.59], [0.15, 0.67], [0.24, 0.54], [0.33, 0.64],
      [0.44, 0.58], [0.54, 0.66], [0.64, 0.55], [0.75, 0.63], [0.85, 0.52],
      [0.94, 0.61], [1.08, 0.56]
    ];

    ctx.fillStyle = cache.midGrad;

    ctx.beginPath();
    ctx.moveTo(-80, height);
    for (let i = 0; i < midRidges.length; i++) {
      ctx.lineTo(midRidges[i][0] * width + midShift, midRidges[i][1] * height);
    }
    ctx.lineTo(width + 80, height);
    ctx.closePath();
    ctx.fill();
  }

  /**
   * Draws soft diagonal cavern skylight shafts and drifting heat haze ribbons.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   */
  function renderCavernRays(ctx, width, height) {
    const cache = ensureRenderCache(ctx, width, height);
    ctx.save();
    for (let i = 0; i < cache.rays.length; i++) {
      const ray = cache.rays[i];
      const topX = width * ray.xTop;
      const topW = width * ray.widthTop;
      const botX = topX + width * ray.skew;
      const botW = topW * 2.2;

      ctx.fillStyle = cache.rayGrads[i];
      ctx.beginPath();
      ctx.moveTo(topX, 0);
      ctx.lineTo(topX + topW, 0);
      ctx.lineTo(botX + botW, height * 0.85);
      ctx.lineTo(botX - botW * 0.2, height * 0.85);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * Draws stepped basalt quarry walls, framing rock pillars, and glowing cliff veins.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderQuarryBackdropWalls(ctx) {
    // Left stepped quarry cliff face extending far off-screen for wide viewports.
    ctx.fillStyle = PALETTE.quarryRock;
    ctx.beginPath();
    ctx.moveTo(-400, -120);
    ctx.lineTo(132, -120);
    ctx.lineTo(116, 128);
    ctx.lineTo(86, 204);
    ctx.lineTo(104, 342);
    ctx.lineTo(66, 466);
    ctx.lineTo(94, 594);
    ctx.lineTo(144, 690);
    ctx.lineTo(-400, 690);
    ctx.closePath();
    ctx.fill();

    // Right stepped quarry cliff face extending far off-screen for wide viewports.
    ctx.beginPath();
    ctx.moveTo(CONFIG.WORLD_WIDTH + 400, -120);
    ctx.lineTo(1148, -120);
    ctx.lineTo(1164, 128);
    ctx.lineTo(1194, 204);
    ctx.lineTo(1176, 342);
    ctx.lineTo(1214, 466);
    ctx.lineTo(1186, 594);
    ctx.lineTo(1136, 690);
    ctx.lineTo(CONFIG.WORLD_WIDTH + 400, 690);
    ctx.closePath();
    ctx.fill();

    // Subtle interior quarry basalt pillars behind platforms for puzzle-platformer depth.
    const cache = engine.renderCache;
    const pillars = cache
      ? cache.pillarSpecs
      : [
          { x: 170, w: 68, top: 280 },
          { x: 422, w: 58, top: 470 },
          { x: 802, w: 58, top: 470 },
          { x: 1042, w: 68, top: 280 }
        ];

    for (let i = 0; i < pillars.length; i++) {
      const p = pillars[i];
      ctx.fillStyle = cache ? cache.pillarGrads[i] : "#111018";
      ctx.fillRect(p.x, p.top, p.w, 680 - p.top);

      ctx.strokeStyle = "rgba(68, 200, 240, 0.1)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.x, p.top);
      ctx.lineTo(p.x, 660);
      ctx.moveTo(p.x + p.w, p.top);
      ctx.lineTo(p.x + p.w, 660);
      ctx.stroke();
    }

    // Glowing magma seams etched into the quarry rock pillars.
    for (let i = 0; i < CLIFF_VEINS.length; i++) {
      const vein = CLIFF_VEINS[i];
      const glowPulse = 0.55 + 0.45 * Math.sin(engine.totalTime * 1.9 + vein.phase);

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = `rgba(255, 92, 24, ${0.32 * glowPulse})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      for (let j = 0; j < vein.points.length; j++) {
        const pt = vein.points[j];
        if (j === 0) {
          ctx.moveTo(pt[0], pt[1]);
        } else {
          ctx.lineTo(pt[0], pt[1]);
        }
      }
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 198, 92, ${0.65 * glowPulse})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }
  }

  /**
   * Draws glowing lava fissures nestled in the gaps between obsidian platforms.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderLavaFissures(ctx) {
    const fissures = getCurrentLevel().lavaFissures || LAVA_FISSURES;
    for (let i = 0; i < fissures.length; i++) {
      const fissure = fissures[i];
      const pulse = 0.78 + 0.22 * Math.sin(engine.totalTime * 2.6 + fissure.phase);
      const midY = (fissure.topY + fissure.bottomY) * 0.5;
      const halfW = fissure.width * 0.5;

      // Basalt crater rim housing the fissure.
      ctx.fillStyle = "#0b0a10";
      ctx.beginPath();
      ctx.moveTo(fissure.x - halfW * 1.9, fissure.bottomY);
      ctx.lineTo(fissure.x - halfW * 1.25, fissure.topY + 14);
      ctx.lineTo(fissure.x - halfW * 0.4, fissure.topY - 6);
      ctx.lineTo(fissure.x + halfW * 0.4, fissure.topY - 6);
      ctx.lineTo(fissure.x + halfW * 1.25, fissure.topY + 14);
      ctx.lineTo(fissure.x + halfW * 1.9, fissure.bottomY);
      ctx.closePath();
      ctx.fill();

      // Soft radial heat aura around the fissure opening.
      const aura = ctx.createRadialGradient(
        fissure.x,
        midY,
        4,
        fissure.x,
        midY,
        fissure.width * 3.1
      );
      aura.addColorStop(0, `rgba(255, 110, 28, ${0.42 * pulse})`);
      aura.addColorStop(0.5, `rgba(220, 56, 14, ${0.18 * pulse})`);
      aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = aura;
      ctx.fillRect(
        fissure.x - fissure.width * 3.2,
        fissure.topY - 64,
        fissure.width * 6.4,
        fissure.bottomY - fissure.topY + 80
      );

      // Outer molten lava channel.
      const channelGrad = ctx.createLinearGradient(0, fissure.topY, 0, fissure.bottomY);
      channelGrad.addColorStop(0, `rgba(255, 122, 32, ${0.85 * pulse})`);
      channelGrad.addColorStop(0.5, "#ff5c18");
      channelGrad.addColorStop(1, "#ff9e2c");

      ctx.fillStyle = channelGrad;
      ctx.beginPath();
      ctx.moveTo(fissure.x - 2, fissure.topY);
      ctx.quadraticCurveTo(
        fissure.x + fissure.bend - halfW * 0.7,
        midY,
        fissure.x - halfW * 0.9,
        fissure.bottomY
      );
      ctx.lineTo(fissure.x + halfW * 0.9, fissure.bottomY);
      ctx.quadraticCurveTo(
        fissure.x + fissure.bend + halfW * 0.7,
        midY,
        fissure.x + 2,
        fissure.topY
      );
      ctx.closePath();
      ctx.fill();

      // White-hot inner core filament.
      ctx.fillStyle = `rgba(255, 240, 179, ${0.86 * pulse})`;
      ctx.beginPath();
      ctx.moveTo(fissure.x, fissure.topY + 12);
      ctx.quadraticCurveTo(
        fissure.x + fissure.bend - halfW * 0.22,
        midY,
        fissure.x - halfW * 0.3,
        fissure.bottomY
      );
      ctx.lineTo(fissure.x + halfW * 0.3, fissure.bottomY);
      ctx.quadraticCurveTo(
        fissure.x + fissure.bend + halfW * 0.22,
        midY,
        fissure.x,
        fissure.topY + 12
      );
      ctx.closePath();
      ctx.fill();
    }
  }

  /**
   * Builds and traces the jagged vitric polygon path for a single obsidian platform.
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} p
   */
  function tracePlatformPolygon(ctx, p) {
    const b = p.bevel;
    ctx.beginPath();
    ctx.moveTo(p.x + b, p.y);
    ctx.lineTo(p.x + p.w - b, p.y);
    ctx.lineTo(p.x + p.w, p.y + b);
    ctx.lineTo(p.x + p.w - b * 0.45, p.y + p.h * 0.72);
    ctx.lineTo(p.x + p.w - b * 1.1, p.y + p.h);

    for (let i = p.underJags.length - 1; i >= 0; i--) {
      const jagX = p.x + p.w * p.underJags[i];
      const jagY = p.y + p.h + (i % 2 === 0 ? 11 : 5);
      ctx.lineTo(jagX, jagY);
    }

    ctx.lineTo(p.x + b * 1.1, p.y + p.h);
    ctx.lineTo(p.x + b * 0.45, p.y + p.h * 0.72);
    ctx.lineTo(p.x, p.y + b);
    ctx.closePath();
  }

  /**
   * Draws progressive glowing fracture lines across a cracking fragile glass platform.
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} p
   */
  function renderPlatformCracks(ctx, p) {
    if (!p.fragile || !p.cracks || p.crackProgress <= 0.01) {
      return;
    }

    const stress = Math.min(1, p.crackProgress);
    const r = Math.round(132 + stress * 123);
    const g = Math.round(238 - stress * 72);
    const b = Math.round(255 - stress * 175);

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (stress > 0.55 && engine.vfxQuality !== VFX_QUALITY.MINIMAL) {
      const bloomPulse = 0.72 + 0.28 * Math.sin(engine.totalTime * 18);
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(stress - 0.5) * 0.24 * bloomPulse})`;
      ctx.fillRect(p.x + 2, p.y + 1, p.w - 4, p.h - 2);
    }
    for (let i = 0; i < p.cracks.length; i++) {
      const crack = p.cracks[i];
      if (stress < crack.threshold) {
        continue;
      }

      const localProgress = Math.min(1, (stress - crack.threshold) / 0.28);
      const pts = crack.points;
      if (stress > 0.55 && engine.vfxQuality !== VFX_QUALITY.MINIMAL) {
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.22 * localProgress})`;
        ctx.lineWidth = 4.2 + stress * 1.4;
        ctx.beginPath();
        for (let k = 0; k < pts.length; k++) {
          const px = p.x + pts[k][0] * p.w;
          const py = p.y + pts[k][1] * p.h;
          if (k === 0) {
            ctx.moveTo(px, py);
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.stroke();
      }
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.55 + localProgress * 0.4})`;
      ctx.lineWidth = 1.6 + stress * 0.9;
      ctx.beginPath();
      ctx.moveTo(p.x + pts[0][0], p.y + pts[0][1]);
      for (let k = 1; k < pts.length; k++) {
        const prev = pts[k - 1];
        const curr = pts[k];
        const segT = k === pts.length - 1 ? localProgress : 1;
        ctx.lineTo(
          p.x + prev[0] + (curr[0] - prev[0]) * segT,
          p.y + prev[1] + (curr[1] - prev[1]) * segT
        );
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * Draws a single volcanic-glass obsidian platform (solid or fragile crystalline glass)
   * with conchoidal facets, specular glass sheen, cyan-blue top rim, and crack effects.
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} p
   */
  function renderSinglePlatform(ctx, p) {
    if (p.state === "shattered") {
      return;
    }

    const jitterX = p.state === "cracking" ? Math.sin(p.shakePhase) * (1.4 * p.crackProgress) : 0;
    const jitterY = p.state === "cracking" ? Math.cos(p.shakePhase * 1.3) * (0.9 * p.crackProgress) : 0;

    ctx.save();
    ctx.translate(jitterX, jitterY);

    // Soft cast shadow underneath the platform.
    ctx.fillStyle = p.fragile ? "rgba(6, 16, 28, 0.45)" : "rgba(3, 3, 6, 0.65)";
    ctx.fillRect(p.x + 8, p.y + p.h - 2, p.w - 16, 12);

    // Base obsidian or translucent fragile crystalline body fill.
    tracePlatformPolygon(ctx, p);
    const bodyGrad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h + 10);
    if (p.fragile) {
      bodyGrad.addColorStop(0, "rgba(38, 86, 124, 0.82)");
      bodyGrad.addColorStop(0.5, "rgba(18, 42, 68, 0.84)");
      bodyGrad.addColorStop(1, "rgba(10, 22, 38, 0.88)");
    } else {
      bodyGrad.addColorStop(0, PALETTE.obsidianTop);
      bodyGrad.addColorStop(0.45, PALETTE.obsidianMid);
      bodyGrad.addColorStop(1, PALETTE.obsidianDeep);
    }
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // Clip internal glass facets and diagonal vitric reflections inside the silhouette.
    ctx.save();
    tracePlatformPolygon(ctx, p);
    ctx.clip();

    // Internal angular glass fracture facets.
    for (let i = 0; i < p.facets.length; i++) {
      const f = p.facets[i];
      ctx.fillStyle = p.fragile
        ? (i % 2 === 0 ? "rgba(128, 236, 255, 0.22)" : "rgba(44, 126, 178, 0.28)")
        : (i % 2 === 0 ? "rgba(54, 178, 224, 0.11)" : "rgba(18, 22, 36, 0.55)");
      ctx.beginPath();
      ctx.moveTo(p.x + f[0] * p.w, p.y + f[1] * p.h);
      ctx.lineTo(p.x + f[2] * p.w, p.y + f[3] * p.h);
      ctx.lineTo(p.x + f[4] * p.w, p.y + f[5] * p.h);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = p.fragile ? "rgba(164, 244, 255, 0.42)" : "rgba(120, 226, 255, 0.18)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Diagonal glassy specular bands across the obsidian surface.
    const sheenGrad = ctx.createLinearGradient(p.x, p.y, p.x + p.w * 0.7, p.y + p.h);
    sheenGrad.addColorStop(0, "rgba(130, 232, 255, 0)");
    sheenGrad.addColorStop(0.44, p.fragile ? "rgba(170, 246, 255, 0.18)" : "rgba(130, 232, 255, 0.08)");
    sheenGrad.addColorStop(0.5, p.fragile ? "rgba(232, 252, 255, 0.34)" : "rgba(210, 248, 255, 0.16)");
    sheenGrad.addColorStop(0.56, p.fragile ? "rgba(170, 246, 255, 0.12)" : "rgba(130, 232, 255, 0.05)");
    sheenGrad.addColorStop(1, "rgba(130, 232, 255, 0)");
    ctx.fillStyle = sheenGrad;
    ctx.fillRect(p.x, p.y, p.w, p.h + 12);

    // Subtle cleavage plane diamond markings distinguishing fragile glass.
    if (p.fragile) {
      ctx.strokeStyle = "rgba(156, 242, 255, 0.34)";
      ctx.lineWidth = 1;
      for (let d = 0.25; d <= 0.76; d += 0.25) {
        const dx = p.x + p.w * d;
        const dy = p.y + p.h * 0.48;
        ctx.beginPath();
        ctx.moveTo(dx, dy - 7);
        ctx.lineTo(dx + 7, dy);
        ctx.lineTo(dx, dy + 7);
        ctx.lineTo(dx - 7, dy);
        ctx.closePath();
        ctx.stroke();
      }
      renderPlatformCracks(ctx, p);
    }

    // Subtle warm molten underglow reflected onto the lower fractured edge.
    const lavaBounce = ctx.createLinearGradient(0, p.y + p.h * 0.45, 0, p.y + p.h + 10);
    lavaBounce.addColorStop(0, "rgba(255, 92, 24, 0)");
    lavaBounce.addColorStop(1, "rgba(255, 102, 28, 0.28)");
    ctx.fillStyle = lavaBounce;
    ctx.fillRect(p.x, p.y + p.h * 0.45, p.w, p.h * 0.65 + 10);

    ctx.restore();

    // Outer vitric outline.
    tracePlatformPolygon(ctx, p);
    ctx.strokeStyle = p.fragile ? "rgba(104, 224, 255, 0.65)" : "rgba(12, 14, 22, 0.9)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Crisp cyan-blue (or stress-amber when cracking) bevel highlight along top surface.
    const topGlow = ctx.createLinearGradient(p.x, 0, p.x + p.w, 0);
    if (p.fragile && p.state === "cracking") {
      topGlow.addColorStop(0, "rgba(255, 168, 72, 0.55)");
      topGlow.addColorStop(0.5, "#ffe4a8");
      topGlow.addColorStop(1, "rgba(255, 168, 72, 0.55)");
    } else if (p.fragile) {
      topGlow.addColorStop(0, "rgba(116, 238, 255, 0.5)");
      topGlow.addColorStop(0.5, "#d8fbff");
      topGlow.addColorStop(1, "rgba(116, 238, 255, 0.5)");
    } else {
      topGlow.addColorStop(0, "rgba(56, 198, 244, 0.25)");
      topGlow.addColorStop(0.5, PALETTE.cyanGlow);
      topGlow.addColorStop(1, "rgba(56, 198, 244, 0.25)");
    }

    ctx.strokeStyle = topGlow;
    ctx.lineWidth = p.fragile ? 2.5 : 2.2;
    ctx.beginPath();
    ctx.moveTo(p.x + p.bevel * 0.3, p.y + 4);
    ctx.lineTo(p.x + p.bevel, p.y + 1);
    ctx.lineTo(p.x + p.w - p.bevel, p.y + 1);
    ctx.lineTo(p.x + p.w - p.bevel * 0.3, p.y + 4);
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Draws all intact and cracking obsidian quarry platforms.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderObsidianPlatforms(ctx) {
    const sourcePlatforms = engine.platforms.length > 0 ? engine.platforms : QUARRY_PLATFORMS;
    for (let i = 0; i < sourcePlatforms.length; i++) {
      renderSinglePlatform(ctx, sourcePlatforms[i]);
    }
  }

  /**
   * Draws the undulating molten lava basin along the quarry floor.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} leftX - Leftmost visible world X.
   * @param {number} rightX - Rightmost visible world X.
   * @param {number} bottomY - Bottommost visible world Y.
   */
  function renderLavaBasin(ctx, leftX, rightX, bottomY) {
    const surfaceBaseY = 666;
    const step = 28;
    const t = engine.totalTime;

    // Heat shimmer glow just above the lava surface.
    const surfaceAura = ctx.createLinearGradient(0, surfaceBaseY - 78, 0, surfaceBaseY + 20);
    surfaceAura.addColorStop(0, "rgba(255, 92, 24, 0)");
    surfaceAura.addColorStop(0.65, "rgba(255, 98, 26, 0.18)");
    surfaceAura.addColorStop(1, "rgba(255, 138, 42, 0.42)");
    ctx.fillStyle = surfaceAura;
    ctx.fillRect(leftX, surfaceBaseY - 78, rightX - leftX, 98);

    // Molten lava body.
    const lavaGrad = ctx.createLinearGradient(0, surfaceBaseY - 6, 0, Math.max(bottomY, surfaceBaseY + 70));
    lavaGrad.addColorStop(0, PALETTE.lavaCore);
    lavaGrad.addColorStop(0.14, PALETTE.lavaBright);
    lavaGrad.addColorStop(0.55, PALETTE.lavaDeep);
    lavaGrad.addColorStop(1, "#7b1d07");

    ctx.fillStyle = lavaGrad;
    ctx.beginPath();
    ctx.moveTo(leftX, Math.max(bottomY, surfaceBaseY + 80));
    for (let x = leftX; x <= rightX + step; x += step) {
      const wave =
        Math.sin(x * 0.02 + t * 2.1) * 3.5 +
        Math.cos(x * 0.045 - t * 1.4) * 2;
      ctx.lineTo(x, surfaceBaseY + wave);
    }
    ctx.lineTo(rightX + step, Math.max(bottomY, surfaceBaseY + 80));
    ctx.closePath();
    ctx.fill();

    // Bright surface meniscus line.
    ctx.strokeStyle = "rgba(255, 243, 196, 0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = leftX; x <= rightX + step; x += step) {
      const wave =
        Math.sin(x * 0.02 + t * 2.1) * 3.5 +
        Math.cos(x * 0.045 - t * 1.4) * 2;
      if (x === leftX) {
        ctx.moveTo(x, surfaceBaseY + wave);
      } else {
        ctx.lineTo(x, surfaceBaseY + wave);
      }
    }
    ctx.stroke();

    // Slowly drifting dark cooled-slag crust islands on the magma surface.
    ctx.fillStyle = PALETTE.lavaCrust;
    for (let i = 0; i < 6; i++) {
      const crustX = ((i * 230 + t * 14) % (CONFIG.WORLD_WIDTH + 160)) - 80;
      const crustY = surfaceBaseY + 9 + Math.sin(crustX * 0.02 + t * 2) * 2;
      const crustW = 42 + (i % 3) * 22;
      ctx.beginPath();
      ctx.ellipse(crustX, crustY, crustW * 0.5, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle rising heat distortion ribbons above magma (never obscuring platforms).
    if (engine.vfxQuality !== VFX_QUALITY.MINIMAL) {
      const ribbonCount = engine.vfxQuality === VFX_QUALITY.REDUCED ? 2 : 3;
      ctx.save();
      ctx.lineWidth = 1.3;
      for (let r = 0; r < ribbonCount; r++) {
        const yOffset = surfaceBaseY - 14 - r * 14;
        const alpha = 0.075 - r * 0.018;
        ctx.strokeStyle = `rgba(255, 168, 92, ${alpha})`;
        ctx.beginPath();
        for (let x = leftX; x <= rightX + 36; x += 36) {
          const shimmer =
            Math.sin(x * 0.024 + t * 3.1 + r * 1.7) * 3.2 +
            Math.cos(x * 0.015 - t * 2.2) * 1.5;
          if (x === leftX) {
            ctx.moveTo(x, yOffset + shimmer);
          } else {
            ctx.lineTo(x, yOffset + shimmer);
          }
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  /**
   * Draws world-space fissure sparks, ash motes, and vitric edge glints.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderWorldParticles(ctx) {
    const density = getVfxDensityScale();
    const sparkLimit = Math.ceil(engine.sparks.length * density);
    const moteLimit = Math.ceil(engine.ashMotes.length * density);

    // Rising hot sparks from fissures and magma sea.
    for (let i = 0; i < sparkLimit; i++) {
      const spark = engine.sparks[i];
      const progress = spark.life / spark.maxLife;
      const alpha = Math.sin(progress * Math.PI);
      if (alpha <= 0.02) {
        continue;
      }

      const color = spark.hueShift > 0.45
        ? `rgba(255, 212, 110, ${alpha * 0.92})`
        : `rgba(255, 118, 36, ${alpha * 0.88})`;

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(spark.x, spark.y, spark.size * (1 - progress * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }

    // Drifting cavern ash and subtle cyan glass dust motes.
    for (let i = 0; i < moteLimit; i++) {
      const mote = engine.ashMotes[i];
      const flicker = 0.45 + 0.55 * Math.sin(mote.phase);
      ctx.fillStyle = mote.isCyan
        ? `rgba(92, 216, 255, ${0.28 * flicker})`
        : `rgba(218, 208, 200, ${0.18 * flicker})`;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Periodic star-like glints on intact obsidian platform top edges.
    for (let i = 0; i < engine.glints.length; i++) {
      const glint = engine.glints[i];
      const host = glint.hostPlatform;
      if (host && host.state === "shattered") {
        continue;
      }
      const wave = Math.max(0, Math.sin(glint.phase));
      const intensity = Math.pow(wave, 8);
      if (intensity < 0.05) {
        continue;
      }

      const len = glint.size * intensity;
      ctx.strokeStyle = `rgba(176, 244, 255, ${0.85 * intensity})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(glint.x - len, glint.y);
      ctx.lineTo(glint.x + len, glint.y);
      ctx.moveTo(glint.x, glint.y - len * 0.7);
      ctx.lineTo(glint.x, glint.y + len * 0.7);
      ctx.stroke();
    }
  }

  /**
   * Draws full-screen drifting embers across the entire viewport.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   */
  function renderViewportEmbers(ctx, width, height) {
    const emberLimit = Math.ceil(engine.embers.length * getVfxDensityScale());
    for (let i = 0; i < emberLimit; i++) {
      const ember = engine.embers[i];
      const x = ember.xRatio * width + Math.sin(ember.driftPhase) * 16;
      const y = ember.yRatio * height;
      const flicker = 0.65 + 0.35 * Math.sin(engine.totalTime * 3 + ember.driftPhase);

      ctx.fillStyle = `rgba(255, 138, 48, ${ember.alpha * flicker})`;
      ctx.beginPath();
      ctx.arc(x, y, ember.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Computes current animation offsets for the player from anim and velocity state.
   * Centralized here so future movement/jump states can drive body parts cleanly.
   * @param {object} player
   * @returns {object}
   */
  function getPlayerPose(player) {
    const anim = player.anim;
    const breath = Math.sin(anim.breathPhase);
    const blinkCurve = Math.sin(anim.blinkProgress * Math.PI);
    const stride = anim.stride;
    const walkSin = Math.sin(anim.walkPhase);
    const walkCos = Math.cos(anim.walkPhase);
    const walkBounce = -Math.abs(walkSin) * 2.2 * stride;
    const isAirborne = !player.onGround;

    const isClimbing = Boolean(player.climb);

    let legFrontX = walkSin * 5.2 * stride;
    let legRearX = -walkSin * 5.2 * stride;
    let legFrontY = -Math.max(0, -walkCos) * 3.2 * stride;
    let legRearY = -Math.max(0, walkCos) * 3.2 * stride;
    let bodyTilt = 0.075 * stride;
    let cloakSway = Math.sin(anim.timer * 1.85) * 2.4 * (1 - stride) -
      (6.5 + Math.sin(anim.walkPhase * 2) * 1.8) * stride;
    let armY = Math.sin(anim.breathPhase + 0.4) * 1.05 * (1 - stride) + walkBounce * 0.6;
    let armSwingX = -walkSin * 3 * stride;

    if (isClimbing) {
      const climbSin = Math.sin(anim.climbPhase);
      const climbCos = Math.cos(anim.climbPhase);
      legFrontX = 2.2 + climbSin * 2.4;
      legRearX = -2.2 - climbSin * 2.4;
      legFrontY = -2.6 + Math.max(0, climbCos) * 2.8;
      legRearY = -2.6 + Math.max(0, -climbCos) * 2.8;
      bodyTilt = 0;
      cloakSway = -3.8 + Math.sin(anim.timer * 2.2) * 1.6;
      armY = -7.5 + climbSin * 4.2;
      armSwingX = 2.6;
    } else if (isAirborne) {
      const airRatio = Math.max(-1, Math.min(1, player.vy / 550));
      legFrontX = 2.5;
      legRearX = -3.2;
      legFrontY = player.vy < 0 ? -3.2 : -1.2;
      legRearY = player.vy < 0 ? -1.4 : -3.4;
      bodyTilt = airRatio * 0.06;
      cloakSway = player.vy < 0 ? -4.5 : -9.5;
      armY = player.vy < 0 ? -2.2 : 1.4;
      armSwingX = player.vy < 0 ? 1.8 : -1.5;
    }

    const heightAboveGround = Math.max(0, player.shadowY - player.y);

    return {
      isClimbing,
      climbTilt: anim.climbTilt,
      climbPhase: anim.climbPhase,
      breathY: breath * 1.35 * (1 - stride * 0.65) * (isClimbing ? 0.45 : 1) + walkBounce,
      headBobY:
        Math.sin(anim.breathPhase - 0.5) * 1.15 * (1 - stride * 0.5) * (isClimbing ? 0.4 : 1) +
        walkBounce * 0.75,
      cloakSway,
      armY,
      armSwingX,
      bodyTilt,
      legFrontX,
      legRearX,
      legFrontY,
      legRearY,
      heightAboveGround,
      shadowScale: Math.max(0.45, 1 - heightAboveGround / 220),
      shadowAlpha: Math.max(0.22, 1 - heightAboveGround / 180),
      glow: anim.glowPulse,
      visorScaleY: Math.max(0.22, 1 - blinkCurve * 0.78)
    };
  }

  /**
   * Draws the contact shadow and subtle vitric reflection on the ground beneath a character.
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} pose
   * @param {object} theme
   */
  function renderPlayerGroundShadow(ctx, pose, theme) {
    ctx.save();
    ctx.translate(0, pose.heightAboveGround);
    ctx.scale(pose.shadowScale, pose.shadowScale);

    const shadowGrad = ctx.createRadialGradient(0, 1, 2, 0, 1, 20);
    shadowGrad.addColorStop(0, `rgba(2, 3, 6, ${0.78 * pose.shadowAlpha})`);
    shadowGrad.addColorStop(0.6, `rgba(2, 3, 6, ${0.35 * pose.shadowAlpha})`);
    shadowGrad.addColorStop(1, "rgba(2, 3, 6, 0)");
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(0, 1, 20, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const groundGlow = ctx.createRadialGradient(0, 0, 1, 0, 0, 15);
    groundGlow.addColorStop(0, `rgba(${theme.groundGlow}, ${0.28 * pose.glow * pose.shadowAlpha})`);
    groundGlow.addColorStop(1, `rgba(${theme.groundGlow}, 0)`);
    ctx.fillStyle = groundGlow;
    ctx.beginPath();
    ctx.ellipse(0, 0.5, 15, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /**
   * Draws the surveyor's compact drafting satchel and crossed linkage pins.
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} pose
   * @param {object} theme
   */
  function renderPlayerPack(ctx, pose, theme) {
    const by = pose.breathY * 0.8;
    ctx.save();

    // Small crossed linkage rods extending from the drafting pack.
    ctx.strokeStyle = theme.brass;
    ctx.lineWidth = 1.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-10, -34 + by);
    ctx.lineTo(-16, -44 + by);
    ctx.moveTo(-15, -36 + by);
    ctx.lineTo(-7, -43 + by);
    ctx.stroke();

    // Glowing calibration node at linkage pivot.
    ctx.fillStyle = `rgba(${theme.groundGlow}, ${0.85 * pose.glow})`;
    ctx.beginPath();
    ctx.arc(-12, -39.5 + by, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Satchel housing.
    ctx.fillStyle = theme.packFill;
    ctx.strokeStyle = theme.packStroke;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-14, -34 + by, 8, 15, 2.5);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Draws the character's armored boots with idle stance, walking stride, or climbing pose.
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} pose
   * @param {object} theme
   */
  function renderPlayerLegs(ctx, pose, theme) {
    ctx.save();

    // Rear leg.
    ctx.save();
    ctx.translate(pose.legRearX, pose.legRearY);
    ctx.fillStyle = theme.bootRear;
    ctx.beginPath();
    ctx.moveTo(-7, -15);
    ctx.lineTo(-1, -15);
    ctx.lineTo(-1, -2);
    ctx.lineTo(-9, -1);
    ctx.lineTo(-9, -5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Front leg with subtle rim trim.
    ctx.save();
    ctx.translate(pose.legFrontX, pose.legFrontY);
    const legGrad = ctx.createLinearGradient(0, -15, 0, 0);
    legGrad.addColorStop(0, theme.bootFrontTop);
    legGrad.addColorStop(1, theme.bootFrontBottom);
    ctx.fillStyle = legGrad;
    ctx.beginPath();
    ctx.moveTo(1, -15);
    ctx.lineTo(7, -15);
    ctx.lineTo(10, -1);
    ctx.lineTo(1, -1);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = theme.rimCool;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(2.5, -5.5);
    ctx.lineTo(7.5, -5.5);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  /**
   * Draws the dark explorer tunic, utility belt, flowing obsidian cloak, and glowing details.
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} pose
   * @param {object} theme
   */
  function renderPlayerTorsoAndCloak(ctx, pose, theme) {
    const by = pose.breathY;
    const sway = pose.cloakSway;

    ctx.save();

    // Inner dark explorer tunic.
    const suitGrad = ctx.createLinearGradient(-8, -36 + by, 8, -14 + by);
    suitGrad.addColorStop(0, theme.suitTop);
    suitGrad.addColorStop(1, theme.suitBottom);
    ctx.fillStyle = suitGrad;
    ctx.beginPath();
    ctx.moveTo(-7, -35 + by);
    ctx.lineTo(7, -35 + by);
    ctx.lineTo(8, -14);
    ctx.lineTo(-8, -14);
    ctx.closePath();
    ctx.fill();

    // Utility belt and buckle.
    ctx.fillStyle = "#19151a";
    ctx.fillRect(-7.5, -20 + by * 0.5, 15, 3.2);
    ctx.fillStyle = theme.brass;
    ctx.fillRect(1.5, -20.2 + by * 0.5, 3.6, 3.6);

    // Layered surveyor mantle/cloak with swaying tail.
    const cloakGrad = ctx.createLinearGradient(-15, -37 + by, 10, -12 + by);
    cloakGrad.addColorStop(0, theme.cloakTop);
    cloakGrad.addColorStop(0.55, theme.cloakMid);
    cloakGrad.addColorStop(1, theme.cloakDark);

    ctx.fillStyle = cloakGrad;
    ctx.beginPath();
    ctx.moveTo(-8, -36 + by);
    ctx.lineTo(8, -35 + by);
    ctx.quadraticCurveTo(11, -28 + by, 7, -21 + by);
    ctx.lineTo(-2, -16 + by * 0.6);
    ctx.lineTo(-16 + sway * 0.65, -13 + sway * 0.25);
    ctx.quadraticCurveTo(-15 + sway * 0.3, -26 + by, -8, -36 + by);
    ctx.closePath();
    ctx.fill();

    // Crisp rim highlight along shoulder & back cloak edge for clarity.
    ctx.strokeStyle = theme.rimCool;
    ctx.lineWidth = theme.isShadow ? 1.5 : 1.25;
    ctx.beginPath();
    ctx.moveTo(-15 + sway * 0.6, -15 + sway * 0.2);
    ctx.quadraticCurveTo(-14 + sway * 0.25, -27 + by, -8, -36 + by);
    ctx.lineTo(7.5, -35 + by);
    ctx.stroke();

    // Secondary rim reflection along the forward-lower cloak edge.
    ctx.strokeStyle = theme.rimWarm;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(8, -33 + by);
    ctx.quadraticCurveTo(10.5, -27 + by, 6.8, -21 + by);
    ctx.stroke();

    // Glowing drafting-core emblem on chest.
    const coreX = 3.2;
    const coreY = -27.5 + by;
    const coreGlow = ctx.createRadialGradient(coreX, coreY, 0.5, coreX, coreY, 7);
    coreGlow.addColorStop(0, `rgba(${theme.coreGlow}, ${0.75 * pose.glow})`);
    coreGlow.addColorStop(1, `rgba(${theme.coreGlow}, 0)`);
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(coreX, coreY, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = theme.coreDiamond;
    ctx.beginPath();
    ctx.moveTo(coreX, coreY - 2.6);
    ctx.lineTo(coreX + 2.2, coreY);
    ctx.lineTo(coreX, coreY + 2.6);
    ctx.lineTo(coreX - 2.2, coreY);
    ctx.closePath();
    ctx.fill();

    // Rear gripping arm when climbing on a pantograph rod.
    if (pose.isClimbing) {
      const rearArmY = -7.5 - Math.sin(pose.climbPhase) * 4.2;
      ctx.fillStyle = theme.armRearFill;
      ctx.beginPath();
      ctx.roundRect(-2.5, -26 + rearArmY, 5, 10, 2.2);
      ctx.fill();
    }

    // Leading explorer forearm & gauntlet with glowing cuff detail.
    const armY = pose.armY;
    const armX = pose.armSwingX;
    ctx.fillStyle = theme.armFill;
    ctx.beginPath();
    ctx.roundRect(4.5 + armX, -26 + armY, 5.2, 10.5, 2.2);
    ctx.fill();

    ctx.strokeStyle = theme.rimHood;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(5 + armX, -18.5 + armY);
    ctx.lineTo(9.2 + armX, -18.5 + armY);
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Draws the peaked obsidian surveyor hood/helm and glowing visor optics.
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} pose
   * @param {object} theme
   */
  function renderPlayerHeadAndVisor(ctx, pose, theme) {
    const hy = pose.headBobY;

    ctx.save();
    ctx.translate(0, hy);

    // Sculpted hood silhouette with peaked crest.
    const hoodGrad = ctx.createLinearGradient(-10, -54, 10, -34);
    hoodGrad.addColorStop(0, theme.hoodTop);
    hoodGrad.addColorStop(0.5, theme.hoodMid);
    hoodGrad.addColorStop(1, theme.hoodBottom);

    ctx.fillStyle = hoodGrad;
    ctx.beginPath();
    ctx.moveTo(-10, -36);
    ctx.lineTo(-12, -43);
    ctx.lineTo(-4, -53);
    ctx.lineTo(4, -55);
    ctx.lineTo(13, -44);
    ctx.lineTo(10, -36);
    ctx.closePath();
    ctx.fill();

    // Recessed visor shadow cavity.
    ctx.fillStyle = "#04060b";
    ctx.beginPath();
    ctx.moveTo(0, -45.5);
    ctx.lineTo(10.8, -44);
    ctx.lineTo(9.6, -37.5);
    ctx.lineTo(0, -37.5);
    ctx.closePath();
    ctx.fill();

    // Visor ambient glow.
    const visorCenterX = 6.2;
    const visorCenterY = -41.2;
    const visorBloom = ctx.createRadialGradient(
      visorCenterX,
      visorCenterY,
      1,
      visorCenterX,
      visorCenterY,
      11
    );
    visorBloom.addColorStop(0, `rgba(${theme.visorBloom}, ${0.58 * pose.glow})`);
    visorBloom.addColorStop(1, `rgba(${theme.visorBloom}, 0)`);
    ctx.fillStyle = visorBloom;
    ctx.beginPath();
    ctx.arc(visorCenterX, visorCenterY, 11, 0, Math.PI * 2);
    ctx.fill();

    // Twin glowing optic eyes/slits inside visor.
    ctx.save();
    ctx.translate(visorCenterX, visorCenterY);
    ctx.scale(1, pose.visorScaleY);

    ctx.fillStyle = theme.visorOuter;
    ctx.beginPath();
    ctx.roundRect(-4.6, -1.7, 4.1, 3.2, 1.1);
    ctx.roundRect(0.8, -1.7, 3.8, 3.2, 1.1);
    ctx.fill();

    ctx.fillStyle = theme.visorInner;
    ctx.beginPath();
    ctx.roundRect(-3.6, -0.9, 2.3, 1.6, 0.7);
    ctx.roundRect(1.5, -0.9, 2.2, 1.6, 0.7);
    ctx.fill();
    ctx.restore();

    // Cool rim highlight along the hood crest for sharp separation.
    ctx.strokeStyle = theme.rimHood;
    ctx.lineWidth = theme.isShadow ? 1.5 : 1.3;
    ctx.beginPath();
    ctx.moveTo(-11.5, -43);
    ctx.lineTo(-4, -53);
    ctx.lineTo(4, -55);
    ctx.lineTo(12.5, -44);
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Renders a character (player or shadow echo) at its world position and facing direction.
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} entity
   * @param {object} [theme]
   */
  function renderPlayer(ctx, entity, theme) {
    if (!entity) {
      return;
    }

    const activeTheme = theme || CHARACTER_THEMES.PLAYER;
    const pose = getPlayerPose(entity);

    ctx.save();
    ctx.translate(entity.x, entity.y);

    if (engine.vfxQuality !== VFX_QUALITY.MINIMAL) {
      const auraColor = activeTheme.isShadow ? "168, 108, 255" : "76, 224, 255";
      const auraRadius = activeTheme.isShadow ? 34 : 38;
      const auraAlpha = (activeTheme.isShadow ? 0.14 : 0.17) + Math.sin(engine.totalTime * 3.4) * 0.03;
      const aura = ctx.createRadialGradient(0, -24, 4, 0, -24, auraRadius);
      aura.addColorStop(0, `rgba(${auraColor}, ${auraAlpha})`);
      aura.addColorStop(1, `rgba(${auraColor}, 0)`);
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -24, auraRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    renderPlayerGroundShadow(ctx, pose, activeTheme);

    if (pose.climbTilt !== 0) {
      ctx.translate(0, -26);
      ctx.rotate(pose.climbTilt);
      ctx.translate(0, 26);
    }

    ctx.scale(entity.facing, 1);
    renderPlayerLegs(ctx, pose, activeTheme);

    ctx.save();
    ctx.translate(0, -14);
    ctx.rotate(pose.bodyTilt);
    ctx.translate(0, 14);
    renderPlayerPack(ctx, pose, activeTheme);
    renderPlayerTorsoAndCloak(ctx, pose, activeTheme);
    renderPlayerHeadAndVisor(ctx, pose, activeTheme);
    ctx.restore();

    ctx.restore();
  }

  /**
   * Draws the shadow's recent wake trail and the 3-second recorded echo path toward the player.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderShadowTrail(ctx) {
    const shadow = engine.shadow;
    if (!shadow || shadow.history.length < 2) {
      return;
    }

    const history = shadow.history;
    const startIdx = shadow.headIndex;
    const targetTime = shadow.clock - shadow.delaySeconds;
    const waistOffsetY = -26;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // 1. Fading spectral wake behind the shadow (targetTime - 1.5s .. targetTime).
    if (shadow.active) {
      for (let i = startIdx + 1; i < history.length; i++) {
        const a = history[i - 1];
        const b = history[i];
        if (b.time > targetTime) {
          break;
        }
        const age = targetTime - b.time;
        const fade = Math.max(0, 1 - age / CONFIG.SHADOW_TRAIL_SECONDS);
        if (fade <= 0.02) {
          continue;
        }

        ctx.strokeStyle = `rgba(164, 96, 255, ${0.42 * fade})`;
        ctx.lineWidth = 3.6 * fade + 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y + waistOffsetY);
        ctx.lineTo(b.x, b.y + waistOffsetY);
        ctx.stroke();
      }
    }

    // 2. Pending 3-second breadcrumb path between shadow and current player.
    ctx.strokeStyle = "rgba(130, 196, 255, 0.18)";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    let started = false;
    for (let i = startIdx; i < history.length; i += 2) {
      const pt = history[i];
      if (shadow.active && pt.time < targetTime) {
        continue;
      }
      if (!started) {
        ctx.moveTo(shadow.x, shadow.y + waistOffsetY);
        started = true;
      }
      ctx.lineTo(pt.x, pt.y + waistOffsetY);
    }
    if (started && engine.player) {
      ctx.lineTo(engine.player.x, engine.player.y + waistOffsetY);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Half-second echo node pips along the pending 3-second path.
    let nextTickTime = Math.ceil(Math.max(0, targetTime) * 2) * 0.5;
    for (let i = startIdx; i < history.length; i++) {
      const pt = history[i];
      if (pt.time >= nextTickTime && pt.time <= shadow.clock) {
        const untilHit = pt.time - Math.max(0, targetTime);
        const pipAlpha = Math.max(0.12, 0.55 - untilHit * 0.12);
        ctx.fillStyle = `rgba(182, 126, 255, ${pipAlpha})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y + waistOffsetY, 2.2, 0, Math.PI * 2);
        ctx.fill();
        nextTickTime += 0.5;
      }
    }

    ctx.restore();
  }

  /**
   * Renders the 3-second delayed shadow character with dark translucent aura and purple-cyan glow.
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} shadow
   */
  function renderShadowCharacter(ctx, shadow) {
    if (!shadow) {
      return;
    }

    const pulse = 0.78 + 0.22 * Math.sin(engine.totalTime * 4.4);

    ctx.save();

    // Soft spectral aura ensuring clear contrast over dark obsidian and bright lava.
    const auraX = shadow.x;
    const auraY = shadow.y - 27;
    const aura = ctx.createRadialGradient(auraX, auraY, 4, auraX, auraY, 34);
    aura.addColorStop(0, `rgba(164, 88, 255, ${0.36 * shadow.opacity * pulse})`);
    aura.addColorStop(0.55, `rgba(82, 206, 255, ${0.14 * shadow.opacity})`);
    aura.addColorStop(1, "rgba(18, 10, 32, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(auraX, auraY, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = shadow.opacity;
    renderPlayer(ctx, shadow, CHARACTER_THEMES.SHADOW);
    ctx.globalAlpha = 1;

    // Hazard disruption warning ring when the shadow overlaps a volcanic hazard zone.
    if (engine.shadowWorld && engine.shadowWorld.activeHazardId) {
      const warnPulse = 0.65 + 0.35 * Math.sin(engine.totalTime * 12);
      ctx.strokeStyle = `rgba(255, 134, 52, ${0.9 * warnPulse})`;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(auraX, auraY, 27 + warnPulse * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Show a clear priming countdown ring at spawn during the initial 3.0-second delay.
    if (!shadow.active) {
      const progress = Math.max(0, Math.min(1, 1 - shadow.remainingDelay / shadow.delaySeconds));
      const badgeY = shadow.y - 68;
      ctx.strokeStyle = "rgba(176, 114, 255, 0.78)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(
        shadow.x,
        shadow.y - 27,
        25,
        -Math.PI * 0.5,
        -Math.PI * 0.5 + Math.PI * 2 * progress
      );
      ctx.stroke();

      ctx.fillStyle = "rgba(18, 10, 32, 0.84)";
      ctx.strokeStyle = "rgba(176, 114, 255, 0.75)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(shadow.x - 36, badgeY - 10, 72, 18, 9);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#e7d2ff";
      ctx.font = '700 9.5px "Consolas", "Courier New", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`ECHO ${shadow.remainingDelay.toFixed(1)}s`, shadow.x, badgeY - 0.5);
    }

    ctx.restore();
  }

  /**
   * Draws a bolted dark gunmetal anchor pedestal for a fixed pantograph pivot.
   * @param {CanvasRenderingContext2D} ctx
   * @param {{x: number, y: number}} anchor
   * @param {number} energyGlow
   */
  function renderPantographAnchorBase(ctx, anchor, energyGlow) {
    ctx.save();
    ctx.translate(anchor.x, anchor.y);

    // Pedestal gusset housing bolted into the obsidian platform.
    const baseGrad = ctx.createLinearGradient(0, -14, 0, 5);
    baseGrad.addColorStop(0, PALETTE.mechSteelLight);
    baseGrad.addColorStop(1, PALETTE.mechSteelDark);
    ctx.fillStyle = baseGrad;
    ctx.strokeStyle = "rgba(110, 215, 255, 0.28)";
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(-16, 4);
    ctx.lineTo(-10, -10);
    ctx.lineTo(10, -10);
    ctx.lineTo(16, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Base bolt rivets.
    ctx.fillStyle = `rgba(82, 224, 255, ${0.55 * energyGlow})`;
    ctx.beginPath();
    ctx.arc(-10.5, 0, 1.5, 0, Math.PI * 2);
    ctx.arc(10.5, 0, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /**
   * Draws a telescoping hydraulic stabilizer strut from fixed anchor B to parallelogram joint Q.
   * @param {CanvasRenderingContext2D} ctx
   * @param {{x: number, y: number}} start
   * @param {{x: number, y: number}} end
   * @param {number} energyGlow
   */
  function renderPantographStrut(ctx, start, end, energyGlow) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const len = Math.hypot(dx, dy) || 1;
    const angle = Math.atan2(dy, dx);
    const sleeveLen = Math.min(len * 0.62, 58);

    ctx.save();
    ctx.translate(start.x, start.y);
    ctx.rotate(angle);

    // Inner sliding cyan-lit piston rod.
    ctx.fillStyle = "#181d2b";
    ctx.fillRect(0, -2.5, len, 5);
    ctx.fillStyle = `rgba(66, 216, 255, ${0.42 * energyGlow})`;
    ctx.fillRect(sleeveLen - 4, -1, Math.max(0, len - sleeveLen + 4), 2);

    // Outer dark gunmetal cylinder sleeve.
    ctx.fillStyle = PALETTE.mechSteelMid;
    ctx.strokeStyle = "rgba(120, 210, 245, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(0, -4.2, sleeveLen, 8.4, 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Draws an articulated dark metallic linkage arm with bevel highlights and cyan energy conduit.
   * @param {CanvasRenderingContext2D} ctx
   * @param {{x: number, y: number}} start
   * @param {{x: number, y: number}} end
   * @param {number} thickness
   * @param {number} energyGlow
   * @param {number} phase
   */
  function renderMechanicalRod(ctx, start, end, thickness, energyGlow, phase) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const len = Math.hypot(dx, dy) || 1;
    const angle = Math.atan2(dy, dx);
    const halfT = thickness * 0.5;

    ctx.save();
    ctx.translate(start.x, start.y);
    ctx.rotate(angle);

    // Outer dark metallic beam body.
    const beamGrad = ctx.createLinearGradient(0, -halfT, 0, halfT);
    beamGrad.addColorStop(0, PALETTE.mechSteelLight);
    beamGrad.addColorStop(0.45, PALETTE.mechSteelMid);
    beamGrad.addColorStop(1, PALETTE.mechSteelDark);

    ctx.fillStyle = beamGrad;
    ctx.strokeStyle = "rgba(96, 214, 255, 0.36)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(0, -halfT, len, thickness, halfT * 0.75);
    ctx.fill();
    ctx.stroke();

    // Recessed inner channel.
    const channelH = Math.max(2.6, thickness * 0.36);
    ctx.fillStyle = "#06080e";
    ctx.beginPath();
    ctx.roundRect(8, -channelH * 0.5, Math.max(4, len - 16), channelH, channelH * 0.5);
    ctx.fill();

    // Glowing cyan-blue energy conduit inside channel.
    const conduitGrad = ctx.createLinearGradient(8, 0, Math.max(12, len - 8), 0);
    const pulsePos = 0.5 + 0.35 * Math.sin(phase * 2.4);
    conduitGrad.addColorStop(0, `rgba(48, 198, 244, ${0.35 * energyGlow})`);
    conduitGrad.addColorStop(pulsePos, `rgba(176, 248, 255, ${0.9 * energyGlow})`);
    conduitGrad.addColorStop(1, `rgba(48, 198, 244, ${0.35 * energyGlow})`);

    ctx.strokeStyle = conduitGrad;
    ctx.lineWidth = Math.max(1.4, thickness * 0.18);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(Math.max(10, len - 10), 0);
    ctx.stroke();

    if (engine.vfxQuality !== VFX_QUALITY.MINIMAL && len > 28) {
      const travelX = 10 + (len - 20) * ((phase * 0.45) % 1);
      ctx.fillStyle = `rgba(196, 250, 255, ${0.85 * energyGlow})`;
      ctx.beginPath();
      ctx.arc(travelX, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle machined notch ticks along the beam flank.
    if (thickness >= 10 && len > 46) {
      ctx.strokeStyle = "rgba(150, 224, 255, 0.22)";
      ctx.lineWidth = 1;
      for (let t = 24; t < len - 22; t += 22) {
        ctx.beginPath();
        ctx.moveTo(t, -halfT + 1.5);
        ctx.lineTo(t, -halfT + 3.6);
        ctx.moveTo(t, halfT - 1.5);
        ctx.lineTo(t, halfT - 3.6);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  /**
   * Draws a circular mechanical pivot joint with rotating gear notches and cyan energy core.
   * @param {CanvasRenderingContext2D} ctx
   * @param {{x: number, y: number}} pos
   * @param {number} radius
   * @param {object} options
   */
  function renderPivotJoint(ctx, pos, radius, options) {
    const { energyGlow, rotation, isHead, isFixed, proximity } = options;

    ctx.save();
    ctx.translate(pos.x, pos.y);

    // Ambient radial energy halo around active/head joints.
    const haloRadius = radius * (isHead ? 2.6 : 1.9);
    const halo = ctx.createRadialGradient(0, 0, 1, 0, 0, haloRadius);
    halo.addColorStop(
      0,
      `rgba(66, 216, 255, ${(isHead ? 0.45 : 0.28) * energyGlow + proximity * 0.22})`
    );
    halo.addColorStop(1, "rgba(66, 216, 255, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, haloRadius, 0, Math.PI * 2);
    ctx.fill();

    // Outer dark metallic collar ring.
    const ringGrad = ctx.createRadialGradient(-radius * 0.25, -radius * 0.25, 1, 0, 0, radius);
    ringGrad.addColorStop(0, "#37425d");
    ringGrad.addColorStop(0.65, PALETTE.mechSteelMid);
    ringGrad.addColorStop(1, PALETTE.mechSteelDark);

    ctx.fillStyle = ringGrad;
    ctx.strokeStyle = isHead
      ? `rgba(110, 236, 255, ${0.7 + proximity * 0.3})`
      : "rgba(96, 210, 248, 0.5)";
    ctx.lineWidth = isHead ? 1.8 : 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rotating internal gear teeth/spokes to show mechanical articulation.
    ctx.save();
    ctx.rotate(rotation);
    ctx.strokeStyle = isFixed
      ? "rgba(180, 226, 245, 0.35)"
      : `rgba(110, 230, 255, ${0.45 * energyGlow})`;
    ctx.lineWidth = 1.2;
    const spokes = isHead ? 4 : 3;
    for (let i = 0; i < spokes; i++) {
      const a = (i * Math.PI * 2) / spokes;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (radius * 0.34), Math.sin(a) * (radius * 0.34));
      ctx.lineTo(Math.cos(a) * (radius * 0.78), Math.sin(a) * (radius * 0.78));
      ctx.stroke();
    }
    ctx.restore();

    // Glowing cyan energy core hub.
    ctx.fillStyle = `rgba(66, 216, 255, ${0.85 * energyGlow})`;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.38, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.mechCoreWhite;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.18, 0, Math.PI * 2);
    ctx.fill();

    // Outer proximity telemetry ring around the climbable head pivot.
    if (isHead && proximity > 0.04) {
      ctx.strokeStyle = `rgba(128, 242, 255, ${0.65 * proximity})`;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, radius + 5 + Math.sin(engine.totalTime * 4) * 1.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  /**
   * Renders a single articulated pantograph linkage assembly.
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} p
   */
  function renderSinglePantograph(ctx, p) {
    // 1. Fixed anchor pedestals bolted to the obsidian platform.
    renderPantographAnchorBase(ctx, p.anchorB, p.energyGlow);
    renderPantographAnchorBase(ctx, p.anchorA, p.energyGlow);

    // 2. Telescoping stabilizer piston strut + secondary parallelogram rods.
    renderPantographStrut(ctx, p.anchorB, p.paraJoint, p.energyGlow);
    renderMechanicalRod(ctx, p.midA, p.paraJoint, 7, p.energyGlow * 0.85, p.pulsePhase + 0.8);
    renderMechanicalRod(ctx, p.paraJoint, p.midB, 7, p.energyGlow * 0.85, p.pulsePhase + 1.4);

    // 3. Stylus pointer extension beyond the movable head pivot.
    renderMechanicalRod(ctx, p.head, p.stylusTip, 6.5, p.energyGlow, p.pulsePhase + 2.0);
    ctx.fillStyle = `rgba(176, 248, 255, ${0.82 * p.energyGlow})`;
    ctx.beginPath();
    ctx.arc(p.stylusTip.x, p.stylusTip.y, 2.6, 0, Math.PI * 2);
    ctx.fill();

    // 4. Primary articulated linkage arms.
    renderMechanicalRod(ctx, p.anchorA, p.elbow, 12, p.energyGlow, p.pulsePhase);
    renderMechanicalRod(ctx, p.elbow, p.head, 10.5, p.energyGlow, p.pulsePhase + 0.5);

    // 5. Circular pivot joints at every connection point.
    renderPivotJoint(ctx, p.anchorB, 6.8, {
      energyGlow: p.energyGlow,
      rotation: p.phase,
      isHead: false,
      isFixed: true,
      proximity: p.proximity
    });
    renderPivotJoint(ctx, p.anchorA, 8.6, {
      energyGlow: p.energyGlow,
      rotation: p.pulsePhase * 0.5,
      isHead: false,
      isFixed: true,
      proximity: p.proximity
    });
    renderPivotJoint(ctx, p.paraJoint, 5.8, {
      energyGlow: p.energyGlow,
      rotation: -p.pulsePhase * 0.8,
      isHead: false,
      isFixed: false,
      proximity: p.proximity
    });
    renderPivotJoint(ctx, p.midA, 5.4, {
      energyGlow: p.energyGlow,
      rotation: p.pulsePhase * 0.65,
      isHead: false,
      isFixed: false,
      proximity: p.proximity
    });
    renderPivotJoint(ctx, p.midB, 5.4, {
      energyGlow: p.energyGlow,
      rotation: -p.pulsePhase * 0.65,
      isHead: false,
      isFixed: false,
      proximity: p.proximity
    });
    renderPivotJoint(ctx, p.elbow, 8.2, {
      energyGlow: p.energyGlow,
      rotation: p.pulsePhase * 1.1,
      isHead: false,
      isFixed: false,
      proximity: p.proximity
    });
    renderPivotJoint(ctx, p.head, 9.6, {
      energyGlow: p.energyGlow,
      rotation: -p.pulsePhase * 1.25,
      isHead: true,
      isFixed: false,
      proximity: p.proximity
    });
  }

  /**
   * Renders clear visual interaction feedback when near or climbing a pantograph linkage.
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} player
   */
  function renderClimbInteractionFeedback(ctx, player) {
    if (!player) {
      return;
    }

    const pulse = 0.72 + 0.28 * Math.sin(engine.totalTime * 5.2);

    if (player.climb) {
      const pantograph = engine.pantographs.find((p) => p.id === player.climb.pantographId);
      if (!pantograph) {
        return;
      }

      const seg = pantograph.climbSegments[player.climb.segmentIndex];
      const gx = seg.a.x + (seg.b.x - seg.a.x) * player.climb.t;
      const gy = seg.a.y + (seg.b.y - seg.a.y) * player.climb.t;

      ctx.save();
      ctx.strokeStyle = `rgba(110, 242, 255, ${0.72 * pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(gx, gy, 13, 0, Math.PI * 2);
      ctx.stroke();

      renderKeyPromptBadge(ctx, player.x, player.y - 68, "E", "RELEASE  |  W/S CLIMB", "cyan");
      ctx.restore();
      return;
    }

    const target = player.nearbyClimbTarget;
    if (!target) {
      return;
    }

    const pantograph = engine.pantographs.find((p) => p.id === target.pantographId);
    if (pantograph) {
      const seg = pantograph.climbSegments[target.segmentIndex];
      ctx.save();
      ctx.strokeStyle = `rgba(110, 242, 255, ${0.38 * pulse})`;
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(seg.a.x, seg.a.y);
      ctx.lineTo(seg.b.x, seg.b.y);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.strokeStyle = `rgba(128, 246, 255, ${0.88 * pulse})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(target.point.x, target.point.y, 11 + pulse * 3, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "rgba(180, 250, 255, 0.9)";
    ctx.beginPath();
    ctx.arc(target.point.x, target.point.y, 3.4, 0, Math.PI * 2);
    ctx.fill();

    renderKeyPromptBadge(ctx, target.point.x, target.point.y - 24, "E", "GRAB LINKAGE", "cyan");
    ctx.restore();
  }

  /**
   * Renders all quarry mechanical pantograph assemblies.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderPantographs(ctx) {
    for (let i = 0; i < engine.pantographs.length; i++) {
      renderSinglePantograph(ctx, engine.pantographs[i]);
    }
  }

  /**
   * Draws an atmospheric vignette around the viewport perimeter.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   */
  function renderVignette(ctx, width, height) {
    const cache = ensureRenderCache(ctx, width, height);
    ctx.fillStyle = cache.vignetteGrad;
    ctx.fillRect(0, 0, width, height);
  }

  /**
   * Draws the giant quarry wall drafting slate and scaled interactive blueprint projection.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderWorldBlueprintSlate(ctx) {
    const bp = engine.blueprint;
    if (!bp) {
      return;
    }

    const slate = getWorldBlueprintRect();
    const headerH = 20;
    const footerH = 18;
    const plotRect = {
      x: slate.x + 8,
      y: slate.y + headerH + 2,
      w: slate.w - 16,
      h: slate.h - headerH - footerH - 4
    };
    const progress = getBlueprintProgress(bp);
    const pulse = 0.78 + 0.22 * Math.sin(engine.totalTime * 2.8);

    ctx.save();

    // Dark recessed obsidian drafting slate mounted on the quarry wall.
    ctx.fillStyle = bp.isProjected ? "rgba(5, 16, 34, 0.76)" : "rgba(7, 14, 26, 0.42)";
    ctx.strokeStyle = bp.isComplete
      ? `rgba(116, 248, 255, ${0.85 * pulse})`
      : bp.isProjected
        ? "rgba(68, 214, 255, 0.52)"
        : "rgba(68, 214, 255, 0.24)";
    ctx.lineWidth = bp.isComplete ? 1.8 : 1.2;
    ctx.beginPath();
    ctx.roundRect(slate.x, slate.y, slate.w, slate.h, 6);
    ctx.fill();
    ctx.stroke();

    // Corner registration brackets on the wall slate.
    const br = 8;
    ctx.strokeStyle = bp.isProjected ? "rgba(150, 242, 255, 0.78)" : "rgba(92, 204, 245, 0.35)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(slate.x + 2, slate.y + br);
    ctx.lineTo(slate.x + 2, slate.y + 2);
    ctx.lineTo(slate.x + br, slate.y + 2);
    ctx.moveTo(slate.x + slate.w - br, slate.y + 2);
    ctx.lineTo(slate.x + slate.w - 2, slate.y + 2);
    ctx.lineTo(slate.x + slate.w - 2, slate.y + br);
    ctx.moveTo(slate.x + 2, slate.y + slate.h - br);
    ctx.lineTo(slate.x + 2, slate.y + slate.h - 2);
    ctx.lineTo(slate.x + br, slate.y + slate.h - 2);
    ctx.moveTo(slate.x + slate.w - br, slate.y + slate.h - 2);
    ctx.lineTo(slate.x + slate.w - 2, slate.y + slate.h - 2);
    ctx.lineTo(slate.x + slate.w - 2, slate.y + slate.h - br);
    ctx.stroke();

    if (!bp.isProjected) {
      // Etched idle wall guide before projection transfer.
      ctx.strokeStyle = "rgba(66, 206, 250, 0.16)";
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(plotRect.x, plotRect.y, plotRect.w, plotRect.h);
      ctx.setLineDash([]);

      if (engine.state.current !== GAME_STATES.MENU && engine.state.current !== GAME_STATES.LEVEL_SELECT) {
        ctx.fillStyle = `rgba(164, 236, 255, ${0.78 * pulse})`;
        ctx.font = '700 10.5px "Segoe UI", "Trebuchet MS", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(
          `PRESS [T] TO PROJECT BLUEPRINT (1:${bp.scaleFactor})`,
          slate.x + slate.w * 0.5,
          slate.y + slate.h * 0.5
        );
      }
      ctx.restore();
      return;
    }

    // Header progress readout + slim progress bar inside the wall slate.
    const barW = 74;
    const barH = 5;
    const barX = slate.x + slate.w - barW - 10;
    const barY = slate.y + (headerH - barH) * 0.5 + 1;

    ctx.fillStyle = bp.isComplete ? "#d8fbff" : "rgba(182, 240, 255, 0.9)";
    ctx.font = '700 9.5px "Consolas", "Courier New", monospace';
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(
      `TRACED ${progress.completed}/${progress.total}`,
      slate.x + 10,
      slate.y + headerH * 0.5 + 1
    );

    ctx.fillStyle = "rgba(12, 34, 62, 0.9)";
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = bp.isComplete ? "#aef7ff" : "#42d8ff";
    ctx.fillRect(barX, barY, barW * progress.ratio, barH);
    ctx.strokeStyle = "rgba(96, 224, 255, 0.45)";
    ctx.lineWidth = 0.8;
    ctx.strokeRect(barX, barY, barW, barH);

    // Smooth scaling expansion transform from center of plotRect.
    const s = 0.25 + 0.75 * bp.scaleProgress;
    const cx = plotRect.x + plotRect.w * 0.5;
    const cy = plotRect.y + plotRect.h * 0.5;
    const scaledPlot = {
      x: cx - (plotRect.w * s) * 0.5,
      y: cy - (plotRect.h * s) * 0.5,
      w: plotRect.w * s,
      h: plotRect.h * s
    };

    ctx.save();
    ctx.globalAlpha = Math.min(1, 0.2 + bp.scaleProgress * 0.8);
    renderBlueprintGrid(ctx, scaledPlot);
    renderBlueprintGeometry(ctx, bp, scaledPlot, {
      showDimensions: false,
      showLabels: true,
      interactive: true,
      isMini: false
    });
    ctx.restore();

    // Footer status message or completion prompt.
    const footerY = slate.y + slate.h - footerH * 0.5;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (bp.isComplete) {
      ctx.fillStyle = `rgba(210, 252, 255, ${0.95 * pulse})`;
      ctx.font = '700 9.5px "Segoe UI", "Trebuchet MS", sans-serif';
      ctx.fillText(
        `BLUEPRINT TRACED — 1:${bp.scaleFactor} COMPLETE  [R: RESET]`,
        slate.x + slate.w * 0.5,
        footerY
      );
    } else {
      const hasError = bp.errorFeedback !== null;
      const statusText =
        bp.statusTimer > 0 && bp.statusMessage
          ? bp.statusMessage
          : "[Q / 1-6] AIM NODE   [F] SELECT / CONNECT";
      ctx.fillStyle = hasError ? "#ff8b66" : "rgba(164, 232, 255, 0.84)";
      ctx.font = '600 9px "Consolas", "Courier New", monospace';
      ctx.fillText(statusText, slate.x + slate.w * 0.5, footerY, slate.w - 16);
    }

    ctx.restore();
  }

  /**
   * Draws glowing projection rays connecting the miniature blueprint panel to the scaled wall slate.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   */
  function renderBlueprintScalingRays(ctx, width, height) {
    const bp = engine.blueprint;
    if (!bp || !bp.isProjected) {
      return;
    }

    const intensity = Math.max(bp.rayFlash, bp.scaleProgress < 1 ? 0.85 : 0);
    if (intensity <= 0.02) {
      return;
    }

    const panelRect = getBlueprintPanelRect(width, height);
    const miniPlot = {
      x: panelRect.plotX,
      y: panelRect.plotY,
      w: panelRect.plotW,
      h: panelRect.plotH
    };

    const slate = getWorldBlueprintRect();
    const worldPlot = {
      x: slate.x + 8,
      y: slate.y + 22,
      w: slate.w - 16,
      h: slate.h - 40
    };
    const { scale, offsetX, offsetY } = getWorldTransform(width, height);

    const rayCount = Math.min(3, bp.nodes.length);
    ctx.save();
    for (let i = 0; i < rayCount; i++) {
      const nodeIdx = i === rayCount - 1 ? bp.nodes.length - 1 : i;
      const node = bp.nodes[nodeIdx];
      if (!node) {
        continue;
      }
      const src = projectBlueprintPoint(node, miniPlot);
      const dstWorld = projectBlueprintPoint(node, worldPlot);
      const dstX = offsetX + dstWorld.x * scale;
      const dstY = offsetY + dstWorld.y * scale;

      const grad = ctx.createLinearGradient(src.x, src.y, dstX, dstY);
      grad.addColorStop(0, `rgba(128, 244, 255, ${0.55 * intensity})`);
      grad.addColorStop(0.5, `rgba(66, 216, 255, ${0.28 * intensity})`);
      grad.addColorStop(1, `rgba(168, 250, 255, ${0.5 * intensity})`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(src.x, src.y);
      ctx.lineTo(dstX, dstY);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  /**
   * Renders designated thermal fissure hazard zones above the quarry lava vents.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderShadowHazardZones(ctx) {
    const sw = engine.shadowWorld;
    if (!sw) {
      return;
    }

    const t = engine.totalTime;
    ctx.save();

    for (let i = 0; i < sw.hazards.length; i++) {
      const h = sw.hazards[i];
      const surge = h.surgePulse;
      const shimmer = 0.72 + 0.28 * Math.sin(t * 3.1 + h.phase);

      // Subtle rising thermal plume column.
      const colGrad = ctx.createLinearGradient(0, h.y + h.h, 0, h.y);
      colGrad.addColorStop(0, `rgba(255, 112, 34, ${(0.24 + surge * 0.36) * shimmer})`);
      colGrad.addColorStop(0.55, `rgba(218, 72, 112, ${(0.1 + surge * 0.28) * shimmer})`);
      colGrad.addColorStop(1, "rgba(148, 66, 224, 0)");
      ctx.fillStyle = colGrad;
      ctx.fillRect(h.x, h.y, h.w, h.h);

      // Crisp side boundary filaments so hazard width is readable.
      ctx.strokeStyle = surge > 0.1
        ? `rgba(255, 148, 66, ${0.42 + surge * 0.45})`
        : "rgba(255, 126, 48, 0.22)";
      ctx.lineWidth = surge > 0.1 ? 1.5 : 1;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.moveTo(h.x, h.y + 8);
      ctx.lineTo(h.x, h.y + h.h);
      ctx.moveTo(h.x + h.w, h.y + 8);
      ctx.lineTo(h.x + h.w, h.y + h.h);
      ctx.stroke();
      ctx.setLineDash([]);

      // Rising heat chevron waves inside the vent column.
      ctx.strokeStyle = surge > 0.1
        ? `rgba(255, 226, 152, ${0.55 + surge * 0.35})`
        : `rgba(255, 160, 76, ${0.26 * shimmer})`;
      ctx.lineWidth = 1.4;
      const cx = h.x + h.w * 0.5;
      for (let k = 0; k < 3; k++) {
        const travel = ((t * 0.55 + k * 0.33 + h.phase * 0.15) % 1);
        const cy = h.y + h.h - travel * (h.h - 24);
        ctx.beginPath();
        ctx.moveTo(cx - 10, cy + 5);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx + 10, cy + 5);
        ctx.stroke();
      }

      // Glowing molten pit pool rim at the quarry floor hazard zone.
      const poolGrad = ctx.createLinearGradient(0, PLAYER_PHYSICS.WORLD_GROUND_Y - 12, 0, PLAYER_PHYSICS.WORLD_GROUND_Y);
      poolGrad.addColorStop(0, "rgba(255, 110, 32, 0)");
      poolGrad.addColorStop(1, `rgba(255, 88, 22, ${0.72 * shimmer})`);
      ctx.fillStyle = poolGrad;
      ctx.fillRect(h.x + 5, PLAYER_PHYSICS.WORLD_GROUND_Y - 12, h.w - 10, 12);

      ctx.strokeStyle = `rgba(255, 178, 86, ${0.8 * shimmer})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(h.x + 6, PLAYER_PHYSICS.WORLD_GROUND_Y - 1);
      ctx.lineTo(h.x + h.w - 6, PLAYER_PHYSICS.WORLD_GROUND_Y - 1);
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * Renders shadow-activated puzzle mechanisms: echo pressure plate, resonance gate, and vault relay.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderShadowMechanisms(ctx) {
    const sw = engine.shadowWorld;
    if (!sw) {
      return;
    }

    const plate = sw.plate;
    const gate = sw.gate;
    const relay = sw.relay;
    if (!plate && !gate && !relay) {
      return;
    }

    const pulse = 0.78 + 0.22 * Math.sin(engine.totalTime * 4.2);

    ctx.save();

    if (plate) {
      // 1. Echo Pressure Plate.
      const plateCenterX = plate.x + plate.w * 0.5;
      const plateBaseY = plate.y + plate.h;
      ctx.fillStyle = "#11101d";
      ctx.strokeStyle = plate.active
        ? "#d59eff"
        : plate.playerInside
          ? "rgba(182, 134, 255, 0.85)"
          : "rgba(138, 96, 224, 0.55)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(plate.x, plateBaseY - 7, plate.w, 8, 3);
      ctx.fill();
      ctx.stroke();

      // Top pressure cap (depresses slightly when active).
      const pressOffset = plate.active ? 2.5 : 0;
      ctx.fillStyle = plate.active
        ? `rgba(182, 114, 255, ${0.88 * pulse})`
        : "rgba(122, 82, 206, 0.45)";
      ctx.fillRect(plate.x + 6, plateBaseY - 10 + pressOffset, plate.w - 12, 3.5);

      // Label / guidance above echo plate.
      if (plate.playerInside && !plate.active) {
        renderKeyPromptBadge(ctx, plateCenterX, plateBaseY - 22, "3s", "WAIT FOR SHADOW", "purple");
      } else {
        ctx.fillStyle = plate.active
          ? "#eedbff"
          : "rgba(196, 166, 248, 0.78)";
        ctx.font = '700 8.5px "Consolas", "Courier New", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(
          plate.active ? "ECHO ACTIVE" : "ECHO PAD",
          plateCenterX,
          plateBaseY - 13
        );
      }

      // 2. Energy tether from Echo Plate to Vault Gate while open.
      if (gate && gate.openProgress > 0.05) {
        const gateMidY = gate.y + gate.h * 0.5;
        const beamGrad = ctx.createLinearGradient(plateCenterX, plateBaseY - 8, gate.x, gateMidY);
        beamGrad.addColorStop(0, `rgba(184, 118, 255, ${0.55 * gate.openProgress})`);
        beamGrad.addColorStop(0.5, `rgba(92, 218, 255, ${0.42 * gate.openProgress})`);
        beamGrad.addColorStop(1, `rgba(184, 118, 255, ${0.65 * gate.openProgress})`);
        ctx.strokeStyle = beamGrad;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(plateCenterX, plateBaseY - 8);
        ctx.quadraticCurveTo(
          (plateCenterX + gate.x) * 0.5,
          Math.max(plateBaseY, gateMidY) + 34,
          gate.x,
          gateMidY
        );
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    if (gate) {
      // 3. Vault Resonance Barrier Gate.
      const closedRatio = 1 - gate.openProgress;
      const gateMidX = gate.x + gate.w * 0.5;

      // Top & bottom emitter pylons.
      ctx.fillStyle = PALETTE.mechSteelMid;
      ctx.strokeStyle = gate.isOpen ? "rgba(102, 234, 255, 0.75)" : "rgba(176, 114, 255, 0.75)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(gate.x - 2, gate.y, gate.w + 4, 8, 2);
      ctx.roundRect(gate.x - 2, gate.y + gate.h - 8, gate.w + 4, 8, 2);
      ctx.fill();
      ctx.stroke();

      if (closedRatio > 0.03) {
        const fieldTop = gate.y + 8;
        const fieldH = (gate.h - 16) * closedRatio;

        const fieldGrad = ctx.createLinearGradient(gate.x, fieldTop, gate.x + gate.w, fieldTop);
        fieldGrad.addColorStop(0, `rgba(138, 72, 240, ${0.22 * closedRatio})`);
        fieldGrad.addColorStop(0.5, `rgba(196, 134, 255, ${0.68 * closedRatio * pulse})`);
        fieldGrad.addColorStop(1, `rgba(92, 218, 255, ${0.25 * closedRatio})`);
        ctx.fillStyle = fieldGrad;
        ctx.fillRect(gate.x + 2, fieldTop, gate.w - 4, fieldH);

        ctx.strokeStyle = `rgba(218, 178, 255, ${0.85 * closedRatio * pulse})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(gateMidX, fieldTop);
        ctx.lineTo(gateMidX, fieldTop + fieldH);
        ctx.stroke();
      }

      ctx.fillStyle = gate.isOpen ? "#9ef4ff" : "#dfbaff";
      ctx.font = '700 8px "Consolas", "Courier New", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(
        gate.isOpen ? `OPEN ${gate.holdTimer.toFixed(1)}s` : "ECHO GATE",
        gateMidX,
        gate.y - 4
      );
    }

    if (relay) {
      // 4. Vault Echo Relay Crystal.
      const rx = relay.x + relay.w * 0.5;
      const ry = relay.y + relay.h;
      ctx.fillStyle = PALETTE.mechSteelMid;
      ctx.strokeStyle = relay.activated ? "rgba(102, 238, 255, 0.8)" : "rgba(164, 108, 242, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(rx - 14, ry);
      ctx.lineTo(rx - 9, ry - 12);
      ctx.lineTo(rx + 9, ry - 12);
      ctx.lineTo(rx + 14, ry);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const floatY = ry - 25 + Math.sin(engine.totalTime * 2.8) * 2.5;
      if (relay.activated) {
        const relayGlow = ctx.createRadialGradient(rx, floatY, 2, rx, floatY, 24);
        relayGlow.addColorStop(0, `rgba(116, 240, 255, ${0.58 * pulse})`);
        relayGlow.addColorStop(0.6, `rgba(176, 114, 255, ${0.28 * pulse})`);
        relayGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = relayGlow;
        ctx.beginPath();
        ctx.arc(rx, floatY, 24, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = relay.activated ? "#c8f9ff" : "rgba(142, 96, 224, 0.55)";
      ctx.strokeStyle = relay.activated ? "#42d8ff" : "rgba(188, 138, 255, 0.85)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(rx, floatY - 11);
      ctx.lineTo(rx + 8, floatY);
      ctx.lineTo(rx, floatY + 11);
      ctx.lineTo(rx - 8, floatY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = relay.activated ? "#c8fbff" : "rgba(196, 166, 248, 0.78)";
      ctx.font = '700 8px "Consolas", "Courier New", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(relay.activated ? "RELAY LOCKED" : "ECHO RELAY", rx, floatY - 14);
    }

    ctx.restore();
  }

  /**
   * Draws tumbling shattered obsidian glass fragments and glowing burst sparks.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderGlassFragmentsAndSparks(ctx) {
    if (engine.glassFragments.length === 0 && engine.glassSparks.length === 0) {
      return;
    }

    ctx.save();

    for (let i = 0; i < engine.glassFragments.length; i++) {
      const frag = engine.glassFragments[i];
      const fade = Math.max(0, 1 - frag.life / frag.maxLife);
      if (fade <= 0.02) {
        continue;
      }

      ctx.save();
      ctx.translate(frag.x, frag.y);
      ctx.rotate(frag.angle);
      ctx.globalAlpha = fade;

      ctx.fillStyle = frag.isBrightShard
        ? "rgba(44, 102, 146, 0.86)"
        : "rgba(16, 30, 52, 0.9)";
      ctx.strokeStyle = frag.isBrightShard ? "#b8f6ff" : "#56d6ff";
      ctx.lineWidth = 1.25;

      ctx.beginPath();
      const verts = frag.vertices;
      ctx.moveTo(verts[0][0], verts[0][1]);
      for (let v = 1; v < verts.length; v++) {
        ctx.lineTo(verts[v][0], verts[v][1]);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }

    for (let i = 0; i < engine.glassSparks.length; i++) {
      const sp = engine.glassSparks[i];
      const fade = Math.max(0, 1 - sp.life / sp.maxLife);
      ctx.fillStyle = sp.isCyan
        ? `rgba(148, 246, 255, ${0.9 * fade})`
        : `rgba(255, 178, 86, ${0.85 * fade})`;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.radius * fade + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /**
   * Draws glowing cyan/purple quarry conduit paths connecting linked puzzle objects and pantographs.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderPuzzleConduits(ctx) {
    const pz = engine.puzzles;
    if (!pz) {
      return;
    }

    const pulse = 0.72 + 0.28 * Math.sin(engine.totalTime * 3.8);
    const dashOffset = -engine.totalTime * 28;

    function resolveConduitPoint(type, id) {
      if (type === "switch") {
        const sw = findPuzzleItemById(pz.switches, id);
        return sw ? { x: sw.x + sw.w * 0.5, y: sw.y + sw.h } : null;
      }
      if (type === "plate") {
        const pl = findPuzzleItemById(pz.plates, id);
        return pl ? { x: pl.x + pl.w * 0.5, y: pl.y + 8 } : null;
      }
      if (type === "node") {
        const nd = findPuzzleItemById(pz.nodes, id);
        return nd ? { x: nd.x + nd.w * 0.5, y: nd.y + nd.h * 0.65 } : null;
      }
      if (type === "moving") {
        const mp = findPuzzleItemById(pz.movingPlatforms, id);
        return mp ? { x: mp.x + mp.w * 0.5, y: mp.y + mp.h * 0.5 } : null;
      }
      if (type === "pantograph") {
        const pt = engine.pantographs.find((p) => p.id === id);
        return pt ? { x: pt.head.x, y: pt.head.y } : null;
      }
      if (type === "slate") {
        const rect = getWorldBlueprintRect();
        return { x: rect.x + rect.w * 0.5, y: rect.y + rect.h * 0.5 };
      }
      if (type === "shadowPlate" && engine.shadowWorld && engine.shadowWorld.plate) {
        const pl = engine.shadowWorld.plate;
        return { x: pl.x + pl.w * 0.5, y: pl.y + 8 };
      }
      if (type === "shadowRelay" && engine.shadowWorld && engine.shadowWorld.relay) {
        const rl = engine.shadowWorld.relay;
        return { x: rl.x + rl.w * 0.5, y: rl.y + rl.h * 0.5 };
      }
      if (type === "exit" && engine.exitPortal) {
        const ex = engine.exitPortal;
        return { x: ex.x + ex.w * 0.5, y: ex.y + ex.h * 0.5 };
      }
      return null;
    }

    function drawLink(x1, y1, x2, y2, stateMode) {
      ctx.save();
      if (stateMode === "solved") {
        const grad = ctx.createLinearGradient(x1, y1, x2, y2);
        grad.addColorStop(0, `rgba(74, 224, 255, ${0.85 * pulse})`);
        grad.addColorStop(0.5, `rgba(186, 122, 255, ${0.82 * pulse})`);
        grad.addColorStop(1, `rgba(116, 246, 255, ${0.9 * pulse})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.4;
        ctx.setLineDash([7, 5]);
        ctx.lineDashOffset = dashOffset;
      } else if (stateMode === "primed") {
        ctx.strokeStyle = `rgba(92, 224, 255, ${0.52 * pulse})`;
        ctx.lineWidth = 1.7;
        ctx.setLineDash([5, 6]);
        ctx.lineDashOffset = dashOffset * 0.6;
      } else {
        ctx.strokeStyle = "rgba(92, 108, 148, 0.25)";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 6]);
      }

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    for (let i = 0; i < pz.stages.length; i++) {
      const stage = pz.stages[i];
      const links = stage.links || [];
      let mode = "idle";
      if (stage.solved) {
        mode = "solved";
      } else if (
        (stage.reqs && stage.reqs.blueprintComplete && engine.blueprint && engine.blueprint.isComplete) ||
        (stage.reqs && stage.reqs.switchId && findPuzzleItemById(pz.switches, stage.reqs.switchId)?.activated)
      ) {
        mode = "primed";
      }

      for (let j = 0; j < links.length; j++) {
        const [tA, idA, tB, idB] = links[j];
        const ptA = resolveConduitPoint(tA, idA);
        const ptB = resolveConduitPoint(tB, idB);
        if (ptA && ptB) {
          drawLink(ptA.x, ptA.y, ptB.x, ptB.y, mode);
        }
      }
    }

    // Harmonic convergence beams into the Exit Portal once all stage circuits are solved.
    if (pz.allSolved && engine.exitPortal) {
      const ex = engine.exitPortal;
      const exCenter = { x: ex.x + ex.w * 0.5, y: ex.y + ex.h * 0.45 };
      for (let i = 0; i < engine.pantographs.length; i++) {
        const p = engine.pantographs[i];
        drawLink(p.head.x, p.head.y, exCenter.x, exCenter.y, "solved");
      }
    }
  }

  /**
   * Renders the chamber Exit Portal (locked orange seal vs radiant cyan/purple vortex when open).
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderExitPortal(ctx) {
    const portal = engine.exitPortal;
    if (!portal) {
      return;
    }

    const cx = portal.x + portal.w * 0.5;
    const cy = portal.y + portal.h * 0.5;
    const bottomY = portal.y + portal.h;
    const pulse = 0.78 + 0.22 * Math.sin(engine.totalTime * 4.2);

    ctx.save();

    if (portal.isOpen) {
      const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, 48);
      aura.addColorStop(0, `rgba(128, 248, 255, ${0.58 * pulse})`);
      aura.addColorStop(0.55, `rgba(176, 114, 255, ${0.32 * pulse})`);
      aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, 48, 0, Math.PI * 2);
      ctx.fill();
    }

    // Beveled obsidian gateway frame.
    ctx.fillStyle = "#101524";
    ctx.strokeStyle = portal.isOpen
      ? `rgba(116, 246, 255, ${0.95 * pulse})`
      : "rgba(255, 134, 62, 0.72)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(portal.x, bottomY);
    ctx.lineTo(portal.x + 4, portal.y + 12);
    ctx.lineTo(cx, portal.y);
    ctx.lineTo(portal.x + portal.w - 4, portal.y + 12);
    ctx.lineTo(portal.x + portal.w, bottomY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner portal core.
    const innerGrad = ctx.createLinearGradient(cx, portal.y + 10, cx, bottomY - 4);
    if (portal.isOpen) {
      innerGrad.addColorStop(0, `rgba(196, 252, 255, ${0.92 * pulse})`);
      innerGrad.addColorStop(0.5, `rgba(74, 218, 255, ${0.78 * pulse})`);
      innerGrad.addColorStop(1, `rgba(164, 96, 248, ${0.85 * pulse})`);
    } else {
      innerGrad.addColorStop(0, "rgba(42, 20, 18, 0.85)");
      innerGrad.addColorStop(1, "rgba(18, 12, 16, 0.92)");
    }

    ctx.fillStyle = innerGrad;
    ctx.beginPath();
    ctx.moveTo(portal.x + 8, bottomY - 4);
    ctx.lineTo(portal.x + 11, portal.y + 16);
    ctx.lineTo(cx, portal.y + 8);
    ctx.lineTo(portal.x + portal.w - 11, portal.y + 16);
    ctx.lineTo(portal.x + portal.w - 8, bottomY - 4);
    ctx.closePath();
    ctx.fill();

    if (!portal.isOpen) {
      // Crossed orange lock bars while objectives remain.
      ctx.strokeStyle = "rgba(255, 134, 62, 0.75)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(portal.x + 12, portal.y + 20);
      ctx.lineTo(portal.x + portal.w - 12, bottomY - 10);
      ctx.moveTo(portal.x + portal.w - 12, portal.y + 20);
      ctx.lineTo(portal.x + 12, bottomY - 10);
      ctx.stroke();
    }

    if (portal.isOpen) {
      renderKeyPromptBadge(ctx, cx, portal.y - 16, "EXIT", "ENTER CHAMBER PORTAL", "cyan");
    } else {
      ctx.fillStyle = "rgba(255, 174, 114, 0.9)";
      ctx.font = '700 8px "Consolas", "Courier New", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText("EXIT LOCKED", cx, portal.y - 5);
    }

    ctx.restore();
  }

  /**
   * Renders movable obsidian lift & sky-bridge platforms with rail guides and glowing cores.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderMovingPlatforms(ctx) {
    const pz = engine.puzzles;
    if (!pz || pz.movingPlatforms.length === 0) {
      return;
    }

    const pulse = 0.75 + 0.25 * Math.sin(engine.totalTime * 4.0);
    ctx.save();

    for (let i = 0; i < pz.movingPlatforms.length; i++) {
      const mp = pz.movingPlatforms[i];
      const railStartX = mp.startX + mp.w * 0.5;
      const railStartY = mp.startY + mp.h * 0.5;
      const railEndX = mp.endX + mp.w * 0.5;
      const railEndY = mp.endY + mp.h * 0.5;

      // Track rail.
      ctx.strokeStyle = mp.active
        ? `rgba(82, 224, 255, ${0.42 * pulse})`
        : "rgba(92, 108, 138, 0.28)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(railStartX, railStartY);
      ctx.lineTo(railEndX, railEndY);
      ctx.stroke();

      // Track endpoint stops.
      ctx.fillStyle = mp.active ? "#8ef4ff" : "rgba(128, 148, 178, 0.45)";
      ctx.beginPath();
      ctx.arc(railStartX, railStartY, 3.2, 0, Math.PI * 2);
      ctx.arc(railEndX, railEndY, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Platform beveled metallic-obsidian body.
      ctx.fillStyle = mp.active ? "#152538" : "#121520";
      ctx.strokeStyle = mp.active
        ? `rgba(92, 232, 255, ${0.88 * pulse})`
        : "rgba(148, 122, 198, 0.45)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(mp.x, mp.y, mp.w, mp.h, 4);
      ctx.fill();
      ctx.stroke();

      // Thruster energy strip along top & center.
      ctx.fillStyle = mp.active
        ? `rgba(176, 124, 255, ${0.82 * pulse})`
        : "rgba(255, 132, 62, 0.42)";
      ctx.fillRect(mp.x + 8, mp.y + 3, mp.w - 16, 3);

      ctx.fillStyle = mp.active ? "#aef7ff" : "rgba(255, 176, 118, 0.72)";
      ctx.font = '700 7.5px "Consolas", "Courier New", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(mp.active ? mp.label : "LOCKED PLATFORM", mp.x + mp.w * 0.5, mp.y - 4);
    }

    ctx.restore();
  }

  /**
   * Renders interactive puzzle switches, player/shadow pressure plates, and crystalline energy nodes.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderPuzzleMechanisms(ctx) {
    const pz = engine.puzzles;
    if (!pz) {
      return;
    }

    const pulse = 0.76 + 0.24 * Math.sin(engine.totalTime * 4.4);
    ctx.save();

    // 1. Player Mechanical Lever Switches.
    for (let i = 0; i < pz.switches.length; i++) {
      const sw = pz.switches[i];
      const cx = sw.x + sw.w * 0.5;
      const baseY = sw.y + sw.h;

      // Pedestal base.
      ctx.fillStyle = "#121926";
      ctx.strokeStyle = sw.activated
        ? "#6af0ff"
        : sw.nearby
          ? "#a6f6ff"
          : "rgba(110, 194, 232, 0.62)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(cx - 13, baseY - 12, 26, 12, 3);
      ctx.fill();
      ctx.stroke();

      // Animated lever arm (-34 deg to +34 deg).
      const angle = -0.58 + sw.animProgress * 1.16;
      const tipX = cx + Math.sin(angle) * 20;
      const tipY = baseY - 10 - Math.cos(angle) * 20;

      ctx.strokeStyle = sw.activated ? "#b6fbff" : "#8ba8c4";
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx, baseY - 10);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      // Handle orb.
      ctx.fillStyle = sw.activated
        ? `rgba(92, 240, 255, ${pulse})`
        : sw.nearby
          ? "#7be8ff"
          : "#3e6f8c";
      ctx.beginPath();
      ctx.arc(tipX, tipY, 5, 0, Math.PI * 2);
      ctx.fill();

      // Label / context-sensitive prompt badge.
      if (!sw.activated && sw.nearby) {
        renderKeyPromptBadge(ctx, cx, sw.y - 14, "E", `FLIP ${sw.label}`, "cyan");
      } else {
        ctx.fillStyle = sw.activated ? "#c8fbff" : "rgba(176, 224, 248, 0.85)";
        ctx.font = '700 8px "Consolas", "Courier New", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(sw.activated ? `${sw.label}: ON` : sw.label, cx, sw.y - 3);
      }
    }

    // 2. Player & Shadow Pressure Plates.
    for (let i = 0; i < pz.plates.length; i++) {
      const plate = pz.plates[i];
      const cx = plate.x + plate.w * 0.5;
      const baseY = plate.y + plate.h;
      const isShadow = plate.ownerType === "shadow";
      const cond = checkPuzzleCondition(plate);
      const isLockedFlash = plate.lockFlash > 0.05;

      ctx.fillStyle = "#101321";
      ctx.strokeStyle = isLockedFlash
        ? `rgba(255, 118, 48, ${Math.min(1, plate.lockFlash)})`
        : plate.active
          ? isShadow
            ? "#dfacff"
            : "#78f2ff"
          : cond.met
            ? isShadow
              ? "rgba(176, 118, 248, 0.72)"
              : "rgba(78, 214, 248, 0.72)"
            : "rgba(255, 128, 62, 0.55)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(plate.x, baseY - 7, plate.w, 8, 3);
      ctx.fill();
      ctx.stroke();

      const depress = plate.active ? 2.5 : 0;
      ctx.fillStyle = isLockedFlash
        ? "rgba(255, 108, 46, 0.82)"
        : plate.active
          ? isShadow
            ? `rgba(188, 122, 255, ${0.9 * pulse})`
            : `rgba(76, 232, 255, ${0.9 * pulse})`
          : isShadow
            ? "rgba(134, 88, 214, 0.48)"
            : "rgba(62, 168, 214, 0.48)";
      ctx.fillRect(plate.x + 5, baseY - 10 + depress, plate.w - 10, 3.5);

      let tag = plate.label;
      if (plate.active) {
        tag = isShadow ? "ECHO ON" : "LIFT ACTIVE";
      } else if (!cond.met) {
        tag = "LOCKED";
      } else if (isShadow && plate.playerInside) {
        tag = "WAIT 3s ECHO";
      }

      if (plate.playerInside && !plate.active) {
        if (!cond.met) {
          renderKeyPromptBadge(ctx, cx, baseY - 22, "!", "LOCKED: LEVER FIRST", "hazard");
        } else if (isShadow) {
          renderKeyPromptBadge(ctx, cx, baseY - 22, "3s", "WAIT FOR SHADOW", "purple");
        }
      } else {
        ctx.fillStyle = isLockedFlash
          ? "#ffb482"
          : plate.active
            ? "#e6fcff"
            : cond.met
              ? isShadow
                ? "#dab8ff"
                : "#a8efff"
              : "rgba(255, 168, 104, 0.86)";
        ctx.font = '700 8px "Consolas", "Courier New", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(tag, cx, baseY - 13);
      }
    }

    // 3. Crystalline Energy Nodes.
    for (let i = 0; i < pz.nodes.length; i++) {
      const node = pz.nodes[i];
      const cx = node.x + node.w * 0.5;
      const baseY = node.y + node.h;
      const cond = checkPuzzleCondition(node);
      const isLockedFlash = node.lockFlash > 0.05;

      // Obsidian emitter cradle.
      ctx.fillStyle = "#141826";
      ctx.strokeStyle = isLockedFlash
        ? "#ff7a38"
        : node.activated
          ? "#8ef8ff"
          : cond.met
            ? "rgba(98, 230, 255, 0.85)"
            : "rgba(255, 138, 68, 0.52)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx - 15, baseY);
      ctx.lineTo(cx - 9, baseY - 14);
      ctx.lineTo(cx + 9, baseY - 14);
      ctx.lineTo(cx + 15, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const crystalY = baseY - 29 + Math.sin(engine.totalTime * 3.1 + i * 1.4) * 2.5;
      if (node.activated || cond.met) {
        const halo = ctx.createRadialGradient(cx, crystalY, 2, cx, crystalY, 24);
        halo.addColorStop(
          0,
          node.activated ? `rgba(118, 244, 255, ${0.58 * pulse})` : `rgba(88, 214, 255, ${0.26 * pulse})`
        );
        halo.addColorStop(
          0.6,
          node.activated ? `rgba(182, 122, 255, ${0.32 * pulse})` : "rgba(154, 102, 232, 0.14)"
        );
        halo.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, crystalY, 24, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = isLockedFlash
        ? "rgba(255, 114, 52, 0.72)"
        : node.activated
          ? "#d4fbff"
          : cond.met
            ? "rgba(86, 206, 248, 0.72)"
            : "rgba(92, 74, 128, 0.45)";
      ctx.strokeStyle = isLockedFlash
        ? "#ff9854"
        : node.activated
          ? "#4ce4ff"
          : cond.met
            ? "#84ecff"
            : "rgba(255, 152, 86, 0.75)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, crystalY - 12);
      ctx.lineTo(cx + 9, crystalY);
      ctx.lineTo(cx, crystalY + 12);
      ctx.lineTo(cx - 9, crystalY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (!node.activated && node.ownerType === "player" && node.nearby) {
        if (cond.met) {
          renderKeyPromptBadge(ctx, cx, crystalY - 24, "E", `SYNC ${node.label}`, "cyan");
        } else {
          renderKeyPromptBadge(ctx, cx, crystalY - 24, "T", "TRACE BLUEPRINT FIRST", "hazard");
        }
      } else {
        let nodeTag = node.label;
        if (node.activated) {
          nodeTag = `${node.label}: SYNCED`;
        } else if (node.ownerType === "player") {
          nodeTag = cond.met ? "READY — [E] SYNC" : "TRACE BLUEPRINT FIRST";
        } else {
          nodeTag = cond.met ? "SHADOW SYNCING" : "LOCKED";
        }

        ctx.fillStyle = isLockedFlash
          ? "#ffb482"
          : node.activated
            ? "#c8fbff"
            : cond.met
              ? "#9ef4ff"
              : "rgba(255, 174, 114, 0.85)";
        ctx.font = '700 8px "Consolas", "Courier New", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(nodeTag, cx, crystalY - 15);
      }
    }

    ctx.restore();
  }

  /**
   * Renders the full volcanic glass quarry environment across background and world layers.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   */
  function renderQuarryEnvironment(ctx, width, height) {
    renderSkyAndGlow(ctx, width, height);
    renderMountains(ctx, width, height);
    renderCavernRays(ctx, width, height);

    const { scale, offsetX, offsetY } = getWorldTransform(width, height);
    const visibleLeft = -offsetX / scale;
    const visibleRight = (width - offsetX) / scale;
    const visibleBottom = (height - offsetY) / scale;

    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    renderQuarryBackdropWalls(ctx);
    renderWorldBlueprintSlate(ctx);
    renderLavaFissures(ctx);
    renderShadowHazardZones(ctx);
    renderPuzzleConduits(ctx);
    renderObsidianPlatforms(ctx);
    renderMovingPlatforms(ctx);
    renderGlassFragmentsAndSparks(ctx);
    renderShadowMechanisms(ctx);
    renderPuzzleMechanisms(ctx);
    renderExitPortal(ctx);
    renderPantographs(ctx);
    renderShadowTrail(ctx);
    renderShadowCharacter(ctx, engine.shadow);
    renderPlayer(ctx, engine.player, CHARACTER_THEMES.PLAYER);
    renderClimbInteractionFeedback(ctx, engine.player);
    renderVfxSystem(ctx);
    renderLavaBasin(ctx, visibleLeft, visibleRight, visibleBottom);
    renderWorldParticles(ctx);

    ctx.restore();

    renderViewportEmbers(ctx, width, height);
    renderVignette(ctx, width, height);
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

    // Subtle dark atmospheric halo behind the title to preserve crisp contrast.
    const titleBacking = ctx.createRadialGradient(
      centerX,
      centerY,
      10,
      centerX,
      centerY,
      Math.min(width * 0.42, 360)
    );
    titleBacking.addColorStop(0, "rgba(6, 6, 10, 0.72)");
    titleBacking.addColorStop(1, "rgba(6, 6, 10, 0)");
    ctx.fillStyle = titleBacking;
    ctx.fillRect(
      centerX - Math.min(width * 0.45, 380),
      centerY - fontSize * 1.8,
      Math.min(width * 0.9, 760),
      fontSize * 3.6
    );

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${fontSize}px "Segoe UI", "Trebuchet MS", sans-serif`;

    // Subtle molten ambient glow behind the title.
    ctx.shadowColor = "rgba(255, 108, 36, 0.48)";
    ctx.shadowBlur = 24;
    ctx.fillStyle = "#f2ede6";
    ctx.fillText(CONFIG.TITLE_TEXT, centerX, centerY);

    // Crisp cyan hairline accent above and below the title.
    const ruleHalfWidth = Math.min(width * 0.28, 220);
    const ruleOffsetY = fontSize * 0.85;
    const ruleGradient = ctx.createLinearGradient(
      centerX - ruleHalfWidth,
      0,
      centerX + ruleHalfWidth,
      0
    );
    ruleGradient.addColorStop(0, "rgba(64, 212, 255, 0)");
    ruleGradient.addColorStop(0.5, "rgba(64, 212, 255, 0.78)");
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

  // ============================================================================
  // PHASE 14: PROFESSIONAL HUD & INTERFACE SYSTEM
  // ============================================================================

  const HUD_TONES = Object.freeze({
    cyan: {
      bg: "rgba(7, 15, 28, 0.9)",
      border: "rgba(84, 232, 255, 0.84)",
      keyBg: "rgba(22, 68, 96, 0.95)",
      keyText: "#b8f7ff",
      text: "#e4fbff"
    },
    purple: {
      bg: "rgba(18, 10, 34, 0.9)",
      border: "rgba(186, 122, 255, 0.86)",
      keyBg: "rgba(62, 28, 104, 0.95)",
      keyText: "#edd6ff",
      text: "#f4eaff"
    },
    hazard: {
      bg: "rgba(38, 13, 10, 0.92)",
      border: "rgba(255, 122, 54, 0.92)",
      keyBg: "rgba(116, 38, 16, 0.96)",
      keyText: "#ffd9b6",
      text: "#ffe8d2"
    }
  });

  /**
   * Computes responsive, non-overlapping HUD layout bounds across screen sizes.
   * Keeps all gameplay platforms, switches, pantographs, and player paths clear.
   * @param {number} width
   * @param {number} height
   * @returns {object}
   */
  function getHudLayout(width, height) {
    const pad = Math.round(Math.max(10, Math.min(width * 0.014, 18)));
    const topY = pad;

    const bpW = Math.round(Math.max(146, Math.min(width * 0.195, 232)));
    const bpH = Math.round(Math.min(Math.max(120, bpW * 0.8), height * 0.31));
    const bpHeaderH = Math.round(Math.max(22, bpH * 0.16));
    const bpFooterH = Math.round(Math.max(28, bpH * 0.22));
    const bpPadX = Math.round(Math.max(9, bpW * 0.055));
    const bpPadY = 5;

    const blueprint = {
      x: pad,
      y: topY,
      w: bpW,
      h: bpH,
      headerH: bpHeaderH,
      footerH: bpFooterH,
      plotX: pad + bpPadX,
      plotY: topY + bpHeaderH + bpPadY,
      plotW: Math.max(40, bpW - bpPadX * 2),
      plotH: Math.max(36, bpH - bpHeaderH - bpFooterH - bpPadY * 2)
    };

    const rightW = Math.round(Math.max(168, Math.min(width * 0.2, 236)));
    const rightX = width - pad - rightW;
    const shadowH = 68;
    const puzzleH = Math.round(Math.max(76, Math.min(height * 0.12, 86)));

    const shadow = { x: rightX, y: topY, w: rightW, h: shadowH };
    const puzzles = { x: rightX, y: topY + shadowH + 8, w: rightW, h: puzzleH };

    const gapLeft = blueprint.x + blueprint.w + 12;
    const gapRight = shadow.x - 12;
    const availCenter = gapRight - gapLeft;

    let playerStatus;
    let toastBaseY;
    if (availCenter >= 220) {
      const pw = Math.round(Math.min(348, availCenter));
      playerStatus = {
        x: Math.round(gapLeft + (availCenter - pw) * 0.5),
        y: topY,
        w: pw,
        h: 54,
        stacked: false
      };
      toastBaseY = topY + 54 + 8;
    } else {
      playerStatus = {
        x: pad,
        y: blueprint.y + blueprint.h + 8,
        w: blueprint.w,
        h: 52,
        stacked: true
      };
      toastBaseY = Math.max(playerStatus.y + playerStatus.h, puzzles.y + puzzles.h) + 8;
    }

    const controlsW = Math.round(Math.min(width - pad * 2, 740));
    const controlsH = 24;
    const controlsBar = {
      x: Math.round((width - controlsW) * 0.5),
      y: height - pad - controlsH + 2,
      w: controlsW,
      h: controlsH
    };

    return { blueprint, playerStatus, shadow, puzzles, controlsBar, toastBaseY };
  }

  /**
   * Draws a dark obsidian-slate HUD container with glow border, bevel sheen, and corner brackets.
   * @param {CanvasRenderingContext2D} ctx
   * @param {{x: number, y: number, w: number, h: number}} rect
   * @param {object} options
   */
  function drawHudPanelFrame(ctx, rect, options) {
    const opts = options || {};
    const topColor = opts.topColor || "rgba(11, 16, 30, 0.90)";
    const bottomColor = opts.bottomColor || "rgba(7, 10, 20, 0.93)";
    const borderColor = opts.borderColor || "rgba(86, 224, 255, 0.56)";
    const bracketColor = opts.bracketColor || "#aef6ff";
    const glowColor = opts.glowColor || "rgba(0, 0, 0, 0)";
    const glowBlur = opts.glowBlur || 0;
    const radius = opts.radius || 8;

    ctx.save();
    ctx.shadowColor = "rgba(2, 5, 12, 0.72)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;

    const bgGrad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
    bgGrad.addColorStop(0, topColor);
    bgGrad.addColorStop(1, bottomColor);
    ctx.fillStyle = bgGrad;
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, radius);
    ctx.fill();

    ctx.shadowColor = glowColor;
    ctx.shadowBlur = glowBlur;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = opts.lineWidth || 1.3;
    ctx.stroke();

    ctx.shadowBlur = 0;

    // Subtle top specular hairline inside the glass frame.
    ctx.strokeStyle = "rgba(220, 246, 255, 0.14)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rect.x + 8, rect.y + 1.5);
    ctx.lineTo(rect.x + rect.w - 8, rect.y + 1.5);
    ctx.stroke();

    // Precision corner registration brackets.
    const cLen = opts.bracketLen || 6;
    ctx.strokeStyle = bracketColor;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(rect.x + 2, rect.y + cLen + 2);
    ctx.lineTo(rect.x + 2, rect.y + 2);
    ctx.lineTo(rect.x + cLen + 2, rect.y + 2);

    ctx.moveTo(rect.x + rect.w - cLen - 2, rect.y + 2);
    ctx.lineTo(rect.x + rect.w - 2, rect.y + 2);
    ctx.lineTo(rect.x + rect.w - 2, rect.y + cLen + 2);

    ctx.moveTo(rect.x + 2, rect.y + rect.h - cLen - 2);
    ctx.lineTo(rect.x + 2, rect.y + rect.h - 2);
    ctx.lineTo(rect.x + cLen + 2, rect.y + rect.h - 2);

    ctx.moveTo(rect.x + rect.w - cLen - 2, rect.y + rect.h - 2);
    ctx.lineTo(rect.x + rect.w - 2, rect.y + rect.h - 2);
    ctx.lineTo(rect.x + rect.w - 2, rect.y + rect.h - cLen - 2);
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Draws a rounded HUD progress bar with smooth fill and bright leading highlight.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x
   * @param {number} y
   * @param {number} w
   * @param {number} h
   * @param {number} ratio
   * @param {string} fillColor
   * @param {string} trackColor
   */
  function drawHudProgressBar(ctx, x, y, w, h, ratio, fillColor, trackColor) {
    const clamped = Math.max(0, Math.min(1, ratio));
    const r = Math.min(h * 0.5, 4);

    ctx.save();
    ctx.fillStyle = trackColor || "rgba(22, 32, 54, 0.85)";
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();

    if (clamped > 0.01) {
      const fillW = Math.max(h, w * clamped);
      ctx.fillStyle = fillColor || "#5ce4ff";
      ctx.beginPath();
      ctx.roundRect(x, y, fillW, h, r);
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * Wraps short HUD text cleanly across up to 2 lines within maxWidth.
   * @param {CanvasRenderingContext2D} ctx
   * @param {string} text
   * @param {number} maxWidth
   * @returns {Array<string>}
   */
  function wrapHudText(ctx, text, maxWidth) {
    if (!text) {
      return [];
    }
    const words = text.split(" ");
    const lines = [];
    let current = "";

    for (let i = 0; i < words.length; i++) {
      const candidate = current ? `${current} ${words[i]}` : words[i];
      if (ctx.measureText(candidate).width <= maxWidth || !current) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
        if (lines.length === 1 && i < words.length - 1) {
          // Join remainder cleanly on line 2 and rely on fillText maxWidth clamp if very tight.
          const rest = words.slice(i).join(" ");
          lines.push(rest);
          return lines;
        }
      }
    }
    if (current) {
      lines.push(current);
    }
    return lines.slice(0, 2);
  }

  /**
   * Draws a readable floating keycap interaction prompt pill near world objects or mechanisms.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} cx
   * @param {number} y
   * @param {string} keyText
   * @param {string} actionText
   * @param {"cyan"|"purple"|"hazard"} tone
   */
  function renderKeyPromptBadge(ctx, cx, y, keyText, actionText, tone) {
    const palette = HUD_TONES[tone] || HUD_TONES.cyan;
    ctx.save();
    ctx.font = '700 9.5px "Segoe UI", "Trebuchet MS", sans-serif';
    const actionW = ctx.measureText(actionText).width;
    ctx.font = '700 9px "Consolas", "Courier New", monospace';
    const keyW = Math.max(16, ctx.measureText(keyText).width + 8);

    const padX = 7;
    const gap = 6;
    const pillW = Math.ceil(padX * 2 + keyW + gap + actionW);
    const pillH = 20;
    const safeCx = Math.max(pillW * 0.5 + 8, Math.min(CONFIG.WORLD_WIDTH - pillW * 0.5 - 8, cx));
    const rx = safeCx - pillW * 0.5;
    const ry = y - pillH * 0.5;

    ctx.fillStyle = palette.bg;
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(rx, ry, pillW, pillH, 10);
    ctx.fill();
    ctx.stroke();

    // Keycap badge.
    ctx.fillStyle = palette.keyBg;
    ctx.beginPath();
    ctx.roundRect(rx + padX, ry + 3, keyW, pillH - 6, 4);
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 0.9;
    ctx.stroke();

    ctx.fillStyle = palette.keyText;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(keyText, rx + padX + keyW * 0.5, y + 0.5);

    ctx.fillStyle = palette.text;
    ctx.font = '700 9.5px "Segoe UI", "Trebuchet MS", sans-serif';
    ctx.textAlign = "left";
    ctx.fillText(actionText, rx + padX + keyW + gap, y + 0.5);
    ctx.restore();
  }

  /**
   * Computes readable surface, hazard warning, and context action details for the player HUD.
   * @param {object} player
   * @returns {object}
   */
  function getPlayerSurfaceInfo(player) {
    if (!player) {
      return {
        stateText: "OFFLINE",
        surfaceText: "QUARRY",
        contextText: "STANDBY",
        isDanger: false
      };
    }

    const animMap = {
      idle: "READY",
      walk: "MOVING",
      jump: "ASCENDING",
      fall: "AIRBORNE",
      climb: "CLIMBING"
    };
    const stateText = animMap[player.anim.state] || "ACTIVE";

    let surfaceText = "AIRBORNE";
    let isDanger = false;

    if (player.climb) {
      const linkLabel = player.climb.pantographId.replace("-pantograph", "").toUpperCase();
      surfaceText = `ARM: ${linkLabel}`;
    } else if (player.onGround) {
      if (player.standingPlatformId === "quarry-ground") {
        surfaceText = "QUARRY FLOOR";
      } else if (player.standingPlatformId) {
        const glassPlat = engine.platforms.find((p) => p.id === player.standingPlatformId);
        const movingPlat =
          engine.puzzles &&
          findPuzzleItemById(engine.puzzles.movingPlatforms, player.standingPlatformId);

        if (glassPlat && glassPlat.fragile) {
          isDanger = glassPlat.state === "cracking";
          surfaceText = isDanger ? "CRACKING GLASS!" : "FRAGILE GLASS";
        } else if (movingPlat) {
          surfaceText = movingPlat.label;
        } else {
          surfaceText = player.standingPlatformId.replace(/-/g, " ").toUpperCase();
        }
      }
    }

    let contextText = engine.shadow && engine.shadow.active ? "ECHO ACTIVE" : "FREE MOVE";
    const pz = engine.puzzles;
    if (player.climb) {
      contextText = "[E] DROP  |  [W/S] CLIMB";
    } else if (pz && pz.nearbyInteractableId) {
      contextText = "[E] ACTIVATE";
    } else if (player.nearbyClimbTarget) {
      contextText = "[E] GRAB LINKAGE";
    } else if (engine.blueprint && !engine.blueprint.isProjected) {
      contextText = "[T] PROJECT BLUEPRINT";
    } else if (engine.blueprint && !engine.blueprint.isComplete) {
      contextText = "[Q/1-6 + F] TRACE";
    }

    return { stateText, surfaceText, contextText, isDanger };
  }

  /**
   * Draws a clean, responsive bottom control legend strip matching the dark volcanic theme.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   */
  function renderControlsHint(ctx, width, height) {
    const layout = getHudLayout(width, height || engine.height);
    const bar = layout.controlsBar;
    const label =
      bar.w < 540
        ? "A/D MOVE  ·  SPACE JUMP  ·  E USE/CLIMB  ·  T PROJECT  ·  V VFX  ·  M AUDIO"
        : `[A/D] MOVE  |  [SPACE] JUMP  |  [E] USE  |  [T] PROJECT  |  [1-6+F] TRACE  |  [V] VFX (${engine.vfxQuality.toUpperCase()})  |  [M] ${engine.audio.settings.muted ? "MUTED" : "AUDIO"}`;
    const fontSize = Math.max(9.5, Math.min(bar.w * 0.0155, 11.5));

    ctx.save();
    ctx.fillStyle = "rgba(8, 11, 20, 0.82)";
    ctx.strokeStyle = "rgba(78, 224, 255, 0.36)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(bar.x, bar.y, bar.w, bar.h, bar.h * 0.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(218, 238, 250, 0.9)";
    ctx.font = `600 ${fontSize}px "Segoe UI", "Trebuchet MS", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, bar.x + bar.w * 0.5, bar.y + bar.h * 0.5 + 0.5, bar.w - 22);
    ctx.restore();
  }

  /**
   * Computes responsive panel & inner drafting plot bounds for the miniature blueprint UI.
   * @param {number} width
   * @param {number} height
   * @returns {object}
   */
  function getBlueprintPanelRect(width, height) {
    return getHudLayout(width, height).blueprint;
  }

  /**
   * Projects a normalized blueprint node (0..1) into any target rectangle.
   * Reusable for both the miniature panel and giant wall projection in Phase 9.
   * @param {{nx: number, ny: number}} node
   * @param {{x: number, y: number, w: number, h: number}} rect
   * @returns {{x: number, y: number}}
   */
  function projectBlueprintPoint(node, rect) {
    return {
      x: rect.x + node.nx * rect.w,
      y: rect.y + node.ny * rect.h
    };
  }

  /**
   * Draws the technical dark-blue grid, scan sheen, and fine ruler ticks inside a plot rect.
   * @param {CanvasRenderingContext2D} ctx
   * @param {{x: number, y: number, w: number, h: number}} plotRect
   */
  function renderBlueprintGrid(ctx, plotRect) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(plotRect.x, plotRect.y, plotRect.w, plotRect.h);
    ctx.clip();

    // Subtle minor and major cyanotype drafting grid.
    const minorStep = Math.max(8, plotRect.w / 16);
    const majorEvery = 4;

    ctx.lineWidth = 0.75;
    for (let i = 0, x = plotRect.x; x <= plotRect.x + plotRect.w + 0.5; i++, x += minorStep) {
      ctx.strokeStyle = i % majorEvery === 0 ? PALETTE.blueprintGridMajor : PALETTE.blueprintGridMinor;
      ctx.beginPath();
      ctx.moveTo(x, plotRect.y);
      ctx.lineTo(x, plotRect.y + plotRect.h);
      ctx.stroke();
    }

    for (let j = 0, y = plotRect.y; y <= plotRect.y + plotRect.h + 0.5; j++, y += minorStep) {
      ctx.strokeStyle = j % majorEvery === 0 ? PALETTE.blueprintGridMajor : PALETTE.blueprintGridMinor;
      ctx.beginPath();
      ctx.moveTo(plotRect.x, y);
      ctx.lineTo(plotRect.x + plotRect.w, y);
      ctx.stroke();
    }

    // Fine engineering ruler ticks along top and left plot margins.
    const tickStep = minorStep * 0.5;
    ctx.strokeStyle = "rgba(116, 232, 255, 0.42)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let i = 0, x = plotRect.x; x <= plotRect.x + plotRect.w; i++, x += tickStep) {
      const tickLen = i % 4 === 0 ? 5 : 2.5;
      ctx.moveTo(x, plotRect.y);
      ctx.lineTo(x, plotRect.y + tickLen);
    }
    for (let j = 0, y = plotRect.y; y <= plotRect.y + plotRect.h; j++, y += tickStep) {
      const tickLen = j % 4 === 0 ? 5 : 2.5;
      ctx.moveTo(plotRect.x, y);
      ctx.lineTo(plotRect.x + tickLen, y);
    }
    ctx.stroke();

    // Subtle animated drafting scan beam across the schematic.
    const scanProgress = (engine.totalTime * 0.22) % 1.3;
    const scanX = plotRect.x + (scanProgress - 0.15) * plotRect.w;
    const scanGrad = ctx.createLinearGradient(scanX - 18, 0, scanX + 18, 0);
    scanGrad.addColorStop(0, "rgba(82, 226, 255, 0)");
    scanGrad.addColorStop(0.5, "rgba(82, 226, 255, 0.08)");
    scanGrad.addColorStop(1, "rgba(82, 226, 255, 0)");
    ctx.fillStyle = scanGrad;
    ctx.fillRect(plotRect.x, plotRect.y, plotRect.w, plotRect.h);

    ctx.restore();
  }

  /**
   * Draws a blueprint geometric schematic, reference points, and dimension indicators
   * inside any target rectangle (reusable for Phase 9 wall projection).
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} blueprint
   * @param {{x: number, y: number, w: number, h: number}} plotRect
   * @param {object} [options]
   */
  function renderBlueprintGeometry(ctx, blueprint, plotRect, options) {
    if (!blueprint) {
      return;
    }

    const opts = options || {};
    const showDimensions = opts.showDimensions !== false;
    const showLabels = opts.showLabels !== false;
    const isInteractive = opts.interactive === true;
    const isMini = opts.isMini === true;
    const pulse = 0.8 + 0.2 * Math.sin(engine.totalTime * 2.4);
    if (!blueprint._projPoints || blueprint._projPoints.length !== blueprint.nodes.length) {
      blueprint._projPoints = new Array(blueprint.nodes.length);
      for (let i = 0; i < blueprint.nodes.length; i++) {
        blueprint._projPoints[i] = { id: blueprint.nodes[i].id, kind: blueprint.nodes[i].kind, x: 0, y: 0 };
      }
    }
    const points = blueprint._projPoints;
    const minX = plotRect.x + plotRect.w * 0.08;
    const maxX = plotRect.x + plotRect.w * 0.92;
    const minY = plotRect.y + plotRect.h * 0.1;
    const maxY = plotRect.y + plotRect.h * 0.9;
    const spanX = maxX - minX;
    const spanY = maxY - minY;
    for (let i = 0; i < blueprint.nodes.length; i++) {
      const node = blueprint.nodes[i];
      points[i].id = node.id;
      points[i].kind = node.kind;
      points[i].x = minX + node.nx * spanX;
      points[i].y = minY + node.ny * spanY;
    }

    ctx.save();

    // 1. Dashed construction & alignment reference lines.
    ctx.strokeStyle = `rgba(92, 214, 255, ${isInteractive && !isMini ? 0.24 : 0.38 * pulse})`;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    for (let i = 0; i < blueprint.constructionSegments.length; i++) {
      const [ia, ib] = blueprint.constructionSegments[i];
      const a = points[ia];
      const b = points[ib];
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // 2. Primary blueprint lines (distinguish remaining guides vs completed glowing traces).
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (let i = 0; i < blueprint.primarySegments.length; i++) {
      const [ia, ib] = blueprint.primarySegments[i];
      const a = points[ia];
      const b = points[ib];
      const done = blueprint.completedSegments && blueprint.completedSegments[i];
      const animT = done ? blueprint.segmentAnim[i] : 0;

      if (!isInteractive || !blueprint.isProjected) {
        ctx.strokeStyle = PALETTE.blueprintLineGlow;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        ctx.strokeStyle = PALETTE.blueprintLineCore;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        continue;
      }

      // Guide line for remaining untraced segment.
      ctx.strokeStyle = isMini
        ? "rgba(88, 212, 255, 0.34)"
        : "rgba(74, 206, 250, 0.42)";
      ctx.lineWidth = isMini ? 1.2 : 1.5;
      ctx.setLineDash(isMini ? [2, 2] : [5, 4]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Animated luminous trace over completed segment.
      if (done && animT > 0) {
        const endX = a.x + (b.x - a.x) * animT;
        const endY = a.y + (b.y - a.y) * animT;

        ctx.strokeStyle = blueprint.isComplete
          ? `rgba(116, 248, 255, ${0.58 * pulse})`
          : "rgba(66, 216, 255, 0.5)";
        ctx.lineWidth = isMini ? 4.4 : 6.2;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        ctx.strokeStyle = "#e6fcff";
        ctx.lineWidth = isMini ? 1.8 : 2.3;
        ctx.stroke();

        // Flowing cyan shimmer dashes along completed trace segments.
        if (engine.vfxQuality !== VFX_QUALITY.MINIMAL && animT >= 0.99) {
          ctx.save();
          ctx.strokeStyle = blueprint.isComplete
            ? `rgba(232, 254, 255, ${0.62 * pulse})`
            : "rgba(182, 248, 255, 0.48)";
          ctx.lineWidth = isMini ? 1.4 : 2.0;
          ctx.setLineDash([4, 8]);
          ctx.lineDashOffset = -engine.totalTime * 28;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(endX, endY);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
      }
    }

    // 2b. Interactive preview tether & invalid connection error flash.
    if (isInteractive && blueprint.isProjected) {
      if (
        blueprint.selectedNodeIndex !== null &&
        blueprint.cursorNodeIndex !== blueprint.selectedNodeIndex
      ) {
        const fromPt = points[blueprint.selectedNodeIndex];
        const toPt = points[blueprint.cursorNodeIndex];
        ctx.strokeStyle = "rgba(180, 248, 255, 0.65)";
        ctx.lineWidth = isMini ? 1 : 1.4;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(fromPt.x, fromPt.y);
        ctx.lineTo(toPt.x, toPt.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (blueprint.errorFeedback) {
        const err = blueprint.errorFeedback;
        const alpha = Math.max(0, err.timer / err.duration);
        const a = points[err.from];
        const b = points[err.to];
        ctx.strokeStyle = `rgba(255, 96, 56, ${0.85 * alpha})`;
        ctx.lineWidth = isMini ? 2.2 : 3.2;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    // 3. Dimension callouts along baseline and vertical axis.
    if (showDimensions && points.length >= 5) {
      const baseL = points[0];
      const baseR = points[1];
      const apex = points[4];
      const dimY = Math.min(plotRect.y + plotRect.h - 4, baseL.y + 10);
      const dimX = Math.min(plotRect.x + plotRect.w - 4, baseR.x + 11);

      ctx.strokeStyle = "rgba(116, 228, 255, 0.55)";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      // Horizontal width indicator.
      ctx.moveTo(baseL.x, dimY - 3);
      ctx.lineTo(baseL.x, dimY + 3);
      ctx.moveTo(baseR.x, dimY - 3);
      ctx.lineTo(baseR.x, dimY + 3);
      ctx.moveTo(baseL.x, dimY);
      ctx.lineTo(baseR.x, dimY);
      // Vertical height indicator.
      ctx.moveTo(dimX - 3, apex.y);
      ctx.lineTo(dimX + 3, apex.y);
      ctx.moveTo(dimX - 3, baseR.y);
      ctx.lineTo(dimX + 3, baseR.y);
      ctx.moveTo(dimX, apex.y);
      ctx.lineTo(dimX, baseR.y);
      ctx.stroke();

      ctx.fillStyle = "rgba(176, 240, 255, 0.85)";
      ctx.font = '600 8.5px "Consolas", "Courier New", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(`${blueprint.widthUnits}u`, (baseL.x + baseR.x) * 0.5, dimY - 1);

      ctx.save();
      ctx.translate(dimX - 2, (apex.y + baseR.y) * 0.5);
      ctx.rotate(-Math.PI * 0.5);
      ctx.textBaseline = "bottom";
      ctx.fillText(`${blueprint.heightUnits}u`, 0, 0);
      ctx.restore();
    }

    // 4. Labeled circular/anchor reference nodes with selection & cursor feedback.
    for (let i = 0; i < points.length; i++) {
      const pt = points[i];
      const isAnchor = pt.kind === "anchor";
      const isApex = pt.kind === "apex";
      const isSelected = isInteractive && blueprint.isProjected && blueprint.selectedNodeIndex === i;
      const isCursor =
        isInteractive &&
        blueprint.isProjected &&
        !blueprint.isComplete &&
        blueprint.cursorNodeIndex === i;

      ctx.fillStyle = `rgba(66, 216, 255, ${(isSelected ? 0.55 : 0.32) * pulse})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, (isApex ? 6.5 : 5) + (isSelected ? 3 : 0), 0, Math.PI * 2);
      ctx.fill();

      if (isSelected) {
        ctx.strokeStyle = "#fff2b8";
        ctx.lineWidth = isMini ? 1.5 : 2;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, isMini ? 6.5 : 9, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (isCursor) {
        ctx.strokeStyle = `rgba(128, 246, 255, ${0.95 * pulse})`;
        ctx.lineWidth = isMini ? 1.2 : 1.6;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, (isMini ? 5.2 : 7.5) + Math.sin(engine.totalTime * 6) * 1.1, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (isAnchor) {
        const halfBox = isMini ? 3 : 3.8;
        ctx.fillStyle = isSelected ? "#1d4f78" : "#081c36";
        ctx.strokeStyle = isSelected ? "#fff2b8" : PALETTE.blueprintLineCore;
        ctx.lineWidth = 1.2;
        ctx.fillRect(pt.x - halfBox, pt.y - halfBox, halfBox * 2, halfBox * 2);
        ctx.strokeRect(pt.x - halfBox, pt.y - halfBox, halfBox * 2, halfBox * 2);
      } else {
        const radius = (isApex ? 3.2 : 2.6) * (isMini ? 1 : 1.25);
        ctx.fillStyle = isSelected ? "#fff2b8" : isApex ? "#d8fbff" : "#0b2444";
        ctx.strokeStyle = isSelected ? "#fff2b8" : PALETTE.blueprintLineCore;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      if (showLabels) {
        ctx.fillStyle = isCursor ? "#ffffff" : PALETTE.blueprintLabel;
        ctx.font = `700 ${isMini ? 8.5 : 9.5}px "Consolas", "Courier New", monospace`;
        ctx.textAlign = "left";
        ctx.textBaseline = "bottom";
        const tag = isMini ? pt.id : `${i + 1}:${pt.id}`;
        ctx.fillText(tag, pt.x + (isMini ? 5 : 7), pt.y - 3);
      }
    }

    ctx.restore();
  }

  /**
   * Draws the technical miniature blueprint & trace status panel neatly on screen.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   */
  function renderMiniatureBlueprintUI(ctx, width, height) {
    const bp = engine.blueprint;
    if (!bp) {
      return;
    }

    const rect = getBlueprintPanelRect(width, height);
    const hud = engine.hud;
    const progress = getBlueprintProgress(bp);
    const remaining = Math.max(0, progress.total - progress.completed);
    const smoothRatio = hud ? hud.blueprintProgressSmooth : progress.ratio;
    const pulse = 0.78 + 0.22 * Math.sin(engine.totalTime * 4.0);

    const plotRect = {
      x: rect.plotX,
      y: rect.plotY,
      w: rect.plotW,
      h: rect.plotH
    };

    drawHudPanelFrame(ctx, rect, {
      topColor: PALETTE.blueprintBgTop,
      bottomColor: PALETTE.blueprintBgBottom,
      borderColor: bp.isComplete
        ? `rgba(116, 246, 255, ${0.9 * pulse})`
        : bp.isProjected
          ? "rgba(86, 224, 255, 0.78)"
          : PALETTE.blueprintBorder,
      bracketColor: bp.isComplete ? "#d6fbff" : "#96ecff",
      glowColor: bp.isComplete ? "rgba(76, 224, 255, 0.45)" : "rgba(0, 0, 0, 0)",
      glowBlur: bp.isComplete ? 14 : 0
    });

    ctx.save();

    // Header divider & labels ("MINI BLUEPRINT" + active scale badge).
    const headerBottom = rect.y + rect.headerH;
    ctx.strokeStyle = "rgba(74, 218, 255, 0.28)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rect.x + 8, headerBottom);
    ctx.lineTo(rect.x + rect.w - 8, headerBottom);
    ctx.stroke();

    const titleFont = Math.max(9, Math.min(11, rect.w * 0.048));
    ctx.fillStyle = "#dcf8ff";
    ctx.font = `700 ${titleFont}px "Segoe UI", "Trebuchet MS", sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(bp.title, rect.x + 10, rect.y + rect.headerH * 0.5 + 0.5);

    ctx.fillStyle = bp.isProjected ? "#9ef6ff" : "rgba(122, 232, 255, 0.9)";
    ctx.font = `700 ${Math.max(8, titleFont - 1.5)}px "Consolas", "Courier New", monospace`;
    ctx.textAlign = "right";
    ctx.fillText(`1:${bp.scaleFactor}`, rect.x + rect.w - 10, rect.y + rect.headerH * 0.5 + 0.5);

    // Inner drafting grid frame.
    ctx.strokeStyle = "rgba(74, 218, 255, 0.35)";
    ctx.lineWidth = 1;
    ctx.strokeRect(plotRect.x, plotRect.y, plotRect.w, plotRect.h);

    renderBlueprintGrid(ctx, plotRect);
    renderBlueprintGeometry(ctx, bp, plotRect, {
      showDimensions: true,
      showLabels: true,
      interactive: true,
      isMini: true
    });

    // Footer divider, animated trace bar, completed/remaining readout, and scale status.
    const footerTop = rect.y + rect.h - rect.footerH;
    ctx.strokeStyle = "rgba(74, 218, 255, 0.24)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rect.x + 8, footerTop);
    ctx.lineTo(rect.x + rect.w - 8, footerTop);
    ctx.stroke();

    const footerFont = Math.max(7.5, Math.min(9.5, rect.w * 0.042));
    const row1Y = footerTop + rect.footerH * 0.34;
    const barY = footerTop + rect.footerH * 0.68;

    ctx.font = `700 ${footerFont}px "Consolas", "Courier New", monospace`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillStyle = bp.isComplete ? "#c8fbff" : "rgba(176, 236, 255, 0.92)";
    const progressLabel = bp.isComplete
      ? `TRACED ${progress.completed}/${progress.total}`
      : `${progress.completed}/${progress.total} · ${remaining} LEFT`;
    ctx.fillText(progressLabel, rect.x + 10, row1Y);

    ctx.textAlign = "right";
    ctx.fillStyle = bp.isComplete ? "#8ef8ff" : bp.isProjected ? "#7ee8ff" : "rgba(148, 214, 248, 0.85)";
    ctx.fillText(
      bp.isComplete ? "COMPLETE" : bp.isProjected ? `x${bp.scaleFactor} LIVE` : "[T] PROJECT",
      rect.x + rect.w - 10,
      row1Y
    );

    drawHudProgressBar(
      ctx,
      rect.x + 10,
      barY,
      rect.w - 20,
      4,
      smoothRatio,
      bp.isComplete ? "#8ef8ff" : "#44d4ff",
      "rgba(16, 44, 72, 0.85)"
    );

    ctx.restore();
  }

  /**
   * Draws the top-center Player Status Panel showing explorer state, footing, hazards, and prompt readiness.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   */
  function renderPlayerStatusPanel(ctx, width, height) {
    const player = engine.player;
    if (!player) {
      return;
    }

    const rect = getHudLayout(width, height).playerStatus;
    const info = getPlayerSurfaceInfo(player);
    const hud = engine.hud;
    const pulse = 0.76 + 0.24 * Math.sin(engine.totalTime * 4.6);

    drawHudPanelFrame(ctx, rect, {
      borderColor: info.isDanger
        ? `rgba(255, 118, 52, ${0.9 * pulse})`
        : player.climb
          ? `rgba(110, 242, 255, ${0.82 * pulse})`
          : "rgba(82, 218, 255, 0.54)",
      bracketColor: info.isDanger ? "#ffc292" : "#b2f6ff",
      glowColor: info.isDanger ? "rgba(255, 108, 42, 0.4)" : "rgba(72, 214, 255, 0.18)",
      glowBlur: info.isDanger ? 12 : 6
    });

    ctx.save();

    // Explorer visor crest icon on left.
    const crestX = rect.x + 22;
    const crestY = rect.y + rect.h * 0.46;
    ctx.fillStyle = "rgba(18, 30, 50, 0.95)";
    ctx.strokeStyle = info.isDanger ? "#ff8c42" : "#56dfff";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(crestX, crestY, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing cyan visor slit inside crest facing player direction.
    const visorShift = (player.facing || 1) * 2.2;
    ctx.fillStyle = info.isDanger ? "#ff9e58" : `rgba(128, 246, 255, ${pulse})`;
    ctx.beginPath();
    ctx.roundRect(crestX - 5.5 + visorShift, crestY - 2, 11, 4, 2);
    ctx.fill();

    const textLeft = rect.x + 41;
    const rightMargin = rect.x + rect.w - 11;
    const rowTopY = rect.y + 15;
    const rowMidY = rect.y + 32;

    ctx.fillStyle = "#e2f6ff";
    ctx.font = '700 9.5px "Segoe UI", "Trebuchet MS", sans-serif';
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("EXPLORER", textLeft, rowTopY);

    ctx.fillStyle = info.isDanger ? "#ffb882" : "#86f0ff";
    ctx.font = '700 9px "Consolas", "Courier New", monospace';
    ctx.textAlign = "right";
    ctx.fillText(info.stateText, rightMargin, rowTopY);

    ctx.textAlign = "left";
    ctx.fillStyle = info.isDanger ? "#ffad78" : "rgba(186, 226, 246, 0.9)";
    ctx.font = '600 8.5px "Consolas", "Courier New", monospace';
    const maxSurfW = rect.stacked ? rect.w - 50 : Math.max(80, rect.w * 0.44);
    ctx.fillText(info.surfaceText, textLeft, rowMidY, maxSurfW);

    if (!rect.stacked) {
      ctx.textAlign = "right";
      ctx.fillStyle = player.climb || (engine.puzzles && engine.puzzles.nearbyInteractableId) || player.nearbyClimbTarget
        ? "#c8fbff"
        : "rgba(156, 206, 236, 0.85)";
      ctx.font = '700 8px "Consolas", "Courier New", monospace';
      ctx.fillText(info.contextText, rightMargin, rowMidY, Math.max(70, rect.w * 0.42));
    }

    // Momentum / linkage activity bar along bottom edge of card.
    const motionRatio = hud ? hud.playerMotionSmooth : 0;
    drawHudProgressBar(
      ctx,
      textLeft,
      rect.y + rect.h - 10,
      rect.w - (textLeft - rect.x) - 11,
      3.5,
      motionRatio,
      info.isDanger ? "#ff8a3c" : player.climb ? "#9ef8ff" : "#4cd6ff",
      "rgba(20, 32, 54, 0.88)"
    );

    ctx.restore();
  }

  /**
   * Draws a top-right Shadow Replay Status card showing exact 3.0s delay, mechanism triggers, and hazards.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   */
  function renderShadowStatusUI(ctx, width, height) {
    const shadow = engine.shadow;
    const sw = engine.shadowWorld;
    if (!shadow) {
      return;
    }

    const rect = getHudLayout(width, height || engine.height).shadow;
    const hud = engine.hud;
    const pulse = 0.74 + 0.26 * Math.sin(engine.totalTime * 4.5);
    const inHazard = Boolean(sw && sw.activeHazardId);
    const mechPulse = hud ? hud.shadowMechanismPulse : 0;
    const triggerLabel = hud ? hud.shadowTriggerLabel : "STANDBY";

    drawHudPanelFrame(ctx, rect, {
      topColor: "rgba(16, 10, 30, 0.90)",
      bottomColor: "rgba(10, 7, 22, 0.94)",
      borderColor: inHazard
        ? `rgba(255, 114, 46, ${0.92 * pulse})`
        : mechPulse > 0.1
          ? `rgba(210, 148, 255, ${0.88 * pulse})`
          : shadow.active
            ? "rgba(176, 114, 255, 0.74)"
            : "rgba(138, 102, 224, 0.5)",
      bracketColor: inHazard ? "#ffb982" : "#dfc2ff",
      glowColor: inHazard
        ? "rgba(255, 96, 36, 0.45)"
        : mechPulse > 0.1
          ? "rgba(182, 114, 255, 0.42)"
          : "rgba(0, 0, 0, 0)",
      glowBlur: inHazard || mechPulse > 0.1 ? 12 : 0
    });

    ctx.save();

    // Status indicator dot.
    ctx.fillStyle = inHazard
      ? `rgba(255, 134, 52, ${pulse})`
      : shadow.active
        ? `rgba(196, 134, 255, ${pulse})`
        : "rgba(128, 224, 255, 0.85)";
    ctx.beginPath();
    ctx.arc(rect.x + 13, rect.y + 13, 3.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#efe4ff";
    ctx.font = '700 9.5px "Segoe UI", "Trebuchet MS", sans-serif';
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("SHADOW ECHO", rect.x + 21, rect.y + 13.5);

    ctx.fillStyle = inHazard ? "#ffb478" : shadow.active ? "#d8b4ff" : "#96ecff";
    ctx.font = '700 9px "Consolas", "Courier New", monospace';
    ctx.textAlign = "right";
    ctx.fillText(
      inHazard
        ? "THERMAL HAZARD"
        : shadow.active
          ? "DELAY -3.00s"
          : `SYNC ${shadow.remainingDelay.toFixed(1)}s`,
      rect.x + rect.w - 10,
      rect.y + 13.5
    );

    // 3.0s charge / echo stability bar.
    const ratio = !shadow.active
      ? Math.max(0, Math.min(1, 1 - shadow.remainingDelay / shadow.delaySeconds))
      : sw
        ? sw.stability / 100
        : 1;
    drawHudProgressBar(
      ctx,
      rect.x + 10,
      rect.y + 25,
      rect.w - 20,
      4,
      ratio,
      inHazard ? "#ff7e36" : shadow.active ? "#b97aff" : "#6ee4ff",
      "rgba(34, 18, 58, 0.9)"
    );

    // Active mechanism trigger indicator row + Vault Gate/Relay states.
    ctx.font = '700 8px "Consolas", "Courier New", monospace';
    ctx.textAlign = "left";
    ctx.fillStyle = mechPulse > 0.1 ? "#f2dbff" : "rgba(198, 174, 240, 0.86)";
    ctx.fillText(
      triggerLabel,
      rect.x + 10,
      rect.y + 40,
      rect.w * 0.56
    );

    if (sw) {
      ctx.textAlign = "right";
      if (sw.gate || sw.relay) {
        const gOpen = sw.gate && sw.gate.isOpen;
        const rOn = sw.relay && sw.relay.activated;
        ctx.fillStyle = gOpen ? "#9ef4ff" : "rgba(192, 168, 232, 0.8)";
        ctx.fillText(
          `G:${gOpen ? "OPEN" : "LOCK"} · R:${rOn ? "ON" : "OFF"}`,
          rect.x + rect.w - 10,
          rect.y + 40
        );
      } else {
        ctx.fillStyle = shadow.active ? "#d8b4ff" : "rgba(192, 168, 232, 0.8)";
        ctx.fillText(shadow.active ? "ECHO REPLAY" : "CHARGING", rect.x + rect.w - 10, rect.y + 40);
      }

      ctx.textAlign = "left";
      ctx.fillStyle = inHazard ? "#ffb478" : "rgba(176, 152, 224, 0.78)";
      ctx.font = '600 7.5px "Segoe UI", "Trebuchet MS", sans-serif';
      ctx.fillText(
        shadow.active ? `Stability ${Math.round(sw.stability)}%` : `Echo emerges in ${shadow.remainingDelay.toFixed(1)}s`,
        rect.x + 10,
        rect.y + 55
      );
    }

    ctx.restore();
  }

  /**
   * Draws a concise non-intrusive toast banner when the shadow interacts with hazards or mechanisms.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   */
  function renderShadowFeedbackBanner(ctx, width, height) {
    const sw = engine.shadowWorld;
    if (!sw || sw.feedbackTimer <= 0 || !sw.feedbackMessage) {
      return;
    }

    const alpha = Math.min(1, sw.feedbackTimer * 1.4);
    const isHazard = sw.feedbackTone === "hazard";
    const isSuccess = sw.feedbackTone === "success";
    const y = getHudLayout(width, height || engine.height).toastBaseY;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '700 10.5px "Segoe UI", "Trebuchet MS", sans-serif';
    const textW = ctx.measureText(sw.feedbackMessage).width;
    const pillW = Math.min(width - 40, textW + 28);
    const pillX = (width - pillW) * 0.5;

    ctx.fillStyle = isHazard
      ? "rgba(42, 14, 12, 0.9)"
      : isSuccess
        ? "rgba(12, 24, 42, 0.9)"
        : "rgba(16, 12, 28, 0.88)";
    ctx.strokeStyle = isHazard
      ? "rgba(255, 134, 56, 0.88)"
      : isSuccess
        ? "rgba(92, 232, 255, 0.88)"
        : "rgba(176, 114, 255, 0.78)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(pillX, y, pillW, 24, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isHazard ? "#ffd2a6" : isSuccess ? "#d8fbff" : "#ebdfff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(sw.feedbackMessage, width * 0.5, y + 12.5, pillW - 18);
    ctx.restore();
  }

  /**
   * Draws the Top-Right Quarry Puzzles card showing stage progress, objective, and clear instructions.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   */
  function renderPuzzleStatusUI(ctx, width, height) {
    const pz = engine.puzzles;
    if (!pz) {
      return;
    }

    const rect = getHudLayout(width, height || engine.height).puzzles;
    const hud = engine.hud;
    const pulse = 0.76 + 0.24 * Math.sin(engine.totalTime * 3.8);
    const smoothRatio = hud ? hud.puzzleProgressSmooth : pz.solvedCount / pz.stages.length;

    const activeStage = pz.stages.find((s) => !s.solved) || null;
    const level = getCurrentLevel();
    const statusText = pz.allSolved
      ? "EXIT PORTAL OPEN!"
      : activeStage
        ? activeStage.title
        : level.name;
    const hintText = pz.allSolved
      ? `Reach the glowing Exit Portal to clear Level ${level.number}!`
      : activeStage
        ? activeStage.hint
        : "";

    drawHudPanelFrame(ctx, rect, {
      topColor: "rgba(10, 15, 29, 0.90)",
      bottomColor: "rgba(7, 10, 21, 0.94)",
      borderColor: pz.allSolved
        ? `rgba(116, 246, 255, ${0.9 * pulse})`
        : "rgba(86, 214, 248, 0.56)",
      bracketColor: pz.allSolved ? "#d8fbff" : "#96ecff",
      glowColor: pz.allSolved ? "rgba(92, 232, 255, 0.42)" : "rgba(0, 0, 0, 0)",
      glowBlur: pz.allSolved ? 14 : 0
    });

    ctx.save();

    ctx.fillStyle = pz.allSolved ? "#d4fbff" : "#dcf0ff";
    ctx.font = '700 9px "Segoe UI", "Trebuchet MS", sans-serif';
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(`LEVEL ${level.number}/${LEVELS.length}`, rect.x + 10, rect.y + 13);

    ctx.fillStyle = pz.allSolved ? "#9ef4ff" : "#c6adff";
    ctx.font = '700 9px "Consolas", "Courier New", monospace';
    ctx.textAlign = "right";
    ctx.fillText(`${pz.solvedCount}/${pz.stages.length}`, rect.x + rect.w - 10, rect.y + 13);

    // Smooth completion bar + 3 circuit pips.
    drawHudProgressBar(
      ctx,
      rect.x + 10,
      rect.y + 24,
      rect.w - 20,
      4,
      smoothRatio,
      pz.allSolved ? "#94f8ff" : "#56dcff",
      "rgba(24, 34, 62, 0.88)"
    );

    const slotW = (rect.w - 28) / pz.stages.length;
    for (let i = 0; i < pz.stages.length; i++) {
      const stage = pz.stages[i];
      const sx = rect.x + 10 + i * (slotW + 4);
      const sy = rect.y + 31;
      ctx.fillStyle = stage.solved
        ? `rgba(148, 246, 255, ${0.9 * pulse})`
        : stage === activeStage
          ? "rgba(182, 122, 255, 0.72)"
          : "rgba(44, 58, 88, 0.68)";
      ctx.fillRect(sx, sy, slotW, 2.5);
    }

    ctx.fillStyle = pz.allSolved ? "#aef7ff" : "#96e8ff";
    ctx.font = '700 8px "Consolas", "Courier New", monospace';
    ctx.textAlign = "left";
    ctx.fillText(statusText, rect.x + 10, rect.y + 43, rect.w - 20);

    ctx.fillStyle = "rgba(216, 234, 248, 0.88)";
    ctx.font = '600 7.5px "Segoe UI", "Trebuchet MS", sans-serif';
    const wrapped = wrapHudText(ctx, hintText, rect.w - 20);
    for (let i = 0; i < wrapped.length; i++) {
      ctx.fillText(wrapped[i], rect.x + 10, rect.y + 56 + i * 11, rect.w - 20);
    }

    ctx.restore();
  }

  /**
   * Draws a concise HUD toast when environmental puzzles lock, activate, or solve.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   */
  function renderPuzzleFeedbackBanner(ctx, width, height) {
    const pz = engine.puzzles;
    if (!pz || pz.feedbackTimer <= 0 || !pz.feedbackMessage) {
      return;
    }

    const alpha = Math.min(1, pz.feedbackTimer * 1.4);
    const isHazard = pz.feedbackTone === "hazard";
    const isSuccess = pz.feedbackTone === "success";
    const hasShadowToast = Boolean(
      engine.shadowWorld && engine.shadowWorld.feedbackTimer > 0 && engine.shadowWorld.feedbackMessage
    );
    const baseY = getHudLayout(width, height || engine.height).toastBaseY;
    const y = hasShadowToast ? baseY + 29 : baseY;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '700 10.5px "Segoe UI", "Trebuchet MS", sans-serif';
    const textW = ctx.measureText(pz.feedbackMessage).width;
    const pillW = Math.min(width - 40, textW + 28);
    const pillX = (width - pillW) * 0.5;

    ctx.fillStyle = isHazard
      ? "rgba(44, 14, 10, 0.92)"
      : isSuccess
        ? "rgba(10, 26, 44, 0.92)"
        : "rgba(14, 14, 28, 0.88)";
    ctx.strokeStyle = isHazard
      ? "rgba(255, 134, 56, 0.9)"
      : isSuccess
        ? "rgba(92, 236, 255, 0.9)"
        : "rgba(176, 118, 255, 0.8)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(pillX, y, pillW, 24, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isHazard ? "#ffd2a6" : isSuccess ? "#d8fbff" : "#ebdfff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(pz.feedbackMessage, width * 0.5, y + 12.5, pillW - 18);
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

    renderQuarryEnvironment(ctx, engine.width, engine.height);

    const cur = engine.state.current;
    if (cur === GAME_STATES.MENU && !engine.ui) {
      renderTitleScreen(ctx, engine.width, engine.height);
    }

    if (
      cur !== GAME_STATES.MENU &&
      cur !== GAME_STATES.LEVEL_SELECT &&
      cur !== GAME_STATES.BOOT &&
      !(cur === GAME_STATES.AUDIO_SETTINGS && engine.audio.returnState !== GAME_STATES.PAUSED)
    ) {
      renderMiniatureBlueprintUI(ctx, engine.width, engine.height);
      renderPlayerStatusPanel(ctx, engine.width, engine.height);
      renderShadowStatusUI(ctx, engine.width, engine.height);
      renderPuzzleStatusUI(ctx, engine.width, engine.height);
      renderShadowFeedbackBanner(ctx, engine.width, engine.height);
      renderPuzzleFeedbackBanner(ctx, engine.width, engine.height);
      renderBlueprintScalingRays(ctx, engine.width, engine.height);
      renderControlsHint(ctx, engine.width, engine.height);
    }
  }

  // Expose minimal read-only state hook for future phases and debugging.
  window.ObsidianPantograph = Object.freeze({
    GAME_STATES,
    getState: () => engine.state.current,
    setState,
    startNewGame,
    startLevel,
    openLevelSelect,
    continueToNextLevel,
    pauseGame,
    resumeGame,
    restartGame,
    retryGame,
    returnToMainMenu,
    setMenuSubscreen,
    getMenuSubscreen: () => engine.menuSubscreen,
    getLevel: () => getCurrentLevel(),
    getLevels: () => LEVELS,
    getProgress: () => ({
      unlockedLevel: engine.progress.unlockedLevel,
      completedLevels: engine.progress.completedLevels.slice()
    }),
    getExitPortal: () => (engine.exitPortal ? { ...engine.exitPortal } : null),
    getOutcome: () => ({ ...engine.outcome }),
    getPlayer: () =>
      engine.player
        ? {
            x: engine.player.x,
            y: engine.player.y,
            vx: engine.player.vx,
            vy: engine.player.vy,
            onGround: engine.player.onGround,
            standingPlatformId: engine.player.standingPlatformId,
            shadowY: engine.player.shadowY,
            facing: engine.player.facing,
            animState: engine.player.anim.state,
            climb: engine.player.climb
              ? {
                  pantographId: engine.player.climb.pantographId,
                  segmentIndex: engine.player.climb.segmentIndex,
                  t: engine.player.climb.t
                }
              : null,
            nearbyClimbTarget: engine.player.nearbyClimbTarget
              ? {
                  pantographId: engine.player.nearbyClimbTarget.pantographId,
                  segmentIndex: engine.player.nearbyClimbTarget.segmentIndex,
                  t: engine.player.nearbyClimbTarget.t
                }
              : null
          }
        : null,
    getColliders: getEnvironmentColliders,
    getPantographs: getPantographInteractiveNodes,
    getBlueprint: () => engine.blueprint,
    getBlueprintProgress: () => getBlueprintProgress(engine.blueprint),
    getBlueprintPanelRect: () => getBlueprintPanelRect(engine.width, engine.height),
    getShadow: () =>
      engine.shadow
        ? {
            clock: engine.shadow.clock,
            active: engine.shadow.active,
            remainingDelay: engine.shadow.remainingDelay,
            x: engine.shadow.x,
            y: engine.shadow.y,
            facing: engine.shadow.facing,
            onGround: engine.shadow.onGround,
            animState: engine.shadow.anim.state,
            historyLength: engine.shadow.history.length - engine.shadow.headIndex
          }
        : null,
    getShadowInteractions: () =>
      engine.shadowWorld
        ? {
            stability: engine.shadowWorld.stability,
            hazardHits: engine.shadowWorld.hazardHits,
            activeHazardId: engine.shadowWorld.activeHazardId,
            feedbackMessage: engine.shadowWorld.feedbackMessage,
            plateActive: Boolean(engine.shadowWorld.plate && engine.shadowWorld.plate.active),
            gateOpen: Boolean(engine.shadowWorld.gate && engine.shadowWorld.gate.isOpen),
            gateHoldTimer: engine.shadowWorld.gate ? engine.shadowWorld.gate.holdTimer : 0,
            relayActivated: Boolean(engine.shadowWorld.relay && engine.shadowWorld.relay.activated)
          }
        : null,
    getGlassState: () => ({
      platforms: engine.platforms.map((p) => ({
        id: p.id,
        fragile: p.fragile,
        state: p.state,
        crackProgress: p.crackProgress,
        shatteredBy: p.shatteredBy
      })),
      fragmentCount: engine.glassFragments.length,
      sparkCount: engine.glassSparks.length
    }),
    getPuzzles: () =>
      engine.puzzles
        ? {
            solvedCount: engine.puzzles.solvedCount,
            totalCount: engine.puzzles.stages.length,
            allSolved: engine.puzzles.allSolved,
            nearbyInteractableId: engine.puzzles.nearbyInteractableId,
            feedbackMessage: engine.puzzles.feedbackMessage,
            stages: engine.puzzles.stages.map((s) => ({
              id: s.id,
              title: s.title,
              solved: s.solved
            })),
            switches: engine.puzzles.switches.map((sw) => ({
              id: sw.id,
              activated: sw.activated,
              nearby: sw.nearby
            })),
            plates: engine.puzzles.plates.map((pl) => ({
              id: pl.id,
              ownerType: pl.ownerType,
              active: pl.active,
              latched: pl.latched
            })),
            nodes: engine.puzzles.nodes.map((n) => ({
              id: n.id,
              ownerType: n.ownerType,
              activated: n.activated,
              nearby: n.nearby
            })),
            movingPlatforms: engine.puzzles.movingPlatforms.map((mp) => ({
              id: mp.id,
              active: mp.active,
              x: mp.x,
              y: mp.y
            }))
          }
        : null,
    getHudLayout: () => getHudLayout(engine.width, engine.height),
    getVfxState: () => {
      let activeRings = 0;
      if (engine.vfx && engine.vfx.pool) {
        for (let i = 0; i < engine.vfx.pool.length; i++) {
          if (engine.vfx.pool[i].active && engine.vfx.pool[i].kind === "ring") {
            activeRings++;
          }
        }
      }
      return {
        quality: engine.vfxQuality,
        poolSize: engine.vfx ? engine.vfx.pool.length : 0,
        activeParticles: engine.vfx ? engine.vfx.activeCount : 0,
        activeRings
      };
    },
    setVfxQuality,
    toggleVfxQuality,
    getAudioState: () => ({
      unlocked: engine.audio.unlocked,
      currentTrack: engine.audio.currentTrack,
      masterVolume: engine.audio.settings.masterVolume,
      musicVolume: engine.audio.settings.musicVolume,
      sfxVolume: engine.audio.settings.sfxVolume,
      muted: engine.audio.settings.muted,
      activeVoices: engine.audio.voiceEndTimes.length
    }),
    setAudioSettings,
    toggleMute,
    openAudioSettings,
    playSfx,
    getHud: () =>
      engine.hud
        ? {
            blueprintProgressSmooth: engine.hud.blueprintProgressSmooth,
            shadowActiveSmooth: engine.hud.shadowActiveSmooth,
            shadowTriggerLabel: engine.hud.shadowTriggerLabel,
            hazardWarningPulse: engine.hud.hazardWarningPulse,
            puzzleProgressSmooth: engine.hud.puzzleProgressSmooth,
            playerSurface: getPlayerSurfaceInfo(engine.player)
          }
        : null
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
