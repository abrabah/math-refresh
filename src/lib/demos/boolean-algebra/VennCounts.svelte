<!--
	@component
	A static two- or three-set Venn diagram with something written in each region: a count, or a list
	of elements. Regions are named by membership, in the order of `sets`: '10' is "in the first set
	only", '011' is "in the second and third but not the first", '00' / '000' is outside every circle.

	<VennCounts sets={[{ name: 'A' }, { name: 'E' }]} regions={{ '10': '1, 3, 5', '11': '2, 4', '01': '6, 8, 10', '00': '7, 9' }} alt="…" />
	<VennCounts sets={[{ name: 'F', note: '40' }, …]} regions={…} shade={['100', '010', '001']} />

	Props: sets ({ name, note? }[]), regions, shade (region keys filled gold), universe (label of the
	rectangle, default 'U'), alt, caption, width.
-->
<script>
	import { Figure } from '#components';

	let { sets, regions = {}, shade = [], universe = 'U', alt, caption = undefined, width = undefined } = $props();

	const pid = $props.id();
	const uid = `venn-${pid}`;
	const three = $derived(sets.length === 3);
	const colours = ['blue', 'red', 'green'];

	const W = $derived(three ? 420 : 400);
	const H = $derived(three ? 300 : 240);
	const circles = $derived(
		three
			? [{ cx: 170, cy: 125, r: 82 }, { cx: 250, cy: 125, r: 82 }, { cx: 210, cy: 192, r: 82 }]
			: [{ cx: 155, cy: 128, r: 92 }, { cx: 245, cy: 128, r: 92 }]
	);
	const spots = $derived(
		/** @type {Record<string, number[]>} */ (three
			? { '100': [135, 103], '010': [285, 103], '001': [210, 245], '110': [210, 88], '101': [161, 180], '011': [259, 180], '111': [210, 150], '000': [W - 30, H - 18] }
			: { '10': [107, 133], '11': [200, 133], '01': [293, 133], '00': [W - 34, H - 18] })
	);
	const labelAt = $derived(
		three
			? [[100, 40], [320, 40], [312, 272]]
			: [[70, 32], [330, 32]]
	);
	const keys = $derived(Object.keys(spots));
	const isVar = (/** @type {string} */ s) => /^[A-Za-z]$/.test(s);
</script>

<Figure {alt} {caption} width={width ?? W}>
	<svg viewBox="0 0 {W} {H}">
		<defs>
			{#each circles as c, i}
				<clipPath id="{uid}-in{i}"><circle cx={c.cx} cy={c.cy} r={c.r} /></clipPath>
			{/each}
			{#each shade as key}
				<mask id="{uid}-out-{key}">
					<rect x="0" y="0" width={W} height={H} fill="#fff" />
					{#each circles as c, i}
						{#if key[i] === '0'}<circle cx={c.cx} cy={c.cy} r={c.r} fill="#000" />{/if}
					{/each}
				</mask>
			{/each}
		</defs>

		<rect x="1" y="1" width={W - 2} height={H - 2} rx="6" fill="none" class="muted" stroke-width="1.5" />
		<text x="12" y={H - 12} class="muted" class:var={isVar(universe)}>{universe}</text>

		<!-- shaded regions: the rectangle, clipped to each circle the region is in, masked by the others -->
		{#each shade as key}
			{@const ins = [...key].map((b, i) => (b === '1' ? i : -1)).filter((i) => i >= 0)}
			{#snippet layer(/** @type {number} */ k)}
				{#if k < ins.length}
					<g clip-path="url(#{uid}-in{ins[k]})">{@render layer(k + 1)}</g>
				{:else}
					<rect x="0" y="0" width={W} height={H} class="fill-gold" stroke="none" mask="url(#{uid}-out-{key})" />
				{/if}
			{/snippet}
			{@render layer(0)}
		{/each}

		{#each circles as c, i}
			<circle cx={c.cx} cy={c.cy} r={c.r} fill="none" class={colours[i]} />
		{/each}
		{#each sets as s, i}
			{@const [lx, ly] = labelAt[i]}
			<text x={lx} y={ly} text-anchor={s.note ? 'end' : 'middle'} class="{colours[i]} {isVar(s.name) ? 'var' : ''}">{s.name}</text>
			{#if s.note}<text x={lx + 6} y={ly} class="muted">{s.note}</text>{/if}
		{/each}
		{#each keys as key}
			{#if regions[key] !== undefined}
				<text x={spots[key][0]} y={spots[key][1] + 5} text-anchor="middle">{regions[key]}</text>
			{/if}
		{/each}
	</svg>
</Figure>
