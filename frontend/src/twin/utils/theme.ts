/**
 * Shared color constants for the 3D scene, kept as raw hex values (rather than Tailwind classes,
 * which don't apply to three.js material props) but hand-matched to the palette in
 * `tailwind.config.ts` so the 2D glass chrome and the 3D backdrop read as one unified system.
 */

/** Primary "volumetric" accent — matches the `azure` ramp used for glass highlights and glow shadows. */
export const GLOW_BLUE = "#3DD6F5";
export const GLOW_BLUE_DIM = "#1591AD";
export const GLOW_BLUE_DEEP = "#0A4C5C";

/**
 * The sun/god-rays source mesh's own color — deliberately a saturated mid-tone blue rather than
 * `GLOW_BLUE` (too close to white once bloomed) or full white, so the volumetric shafts stay
 * unambiguously blue even at the light source's brightest point.
 */
export const SUN_CORE = "#2F8FE0";

/** Secondary accent, used sparingly (capital markers, warm accent lights) — matches `saffron`. */
export const GLOW_AMBER = "#FF8C3B";

/** Matches `signal.green` — capital-city markers. */
export const SIGNAL_GREEN = "#34D399";

/** Base atmosphere colors — deep blue-black, several steps darker than `void` (#05070A) for depth. */
export const SKY_HORIZON = "#0a1420";
export const FOG_COLOR = "#050a14";
export const NIGHT_SKY = "#02040a";

/** Cityscape building palette — dark glassy facades with a cool emissive window glow. */
export const BUILDING_FACADE = "#0c1420";
export const BUILDING_FACADE_ALT = "#0e1826";
export const WINDOW_GLOW = "#7fe3ff";

/** Ground/terrain "engineering grid" baseplate. */
export const GRID_LINE = "#3dd6f5";
export const GRID_BASE = "#050b12";

/** Road network — asphalt with a faint cool tint so it doesn't read as flat black, plus lane markings. */
export const ROAD_ASPHALT = "#12181f";
export const ROAD_MARKING = "#5fd0f0";
export const FLYOVER_DECK = "#161d26";
export const PILLAR_CONCRETE = "#0e1520";

/** Metro rail + train livery. */
export const RAIL_TRACK = "#26313f";
export const TRAIN_BODY = "#e8edf2";
export const TRAIN_ACCENT = GLOW_AMBER;
export const TRAIN_HEADLIGHT = "#eaffff";

/** River/lake water — deep, saturated blue so reflections read clearly against the dark ground. */
export const WATER_DEEP = "#04202f";
export const WATER_SURFACE = "#0d5c78";

/** Parks and tree foliage — desaturated cool green to stay in-family with the rest of the palette. */
export const PARK_GROUND = "#0b1a14";
export const FOLIAGE = "#1f5240";
export const FOLIAGE_ALT = "#276149";
export const TREE_TRUNK = "#241a12";

/** Street furniture + traffic. */
export const STREETLIGHT_GLOW = "#bfeaff";
export const CAR_COLORS = ["#3dd6f5", "#ff8c3b", "#e8edf2", "#8a97a8", "#34d399"] as const;

/** Birds + drifting atmosphere particles. */
export const BIRD_SILHOUETTE = "#0a1018";
export const PARTICLE_GLOW = "#a9e8ff";

/** Energy infrastructure — solar panels + wind turbines. */
export const SOLAR_PANEL = "#0d2a4a";
export const SOLAR_GLINT = "#8fe9fc";
export const TURBINE_BODY = "#c7d3de";
export const TURBINE_BLADE = "#e8edf2";

/** Flood water + rain, distinct from the calmer river/lake palette so a flood reaction reads as
 * more urgent/turbid. */
export const FLOOD_WATER = "#0a3a52";
export const RAIN_STREAK = "#9fd8f0";

/** Simulation-reaction tints — layered onto the base fog/sky rather than replacing it. */
export const HAZE_TINT = "#2a2f28";
export const HEAT_TINT = "#5c2a12";
export const CONGESTION_GLOW = "#ff5c3d";
