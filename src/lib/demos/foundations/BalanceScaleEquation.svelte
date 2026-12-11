<!--
	@component
	An equation as a balance scale. Boxes are the unknown x, discs are 1s.
	Doing the same thing to both sides keeps the scale level; doing something
	to one side only tips it. Goal: one box alone on one side.
-->
<script>
	import { Tex, colors } from '#components';

	const presets = [
		{ name: '3x + 2 = 14', L: [3, 2], R: [0, 14], x: 4 },
		{ name: '5x + 1 = 2x + 13', L: [5, 1], R: [2, 13], x: 4 },
		{ name: '2x + 7 = 4x + 1', L: [2, 7], R: [4, 1], x: 3 },
		{ name: '4x + 3 = x + 15', L: [4, 3], R: [1, 15], x: 4 }
	];

	let choice = $state(0);
	let lx = $state(3);
	let l1 = $state(2);
	let rx = $state(0);
	let r1 = $state(14);
	let log = $state(/** @type {string[]} */ ([]));

	const X = $derived(presets[choice].x);
	const eq = $derived(`${side(lx, l1)} = ${side(rx, r1)}`);
	const left = $derived(lx * X + l1);
	const right = $derived(rx * X + r1);
	const tilt = $derived(Math.max(-12, Math.min(12, (right - left) * 2)));
	const solved = $derived(left === right && ((lx === 1 && l1 === 0 && rx === 0) || (rx === 1 && r1 === 0 && lx === 0)));

	function side(/** @type {number} */ nx, /** @type {number} */ n1) {
		const xs = nx === 0 ? '' : nx === 1 ? 'x' : `${nx}x`;
		if (!xs) return String(n1);
		return n1 ? `${xs} + ${n1}` : xs;
	}

	function load(/** @type {number} */ i) {
		choice = i;
		[lx, l1] = presets[i].L;
		[rx, r1] = presets[i].R;
		log = [];
	}

	function step(/** @type {string} */ label, /** @type {() => void} */ action) {
		const before = eq;
		action();
		log = [...log, `${before} \\;\\xrightarrow{${label}}\\; ${eq}`].slice(-5);
	}

	// divide both sides by k: allowed when every count is a multiple of k
	const k = $derived(Math.max(lx, rx));
	const canDivide = $derived(k > 1 && [lx, l1, rx, r1].every((n) => n % k === 0));

	// ----- drawing -----
	const cx = 320;
	const cy = 70;
	const half = 210;
	const rad = $derived((tilt * Math.PI) / 180);
	const ends = $derived({
		L: { x: cx - half * Math.cos(rad), y: cy - half * Math.sin(rad) },
		R: { x: cx + half * Math.cos(rad), y: cy + half * Math.sin(rad) }
	});
	const drop = 150;

	/** item positions on a pan: boxes first, then discs, rows of 6 from the floor up */
	function items(/** @type {number} */ nx, /** @type {number} */ n1) {
		const list = [...Array(nx).fill('x'), ...Array(n1).fill('1')];
		return list.map((kind, i) => ({ kind, dx: (i % 6) * 26 - 65, dy: -14 - Math.floor(i / 6) * 26 }));
	}
</script>

