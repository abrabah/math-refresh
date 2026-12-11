<!--
	@component
	Static diagram: a mass on a spring and a damper side by side.

	<MassSpringDamper />                       a car body on its suspension, driven by the road (labels m, k, c, y)
	<MassSpringDamper m="1" k="13" c="4" disp="x" force="26" />   fixed ground and a constant force on the mass

	Props: m, k, c (labels; single letters are set as variables), disp (displacement name),
	force (if set: fixed ground and an upward force arrow with this label; otherwise a wheel on a bumpy road),
	caption, alt.
-->
<script>
	import { Figure } from '#components';

	let { m = 'm', k = 'k', c = 'c', disp = 'y', force = undefined, caption = undefined, alt = undefined } = $props();

	const isVar = (/** @type {string} */ s) => /^[a-zA-Z]$/.test(s);

	const mx0 = 90;
	const mx1 = 210;
	const my0 = 60;
	const my1 = 120;
	const base = 200; // bottom of spring and damper
	const sx = 125; // spring
	const dx = 175; // damper

	const zig = (() => {
		const lead = 10;
		const n = 7;
		const h = (base - my1 - 2 * lead) / n;
		let d = `M ${sx} ${my1} L ${sx} ${my1 + lead}`;
		for (let i = 0; i < n; i++) d += ` L ${sx + (i % 2 ? -10 : 10)} ${my1 + lead + (i + 0.5) * h}`;
		d += ` L ${sx} ${base - lead} L ${sx} ${base}`;
		return d;
	})();

	const defAlt = $derived(
		force
			? `A block of mass ${m} sits on a spring of stiffness ${k} and a damper ${c}, side by side, fixed to the ground. An arrow marks its displacement ${disp} upwards, and a constant force ${force} pulls on the block.`
			: `A car body drawn as a block of mass ${m}, resting on a spring ${k} and a damper ${c} side by side. These sit on a wheel rolling along a road with a bump ahead. An arrow beside the block marks its height ${disp}.`
	);
</script>

{#snippet lab(/** @type {string} */ s, /** @type {number} */ x, /** @type {number} */ y, /** @type {string} */ anchor, cls = '')}
	<text {x} {y} text-anchor={anchor} class="{isVar(s) ? 'var' : ''} {cls}">{s}</text>
{/snippet}

<Figure
	alt={alt ?? defAlt}
	caption={caption ?? (force ? undefined : 'The body (mass) rides on a spring and a damper; the road pushes on them from below.')}
	width={320}
>
	<svg viewBox="30 {force ? 5 : 30} 270 {force ? 225 : 225}">
		<defs>
			<marker id="msd-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
		</defs>

		<!-- mass -->
		<rect x={mx0} y={my0} width={mx1 - mx0} height={my1 - my0} rx="4" class="fill-blue blue" />
		{@render lab(m, (mx0 + mx1) / 2, (my0 + my1) / 2 + 6, 'middle')}

		<!-- spring -->
		<path d={zig} fill="none" class="ink" stroke-width="1.8" />
		{@render lab(k, sx - 18, (my1 + base) / 2 + 5, 'end')}

		<!-- damper: rod and piston from the mass, open cylinder from below -->
		<line x1={dx} y1={my1} x2={dx} y2={160} class="ink" stroke-width="1.8" />
		<line x1={dx - 10} y1={160} x2={dx + 10} y2={160} class="ink" stroke-width="2.5" />
		<path d="M {dx - 14} 145 L {dx - 14} 182 L {dx + 14} 182 L {dx + 14} 145" fill="none" class="ink" stroke-width="1.8" />
		<line x1={dx} y1={182} x2={dx} y2={base} class="ink" stroke-width="1.8" />
		{@render lab(c, dx + 24, (my1 + base) / 2 + 5, 'start')}

		<!-- displacement arrow -->
		<line x1={mx1 + 30} y1={my1} x2={mx1 + 30} y2={my0 - 2} class="red" stroke-width="1.8" marker-end="url(#msd-arrow)" />
		<line x1={mx1 + 22} y1={my1} x2={mx1 + 38} y2={my1} class="red" stroke-width="1.5" />
		{@render lab(disp, mx1 + 40, (my0 + my1) / 2 + 5, 'start', 'red')}

		{#if force}
			<!-- fixed ground -->
			<line x1={mx0 - 10} y1={base} x2={mx1 + 10} y2={base} class="ink" stroke-width="2.5" />
			{#each Array.from({ length: 10 }, (_, i) => mx0 - 6 + i * 14) as hx}
				<line x1={hx} y1={base + 2} x2={hx - 9} y2={base + 11} class="muted" stroke-width="1.2" />
			{/each}
			<!-- the force on the mass -->
			<line x1={(mx0 + mx1) / 2} y1={my0} x2={(mx0 + mx1) / 2} y2={my0 - 42} class="ink" stroke-width="2.5" />
			<path d="M {(mx0 + mx1) / 2 - 7} {my0 - 36} L {(mx0 + mx1) / 2} {my0 - 50} L {(mx0 + mx1) / 2 + 7} {my0 - 36} z" fill="#2b3445" stroke="none" />
			<text x={(mx0 + mx1) / 2 + 12} y={my0 - 30}>force {force}</text>
		{:else}
			<!-- wheel on a road with a bump ahead -->
			<line x1={sx - 15} y1={base} x2={dx + 15} y2={base} class="ink" stroke-width="2.5" />
			<circle cx={(sx + dx) / 2} cy={base + 17} r="15" class="ink" fill="#d9dde5" />
			<path d="M 40 {base + 32} L 220 {base + 32} C 235 {base + 32}, 240 {base + 16}, 255 {base + 16} C 270 {base + 16}, 275 {base + 32}, 290 {base + 32}" fill="none" class="muted" stroke-width="2" />
			<text x="45" y={base + 26} class="small muted">road</text>
		{/if}
	</svg>
</Figure>
