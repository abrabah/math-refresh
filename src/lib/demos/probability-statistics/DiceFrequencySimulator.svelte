<!--
	@component
	Roll one die or two dice many times and compare the relative frequencies
	(bars) with the theoretical probabilities (dots). Frequencies settle down
	toward the probabilities as the number of rolls grows.
-->
<script>
	import { untrack } from 'svelte';
	import { Plotly, Tex, colors } from '#components';
	import { range, fmt } from './describe-prob-math.js';

	let { mode: initialMode = 'one' } = $props();
	/** @type {'one' | 'sum'} */
	let mode = $state(/** @type {any} */ (untrack(() => initialMode)));

	const outcomes = $derived(mode === 'one' ? range(1, 6) : range(2, 12));
	const theory = $derived(mode === 'one' ? outcomes.map(() => 1 / 6) : outcomes.map((s) => (6 - Math.abs(s - 7)) / 36));
	let counts = $state(/** @type {number[]} */ (Array(13).fill(0)));
	let total = $state(0);
	/** @type {number[]} */
	let last = $state([]);

	const die = () => 1 + Math.floor(Math.random() * 6);
	/** @param {number} n */
	function roll(n) {
		const c = [...counts];
		/** @type {number[]} */
		let l = [];
		for (let i = 0; i < n; i++) {
			if (mode === 'one') {
				const d = die();
				c[d]++;
				l = [d];
			} else {
				const a = die();
				const b = die();
				c[a + b]++;
				l = [a, b];
			}
		}
		counts = c;
		total += n;
		last = l;
	}
	function reset() {
		counts = Array(13).fill(0);
		total = 0;
		last = [];
	}
	/** @param {Event} e */
	function setMode(e) {
		mode = /** @type {any} */ (/** @type {HTMLSelectElement} */ (e.currentTarget).value);
		reset();
	}

	const freqs = $derived(outcomes.map((o) => (total ? counts[o] / total : 0)));
	const maxGap = $derived(total ? Math.max(...freqs.map((f, i) => Math.abs(f - theory[i]))) : NaN);
	const faces = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

	const data = $derived([
		{
			type: 'bar',
			x: outcomes,
			y: freqs,
			name: 'relative frequency',
			marker: { color: colors.blue, opacity: 0.8 },
			hovertemplate: '%{x}: %{y:.3f}<extra>frequency</extra>'
		},
		{
			type: 'scatter',
			mode: 'markers',
			x: outcomes,
			y: theory,
			name: 'probability',
			marker: { color: colors.red, size: 11, symbol: 'diamond' },
			hovertemplate: '%{x}: %{y:.4f}<extra>probability</extra>'
		}
	]);
	const layout = $derived({
		xaxis: { title: { text: mode === 'one' ? 'face' : 'sum of two dice' }, dtick: 1 },
		yaxis: { title: { text: 'relative frequency' }, range: [0, mode === 'one' ? 0.4 : 0.25] },
		legend: { orientation: 'h', y: 1.12 },
		margin: { t: 30 }
	});
</script>

<Plotly {data} {layout} height={320} caption="Bars: what happened. Diamonds: the probabilities. Roll more and the bars settle onto the diamonds.">
	<div class="row">
		<select value={mode} onchange={setMode} aria-label="experiment">
			<option value="one">One die</option>
			<option value="sum">Sum of two dice</option>
		</select>
		<button onclick={() => roll(1)}>Roll 1</button>
		<button onclick={() => roll(10)}>Roll 10</button>
		<button onclick={() => roll(100)}>Roll 100</button>
		<button onclick={() => roll(1000)}>Roll 1000</button>
		<button onclick={reset}>Reset</button>
		<span class="dice" aria-live="polite">{last.map((d) => faces[d]).join(' ')}</span>
	</div>
	<div class="row readout">
		<Tex math={`\\text{rolls} = ${total}`} />
		<Tex math={`\\text{largest gap } |\\text{freq} - P| = ${total ? fmt(maxGap, 4) : '\\text{(no rolls yet)}'}`} />
	</div>
</Plotly>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 0.8rem;
		margin: 0.2rem 0;
		font-size: 0.9rem;
	}
	.readout {
		gap: 0.5rem 2rem;
	}
	select,
	button {
		font: 0.85rem var(--font-ui);
		padding: 0.3rem 0.7rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
	}
	button:hover {
		border-color: var(--accent);
	}
	.dice {
		font-size: 1.8rem;
		line-height: 1;
	}
</style>
