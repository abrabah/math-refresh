/** Test integrands with known exact integrals, shared by the quadrature demos. */
export const quadFunctions = [
	{ label: 'e^(−x²) on [0, 1]', f: (/** @type {number} */ x) => Math.exp(-x * x), a: 0, b: 1, exact: 0.746824132812427, bbox: [-0.12, 1.2, 1.12, -0.15] },
	{ label: 'sin x on [0, π]', f: Math.sin, a: 0, b: Math.PI, exact: 2, bbox: [-0.3, 1.25, 3.45, -0.15] },
	{ label: '√x on [0, 1]', f: Math.sqrt, a: 0, b: 1, exact: 2 / 3, bbox: [-0.12, 1.2, 1.12, -0.15] },
	{ label: '1/(1+25x²) on [−1, 1]', f: (/** @type {number} */ x) => 1 / (1 + 25 * x * x), a: -1, b: 1, exact: 0.4 * Math.atan(5), bbox: [-1.12, 1.2, 1.12, -0.15] }
];
