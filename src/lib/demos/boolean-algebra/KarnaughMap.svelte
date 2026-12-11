<!--
	@component
	A Karnaugh-map editor for 2, 3 or 4 variables. Click a cell to cycle 0 → 1 → X (don't care).
	The map draws a minimal set of groups and the resulting minimal SOP (or POS).
-->
<script>
	import { Tex, series } from '#components';
	import DemoFrame from './DemoFrame.svelte';
	import { minimize, termCells, termTex, sumTermTex, sopTex, posTex } from './minimize.js';

	let { vars = 4, ones = [0, 2, 5, 7, 8, 10, 13, 15], dc = [], pos = false, caption = '' } = $props();

	let n = $state(vars);
	/** @type {(0 | 1 | 'X')[]} */
	let cells = $state(Array.from({ length: 16 }, (_, m) => (ones.includes(m) ? 1 : dc.includes(m) ? 'X' : 0)));
	let posMode = $state(pos);
	let showGroups = $state(true);

	const names = $derived(['A', 'B', 'C', 'D'].slice(0, n));
	const r = $derived(n === 4 ? 2 : 1);
	const c = $derived(n - r);
	const gray = (/** @type {number} */ bits) => (bits === 2 ? [0, 1, 3, 2] : [0, 1]);
	const rowGray = $derived(gray(r));
	const colGray = $derived(gray(c));
	const fmt = (/** @type {number} */ v, /** @type {number} */ bits) => v.toString(2).padStart(bits, '0');
	const cellIndex = (/** @type {number} */ ri, /** @type {number} */ ci) => (rowGray[ri] << c) | colGray[ci];

	const S = 56;
	const X0 = 74;
	const Y0 = 58;
	const width = $derived(X0 + S * colGray.length + 14);
	const height = $derived(Y0 + S * rowGray.length + 14);

	const count = $derived(2 ** n);
	const onesList = $derived([...Array(count).keys()].filter((m) => cells[m] === 1));
	const zerosList = $derived([...Array(count).keys()].filter((m) => cells[m] === 0));
	const dcList = $derived([...Array(count).keys()].filter((m) => cells[m] === 'X'));
	const groups = $derived(posMode ? minimize(n, zerosList, dcList) : minimize(n, onesList, dcList));
	const formula = $derived(posMode ? posTex(groups, names) : sopTex(groups, names));

	/** split sorted indices into runs of consecutive integers */
	function runs(/** @type {number[]} */ idx) {
		/** @type {number[][]} */
		const out = [];
		for (const i of idx) {
			const last = out[out.length - 1];
			if (last && last[last.length - 1] === i - 1) last.push(i);
			else out.push([i]);
		}
		return out;
	}

	const rects = $derived.by(() => {
		const list = [];
		groups.forEach((t, gi) => {
			if (t.mask === 0) {
				list.push({ gi, x: X0, y: Y0, w: S * colGray.length, h: S * rowGray.length });
				return;
			}
			const rMask = t.mask >> c;
			const rVal = t.value >> c;
			const cMask = t.mask & ((1 << c) - 1);
			const cVal = t.value & ((1 << c) - 1);
			const rows = rowGray.map((g, i) => ((g & rMask) === rVal ? i : -1)).filter((i) => i >= 0);
			const cols = colGray.map((g, i) => ((g & cMask) === cVal ? i : -1)).filter((i) => i >= 0);
			for (const rr of runs(rows)) for (const cc of runs(cols)) list.push({ gi, x: X0 + cc[0] * S, y: Y0 + rr[0] * S, w: cc.length * S, h: rr.length * S });
		});
		return list;
	});

	/** @param {number} m */
	function cycle(m) {
		cells[m] = cells[m] === 0 ? 1 : cells[m] === 1 ? 'X' : 0;
	}
	/** @param {number} k */
	function setN(k) {
		n = k;
		cells = Array(16).fill(0);
	}
	const color = (/** @type {number} */ gi) => series[gi % series.length];
	const inset = (/** @type {number} */ gi) => 5 + 4 * (gi % 4);
</script>

<DemoFrame caption={caption || 'Click a cell to cycle 0 → 1 → X. Each coloured loop is one term of the minimal expression; loops may wrap around the edges.'}>
	<div class="row">
		{#each [2, 3, 4] as k}<button class="chip" class:on={n === k} onclick={() => setN(k)}>{k} variables</button>{/each}
		<button class="chip" class:on={!posMode} onclick={() => (posMode = false)}>group 1s (SOP)</button>
		<button class="chip" class:on={posMode} onclick={() => (posMode = true)}>group 0s (POS)</button>
		<button class="chip" class:on={showGroups} onclick={() => (showGroups = !showGroups)}>show loops</button>
		<button class="chip" onclick={() => (cells = Array(16).fill(0))}>clear</button>
	</div>
	<svg viewBox="0 0 {width} {height}" width={width * 1.15} role="img" aria-label="Karnaugh map">
		<line x1={X0 - 44} y1={Y0 - 40} x2={X0} y2={Y0} stroke="#2b3445" stroke-width="1" />
		<text x={X0 - 30} y={Y0 - 6} class="axis" text-anchor="middle">{names.slice(0, r).join('')}</text>
		<text x={X0 - 8} y={Y0 - 30} class="axis" text-anchor="middle">{names.slice(r).join('')}</text>
		{#each colGray as g, ci}
			<text x={X0 + ci * S + S / 2} y={Y0 - 10} class="hdr">{fmt(g, c)}</text>
		{/each}
		{#each rowGray as g, ri}
			<text x={X0 - 12} y={Y0 + ri * S + S / 2 + 5} class="hdr" text-anchor="end">{fmt(g, r)}</text>
		{/each}
		{#each rowGray as _, ri}
			{#each colGray as _, ci}
				{@const m = cellIndex(ri, ci)}
				<g
					class="cell"
					role="button"
					tabindex="0"
					aria-label="Cell m{m}, value {cells[m]}"
					onclick={() => cycle(m)}
					onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), cycle(m))}
				>
					<rect x={X0 + ci * S} y={Y0 + ri * S} width={S} height={S} class:one={cells[m] === 1} class:dc={cells[m] === 'X'} />
					<text x={X0 + ci * S + S / 2} y={Y0 + ri * S + S / 2 + 8} class="val">{cells[m]}</text>
					<text x={X0 + ci * S + 5} y={Y0 + ri * S + 12} class="idx">{m}</text>
				</g>
			{/each}
		{/each}
		{#if showGroups}
			{#each rects as q}
				<rect
					x={q.x + inset(q.gi)}
					y={q.y + inset(q.gi)}
					width={q.w - 2 * inset(q.gi)}
					height={q.h - 2 * inset(q.gi)}
					rx="14"
					fill={color(q.gi)}
					fill-opacity="0.12"
					stroke={color(q.gi)}
					stroke-width="2.5"
					pointer-events="none"
				/>
			{/each}
		{/if}
	</svg>
	<div class="formula"><Tex math={`F = ${formula}`} display /></div>
	{#if showGroups && groups.length && !(groups.length === 1 && groups[0].mask === 0)}
		<ul class="groups">
			{#each groups as t, gi}
				<li>
					<span class="sw" style="background: {color(gi)}"></span>
					<Tex math={posMode ? sumTermTex(t, names) : termTex(t, names)} />
					<span class="muted">covers cells {termCells(t, n).join(', ')}</span>
				</li>
			{/each}
		</ul>
	{/if}
</DemoFrame>

<style>
	.cell {
		cursor: pointer;
	}
	.cell:focus {
		outline: none;
	}
	.cell rect {
		fill: #fff;
		stroke: #2b3445;
		stroke-width: 1;
	}
	.cell:focus rect {
		stroke-width: 2.5;
	}
	.cell rect.one {
		fill: #fde9e9;
	}
	.cell rect.dc {
		fill: #f3f1ec;
	}
	.val {
		font: 700 20px var(--font-mono);
		text-anchor: middle;
		fill: #2b3445;
		pointer-events: none;
	}
	.idx {
		font: 9px var(--font-mono);
		fill: #9aa3b2;
		pointer-events: none;
	}
	.hdr {
		font: 600 13px var(--font-mono);
		fill: #2b3445;
		text-anchor: middle;
	}
	.axis {
		font: 700 14px var(--font-ui);
		fill: #3d7dd8;
	}
	.formula {
		font-size: 1.1rem;
	}
	.groups {
		list-style: none;
		padding: 0;
		margin: 0.2rem auto;
		display: grid;
		gap: 0.2rem;
		justify-content: center;
	}
	.groups li {
		display: flex;
		gap: 0.6rem;
		align-items: center;
	}
	.sw {
		width: 0.9rem;
		height: 0.9rem;
		border-radius: 3px;
	}
</style>
