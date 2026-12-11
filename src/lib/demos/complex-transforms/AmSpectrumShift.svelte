<!--
	@component
	Static diagram of amplitude modulation in the frequency domain: the audio spectrum round 0 (dashed)
	and its two half-height copies centred on ±1 MHz after multiplying by the carrier.
	Used by the Fourier transform lesson.
-->
<script>
	import { Figure } from '#components';

	const oy = 170; // frequency axis
	const c = 310; // f = 0
	const fc = 200; // drawn distance to the carrier (not to scale)
	const w = 48; // drawn half-width of the audio band (5 kHz)
	const H = 100; // height of the audio spectrum
	/** a triangle-shaped spectrum centred at x with half-width w and height hh */
	const tri = (/** @type {number} */ x, /** @type {number} */ hh) => `${x - w},${oy} ${x},${oy - hh} ${x + w},${oy}`;
	/** the half of the triangle on one side of x */
	const half = (/** @type {number} */ x, /** @type {number} */ hh, /** @type {number} */ side) =>
		`${x},${oy} ${x},${oy - hh} ${x + side * w},${oy}`;
	const breaks = [c - 110, c + 110];
</script>

<Figure
	alt="A frequency axis. Round f = 0, a dashed triangle shows the audio spectrum X, from −5 kHz to 5 kHz. After modulation there are two copies of the triangle at half the height, centred on −1 MHz and +1 MHz. In each copy the half nearer zero is marked lower sideband and the half further out upper sideband. Breaks in the axis show it is not to scale."
	caption="Multiplying by the carrier moves the audio spectrum (dashed) to ±1 MHz, at half height."
	width={620}
>
	<svg viewBox="40 30 575 178">
		<defs>
			<marker id="am-spectrum-axis" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<!-- axis with breaks -->
		<line x1="50" y1={oy} x2="592" y2={oy} class="muted" stroke-width="1.3" marker-end="url(#am-spectrum-axis)" />
		<text x="596" y={oy + 5} class="var">f</text>
		{#each breaks as b}
			<rect x={b - 7} y={oy - 6} width="14" height="12" style="fill: var(--surface)" stroke="none" />
			<line x1={b - 10} y1={oy + 7} x2={b - 4} y2={oy - 7} class="muted" stroke-width="1.3" />
			<line x1={b + 4} y1={oy + 7} x2={b + 10} y2={oy - 7} class="muted" stroke-width="1.3" />
		{/each}

		<!-- the audio spectrum before modulation -->
		<polygon points={tri(c, H)} fill="none" class="muted dash" />
		<text x={c} y={oy - H - 8} text-anchor="middle" class="muted"><tspan class="var">X</tspan></text>
		<text x={c} y={oy + 20} text-anchor="middle" class="small muted">0</text>
		<text x={c - w} y={oy + 20} text-anchor="middle" class="small muted">−5 kHz</text>
		<text x={c + w} y={oy + 20} text-anchor="middle" class="small muted">5 kHz</text>

		<!-- the two copies, split into sidebands -->
		{#each [-1, 1] as s}
			{@const x = c + s * fc}
			<polygon points={half(x, H / 2, -s)} class="fill-blue blue" />
			<polygon points={half(x, H / 2, s)} class="fill-red red" />
			<text x={x} y={oy + 20} text-anchor="middle" class="small">{s < 0 ? '−' : ''}1 MHz</text>
		{/each}
		<text x={c + fc - 10} y={oy - H / 2 - 26} text-anchor="end" class="small blue">lower</text>
		<text x={c + fc + 10} y={oy - H / 2 - 26} class="small red">upper</text>
		<text x={c + fc} y={oy - H / 2 - 10} text-anchor="middle" class="small muted">sidebands</text>
		<text x={c - fc} y={oy - H / 2 - 10} text-anchor="middle" class="small muted">mirror image</text>
	</svg>
</Figure>
