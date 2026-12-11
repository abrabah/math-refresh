<!--
	@component
	Static picture of bit patterns: one or more rows of bit boxes, optional place values above,
	highlighted columns, and brackets that group bits (into hex or octal digits) above the first
	row and below the last.

	<BitLayout rows={[{ bits: '10011101' }]} pad={1}
		above={{ size: 4, labels: ['9', 'D'], name: 'hex' }}
		below={{ size: 3, labels: ['2', '3', '5'], name: 'octal' }} alt="…" />
	<BitLayout places rows={[{ label: 'A = 65', bits: '01000001' }, { label: 'a = 97', bits: '01100001' }]} highlight={[2]} alt="…" />

	- rows       [{ bits, label? }]; all rows have the same length
	- pad        number of ghost 0s drawn (dashed) on the left, so the groups below come out even
	- places     true to show place values (powers of two) above the boxes
	- highlight  column indices (0 = leftmost real bit) to colour red
	- above, below   { size, labels, name }: groups of `size` bits counted from the right
-->
<script>
	import { Figure } from '#components';

	let { rows, pad = 0, places = false, highlight = [], above = undefined, below = undefined, alt, caption = undefined, width = undefined } = $props();

	const S = 34; // box size
	const n = $derived(rows[0].bits.length);
	const total = $derived(n + pad);
	const hasLabels = $derived(rows.some((/** @type {any} */ r) => r.label));
	const x0 = $derived(hasLabels ? 100 : above?.name || below?.name ? 70 : 20);
	const top = $derived(10 + (places ? 26 : 0) + (above ? 46 : 0));
	const rowGap = 12;
	const gridBottom = $derived(top + rows.length * S + (rows.length - 1) * rowGap);
	const H = $derived(gridBottom + (below ? 52 : 12));
	const W = $derived(x0 + total * S + 20);

	/** x of the left edge of column c, counting ghost columns first. */
	const colX = (/** @type {number} */ c) => x0 + c * S;

	/** Groups of `size` bits counted from the right, [first column, last column]; the leftmost group may run into the ghost 0s. */
	function groups(/** @type {number} */ size) {
		/** @type {number[][]} */
		const out = [];
		for (let end = total - 1; end >= pad; end -= size) out.unshift([Math.max(0, end - size + 1), end]);
		return out;
	}
</script>

<Figure {alt} {caption} width={width ?? W}>
	<svg viewBox="0 0 {W} {H}">
		{#if places}
			{#each { length: n } as _, i}
				<text x={colX(pad + i) + S / 2} y={top - (above ? 52 : 8)} text-anchor="middle" class="small muted"
					>{2 ** (n - 1 - i)}</text
				>
			{/each}
		{/if}

		{#each rows as row, r}
			{@const y = top + r * (S + rowGap)}
			{#if row.label}<text x={x0 - 12} y={y + S / 2 + 5} text-anchor="end">{row.label}</text>{/if}
			{#each { length: pad } as _, c}
				<rect x={colX(c) + 1} y={y + 1} width={S - 2} height={S - 2} rx="3" fill="none" class="muted dash" />
				<text x={colX(c) + S / 2} y={y + S / 2 + 6} text-anchor="middle" class="muted" font-family="var(--font-mono)">0</text>
			{/each}
			{#each [...row.bits] as bit, i}
				{@const hot = highlight.includes(i)}
				<rect x={colX(pad + i) + 1} y={y + 1} width={S - 2} height={S - 2} rx="3"
					class={hot ? 'fill-red red' : bit === '1' ? 'fill-blue ink' : 'ink'} fill={hot || bit === '1' ? undefined : '#fff'} stroke-width="1.5" />
				<text x={colX(pad + i) + S / 2} y={y + S / 2 + 6} text-anchor="middle" font-size="17" font-weight="600" font-family="var(--font-mono)" class={hot ? 'red' : ''}>{bit}</text>
			{/each}
		{/each}

		{#if above}
			{#each groups(above.size) as [c1, c2], k}
				{@const y = top - 10}
				<path d="M {colX(c1) + 4} {y} v -7 H {colX(c2 + 1) - 4} v 7" fill="none" class="blue" stroke-width="1.6" />
				<text x={(colX(c1) + colX(c2 + 1)) / 2} y={y - 15} text-anchor="middle" font-size="19" font-weight="700" class="blue">{above.labels[k]}</text>
			{/each}
			{#if above.name}<text x={x0 - 12} y={top - 24} text-anchor="end" class="small muted">{above.name}</text>{/if}
		{/if}
		{#if below}
			{#each groups(below.size) as [c1, c2], k}
				{@const y = gridBottom + 10}
				<path d="M {colX(c1) + 4} {y} v 7 H {colX(c2 + 1) - 4} v -7" fill="none" class="green" stroke-width="1.6" />
				<text x={(colX(c1) + colX(c2 + 1)) / 2} y={y + 33} text-anchor="middle" font-size="19" font-weight="700" class="green">{below.labels[k]}</text>
			{/each}
			{#if below.name}<text x={x0 - 12} y={gridBottom + 40} text-anchor="end" class="small muted">{below.name}</text>{/if}
		{/if}
	</svg>
</Figure>
