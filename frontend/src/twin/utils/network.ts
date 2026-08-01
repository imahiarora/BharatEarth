import * as THREE from "three";
import { projectLatLngToPlane, PLANE_EXTENT } from "@/twin/utils/geo";
import type { City } from "@/twin/types";

/** Radius (in plane units) of the local road grid drawn around every city — slightly larger than
 * `Cityscape`'s building-cluster radius (1.35) so streets visually frame the skyline. */
export const CITY_ROAD_RADIUS = 1.7;

/**
 * Base heights for the road/river network. `TerrainMesh`'s animated ripple can rise up to ~0.17
 * units at its peak, so anything meant to read as sitting *on* the ground needs to clear that —
 * otherwise the terrain intermittently rises above and hides it. Rivers sit a touch lower than
 * roads so roads visually read as crossing over them at intersections.
 */
const ROAD_HEIGHT = 0.22;
export const RIVER_HEIGHT = 0.19;
/** Shared "sits on the ground" clearance for anything else planted at city scale (parks, trees). */
export const GROUND_CLEARANCE = ROAD_HEIGHT;

interface Point2D {
  x: number;
  z: number;
}

function cityPoint(city: City): Point2D {
  return projectLatLngToPlane(city.latitude, city.longitude);
}

function toVector3(p: Point2D, y = 0): THREE.Vector3 {
  return new THREE.Vector3(p.x, y, p.z);
}

/**
 * Minimum-spanning-tree over a set of 2D points (Prim's algorithm, O(n^2) — fine at national-twin
 * scale, a few dozen cities). Produces a connected road/rail skeleton with no long crossing edges,
 * unlike a naive nearest-neighbor chain or a full mesh of every city to every other city.
 */
function minimumSpanningTree(points: Point2D[]): [number, number][] {
  const n = points.length;
  if (n < 2) return [];

  const inTree = new Array(n).fill(false);
  const bestDist = new Array(n).fill(Infinity);
  const bestFrom = new Array(n).fill(-1);
  const edges: [number, number][] = [];

  bestDist[0] = 0;
  for (let iter = 0; iter < n; iter++) {
    let u = -1;
    let best = Infinity;
    for (let i = 0; i < n; i++) {
      if (!inTree[i] && bestDist[i] < best) {
        best = bestDist[i];
        u = i;
      }
    }
    if (u === -1) break;
    inTree[u] = true;
    if (bestFrom[u] !== -1) edges.push([bestFrom[u], u]);

    for (let v = 0; v < n; v++) {
      if (inTree[v]) continue;
      const dx = points[u].x - points[v].x;
      const dz = points[u].z - points[v].z;
      const d = dx * dx + dz * dz;
      if (d < bestDist[v]) {
        bestDist[v] = d;
        bestFrom[v] = u;
      }
    }
  }
  return edges;
}

/** The national inter-city highway skeleton — one gently-curved ribbon per MST edge. */
export function buildHighwayNetwork(cities: City[]): THREE.CatmullRomCurve3[] {
  if (cities.length < 2) return [];
  const points = cities.map(cityPoint);
  const edges = minimumSpanningTree(points);

  return edges.map(([a, b]) => {
    const start = toVector3(points[a], ROAD_HEIGHT);
    const end = toVector3(points[b], ROAD_HEIGHT);
    const mid = start.clone().lerp(end, 0.5);
    // A tiny perpendicular bow so long highways read as gently curved roads rather than laser-straight lines.
    const dir = end.clone().sub(start);
    const perp = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
    const bow = Math.min(dir.length() * 0.06, 1.2);
    mid.add(perp.multiplyScalar(bow));
    return new THREE.CatmullRomCurve3([start, mid, end]);
  });
}

/** Elevated metro corridor connecting only the largest cities (METRO tier or state capitals). */
export function buildMetroCurves(cities: City[]): THREE.CatmullRomCurve3[] {
  const major = cities.filter((c) => c.tier === "METRO" || c.isStateCapital);
  if (major.length < 2) return [];
  const points = major.map(cityPoint);
  const edges = minimumSpanningTree(points);
  const RAIL_HEIGHT = 0.85;

  return edges.map(([a, b]) => {
    const start = toVector3(points[a], RAIL_HEIGHT);
    const end = toVector3(points[b], RAIL_HEIGHT);
    const mid = start.clone().lerp(end, 0.5).setY(RAIL_HEIGHT + 0.15);
    return new THREE.CatmullRomCurve3([start, mid, end]);
  });
}

