/**
 * Small numerical helpers shared by the differential-equations demos.
 * Pure functions, safe to import anywhere (no DOM access).
 */

/**
 * One classical Runge–Kutta (RK4) step for a scalar ODE y' = f(t, y).
 * @param {(t: number, y: number) => number} f
 * @param {number} t @param {number} y @param {number} h
 */
export function rk4Step(f, t, y, h) {
	const k1 = f(t, y);
	const k2 = f(t + h / 2, y + (h / 2) * k1);
	const k3 = f(t + h / 2, y + (h / 2) * k2);
	const k4 = f(t + h, y + h * k3);
	return y + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
}

/**
 * Integrates y' = f(t, y) from (t0, y0) to t1 (t1 may be less than t0).
 * Stops early when |y| exceeds `limit` or y becomes non-finite.
 * @param {(t: number, y: number) => number} f
 * @param {number} t0 @param {number} y0 @param {number} t1
 * @param {{ steps?: number, limit?: number }} [opts]
 * @returns {{ t: number[], y: number[] }}
 */
export function solveScalar(f, t0, y0, t1, { steps = 400, limit = 1e3 } = {}) {
	const h = (t1 - t0) / steps;
	const ts = [t0];
	const ys = [y0];
	let t = t0;
	let y = y0;
	for (let i = 0; i < steps; i++) {
		y = rk4Step(f, t, y, h);
		t += h;
		if (!Number.isFinite(y) || Math.abs(y) > limit) break;
		ts.push(t);
		ys.push(y);
	}
	return { t: ts, y: ys };
}

/**
 * One RK4 step for a system x' = F(t, x) with x an array.
 * @param {(t: number, x: number[]) => number[]} F
 * @param {number} t @param {number[]} x @param {number} h
 */
export function rk4StepSystem(F, t, x, h) {
	const add = (/** @type {number[]} */ a, /** @type {number[]} */ b, /** @type {number} */ s) =>
		a.map((v, i) => v + s * b[i]);
	const k1 = F(t, x);
	const k2 = F(t + h / 2, add(x, k1, h / 2));
	const k3 = F(t + h / 2, add(x, k2, h / 2));
	const k4 = F(t + h, add(x, k3, h));
	return x.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
}

/**
 * Integrates a system from t0 for `steps` steps of size h (h may be negative).
 * Stops early when any component leaves [-limit, limit].
 * @param {(t: number, x: number[]) => number[]} F
 * @param {number} t0 @param {number[]} x0 @param {number} h @param {number} steps
 * @param {number} [limit]
 * @returns {{ t: number[], x: number[][] }}
 */
export function solveSystem(F, t0, x0, h, steps, limit = 1e3) {
	const ts = [t0];
	const xs = [x0];
	let t = t0;
	let x = x0;
	for (let i = 0; i < steps; i++) {
		x = rk4StepSystem(F, t, x, h);
		t += h;
		if (x.some((v) => !Number.isFinite(v) || Math.abs(v) > limit)) break;
		ts.push(t);
		xs.push(x);
	}
	return { t: ts, x: xs };
}

/**
 * Data for a slope field drawn as one polyline with NaN breaks (fast in JSXGraph).
 * @param {(x: number, y: number) => number} f slope at (x, y)
 * @param {number[]} bbox [xmin, ymax, xmax, ymin]
 * @param {number} [nx] @param {number} [ny]
 */
export function slopeFieldData(f, bbox, nx = 21, ny = 17) {
	const [x0, y1, x1, y0] = bbox;
	const dx = (x1 - x0) / nx;
	const dy = (y1 - y0) / ny;
	// segment half-length in screen-ish units: scale so segments look equal length
	const L = 0.36 * Math.min(dx, dy);
	const sx = dx / Math.min(dx, dy);
	const sy = dy / Math.min(dx, dy);
	/** @type {number[]} */ const X = [];
	/** @type {number[]} */ const Y = [];
	for (let i = 0; i < nx; i++) {
		for (let j = 0; j < ny; j++) {
			const x = x0 + (i + 0.5) * dx;
			const y = y0 + (j + 0.5) * dy;
			const m = f(x, y);
			if (!Number.isFinite(m)) continue;
			// direction (1, m) measured in "cell units" so the picture is not distorted
			let ux = 1 / sx;
			let uy = m / sy;
			const n = Math.hypot(ux, uy);
			ux = (ux / n) * L * sx;
			uy = (uy / n) * L * sy;
			X.push(x - ux, x + ux, NaN);
			Y.push(y - uy, y + uy, NaN);
		}
	}
	return { X, Y };
}

