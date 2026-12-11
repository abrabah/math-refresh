<!--
	@component
	Static diagram: the vertical face of a dam (or gate) seen from the reservoir, a trapezoid with
	the water surface level with its top edge, and one thin horizontal strip (red) at depth h.
	Drawn to scale. Used by the physics and engineering applications lesson.

	<DamFaceStrip top={50} bottom={30} height={20} width="50 − h" />
-->
<script>
	import { Figure } from '#components';

	let { top = 50, bottom = 30, height = 20, width = '50 − h' } = $props();
	const uid = $props.id();

	const s = $derived(300 / Math.max(top, bottom)); // px per metre
	const cx = 230;
	const y0 = 60; // water surface and top edge
	const yB = $derived(y0 + height * s);
	const hS = $derived(0.6 * height); // depth of the strip
	const dS = 10; // drawn strip thickness
	const halfW = (/** @type {number} */ h) => ((top + ((bottom - top) * h) / height) / 2) * s;
	const yS = $derived(y0 + hS * s);
	const face = $derived(
		[[cx - halfW(0), y0], [cx + halfW(0), y0], [cx + halfW(height), yB], [cx - halfW(height), yB]].map((p) => p.join(',')).join(' ')
	);
	const strip = $derived(
		[[cx - halfW(hS), yS], [cx + halfW(hS), yS], [cx + halfW(hS) + ((halfW(height) - halfW(0)) * dS) / (height * s), yS + dS], [cx - halfW(hS) - ((halfW(height) - halfW(0)) * dS) / (height * s), yS + dS]]
			.map((p) => p.join(',')).join(' ')
	);
	// the width label: split "50 − h" so that h is italic
	const parts = $derived(width.split('h'));
	const xL = $derived(cx - halfW(0) - 30); // left dimension line
</script>

<Figure
	alt="The face of the dam seen from the reservoir: a trapezoid {top} m wide along the water surface at the top, {bottom} m wide at the bottom and {height} m tall. A thin horizontal red strip of thickness Δh sits at depth h below the surface; its width is {width} metres."
	caption="Along one thin strip the pressure is nearly constant: the force on it is about ρgh times its area."
	width={520}
>
	<svg viewBox="0 18 470 {yB + 40 - 18}">
		<defs>
			<marker id="{uid}-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<polygon points={face} class="fill-blue ink" />
		<polygon points={strip} fill="#f6d5d5" class="red" stroke-width="1.6" />
		<!-- water surface mark -->
		<path d="M{cx + halfW(0) - 36},{y0 - 14} l12,0 l-6,9 z" class="blue" fill="none" stroke-width="1.5" />
		<line x1={cx + halfW(0) - 40} y1={y0 - 3} x2={cx + halfW(0) - 16} y2={y0 - 3} class="blue" stroke-width="1.2" />

		<!-- widths -->
		<line x1={cx - halfW(0)} y1={y0 - 26} x2={cx + halfW(0)} y2={y0 - 26} class="muted" stroke-width="1.2" marker-start="url(#{uid}-arr)" marker-end="url(#{uid}-arr)" />
		<text x={cx} y={y0 - 32} text-anchor="middle" class="small muted">{top} m</text>
		<text x={cx} y={yB + 22} text-anchor="middle" class="small muted">{bottom} m</text>
		<text x={cx} y={yS - 8} text-anchor="middle" class="red"><tspan class="var">w</tspan>(<tspan class="var">h</tspan>) = {parts[0]}<tspan class="var">h</tspan>{parts[1] ?? ''}</text>
		<text x={cx + halfW(hS) + 10} y={yS + dS - 1} class="small red">Δ<tspan class="var">h</tspan></text>

		<!-- depth of the strip and total height -->
		<line x1={xL} y1={y0} x2={xL} y2={yS} class="muted" stroke-width="1.2" marker-start="url(#{uid}-arr)" marker-end="url(#{uid}-arr)" />
		<text x={xL - 8} y={(y0 + yS) / 2 + 5} text-anchor="end" class="var red">h</text>
		<line x1={xL - 4} y1={y0} x2={cx - halfW(0) - 4} y2={y0} class="muted" stroke-width="1" />
		<line x1={xL - 4} y1={yS} x2={cx - halfW(hS) - 4} y2={yS} class="muted" stroke-width="1" />
		<line x1={cx + halfW(height) + 4} y1={yB} x2={cx + halfW(0) + 36} y2={yB} class="muted" stroke-width="1" />
		<line x1={cx + halfW(0) + 4} y1={y0} x2={cx + halfW(0) + 36} y2={y0} class="muted" stroke-width="1" />
		<line x1={cx + halfW(0) + 28} y1={y0} x2={cx + halfW(0) + 28} y2={yB} class="muted" stroke-width="1.2" marker-start="url(#{uid}-arr)" marker-end="url(#{uid}-arr)" />
		<text x={cx + halfW(0) + 34} y={(y0 + yB) / 2 + 5} class="small muted">{height} m</text>
	</svg>
</Figure>