/** Per-city local street grid: two crossing streets through the center plus a ring road. */
export function buildLocalRoads(cities: City[]): THREE.CatmullRomCurve3[] {
  const curves: THREE.CatmullRomCurve3[] = [];

  for (const city of cities) {
    const { x, z } = cityPoint(city);
    const r = CITY_ROAD_RADIUS;

    curves.push(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(x - r, ROAD_HEIGHT, z),
        new THREE.Vector3(x + r, ROAD_HEIGHT, z),
      ]),
    );
    curves.push(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(x, ROAD_HEIGHT, z - r),
        new THREE.Vector3(x, ROAD_HEIGHT, z + r),
      ]),
    );

    const ringPoints: THREE.Vector3[] = [];
    const segments = 16;
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      ringPoints.push(
        new THREE.Vector3(x + Math.cos(angle) * r * 0.72, ROAD_HEIGHT, z + Math.sin(angle) * r * 0.72),
      );
    }
    curves.push(new THREE.CatmullRomCurve3(ringPoints, true));
  }

  return curves;
}

/**
 * Fixed, illustrative river curves spanning the plane — not derived from real hydrology data (the
 * backend has no river data), in the same stylized spirit as `TerrainMesh`'s documented-as-not-real
 * terrain displacement. Purely decorative geography to break up the empty space between cities.
 */
export function buildRiverCurves(): THREE.CatmullRomCurve3[] {
  const e = PLANE_EXTENT;
  return [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-e * 1.05, RIVER_HEIGHT, -e * 0.55),
      new THREE.Vector3(-e * 0.5, RIVER_HEIGHT, -e * 0.2),
      new THREE.Vector3(-e * 0.1, RIVER_HEIGHT, e * 0.05),
      new THREE.Vector3(e * 0.35, RIVER_HEIGHT, e * 0.15),
      new THREE.Vector3(e * 0.9, RIVER_HEIGHT, e * 0.35),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(e * 0.2, RIVER_HEIGHT, -e * 1.05),
      new THREE.Vector3(e * 0.05, RIVER_HEIGHT, -e * 0.5),
      new THREE.Vector3(-e * 0.15, RIVER_HEIGHT, -e * 0.05),
      new THREE.Vector3(-e * 0.3, RIVER_HEIGHT, e * 0.4),
      new THREE.Vector3(-e * 0.4, RIVER_HEIGHT, e * 1.0),
    ]),
  ];
}

/** A couple of small lake blobs, placed away from the highway skeleton's straight edges. */
export function buildLakeCenters(): Point2D[] {
  const e = PLANE_EXTENT;
  return [
    { x: e * 0.55, z: -e * 0.6 },
    { x: -e * 0.65, z: e * 0.5 },
  ];
}

/** One elevated overpass arc per METRO-tier city — distinct from that city's ground-level ring road. */
export function buildFlyoverCurves(cities: City[]): THREE.CatmullRomCurve3[] {
  const major = cities.filter((c) => c.tier === "METRO");
  const r = CITY_ROAD_RADIUS * 1.15;

  return major.map((city) => {
    const { x, z } = cityPoint(city);
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(x - r, ROAD_HEIGHT, z - r * 0.3),
      new THREE.Vector3(x - r * 0.3, ROAD_HEIGHT, z + r * 0.2),
      new THREE.Vector3(x + r * 0.3, ROAD_HEIGHT, z - r * 0.2),
      new THREE.Vector3(x + r, ROAD_HEIGHT, z + r * 0.3),
    ]);
  });
}

/**
 * Extrudes a flat ribbon (road, river, rail bed) along a curve — a lightweight manual substitute
 * for `TubeGeometry` that stays flat/perpendicular-to-ground rather than fully sweeping around the
 * curve, which is what a road/river surface actually needs. `riseFn` optionally lifts the ribbon
 * (e.g. a flyover's arc) as a function of `t` (0-1 along the curve).
 */
export function buildRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  width: number,
  segments: number,
  riseFn?: (t: number) => number,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const length = curve.getLength();
  const uRepeat = Math.max(1, length / (width * 2.5));

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const point = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).setY(0).normalize();
    const side = new THREE.Vector3(-tangent.z, 0, tangent.x);
    const rise = riseFn ? riseFn(t) : 0;

    const left = point.clone().addScaledVector(side, width / 2);
    const right = point.clone().addScaledVector(side, -width / 2);
    left.y += rise;
    right.y += rise;

    positions.push(left.x, left.y, left.z, right.x, right.y, right.z);
    normals.push(0, 1, 0, 0, 1, 0);
    const u = t * uRepeat;
    uvs.push(u, 0, u, 1);

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
}
