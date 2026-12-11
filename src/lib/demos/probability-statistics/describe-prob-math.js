/**
 * Small numeric helpers shared by the demos of lessons 01–09
 * (describing data & probability). Pure functions, safe on the server.
 */

/** @param {number[]} xs */
export const sum = (xs) => xs.reduce((a, b) => a + b, 0);

/** @param {number[]} xs */
export const mean = (xs) => (xs.length ? sum(xs) / xs.length : NaN);

/** @param {number[]} xs */
export const sorted = (xs) => [...xs].sort((a, b) => a - b);

/** Median of a list. @param {number[]} xs */
export function median(xs) {
	const s = sorted(xs);
	const n = s.length;
	if (!n) return NaN;
	return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}

/** All modes (values that occur most often). Empty if every value occurs once. @param {number[]} xs */
export function modes(xs) {
	/** @type {Map<number, number>} */
	const counts = new Map();
	for (const x of xs) counts.set(x, (counts.get(x) ?? 0) + 1);
	const max = Math.max(0, ...counts.values());
	if (max <= 1) return [];
	return [...counts.entries()].filter(([, c]) => c === max).map(([v]) => v).sort((a, b) => a - b);
}

/**
 * Quartiles by the "median of each half" method used in the lessons
 * (when n is odd, the median itself is left out of both halves).
 * @param {number[]} xs
 */
export function quartiles(xs) {
	const s = sorted(xs);
	const n = s.length;
	const half = Math.floor(n / 2);
	const lower = s.slice(0, half);
	const upper = s.slice(n % 2 ? half + 1 : half);
	return { q1: median(lower.length ? lower : s), q2: median(s), q3: median(upper.length ? upper : s) };
}

/** Population (divide by n) or sample (divide by n − 1) variance. @param {number[]} xs @param {boolean} [sample] */
export function variance(xs, sample = false) {
	const m = mean(xs);
	const ss = sum(xs.map((x) => (x - m) ** 2));
	return ss / (xs.length - (sample ? 1 : 0));
}

/** Error function (Numerical Recipes erfc approximation, error below 1.2e-7). @param {number} x */
export function erf(x) {
	const z = Math.abs(x);
	const t = 1 / (1 + 0.5 * z);
	const r =
		t *
		Math.exp(
			-z * z -
				1.26551223 +
				t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))
		);
	return x >= 0 ? 1 - r : r - 1;
}

/** Standard normal cdf Φ(z). @param {number} z */
export const phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));

/** Normal pdf. @param {number} x @param {number} [mu] @param {number} [sigma] */
export const normalPdf = (x, mu = 0, sigma = 1) => Math.exp(-0.5 * ((x - mu) / sigma) ** 2) / (sigma * Math.sqrt(2 * Math.PI));

/** ln(n!) for integer n ≥ 0. @param {number} n */
export function logFactorial(n) {
	let s = 0;
	for (let i = 2; i <= n; i++) s += Math.log(i);
	return s;
}

/** n choose k. @param {number} n @param {number} k */
export function choose(n, k) {
	if (k < 0 || k > n) return 0;
	k = Math.min(k, n - k);
	let r = 1;
	for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
	return Math.round(r);
}

/** Binomial pmf. @param {number} k @param {number} n @param {number} p */
export function binomPmf(k, n, p) {
	if (k < 0 || k > n) return 0;
	if (p === 0) return k === 0 ? 1 : 0;
	if (p === 1) return k === n ? 1 : 0;
	return Math.exp(logFactorial(n) - logFactorial(k) - logFactorial(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
}

/** Poisson pmf. @param {number} k @param {number} lambda */
export const poissonPmf = (k, lambda) => Math.exp(-lambda + k * Math.log(lambda) - logFactorial(k));

/** Geometric pmf (number of trials up to and including the first success). @param {number} k @param {number} p */
export const geomPmf = (k, p) => (k >= 1 ? (1 - p) ** (k - 1) * p : 0);

/** Format a number compactly for readouts. @param {number} x @param {number} [d] */
export function fmt(x, d = 3) {
	if (!Number.isFinite(x)) return '—';
	const r = Number(x.toFixed(d));
	return String(r);
}

/** Integer range [a, b]. @param {number} a @param {number} b */
export const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
