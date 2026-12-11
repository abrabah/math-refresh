<!--
	@component
	Static diagram: a matrix factorisation drawn as blocks whose shapes match the matrix sizes,
	e.g. a 1000 × 800 matrix as a thin column block times a thin row block. Used by the rank and
	SVD lessons.

	<MatrixBlockProduct
		terms={[
			{ name: 'A', dims: '1000 × 800', h: 150, w: 120 },
			{ name: 'C', dims: '1000 × 20', h: 150, w: 14, color: 'blue' },
			{ name: 'R', dims: '20 × 800', h: 14, w: 120, color: 'green' }
		]}
		alt="…" caption="…"
	/>

	terms: the first is the left-hand side, the rest are multiplied. Each has
	  name (italic), sup (optional superscript, e.g. 'T'), dims (letters are set in italics),
	  h and w (drawn size in px), color (palette name), diag (draw the diagonal of an m × n Σ: number of entries).
-->
<script>
	import { Figure } from '#components';

	let { terms, alt, caption = undefined, width = 560 } = $props();

	const hex = { ink: '#2b3445', blue: '#3d7dd8', red: '#e05d5d', green: '#2a9d8f', orange: '#f4a261', purple: '#7b61c9', gold: '#d4a017' };
	const gap = 34; // space for "=" or nothing between blocks
	const top = 30;
	const H = $derived(Math.max(...terms.map((/** @type {any} */ t) => t.h)));
	const layout = $derived.by(() => {
		let x = 20;
		return terms.map((/** @type {any} */ t, /** @type {number} */ i) => {
			const lw = Math.max(t.w, 56); // room for the size label under thin blocks
			const cx = x + lw / 2;
			const box = { ...t, x: cx - t.w / 2, y: top + (H - t.h) / 2, cx, i };
			x += lw + (i === 0 ? gap : 14);
			return box;
		});
	});
	const total = $derived(layout[layout.length - 1].cx + Math.max(layout[layout.length - 1].w, 56) / 2 + 20);

	/** Split "m × n" into pieces, marking single letters as variables. @param {string} s */
	const parts = (s) => s.split(/([a-zA-Z])/).filter(Boolean).map((p) => ({ p, v: /^[a-zA-Z]$/.test(p) }));
</script>

<Figure {alt} {caption} {width}>
	<svg viewBox="0 0 {total} {H + top + 40}">
		{#each layout as b}
			<rect x={b.x} y={b.y} width={b.w} height={b.h} class={b.color ? `${b.color} fill-${b.color}` : 'ink'} fill={b.color ? undefined : 'rgba(43, 52, 69, 0.06)'} rx="2" />
			{#if b.diag}
				{@const n = b.diag}
				{#each Array(n) as _, k}
					<circle cx={b.x + (b.w / n) * (k + 0.5)} cy={b.y + (b.w / n) * (k + 0.5)} r="4.5" stroke="none" fill={hex[b.color ?? 'ink']} />
				{/each}
				<line x1={b.x + 6} y1={b.y + 6} x2={b.x + b.w - 6} y2={b.y + b.w - 6} class="{b.color ?? 'ink'} dash" />
				<line x1={b.x} y1={b.y + b.w} x2={b.x + b.w} y2={b.y + b.w} class="muted dash" />
				<text x={b.x + b.w / 2} y={b.y + b.w + (b.h - b.w) / 2 + 5} text-anchor="middle" class="small muted">0</text>
			{/if}
			{#if !b.diag}
				{#if b.w >= 30 && b.h >= 30}
					<text x={b.cx} y={b.y + b.h / 2 + 6} text-anchor="middle" class="var">{b.name}{#if b.sup}<tspan font-style="normal" font-size="12" dy="-8">{b.sup}</tspan>{/if}</text>
				{:else if b.w < 30}
					<text x={b.x - 6} y={b.y + b.h / 2 + 6} text-anchor="end" class="var">{b.name}</text>
				{:else}
					<text x={b.cx} y={b.y - 8} text-anchor="middle" class="var">{b.name}</text>
				{/if}
			{:else}
				<text x={b.x + b.w * 0.72} y={b.y + b.w * 0.36} text-anchor="middle">{b.name}</text>
			{/if}
			<text x={b.cx} y={top + H + 26} text-anchor="middle" class="small muted">
				{#each parts(b.dims) as { p, v }}{#if v}<tspan font-style="italic">{p}</tspan>{:else}{p}{/if}{/each}
			</text>
			{#if b.i === 0}
				<text x={b.cx + Math.max(b.w, 56) / 2 + gap / 2} y={top + H / 2 + 7} text-anchor="middle" font-size="22">=</text>
			{/if}
		{/each}
	</svg>
</Figure>
