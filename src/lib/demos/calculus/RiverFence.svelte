<!--
	@component
	Static diagram: a rectangular field against a straight river, fenced on the other three sides.
	The two sides perpendicular to the river are x; the side parallel to it uses the rest of the fence.

	<RiverFence total="600" />
-->
<script>
	import { Figure } from '#components';

	let { total = '600', unit = 'm' } = $props();

	const x0 = 110; // field left
	const x1 = 370; // field right
	const y0 = 75; // river bank
	const y1 = 195; // far side
	const wave = (/** @type {number} */ y) =>
		`M 30 ${y} ` + Array.from({ length: 10 }, () => 'q 10 -5 21 0 t 21 0').join(' ');
</script>

<Figure
	alt="A straight river runs along the top. Below it a rectangular field: its side along the river has no fence. The two sides perpendicular to the river are each x, and the side opposite the river is {total} minus 2x. The fence runs along these three sides."
	caption="The river does the work of one side. The fence covers x + ({total} − 2x) + x = {total} {unit}."
	width={480}
>
	<svg viewBox="0 10 480 225">
		<!-- river -->
		<rect x="20" y="20" width="440" height={y0 - 20} class="fill-blue" stroke="none" />
		<path d={wave(38)} fill="none" class="blue" stroke-width="1.2" />
		<path d={wave(56)} fill="none" class="blue" stroke-width="1.2" />
		<line x1="20" y1={y0} x2="460" y2={y0} class="blue" stroke-width="1.5" />
		<text x="420" y="52" text-anchor="middle" class="blue small">river</text>

		<!-- field and its fence -->
		<rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} class="fill-green" stroke="none" />
		<polyline points="{x0},{y0} {x0},{y1} {x1},{y1} {x1},{y0}" fill="none" class="orange" stroke-width="3.5" />
		<text x={(x0 + x1) / 2} y={y0 + 26} text-anchor="middle" class="small muted">no fence along the river</text>
		<text x={(x0 + x1) / 2} y={(y0 + y1) / 2 + 16} text-anchor="middle">field</text>

		<!-- labels -->
		<text x={x0 - 14} y={(y0 + y1) / 2 + 6} text-anchor="end" class="var red">x</text>
		<text x={x1 + 14} y={(y0 + y1) / 2 + 6} class="var red">x</text>
		<text x={(x0 + x1) / 2} y={y1 + 26} text-anchor="middle">{total} − 2<tspan class="var">x</tspan></text>
	</svg>
</Figure>
