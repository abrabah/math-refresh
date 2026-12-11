<!--
	@component
	Static block diagram of a negative-feedback loop: r → (+/−) → e → controller → u → plant → y,
	with y fed back to the minus input. Used by the transfer functions lesson.

	<FeedbackLoop />                                    r, e, K, u, G(s), y
	<FeedbackLoop controller={null} plant="K/(s(s+4))" />   unity feedback round a single block

	Props (all strings): r, e, u, y (signal names), controller (block label, or null for none),
	plant (block label), caption, alt (optional overrides).
-->
<script>
	import { Figure } from '#components';

	let {
		r = 'r',
		e = 'e',
		u = 'u',
		y = 'y',
		controller = 'K',
		plant = 'G(s)',
		caption = 'The controller only sees the error e = r − y; the loop keeps pushing the output towards the set point.',
		alt = undefined
	} = $props();

	const my = 70; // main signal line
	const fy = 160; // feedback line
	const sx = 100; // summing junction centre
	const sr = 15;
	const bh = 50; // block height
	const blockW = (/** @type {string} */ label) => Math.max(70, label.length * 10 + 30);

	const c0 = sx + sr + 60; // controller left edge
	const cw = $derived(controller ? blockW(controller) : 0);
	const p0 = $derived(controller ? c0 + cw + 70 : c0);
	const pw = $derived(blockW(plant));
	const tap = $derived(p0 + pw + 50); // take-off point
	const end = $derived(tap + 60);

	const description = $derived(
		alt ??
			`Block diagram. The input ${r} enters a summing junction with a plus sign; the output ${y} is fed back to its minus sign. The difference ${e} = ${r} − ${y} ` +
				(controller ? `goes through the block ${controller}, giving ${u}, which drives the block ${plant}` : `drives the block ${plant}`) +
				`, whose output is ${y}.`
	);
</script>

<Figure alt={description} {caption} width={Math.min(620, end + 20)}>
	<svg viewBox="0 20 {end + 20} 170">
		<defs>
			<marker id="feedback-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#2b3445" stroke="none" />
			</marker>
		</defs>

		<!-- input -->
		<line x1="20" y1={my} x2={sx - sr} y2={my} class="ink" marker-end="url(#feedback-arrow)" />
		<text x="30" y={my - 12} class="var">{r}</text>

		<!-- summing junction -->
		<circle cx={sx} cy={my} r={sr} fill="white" class="ink" />
		<line x1={sx - 7} y1={my} x2={sx + 7} y2={my} class="ink" stroke-width="1.5" />
		<line x1={sx} y1={my - 7} x2={sx} y2={my + 7} class="ink" stroke-width="1.5" />
		<text x={sx - sr - 4} y={my - 18} text-anchor="middle">+</text>
		<text x={sx - 16} y={my + sr + 20} text-anchor="middle">−</text>

		<!-- error -->
		<line x1={sx + sr} y1={my} x2={c0} y2={my} class="ink" marker-end="url(#feedback-arrow)" />
		<text x={(sx + sr + c0) / 2} y={my - 12} text-anchor="middle" class="var red">{e}</text>

		{#if controller}
			<rect x={c0} y={my - bh / 2} width={cw} height={bh} rx="4" class="fill-blue blue" />
			<text x={c0 + cw / 2} y={my + 6} text-anchor="middle" class="var">{controller}</text>
			<line x1={c0 + cw} y1={my} x2={p0} y2={my} class="ink" marker-end="url(#feedback-arrow)" />
			<text x={(c0 + cw + p0) / 2} y={my - 12} text-anchor="middle" class="var">{u}</text>
		{/if}

		<!-- plant -->
		<rect x={p0} y={my - bh / 2} width={pw} height={bh} rx="4" class="fill-green green" />
		<text x={p0 + pw / 2} y={my + 6} text-anchor="middle" class="var">{plant}</text>

		<!-- output and feedback path -->
		<line x1={p0 + pw} y1={my} x2={end} y2={my} class="ink" marker-end="url(#feedback-arrow)" />
		<text x={end - 10} y={my - 12} text-anchor="middle" class="var">{y}</text>
		<circle cx={tap} cy={my} r="4" class="ink" />
		<polyline points="{tap},{my} {tap},{fy} {sx},{fy} {sx},{my + sr}" fill="none" class="ink" marker-end="url(#feedback-arrow)" />
	</svg>
</Figure>
