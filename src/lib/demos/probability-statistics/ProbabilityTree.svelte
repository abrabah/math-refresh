<!--
	@component
	Static diagram: a two-stage probability tree with the probability on every branch.
	Used by the conditional-probability lesson.

	<ProbabilityTree
		first={[{ label: 'A₁', p: '4/52' }, { label: 'A₁ᶜ', p: '48/52' }]}
		second={[[{ label: 'A₂', p: '3/51' }, { label: 'A₂ᶜ', p: '48/51' }], [{ label: 'A₂', p: '4/51' }, { label: 'A₂ᶜ', p: '47/51' }]]}
		highlight={[0]} products={['4/52 × 3/51 = 1/221']} alt="…" caption="…" />

	- highlight  leaf indices (0–3, top to bottom) whose paths are drawn in red
	- products   optional text at the end of each leaf (null to skip one)
	- headers    optional column titles, e.g. ['1st card', '2nd card']
-->
<script>
	import { Figure } from '#components';

	let { first, second, highlight = [], products = [], headers = [], alt, caption = undefined } = $props();

	const xr = 30;
	const x1 = 180;
	const x2 = 340;
	const leafY = [40, 110, 190, 260];
	const midY = [(leafY[0] + leafY[1]) / 2, (leafY[2] + leafY[3]) / 2];
	const rootY = (midY[0] + midY[1]) / 2;
	const hot = $derived((/** @type {number} */ leaf) => highlight.includes(leaf));
	const hotBranch = $derived((/** @type {number} */ i) => highlight.includes(2 * i) || highlight.includes(2 * i + 1));
	const width = $derived(products.some((p) => p) ? 560 : 440);
	/** label position beside a branch: offset along its normal, above (up) or below it */
	const at = (/** @type {number} */ ax, /** @type {number} */ ay, /** @type {number} */ bx, /** @type {number} */ by, /** @type {boolean} */ up) => {
		const L = Math.hypot(bx - ax, by - ay);
		let [nx, ny] = [(by - ay) / L, -(bx - ax) / L]; // a unit normal
		if ((ny < 0) !== up) [nx, ny] = [-nx, -ny];
		return { x: (ax + bx) / 2 + nx * 20, y: (ay + by) / 2 + ny * 20 + 5 };
	};
</script>

<Figure {alt} {caption} {width}>
	<svg viewBox="10 {headers.length ? -10 : 12} {width - 20} {headers.length ? 300 : 278}">
		{#each headers as h, i}
			<text x={[x1, x2][i]} y="6" text-anchor="middle" class="small muted">{h}</text>
		{/each}
		<circle cx={xr} cy={rootY} r="4" class="ink" />
		{#each first as f, i}
			{@const p = at(xr, rootY, x1, midY[i], i === 0)}
			<line x1={xr + 3} y1={rootY} x2={x1 - 16} y2={midY[i]} class={hotBranch(i) ? 'red' : 'muted'} stroke-width={hotBranch(i) ? 2.5 : 1.5} />
			<text x={p.x} y={p.y} text-anchor="middle" class={hotBranch(i) ? 'red' : ''}>{f.p}</text>
			<text x={x1} y={midY[i] + 5} text-anchor="middle">{f.label}</text>
			{#each second[i] as s, j}
				{@const leaf = 2 * i + j}
				{@const q = at(x1, midY[i], x2, leafY[leaf], j === 0)}
				<line x1={x1 + 18} y1={midY[i]} x2={x2 - 18} y2={leafY[leaf]} class={hot(leaf) ? 'red' : 'muted'} stroke-width={hot(leaf) ? 2.5 : 1.5} />
				<text x={q.x} y={q.y} text-anchor="middle" class={hot(leaf) ? 'red' : ''}>{s.p}</text>
				<text x={x2} y={leafY[leaf] + 5} text-anchor="middle" class={hot(leaf) ? 'red' : ''}>{s.label}</text>
				{#if products[leaf]}
					<text x={x2 + 30} y={leafY[leaf] + 5} class={hot(leaf) ? 'red' : 'muted'}>{products[leaf]}</text>
				{/if}
			{/each}
		{/each}
	</svg>
</Figure>
