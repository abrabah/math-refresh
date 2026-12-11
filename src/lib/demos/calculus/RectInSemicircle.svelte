<!--
	@component
	Static diagram: a rectangle inscribed in a semicircle of radius 1, base on the diameter.
	Plain, it shows the set-up with the radius to the top-right corner. With `labelled`, it adds
	the corner (x, √(1 − x²)), the width 2x and the height.

	<RectInSemicircle />
	<RectInSemicircle labelled />
-->
<script>
	import { Figure } from '#components';

	let { labelled = false } = $props();

	const R = 160; // drawn radius
	const O = [210, 200]; // centre
	const u = 0.6; // drawn corner x (so height 0.8)
	const C = [O[0] + u * R, O[1] - Math.sqrt(1 - u * u) * R]; // top-right corner
	const left = O[0] - u * R;
</script>

<Figure
	alt={labelled
		? 'A semicircle of radius 1 on a horizontal diameter, with a rectangle standing on the diameter and its top corners on the arc. The top-right corner is the point (x, root of 1 minus x squared), joined to the centre by a radius of length 1. The rectangle is 2x wide and root of 1 minus x squared high.'
		: 'A semicircle of radius 1 on a horizontal diameter, with a rectangle standing on the diameter and its two top corners on the arc. A radius of length 1 joins the centre to the top-right corner.'}
	caption={labelled
		? 'The corner sits on the circle x² + y² = 1, so the height is √(1 − x²).'
		: 'Both top corners touch the arc. A wide rectangle is short; a tall one is narrow.'}
	width={460}
>
	<svg viewBox="0 20 440 215">
		<!-- semicircle -->
		<path d="M {O[0] - R} {O[1]} A {R} {R} 0 0 1 {O[0] + R} {O[1]} Z" class="ink" fill="none" />

		<!-- rectangle -->
		<rect x={left} y={C[1]} width={C[0] - left} height={O[1] - C[1]} class="fill-blue blue" />

		<!-- radius to the corner -->
		<line x1={O[0]} y1={O[1]} x2={C[0]} y2={C[1]} class="red" />
		<circle cx={O[0]} cy={O[1]} r="3" />
		<circle cx={C[0]} cy={C[1]} r="4" class="red" />
		<text x={(O[0] + C[0]) / 2 - 12} y={(O[1] + C[1]) / 2 - 2} class="red" text-anchor="end">1</text>

		{#if labelled}
			<text x={C[0] + 10} y={C[1] - 10}>(<tspan class="var">x</tspan>, √(1 − <tspan class="var">x</tspan>²))</text>
			<text x={O[0]} y={O[1] + 24} text-anchor="middle">2<tspan class="var">x</tspan></text>
			<text x={C[0] + 18} y={(O[1] + C[1]) / 2 + 20} text-anchor="middle" class="small" transform="rotate(-90 {C[0] + 18} {(O[1] + C[1]) / 2 + 20})">√(1 − <tspan class="var">x</tspan>²)</text>
		{:else}
			<text x={O[0]} y={O[1] + 22} text-anchor="middle" class="small muted">diameter</text>
		{/if}
	</svg>
</Figure>
