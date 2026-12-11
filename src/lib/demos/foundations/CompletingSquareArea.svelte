<!--
	@component
	Static diagram: completing the square as an area. x² + bx is an x × x square plus two
	x × (b/2) strips; together they make a square of side x + b/2 with a (b/2)² corner missing.

	<CompletingSquareArea b={6} />
-->
<script>
	import { Figure } from '#components';

	let { b = 6 } = $props();

	const h = $derived(b / 2);
	const X = 150; // drawn x
	const Hd = 62; // drawn b/2
	const ox = 60;
	const oy = 40;
</script>

<Figure
	alt="A square of side x, labelled x². Along its right side and along its bottom are two strips, each x by {h}, labelled {h}x. Together they nearly make a square of side x + {h}; only the {h} by {h} corner is missing, drawn dashed and labelled {h * h}."
	caption="x² + {b}x is a square of side x + {h} with its corner missing. Adding {h * h} completes it."
	width={380}
>
	<svg viewBox="0 0 {ox + X + Hd + 40} {oy + X + Hd + 20}">
		<rect x={ox} y={oy} width={X} height={X} class="fill-blue blue" />
		<rect x={ox + X} y={oy} width={Hd} height={X} class="fill-green green" />
		<rect x={ox} y={oy + X} width={X} height={Hd} class="fill-green green" />
		<rect x={ox + X} y={oy + X} width={Hd} height={Hd} class="fill-red red dash" />

		<text x={ox + X / 2} y={oy + X / 2 + 6} text-anchor="middle"><tspan class="var">x</tspan>²</text>
		<text x={ox + X + Hd / 2} y={oy + X / 2 + 6} text-anchor="middle">{h}<tspan class="var">x</tspan></text>
		<text x={ox + X / 2} y={oy + X + Hd / 2 + 6} text-anchor="middle">{h}<tspan class="var">x</tspan></text>
		<text x={ox + X + Hd / 2} y={oy + X + Hd / 2 + 6} text-anchor="middle" class="red">{h * h}</text>

		<!-- side lengths -->
		<text x={ox + X / 2} y={oy - 12} text-anchor="middle" class="var">x</text>
		<text x={ox + X + Hd / 2} y={oy - 12} text-anchor="middle">{h}</text>
		<text x={ox - 14} y={oy + X / 2 + 6} text-anchor="middle" class="var">x</text>
		<text x={ox - 14} y={oy + X + Hd / 2 + 6} text-anchor="middle">{h}</text>
	</svg>
</Figure>
