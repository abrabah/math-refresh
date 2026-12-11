/**
 * Small numerical helpers for the Inference demos (lessons 10–18).
 * Pure functions only: random generators must be called in the browser
 * (onMount or event handlers), never during server render.
 */

// ---------- random numbers ----------

/** Standard normal (or N(mu, sd²)) via Box–Muller. */
export function randNormal(mu = 0, sd = 1) {
	let u = 0;
	while (u === 0) u = Math.random();
	const v = Math.random();
	return mu + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Exponential with the given mean. */
export function randExp(mean = 1) {
	let u = 0;
	while (u === 0) u = Math.random();
	return -mean * Math.log(u);
}

/** Pair (x, y) of standard normals with correlation rho. */
export function randCorrelatedPair(rho) {
	const x = randNormal();
	const z = randNormal();
	return [x, rho * x + Math.sqrt(Math.max(0, 1 - rho * rho)) * z];
}

/** Index drawn from a list of probabilities that sum to 1. */
export function randCategory(/** @type {number[]} */ probs) {
	let u = Math.random();
	for (let i = 0; i < probs.length; i++) {
		u -= probs[i];
		if (u < 0) return i;
	}
	return probs.length - 1;
}

// ---------- descriptive ----------

export const sum = (/** @type {number[]} */ a) => a.reduce((s, x) => s + x, 0);
export const mean = (/** @type {number[]} */ a) => sum(a) / a.length;

/** Sample standard deviation (divisor n − 1). */
export function sd(/** @type {number[]} */ a) {
	const m = mean(a);
	return Math.sqrt(sum(a.map((x) => (x - m) ** 2)) / (a.length - 1));
}

/** Pearson correlation of two equal-length arrays. */
export function correlation(/** @type {number[]} */ x, /** @type {number[]} */ y) {
	const mx = mean(x);
	const my = mean(y);
	let sxy = 0;
	let sxx = 0;
	let syy = 0;
	for (let i = 0; i < x.length; i++) {
		sxy += (x[i] - mx) * (y[i] - my);
		sxx += (x[i] - mx) ** 2;
		syy += (y[i] - my) ** 2;
	}
	return sxy / Math.sqrt(sxx * syy);
}

/** Least-squares line y = a + b x, with R². */
export function leastSquares(/** @type {number[]} */ x, /** @type {number[]} */ y) {
	const mx = mean(x);
	const my = mean(y);
	let sxy = 0;
	let sxx = 0;
	let syy = 0;
	for (let i = 0; i < x.length; i++) {
		sxy += (x[i] - mx) * (y[i] - my);
		sxx += (x[i] - mx) ** 2;
		syy += (y[i] - my) ** 2;
	}
	const b = sxx === 0 ? 0 : sxy / sxx;
	const a = my - b * mx;
	const sse = x.reduce((s, xi, i) => s + (y[i] - a - b * xi) ** 2, 0);
	const r2 = syy === 0 ? 1 : 1 - sse / syy;
	return { a, b, r2, sse };
}

/** Evenly spaced numbers from a to b (inclusive). */
export function linspace(a, b, n = 200) {
	return Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
}

// ---------- special functions ----------

/** log Γ(x), Lanczos approximation (x > 0). */
export function lgamma(x) {
	const g = 7;
	const c = [
		0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905,
		-0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7
	];
	if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
	x -= 1;
	let a = c[0];
	const t = x + g + 0.5;
	for (let i = 1; i < g + 2; i++) a += c[i] / (x + i);
	return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

/** Continued fraction for the incomplete beta function (Numerical Recipes). */
function betacf(a, b, x) {
	const MAXIT = 300;
	const EPS = 1e-14;
	const FPMIN = 1e-300;
	const qab = a + b;
	const qap = a + 1;
	const qam = a - 1;
	let c = 1;
	let d = 1 - (qab * x) / qap;
	if (Math.abs(d) < FPMIN) d = FPMIN;
	d = 1 / d;
	let h = d;
	for (let m = 1; m <= MAXIT; m++) {
		const m2 = 2 * m;
		let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
		d = 1 + aa * d;
		if (Math.abs(d) < FPMIN) d = FPMIN;
		c = 1 + aa / c;
		if (Math.abs(c) < FPMIN) c = FPMIN;
		d = 1 / d;
		h *= d * c;
		aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
		d = 1 + aa * d;
		if (Math.abs(d) < FPMIN) d = FPMIN;
		c = 1 + aa / c;
		if (Math.abs(c) < FPMIN) c = FPMIN;
		d = 1 / d;
		const del = d * c;
		h *= del;
		if (Math.abs(del - 1) < EPS) break;
	}
	return h;
}

/** Regularized incomplete beta I_x(a, b). */
export function betaInc(x, a, b) {
	if (x <= 0) return 0;
	if (x >= 1) return 1;
	const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
	if (x < (a + 1) / (a + b + 2)) return (bt * betacf(a, b, x)) / a;
	return 1 - (bt * betacf(b, a, 1 - x)) / b;
}

/** Regularized lower incomplete gamma P(a, x). */
export function gammaP(a, x) {
	if (x <= 0) return 0;
	if (x < a + 1) {
		let ap = a;
		let s = 1 / a;
		let del = s;
		for (let n = 0; n < 500; n++) {
			ap += 1;
			del *= x / ap;
			s += del;
			if (Math.abs(del) < Math.abs(s) * 1e-15) break;
		}
		return s * Math.exp(-x + a * Math.log(x) - lgamma(a));
	}
	// continued fraction for Q(a, x)
	const FPMIN = 1e-300;
	let b = x + 1 - a;
	let c = 1 / FPMIN;
	let d = 1 / b;
	let h = d;
	for (let i = 1; i < 500; i++) {
		const an = -i * (i - a);
		b += 2;
		d = an * d + b;
		if (Math.abs(d) < FPMIN) d = FPMIN;
		c = b + an / c;
		if (Math.abs(c) < FPMIN) c = FPMIN;
		d = 1 / d;
		const del = d * c;
		h *= del;
		if (Math.abs(del - 1) < 1e-15) break;
	}
	return 1 - Math.exp(-x + a * Math.log(x) - lgamma(a)) * h;
}

/** Find x in [lo, hi] with f(x) = target for increasing f (bisection). */
function invert(f, target, lo, hi) {
	for (let i = 0; i < 200; i++) {
		const mid = (lo + hi) / 2;
		if (f(mid) < target) lo = mid;
		else hi = mid;
		if (hi - lo < 1e-12) break;
	}
	return (lo + hi) / 2;
}

// ---------- distributions ----------

export const normalPdf = (x, mu = 0, s = 1) => Math.exp(-0.5 * ((x - mu) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));

/** Standard normal CDF Φ(z), via the incomplete gamma function (accurate to ~1e-14). */
export function normalCdf(z) {
	const p = 0.5 * gammaP(0.5, (z * z) / 2);
	return z >= 0 ? 0.5 + p : 0.5 - p;
}

/** Standard normal quantile Φ⁻¹(p). */
export const normalQuantile = (p) => invert(normalCdf, p, -40, 40);

export function tPdf(x, df) {
	return Math.exp(lgamma((df + 1) / 2) - lgamma(df / 2) - 0.5 * Math.log(df * Math.PI) - ((df + 1) / 2) * Math.log(1 + (x * x) / df));
}

export function tCdf(x, df) {
	const ib = betaInc(df / (df + x * x), df / 2, 0.5);
	return x >= 0 ? 1 - 0.5 * ib : 0.5 * ib;
}

export const tQuantile = (p, df) => invert((x) => tCdf(x, df), p, -1000, 1000);

export function chiSquarePdf(x, k) {
	if (x <= 0) return k === 2 ? 0.5 : 0;
	return Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * Math.log(2) - lgamma(k / 2));
}

export const chiSquareCdf = (x, k) => gammaP(k / 2, x / 2);

export const chiSquareQuantile = (p, k) => invert((x) => chiSquareCdf(x, k), p, 0, 1000);

// ---------- histograms ----------

/** Bin values into `bins` equal bins on [lo, hi]; returns centres and counts. */
export function histogram(/** @type {number[]} */ values, lo, hi, bins) {
	const w = (hi - lo) / bins;
	const counts = new Array(bins).fill(0);
	for (const v of values) {
		const i = Math.floor((v - lo) / w);
		if (i >= 0 && i < bins) counts[i]++;
	}
	return { centres: counts.map((_, i) => lo + (i + 0.5) * w), counts, width: w };
}
