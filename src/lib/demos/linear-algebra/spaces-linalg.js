/**
 * Small numeric helpers shared by the demos of linear-algebra lessons 09–17
 * (transformations, eigenvalues, SVD, PCA). Pure functions, safe on the server.
 */

/** Rounds for display: at most `d` decimals, no trailing zeros, no "-0". */
export function fmt(/** @type {number} */ x, d = 2) {
	if (!Number.isFinite(x)) return '\\infty';
	const r = Math.round(x * 10 ** d) / 10 ** d;
	return String(Object.is(r, -0) ? 0 : r);
}

/** LaTeX for a matrix given as rows. */
export function texMatrix(/** @type {number[][]} */ rows, d = 2) {
	return `\\begin{bmatrix}${rows.map((r) => r.map((x) => fmt(x, d)).join(' & ')).join(' \\\\ ')}\\end{bmatrix}`;
}

/** LaTeX for a column vector. */
export function texVector(/** @type {number[]} */ v, d = 2) {
	return texMatrix(
		v.map((x) => [x]),
		d
	);
}

/**
 * Real eigen-decomposition of a 2×2 matrix [[a, b], [c, d]].
 * Returns { real: false } for complex eigenvalues; otherwise eigenvalues (larger first)
 * and unit eigenvectors (null if the eigenspace is the whole plane).
 */
export function eig2(/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ c, /** @type {number} */ d) {
	const tr = a + d;
	const det = a * d - b * c;
	const disc = tr * tr - 4 * det;
	if (disc < -1e-12) return { real: false, re: tr / 2, im: Math.sqrt(-disc) / 2, values: [], vectors: [] };
	const s = Math.sqrt(Math.max(disc, 0));
	const values = [(tr + s) / 2, (tr - s) / 2];
	const vectors = values.map((l) => {
		// (A - lI)v = 0: use the larger row of A - lI
		const r1 = [a - l, b];
		const r2 = [c, d - l];
		const r = Math.hypot(...r1) >= Math.hypot(...r2) ? r1 : r2;
		if (Math.hypot(...r) < 1e-9) return null; // A = lI
		const v = [-r[1], r[0]];
		const n = Math.hypot(...v);
		return [v[0] / n, v[1] / n];
	});
	return { real: true, values, vectors };
}

/**
 * SVD of a 2×2 matrix A = U Σ Vᵀ with V a rotation by `theta`
 * (σ1 ≥ σ2 ≥ 0). U = R(phi)·diag(1, ±1); `flip` tells whether the second factor is -1.
 */
export function svd2(/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ c, /** @type {number} */ d) {
	const p = a * a + c * c;
	const q = b * b + d * d;
	const r = a * b + c * d;
	const theta = 0.5 * Math.atan2(2 * r, p - q);
	const v1 = [Math.cos(theta), Math.sin(theta)];
	const v2 = [-Math.sin(theta), Math.cos(theta)];
	const Av1 = [a * v1[0] + b * v1[1], c * v1[0] + d * v1[1]];
	const Av2 = [a * v2[0] + b * v2[1], c * v2[0] + d * v2[1]];
	const s1 = Math.hypot(...Av1);
	const s2 = Math.hypot(...Av2);
	const u1 = s1 > 1e-9 ? [Av1[0] / s1, Av1[1] / s1] : [1, 0];
	const det = a * d - b * c;
	const flip = det < 0;
	// u2 is perpendicular to u1, on the side that makes U·Σ·Vᵀ = A
	const u2 = flip ? [u1[1], -u1[0]] : [-u1[1], u1[0]];
	const phi = Math.atan2(u1[1], u1[0]);
	return { s1, s2, theta, phi, flip, v1, v2, u1, u2 };
}

/**
 * Thin SVD by one-sided Jacobi rotations. A is m×n (rows), m ≥ n.
 * Returns { U: m×n, S: n, V: n×n } with S sorted in decreasing order.
 */
export function svd(/** @type {number[][]} */ A) {
	const m = A.length;
	const n = A[0].length;
	const U = A.map((row) => row.slice());
	const V = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
	for (let sweep = 0; sweep < 60; sweep++) {
		let off = 0;
		for (let p = 0; p < n - 1; p++) {
			for (let q = p + 1; q < n; q++) {
				let alpha = 0;
				let beta = 0;
				let gamma = 0;
				for (let i = 0; i < m; i++) {
					alpha += U[i][p] * U[i][p];
					beta += U[i][q] * U[i][q];
					gamma += U[i][p] * U[i][q];
				}
				if (alpha < 1e-300 || beta < 1e-300) continue;
				off = Math.max(off, Math.abs(gamma) / Math.sqrt(alpha * beta));
				if (Math.abs(gamma) < 1e-15) continue;
				const zeta = (beta - alpha) / (2 * gamma);
				const t = (zeta >= 0 ? 1 : -1) / (Math.abs(zeta) + Math.sqrt(1 + zeta * zeta));
				const cs = 1 / Math.sqrt(1 + t * t);
				const sn = cs * t;
				for (let i = 0; i < m; i++) {
					const up = U[i][p];
					const uq = U[i][q];
					U[i][p] = cs * up - sn * uq;
					U[i][q] = sn * up + cs * uq;
				}
				for (let i = 0; i < n; i++) {
					const vp = V[i][p];
					const vq = V[i][q];
					V[i][p] = cs * vp - sn * vq;
					V[i][q] = sn * vp + cs * vq;
				}
			}
		}
		if (off < 1e-12) break;
	}
	const S = Array.from({ length: n }, (_, j) => Math.sqrt(U.reduce((s, row) => s + row[j] * row[j], 0)));
	const order = S.map((_, j) => j).sort((x, y) => S[y] - S[x]);
	return {
		S: order.map((j) => S[j]),
		U: U.map((row) => order.map((j) => (S[j] > 1e-12 ? row[j] / S[j] : 0))),
		V: V.map((row) => order.map((j) => row[j]))
	};
}

/** Deterministic pseudo-random numbers (so demos look the same on every visit). */
export function seeded(seed = 1) {
	let s = seed >>> 0;
	return () => {
		s = (s * 1664525 + 1013904223) >>> 0;
		return s / 4294967296;
	};
}
