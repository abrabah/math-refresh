/**
 * Drawing helpers for the static multivariable figures (inline SVG inside <Figure>).
 * Pure functions, no DOM.
 */

/**
 * An orthographic view of 3D space, as in a textbook: z up, x towards the reader (lower left),
 * y to the right.
 * @param {{ az?: number, el?: number, scale?: number, origin?: [number, number] }} [opts]
 *   az: camera azimuth from the x-axis (degrees), el: elevation (degrees),
 *   scale: px per unit, origin: where (0, 0, 0) lands on screen.
 */
export function view3d({ az = 28, el = 22, scale = 60, origin = [200, 200] } = {}) {
	const a = (az * Math.PI) / 180;
	const e = (el * Math.PI) / 180;
	const R = [-Math.sin(a), Math.cos(a), 0];
	const U = [-Math.sin(e) * Math.cos(a), -Math.sin(e) * Math.sin(a), Math.cos(e)];
	const D = [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)];
	const dot = (/** @type {number[]} */ u, /** @type {number[]} */ v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
	/** screen point of (x, y, z) @param {number[]} pt @returns {[number, number]} */
	const p = (pt) => [origin[0] + scale * dot(pt, R), origin[1] - scale * dot(pt, U)];
	/** how far towards the camera a point is (bigger = nearer) @param {number[]} pt */
	const depth = (pt) => dot(pt, D);
	/** "x,y x,y …" for a polyline/polygon through 3D points @param {number[][]} pts */
	const pts = (pts) => pts.map((q) => p(q).map((c) => c.toFixed(1)).join(',')).join(' ');
	return { p, depth, pts, dir: D };
}

/** n + 1 evenly spaced numbers from a to b. @param {number} a @param {number} b @param {number} n */
export function steps(a, b, n = 60) {
	return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
}

/** "x,y x,y …" for 2D points @param {number[][]} pts */
export function pts2(pts) {
	return pts.map((q) => q.map((c) => c.toFixed(1)).join(',')).join(' ');
}

/**
 * Splits a sampled 3D curve into runs that face the camera (front) and runs that don't (back),
 * judged by a function that is positive on the visible side.
 * @param {number[][]} curve @param {(pt: number[]) => number} visible
 * @returns {{ front: number[][][], back: number[][][] }}
 */
export function splitVisible(curve, visible) {
	/** @type {number[][][]} */ const front = [];
	/** @type {number[][][]} */ const back = [];
	/** @type {number[][]} */ let run = [];
	let side = visible(curve[0]) >= 0;
	for (const q of curve) {
		const s = visible(q) >= 0;
		if (s !== side && run.length) {
			run.push(q);
			(side ? front : back).push(run);
			run = [];
			side = s;
		}
		run.push(q);
	}
	if (run.length > 1) (side ? front : back).push(run);
	return { front, back };
}

/**
 * A short segment along a 2D polyline that ends at the given fraction of its length, for putting
 * an arrowhead in the middle of a curve: <line {...} marker-end=…>.
 * @param {number[][]} line screen points @param {number} [frac] @param {number} [len] px
 * @returns {{ x1: number, y1: number, x2: number, y2: number }}
 */
export function arrowAt(line, frac = 0.5, len = 4) {
	const seg = line.slice(1).map((q, i) => Math.hypot(q[0] - line[i][0], q[1] - line[i][1]));
	const total = seg.reduce((a, b) => a + b, 0);
	let target = frac * total;
	let i = 0;
	while (i < seg.length - 1 && target > seg[i]) target -= seg[i++];
	const [a, b] = [line[i], line[i + 1]];
	const u = seg[i] ? target / seg[i] : 0;
	const x2 = a[0] + u * (b[0] - a[0]);
	const y2 = a[1] + u * (b[1] - a[1]);
	const d = seg[i] || 1;
	return { x1: x2 - (len * (b[0] - a[0])) / d, y1: y2 - (len * (b[1] - a[1])) / d, x2, y2 };
}

/** Convex hull of 2D points (monotone chain), counter-clockwise. @param {number[][]} points */
export function hull(points) {
	const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
	const cross = (/** @type {number[]} */ o, /** @type {number[]} */ a, /** @type {number[]} */ b) =>
		(a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
	/** @type {number[][]} */ const lower = [];
	for (const q of p) {
		while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
		lower.push(q);
	}
	/** @type {number[][]} */ const upper = [];
	for (const q of p.reverse()) {
		while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop();
		upper.push(q);
	}
	return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}
