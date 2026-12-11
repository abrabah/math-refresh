<!--
	@component
	Static diagram of aliasing on the frequency axis: a tone at f above the Nyquist frequency fs/2
	shows up at fs − f, its mirror image in fs/2. Used by the DFT and FFT lesson.
-->
<script>
	import { Figure } from '#components';

	const oy = 150; // frequency axis
	const x0 = 60; // f = 0
	const xs = 460; // f = fs
	const xn = (x0 + xs) / 2; // fs/2
	const xf = 375; // the tone f
	const xa = x0 + (xs - xf); // its alias fs − f
	const hgt = 80;
	const by = oy + 42; // bracket height
</script>

<Figure
	alt="A frequency axis from 0 to fs, with the Nyquist frequency fs/2 marked by a dashed line in the middle. A red spike at a tone f above fs/2, and a blue spike at fs minus f below fs/2, the mirror image of f in the dashed line. A curved arrow folds f onto fs minus f. Brackets show that the gap from 0 to the alias equals the gap from f up to fs."
	caption="A tone above fs/2 folds back to its mirror image: it appears at fs − f."
	width={540}
>
	<svg viewBox="30 28 480 202">
		{#snippet fs(rest = '')}<tspan class="var">f</tspan><tspan font-size="11" dy="4">s</tspan><tspan dy="-4">{rest}</tspan>{/snippet}
		<defs>
			<marker id="alias-folding-axis" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
			<marker id="alias-folding-fold" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#7b61c9" stroke="none" />
			</marker>
			<marker id="alias-folding-bracket" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<line x1={x0 - 10} y1={oy} x2={xs + 35} y2={oy} class="muted" stroke-width="1.3" marker-end="url(#alias-folding-axis)" />
		<text x={xs + 40} y={oy + 5} class="var">f</text>
		{#each [x0, xs] as x}
			<line x1={x} y1={oy - 4} x2={x} y2={oy + 4} class="muted" stroke-width="1.3" />
		{/each}
		<text x={x0} y={oy + 20} text-anchor="middle" class="small muted">0</text>
		<text x={xs} y={oy + 20} text-anchor="middle">{@render fs()}</text>

		<!-- Nyquist frequency: the fold line -->
		<line x1={xn} y1={oy + 6} x2={xn} y2={oy - hgt - 22} class="purple dash" />
		<text x={xn} y={oy + 20} text-anchor="middle">{@render fs('/2')}</text>

		<!-- the tone and its alias -->
		<line x1={xf} y1={oy} x2={xf} y2={oy - hgt} class="red" stroke-width="3" />
		<circle cx={xf} cy={oy - hgt} r="4" class="red" fill="#e05d5d" />
		<text x={xf} y={oy + 20} text-anchor="middle" class="var red">f</text>
		<line x1={xa} y1={oy} x2={xa} y2={oy - hgt} class="blue" stroke-width="3" />
		<circle cx={xa} cy={oy - hgt} r="4" class="blue" fill="#3d7dd8" />
		<text x={xa} y={oy + 20} text-anchor="middle" class="blue">{@render fs(' − ')}<tspan class="var">f</tspan></text>
		<path d="M{xf - 6},{oy - hgt - 10} Q{xn},{oy - hgt - 50} {xa + 8},{oy - hgt - 10}" fill="none" class="purple" stroke-width="1.5" marker-end="url(#alias-folding-fold)" />
		<text x={xn + 8} y={oy - hgt + 4} class="small purple">fold</text>

		<!-- equal gaps -->
		<line x1={x0} y1={by} x2={xa} y2={by} class="muted" stroke-width="1.2" marker-start="url(#alias-folding-bracket)" marker-end="url(#alias-folding-bracket)" />
		<line x1={xf} y1={by} x2={xs} y2={by} class="muted" stroke-width="1.2" marker-start="url(#alias-folding-bracket)" marker-end="url(#alias-folding-bracket)" />
		<text x={(x0 + xa) / 2} y={by + 18} text-anchor="middle" class="small muted">same gap</text>
		<text x={(xf + xs) / 2} y={by + 18} text-anchor="middle" class="small muted">same gap</text>
	</svg>
</Figure>
