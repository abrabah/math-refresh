<!--
	@component
	A BCD to 7-segment decoder. Set the four input bits; the display shows the digit.
	Pick a segment to see its truth table, its minterms, and a minimal formula that uses
	the unused codes 10–15 as don't-cares.
-->
<script>
	import { Tex } from '#components';
	import DemoFrame from './DemoFrame.svelte';
	import { DIGIT_SEGMENTS, segmentOnes, BCD_DONT_CARES } from './segments.js';
	import { minimize, sopTex } from './minimize.js';

	let { segment = 'a' } = $props();

	let bits = $state([0, 1, 0, 1]);
	let seg = $state(segment);
	const value = $derived(bits[0] * 8 + bits[1] * 4 + bits[2] * 2 + bits[3]);
	const lit = $derived(value <= 9 ? DIGIT_SEGMENTS[value] : '');
	const names = ['A', 'B', 'C', 'D'];

	// segment polygons in a 60 x 100 box
	const shapes = {
		a: 'M 12 6 L 48 6 L 42 12 L 18 12 Z',
		b: 'M 50 8 L 50 46 L 44 42 L 44 14 Z',
		c: 'M 50 54 L 50 92 L 44 86 L 44 58 Z',
		d: 'M 12 94 L 48 94 L 42 88 L 18 88 Z',
		e: 'M 10 54 L 10 92 L 16 86 L 16 58 Z',
		f: 'M 10 8 L 10 46 L 16 42 L 16 14 Z',
		g: 'M 12 50 L 18 46 L 42 46 L 48 50 L 42 54 L 18 54 Z'
	};
	const segNames = /** @type {Array<keyof typeof shapes>} */ (['a', 'b', 'c', 'd', 'e', 'f', 'g']);
	const ones = $derived(segmentOnes(seg));
	const minimal = $derived(sopTex(minimize(4, ones, BCD_DONT_CARES), names));
	const noDc = $derived(sopTex(minimize(4, ones), names));
</script>

<DemoFrame caption="Inputs A B C D are the 4-bit code of a digit (A is the 8s bit). Codes 10–15 never occur, so their outputs are 'don't care' (X).">
	<div class="top">
		<div class="inputs">
			{#each bits as b, i}
				<button class="bitbtn" class:on={b === 1} onclick={() => (bits[i] = 1 - bits[i])}>
					<span class="nm">{names[i]}</span>
					<span class="v">{b}</span>
					<span class="pv">{8 >> i}</span>
				</button>
			{/each}
			<div class="dec">= {value}</div>
		</div>
		<svg viewBox="0 0 60 100" width="110" role="img" aria-label="Seven-segment display showing {value <= 9 ? value : 'nothing'}">
			<rect x="0" y="0" width="60" height="100" rx="6" fill="#1f2430" />
			{#each segNames as s}
				<path d={shapes[s]} class="seg" class:on={lit.includes(s)} class:sel={seg === s} />
			{/each}
		</svg>
	</div>
	{#if value > 9}<p class="muted center">{value} is not a decimal digit: this input never happens.</p>{/if}
	<div class="row center">
		<span class="muted">Segment:</span>
		{#each segNames as s}<button class="chip" class:on={seg === s} onclick={() => (seg = s)}>{s}</button>{/each}
	</div>
	<table class="tt small">
		<tbody>
			<tr>
				<th>input</th>
				{#each Array(16) as _, m}<td class:current={m === value}>{m}</td>{/each}
			</tr>
			<tr>
				<th>{seg}</th>
				{#each Array(16) as _, m}<td class:one={ones.includes(m)} class:current={m === value}>{m > 9 ? 'X' : ones.includes(m) ? 1 : 0}</td>{/each}
			</tr>
		</tbody>
	</table>
	<div class="formulas">
		<div><Tex math={`${seg} = \\textstyle\\sum m(${ones.join(', ')}) + d(10, \\ldots, 15)`} /></div>
		<div><span class="muted">Simplest, using don't-cares:</span> <Tex math={`${seg} = ${minimal}`} /></div>
		<div><span class="muted">Simplest, treating 10–15 as 0:</span> <Tex math={`${seg} = ${noDc}`} /></div>
	</div>
</DemoFrame>

<style>
	.top {
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem;
		align-items: center;
		justify-content: center;
	}
	.top svg {
		margin: 0;
	}
	.inputs {
		display: flex;
		gap: 0.4rem;
		align-items: center;
	}
	.bitbtn {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 2.6rem;
		padding: 0.3rem 0;
		border: 2px solid var(--border-strong);
		border-radius: 8px;
		background: #f6f6f8;
		cursor: pointer;
		font: inherit;
	}
	.bitbtn.on {
		border-color: #e05d5d;
		background: #fde2e2;
	}
	.nm {
		font-weight: 700;
	}
	.v {
		font: 700 1.2rem var(--font-mono);
	}
	.pv {
		font-size: 0.7rem;
		color: var(--text-muted);
	}
	.dec {
		font: 700 1.3rem var(--font-mono);
		margin-left: 0.4rem;
	}
	.seg {
		fill: #3a2a2a;
	}
	.seg.on {
		fill: #ff5a4e;
	}
	.seg.sel {
		stroke: #ffd166;
		stroke-width: 1.5;
	}
	.center {
		justify-content: center;
		text-align: center;
	}
	table.small td,
	table.small th {
		padding: 0.15rem 0.35rem;
	}
	td.current {
		background: #fff3c4;
	}
	.formulas {
		display: grid;
		gap: 0.25rem;
		justify-items: center;
		margin-top: 0.4rem;
	}
</style>