/**
 * Arrow field for a planar system, as polylines with NaN breaks.
 * Each arrow is a short shaft plus a two-stroke head; length is normalised.
 * @param {(x: number, y: number) => [number, number]} F
 * @param {number[]} bbox
 * @param {number} [nx] @param {number} [ny]
 */
export function directionFieldData(F, bbox, nx = 19, ny = 15) {
	const [x0, y1, x1, y0] = bbox;
	const dx = (x1 - x0) / nx;
	const dy = (y1 - y0) / ny;
	/** @type {number[]} */ const X = [];
	/** @type {number[]} */ const Y = [];
	for (let i = 0; i < nx; i++) {
		for (let j = 0; j < ny; j++) {
			const x = x0 + (i + 0.5) * dx;
			const y = y0 + (j + 0.5) * dy;
			const [u, v] = F(x, y);
			// work in cell units so arrows look the same length in both directions
			const cu = u / dx;
			const cv = v / dy;
			const n = Math.hypot(cu, cv);
			if (!Number.isFinite(n) || n < 1e-12) continue;
			const ex = cu / n;
			const ey = cv / n;
			const len = 0.38;
			const ax = x - ex * len * dx;
			const ay = y - ey * len * dy;
			const bx = x + ex * len * dx;
			const by = y + ey * len * dy;
			// arrow head
			const hx1 = bx + (-ex * 0.25 - ey * 0.15) * dx;
			const hy1 = by + (-ey * 0.25 + ex * 0.15) * dy;
			const hx2 = bx + (-ex * 0.25 + ey * 0.15) * dx;
			const hy2 = by + (-ey * 0.25 - ex * 0.15) * dy;
			X.push(ax, bx, NaN, hx1, bx, hx2, NaN);
			Y.push(ay, by, NaN, hy1, by, hy2, NaN);
		}
	}
	return { X, Y };
}

/**
 * Real roots of a scalar function on [a, b], by sign changes plus bisection.
 * @param {(y: number) => number} g @param {number} a @param {number} b @param {number} [n]
 */
export function findRoots(g, a, b, n = 600) {
	/** @type {number[]} */ const roots = [];
	let prevX = a;
	let prev = g(a);
	if (Math.abs(prev) < 1e-12) roots.push(a);
	for (let i = 1; i <= n; i++) {
		const x = a + ((b - a) * i) / n;
		const v = g(x);
		if (Math.abs(v) < 1e-12) {
			if (!roots.length || Math.abs(roots[roots.length - 1] - x) > 1e-6) roots.push(x);
		} else if (prev * v < 0) {
			let lo = prevX;
			let hi = x;
			for (let k = 0; k < 60; k++) {
				const mid = (lo + hi) / 2;
				if (g(lo) * g(mid) <= 0) hi = mid;
				else lo = mid;
			}
			roots.push((lo + hi) / 2);
		}
		prevX = x;
		prev = v;
	}
	// also catch double roots (touching zero without sign change) via local minima of |g|
	for (let i = 1; i < n; i++) {
		const x = a + ((b - a) * i) / n;
		const h = (b - a) / n;
		const v = Math.abs(g(x));
		if (v < 1e-3 && v <= Math.abs(g(x - h)) && v <= Math.abs(g(x + h)) && g(x - h) * g(x + h) > 0) {
			// refine by golden-ish search on |g|
			let lo = x - h;
			let hi = x + h;
			for (let k = 0; k < 60; k++) {
				const m1 = lo + (hi - lo) / 3;
				const m2 = hi - (hi - lo) / 3;
				if (Math.abs(g(m1)) < Math.abs(g(m2))) hi = m2;
				else lo = m1;
			}
			const r = (lo + hi) / 2;
			if (Math.abs(g(r)) < 1e-6 && !roots.some((q) => Math.abs(q - r) < 1e-3)) roots.push(r);
		}
	}
	return roots.sort((p, q) => p - q);
}

/** Formats a number compactly for readouts. @param {number} v @param {number} [d] */
export function fmt(v, d = 2) {
	if (!Number.isFinite(v)) return '\\infty';
	const s = v.toFixed(d);
	return s === '-0.00' || s === '-0.0' || s === '-0' ? s.slice(1) : s;
}
