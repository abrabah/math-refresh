<!--
	@component
	Static diagram: a semicircular gate of radius 1 m standing on its straight edge, with density
	δ = ky growing with height (darker shading higher up). Used by the mixed problems.
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';

	const uid = $props.id();
	const s = 150;
	const ox = 210;
	const oy = 210;
	const bands = Array.from({ length: 12 }, (_, i) => i);
	const bh = 1 / bands.length;
</script>

<Figure
	alt="A half-disc of radius 1 m standing on its straight edge along the x-axis, centred on the origin. It is shaded in horizontal bands that get darker towards the top, because its density δ = ky grows with height y."
	caption="The density grows with height: darker is denser."
	width={440}
>
	<svg viewBox="30 30 380 230">
		<FigArrows {uid} />
		<clipPath id="{uid}-half">
			<path d="M{ox - s},{oy} A{s},{s} 0 0 1 {ox + s},{oy} Z" />
		</clipPath>
		<g clip-path="url(#{uid}-half)">
			{#each bands as i (i)}
				<rect x={ox - s} y={oy - s * (i + 1) * bh} width={2 * s} height={s * bh + 0.5} fill="rgba(61, 125, 216, {0.08 + 0.5 * (i + 0.5) * bh})" stroke="none" />
			{/each}
		</g>
		<path d="M{ox - s},{oy} A{s},{s} 0 0 1 {ox + s},{oy} Z" fill="none" class="blue" />
		<line x1={ox - s - 30} y1={oy} x2={ox + s + 40} y2={oy} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<line x1={ox} y1={oy + 10} x2={ox} y2={oy - s - 30} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<text x={ox + s + 34} y={oy + 22} class="var">x</text>
		<text x={ox - 18} y={oy - s - 20} class="var">y</text>

		<line x1={ox} y1={oy} x2={ox + s * Math.cos(0.5)} y2={oy - s * Math.sin(0.5)} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<text x={ox + 0.55 * s * Math.cos(0.5) + 4} y={oy - 0.55 * s * Math.sin(0.5) + 18}>1 m</text>
		<text x={ox - 0.55 * s} y={oy - 0.38 * s}><tspan class="var">δ</tspan> = <tspan class="var">ky</tspan></text>
	</svg>
</Figure>
