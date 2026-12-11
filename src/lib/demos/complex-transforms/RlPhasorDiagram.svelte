<!--
	@component
	Static phasor diagram for the series RL example (10 Ω, 10 mH, 10∠0° V at 1000 rad/s):
	the resistor voltage 7.07∠−45° (in phase with the current) and the inductor voltage 7.07∠45°,
	placed head to tail, add up to the source voltage 10∠0°. They meet at a right angle.
-->
<script>
	import { Figure } from '#components';

	const u = 22; // px per volt
	const O = [50, 62];
	const P = (/** @type {number} */ re, /** @type {number} */ im) => [O[0] + re * u, O[1] - im * u];
	const S = P(10, 0);
	const K = P(5, -5); // corner: tip of V_R, tail of V_L
	const I = P(1.6, -1.6); // current, drawn to its own scale
	const back = (/** @type {number[]} */ a, /** @type {number[]} */ b, d = 3) => {
		const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
		return [b[0] - ((b[0] - a[0]) * d) / l, b[1] - ((b[1] - a[1]) * d) / l];
	};
	const sR = back(O, K);
	const sL = back(K, S);
	const sS = back(O, S);
	const sI = back(O, I);
	// right-angle mark at K: unit vectors back along V_R and along V_L
	const m = 11 / Math.SQRT2;
	const sq = `M ${K[0] - m} ${K[1] - m} L ${K[0]} ${K[1] - 2 * m} L ${K[0] + m} ${K[1] - m}`;
</script>

<Figure
	alt="Phasor diagram. The source voltage V s = 10 at 0 degrees is a horizontal arrow. The resistor voltage V R = 7.07 at minus 45 degrees runs from the origin down to the right, and the inductor voltage V L = 7.07 at plus 45 degrees runs from its tip up to the tip of V s, making a right-angled triangle. A short arrow I for the current points along V R."
	caption="The two 7.07 V phasors meet at a right angle and add up to the 10 V source."
	width={400}
>
	<svg viewBox="20 20 320 165">
		<defs>
			{#each [['ink', '#2b3445'], ['blue', '#3d7dd8'], ['green', '#2a9d8f'], ['red', '#e05d5d']] as [name, col]}
				<marker id="rlphasor-{name}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
					<path d="M0,0 L10,5 L0,10 z" fill={col} stroke="none" />
				</marker>
			{/each}
		</defs>

		<!-- real axis -->
		<line x1="30" y1={O[1]} x2="320" y2={O[1]} class="muted" stroke-width="1" />
		<text x="324" y={O[1] + 4} class="small muted">Re</text>

		<!-- right angle at the corner -->
		<path d={sq} fill="none" class="muted" stroke-width="1.2" />

		<!-- phasors -->
		<line x1={O[0]} y1={O[1]} x2={sS[0]} y2={sS[1]} class="ink" stroke-width="2.5" marker-end="url(#rlphasor-ink)" />
		<line x1={O[0]} y1={O[1]} x2={sR[0]} y2={sR[1]} class="blue" stroke-width="2.5" marker-end="url(#rlphasor-blue)" />
		<line x1={K[0]} y1={K[1]} x2={sL[0]} y2={sL[1]} class="green" stroke-width="2.5" marker-end="url(#rlphasor-green)" />
		<line x1={O[0]} y1={O[1]} x2={sI[0]} y2={sI[1]} class="red" stroke-width="3" marker-end="url(#rlphasor-red)" />

		<!-- labels -->
		<text x={(O[0] + S[0]) / 2} y={O[1] - 10} text-anchor="middle"><tspan font-weight="bold">V</tspan><tspan dy="4" font-size="12.5">s</tspan><tspan dy="-4"> = 10∠0°</tspan></text>
		<text x={(O[0] + K[0]) / 2 - 12} y={(O[1] + K[1]) / 2 + 22} text-anchor="end" class="blue"><tspan font-weight="bold">V</tspan><tspan dy="4" font-size="12.5">R</tspan><tspan dy="-4"> = 7.07∠−45°</tspan></text>
		<text x={(K[0] + S[0]) / 2 + 12} y={(K[1] + S[1]) / 2 + 22} class="green"><tspan font-weight="bold">V</tspan><tspan dy="4" font-size="12.5">L</tspan><tspan dy="-4"> = 7.07∠45°</tspan></text>
		<text x={I[0] + 12} y={I[1] - 2} class="red"><tspan font-weight="bold">I</tspan></text>
	</svg>
</Figure>
