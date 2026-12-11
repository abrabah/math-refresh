<!--
	@component
	Static diagram: one step of Euler's method or Heun's method on y′ = y from (tₙ, yₙ) = (0, 1),
	with a deliberately large step h = 1 so the gap to the true solution is visible.

	<OneStepMethod method="euler" />   follow the starting slope; the gap is the local error
	<OneStepMethod method="heun" />    predict with k₁, measure k₂ there, step with the average
-->
<script>
	import { Figure } from '#components';

	let { method = 'euler' } = $props();

	const X = (/** @type {number} */ t) => 90 + t * 330;
	const Y = (/** @type {number} */ y) => 285 - (y - 0.6) * 92;
	const curve = Array.from({ length: 61 }, (_, i) => -0.15 + (i / 60) * 1.3)
		.map((t) => `${X(t).toFixed(1)},${Y(Math.exp(t)).toFixed(1)}`)
		.join(' ');
	const e = Math.E;
	const heun = method === 'heun';
	const y1 = heun ? 2.5 : 2;
	// a short segment of slope s centred at (t, y), half-length d in t
	const seg = (/** @type {number} */ t, /** @type {number} */ y, /** @type {number} */ s, /** @type {number} */ d) =>
		({ x1: X(t - d), y1: Y(y - s * d), x2: X(t + d), y2: Y(y + s * d) });
	const k2seg = seg(1, 2, 2, 0.13);
	const axisY = Y(0.6) + 10;
	const halo = 'paint-order: stroke; stroke: white; stroke-width: 4px;';
</script>

<Figure
	alt={heun
		? 'The true solution curve y of t rising from the point (t n, y n). A dashed grey line with the starting slope k1 predicts a point at t n plus h. At that predicted point a short orange segment shows the slope k2 there, which is steeper. The red step uses the average of k1 and k2 and lands at y n plus 1, much closer to the curve than the prediction.'
		: 'The true solution curve y of t rising from the point (t n, y n). A red line with the slope f of t n, y n at the start runs straight to t n plus h, landing at y n plus 1 below the curve. The vertical gap between y n plus 1 and the curve is the local error.'}
	caption={heun
		? 'Heun: predict with the starting slope k₁, measure the slope k₂ where you land, then step with their average.'
		: 'Euler follows the starting slope for a whole step; the curve bends away, and the gap is the local error.'}
	width={520}
>
	<svg viewBox="40 20 500 300">
		<defs>
			<marker id="onestep-red-{method}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
		</defs>
		<!-- axis and step width -->
		<line x1={X(-0.18)} y1={axisY} x2={X(1.3)} y2={axisY} class="muted" stroke-width="1.2" />
		<line x1={X(0)} y1={axisY - 5} x2={X(0)} y2={axisY + 5} class="muted" stroke-width="1.5" />
		<line x1={X(1)} y1={axisY - 5} x2={X(1)} y2={axisY + 5} class="muted" stroke-width="1.5" />
		<text x={X(0)} y={axisY + 22} text-anchor="middle"><tspan class="var">t</tspan>ₙ</text>
		<text x={X(1)} y={axisY + 22} text-anchor="middle"><tspan class="var">t</tspan>ₙ₊₁</text>
		<text x={X(0.5)} y={axisY + 22} text-anchor="middle" class="muted">← <tspan class="var">h</tspan> →</text>
		<line x1={X(1)} y1={axisY} x2={X(1)} y2={Y(e)} class="muted dash" stroke-width="1" />

		<!-- the true solution -->
		<polyline points={curve} fill="none" class="blue" />
		<text x={X(0.78)} y={Y(Math.exp(0.78)) - 12} text-anchor="end" class="blue">true <tspan class="var">y</tspan>(<tspan class="var">t</tspan>)</text>

		{#if heun}
			<!-- predictor with k1 -->
			<line x1={X(0)} y1={Y(1)} x2={X(1)} y2={Y(2)} class="muted dash" />
			<circle cx={X(1)} cy={Y(2)} r="4" fill="white" class="muted" stroke-width="2" />
			<text x={X(0.55)} y={Y(1.55) + 22} class="muted">slope <tspan class="var">k</tspan>₁</text>
			<!-- slope k2 at the predicted point -->
			<line {...k2seg} class="orange" stroke-width="3" />
			<text x={X(1) + 14} y={Y(2) + 22} class="orange">slope <tspan class="var">k</tspan>₂</text>
			<!-- the actual step -->
			<line x1={X(0)} y1={Y(1)} x2={X(1) - 3} y2={Y(y1) + 1} class="red" stroke-width="2.5" marker-end="url(#onestep-red-{method})" />
			<text x={X(0.42)} y={Y(1.6) - 26} text-anchor="end" class="red" style={halo}>average ½(<tspan class="var">k</tspan>₁ + <tspan class="var">k</tspan>₂)</text>
		{:else}
			<line x1={X(0)} y1={Y(1)} x2={X(1) - 3} y2={Y(y1) + 1} class="red" stroke-width="2.5" marker-end="url(#onestep-red-{method})" />
			<text x={X(0.5)} y={Y(1.5) + 28} class="red">slope <tspan class="var">f</tspan>(<tspan class="var">t</tspan>ₙ, <tspan class="var">y</tspan>ₙ)</text>
			<!-- local error -->
			<path d="M{X(1) + 12},{Y(y1)} h6 V{Y(e)} h-6" fill="none" class="purple" stroke-width="1.5" />
			<text x={X(1) + 26} y={(Y(y1) + Y(e)) / 2 + 5} class="purple">local error</text>
		{/if}

		<circle cx={X(0)} cy={Y(1)} r="5" fill="#2b3445" stroke="none" />
		<text x={X(0) - 10} y={Y(1) + 5} text-anchor="end"><tspan class="var">y</tspan>ₙ</text>
		<circle cx={X(1)} cy={Y(y1)} r="5" fill="#e05d5d" stroke="none" />
		<text x={X(1) + 12} y={Y(y1) + (heun ? 5 : 24)} class="red"><tspan class="var">y</tspan>ₙ₊₁</text>
	</svg>
</Figure>
