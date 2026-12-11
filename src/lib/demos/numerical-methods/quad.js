/** Quadrature rules used by the numerical-integration demos. */

/** @typedef {(x: number) => number} Fn */

/** @param {Fn} f @param {number} a @param {number} b @param {number} n */
export function leftRule(f, a, b, n) {
	const h = (b - a) / n;
	let s = 0;
	for (let i = 0; i < n; i++) s += f(a + i * h);
	return h * s;
}

/** @param {Fn} f @param {number} a @param {number} b @param {number} n */
export function midpointRule(f, a, b, n) {
	const h = (b - a) / n;
	let s = 0;
	for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h);
	return h * s;
}

/** @param {Fn} f @param {number} a @param {number} b @param {number} n */
export function trapezoidRule(f, a, b, n) {
	const h = (b - a) / n;
	let s = (f(a) + f(b)) / 2;
	for (let i = 1; i < n; i++) s += f(a + i * h);
	return h * s;
}

/** Composite Simpson; n must be even. @param {Fn} f @param {number} a @param {number} b @param {number} n */
export function simpsonRule(f, a, b, n) {
	const h = (b - a) / n;
	let s = f(a) + f(b);
	for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
	return (h / 3) * s;
}

/** Gauss–Legendre nodes and weights on [-1, 1] (Newton's method on P_n). @param {number} n */
export function gaussLegendre(n) {
	const x = [];
	const w = [];
	for (let i = 1; i <= n; i++) {
		let z = Math.cos((Math.PI * (i - 0.25)) / (n + 0.5));
		let dp = 1;
		for (let it = 0; it < 100; it++) {
			let p0 = 1;
			let p1 = z;
			for (let k = 2; k <= n; k++) {
				const p2 = ((2 * k - 1) * z * p1 - (k - 1) * p0) / k;
				p0 = p1;
				p1 = p2;
			}
			if (n === 1) p0 = 1;
			// p1 = P_n(z), p0 = P_{n-1}(z)
			dp = (n * (z * p1 - p0)) / (z * z - 1);
			const dz = p1 / dp;
			z -= dz;
			if (Math.abs(dz) < 1e-15) break;
		}
		x.push(z);
		w.push(2 / ((1 - z * z) * dp * dp));
	}
	return { x, w };
}

/** n-point Gauss–Legendre on [a, b]. @param {Fn} f @param {number} a @param {number} b @param {number} n */
export function gaussRule(f, a, b, n) {
	const { x, w } = gaussLegendre(n);
	const m = (a + b) / 2;
	const r = (b - a) / 2;
	let s = 0;
	for (let i = 0; i < n; i++) s += w[i] * f(m + r * x[i]);
	return r * s;
}
