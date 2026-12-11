<!--
	@component
	Static diagram: a rectangular cross-section of width b and height h, centred on the x-axis,
	with a thin horizontal strip at height y. For the second moment of area I = ∬ y² dA.
	Used by the double integrals lesson and the mixed problems.

	<BeamSection />                          letters b and h
	<BeamSection b="100 mm" h="200 mm" />    numbers
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';

	let { b = 'b', h = 'h', caption = 'A strip at height y adds y² dA. Strips far from the centre line count most.' } = $props();
	const uid = $props.id();
	const isVar = (/** @type {string} */ s) => /^[a-z]$/i.test(s);

	const W = 150; // drawn width
	const H = 220; // drawn height
	const x0 = 125; // left edge, on the y-axis
	const yc = 170; // the x-axis (centre line)
	const ys = yc - 62; // the strip's centre
	const t = 12; // strip thickness
</script>

<Figure
	alt="A rectangle of width {b} and height {h}, with the y-axis along its left edge and the x-axis through its middle, so it runs from −{h}/2 to {h}/2 in y. A thin horizontal strip at height y, of thickness dy, is shaded red."
	{caption}
	width={380}
>
	<svg viewBox="20 30 360 300">
		<FigArrows {uid} />
		<!-- the section -->
		<rect x={x0} y={yc - H / 2} width={W} height={H} class="fill-blue blue" />
		<rect x={x0} y={ys - t / 2} width={W} height={t} class="fill-red red" stroke-width="1.5" />

		<!-- axes -->
		<line x1={x0 - 30} y1={yc} x2={x0 + W + 45} y2={yc} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<line x1={x0} y1={yc + H / 2 + 8} x2={x0} y2={yc - H / 2 - 22} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<text x={x0 + W + 40} y={yc + 22} class="var">x</text>
		<text x={x0 - 18} y={yc - H / 2 - 12} class="var">y</text>

		<!-- strip height y and thickness dy -->
		<line x1={x0 + W * 0.35} y1={yc} x2={x0 + W * 0.35} y2={ys + t / 2 + 1} class="red" stroke-width="1.5" marker-end="url(#{uid}-red)" />
		<text x={x0 + W * 0.35 + 8} y={(yc + ys) / 2 + 8} class="var red">y</text>
		<text x={x0 + W + 12} y={ys + 5} class="red"><tspan class="var">dy</tspan></text>

		<!-- width b -->
		<line x1={x0} y1={yc + H / 2 + 22} x2={x0 + W} y2={yc + H / 2 + 22} class="muted" stroke-width="1.2" marker-start="url(#{uid}-muted)" marker-end="url(#{uid}-muted)" />
		<text x={x0 + W / 2} y={yc + H / 2 + 42} text-anchor="middle" class={isVar(b) ? 'var' : ''}>{b}</text>

		<!-- height h, on the left -->
		<line x1={x0 - 34} y1={yc - H / 2} x2={x0 - 34} y2={yc + H / 2} class="muted" stroke-width="1.2" marker-start="url(#{uid}-muted)" marker-end="url(#{uid}-muted)" />
		<text x={x0 - 42} y={yc + 5} text-anchor="end" class={isVar(h) ? 'var' : ''}>{h}</text>
	</svg>
</Figure>
