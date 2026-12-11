<!--
	@component
	A static Karnaugh map with its loops drawn, for worked examples and solutions.
	Rows and columns are in Gray-code order (00, 01, 11, 10); cell m holds minterm m.
	Loops that wrap round an edge are drawn as open-ended pieces at both edges.

	<KMapLoops vars={4} ones={[0, 1, 2]} dc={[10, 11]}
		loops={[{ cells: [0, 1, 8, 9], term: '~B~C' }, { cells: [0, 2, 8, 10], term: '~B~D', dashed: true }]} alt="…" />

	Props:
	- vars        3 (rows A, columns BC) or 4 (rows AB, columns CD)
	- rowVars, colVars   axis names, default 'A' / 'BC' or 'AB' / 'CD'
	- ones, dc    minterms holding 1 and X; every other cell holds 0
	- loops       [{ cells, term?, dashed? }]: term is shown in the legend ("~B" is B with a bar)
	- zeros       true to loop 0s: the legend then reads "sum terms"
	- alt, caption, width
-->
<script>
	import { Figure } from '#components';
	import Rich from './Rich.svelte';

	let {
		vars = 4,
		rowVars = undefined,
		colVars = undefined,
		ones = [],
		dc = [],
		loops = [],
		showIndex = false,
		alt,
		caption = undefined,
		width = undefined
	} = $props();

	const pid = $props.id();
	const gray = [0, 1, 3, 2];
	const S = 46; // cell size
	const x0 = 74;
	const y0 = 58;
	const nRows = $derived(vars === 3 ? 2 : 4);
	const rowCodes = $derived(vars === 3 ? ['0', '1'] : ['00', '01', '11', '10']);
	const colCodes = ['00', '01', '11', '10'];
	const rowName = $derived(rowVars ?? (vars === 3 ? 'A' : 'AB'));
	const colName = $derived(colVars ?? (vars === 3 ? 'BC' : 'CD'));
	const gw = 4 * S;
	const gh = $derived(nRows * S);
	const legendX = x0 + 4 * S + 30;
	const W = $derived(loops.some((/** @type {any} */ l) => l.term) ? legendX + 120 : x0 + gw + 20);
	const H = $derived(Math.max(y0 + gh + 18, 30 + 28 * loops.length + 40));

	const colours = ['blue', 'red', 'green', 'purple', 'orange', 'gold'];

	/** @param {number} r @param {number} c */
	const minterm = (r, c) => (vars === 3 ? r : gray[r]) * 4 + gray[c];
	const value = (/** @type {number} */ m) => (ones.includes(m) ? '1' : dc.includes(m) ? 'X' : '0');

	/** Splits sorted indices into runs of consecutive numbers. @param {number[]} idx */
	function runs(idx) {
		/** @type {number[][]} */
		const out = [];
		for (const i of [...idx].sort((a, b) => a - b)) {
			const last = out.at(-1);
			if (last && i === last[1] + 1) last[1] = i;
			else out.push([i, i]);
		}
		return out;
	}

	const pieces = $derived(
		loops.map((/** @type {any} */ loop, /** @type {number} */ k) => {
			/** @type {Set<number>} */ const rs = new Set();
			/** @type {Set<number>} */ const cs = new Set();
			for (let r = 0; r < nRows; r++)
				for (let c = 0; c < 4; c++) if (loop.cells.includes(minterm(r, c))) (rs.add(r), cs.add(c));
			const rr = runs([...rs]);
			const cr = runs([...cs]);
			const pad = 5 + 4 * (k % 3);
			const ext = 16; // how far a wrapping piece runs past the edge
			/** @type {{ x: number, y: number, w: number, h: number }[]} */
			const rects = [];
			for (const [r1, r2] of rr)
				for (const [c1, c2] of cr) {
					let x = x0 + c1 * S + pad;
					let x2 = x0 + (c2 + 1) * S - pad;
					let y = y0 + r1 * S + pad;
					let y2 = y0 + (r2 + 1) * S - pad;
					if (cr.length > 1 && c1 === 0) x = x0 - ext;
					if (cr.length > 1 && c2 === 3) x2 = x0 + gw + ext;
					if (rr.length > 1 && r1 === 0) y = y0 - ext;
					if (rr.length > 1 && r2 === nRows - 1) y2 = y0 + gh + ext;
					rects.push({ x, y, w: x2 - x, h: y2 - y });
				}
			return { rects, colour: colours[k % colours.length], dashed: loop.dashed, term: loop.term };
		})
	);
</script>

<Figure {alt} {caption} width={width ?? W}>
	<svg viewBox="0 0 {W} {H}">
		<defs>
			<clipPath id="kmap-clip-{pid}">
				<rect x={x0 - 5} y={y0 - 5} width={gw + 10} height={gh + 10} />
			</clipPath>
		</defs>

		<!-- axis names: the columns' above their codes, the rows' at the head of the row codes -->
		<text x={x0 + gw / 2} y={y0 - 36} text-anchor="middle" class="var"><Rich text={colName} /></text>
		<text x={x0 - 8} y={y0 - 14} text-anchor="end" class="var"><Rich text={rowName} /></text>
		{#each colCodes as code, c}
			<text x={x0 + c * S + S / 2} y={y0 - 14} text-anchor="middle" class="small muted">{code}</text>
		{/each}
		{#each rowCodes as code, r}
			<text x={x0 - 8} y={y0 + r * S + S / 2 + 5} text-anchor="end" class="small muted">{code}</text>
		{/each}

		<!-- the grid -->
		{#each { length: nRows } as _, r}
			{#each { length: 4 } as _, c}
				{@const m = minterm(r, c)}
				{@const v = value(m)}
				<rect x={x0 + c * S} y={y0 + r * S} width={S} height={S} fill="#fff" class="muted" stroke-width="1" />
				{#if showIndex}<text x={x0 + c * S + 4} y={y0 + r * S + 12} font-size="9.5" class="muted">{m}</text>{/if}
				<text x={x0 + c * S + S / 2} y={y0 + r * S + S / 2 + 6} text-anchor="middle" font-size="17"
					font-weight={v === '1' ? 700 : 400} class={v === '0' ? 'muted' : v === 'X' ? 'orange' : ''}>{v}</text>
			{/each}
		{/each}

		<!-- the loops -->
		<g clip-path="url(#kmap-clip-{pid})">
			{#each pieces as p}
				{#each p.rects as r}
					<rect x={r.x} y={r.y} width={r.w} height={r.h} rx="13" fill="none" class="{p.colour} {p.dashed ? 'dash' : ''}" stroke-width={p.dashed ? 2 : 2.5} />
				{/each}
			{/each}
		</g>

		<!-- legend -->
		{#each pieces as p, k}
			{#if p.term}
				{@const y = 34 + 28 * k}
				<line x1={legendX} y1={y} x2={legendX + 22} y2={y} class="{p.colour} {p.dashed ? 'dash' : ''}" stroke-width="2.5" />
				<text x={legendX + 30} y={y + 6} class="var {p.colour}"
					><Rich text={p.term} /></text>
			{/if}
		{/each}
	</svg>
</Figure>
