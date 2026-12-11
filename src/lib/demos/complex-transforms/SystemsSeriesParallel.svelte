<!--
	@component
	Static block diagrams: two LTI systems in series act like one with impulse response h1 * h2;
	in parallel (outputs added) like one with h1 + h2. Used by the signals-and-systems lesson.
-->
<script>
	import { Figure } from '#components';

	const r1 = 55; // series row
	const r2 = 185; // parallel row (centre)
	const bh = 36; // box height
	const up = r2 - 36;
	const dn = r2 + 36;
</script>

<Figure
	alt="Top row: x goes into a box h1, then a box h2, giving y; this equals x going into a single box h1 convolved with h2. Bottom row: x splits into boxes h1 and h2, whose outputs meet at an adder giving y; this equals x going into a single box h1 plus h2."
	caption="Systems in series convolve their impulse responses; systems in parallel add them."
	width={600}
>
	<svg viewBox="0 10 600 230">
		<defs>
			<marker id="series-parallel-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#2b3445" stroke="none" />
			</marker>
		</defs>

		<!-- series: x → h1 → h2 → y -->
		<text x="14" y={r1 + 6} class="var">x</text>
		<line x1="28" y1={r1} x2="68" y2={r1} class="ink" stroke-width="1.5" marker-end="url(#series-parallel-arrow)" />
		<rect x="70" y={r1 - bh / 2} width="60" height={bh} rx="4" class="fill-blue blue" />
		<text x="100" y={r1 + 6} text-anchor="middle"><tspan class="var">h</tspan>₁</text>
		<line x1="130" y1={r1} x2="168" y2={r1} class="ink" stroke-width="1.5" marker-end="url(#series-parallel-arrow)" />
		<rect x="170" y={r1 - bh / 2} width="60" height={bh} rx="4" class="fill-purple purple" />
		<text x="200" y={r1 + 6} text-anchor="middle"><tspan class="var">h</tspan>₂</text>
		<line x1="230" y1={r1} x2="268" y2={r1} class="ink" stroke-width="1.5" marker-end="url(#series-parallel-arrow)" />
		<text x="274" y={r1 + 6} class="var">y</text>

		<text x="318" y={r1 + 7} text-anchor="middle" font-size="22">=</text>

		<text x="350" y={r1 + 6} class="var">x</text>
		<line x1="364" y1={r1} x2="398" y2={r1} class="ink" stroke-width="1.5" marker-end="url(#series-parallel-arrow)" />
		<rect x="400" y={r1 - bh / 2} width="110" height={bh} rx="4" class="fill-green green" />
		<text x="455" y={r1 + 6} text-anchor="middle"><tspan class="var">h</tspan>₁ ∗ <tspan class="var">h</tspan>₂</text>
		<line x1="510" y1={r1} x2="548" y2={r1} class="ink" stroke-width="1.5" marker-end="url(#series-parallel-arrow)" />
		<text x="554" y={r1 + 6} class="var">y</text>

		<!-- parallel: x splits into h1 and h2, outputs added -->
		<text x="14" y={r2 + 6} class="var">x</text>
		<line x1="28" y1={r2} x2="54" y2={r2} class="ink" stroke-width="1.5" />
		<circle cx="54" cy={r2} r="3.5" class="ink" />
		<polyline points="54,{up} 54,{dn}" fill="none" class="ink" stroke-width="1.5" />
		<line x1="54" y1={up} x2="88" y2={up} class="ink" stroke-width="1.5" marker-end="url(#series-parallel-arrow)" />
		<line x1="54" y1={dn} x2="88" y2={dn} class="ink" stroke-width="1.5" marker-end="url(#series-parallel-arrow)" />
		<rect x="90" y={up - bh / 2} width="60" height={bh} rx="4" class="fill-blue blue" />
		<text x="120" y={up + 6} text-anchor="middle"><tspan class="var">h</tspan>₁</text>
		<rect x="90" y={dn - bh / 2} width="60" height={bh} rx="4" class="fill-purple purple" />
		<text x="120" y={dn + 6} text-anchor="middle"><tspan class="var">h</tspan>₂</text>
		<polyline points="150,{up} 215,{up} 215,{r2 - 16}" fill="none" class="ink" stroke-width="1.5" marker-end="url(#series-parallel-arrow)" />
		<polyline points="150,{dn} 215,{dn} 215,{r2 + 16}" fill="none" class="ink" stroke-width="1.5" marker-end="url(#series-parallel-arrow)" />
		<circle cx="215" cy={r2} r="14" style="fill: var(--surface)" class="ink" stroke-width="1.5" />
		<text x="215" y={r2 + 6} text-anchor="middle" font-size="18">+</text>
		<line x1="229" y1={r2} x2="268" y2={r2} class="ink" stroke-width="1.5" marker-end="url(#series-parallel-arrow)" />
		<text x="274" y={r2 + 6} class="var">y</text>

		<text x="318" y={r2 + 7} text-anchor="middle" font-size="22">=</text>

		<text x="350" y={r2 + 6} class="var">x</text>
		<line x1="364" y1={r2} x2="398" y2={r2} class="ink" stroke-width="1.5" marker-end="url(#series-parallel-arrow)" />
		<rect x="400" y={r2 - bh / 2} width="110" height={bh} rx="4" class="fill-green green" />
		<text x="455" y={r2 + 6} text-anchor="middle"><tspan class="var">h</tspan>₁ + <tspan class="var">h</tspan>₂</text>
		<line x1="510" y1={r2} x2="548" y2={r2} class="ink" stroke-width="1.5" marker-end="url(#series-parallel-arrow)" />
		<text x="554" y={r2 + 6} class="var">y</text>
	</svg>
</Figure>
