/**
 * Small helpers for the static calculus diagrams (inline SVG inside <Figure>):
 * map maths coordinates to SVG pixels and turn functions into path strings.
 */

/**
 * A maths-to-pixels map with the same scale on both axes.
 * @param {number} xmin left edge (maths units)
 * @param {number} ymax top edge (maths units)
 * @param {number} scale pixels per unit
 * @param {number} [left] pixel x of xmin
 * @param {number} [top] pixel y of ymax
 */
export function frame(xmin, ymax, scale, left = 0, top = 0) {
	return {
		/** @param {number} x */
		X: (x) => +(left + (x - xmin) * scale).toFixed(2),
		/** @param {number} y */
		Y: (y) => +(top + (ymax - y) * scale).toFixed(2),
		s: scale
	};
}

/**
 * Sample points of a curve.
 * @param {(t: number) => number[]} p parametrisation returning [x, y] in maths units
 * @param {number} a
 * @param {number} b
 * @param {number} [n]
 */
export function sample(p, a, b, n = 80) {
	return Array.from({ length: n + 1 }, (_, i) => p(a + ((b - a) * i) / n));
}

/**
 * SVG path data through points given in maths units.
 * @param {number[][]} pts
 * @param {{ X: (x: number) => number, Y: (y: number) => number }} f
 * @param {boolean} [close]
 */
export function path(pts, f, close = false) {
	return pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f.X(x)},${f.Y(y)}`).join(' ') + (close ? ' Z' : '');
}

/**
 * Path of the graph y = g(x) for a ≤ x ≤ b.
 * @param {(x: number) => number} g
 * @param {number} a
 * @param {number} b
 * @param {{ X: (x: number) => number, Y: (y: number) => number }} f
 * @param {number} [n]
 */
export function graph(g, a, b, f, n = 80) {
	return path(sample((x) => [x, g(x)], a, b, n), f);
}

/**
 * Closed path of the region between y = bottom(x) and y = top(x) for a ≤ x ≤ b.
 * @param {(x: number) => number} top
 * @param {(x: number) => number} bottom
 * @param {number} a
 * @param {number} b
 * @param {{ X: (x: number) => number, Y: (y: number) => number }} f
 */
export function between(top, bottom, a, b, f) {
	const up = sample((x) => [x, top(x)], a, b);
	const down = sample((x) => [x, bottom(x)], b, a);
	return path([...up, ...down], f, true);
}
