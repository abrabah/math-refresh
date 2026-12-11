<!--
	@component
	Static diagram: a left-skewed, a symmetric and a right-skewed distribution, each with its
	mean (red dashes) and median (green), the colours of DraggableDataPlot.
	Used by the describing-data lesson.
-->
<script>
	import { Figure } from '#components';

	const s = 0.8; // lognormal shape
	const R = 4.5; // drawn range of each panel, in data units
	const lognormal = (/** @type {number} */ x) => (x <= 0 ? 0 : Math.exp(-((Math.log(x)) ** 2) / (2 * s * s)) / x);
	const normal = (/** @type {number} */ x) => Math.exp(-((x - R / 2) ** 2) / (2 * 0.7 * 0.7));
	const right = { f: lognormal, mean: Math.exp((s * s) / 2), median: 1, title: 'right-skewed' };
	const left = { f: (/** @type {number} */ x) => lognormal(R - x), mean: R - right.mean, median: R - 1, title: 'left-skewed' };
	const sym = { f: normal, mean: R / 2, median: R / 2, title: 'symmetric' };
	const panels = [left, sym, right];

	const W = 170; // panel width
	const gap = 25;
	const base = 130;
	const H = 95;
	const N = 160;
	const curves = panels.map((p, i) => {
		const x0 = 10 + i * (W + gap);
		const xs = Array.from({ length: N + 1 }, (_, j) => (R * j) / N);
		const top = Math.max(...xs.map(p.f));
		const px = (/** @type {number} */ x) => x0 + (x / R) * W;
		const py = (/** @type {number} */ x) => base - (p.f(x) / top) * H;
		return {
			...p,
			x0,
			path: xs.map((x) => `${px(x).toFixed(1)},${py(x).toFixed(1)}`).join(' '),
			area: [`${x0},${base}`, ...xs.map((x) => `${px(x).toFixed(1)},${py(x).toFixed(1)}`), `${x0 + W},${base}`].join(' '),
			m: { x: px(p.mean), y: py(p.mean) },
			d: { x: px(p.median), y: py(p.median) }
		};
	});
</script>

<Figure
	alt="Three distribution curves side by side. Left-skewed: a long tail to the left, with the mean (red dashed line) to the left of the median (green line). Symmetric: a bell, with mean and median together in the middle. Right-skewed: a long tail to the right, with the mean to the right of the median."
	caption="The mean (red dashes) leans towards the tail; the median (green) stays with the bulk."
	width={600}
>
	<svg viewBox="0 0 590 165">
		{#each curves as c}
			<polygon points={c.area} class="fill-blue" stroke="none" />
			<polyline points={c.path} fill="none" class="blue" stroke-width="2" />
			<line x1={c.x0 - 4} y1={base} x2={c.x0 + W + 4} y2={base} class="ink" stroke-width="1.5" />
			<line x1={c.d.x} y1={base} x2={c.d.x} y2={c.d.y - 6} class="green" stroke-width="2.5" />
			<line x1={c.m.x} y1={base} x2={c.m.x} y2={c.m.y - 6} class="red" stroke-width="2.5" stroke-dasharray="5 4" />
			<text x={c.x0 + W / 2} y={base + 26} text-anchor="middle">{c.title}</text>
		{/each}
	</svg>
</Figure>
