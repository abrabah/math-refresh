<!--
	@component
	Static diagram of spectral leakage: the DFT treats a block as if it repeated. A tone with whole
	cycles in the block joins its copy smoothly; one with 2½ cycles jumps at the seam.
	Used by the DFT and FFT lesson.
-->
<script>
	import { Figure } from '#components';

	const x0 = 40; // start of the block
	const bw = 210; // block width
	const amp = 26;
	const rows = [
		{ y: 70, cycles: 3, cls: 'green', label: '3 whole cycles: joins up smoothly' },
		{ y: 205, cycles: 2.5, cls: 'red', label: '2½ cycles: a jump at the seam' }
	];
	/** cos wave over one block starting at x, `cycles` cycles per block, centred on height y */
	const wave = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ cycles) => {
		const pts = [];
		for (let i = 0; i <= 120; i++) {
			const u = i / 120;
			pts.push(`${(x + u * bw).toFixed(1)},${(y - amp * Math.cos(2 * Math.PI * cycles * u)).toFixed(1)}`);
		}
		return pts.join(' ');
	};
</script>

<Figure
	alt="Two rows. Each shows a block of samples of a cosine, drawn solid, followed by a faint copy of the same block, as the DFT assumes the block repeats. Top row: 3 whole cycles, so the end of the block meets the start of the copy smoothly. Bottom row: 2 and a half cycles, so the wave ends at its lowest point and the copy starts at its highest, leaving a jump at the seam, circled in red."
	caption="The DFT glues copies of the block end to end. Whole cycles join smoothly; anything else leaves a jump."
	width={560}
>
	<svg viewBox="20 20 500 250">
		{#each rows as r}
			<!-- the block and its imagined repeat -->
			<rect x={x0} y={r.y - amp - 12} width={bw} height={2 * amp + 24} class="fill-blue" stroke="none" />
			<polyline points={wave(x0, r.y, r.cycles)} fill="none" class="blue" stroke-width="2.5" />
			<polyline points={wave(x0 + bw, r.y, r.cycles)} fill="none" class="muted" stroke-width="2" stroke-dasharray="5 4" />
			<line x1={x0 + bw} y1={r.y - amp - 16} x2={x0 + bw} y2={r.y + amp + 16} class="muted" stroke-width="1" />
			<text x={x0 + bw / 2} y={r.y - amp - 18} text-anchor="middle" class="small muted">block</text>
			<text x={x0 + 1.5 * bw} y={r.y - amp - 18} text-anchor="middle" class="small muted">repeat</text>
			<text x={x0 + bw} y={r.y + amp + 34} text-anchor="middle" class="small {r.cls}">{r.label}</text>
		{/each}
		<circle cx={x0 + bw} cy={rows[1].y} r={amp + 8} fill="none" class="red" stroke-width="2" />
	</svg>
</Figure>
