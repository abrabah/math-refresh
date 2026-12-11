/** Interpolation helpers shared by the numerical-methods demos. */

/**
 * Polynomial interpolant through (xs[i], ys[i]) in barycentric form (stable and O(n) per point).
 * @param {number[]} xs @param {number[]} ys
 * @returns {(x: number) => number}
 */
export function polyInterp(xs, ys) {
	const n = xs.length;
	const w = xs.map((xi, i) => {
		let p = 1;
		for (let j = 0; j < n; j++) if (j !== i) p *= xi - xs[j];
		return 1 / p;
	});
	return (x) => {
		let num = 0;
		let den = 0;
		for (let i = 0; i < n; i++) {
			const d = x - xs[i];
			if (d === 0) return ys[i];
			const t = w[i] / d;
			num += t * ys[i];
			den += t;
		}
		return num / den;
	};
}

/**
 * Natural cubic spline through points (xs must be strictly increasing). NaN outside [x0, xn].
 * @param {number[]} xs @param {number[]} ys
 * @returns {(x: number) => number}
 */
export function naturalSpline(xs, ys) {
	const n = xs.length - 1;
	const M = new Array(n + 1).fill(0);
	if (n >= 2) {
		const h = xs.slice(1).map((x, i) => x - xs[i]);
		// tridiagonal system for M[1..n-1] (Thomas algorithm)
		const a = [], b = [], c = [], d = [];
		for (let i = 1; i < n; i++) {
			a.push(h[i - 1]);
			b.push(2 * (h[i - 1] + h[i]));
			c.push(h[i]);
			d.push(6 * ((ys[i + 1] - ys[i]) / h[i] - (ys[i] - ys[i - 1]) / h[i - 1]));
		}
		const m = b.length;
		for (let i = 1; i < m; i++) {
			const k = a[i] / b[i - 1];
			b[i] -= k * c[i - 1];
			d[i] -= k * d[i - 1];
		}
		const sol = new Array(m);
		sol[m - 1] = d[m - 1] / b[m - 1];
		for (let i = m - 2; i >= 0; i--) sol[i] = (d[i] - c[i] * sol[i + 1]) / b[i];
		for (let i = 1; i < n; i++) M[i] = sol[i - 1];
	}
	return (x) => {
		if (!(x >= xs[0] && x <= xs[n])) return NaN;
		let i = 0;
		while (i < n - 1 && x > xs[i + 1]) i++;
		const h = xs[i + 1] - xs[i];
		const A = xs[i + 1] - x;
		const B = x - xs[i];
		return (
			(M[i] * A ** 3) / (6 * h) +
			(M[i + 1] * B ** 3) / (6 * h) +
			(ys[i] / h - (M[i] * h) / 6) * A +
			(ys[i + 1] / h - (M[i + 1] * h) / 6) * B
		);
	};
}

/**
 * Piecewise-linear interpolant. NaN outside [x0, xn].
 * @param {number[]} xs @param {number[]} ys
 */
export function linearInterp(xs, ys) {
	const n = xs.length - 1;
	return (/** @type {number} */ x) => {
		if (!(x >= xs[0] && x <= xs[n])) return NaN;
		let i = 0;
		while (i < n - 1 && x > xs[i + 1]) i++;
		const t = (x - xs[i]) / (xs[i + 1] - xs[i]);
		return ys[i] + t * (ys[i + 1] - ys[i]);
	};
}
