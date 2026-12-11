<!--
	@component
	Static diagram for the cable problem: a power station on one bank of a river 1 km wide, a factory
	on the far bank 4 km downstream, and a cable that crosses underwater to a point x km downstream,
	then runs along the bank. Drawn to scale (1 km = 110 px), with x = 1.3 km.
-->
<script>
	import { Figure } from '#components';

	const k = 110; // px per km
	const S = [50, 180]; // power station, near bank
	const top = S[1] - k; // far bank
	const F = [S[0] + 4 * k, top]; // factory
	const P = [S[0] + 1.3 * k, top]; // where the cable comes ashore
</script>

<Figure
	alt="A river 1 km wide seen from above. The power station is on the near bank. The factory is on the far bank, 4 km downstream. The cable runs in a straight line under the water to a point x km downstream on the far bank, costing 5 thousand euros per km, then along the far bank to the factory, costing 3 thousand euros per km."
	caption="The diagonal under water is expensive, the run along the bank is cheap. Choose x to balance them."
	width={560}
>
	<svg viewBox="0 0 560 240">
		<defs>
			<marker id="river-cable-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<!-- river -->
		<rect x="10" y={top} width="540" height={k} class="fill-blue" stroke="none" />
		<line x1="10" y1={top} x2="550" y2={top} class="blue" stroke-width="1.5" />
		<line x1="10" y1={S[1]} x2="550" y2={S[1]} class="blue" stroke-width="1.5" />
		<text x="440" y={top + k / 2 + 30} text-anchor="middle" class="blue small">river</text>

		<!-- straight across, for measuring x -->
		<line x1={S[0]} y1={S[1]} x2={S[0]} y2={top} class="muted dash" />

		<!-- the cable -->
		<line x1={S[0]} y1={S[1]} x2={P[0]} y2={P[1]} class="red" stroke-width="3" />
		<line x1={P[0]} y1={top - 4} x2={F[0]} y2={top - 4} class="green" stroke-width="3" />
		<text x={(S[0] + P[0]) / 2 + 14} y={(S[1] + top) / 2 + 26} class="small red">5 k€/km</text>
		<text x={(P[0] + F[0]) / 2} y={top - 12} text-anchor="middle" class="small green">3 k€/km</text>

		<!-- ends -->
		<circle cx={S[0]} cy={S[1]} r="5" />
		<text x={S[0]} y={S[1] + 22} text-anchor="middle" class="small">power station</text>
		<circle cx={F[0]} cy={F[1] - 4} r="5" />
		<text x={F[0]} y={top - 14} text-anchor="middle" class="small">factory</text>

		<!-- dimensions -->
		<line x1={S[0] - 22} y1={S[1]} x2={S[0] - 22} y2={top} class="muted" stroke-width="1.2" marker-start="url(#river-cable-arrow)" marker-end="url(#river-cable-arrow)" />
		<text x={S[0] - 28} y={(S[1] + top) / 2} text-anchor="middle" class="muted small" transform="rotate(-90 {S[0] - 28} {(S[1] + top) / 2})">1 km</text>
		<line x1={S[0]} y1={top + 18} x2={P[0]} y2={top + 18} class="muted" stroke-width="1.2" marker-start="url(#river-cable-arrow)" marker-end="url(#river-cable-arrow)" />
		<text x={(S[0] + P[0]) / 2} y={top + 38} text-anchor="middle" class="var red">x</text>
		<line x1={S[0]} y1={top - 42} x2={F[0]} y2={top - 42} class="muted" stroke-width="1.2" marker-start="url(#river-cable-arrow)" marker-end="url(#river-cable-arrow)" />
		<text x={(S[0] + F[0]) / 2} y={top - 50} text-anchor="middle" class="muted small">4 km</text>
	</svg>
</Figure>
