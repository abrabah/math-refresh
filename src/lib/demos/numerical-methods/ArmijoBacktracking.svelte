<!--
	@component
	Static diagram: backtracking line search. The curve is f(x + t d) as a function of the step t;
	the dashed line is the tangent at t = 0, the green line is c times its slope. Any t where the
	curve lies under the green line is acceptable. Trials t = 1 (rejected), then t = ½ (accepted).
-->
<script>
	import { Figure } from '#components';

	const phi = (/** @type {number} */ t) => 1 - 3 * t + 3.2 * t * t;
	const slope = -3;
	const c = 0.3;
	const tAcc = (-slope * (1 - c)) / 3.2; // where the curve meets the green line
	const X = (/** @type {number} */ t) => 70 + t * 380;
	const Y = (/** @type {number} */ y) => 250 - y * 180;
	const curve = Array.from({ length: 61 }, (_, i) => (i / 60) * 1.1)
		.map((t) => `${X(t).toFixed(1)},${Y(phi(t)).toFixed(1)}`)
		.join(' ');
</script>

<Figure
	alt="A curve showing f of x plus t d against the step length t from 0 to 1.1. It starts at f of x, dips to a minimum near t = 0.47, and rises above its starting value by t = 1. A dashed tangent line leaves t = 0 steeply downwards. A green line leaves t = 0 less steeply, with c times the tangent's slope. The curve is below the green line for t up to about 0.66, marked as the acceptable steps. The trial t = 1 is above the green line and rejected; the trial t = 1/2 is below it and accepted."
	caption="Try t = 1, ½, ¼, … and stop at the first step where the curve is below the green line."
	width={520}
>
	<svg viewBox="20 10 500 290">
		<line x1={X(0)} y1={Y(-0.1)} x2={X(0)} y2={Y(1.25)} class="muted" stroke-width="1.2" />
		<line x1={X(0)} y1={Y(-0.1)} x2={X(1.12)} y2={Y(-0.1)} class="muted" stroke-width="1.2" />
		<text x={X(1.12)} y={Y(-0.1) + 20} text-anchor="end" class="var">t</text>

		<!-- acceptable range -->
		<rect x={X(0)} y={Y(-0.1) - 5} width={X(tAcc) - X(0)} height="10" class="fill-green" stroke="none" />
		<text x={X(tAcc / 2)} y={Y(-0.1) + 22} text-anchor="middle" class="small green">acceptable <tspan font-style="italic">t</tspan></text>

		<!-- tangent and sufficient-decrease line -->
		<line x1={X(0)} y1={Y(1)} x2={X(0.36)} y2={Y(1 + slope * 0.36)} class="muted dash" />
		<text x={X(0.27) - 6} y={Y(0.15)} text-anchor="end" class="small muted">tangent</text>
		<line x1={X(0)} y1={Y(1)} x2={X(1.1)} y2={Y(1 + c * slope * 1.1)} class="green" stroke-width="2" />
		<text x={X(0.75)} y="238" text-anchor="middle" class="small green"><tspan font-style="italic">c</tspan> × tangent slope</text>

		<polyline points={curve} fill="none" class="blue" stroke-width="2.5" />
		<text x={X(0.98)} y={Y(phi(0.98)) - 12} text-anchor="end" class="blue"><tspan class="var">f</tspan>(<tspan class="var">x</tspan> + <tspan class="var">t</tspan> <tspan class="var">d</tspan>)</text>

		<!-- trials -->
		<line x1={X(1)} y1={Y(phi(1))} x2={X(1)} y2={Y(-0.1)} class="muted dash" stroke-width="1" />
		<circle cx={X(1)} cy={Y(phi(1))} r="5" fill="#e05d5d" stroke="none" />
		<text x={X(1) + 10} y={Y(phi(1)) + 5} class="red small"><tspan font-style="italic">t</tspan> = 1 ✗</text>
		<line x1={X(0.5)} y1={Y(phi(0.5))} x2={X(0.5)} y2={Y(-0.1)} class="muted dash" stroke-width="1" />
		<circle cx={X(0.5)} cy={Y(phi(0.5))} r="5" fill="#2a9d8f" stroke="none" />
		<text x={X(0.5)} y={Y(phi(0.5)) + 24} text-anchor="middle" class="green small"><tspan font-style="italic">t</tspan> = ½ ✓</text>

		<circle cx={X(0)} cy={Y(1)} r="4" fill="#2b3445" stroke="none" />
		<text x={X(0) - 8} y={Y(1) + 5} text-anchor="end"><tspan class="var">f</tspan>(<tspan class="var">x</tspan>)</text>
	</svg>
</Figure>