<figure class="plot">
	<svg viewBox="0 0 640 290" role="img" aria-label="Balance scale">
		<!-- stand -->
		<polygon points="{cx},{cy} {cx - 40},280 {cx + 40},280" fill="#e9edf3" stroke={colors.gray} />
		<!-- beam -->
		<line x1={ends.L.x} y1={ends.L.y} x2={ends.R.x} y2={ends.R.y} stroke={colors.ink} stroke-width="6" stroke-linecap="round" />
		<circle {cx} {cy} r="7" fill={colors.ink} />
		{#each [{ e: ends.L, nx: lx, n1: l1 }, { e: ends.R, nx: rx, n1: r1 }] as pan, p (p)}
			<line x1={pan.e.x} y1={pan.e.y} x2={pan.e.x - 85} y2={pan.e.y + drop} stroke={colors.gray} />
			<line x1={pan.e.x} y1={pan.e.y} x2={pan.e.x + 85} y2={pan.e.y + drop} stroke={colors.gray} />
			<path d="M{pan.e.x - 95},{pan.e.y + drop} L{pan.e.x + 95},{pan.e.y + drop} L{pan.e.x + 80},{pan.e.y + drop + 10} L{pan.e.x - 80},{pan.e.y + drop + 10} Z" fill={colors.gray} />
			{#each items(pan.nx, pan.n1) as it, i (i)}
				{#if it.kind === 'x'}
					<rect x={pan.e.x + it.dx - 12} y={pan.e.y + drop + it.dy - 12} width="24" height="24" rx="3" fill={colors.blue} />
					<text x={pan.e.x + it.dx} y={pan.e.y + drop + it.dy + 5} text-anchor="middle" class="item">x</text>
				{:else}
					<circle cx={pan.e.x + it.dx} cy={pan.e.y + drop + it.dy} r="11" fill={colors.orange} />
					<text x={pan.e.x + it.dx} y={pan.e.y + drop + it.dy + 5} text-anchor="middle" class="item">1</text>
				{/if}
			{/each}
		{/each}
	</svg>
	<div class="controls">
		<div class="row">
			<span class="muted">Equation:</span>
			{#each presets as p, i (p.name)}
				<button class:active={choice === i} onclick={() => load(i)}>{p.name}</button>
			{/each}
		</div>
		<div class="eq"><Tex math={eq} display /></div>
		<div class="row">
			<span class="muted">Both sides:</span>
			<button disabled={l1 < 1 || r1 < 1} onclick={() => step('-1', () => (l1--, r1--))}>remove a 1</button>
			<button disabled={lx < 1 || rx < 1} onclick={() => step('-x', () => (lx--, rx--))}>remove an x</button>
			<button disabled={!canDivide} onclick={() => step(`\\div ${k}`, () => ((lx /= k), (l1 /= k), (rx /= k), (r1 /= k)))}>divide by {k > 1 ? k : 'k'}</button>
		</div>
		<div class="row">
			<span class="muted">One side only:</span>
			<button disabled={l1 < 1} onclick={() => step('-1\\text{ (left only)}', () => l1--)}>remove a 1 on the left</button>
			<button onclick={() => load(choice)}>reset</button>
		</div>
		{#if left !== right}
			<p class="warn">The scale tipped: you changed one side only, so the two sides no longer hold the same amount. Reset and treat both sides alike.</p>
		{:else if solved}
			<p class="ok">Solved: one box balances {X} units, so x = {X}.</p>
		{/if}
		{#if log.length}
			<div class="log">
				{#each log as line, i (i)}<Tex math={line} display />{/each}
			</div>
		{/if}
	</div>
	<figcaption>Each box weighs x, each disc weighs 1. Use the buttons until a single box is alone on one side.</figcaption>
</figure>

<style>
	.plot {
		margin: 1.5rem 0;
		padding: 0.6rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		box-shadow: var(--shadow-sm);
	}
	svg {
		width: 100%;
		height: auto;
		background: #fff;
		border-radius: 8px;
		font-family: var(--font-ui);
	}
	.item {
		font-size: 13px;
		font-weight: 700;
		fill: #fff;
	}
	.controls {
		padding: 0.5rem 0.4rem 0.2rem;
		font-family: var(--font-ui);
		font-size: 0.9rem;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		align-items: center;
		margin: 0.3rem 0;
	}
	.muted {
		color: var(--text-muted);
		min-width: 6.5rem;
	}
	button {
		font: inherit;
		padding: 0.25rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
	}
	button:disabled {
		opacity: 0.45;
		cursor: default;
	}
	button.active {
		border-color: var(--accent);
		color: var(--accent-strong);
		font-weight: 600;
	}
	.eq {
		font-size: 1.1rem;
	}
	.warn {
		color: #c0392b;
		margin: 0.4rem 0;
	}
	.ok {
		color: #2a9d8f;
		font-weight: 600;
		margin: 0.4rem 0;
	}
	.log {
		font-size: 0.85rem;
		color: var(--text-muted);
	}
	figcaption {
		margin-top: 0.4rem;
		font: 0.85rem var(--font-ui);
		color: var(--text-muted);
		text-align: center;
	}
</style>
