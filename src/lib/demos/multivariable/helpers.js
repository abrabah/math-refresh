/**
 * Small numerical helpers shared by the multivariable demos.
 * Pure functions (no DOM), so they are safe to import anywhere.
 */

/** n evenly spaced numbers from a to b. @param {number} a @param {number} b @param {number} n */
export function linspace(a, b, n) {
	return Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
}

/**
 * Samples z = f(x, y) on a grid, in the shape Plotly's surface/contour traces expect
 * (z[j][i] is the value at xs[i], ys[j]).
 * @param {(x: number, y: number) => number} f
 * @param {[number, number]} xr @param {[number, number]} yr @param {number} [n]
 */
export function gridSample(f, xr, yr, n = 41) {
	const xs = linspace(xr[0], xr[1], n);
	const ys = linspace(yr[0], yr[1], n);
	const z = ys.map((y) =>
		xs.map((x) => {
			const v = f(x, y);
			return Number.isFinite(v) ? v : null;
		})
	);
	return { x: xs, y: ys, z };
}

/**
 * Level curves f(x, y) = c by marching squares.
 * Returns flat coordinate arrays with NaN between pieces (JSXGraph and Plotly both break lines at NaN/null).
 * @param {(x: number, y: number) => number} f
 * @param {[number, number]} xr @param {[number, number]} yr
 * @param {number[]} levels @param {number} [n] grid cells per side
 */
export function contourLines(f, xr, yr, levels, n = 70) {
	const xs = linspace(xr[0], xr[1], n + 1);
	const ys = linspace(yr[0], yr[1], n + 1);
	const vals = ys.map((y) => xs.map((x) => f(x, y)));
	/** @type {number[]} */ const X = [];
	/** @type {number[]} */ const Y = [];
	for (const c of levels) {
		for (let j = 0; j < n; j++) {
			for (let i = 0; i < n; i++) {
				// corners: 0 = (i,j), 1 = (i+1,j), 2 = (i+1,j+1), 3 = (i,j+1)
				const cx = [xs[i], xs[i + 1], xs[i + 1], xs[i]];
				const cy = [ys[j], ys[j], ys[j + 1], ys[j + 1]];
				const v = [vals[j][i], vals[j][i + 1], vals[j + 1][i + 1], vals[j + 1][i]].map((t) => t - c);
				if (v.some((t) => !Number.isFinite(t))) continue;
				/** @type {[number, number][]} */ const pts = [];
				for (let e = 0; e < 4; e++) {
					const a = e;
					const b = (e + 1) % 4;
					if ((v[a] < 0) !== (v[b] < 0)) {
						const t = v[a] / (v[a] - v[b]);
						pts.push([cx[a] + t * (cx[b] - cx[a]), cy[a] + t * (cy[b] - cy[a])]);
					}
				}
				const segs = pts.length === 4 ? [[pts[0], pts[1]], [pts[2], pts[3]]] : pts.length === 2 ? [[pts[0], pts[1]]] : [];
				for (const [p, q] of segs) {
					X.push(p[0], q[0], NaN);
					Y.push(p[1], q[1], NaN);
				}
			}
		}
	}
	return { x: X, y: Y };
}

/**
 * Arrows for a 2D vector field, as one polyline with NaN breaks (shaft + two head strokes each).
 * Arrows are scaled so the longest is `fill` times the grid spacing.
 * @param {(x: number, y: number) => [number, number]} F
 * @param {[number, number]} xr @param {[number, number]} yr
 * Pass `step` to place arrows on a square grid with that spacing (centred in the ranges) instead of n × n.
 * @param {{ n?: number, step?: number, fill?: number, head?: number, normalise?: boolean }} [opts]
 */
export function fieldArrows(F, xr, yr, { n = 13, step = 0, fill = 0.85, head = 0.28, normalise = false } = {}) {
	const axis = (/** @type {[number, number]} */ [a, b]) => {
		if (!step) return linspace(a, b, n);
		const k = Math.max(1, Math.floor((b - a) / step));
		const start = a + (b - a - (k - 1) * step) / 2;
		return Array.from({ length: k }, (_, i) => start + i * step);
	};
	const xs = axis(xr);
	const ys = axis(yr);
	const h = step || Math.min(xs[1] - xs[0], ys[1] - ys[0]);
	const vecs = [];
	let max = 0;
	for (const x of xs)
		for (const y of ys) {
			const [u, v] = F(x, y);
			const len = Math.hypot(u, v);
			if (!Number.isFinite(len)) continue;
			max = Math.max(max, len);
			vecs.push([x, y, u, v, len]);
		}
	/** @type {number[]} */ const X = [];
	/** @type {number[]} */ const Y = [];
	if (max === 0) return { x: X, y: Y };
	for (const [x, y, u, v, len] of vecs) {
		if (len < 1e-9 * max) continue;
		const s = normalise ? (fill * h) / len : (fill * h) / max;
		const dx = u * s;
		const dy = v * s;
		const x0 = x - dx / 2;
		const y0 = y - dy / 2;
		const x1 = x + dx / 2;
		const y1 = y + dy / 2;
		const L = Math.hypot(dx, dy);
		const hl = Math.min(head * h, 0.45 * L);
		const ang = Math.atan2(dy, dx);
		X.push(x0, x1, NaN, x1 - hl * Math.cos(ang - 0.45), x1, x1 - hl * Math.cos(ang + 0.45), NaN);
		Y.push(y0, y1, NaN, y1 - hl * Math.sin(ang - 0.45), y1, y1 - hl * Math.sin(ang + 0.45), NaN);
	}
	return { x: X, y: Y };
}

/**
 * Composite Simpson's rule for ∫_a^b g(t) dt with n (even) subintervals.
 * @param {(t: number) => number} g @param {number} a @param {number} b @param {number} [n]
 */
export function simpson(g, a, b, n = 200) {
	const h = (b - a) / n;
	let s = g(a) + g(b);
	for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * g(a + i * h);
	return (s * h) / 3;
}

/**
 * The visible x- and y-ranges of a JSXGraph board (which may be wider than the requested
 * bbox when keepAspectRatio is on).
 * @param {any} board @returns {[[number, number], [number, number]]}
 */
export function boardRanges(board) {
	const [x0, y1, x1, y0] = board.getBoundingBox();
	return [
		[x0, x1],
		[y0, y1]
	];
}

/** Formats a number for live readouts: fixed digits, and no "-0.00". @param {number} v @param {number} [d] */
export function fmt(v, d = 2) {
	const s = v.toFixed(d);
	return /^-0\.?0*$/.test(s) ? s.slice(1) : s;
}

/**
 * A line in 3D as a Plotly scatter3d trace.
 * @param {number[][]} pts list of [x, y, z] @param {object} [style]
 */
export function line3d(pts, style = {}) {
	return {
		type: 'scatter3d',
		mode: 'lines',
		x: pts.map((p) => p[0]),
		y: pts.map((p) => p[1]),
		z: pts.map((p) => p[2]),
		hoverinfo: 'skip',
		showlegend: false,
		...style
	};
}

/** Shared 3D layout for the demos; `uirevision` keeps the camera when sliders change. @param {object} [scene] */
export function scene3d(scene = {}) {
	return {
		margin: { l: 0, r: 0, t: 0, b: 0 },
		uirevision: 'keep',
		showlegend: false,
		scene: {
			aspectmode: 'cube',
			camera: { eye: { x: 1.6, y: -1.6, z: 1.0 } },
			xaxis: { title: { text: 'x' } },
			yaxis: { title: { text: 'y' } },
			zaxis: { title: { text: 'z' } },
			...scene
		}
	};
}
