<!--
	@component
	Static diagram: a vector above a plane through the origin, its orthogonal projection (the foot
	in the plane) and the error, which stands perpendicular to the plane.
	Used by the orthogonality lesson (variant "W") and the least-squares lesson (variant "colA").

	<ProjectionOntoPlane />                  x, proj_W x, W, and the line W⊥
	<ProjectionOntoPlane variant="colA" />   b, Ax̂, Col A
-->
<script>
	import { Figure } from '#components';

	let { variant = 'W' } = $props();
	const ls = $derived(variant === 'colA');

	// plane drawn as a parallelogram in oblique view; "up" on screen is perpendicular to it
	const plane = '30,215 350,215 450,125 130,125';
	const O = [165, 190];
	const P = [345, 165];
	const X = [345, 40];
	// right-angle mark at P: one side up, one side back towards O
	const len = Math.hypot(P[0] - O[0], P[1] - O[1]);
	const back = [((O[0] - P[0]) / len) * 18, ((O[1] - P[1]) / len) * 18];
	const mark = `${P[0] + back[0]},${P[1] + back[1]} ${P[0] + back[0]},${P[1] + back[1] - 18} ${P[0]},${P[1] - 18}`;
</script>

<Figure
	alt={ls
		? 'A plane labelled Col A through the origin, a vector b rising above it, its foot A x-hat in the plane, and the residual b minus A x-hat standing at a right angle to the plane.'
		: 'A plane W through the origin with a dashed line W-perp perpendicular to it, a vector x rising above the plane, its projection onto W lying in the plane, and the error x minus proj_W x standing at a right angle to the plane, parallel to W-perp.'}
	caption={ls
		? 'The best fit is the foot of the perpendicular from b, so the residual meets the column space at a right angle.'
		: 'Drop a perpendicular from x to W: the foot is the projection, and the error points along W⊥.'}
	width={460}
>
	<svg viewBox="0 20 480 215">
		<defs>
			<marker id="proj-plane-arrow-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#3d7dd8" stroke="none" />
			</marker>
			<marker id="proj-plane-arrow-green" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#2a9d8f" stroke="none" />
			</marker>
			<marker id="proj-plane-arrow-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
		</defs>

		<polygon points={plane} class="fill-blue muted" stroke-width="1.5" />
		<text x="60" y="205" class={ls ? 'blue' : 'var blue'}>{#if ls}Col <tspan class="var">A</tspan>{:else}W{/if}</text>

		{#if !ls}
			<!-- the complement: a line through O, perpendicular to the plane -->
			<line x1={O[0]} y1={O[1] + 30} x2={O[0]} y2={O[1]} class="muted dash" />
			<line x1={O[0]} y1={O[1]} x2={O[0]} y2="35" class="muted dash" />
			<text x={O[0] - 10} y="48" text-anchor="end" class="muted"><tspan class="var">W</tspan>⊥</text>
		{/if}

		<!-- the vector, its projection and the error -->
		<line x1={O[0]} y1={O[1]} x2={X[0] - 3} y2={X[1] + 3} class="blue" stroke-width="2.5" marker-end="url(#proj-plane-arrow-blue)" />
		<line x1={O[0]} y1={O[1]} x2={P[0] - 4} y2={P[1] + 0.6} class="green" stroke-width="2.5" marker-end="url(#proj-plane-arrow-green)" />
		<line x1={P[0]} y1={P[1]} x2={X[0]} y2={X[1] + 4} class="red" stroke-width="2.5" marker-end="url(#proj-plane-arrow-red)" />
		<polyline points={mark} fill="none" class="ink" stroke-width="1.5" />
		<circle cx={O[0]} cy={O[1]} r="3.5" stroke="none" />
		<text x={O[0] - 6} y={O[1] + 20} text-anchor="middle" class="small">0</text>

		<text x={(O[0] + X[0]) / 2 - 12} y={(O[1] + X[1]) / 2 - 6} text-anchor="end" class="var blue" style="font-weight: 700">{ls ? 'b' : 'x'}</text>
		{#if ls}
			<text x={P[0] + 10} y={P[1] + 26} class="green"><tspan class="var">A</tspan><tspan class="var" style="font-weight: 700">x̂</tspan></text>
			<text x={X[0] + 12} y={(P[1] + X[1]) / 2 + 5} class="red"><tspan class="var" style="font-weight: 700">b</tspan> − <tspan class="var">A</tspan><tspan class="var" style="font-weight: 700">x̂</tspan></text>
		{:else}
			<text x={P[0] + 10} y={P[1] + 26} class="green">proj<tspan dy="5" class="var" style="font-size: 13px">W</tspan><tspan dy="-5" dx="3" class="var" style="font-weight: 700">x</tspan></text>
			<text x={X[0] + 12} y={(P[1] + X[1]) / 2 + 5} class="red"><tspan class="var" style="font-weight: 700">x</tspan> − proj<tspan dy="5" class="var" style="font-size: 13px">W</tspan><tspan dy="-5" dx="3" class="var" style="font-weight: 700">x</tspan></text>
		{/if}
	</svg>
</Figure>
