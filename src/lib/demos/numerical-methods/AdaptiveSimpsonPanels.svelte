<!--
	@component
	Static diagram: the panels adaptive Simpson chooses for ∫₀¹ √x dx at tolerance 10⁻⁴,
	shaded alternately under the curve, with every point where √x was evaluated.
-->
<script>
	import { Figure } from '#components';

	const f = Math.sqrt;
	/** @type {[number, number][]} */
	const leaves = [];
	/** @type {Set<number>} */
	const evals = new Set();
	const S = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ fa, /** @type {number} */ fm, /** @type {number} */ fb) => ((b - a) / 6) * (fa + 4 * fm + fb);
	/** @param {number} a @param {number} b @param {number} fa @param {number} fm @param {number} fb @param {number} whole @param {number} tol @param {number} depth */
	function rec(a, b, fa, fm, fb, whole, tol, depth) {
		const m = (a + b) / 2;
		const lm = (a + m) / 2;
		const rm = (m + b) / 2;
		evals.add(lm).add(rm);
		const l = S(a, m, fa, f(lm), fm);
		const r = S(m, b, fm, f(rm), fb);
		if (depth === 0 || Math.abs(l + r - whole) <= 15 * tol) {
			leaves.push([a, b]);
			return;
		}
		rec(a, m, fa, f(lm), fm, l, tol / 2, depth - 1);
		rec(m, b, fm, f(rm), fb, r, tol / 2, depth - 1);
	}
	[0, 0.5, 1].forEach((x) => evals.add(x));
	rec(0, 1, 0, f(0.5), 1, S(0, 1, 0, f(0.5), 1), 1e-4, 50);

	const X = (/** @type {number} */ x) => 50 + x * 440;
	const Y = (/** @type {number} */ y) => 240 - y * 190;
	const under = (/** @type {number} */ a, /** @type {number} */ b) =>
		`${X(a)},${Y(0)} ` +
		Array.from({ length: 41 }, (_, i) => a + ((b - a) * i) / 40)
			.map((x) => `${X(x).toFixed(2)},${Y(f(x)).toFixed(2)}`)
			.join(' ') +
		` ${X(b)},${Y(0)}`;
	const curve = under(0, 1).split(' ').slice(1, -1).join(' ');
	const pts = [...evals].sort((p, q) => p - q);
</script>

<Figure
	alt="The curve y = square root of x from 0 to 1, with the area under it cut into {leaves.length} panels chosen by adaptive Simpson. The panels halve in width towards 0: from 1/2 wide on the right down to 1/256 wide next to 0. Dots mark the {pts.length} points where the square root was evaluated; they crowd together near 0."
	caption="Adaptive Simpson on √x (tolerance 10⁻⁴): panels halve again and again near 0, where √x is steep, and stay wide where it is gentle."
	width={540}
>
	<svg viewBox="20 20 500 260">
		{#each leaves as [a, b], i}
			<polygon points={under(a, b)} class={i % 2 ? 'fill-blue' : 'fill-green'} stroke="#8a94a6" stroke-width="0.8" />
		{/each}
		<polyline points={curve} fill="none" class="ink" stroke-width="1.8" />
		<line x1={X(0)} y1={Y(0)} x2={X(1.03)} y2={Y(0)} class="muted" stroke-width="1.2" />
		{#each pts as x}
			<circle cx={X(x)} cy={Y(f(x))} r="3" fill="#e05d5d" stroke="none" />
		{/each}
		{#each [0, 0.25, 0.5, 1] as x}
			<text x={X(x)} y={Y(0) + 20} text-anchor="middle" class="small muted">{x}</text>
		{/each}
		<text x={X(0.6)} y={Y(f(0.6)) + 34}><tspan class="var">y</tspan> = √<tspan class="var">x</tspan></text>
	</svg>
</Figure>
