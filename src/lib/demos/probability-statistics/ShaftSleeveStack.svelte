<!--
	@component
	Static diagram: a 50 mm shaft joined end to end with a 30 mm sleeve, total length T,
	and the 81 mm limit. Drawn to scale (5 px per mm). Used by the normal-distribution lesson.
-->
<script>
	import { Figure } from '#components';

	const k = 5; // px per mm
	const x0 = 50;
	const xs = x0 + 50 * k; // joint
	const xe = xs + 30 * k; // end of the sleeve (80 mm)
	const xl = x0 + 81 * k; // the limit
</script>

<Figure
	alt="A shaft 50 mm long joined end to end with a sleeve 30 mm long, drawn to scale. Dimension lines give the shaft 50 mm with SD 0.3 mm and the sleeve 30 mm with SD 0.4 mm, and the total length T about 80 mm. A red dashed line 1 mm past the end marks the 81 mm limit."
	caption="The total length T has about 1 mm of room before the 81 mm limit."
	width={540}
>
	<svg viewBox="20 10 500 170">
		<defs>
			<marker id="shaft-sleeve-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<!-- the parts -->
		<rect x={x0} y="52" width={xs - x0} height="26" class="fill-blue blue" />
		<rect x={xs} y="44" width={xe - xs} height="42" class="fill-green green" />
		<line x1={xs} y1="52" x2={xe} y2="52" class="green dash" />
		<line x1={xs} y1="78" x2={xe} y2="78" class="green dash" />
		<text x={(x0 + xs) / 2} y="70" text-anchor="middle" class="blue">shaft</text>
		<text x={(xs + xe) / 2} y="70" text-anchor="middle" class="green">sleeve</text>

		<!-- the limit -->
		<line x1={xl} y1="26" x2={xl} y2="162" class="red dash" />
		<text x={xl + 6} y="32" class="red">81 mm limit</text>

		<!-- dimensions -->
		{#each [[x0, xs, '50 mm, SD 0.3'], [xs, xe, '30 mm, SD 0.4']] as [a, b, t]}
			<line x1={a} y1="112" x2={b} y2="112" class="muted" stroke-width="1.2" marker-start="url(#shaft-sleeve-arrow)" marker-end="url(#shaft-sleeve-arrow)" />
			<text x={(Number(a) + Number(b)) / 2} y="106" text-anchor="middle" class="small">{t}</text>
		{/each}
		<line x1={x0} y1="150" x2={xe} y2="150" class="muted" stroke-width="1.2" marker-start="url(#shaft-sleeve-arrow)" marker-end="url(#shaft-sleeve-arrow)" />
		<text x={(x0 + xe) / 2} y="144" text-anchor="middle"><tspan class="var">T</tspan> ≈ 80 mm</text>
		{#each [x0, xe] as x}
			<line x1={x} y1="90" x2={x} y2="156" class="muted" stroke-width="0.8" />
		{/each}
		<line x1={xs} y1="90" x2={xs} y2="118" class="muted" stroke-width="0.8" />
	</svg>
</Figure>
