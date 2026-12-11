<!--
	@component
	Static diagram: the s-plane with four typical pole positions, each with a thumbnail of the mode
	it puts into the impulse response: a negative real pole (decay), a complex pair on the left
	(decaying oscillation), a pair on the imaginary axis (steady oscillation) and a pole in the
	right half-plane (growth). Used by the transfer functions lesson.
-->
<script>
	import { Figure } from '#components';

	const ox = 300;
	const oy = 160;

	/** Path of a thumbnail: f maps t in [0, 1] to [-1, 1]; drawn in the box (x, y, w, h). */
	const sketch = (
		/** @type {number} */ x,
		/** @type {number} */ y,
		/** @type {number} */ w,
		/** @type {number} */ h,
		/** @type {(t: number) => number} */ f,
		/** @type {number} */ base,
		/** @type {number} */ amp
	) => {
		const pts = [];
		for (let i = 0; i <= 120; i++) {
			const t = i / 120;
			pts.push(`${(x + t * w).toFixed(1)},${(y + base * h - f(t) * amp * h).toFixed(1)}`);
		}
		return 'M' + pts.join(' L');
	};

	const modes = [
		{ pole: [170, oy], box: [125, 174, 90, 44], base: 0.85, amp: 0.75, f: (/** @type {number} */ t) => Math.exp(-5 * t) },
		{ pole: [230, 80], box: [122, 58, 90, 44], base: 0.5, amp: 0.45, f: (/** @type {number} */ t) => Math.exp(-3 * t) * Math.cos(22 * t) },
		{ pole: [ox, 80], box: [318, 58, 90, 44], base: 0.5, amp: 0.4, f: (/** @type {number} */ t) => Math.cos(22 * t) },
		{ pole: [430, oy], box: [385, 176, 90, 44], base: 0.85, amp: 0.75, f: (/** @type {number} */ t) => Math.exp(4 * (t - 1)) }
	];
	const mirrors = [[230, 240], [ox, 240]];
</script>

{#snippet cross(/** @type {number} */ x, /** @type {number} */ y)}
	<g class="red" stroke-width="3">
		<line x1={x - 7} y1={y - 7} x2={x + 7} y2={y + 7} />
		<line x1={x - 7} y1={y + 7} x2={x + 7} y2={y - 7} />
	</g>
{/snippet}

<Figure
	alt="The s-plane, with the right half-plane shaded red. Four pole positions each have a small sketch of their mode: a pole on the negative real axis gives a decaying exponential; a complex pair in the left half-plane gives a decaying oscillation; a pair on the imaginary axis gives an oscillation of constant size; a pole on the positive real axis gives an exponential that grows."
	caption="Each pole contributes one mode: left of the axis it dies, on the axis it rings for ever, right of it it grows."
	width={540}
>
	<svg viewBox="90 20 420 250">
		<defs>
			<marker id="modes-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#2b3445" stroke="none" />
			</marker>
		</defs>

		<rect x={ox} y="24" width="205" height="240" class="fill-red" stroke="none" />
		<text x="500" y="250" text-anchor="end" class="small red">unstable</text>

		<!-- axes -->
		<line x1="100" y1={oy} x2="505" y2={oy} class="ink" stroke-width="1.5" marker-end="url(#modes-arrow)" />
		<line x1={ox} y1="265" x2={ox} y2="24" class="ink" stroke-width="1.5" marker-end="url(#modes-arrow)" />
		<text x="503" y={oy - 10} text-anchor="end" class="small">Re <tspan class="var">s</tspan></text>
		<text x={ox - 8} y="34" text-anchor="end" class="small">Im <tspan class="var">s</tspan></text>

		{#each modes as { pole, box, f, base, amp }}
			{@const [x, y, w, h] = box}
			<rect {x} {y} width={w} height={h} rx="3" fill="white" class="muted" stroke-width="1" />
			<line x1={x + 3} y1={y + base * h} x2={x + w - 3} y2={y + base * h} class="muted" stroke-width="0.8" />
			<path d={sketch(x + 4, y, w - 8, h, f, base, amp)} fill="none" class="blue" stroke-width="1.8" />
			{@render cross(pole[0], pole[1])}
		{/each}
		{#each mirrors as [x, y]}
			{@render cross(x, y)}
		{/each}
	</svg>
</Figure>
