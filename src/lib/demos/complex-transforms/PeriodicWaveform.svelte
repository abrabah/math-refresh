<!--
	@component
	Static graph of a periodic waveform, a few periods long. Used by the Fourier series lesson.

	<PeriodicWaveform shape="sawtooth" />   x(t) = t on (−π, π), period 2π
	<PeriodicWaveform shape="pulse" />      1 for the first half of each period T, 0 for the second
-->
<script>
	import { Figure } from '#components';

	let { shape = 'sawtooth' } = $props();

	const ox = 260; // t = 0
	const oy = 115; // x = 0
	const u = 70; // px per π (sawtooth) or per T/2 (pulse)
	const h = 60; // px per π (sawtooth) or per 1 (pulse)

	// sawtooth: three teeth, centred on t = −2π, 0, 2π
	const teeth = [-2, 0, 2].map((c) => ({ x1: ox + (c - 1) * u, x2: ox + (c + 1) * u }));

	// pulse: periods starting at t = −T, 0, T, 2T (only from 0 to 3T is drawn)
	const p0 = 90; // t = 0 for the pulse train
	const pb = 150; // level 0
	const ph = 80; // height of level 1
	const pulsePath = (() => {
		let d = `M${p0 - 30},${pb} L${p0},${pb}`;
		for (let k = 0; k < 3; k++) {
			const a = p0 + 2 * k * u;
			d += ` L${a},${pb - ph} L${a + u},${pb - ph} L${a + u},${pb} L${a + 2 * u},${pb}`;
		}
		return d;
	})();
</script>

{#if shape === 'sawtooth'}
	<Figure
		alt="Graph of the sawtooth: on each interval of length 2π it rises in a straight line from −π to π, then drops back. One tooth runs from t = −π to t = π through the origin, with copies either side."
		caption="Inside (−π, π) the sawtooth is just x = t; then it jumps back and repeats every 2π."
		width={540}
	>
		<svg viewBox="30 30 480 175">
			<defs>
				<marker id="periodic-wave-axis" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
					<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
				</marker>
			</defs>
			<line x1={ox - 3 * u - 15} y1={oy} x2={ox + 3 * u + 22} y2={oy} class="muted" stroke-width="1.3" marker-end="url(#periodic-wave-axis)" />
			<line x1={ox} y1={oy + h + 20} x2={ox} y2={oy - h - 22} class="muted" stroke-width="1.3" marker-end="url(#periodic-wave-axis)" />
			<text x={ox + 3 * u + 26} y={oy + 5} class="var">t</text>
			<text x={ox + 8} y={oy - h - 16} class="var">x</text>

			<!-- level lines at ±π -->
			<line x1={ox - 4} y1={oy - h} x2={ox + u} y2={oy - h} class="muted dash" stroke-width="1" />
			<line x1={ox - u} y1={oy + h} x2={ox + 4} y2={oy + h} class="muted dash" stroke-width="1" />
			<text x={ox - 8} y={oy - h + 5} text-anchor="end" class="small muted">π</text>
			<text x={ox + 8} y={oy + h + 5} class="small muted">−π</text>

			<!-- jumps -->
			{#each [-3, -1, 1, 3] as j}
				<line x1={ox + j * u} y1={oy - h} x2={ox + j * u} y2={oy + h} class="muted dash" stroke-width="1" />
			{/each}
			{#each teeth as t}
				<line x1={t.x1} y1={oy + h} x2={t.x2} y2={oy - h} class="blue" stroke-width="2.5" />
			{/each}

			<!-- t ticks -->
			{#each [[-3, '−3π'], [-1, '−π'], [1, 'π'], [3, '3π']] as [k, lab]}
				<text x={ox + Number(k) * u + (Number(k) < 0 ? -6 : 6)} y={oy + 18} text-anchor={Number(k) < 0 ? 'end' : 'start'} class="small muted">{lab}</text>
			{/each}
		</svg>
	</Figure>
{:else}
	<Figure
		alt="Graph of a pulse train: the signal is 1 for the first half of each period T and 0 for the second half, shown for three periods from t = 0 to 3T."
		caption="A 50% duty-cycle clock: high for half of each period, low for the other half."
		width={540}
	>
		<svg viewBox="40 40 470 150">
			<defs>
				<marker id="periodic-wave-axis-p" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
					<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
				</marker>
			</defs>
			<line x1={p0 - 30} y1={pb} x2={p0 + 6 * u + 30} y2={pb} class="muted" stroke-width="1.3" marker-end="url(#periodic-wave-axis-p)" />
			<line x1={p0} y1={pb + 10} x2={p0} y2={pb - ph - 30} class="muted" stroke-width="1.3" marker-end="url(#periodic-wave-axis-p)" />
			<text x={p0 + 6 * u + 34} y={pb + 5} class="var">t</text>
			<text x={p0 + 8} y={pb - ph - 22} class="var">x</text>
			<path d={pulsePath} fill="none" class="blue" stroke-width="2.5" />
			<text x={p0 - 8} y={pb - ph + 5} text-anchor="end" class="small muted">1</text>
			<text x={p0 - 8} y={pb + 5} text-anchor="end" class="small muted">0</text>
			{#each [[1, '', '/2'], [2, '', ''], [4, '2', ''], [6, '3', '']] as [k, pre, post]}
				<line x1={p0 + Number(k) * u} y1={pb - 4} x2={p0 + Number(k) * u} y2={pb + 4} class="muted" stroke-width="1.3" />
				<text x={p0 + Number(k) * u} y={pb + 20} text-anchor="middle" class="small muted">{pre}<tspan class="var">T</tspan>{post}</text>
			{/each}
		</svg>
	</Figure>
{/if}
