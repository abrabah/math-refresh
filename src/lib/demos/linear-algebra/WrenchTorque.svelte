<!--
	@component
	Static diagram, seen from above: a wrench on a bolt, with a push at its end at some angle to
	the handle. Used by the cross product lesson.

	<WrenchTorque angle={90} force="80 N" />   a square push (the bolt turns anticlockwise)
	<WrenchTorque angle={60} force="50 N" />
-->
<script>
	import { Figure } from '#components';
	import SvgArrow from './SvgArrow.svelte';

	let { angle = 90, force = '80 N', arm = '0.3 m' } = $props();

	const deg = Math.PI / 180;
	const B = [80, 160]; // bolt
	const E = [320, 160]; // end of the handle
	const len = 105;
	const F = $derived([E[0] + len * Math.cos(angle * deg), E[1] - len * Math.sin(angle * deg)]);
	const r = 36;
	const a2 = $derived([E[0] + r * Math.cos(angle * deg), E[1] - r * Math.sin(angle * deg)]);
	const lab = $derived([E[0] + 50 * Math.cos((angle / 2) * deg), E[1] - 50 * Math.sin((angle / 2) * deg)]);
	const hex = [0, 60, 120, 180, 240, 300]
		.map((a) => [B[0] + 20 * Math.cos(a * deg), B[1] + 20 * Math.sin(a * deg)].join(','))
		.join(' ');
	// curved arrow round the bolt: the way it turns
	const t0 = -20 * deg;
	const t1 = -150 * deg;
	const R = 44;
</script>

<Figure
	alt="Top view of a wrench on a bolt. The handle runs {arm} from the bolt to its end. At the end, a red force arrow of {force} points at {angle} degrees to the handle. A curved arrow round the bolt shows it turning anticlockwise."
	caption={angle === 90
		? 'Seen from above: a square push at the end of the handle turns the bolt anticlockwise.'
		: `Seen from above: the push is at ${angle}° to the handle, not square to it.`}
	width={440}
>
	<svg viewBox="20 40 420 185">
		<!-- handle -->
		<rect x={B[0]} y={B[1] - 9} width={E[0] - B[0] + 8} height="18" rx="9" fill="#e3ebf8" class="ink" stroke-width="1.5" />
		<circle cx={B[0]} cy={B[1]} r="30" fill="#e3ebf8" class="ink" stroke-width="1.5" />
		<polygon points={hex} fill="#d9dde5" class="ink" stroke-width="1.5" />
		<circle cx={E[0]} cy={E[1]} r="3.5" />

		<path d="M{B[0] + R * Math.cos(t0)},{B[1] + R * Math.sin(t0)} A{R},{R} 0 0 0 {B[0] + R * Math.cos(t1)},{B[1] + R * Math.sin(t1)}" fill="none" class="muted" stroke-width="1.5" />
		<SvgArrow from={[B[0] + R * Math.cos(t1) + 6, B[1] + R * Math.sin(t1) - 6]} to={[B[0] + R * Math.cos(t1), B[1] + R * Math.sin(t1)]} colour="muted" width={1.5} head={9} />

		<!-- the angle between handle and push -->
		{#if angle !== 90}
			<line x1={E[0]} y1={E[1]} x2={E[0] + 80} y2={E[1]} class="muted dash" />
			<path d="M{E[0] + r},{E[1]} A{r},{r} 0 0 0 {a2[0]},{a2[1]}" fill="none" class="ink" stroke-width="1.3" />
			<text x={lab[0] + 6} y={lab[1] + 4} class="small">{angle}°</text>
		{:else}
			<polyline points="{E[0] + 14},{E[1] - 9} {E[0] + 14},{E[1] - 23} {E[0]},{E[1] - 23}" fill="none" class="ink" stroke-width="1.2" />
		{/if}
		<SvgArrow from={E} to={F} colour="red" />
		<text x={F[0] + 10} y={F[1] + 6} class="red">{force}</text>

		<!-- the arm -->
		<SvgArrow from={[B[0], 208]} to={[E[0], 208]} colour="muted" width={1.2} head={8} both />
		<text x={(B[0] + E[0]) / 2} y="200" text-anchor="middle" class="muted">{arm}</text>
	</svg>
</Figure>
