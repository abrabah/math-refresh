<!--
	@component
	Static diagram: a ball dropped from a height, rising to a fixed fraction of its previous
	height after each bounce. The path is drawn spread out sideways so the bounces can be seen.

	<BouncingBallHeights h0={10} r={0.6} />
-->
<script>
	import { Figure } from '#components';

	let { h0 = 10, r = 0.6, unit = 'm' } = $props();

	const g = 236; // ground line
	const S = $derived(200 / h0); // px per unit of height
	const k = 22; // an arc of drawn height 20 px is 2k wide; width grows with √height, as for a real ball
	const x0 = 96;
	const fmt = (/** @type {number} */ v) => (Math.round(v * 100) / 100).toString();

	const geo = $derived.by(() => {
		const H0 = h0 * S;
		const w0 = (k * Math.sqrt(H0)) / Math.sqrt(20);
		let d = `M${x0},${g - H0} Q${x0 + w0 / 2},${g - H0} ${x0 + w0},${g}`;
		let x = x0 + w0;
		const peaks = [];
		let h = h0 * r;
		for (let i = 0; i < 8; i++) {
			const H = h * S;
			const w = (k * Math.sqrt(H)) / Math.sqrt(20);
			d += ` Q${x + w},${g - 2 * H} ${x + 2 * w},${g}`;
			peaks.push({ x: x + w, H, h });
			x += 2 * w;
			h *= r;
		}
		return { d, peaks, H0, end: x };
	});
</script>

<Figure
	alt="A ball is dropped from {h0} {unit} onto the ground. It bounces up to {fmt(h0 * r)} {unit} and falls again, then to {fmt(h0 * r * r)} {unit}, each bounce {Math.round(r * 100)} % as high as the one before, and so on for ever. Each bounce is an up and a down."
	caption="It falls {h0} {unit} once, then every bounce goes up and down the same height."
	width={540}
>
	<svg viewBox="0 0 {Math.max(540, geo.end + 30)} {g + 20}">
		<defs>
			<marker id="bounce-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>
		<!-- ground -->
		<line x1="20" y1={g} x2={geo.end + 20} y2={g} class="ink" />
		{#each Array.from({ length: Math.floor((geo.end - 10) / 16) }, (_, i) => i) as i}
			<line x1={30 + i * 16} y1={g} x2={22 + i * 16} y2={g + 10} class="muted" stroke-width="1.2" />
		{/each}

		<!-- the ball's path -->
		<path d={geo.d} fill="none" class="blue" />
		<circle cx={x0} cy={g - geo.H0 - 9} r="9" class="fill-blue blue" />

		<!-- the drop -->
		<line x1="46" y1={g - 2} x2="46" y2={g - geo.H0 + 2} class="muted" stroke-width="1.3" marker-start="url(#bounce-arrow)" marker-end="url(#bounce-arrow)" />
		<text x="38" y={g - geo.H0 / 2 + 5} text-anchor="end">{h0} {unit}</text>

		<!-- the first two bounces -->
		{#each geo.peaks.slice(0, 2) as p}
			<line x1={p.x} y1={g - 2} x2={p.x} y2={g - p.H + 4} class="muted dash" />
			<text x={p.x} y={g - p.H - 10} text-anchor="middle">{fmt(p.h)} {unit}</text>
		{/each}
	</svg>
</Figure>
